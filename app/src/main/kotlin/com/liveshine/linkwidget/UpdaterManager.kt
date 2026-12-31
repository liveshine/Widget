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

sealed class UpdateResult {
    data class InstalledPromptOpened(val downloadId: Long) : UpdateResult()
    data class NeedsInstallPermission(val downloadId: Long) : UpdateResult()
    data class Failed(val message: String) : UpdateResult()
}

object UpdaterManager {
    suspend fun downloadAndInstall(context: Context, update: AppUpdate): UpdateResult =
        withContext(Dispatchers.IO) {
            val fileName = "widget-studio-${update.versionCode}.apk"
            val targetFile = File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), fileName)
            if (targetFile.exists()) targetFile.delete()

            val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            val request = DownloadManager.Request(Uri.parse(update.downloadUrl))
                .setTitle("Widget Studio update")
                .setDescription("Downloading version ${update.versionName}")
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
            for (attempt in 0 until 240) {
                manager.query(DownloadManager.Query().setFilterById(downloadId))?.use { cursor ->
                    if (cursor.moveToFirst()) {
                        status = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
                        reason = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON))
                    }
                }
                if (status == DownloadManager.STATUS_SUCCESSFUL || status == DownloadManager.STATUS_FAILED) {
                    break
                }
                delay(500)
            }

            if (status != DownloadManager.STATUS_SUCCESSFUL) {
                val detail = if (reason != 0) " (code $reason)" else ""
                return@withContext UpdateResult.Failed("Download failed$detail. Try again.")
            }

            if (!update.sha256.isNullOrBlank() && targetFile.exists()) {
                val valid = AppUpdateChecker.verifySha256(targetFile, update.sha256)
                if (!valid) {
                    targetFile.delete()
                    return@withContext UpdateResult.Failed("Update checksum mismatch. Download cancelled.")
                }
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
