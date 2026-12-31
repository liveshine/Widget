package com.liveshine.linkwidget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL

object WidgetImageCache {
    private const val DIR_NAME = "widget_images"
    private const val MAX_DOWNLOAD_BYTES = 8 * 1024 * 1024
    private const val TARGET_W = 520
    private const val TARGET_H = 420

    fun cacheIfNeeded(context: Context, design: WidgetDesign): String {
        val source = design.imageUri.ifBlank { design.imageUrl }
        if (source.isBlank()) return ""

        val dir = File(context.filesDir, DIR_NAME).apply { mkdirs() }
        val targetFile = File(dir, "${design.id.replace(Regex("[^A-Za-z0-9_-]"), "_")}.jpg")

        return try {
            val bitmap = decodeSource(context, source) ?: return design.cachedImagePath
            FileOutputStream(targetFile).use { out ->
                bitmap.compress(Bitmap.CompressFormat.JPEG, 86, out)
            }
            targetFile.absolutePath
        } catch (_: Exception) {
            design.cachedImagePath
        }
    }

    fun loadBitmap(context: Context, design: WidgetDesign): Bitmap? {
        if (design.cachedImagePath.isNotBlank()) {
            val file = File(design.cachedImagePath)
            if (file.exists()) {
                BitmapFactory.decodeFile(file.absolutePath)?.let { return it }
            }
        }
        val source = design.imageUri.ifBlank { design.imageUrl }
        if (source.isBlank()) return null
        return try {
            decodeSource(context, source)
        } catch (_: Exception) {
            null
        }
    }

    private fun decodeSource(context: Context, source: String): Bitmap? {
        val bytes = if (source.startsWith("content://") || source.startsWith("file://")) {
            context.contentResolver.openInputStream(Uri.parse(source))?.use { readLimited(it) }
        } else {
            val connection = URL(source).openConnection() as HttpURLConnection
            try {
                connection.connectTimeout = 5_000
                connection.readTimeout = 7_000
                connection.setRequestProperty("User-Agent", "Mozilla/5.0 WidgetStudio/1.0")
                connection.inputStream.use { readLimited(it) }
            } finally {
                connection.disconnect()
            }
        } ?: return null

        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
        val options = BitmapFactory.Options().apply {
            inSampleSize = sampleSize(bounds.outWidth, bounds.outHeight, TARGET_W, TARGET_H)
            inPreferredConfig = Bitmap.Config.ARGB_8888
        }
        return BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
    }

    private fun readLimited(input: InputStream): ByteArray {
        val out = ByteArrayOutputStream()
        val buf = ByteArray(8 * 1024)
        var total = 0
        while (true) {
            val n = input.read(buf)
            if (n < 0) break
            total += n
            if (total > MAX_DOWNLOAD_BYTES) throw IllegalArgumentException("Image exceeds 8 MB limit.")
            out.write(buf, 0, n)
        }
        return out.toByteArray()
    }

    private fun sampleSize(w: Int, h: Int, reqW: Int, reqH: Int): Int {
        if (w <= 0 || h <= 0) return 1
        var s = 1
        while (w / (s * 2) >= reqW && h / (s * 2) >= reqH) s *= 2
        return s
    }
}
