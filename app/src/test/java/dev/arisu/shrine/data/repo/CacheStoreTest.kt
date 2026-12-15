package dev.arisu.shrine.data.repo

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlinx.serialization.Serializable
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config

/** 磁盘缓存的基本契约：写入能读回、单条能删掉、时间戳跟着写盘走 */
@RunWith(AndroidJUnit4::class)
@Config(sdk = [35])
class CacheStoreTest {

    @Serializable
    private data class Probe(val id: String, val text: String)

    private val serializer = Probe.serializer()

    @Before
    fun setUp() {
        CacheStore.init(ApplicationProvider.getApplicationContext<Context>())
        CacheStore.clear()
    }

    @After
    fun tearDown() = CacheStore.clear()

    @Test
    fun putThenGetAndPeek() {
        CacheStore.put("probe|1", serializer, Probe("1", "正文"))
        assertEquals(Probe("1", "正文"), CacheStore.get("probe|1", serializer)?.value)
        assertEquals(Probe("1", "正文"), CacheStore.peek("probe|1", serializer))
    }

    @Test
    fun overwriteKeepsLatestValue() {
        CacheStore.put("probe|2", serializer, Probe("2", "旧"))
        CacheStore.put("probe|2", serializer, Probe("2", "新"))
        assertEquals("新", CacheStore.get("probe|2", serializer)?.value?.text)
    }

    @Test
    fun removeDropsDiskAndMirror() {
        CacheStore.put("probe|3", serializer, Probe("3", "正文"))
        CacheStore.remove("probe|3")
        assertNull(CacheStore.peek("probe|3", serializer))
        assertNull(CacheStore.get("probe|3", serializer))
    }

    @Test
    fun snapshotCarriesWriteTime() {
        val before = System.currentTimeMillis() / 1000
        CacheStore.put("probe|4", serializer, Probe("4", "正文"))
        val snap = CacheStore.get("probe|4", serializer)
        assertNotNull(snap)
        assertTrue(snap!!.cachedAt >= before - 1)
    }
}
