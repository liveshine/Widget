package com.liveshine.linkwidget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import kotlin.math.max
import kotlin.math.min

/**
 * Pure Android Canvas bitmap renderers for Jetpack Glance widgets.
 * Produces crisp circular progress rings, sparkline area charts,
 * layered Bento/Glass/Bold backdrops, and vector-sharp checkbox icons.
 */
object WidgetVisuals {

    fun renderProgressRing(
        percent: Int,
        trackColor: Int,
        accentColor: Int,
        textColor: Int,
        labelText: String = "$percent%",
        sizePx: Int = 220
    ): Bitmap {
        val size = sizePx.coerceIn(96, 360)
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val stroke = size * 0.12f
        val inset = stroke / 2f + 4f
        val rect = RectF(inset, inset, size - inset, size - inset)

        val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = stroke
            color = trackColor
            strokeCap = Paint.Cap.ROUND
        }
        canvas.drawArc(rect, 0f, 360f, false, trackPaint)

        val sweep = (percent.coerceIn(0, 100) / 100f) * 360f
        if (sweep > 0f) {
            val arcPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = stroke
                color = accentColor
                strokeCap = Paint.Cap.ROUND
            }
            canvas.drawArc(rect, -90f, sweep, false, arcPaint)
        }

        val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = textColor
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            textSize = if (labelText.length <= 4) size * 0.24f else size * 0.19f
        }
        val baseline = size / 2f - (textPaint.descent() + textPaint.ascent()) / 2f
        canvas.drawText(labelText, size / 2f, baseline, textPaint)
        return bitmap
    }

    fun renderSparkline(
        points: List<Int>,
        accentColor: Int,
        widthPx: Int = 360,
        heightPx: Int = 96
    ): Bitmap {
        val w = widthPx.coerceIn(120, 640)
        val h = heightPx.coerceIn(40, 180)
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        if (points.size < 2) return bitmap

        val canvas = Canvas(bitmap)
        val padX = 12f
        val padTop = 14f
        val padBottom = 10f
        val minVal = points.minOrNull() ?: 0
        val maxVal = points.maxOrNull() ?: 1
        val span = max(1, maxVal - minVal).toFloat()
        val usableW = w - padX * 2f
        val usableH = h - padTop - padBottom

        fun xAt(i: Int): Float = padX + (i.toFloat() / (points.size - 1)) * usableW
        fun yAt(v: Int): Float = padTop + (1f - (v - minVal) / span) * usableH

        val linePath = Path()
        val fillPath = Path()
        linePath.moveTo(xAt(0), yAt(points[0]))
        fillPath.moveTo(xAt(0), h - padBottom)
        fillPath.lineTo(xAt(0), yAt(points[0]))

        for (i in 1 until points.size) {
            val prevX = xAt(i - 1)
            val prevY = yAt(points[i - 1])
            val curX = xAt(i)
            val curY = yAt(points[i])
            val midX = (prevX + curX) / 2f
            linePath.cubicTo(midX, prevY, midX, curY, curX, curY)
            fillPath.cubicTo(midX, prevY, midX, curY, curX, curY)
        }
        fillPath.lineTo(xAt(points.lastIndex), h - padBottom)
        fillPath.close()

        val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            shader = LinearGradient(
                0f, padTop, 0f, h.toFloat(),
                withAlpha(accentColor, 95),
                withAlpha(accentColor, 8),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawPath(fillPath, fillPaint)

        val linePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 6f
            color = accentColor
            strokeCap = Paint.Cap.ROUND
            strokeJoin = Paint.Join.ROUND
        }
        canvas.drawPath(linePath, linePaint)

        val lastX = xAt(points.lastIndex)
        val lastY = yAt(points.last())
        val haloPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = withAlpha(accentColor, 90)
        }
        val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = accentColor
        }
        canvas.drawCircle(lastX, lastY, 12f, haloPaint)
        canvas.drawCircle(lastX, lastY, 6.5f, dotPaint)
        return bitmap
    }

    fun renderBarMeter(
        current: Int,
        target: Int,
        segments: Int,
        trackColor: Int,
        accentColor: Int,
        widthPx: Int = 360,
        heightPx: Int = 36
    ): Bitmap {
        val w = widthPx.coerceIn(140, 640)
        val h = heightPx.coerceIn(20, 64)
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val safeTarget = max(1, target)
        val ratio = min(1f, max(0f, current.toFloat() / safeTarget.toFloat()))
        val radius = h / 2f

        val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = trackColor
        }
        val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = accentColor
        }

        if (segments in 4..12) {
            val gap = 8f
            val segW = (w - gap * (segments - 1)) / segments.toFloat()
            val filledCount = (ratio * segments).toInt().coerceIn(0, segments)
            for (i in 0 until segments) {
                val left = i * (segW + gap)
                val r = RectF(left, 2f, left + segW, h - 2f)
                canvas.drawRoundRect(r, radius, radius, if (i < filledCount) fillPaint else trackPaint)
            }
        } else {
            val bgRect = RectF(0f, 2f, w.toFloat(), h - 2f)
            canvas.drawRoundRect(bgRect, radius, radius, trackPaint)
            val fillW = w * ratio
            if (fillW > 4f) {
                val fgRect = RectF(0f, 2f, fillW.coerceAtLeast(h.toFloat()), h - 2f)
                canvas.drawRoundRect(fgRect, radius, radius, fillPaint)
            }
        }
        return bitmap
    }

    fun renderBackdrop(
        bgColor: Int,
        accentColor: Int,
        surfaceFinish: String,
        widthPx: Int = 600,
        heightPx: Int = 340,
        cornerRadiusPx: Float = 56f
    ): Bitmap {
        val w = widthPx.coerceIn(200, 900)
        val h = heightPx.coerceIn(120, 640)
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val rect = RectF(0f, 0f, w.toFloat(), h.toFloat())
        val path = Path().apply {
            addRoundRect(rect, cornerRadiusPx, cornerRadiusPx, Path.Direction.CW)
        }
        canvas.save()
        canvas.clipPath(path)

        val normalizedFinish = when (surfaceFinish.lowercase()) {
            WidgetDesign.STYLE_GLASS -> WidgetDesign.FINISH_FROSTED
            WidgetDesign.STYLE_BOLD -> WidgetDesign.FINISH_OBSIDIAN
            WidgetDesign.STYLE_MINIMAL -> WidgetDesign.FINISH_MATTE
            WidgetDesign.STYLE_BENTO -> WidgetDesign.FINISH_LAYERED
            else -> surfaceFinish.lowercase()
        }

        when (normalizedFinish) {
            WidgetDesign.FINISH_FROSTED -> {
                val base = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = LinearGradient(
                        0f, 0f, w.toFloat(), h.toFloat(),
                        blend(bgColor, Color.WHITE, 0.11f),
                        blend(bgColor, Color.BLACK, 0.12f),
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, base)
                val glow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = RadialGradient(
                        w * 0.88f, h * 0.12f, max(w, h) * 0.65f,
                        withAlpha(accentColor, 88),
                        Color.TRANSPARENT,
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, glow)
            }
            WidgetDesign.FINISH_OBSIDIAN -> {
                val base = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = LinearGradient(
                        0f, 0f, w.toFloat(), h.toFloat(),
                        blend(bgColor, accentColor, 0.22f),
                        bgColor,
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, base)
            }
            WidgetDesign.FINISH_PAPER -> {
                val base = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = LinearGradient(
                        0f, 0f, 0f, h.toFloat(),
                        blend(bgColor, Color.WHITE, 0.04f),
                        bgColor,
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, base)
            }
            WidgetDesign.FINISH_DOT_MATRIX -> {
                canvas.drawColor(bgColor)
                val lum = (0.299 * Color.red(bgColor) + 0.587 * Color.green(bgColor) + 0.114 * Color.blue(bgColor)) / 255.0
                val dotColor = withAlpha(if (lum < 0.5) Color.WHITE else Color.BLACK, 28)
                val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    style = Paint.Style.FILL
                    color = dotColor
                }
                val step = 18f
                var y = 10f
                while (y < h) {
                    var x = 10f
                    while (x < w) {
                        canvas.drawCircle(x, y, 1.8f, dotPaint)
                        x += step
                    }
                    y += step
                }
            }
            WidgetDesign.FINISH_MATTE -> {
                canvas.drawColor(bgColor)
            }
            else -> {
                val base = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = LinearGradient(
                        0f, 0f, 0f, h.toFloat(),
                        blend(bgColor, Color.WHITE, 0.05f),
                        bgColor,
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, base)
                val glow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = RadialGradient(
                        w * 0.92f, h * 0.08f, max(w, h) * 0.55f,
                        withAlpha(accentColor, 50),
                        Color.TRANSPARENT,
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, glow)
            }
        }
        canvas.restore()

        val strokeColor = when (normalizedFinish) {
            WidgetDesign.FINISH_FROSTED -> withAlpha(Color.WHITE, 88)
            WidgetDesign.FINISH_OBSIDIAN -> withAlpha(accentColor, 110)
            WidgetDesign.FINISH_DOT_MATRIX -> withAlpha(Color.WHITE, 64)
            WidgetDesign.FINISH_PAPER -> withAlpha(accentColor, 72)
            WidgetDesign.FINISH_MATTE -> withAlpha(accentColor, 48)
            else -> withAlpha(Color.WHITE, 44)
        }
        val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 3f
            color = strokeColor
        }
        val borderRect = RectF(1.5f, 1.5f, w - 1.5f, h - 1.5f)
        canvas.drawRoundRect(borderRect, cornerRadiusPx, cornerRadiusPx, borderPaint)
        return bitmap
    }

    fun renderCheckIcon(
        checked: Boolean,
        accentColor: Int,
        onAccentColor: Int,
        borderColor: Int,
        sizePx: Int = 56
    ): Bitmap {
        val size = sizePx.coerceIn(32, 96)
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val r = size * 0.30f
        val inset = 4f
        val rect = RectF(inset, inset, size - inset, size - inset)

        if (checked) {
            val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.FILL
                color = accentColor
            }
            canvas.drawRoundRect(rect, r, r, fill)

            val check = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = size * 0.12f
                color = onAccentColor
                strokeCap = Paint.Cap.ROUND
                strokeJoin = Paint.Join.ROUND
            }
            val p = Path().apply {
                moveTo(size * 0.28f, size * 0.52f)
                lineTo(size * 0.44f, size * 0.68f)
                lineTo(size * 0.74f, size * 0.34f)
            }
            canvas.drawPath(p, check)
        } else {
            val outline = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = size * 0.085f
                color = borderColor
            }
            canvas.drawRoundRect(rect, r, r, outline)
        }
        return bitmap
    }

    fun withAlpha(color: Int, alpha: Int): Int =
        Color.argb(alpha.coerceIn(0, 255), Color.red(color), Color.green(color), Color.blue(color))

    fun blend(c1: Int, c2: Int, ratio: Float): Int {
        val t = min(1f, max(0f, ratio))
        val r = (Color.red(c1) * (1f - t) + Color.red(c2) * t).toInt()
        val g = (Color.green(c1) * (1f - t) + Color.green(c2) * t).toInt()
        val b = (Color.blue(c1) * (1f - t) + Color.blue(c2) * t).toInt()
        return Color.rgb(r, g, b)
    }
}
