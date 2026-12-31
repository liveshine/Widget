package com.liveshine.linkwidget

import android.content.Context
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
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
    private val versionCmp: Int?
        get() = if (latestName != null) {
            AppUpdateChecker.compareVersionNames(latestName, installedName)
        } else {
            null
        }

    val isSameName: Boolean
        get() = latestName != null && (
            versionCmp == 0 ||
                AppUpdateChecker.normalizeVersionName(latestName)
                    .equals(AppUpdateChecker.normalizeVersionName(installedName), ignoreCase = true)
            )

    val isUpdateAvailable: Boolean
        get() {
            val cmp = versionCmp
            return when {
                update == null || latestName == null || isSameName -> false
                cmp != null -> cmp > 0
                latestCode != null -> latestCode > installedCode
                else -> false
            }
        }

    val isUpToDate: Boolean
        get() = latestName != null && (isSameName || (versionCmp == null && latestCode != null && latestCode == installedCode))

    val isInstalledNewer: Boolean
        get() {
            val cmp = versionCmp
            return when {
                latestName == null || isSameName -> false
                cmp != null -> cmp < 0
                latestCode != null -> latestCode < installedCode
                else -> false
            }
        }
}

object AppUpdateChecker {
    private const val LATEST_API =
        "https://api.github.com/repos/liveshine/Widget/releases/latest"

    /** SHA-256 of the persistent LiveShine release signing certificate (v0.7, v0.8, and future). */
    const val RELEASE_CERT_SHA256 =
        "78585d643e2751c6c332b93401a9c0d3987426c02bf1dca79560950a8576fa05"

    private fun extractFirstSignerSha256(info: PackageInfo?): String? {
        if (info == null) return null
        val certBytes: ByteArray? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            val signingInfo = info.signingInfo ?: return null
            val signers = if (signingInfo.hasMultipleSigners()) {
                signingInfo.apkContentsSigners
            } else {
                signingInfo.signingCertificateHistory
            }
            signers?.firstOrNull()?.toByteArray()
        } else {
            @Suppress("DEPRECATION")
            info.signatures?.firstOrNull()?.toByteArray()
        }
        if (certBytes == null) return null
        val digest = MessageDigest.getInstance("SHA-256").digest(certBytes)
        return digest.joinToString("") { "%02x".format(it) }
    }

    fun installedSigningSha256(context: Context): String? {
        return try {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                PackageManager.GET_SIGNING_CERTIFICATES
            } else {
                @Suppress("DEPRECATION")
                PackageManager.GET_SIGNATURES
            }
            val info = context.packageManager.getPackageInfo(context.packageName, flags)
            extractFirstSignerSha256(info)
        } catch (_: Exception) {
            null
        }
    }

    fun archiveSigningSha256(context: Context, apkFile: File): String? {
        return try {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                PackageManager.GET_SIGNING_CERTIFICATES
            } else {
                @Suppress("DEPRECATION")
                PackageManager.GET_SIGNATURES
            }
            val info = context.packageManager.getPackageArchiveInfo(apkFile.absolutePath, flags)
            extractFirstSignerSha256(info)
        } catch (_: Exception) {
            null
        }
    }

    fun isReleaseKeyInstalled(context: Context): Boolean {
        val current = installedSigningSha256(context) ?: return false
        return current.equals(RELEASE_CERT_SHA256, ignoreCase = true)
    }

    fun signingStatusLabel(context: Context): String {
        val current = installedSigningSha256(context) ?: return "Signing: unknown"
        return if (current.equals(RELEASE_CERT_SHA256, ignoreCase = true)) {
            "Signing: Release key · ${current.take(8)}"
        } else {
            "Signing: Old/debug key (${current.take(8)}) — uninstall once for release updates"
        }
    }

    fun normalizeVersionName(raw: String): String {
        return raw.trim()
            .removePrefix("Widget Studio")
            .trim()
            .removePrefix("v")
            .removePrefix("V")
            .trim()
    }

    /**
     * Compares leading numeric version parts (e.g. "0.3.51-abc" vs "0.4").
     * Returns > 0 if [a] is newer than [b], 0 if equal, < 0 if older,
     * or null if either string does not start with a numeric version.
     */
    fun compareVersionNames(a: String, b: String): Int? {
        val partsA = parseNumericVersion(a) ?: return null
        val partsB = parseNumericVersion(b) ?: return null
        val maxLen = maxOf(partsA.size, partsB.size)
        for (i in 0 until maxLen) {
            val va = partsA.getOrElse(i) { 0 }
            val vb = partsB.getOrElse(i) { 0 }
            if (va != vb) return va.compareTo(vb)
        }
        return 0
    }

    private fun parseNumericVersion(raw: String): List<Int>? {
        val clean = normalizeVersionName(raw)
        val match = Regex("^(\\d+(?:\\.\\d+)*)").find(clean) ?: return null
        return match.groupValues[1].split('.').mapNotNull { it.toIntOrNull() }
            .takeIf { it.isNotEmpty() }
    }

    fun currentVersionLabel(context: Context): String {
        return try {
            val info = context.packageManager.getPackageInfo(context.packageName, 0)
            val code = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
            val name = info.versionName ?: "0.4"
            "v$name (Build $code)"
        } catch (_: Exception) {
            "v0.4"
        }
    }

    fun fetchLatestBuild(context: Context): LatestBuildInfo {
        val (installedCode, installedName) = try {
            val info = context.packageManager.getPackageInfo(context.packageName, 0)
            val code = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
            code to (info.versionName ?: "0.4")
        } catch (_: Exception) {
            0L to "0.4"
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
            val cmp = compareVersionNames(cleanLatestName, installedName)
            val isSame = cmp == 0 || cleanLatestName.equals(normalizeVersionName(installedName), ignoreCase = true)
            val isStrictlyNewer = when {
                isSame -> false
                cmp != null -> cmp > 0
                code != null -> code > installedCode
                else -> false
            }
            val latestAppUpdate = if (isStrictlyNewer && (apkUrl != null || fallbackUrl != null)) {
                AppUpdate(code ?: installedCode, cleanLatestName, apkUrl ?: fallbackUrl.orEmpty(), sha)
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
