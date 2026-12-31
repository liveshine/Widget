package com.liveshine.linkwidget

import android.app.DownloadManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.Settings
import androidx.core.content.FileProvider
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import java.io.File

data class UpdateDownloadProgress(
    val downloadedBytes: Long = 0L,
    val totalBytes: Long = -1L,
    val percent: Int? = null,
    val status: String = "Starting download…"
)

sealed class UpdateResult {
    data class InstalledPromptOpened(val downloadId: Long) : UpdateResult()
    data class NeedsInstallPermission(val downloadId: Long) : UpdateResult()
    data class Failed(val message: String) : UpdateResult()
}

object UpdaterManager {
    private fun formatReason(reason: Int): String = when (reason) {
        DownloadManager.ERROR_CANNOT_RESUME -> "cannot resume"
        DownloadManager.ERROR_DEVICE_NOT_FOUND -> "storage unavailable"
        DownloadManager.ERROR_FILE_ALREADY_EXISTS -> "file already exists"
        DownloadManager.ERROR_FILE_ERROR -> "file write error"
        DownloadManager.ERROR_HTTP_DATA_ERROR -> "network data error"
        DownloadManager.ERROR_INSUFFICIENT_SPACE -> "not enough storage"
        DownloadManager.ERROR_TOO_MANY_REDIRECTS -> "too many redirects"
        DownloadManager.ERROR_UNHANDLED_HTTP_CODE -> "unexpected HTTP response"
        DownloadManager.ERROR_UNKNOWN -> "unknown error"
        else -> if (reason != 0) "code $reason" else "unknown error"
    }

    suspend fun downloadAndInstall(
        context: Context,
        update: AppUpdate,
        onProgress: (UpdateDownloadProgress) -> Unit = {}
    ): UpdateResult =
        withContext(Dispatchers.IO) {
            val safeVer = AppUpdateChecker.normalizeVersionName(update.versionName)
                .replace(Regex("[^A-Za-z0-9._-]"), "-")
                .ifBlank { update.versionCode.toString() }
            val fileName = "widget-studio-v$safeVer-b${update.versionCode}.apk"
            val targetFile = File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), fileName)
            if (targetFile.exists()) targetFile.delete()

            withContext(Dispatchers.Main) {
                onProgress(UpdateDownloadProgress(status = "Starting download…"))
            }

            val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            val request = DownloadManager.Request(Uri.parse(update.downloadUrl))
                .setTitle("Widget Studio v$safeVer")
                .setDescription("Downloading version v$safeVer")
                .setMimeType("application/vnd.android.package-archive")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setAllowedOverMetered(true)
                .setAllowedOverRoaming(false)
                .setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS, fileName)

            val downloadId = try {
                manager.enqueue(request)
            } catch (e: Exception) {
                return@withContext UpdateResult.Failed(e.message ?: "Could not start download.")
            }

            var status = DownloadManager.STATUS_PENDING
            var reason = 0
            var downloaded = 0L
            var total = -1L
            var lastEmittedKey = ""

            for (attempt in 0 until 480) {
                manager.query(DownloadManager.Query().setFilterById(downloadId))?.use { cursor ->
                    if (cursor.moveToFirst()) {
                        status = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
                        reason = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON))
                        downloaded = cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR))
                        total = cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES))
                    }
                }
                val percent = if (total > 0L) {
                    ((downloaded * 100L) / total).toInt().coerceIn(0, 100)
                } else {
                    null
                }
                val label = when (status) {
                    DownloadManager.STATUS_PENDING -> "Waiting for download…"
                    DownloadManager.STATUS_PAUSED -> "Download paused…"
                    DownloadManager.STATUS_RUNNING -> "Downloading v$safeVer…"
                    DownloadManager.STATUS_SUCCESSFUL -> "Download complete"
                    else -> "Preparing download…"
                }
                val key = "$label|$percent|${downloaded / 65536L}|$total"
                if (key != lastEmittedKey) {
                    lastEmittedKey = key
                    val snapshot = UpdateDownloadProgress(
                        downloadedBytes = downloaded,
                        totalBytes = total,
                        percent = percent,
                        status = label
                    )
                    withContext(Dispatchers.Main) { onProgress(snapshot) }
                }
                if (status == DownloadManager.STATUS_SUCCESSFUL || status == DownloadManager.STATUS_FAILED) {
                    break
                }
                delay(250)
            }

            if (status != DownloadManager.STATUS_SUCCESSFUL) {
                return@withContext UpdateResult.Failed("Download failed (${formatReason(reason)}). Try again.")
            }

            if (!update.sha256.isNullOrBlank() && targetFile.exists()) {
                withContext(Dispatchers.Main) {
                    onProgress(
                        UpdateDownloadProgress(
                            downloadedBytes = targetFile.length(),
                            totalBytes = targetFile.length(),
                            percent = 100,
                            status = "Verifying checksum…"
                        )
                    )
                }
                val valid = AppUpdateChecker.verifySha256(targetFile, update.sha256)
                if (!valid) {
                    targetFile.delete()
                    return@withContext UpdateResult.Failed("Update checksum mismatch. Download cancelled.")
                }
            }

            withContext(Dispatchers.Main) {
                onProgress(
                    UpdateDownloadProgress(
                        downloadedBytes = targetFile.length().takeIf { it > 0L } ?: downloaded,
                        totalBytes = targetFile.length().takeIf { it > 0L } ?: total,
                        percent = 100,
                        status = "Opening Android installer…"
                    )
                )
            }

            openInstaller(context, downloadId, targetFile)
        }

    fun canInstallUnknownApps(context: Context): Boolean =
        Build.VERSION.SDK_INT < Build.VERSION_CODES.O || context.packageManager.canRequestPackageInstalls()

    fun openInstaller(context: Context, downloadId: Long, fallbackFile: File? = null): UpdateResult {
        if (!canInstallUnknownApps(context)) {
            val settingsIntent = Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(settingsIntent)
            return UpdateResult.NeedsInstallPermission(downloadId)
        }

        val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val apkUri: Uri? = if (fallbackFile != null && fallbackFile.exists()) {
            FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", fallbackFile)
        } else {
            manager.getUriForDownloadedFile(downloadId)
        }

        if (apkUri == null) {
            return UpdateResult.Failed("Downloaded APK could not be opened. Try again.")
        }

        val installIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(apkUri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        return try {
            context.startActivity(installIntent)
            UpdateResult.InstalledPromptOpened(downloadId)
        } catch (e: Exception) {
            UpdateResult.Failed(e.message ?: "Could not launch Android installer.")
        }
    }
}
