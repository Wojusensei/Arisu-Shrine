package dev.arisu.shrine.core.util

import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Test

class SingleFlightTest {

    @Test
    fun concurrentCallsShareOneExecution() = runBlocking {
        val flight = SingleFlight(CoroutineScope(Dispatchers.Default))
        val calls = AtomicInteger()
        val gate = CompletableDeferred<String>()

        val first = async {
            flight.run("same") {
                calls.incrementAndGet()
                gate.await()
            }
        }
        delay(100)
        val second = async {
            flight.run("same") {
                calls.incrementAndGet()
                "不应当执行第二次"
            }
        }
        delay(100)
        gate.complete("结果")

        assertEquals("结果", first.await())
        assertEquals("结果", second.await())
        assertEquals(1, calls.get())
    }

    @Test
    fun failureIsNotCachedAndNextCallRetries() = runBlocking {
        val flight = SingleFlight(CoroutineScope(Dispatchers.Default))
        var calls = 0

        val first = runCatching {
            flight.run("k") {
                calls++
                error("第一枪失败")
            }
        }
        assertEquals("第一枪失败", first.exceptionOrNull()?.message)

        val second = flight.run("k") {
            calls++
            "第二次成功"
        }
        assertEquals("第二次成功", second)
        assertEquals(2, calls)
    }

    @Test
    fun differentKeysDoNotShare() = runBlocking {
        val flight = SingleFlight(CoroutineScope(Dispatchers.Default))
        val calls = AtomicInteger()

        val a = async { flight.run("a") { calls.incrementAndGet() } }
        val b = async { flight.run("b") { calls.incrementAndGet() } }
        a.await()
        b.await()

        assertEquals(2, calls.get())
    }
}
