package dev.arisu.shrine.core.util

import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.async

/**
 * 同键并发合并：同一时刻同一个键只有一个请求在跑，后来者直接等它的结果。
 *
 * 请求挂在传入的 scope 上而不是调用方协程：某个页面退出、取消了自己的等待，
 * 不会把别人正在等的同一份请求一起取消；请求本身照常跑完并落缓存。
 * 失败不会留在表里——下一个调用会重新发一次。
 */
class SingleFlight(scope: CoroutineScope) {

    /**
     * 自带一层 SupervisorJob：单次请求失败只影响等它的人，
     * 不会把整个作用域连同后面的请求一起取消（父作用域结束时照常一起停）。
     */
    private val flightScope = CoroutineScope(
        scope.coroutineContext + SupervisorJob(scope.coroutineContext[Job]),
    )

    private val lock = Any()
    private val inflight = HashMap<String, Deferred<*>>()

    suspend fun <T> run(key: String, block: suspend () -> T): T {
        synchronized(lock) { inflight[key] }?.let { existing ->
            @Suppress("UNCHECKED_CAST")
            return (existing as Deferred<T>).await()
        }

        val mine = flightScope.async(start = CoroutineStart.LAZY) { block() }
        // 完成即摘牌：成功、失败、取消都不留在表里，下一次调用自然重发
        mine.invokeOnCompletion { synchronized(lock) { inflight.remove(key, mine) } }

        val winner = synchronized(lock) {
            val prev = inflight.putIfAbsent(key, mine)
            if (prev == null) mine.also { it.start() } else prev
        }
        if (winner !== mine) mine.cancel()

        @Suppress("UNCHECKED_CAST")
        return (winner as Deferred<T>).await()
    }
}
