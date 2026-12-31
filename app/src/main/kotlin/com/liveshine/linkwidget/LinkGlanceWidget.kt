package com.liveshine.linkwidget

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.widget.RemoteViews
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.GlanceTheme
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalSize
import androidx.glance.action.actionParametersOf
import androidx.glance.action.clickable
import androidx.glance.appwidget.AndroidRemoteViews
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.ContentScale
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextDecoration
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import java.time.LocalDate
import java.time.format.DateTimeFormatter

class LinkGlanceWidget : GlanceAppWidget() {
    override val sizeMode: SizeMode = SizeMode.Responsive(
        setOf(
            DpSize(120.dp, 64.dp),   // 2x1 compact
            DpSize(160.dp, 140.dp),  // 2x2 square
            DpSize(250.dp, 120.dp),  // 4x2 wide
            DpSize(280.dp, 210.dp)   // 4x3 large
        )
    )

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(id)
        val saved = WidgetPreferences.getForWidget(context, widgetId)
        val design = saved ?: WidgetPreferences.getLatest(context)
        if (saved == null && design != null) {
            WidgetPreferences.saveForWidget(context, widgetId, design)
        }
        val bitmap = design?.let { WidgetImageCache.loadBitmap(context, it) }

        provideContent {
            GlanceTheme {
                if (design == null) EmptyWidget(context)
                else MaterialWidgetCard(context, design, bitmap)
            }
        }
    }

    override suspend fun onDelete(context: Context, glanceId: GlanceId) {
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(glanceId)
        WidgetPreferences.removeWidgets(context, intArrayOf(widgetId))
        super.onDelete(context, glanceId)
    }
}

private data class ResolvedPalette(
    val bgArgb: Int,
    val tileArgb: Int,
    val fgArgb: Int,
    val mutedArgb: Int,
    val accentArgb: Int,
    val onAccentArgb: Int,
    val background: ColorProvider,
    val tileBg: ColorProvider,
    val onSurface: ColorProvider,
    val onSurfaceMuted: ColorProvider,
    val accent: ColorProvider,
    val onAccent: ColorProvider
)

@Composable
private fun resolvePalette(context: Context, design: WidgetDesign): ResolvedPalette {
    val dynamic = design.colorMode == WidgetDesign.COLOR_DYNAMIC
    return if (dynamic) {
        val bg = GlanceTheme.colors.widgetBackground.getColor(context).toArgb()
        val fg = GlanceTheme.colors.onSurface.getColor(context).toArgb()
        val muted = GlanceTheme.colors.onSurfaceVariant.getColor(context).toArgb()
        val ac = GlanceTheme.colors.primary.getColor(context).toArgb()
        val onAc = GlanceTheme.colors.onPrimary.getColor(context).toArgb()
        val tile = WidgetVisuals.withAlpha(GlanceTheme.colors.secondaryContainer.getColor(context).toArgb(), 155)
        ResolvedPalette(
            bgArgb = bg,
            tileArgb = tile,
            fgArgb = fg,
            mutedArgb = muted,
            accentArgb = ac,
            onAccentArgb = onAc,
            background = GlanceTheme.colors.widgetBackground,
            tileBg = ColorProvider(composeColor(tile)),
            onSurface = GlanceTheme.colors.onSurface,
            onSurfaceMuted = GlanceTheme.colors.onSurfaceVariant,
            accent = GlanceTheme.colors.primary,
            onAccent = GlanceTheme.colors.onPrimary
        )
    } else {
        val bg = design.background()
        val fg = design.foreground()
        val ac = design.accent()
        val onAc = design.onAccent()
        val muted = WidgetVisuals.withAlpha(fg, 190)
        val tile = WidgetVisuals.withAlpha(WidgetVisuals.blend(bg, fg, 0.14f), 195)
        ResolvedPalette(
            bgArgb = bg,
            tileArgb = tile,
            fgArgb = fg,
            mutedArgb = muted,
            accentArgb = ac,
            onAccentArgb = onAc,
            background = ColorProvider(composeColor(bg)),
            tileBg = ColorProvider(composeColor(tile)),
            onSurface = ColorProvider(composeColor(fg)),
            onSurfaceMuted = ColorProvider(composeColor(muted)),
            accent = ColorProvider(composeColor(ac)),
            onAccent = ColorProvider(composeColor(onAc))
        )
    }
}

@Composable
private fun GlanceModifier.widgetCornerRadius(): GlanceModifier =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        this.cornerRadius(android.R.dimen.system_app_widget_background_radius)
    } else {
        this.cornerRadius(26.dp)
    }

@Composable
private fun EmptyWidget(context: Context) {
    val openApp = Intent(context, MainActivity::class.java)
    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .appWidgetBackground()
            .widgetCornerRadius()
            .background(GlanceTheme.colors.widgetBackground)
            .clickable(actionStartActivity(openApp))
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalAlignment = Alignment.Start
    ) {
        Text(
            "Widget Studio",
            style = TextStyle(color = GlanceTheme.colors.primary, fontSize = 11.sp, fontWeight = FontWeight.Medium)
        )
        Spacer(GlanceModifier.height(4.dp))
        Text(
            "Tap to design an interactive Bento widget",
            style = TextStyle(color = GlanceTheme.colors.onSurface, fontSize = 14.sp, fontWeight = FontWeight.Bold)
        )
    }
}

@Composable
private fun MaterialWidgetCard(context: Context, design: WidgetDesign, bitmap: Bitmap?) {
    val size = LocalSize.current
    val compact = size.height < 100.dp
    val square = !compact && size.width < 220.dp
    val wide = size.width >= 230.dp
    val tall = size.height >= 190.dp
    val palette = resolvePalette(context, design)

    val backdropBitmap = WidgetVisuals.renderBackdrop(
        bgColor = palette.bgArgb,
        accentColor = palette.accentArgb,
        visualStyle = design.visualStyle,
        widthPx = if (wide) 640 else 380,
        heightPx = if (tall) 460 else if (compact) 180 else 320,
        cornerRadiusPx = 62f
    )

    val openIntent = if (design.url.isBlank()) {
        Intent(context, MainActivity::class.java)
    } else {
        Intent(Intent.ACTION_VIEW, Uri.parse(design.url))
    }

    Box(
        modifier = GlanceModifier
            .fillMaxSize()
            .appWidgetBackground()
            .widgetCornerRadius()
            .background(ImageProvider(backdropBitmap))
            .clickable(actionStartActivity(openIntent))
    ) {
        Column(
            modifier = GlanceModifier
                .fillMaxSize()
                .padding(if (compact) 11.dp else 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (!compact && (design.eyebrow.isNotBlank() || design.liveSource != WidgetDesign.LIVE_NONE)) {
                Row(
                    modifier = GlanceModifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    if (design.eyebrow.isNotBlank()) {
                        Box(
                            modifier = GlanceModifier
                                .cornerRadius(99.dp)
                                .background(palette.tileBg)
                                .padding(horizontal = 8.dp, vertical = 2.dp)
                        ) {
                            Text(
                                design.eyebrow,
                                style = TextStyle(color = palette.accent, fontSize = 10.sp, fontWeight = FontWeight.Medium),
                                maxLines = 1
                            )
                        }
                    }
                    Spacer(GlanceModifier.defaultWeight())
                    if (design.kind == "list" && design.items.isNotEmpty()) {
                        Text(
                            "${design.completedCount()}/${design.items.size}",
                            style = TextStyle(color = palette.onSurfaceMuted, fontSize = 10.sp, fontWeight = FontWeight.Medium),
                            maxLines = 1
                        )
                    } else if (design.liveSource != WidgetDesign.LIVE_NONE) {
                        Box(
                            modifier = GlanceModifier
                                .cornerRadius(99.dp)
                                .background(palette.tileBg)
                                .clickable(actionRunCallback<RefreshLiveWidgetAction>())
                                .padding(horizontal = 8.dp, vertical = 2.dp)
                        ) {
                            Text(
                                "↻ ${design.lastUpdated.ifBlank { "Sync" }}",
                                style = TextStyle(color = palette.accent, fontSize = 10.sp, fontWeight = FontWeight.Medium),
                                maxLines = 1
                            )
                        }
                    }
                }
                Spacer(GlanceModifier.height(6.dp))
            }

            when (design.kind) {
                "progress" -> ProgressBentoTemplate(design, palette, compact, square)
                "metric" -> MetricBentoTemplate(design, palette, compact, square)
                "clock" -> ClockBentoTemplate(context, design, palette, compact)
                "calendar" -> CalendarBentoTemplate(design, palette, compact, tall)
                "list" -> ChecklistBentoTemplate(design, palette, compact, tall)
                "actions" -> ShortcutsBentoTemplate(design, palette, openIntent, wide, square)
                "media" -> MediaTemplate(design, bitmap, palette, compact)
                "image" -> ImageTemplate(design, bitmap, palette, compact, tall)
                else -> TextTemplate(design, palette, compact)
            }
        }
    }
}

@Composable
private fun ProgressBentoTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean, square: Boolean) {
    val ringLabel = if (d.targetValue != 100 && d.targetValue > 0) {
        "${d.currentValue}/${d.targetValue}"
    } else {
        "${d.progressPercent}%"
    }
    val ringBitmap = WidgetVisuals.renderProgressRing(
        percent = d.progressPercent,
        trackColor = p.tileArgb,
        accentColor = p.accentArgb,
        textColor = p.fgArgb,
        labelText = ringLabel,
        sizePx = if (compact) 128 else 210
    )

    Row(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        val ringDim = if (compact) 46.dp else if (square) 62.dp else 78.dp
        Image(
            provider = ImageProvider(ringBitmap),
            contentDescription = "${d.progressPercent}% progress",
            modifier = GlanceModifier.width(ringDim).height(ringDim)
        )
        Spacer(GlanceModifier.width(if (compact) 8.dp else 12.dp))
        Column(modifier = GlanceModifier.defaultWeight()) {
            Text(
                d.title,
                style = TextStyle(color = p.onSurface, fontSize = if (compact) 13.sp else 16.sp, fontWeight = FontWeight.Bold),
                maxLines = 1
            )
            if (d.metricLabel.isNotBlank()) {
                Text(
                    d.metricLabel,
                    style = TextStyle(color = p.accent, fontSize = 11.sp, fontWeight = FontWeight.Medium),
                    maxLines = 1
                )
            } else if (d.subtitle.isNotBlank() && !compact) {
                Text(
                    d.subtitle,
                    style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp),
                    maxLines = 1
                )
            }
            if (!compact) {
                Spacer(GlanceModifier.height(8.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    StepPillButton("−", -1, p, secondary = true)
                    Spacer(GlanceModifier.width(6.dp))
                    StepPillButton("+${d.stepSize.coerceAtLeast(1)}", 1, p, secondary = false)
                }
            }
        }
    }
}

@Composable
private fun StepPillButton(label: String, delta: Int, p: ResolvedPalette, secondary: Boolean) {
    Box(
        modifier = GlanceModifier
            .cornerRadius(99.dp)
            .background(if (secondary) p.tileBg else p.accent)
            .clickable(
                actionRunCallback<AdjustProgressAction>(
                    actionParametersOf(WidgetActionKeys.PROGRESS_DELTA to delta)
                )
            )
            .padding(horizontal = 13.dp, vertical = 5.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            label,
            style = TextStyle(
                color = if (secondary) p.onSurface else p.onAccent,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold
            ),
            maxLines = 1
        )
    }
}

@Composable
private fun MetricBentoTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean, square: Boolean) {
    Row(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = GlanceModifier.defaultWeight()) {
            Text(
                d.title.ifBlank { d.metricLabel },
                style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp, fontWeight = FontWeight.Medium),
                maxLines = 1
            )
            Text(
                d.metricValue.ifBlank { "—" },
                style = TextStyle(
                    color = p.accent,
                    fontSize = if (compact) 24.sp else if (square) 30.sp else 36.sp,
                    fontWeight = FontWeight.Bold
                ),
                maxLines = 1
            )
            if (d.metricLabel.isNotBlank() && !compact) {
                Text(
                    d.metricLabel,
                    style = TextStyle(color = p.onSurface, fontSize = 11.sp),
                    maxLines = 1
                )
            }
        }
        if (!compact && !square && d.sparkline.size >= 2) {
            Spacer(GlanceModifier.width(10.dp))
            val sparkBmp = WidgetVisuals.renderSparkline(d.sparkline, p.accentArgb, widthPx = 280, heightPx = 96)
            Image(
                provider = ImageProvider(sparkBmp),
                contentDescription = "Trend",
                contentScale = ContentScale.Fit,
                modifier = GlanceModifier.width(108.dp).height(46.dp)
            )
        }
    }
    if (!compact && d.subtitle.isNotBlank() && d.liveSource == WidgetDesign.LIVE_QUOTE) {
        Spacer(GlanceModifier.height(4.dp))
        Text(d.subtitle, style = TextStyle(color = p.onSurface, fontSize = 12.sp), maxLines = 2)
    } else if (!compact && d.subtitle.isNotBlank()) {
        Spacer(GlanceModifier.height(4.dp))
        Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 10.sp), maxLines = 1)
    }
}

@Composable
private fun ChecklistBentoTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean, tall: Boolean) {
    Text(
        d.title,
        style = TextStyle(color = p.onSurface, fontSize = if (compact) 13.sp else 15.sp, fontWeight = FontWeight.Bold),
        maxLines = 1
    )
    Spacer(GlanceModifier.height(5.dp))
    val checked = d.normalizedChecked()
    val maxRows = when {
        compact -> 1
        tall -> 4
        else -> 3
    }
    d.items.take(maxRows).forEachIndexed { idx, label ->
        val isDone = checked.getOrElse(idx) { false }
        val iconBmp = WidgetVisuals.renderCheckIcon(
            checked = isDone,
            accentColor = p.accentArgb,
            onAccentColor = p.onAccentArgb,
            borderColor = p.mutedArgb
        )
        if (idx > 0) Spacer(GlanceModifier.height(4.dp))
        Row(
            modifier = GlanceModifier
                .fillMaxWidth()
                .cornerRadius(12.dp)
                .background(p.tileBg)
                .clickable(
                    actionRunCallback<ToggleChecklistItemAction>(
                        actionParametersOf(WidgetActionKeys.ITEM_INDEX to idx)
                    )
                )
                .padding(horizontal = 9.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Image(
                provider = ImageProvider(iconBmp),
                contentDescription = if (isDone) "Done" else "Not done",
                modifier = GlanceModifier.width(18.dp).height(18.dp)
            )
            Spacer(GlanceModifier.width(8.dp))
            Text(
                label,
                style = TextStyle(
                    color = if (isDone) p.onSurfaceMuted else p.onSurface,
                    fontSize = 12.sp,
                    textDecoration = if (isDone) TextDecoration.LineThrough else TextDecoration.None
                ),
                maxLines = 1
            )
        }
    }
}

@Composable
private fun ClockBentoTemplate(context: Context, d: WidgetDesign, p: ResolvedPalette, compact: Boolean) {
    val views = RemoteViews(context.packageName, R.layout.widget_clock_live)
    val today = LocalDate.now()
    Row(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = GlanceModifier.defaultWeight()) {
            AndroidRemoteViews(remoteViews = views)
            Text(
                today.format(DateTimeFormatter.ofPattern("EEEE, d MMM")),
                style = TextStyle(color = p.onSurface, fontSize = if (compact) 11.sp else 12.sp, fontWeight = FontWeight.Medium),
                maxLines = 1
            )
        }
        if (!compact && d.subtitle.isNotBlank()) {
            Box(
                modifier = GlanceModifier
                    .cornerRadius(14.dp)
                    .background(p.tileBg)
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                Text(
                    d.subtitle,
                    style = TextStyle(color = p.accent, fontSize = 11.sp, fontWeight = FontWeight.Medium),
                    maxLines = 2
                )
            }
        }
    }
}

@Composable
private fun CalendarBentoTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean, tall: Boolean) {
    val today = LocalDate.now()
    Row(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = GlanceModifier
                .cornerRadius(16.dp)
                .background(p.accent)
                .padding(horizontal = 12.dp, vertical = 8.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    today.format(DateTimeFormatter.ofPattern("EEE")).uppercase(),
                    style = TextStyle(color = p.onAccent, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                )
                Text(
                    today.dayOfMonth.toString(),
                    style = TextStyle(color = p.onAccent, fontSize = if (compact) 20.sp else 26.sp, fontWeight = FontWeight.Bold)
                )
            }
        }
        Spacer(GlanceModifier.width(10.dp))
        Column(modifier = GlanceModifier.defaultWeight()) {
            val maxItems = if (compact) 1 else if (tall) 3 else 2
            d.items.take(maxItems).forEachIndexed { idx, item ->
                if (idx > 0) Spacer(GlanceModifier.height(4.dp))
                Box(
                    modifier = GlanceModifier
                        .fillMaxWidth()
                        .cornerRadius(10.dp)
                        .background(p.tileBg)
                        .padding(horizontal = 8.dp, vertical = 5.dp)
                ) {
                    Text(item, style = TextStyle(color = p.onSurface, fontSize = 11.sp), maxLines = 1)
                }
            }
            if (d.items.isEmpty()) {
                Text(
                    today.format(DateTimeFormatter.ofPattern("MMMM yyyy")),
                    style = TextStyle(color = p.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                )
                Text(
                    d.subtitle.ifBlank { "No events added yet" },
                    style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp),
                    maxLines = 1
                )
            }
        }
    }
}

@Composable
private fun ShortcutsBentoTemplate(
    d: WidgetDesign,
    p: ResolvedPalette,
    fallbackIntent: Intent,
    wide: Boolean,
    square: Boolean
) {
    Text(
        d.title,
        style = TextStyle(color = p.onSurface, fontSize = 14.sp, fontWeight = FontWeight.Bold),
        maxLines = 1
    )
    Spacer(GlanceModifier.height(7.dp))
    val list = d.actions.ifEmpty { listOf(WidgetAction(d.buttonLabel, d.url)) }.take(if (square) 2 else 4)
    val rows = if (wide && list.size > 2) list.chunked(2) else listOf(list)
    rows.forEachIndexed { rIdx, rowItems ->
        if (rIdx > 0) Spacer(GlanceModifier.height(6.dp))
        Row(modifier = GlanceModifier.fillMaxWidth()) {
            rowItems.forEachIndexed { cIdx, action ->
                if (cIdx > 0) Spacer(GlanceModifier.width(6.dp))
                val intent = if (action.url.isNotBlank()) {
                    Intent(Intent.ACTION_VIEW, Uri.parse(action.url))
                } else {
                    fallbackIntent
                }
                Box(
                    modifier = GlanceModifier
                        .defaultWeight()
                        .cornerRadius(14.dp)
                        .background(if (rIdx == 0 && cIdx == 0) p.accent else p.tileBg)
                        .clickable(actionStartActivity(intent))
                        .padding(horizontal = 12.dp, vertical = 9.dp),
                    contentAlignment = Alignment.CenterStart
                ) {
                    Text(
                        "${action.label} ↗",
                        style = TextStyle(
                            color = if (rIdx == 0 && cIdx == 0) p.onAccent else p.onSurface,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        ),
                        maxLines = 1
                    )
                }
            }
        }
    }
}

@Composable
private fun MediaTemplate(d: WidgetDesign, bitmap: Bitmap?, p: ResolvedPalette, compact: Boolean) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        if (bitmap != null) {
            val dim = if (compact) 44.dp else 62.dp
            Image(
                provider = ImageProvider(bitmap),
                contentDescription = d.title,
                contentScale = ContentScale.Crop,
                modifier = GlanceModifier.width(dim).height(dim).cornerRadius(14.dp)
            )
            Spacer(GlanceModifier.width(12.dp))
        }
        Column {
            Text(d.title, style = TextStyle(color = p.onSurface, fontSize = 15.sp, fontWeight = FontWeight.Bold), maxLines = 1)
            if (d.subtitle.isNotBlank()) {
                Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 2)
            }
        }
    }
}

@Composable
private fun ImageTemplate(d: WidgetDesign, bitmap: Bitmap?, p: ResolvedPalette, compact: Boolean, tall: Boolean) {
    if (bitmap != null && !compact) {
        Image(
            provider = ImageProvider(bitmap),
            contentDescription = d.title,
            contentScale = ContentScale.Crop,
            modifier = GlanceModifier.fillMaxWidth().height(if (tall) 108.dp else 72.dp).cornerRadius(16.dp)
        )
        Spacer(GlanceModifier.height(6.dp))
    }
    Text(d.title, style = TextStyle(color = p.onSurface, fontSize = 15.sp, fontWeight = FontWeight.Bold), maxLines = 1)
    if (d.subtitle.isNotBlank()) {
        Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 1)
    }
}

@Composable
private fun TextTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean) {
    Text(d.title, style = TextStyle(color = p.onSurface, fontSize = if (compact) 15.sp else 19.sp, fontWeight = FontWeight.Bold), maxLines = 2)
    if (d.subtitle.isNotBlank()) {
        Spacer(GlanceModifier.height(3.dp))
        Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = if (compact) 11.sp else 12.sp), maxLines = if (compact) 1 else 2)
    }
}

private fun composeColor(argb: Int): Color = Color(
    red = android.graphics.Color.red(argb) / 255f,
    green = android.graphics.Color.green(argb) / 255f,
    blue = android.graphics.Color.blue(argb) / 255f,
    alpha = android.graphics.Color.alpha(argb) / 255f
)
