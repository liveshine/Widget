package com.liveshine.linkwidget

import android.content.Context
import android.os.Build
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

data class AppUpdate(
    val versionCode: Long,
    val versionName: String,
    val downloadUrl: String,
    val sha256: String?
)

object AppUpdateChecker {
    private const val LATEST_API =
        "https://api.github.com/repos/liveshine/Widgets/releases/latest"

    fun currentVersionLabel(context: Context): String {
        return try {
            val info = context.packageManager.getPackageInfo(context.packageName, 0)
            val code = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
            val name = info.versionName ?: "0.3.0"
            "v$name (Build $code)"
        } catch (_: Exception) {
            "v0.3.0"
        }
    }

    fun findUpdate(context: Context): AppUpdate? {
        val installed = try {
            val info = context.packageManager.getPackageInfo(context.packageName, 0)
            if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
        } catch (_: Exception) {
            return null
        }

        val conn = URL(LATEST_API).openConnection() as HttpURLConnection
        return try {
            conn.requestMethod = "GET"
            conn.connectTimeout = 8_000
            conn.readTimeout = 10_000
            conn.setRequestProperty("Accept", "application/vnd.github+json")
            conn.setRequestProperty("User-Agent", "WidgetStudio-Updater")
            if (conn.responseCode != HttpURLConnection.HTTP_OK) return null
            val release = JSONObject(conn.inputStream.bufferedReader().use { it.readText() })
            if (release.optBoolean("draft") || release.optBoolean("prerelease")) return null
            val body = release.optString("body")
            val code = Regex("(?m)^VERSION_CODE=(\\d+)\\s*$").find(body)?.groupValues?.getOrNull(1)?.toLongOrNull()
                ?: return null
            if (code <= installed) return null
            val name = Regex("(?m)^VERSION_NAME=([^\\r\\n]+)").find(body)?.groupValues?.getOrNull(1)?.trim()
                ?: release.optString("name", "Update")
            val sha = Regex("(?m)^SHA256=([A-Fa-f0-9]{64})\\s*$").find(body)?.groupValues?.getOrNull(1)?.lowercase()
            val assets = release.optJSONArray("assets") ?: return null
            var apkUrl: String? = null
            var fallbackUrl: String? = null
            for (i in 0 until assets.length()) {
                val asset = assets.optJSONObject(i) ?: continue
                val assetName = asset.optString("name")
                val url = asset.optString("browser_download_url").takeIf { it.startsWith("https://") } ?: continue
                if (assetName == "widget-studio.apk") {
                    apkUrl = url
                    break
                }
                if (fallbackUrl == null && assetName.startsWith("widget-studio") && assetName.endsWith(".apk")) {
                    fallbackUrl = url
                }
            }
            (apkUrl ?: fallbackUrl)?.let { AppUpdate(code, name, it, sha) }
        } finally {
            conn.disconnect()
        }
    }

    fun verifySha256(file: File, expectedHex: String): Boolean {
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buf = ByteArray(8192)
            while (true) {
                val read = input.read(buf)
                if (read <= 0) break
                digest.update(buf, 0, read)
            }
        }
        val actual = digest.digest().joinToString("") { "%02x".format(it) }
        return actual.equals(expectedHex, ignoreCase = true)
    }
}
