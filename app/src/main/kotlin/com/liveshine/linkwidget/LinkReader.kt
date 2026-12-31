package com.liveshine.linkwidget

import java.net.HttpURLConnection
import java.net.URL

data class LinkMetadata(
    val url: String,
    val title: String,
    val description: String,
    val imageUrl: String
)

object LinkReader {
    fun read(url: String): LinkMetadata {
        val cleaned = WidgetDesign.normalizeTargetUri(url)
        if (!WidgetDesign.isWebUrl(cleaned)) {
            val schemeLabel = cleaned.substringBefore(':', "App").replaceFirstChar { it.uppercase() }
            return LinkMetadata(cleaned, "$schemeLabel shortcut", "", "")
        }
        val fallback = try { URL(cleaned).host.removePrefix("www.") } catch (_: Exception) { cleaned }
        var title = fallback
        var description = ""
        var imageUrl = ""
        val conn = URL(cleaned).openConnection() as HttpURLConnection
        try {
            conn.requestMethod = "GET"
            conn.instanceFollowRedirects = true
            conn.connectTimeout = 7_000
            conn.readTimeout = 7_000
            conn.setRequestProperty("User-Agent", "Mozilla/5.0 WidgetStudio/1.0")
            conn.setRequestProperty("Accept", "text/html,application/xhtml+xml")
            if (conn.responseCode in 200..299 && conn.contentType?.contains("text/html") == true) {
                val html = conn.inputStream.bufferedReader().use { reader ->
                    val out = StringBuilder()
                    val buf = CharArray(8192)
                    var total = 0
                    while (total < 400_000) {
                        val n = reader.read(buf, 0, minOf(buf.size, 400_000 - total))
                        if (n <= 0) break
                        out.append(buf, 0, n)
                        total += n
                    }
                    out.toString()
                }
                title = decode(meta(html, "og:title")).ifBlank { decode(findTitle(html)) }.ifBlank { fallback }
                description = decode(meta(html, "og:description")).ifBlank { decode(meta(html, "description")) }
                val img = meta(html, "og:image").ifBlank { meta(html, "twitter:image") }
                imageUrl = try { if (img.isBlank()) "" else URL(URL(url), img).toString() } catch (_: Exception) { "" }
            }
        } finally {
            conn.disconnect()
        }
        return LinkMetadata(url, title.take(100), description.take(220), imageUrl)
    }

    private fun findTitle(html: String): String =
        Regex("<title[^>]*>(.*?)</title>", setOf(RegexOption.IGNORE_CASE, RegexOption.DOT_MATCHES_ALL))
            .find(html)?.groupValues?.getOrNull(1)?.replace(Regex("<[^>]+>"), "").orEmpty()

    private fun meta(html: String, key: String): String {
        for (tag in Regex("<meta\\b[^>]*>", RegexOption.IGNORE_CASE).findAll(html)) {
            val name = Regex("""(?:name|property)\s*=\s*["']([^"']+)["']""", RegexOption.IGNORE_CASE)
                .find(tag.value)?.groupValues?.getOrNull(1)
            if (!name.equals(key, ignoreCase = true)) continue
            return Regex("""content\s*=\s*["']([^"']*)["']""", RegexOption.IGNORE_CASE)
                .find(tag.value)?.groupValues?.getOrNull(1).orEmpty()
        }
        return ""
    }

    private fun decode(s: String): String = s
        .replace("&amp;", "&").replace("&quot;", "\"")
        .replace("&#39;", "'").replace("&#x27;", "'")
        .replace("&lt;", "<").replace("&gt;", ">")
        .trim()
}
