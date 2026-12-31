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

data class LatestBuildInfo(
    val installedCode: Long,
    val installedName: String,
    val latestCode: Long?,
    val latestName: String?,
    val publishedDate: String?,
    val update: AppUpdate?,
    val error: String? = null
) {
    val isSameName: Boolean
        get() = latestName != null &&
            AppUpdateChecker.normalizeVersionName(latestName)
                .equals(AppUpdateChecker.normalizeVersionName(installedName), ignoreCase = true)

    val isUpdateAvailable: Boolean
        get() = update != null && latestCode != null && !isSameName && latestCode > installedCode

    val isUpToDate: Boolean
        get() = latestName != null && (isSameName || (latestCode != null && latestCode == installedCode))

    val isInstalledNewer: Boolean
        get() = latestCode != null && !isSameName && latestCode < installedCode
}

object AppUpdateChecker {
    private const val LATEST_API =
        "https://api.github.com/repos/liveshine/Widgets/releases/latest"

    fun normalizeVersionName(raw: String): String {
        return raw.trim()
            .removePrefix("Widget Studio")
            .trim()
            .removePrefix("v")
            .removePrefix("V")
            .trim()
    }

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

    fun fetchLatestBuild(context: Context): LatestBuildInfo {
        val (installedCode, installedName) = try {
            val info = context.packageManager.getPackageInfo(context.packageName, 0)
            val code = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
            code to (info.versionName ?: "0.3.0")
        } catch (_: Exception) {
            0L to "0.3.0"
        }

        val conn = URL(LATEST_API).openConnection() as HttpURLConnection
        return try {
            conn.requestMethod = "GET"
            conn.connectTimeout = 8_000
            conn.readTimeout = 10_000
            conn.setRequestProperty("Accept", "application/vnd.github+json")
            conn.setRequestProperty("User-Agent", "WidgetStudio-Updater")
            val status = conn.responseCode
            if (status != HttpURLConnection.HTTP_OK) {
                return LatestBuildInfo(
                    installedCode = installedCode,
                    installedName = installedName,
                    latestCode = null,
                    latestName = null,
                    publishedDate = null,
                    update = null,
                    error = "Could not check latest release (HTTP $status)."
                )
            }
            val release = JSONObject(conn.inputStream.bufferedReader().use { it.readText() })
            if (release.optBoolean("draft") || release.optBoolean("prerelease")) {
                return LatestBuildInfo(
                    installedCode = installedCode,
                    installedName = installedName,
                    latestCode = null,
                    latestName = null,
                    publishedDate = null,
                    update = null,
                    error = "No stable release published yet."
                )
            }
            val body = release.optString("body")
            val code = Regex("(?m)^VERSION_CODE=(\\d+)\\s*$").find(body)?.groupValues?.getOrNull(1)?.toLongOrNull()
            val name = Regex("(?m)^VERSION_NAME=([^\\r\\n]+)").find(body)?.groupValues?.getOrNull(1)?.trim()
                ?: release.optString("tag_name").takeIf { it.isNotBlank() }
                ?: release.optString("name", "Latest")
            val cleanLatestName = normalizeVersionName(name).ifBlank { name }
            val sha = Regex("(?m)^SHA256=([A-Fa-f0-9]{64})\\s*$").find(body)?.groupValues?.getOrNull(1)?.lowercase()
            val published = release.optString("published_at").take(10).ifBlank { null }
            val assets = release.optJSONArray("assets")
            var apkUrl: String? = null
            var fallbackUrl: String? = null
            if (assets != null) {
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
            }
            val isSame = cleanLatestName.equals(normalizeVersionName(installedName), ignoreCase = true)
            val latestAppUpdate = if (!isSame && code != null && code > installedCode && (apkUrl != null || fallbackUrl != null)) {
                AppUpdate(code, cleanLatestName, apkUrl ?: fallbackUrl.orEmpty(), sha)
            } else {
                null
            }
            LatestBuildInfo(
                installedCode = installedCode,
                installedName = installedName,
                latestCode = code,
                latestName = cleanLatestName,
                publishedDate = published,
                update = latestAppUpdate
            )
        } catch (e: Exception) {
            LatestBuildInfo(
                installedCode = installedCode,
                installedName = installedName,
                latestCode = null,
                latestName = null,
                publishedDate = null,
                update = null,
                error = e.message ?: "Network error while checking releases."
            )
        } finally {
            conn.disconnect()
        }
    }

    fun findUpdate(context: Context): AppUpdate? {
        val info = fetchLatestBuild(context)
        return if (info.isUpdateAvailable) info.update else null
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
