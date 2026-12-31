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
import java.io.FileInputStream
import java.io.FileOutputStream

data class UpdateDownloadProgress(
    val downloadedBytes: Long = 0L,
    val totalBytes: Long = -1L,
    val percent: Int? = null,
    val status: String = "Starting download…"
)

sealed class UpdateResult {
    data class InstalledPromptOpened(val downloadId: Long) : UpdateResult()
    data class NeedsInstallPermission(val downloadId: Long) : UpdateResult()
    data class SignatureConflict(
        val fileName: String,
        val versionName: String,
        val installedSha: String?,
        val incomingSha: String
    ) : UpdateResult()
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
            val publicTarget = try {
                File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), fileName)
            } catch (_: Exception) {
                null
            }
            val appTarget = File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), fileName)

            withContext(Dispatchers.Main) {
                onProgress(UpdateDownloadProgress(status = "Starting download…"))
            }

            val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            val request = DownloadManager.Request(Uri.parse(update.downloadUrl))
                .setTitle("Widget Studio v$safeVer")
                .setDescription("Saved in Downloads so it stays safe if you reinstall")
                .setMimeType("application/vnd.android.package-archive")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setAllowedOverMetered(true)
                .setAllowedOverRoaming(false)

            // Save to public Downloads/ so the APK survives uninstalling an older debug-signed app.
            val savedToPublic = try {
                if (publicTarget != null && publicTarget.exists()) publicTarget.delete()
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
                true
            } catch (_: Exception) {
                if (appTarget.exists()) appTarget.delete()
                request.setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS, fileName)
                false
            }
            val fallbackFile = if (savedToPublic) publicTarget else appTarget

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

            // Copy to a temporary cache file via DownloadManager FD for reliable checksum + signing check on Android 8-15.
            val verifyFile = File(context.cacheDir, "verify_update.apk")
            if (verifyFile.exists()) verifyFile.delete()
            val copiedOk = try {
                manager.openDownloadedFile(downloadId)?.use { pfd ->
                    FileInputStream(pfd.fileDescriptor).use { input ->
                        FileOutputStream(verifyFile).use { output ->
                            input.copyTo(output)
                        }
                    }
                }
                verifyFile.exists() && verifyFile.length() > 0L
            } catch (_: Exception) {
                false
            }
            val inspectFile = when {
                copiedOk -> verifyFile
                fallbackFile != null && fallbackFile.exists() -> fallbackFile
                else -> null
            }

            try {
                if (inspectFile != null) {
                    if (!update.sha256.isNullOrBlank()) {
                        withContext(Dispatchers.Main) {
                            onProgress(
                                UpdateDownloadProgress(
                                    downloadedBytes = inspectFile.length(),
                                    totalBytes = inspectFile.length(),
                                    percent = 100,
                                    status = "Verifying checksum…"
                                )
                            )
                        }
                        val valid = AppUpdateChecker.verifySha256(inspectFile, update.sha256)
                        if (!valid) {
                            manager.remove(downloadId)
                            return@withContext UpdateResult.Failed("Update checksum mismatch. Download cancelled.")
                        }
                    }

                    // Pre-check signing certificate so users never hit the cryptic Android package-conflict dialog.
                    val installedSha = AppUpdateChecker.installedSigningSha256(context)
                    val incomingSha = AppUpdateChecker.archiveSigningSha256(context, inspectFile)
                    if (incomingSha != null && installedSha != null && !installedSha.equals(incomingSha, ignoreCase = true)) {
                        return@withContext UpdateResult.SignatureConflict(
                            fileName = fileName,
                            versionName = safeVer,
                            installedSha = installedSha,
                            incomingSha = incomingSha
                        )
                    }
                }
            } finally {
                if (verifyFile.exists()) verifyFile.delete()
            }

            withContext(Dispatchers.Main) {
                onProgress(
                    UpdateDownloadProgress(
                        downloadedBytes = fallbackFile?.length()?.takeIf { it > 0L } ?: downloaded,
                        totalBytes = fallbackFile?.length()?.takeIf { it > 0L } ?: total,
                        percent = 100,
                        status = "Opening Android installer…"
                    )
                )
            }

            openInstaller(context, downloadId, fallbackFile)
        }

    fun canInstallUnknownApps(context: Context): Boolean =
        Build.VERSION.SDK_INT < Build.VERSION_CODES.O || context.packageManager.canRequestPackageInstalls()

    fun requestUninstallSelf(context: Context) {
        val intent = Intent(Intent.ACTION_DELETE, Uri.parse("package:${context.packageName}"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        try {
            context.startActivity(intent)
        } catch (_: Exception) {
            // Fallback to App Info screen
            val appInfo = Intent(
                Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(appInfo)
        }
    }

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
        val apkUri: Uri? = manager.getUriForDownloadedFile(downloadId) ?: if (
            fallbackFile != null && fallbackFile.exists()
        ) {
            try {
                FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", fallbackFile)
            } catch (_: Exception) {
                null
            }
        } else {
            null
        }

        if (apkUri == null) {
            return UpdateResult.Failed("Downloaded APK could not be opened. Open Downloads and tap the file.")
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
