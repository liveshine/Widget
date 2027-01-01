package com.liveshine.linkwidget

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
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
import java.time.ZoneOffset
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import kotlin.math.abs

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
    val trackBg: ColorProvider,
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
            trackBg = GlanceTheme.colors.secondaryContainer,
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
        val tile = WidgetVisuals.withAlpha(WidgetVisuals.blend(bg, fg, 0.12f), 205)
        val track = WidgetVisuals.withAlpha(fg, 44)
        ResolvedPalette(
            bgArgb = bg,
            tileArgb = tile,
            fgArgb = fg,
            mutedArgb = muted,
            accentArgb = ac,
            onAccentArgb = onAc,
            background = ColorProvider(composeColor(bg)),
            tileBg = ColorProvider(composeColor(tile)),
            trackBg = ColorProvider(composeColor(track)),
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
            "Tap to compose a bespoke Android widget",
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
        surfaceFinish = design.surfaceFinish.ifBlank { design.visualStyle },
        widthPx = if (wide) 640 else 380,
        heightPx = if (tall) 460 else if (compact) 180 else 320,
        cornerRadiusPx = 62f
    )

    val openIntent = LinkLauncher.buildLaunchIntent(
        context = context,
        rawUrl = design.url,
        openMode = design.openMode,
        targetPackage = design.targetPackage,
        targetActivity = design.targetActivity
    )

    val blocks = design.effectiveBlocks()
    val targetChip = design.describeTarget()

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
                .padding(if (compact) 10.dp else 13.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (!compact && (design.eyebrow.isNotBlank() || targetChip.isNotBlank() || design.liveSource != WidgetDesign.LIVE_NONE)) {
                Row(
                    modifier = GlanceModifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(modifier = GlanceModifier.defaultWeight(), verticalAlignment = Alignment.CenterVertically) {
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
                        } else if (targetChip.isNotBlank()) {
                            Box(
                                modifier = GlanceModifier
                                    .cornerRadius(99.dp)
                                    .background(palette.tileBg)
                                    .padding(horizontal = 8.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    targetChip,
                                    style = TextStyle(color = palette.accent, fontSize = 10.sp, fontWeight = FontWeight.Medium),
                                    maxLines = 1
                                )
                            }
                        }
                    }
                    Spacer(GlanceModifier.width(4.dp))
                    if (design.liveSource != WidgetDesign.LIVE_NONE) {
                        Box(
                            modifier = GlanceModifier
                                .cornerRadius(99.dp)
                                .background(palette.tileBg)
                                .clickable(actionRunCallback<RefreshLiveWidgetAction>())
                                .padding(horizontal = if (square) 7.dp else 8.dp, vertical = 2.dp)
                        ) {
                            Text(
                                if (square) "↻" else "↻ ${design.lastUpdated.ifBlank { "Sync" }}",
                                style = TextStyle(color = palette.accent, fontSize = 10.sp, fontWeight = FontWeight.Medium),
                                maxLines = 1
                            )
                        }
                    } else if (design.eyebrow.isNotBlank() && targetChip.isNotBlank() && !square) {
                        Text(
                            targetChip,
                            style = TextStyle(color = palette.onSurfaceMuted, fontSize = 10.sp, fontWeight = FontWeight.Medium),
                            maxLines = 1
                        )
                    }
                }
                Spacer(GlanceModifier.height(6.dp))
            }

            if (compact) {
                if (blocks.size >= 2) {
                    Row(modifier = GlanceModifier.fillMaxWidth().defaultWeight(), verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = GlanceModifier.defaultWeight()) {
                            GlanceBlockRenderer(context, design, blocks[0], bitmap, palette, openIntent, compact = true, square = false, tall = false, wide = wide)
                        }
                        Spacer(GlanceModifier.width(6.dp))
                        Column(modifier = GlanceModifier.defaultWeight()) {
                            GlanceBlockRenderer(context, design, blocks[1], bitmap, palette, openIntent, compact = true, square = false, tall = false, wide = wide)
                        }
                    }
                } else {
                    GlanceBlockRenderer(context, design, blocks.first(), bitmap, palette, openIntent, compact = true, square = false, tall = false, wide = wide)
                }
            } else if (square) {
                if (blocks.size >= 2) {
                    Column(modifier = GlanceModifier.fillMaxWidth().defaultWeight(), verticalAlignment = Alignment.CenterVertically) {
                        blocks.take(2).forEachIndexed { idx, blk ->
                            if (idx > 0) Spacer(GlanceModifier.height(5.dp))
                            GlanceBlockRenderer(context, design, blk, bitmap, palette, openIntent, compact = false, square = true, tall = false, wide = false)
                        }
                    }
                } else {
                    GlanceBlockRenderer(context, design, blocks.first(), bitmap, palette, openIntent, compact = false, square = true, tall = false, wide = false)
                }
            } else if (design.layoutMode == WidgetDesign.LAYOUT_COMPACT_BAR) {
                if (blocks.size >= 2) {
                    Row(modifier = GlanceModifier.fillMaxWidth().defaultWeight(), verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = GlanceModifier.defaultWeight()) {
                            GlanceBlockRenderer(context, design, blocks[0], bitmap, palette, openIntent, compact = false, square = false, tall = tall, wide = wide)
                        }
                        Spacer(GlanceModifier.width(8.dp))
                        Column(modifier = GlanceModifier.defaultWeight()) {
                            GlanceBlockRenderer(context, design, blocks[1], bitmap, palette, openIntent, compact = false, square = false, tall = tall, wide = wide)
                        }
                    }
                } else {
                    GlanceBlockRenderer(context, design, blocks.first(), bitmap, palette, openIntent, compact = false, square = false, tall = tall, wide = wide)
                }
            } else if (blocks.size >= 2 && (design.layoutMode == WidgetDesign.LAYOUT_SPLIT_HERO || design.layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC)) {
                Row(
                    modifier = GlanceModifier.fillMaxWidth().defaultWeight(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = GlanceModifier.defaultWeight()) {
                        GlanceBlockRenderer(context, design, blocks[0], bitmap, palette, openIntent, compact = false, square = false, tall = tall, wide = false)
                    }
                    Spacer(GlanceModifier.width(8.dp))
                    Column(modifier = GlanceModifier.defaultWeight()) {
                        blocks.drop(1).take(2).forEachIndexed { idx, blk ->
                            if (idx > 0) Spacer(GlanceModifier.height(6.dp))
                            GlanceBlockRenderer(context, design, blk, bitmap, palette, openIntent, compact = false, square = false, tall = tall, wide = false)
                        }
                    }
                }
            } else {
                Column(modifier = GlanceModifier.fillMaxWidth().defaultWeight(), verticalAlignment = Alignment.CenterVertically) {
                    blocks.take(if (tall) 3 else 2).forEachIndexed { idx, blk ->
                        if (idx > 0) Spacer(GlanceModifier.height(6.dp))
                        GlanceBlockRenderer(context, design, blk, bitmap, palette, openIntent, compact = false, square = false, tall = tall, wide = wide)
                    }
                }
            }
        }
    }
}

@Composable
private fun GlanceBlockRenderer(
    context: Context,
    d: WidgetDesign,
    b: WidgetBlock,
    bitmap: Bitmap?,
    p: ResolvedPalette,
    openIntent: Intent,
    compact: Boolean,
    square: Boolean,
    tall: Boolean,
    wide: Boolean
) {
    when (b.type) {
        WidgetBlock.COUNTDOWN -> {
            val dInfo = WidgetDesign.computeDaysUntil(b.targetDate)
            val daysLabel = dInfo?.let { if (it.first == 0L) "Today" else "${abs(it.first)}d" } ?: d.metricValue.ifBlank { "Soon" }
            val subText = dInfo?.second.orEmpty()
            Row(
                modifier = GlanceModifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = GlanceModifier.defaultWeight()) {
                    Text(
                        b.targetDate.ifBlank { "Target" },
                        style = TextStyle(color = p.accent, fontSize = 10.sp, fontWeight = FontWeight.Medium),
                        maxLines = 1
                    )
                    Text(
                        b.eventTitle.ifBlank { d.title },
                        style = TextStyle(color = p.onSurface, fontSize = if (compact || square) 13.sp else 15.sp, fontWeight = FontWeight.Bold),
                        maxLines = 1
                    )
                    if (!compact && b.note.isNotBlank()) {
                        Text(b.note, style = TextStyle(color = p.onSurfaceMuted, fontSize = 10.sp), maxLines = 1)
                    }
                }
                Spacer(GlanceModifier.width(8.dp))
                Box(
                    modifier = GlanceModifier
                        .cornerRadius(14.dp)
                        .background(p.tileBg)
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(daysLabel, style = TextStyle(color = p.accent, fontSize = if (compact) 18.sp else 22.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                        if (subText.isNotBlank() && !compact) {
                            Text(subText, style = TextStyle(color = p.onSurfaceMuted, fontSize = 9.sp), maxLines = 1)
                        }
                    }
                }
            }
        }

        WidgetBlock.RING_GAUGE -> {
            val safeT = b.target.coerceAtLeast(1)
            val pct = ((b.current * 100f) / safeT).toInt().coerceIn(0, 100)
            val ringLabel = if (safeT != 100) "${b.current}/$safeT" else "$pct%"
            val ringBitmap = WidgetVisuals.renderProgressRing(
                percent = pct,
                trackColor = p.tileArgb,
                accentColor = p.accentArgb,
                textColor = p.fgArgb,
                labelText = ringLabel,
                sizePx = if (compact) 128 else if (tall) 210 else 180
            )
            val ringDim = if (compact) 46.dp else if (square) 58.dp else 64.dp
            Row(
                modifier = GlanceModifier.fillMaxWidth().cornerRadius(14.dp).background(p.tileBg).padding(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = GlanceModifier.defaultWeight()) {
                    Text(
                        b.label.ifBlank { d.title },
                        style = TextStyle(color = p.onSurface, fontSize = if (compact) 12.sp else 13.sp, fontWeight = FontWeight.Bold),
                        maxLines = 1
                    )
                    if (!compact && b.unit.isNotBlank()) {
                        Text("${b.current} of $safeT ${b.unit}", style = TextStyle(color = p.onSurfaceMuted, fontSize = 10.sp), maxLines = 1)
                    }
                    if (!compact) {
                        Spacer(GlanceModifier.height(6.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            BlockStepPill("−", b.id, -1, p, secondary = true)
                            Spacer(GlanceModifier.width(5.dp))
                            BlockStepPill("+${b.step.coerceAtLeast(1)}", b.id, 1, p, secondary = false)
                        }
                    }
                }
                Spacer(GlanceModifier.width(6.dp))
                Image(
                    provider = ImageProvider(ringBitmap),
                    contentDescription = "$pct%",
                    modifier = GlanceModifier.width(ringDim).height(ringDim)
                )
            }
        }

        WidgetBlock.BAR_METER -> {
            val safeT = b.target.coerceAtLeast(1)
            val barBmp = WidgetVisuals.renderBarMeter(
                current = b.current,
                target = safeT,
                segments = b.segments,
                trackColor = p.tileArgb,
                accentColor = p.accentArgb,
                widthPx = 360,
                heightPx = 32
            )
            val blocks = d.effectiveBlocks()
            val isNarrowSplit = blocks.size >= 2 && (d.layoutMode == WidgetDesign.LAYOUT_SPLIT_HERO || d.layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC)
            Column(
                modifier = GlanceModifier.fillMaxWidth().cornerRadius(14.dp).background(p.tileBg).padding(9.dp)
            ) {
                if (isNarrowSplit) {
                    Text(b.label.ifBlank { d.title }, style = TextStyle(color = p.onSurface, fontSize = 11.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                    Text("${b.current}/$safeT ${b.unit}", style = TextStyle(color = p.accent, fontSize = 11.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                } else {
                    Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Text(b.label.ifBlank { d.title }, style = TextStyle(color = p.onSurface, fontSize = 12.sp, fontWeight = FontWeight.Bold), modifier = GlanceModifier.defaultWeight(), maxLines = 1)
                        Text("${b.current}/$safeT ${b.unit}", style = TextStyle(color = p.accent, fontSize = 11.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                    }
                }
                Spacer(GlanceModifier.height(5.dp))
                Image(
                    provider = ImageProvider(barBmp),
                    contentDescription = "${b.current} of $safeT",
                    contentScale = ContentScale.FillBounds,
                    modifier = GlanceModifier.fillMaxWidth().height(10.dp)
                )
                if (!compact) {
                    Spacer(GlanceModifier.height(6.dp))
                    Row(modifier = GlanceModifier.fillMaxWidth(), horizontalAlignment = Alignment.End) {
                        BlockStepPill("−", b.id, -1, p, secondary = true)
                        Spacer(GlanceModifier.width(5.dp))
                        BlockStepPill("+${b.step.coerceAtLeast(1)}", b.id, 1, p, secondary = false)
                    }
                }
            }
        }

        WidgetBlock.STREAK_DOTS -> {
            val doneCount = b.days.count { it.done }
            Column(
                modifier = GlanceModifier.fillMaxWidth().cornerRadius(14.dp).background(p.tileBg).padding(8.dp)
            ) {
                Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Text(b.label.ifBlank { "Streak" }, style = TextStyle(color = p.onSurface, fontSize = 11.sp, fontWeight = FontWeight.Bold), modifier = GlanceModifier.defaultWeight(), maxLines = 1)
                    Text("$doneCount/${b.days.size}", style = TextStyle(color = p.accent, fontSize = 10.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                }
                Spacer(GlanceModifier.height(6.dp))
                Row(modifier = GlanceModifier.fillMaxWidth()) {
                    b.days.take(7).forEachIndexed { idx, day ->
                        if (idx > 0) Spacer(GlanceModifier.width(3.dp))
                        Box(
                            modifier = GlanceModifier
                                .defaultWeight()
                                .cornerRadius(8.dp)
                                .background(if (day.done) p.accent else p.trackBg)
                                .clickable(
                                    actionRunCallback<ToggleStreakDotAction>(
                                        actionParametersOf(
                                            WidgetActionKeys.BLOCK_ID to b.id,
                                            WidgetActionKeys.ITEM_INDEX to idx
                                        )
                                    )
                                )
                                .padding(vertical = 5.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                day.label,
                                style = TextStyle(color = if (day.done) p.onAccent else p.onSurfaceMuted, fontSize = 10.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                        }
                    }
                }
            }
        }

        WidgetBlock.CHECKLIST -> {
            val denseStack = tall && d.effectiveBlocks().size >= 3 && d.layoutMode != WidgetDesign.LAYOUT_SPLIT_HERO && d.layoutMode != WidgetDesign.LAYOUT_BENTO_MOSAIC
            val maxRows = when {
                compact -> 1
                square -> 3
                denseStack -> 2
                tall -> 4
                else -> 3
            }
            Column(modifier = GlanceModifier.fillMaxWidth()) {
                if (b.label.isNotBlank() && !compact) {
                    Row(modifier = GlanceModifier.fillMaxWidth()) {
                        Text(b.label, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp, fontWeight = FontWeight.Bold), modifier = GlanceModifier.defaultWeight(), maxLines = 1)
                        Text("${b.items.count { it.done }}/${b.items.size}", style = TextStyle(color = p.accent, fontSize = 10.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                    }
                    Spacer(GlanceModifier.height(4.dp))
                }
                b.items.take(maxRows).forEachIndexed { idx, row ->
                    val iconBmp = WidgetVisuals.renderCheckIcon(row.done, p.accentArgb, p.onAccentArgb, p.mutedArgb)
                    if (idx > 0) Spacer(GlanceModifier.height(4.dp))
                    Row(
                        modifier = GlanceModifier
                            .fillMaxWidth()
                            .cornerRadius(10.dp)
                            .background(p.tileBg)
                            .clickable(
                                actionRunCallback<ToggleBlockCheckAction>(
                                    actionParametersOf(
                                        WidgetActionKeys.BLOCK_ID to b.id,
                                        WidgetActionKeys.ITEM_INDEX to idx
                                    )
                                )
                            )
                            .padding(horizontal = 8.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Image(
                            provider = ImageProvider(iconBmp),
                            contentDescription = if (row.done) "Done" else "Pending",
                            modifier = GlanceModifier.width(15.dp).height(15.dp)
                        )
                        Spacer(GlanceModifier.width(7.dp))
                        Text(
                            row.text,
                            style = TextStyle(
                                color = if (row.done) p.onSurfaceMuted else p.onSurface,
                                fontSize = if (square) 10.sp else 11.sp,
                                textDecoration = if (row.done) TextDecoration.LineThrough else TextDecoration.None
                            ),
                            maxLines = 1
                        )
                    }
                }
            }
        }

        WidgetBlock.FLASHCARD -> {
            val entries = b.entries.ifEmpty { listOf(d.title) }
            val idx = b.activeIndex.coerceIn(0, entries.lastIndex)
            val entry = entries[idx]
            val parts = entry.split(" — ", " - ", " | ", limit = 2)
            val front = parts.first().trim()
            val back = parts.getOrNull(1)?.trim().orEmpty()
            Column(
                modifier = GlanceModifier.fillMaxWidth().cornerRadius(14.dp).background(p.tileBg).padding(10.dp)
            ) {
                Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Text(b.label.ifBlank { d.title }, style = TextStyle(color = p.accent, fontSize = 10.sp, fontWeight = FontWeight.Bold), modifier = GlanceModifier.defaultWeight(), maxLines = 1)
                    Text("${idx + 1}/${entries.size}", style = TextStyle(color = p.onSurfaceMuted, fontSize = 10.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                }
                Spacer(GlanceModifier.height(4.dp))
                Text(front, style = TextStyle(color = p.onSurface, fontSize = if (square) 13.sp else 15.sp, fontWeight = FontWeight.Bold), maxLines = 2)
                if (back.isNotBlank()) {
                    Text(back, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 1)
                }
                if (entries.size > 1 && !compact) {
                    Spacer(GlanceModifier.height(6.dp))
                    Row(modifier = GlanceModifier.fillMaxWidth(), horizontalAlignment = Alignment.End) {
                        Box(
                            modifier = GlanceModifier
                                .cornerRadius(99.dp)
                                .background(p.accent)
                                .clickable(
                                    actionRunCallback<CycleFlashcardAction>(
                                        actionParametersOf(
                                            WidgetActionKeys.BLOCK_ID to b.id,
                                            WidgetActionKeys.PROGRESS_DELTA to 1
                                        )
                                    )
                                )
                                .padding(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text("${b.ctaLabel.ifBlank { "Next" }} ›", style = TextStyle(color = p.onAccent, fontSize = 10.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                        }
                    }
                }
            }
        }

        WidgetBlock.LIVE_CLOCK -> {
            val multi = d.effectiveBlocks().size >= 2
            val tightClock = (compact || square) && multi
            Column(
                modifier = GlanceModifier.fillMaxWidth().cornerRadius(14.dp).background(p.tileBg).padding(if (tightClock) 6.dp else 9.dp)
            ) {
                Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Text(b.cityLabel.ifBlank { "Local" }, style = TextStyle(color = p.onSurfaceMuted, fontSize = if (tightClock) 9.sp else 10.sp, fontWeight = FontWeight.Bold), modifier = GlanceModifier.defaultWeight(), maxLines = 1)
                    if (b.badgeText.isNotBlank()) {
                        Text(b.badgeText, style = TextStyle(color = p.accent, fontSize = if (tightClock) 8.sp else 9.sp, fontWeight = FontWeight.Medium), maxLines = 1)
                    }
                }
                if (b.offsetMinutes == 0) {
                    val views = RemoteViews(context.packageName, R.layout.widget_clock_live)
                    AndroidRemoteViews(remoteViews = views)
                } else {
                    val zoneTime = ZonedDateTime.now(ZoneOffset.ofTotalSeconds(b.offsetMinutes * 60))
                    Text(
                        zoneTime.format(DateTimeFormatter.ofPattern("HH:mm")),
                        style = TextStyle(color = p.accent, fontSize = if (tightClock) 19.sp else if (compact) 23.sp else if (tall) 32.sp else 28.sp, fontWeight = FontWeight.Bold),
                        maxLines = 1
                    )
                    Text(
                        zoneTime.format(DateTimeFormatter.ofPattern("EEE, d MMM")),
                        style = TextStyle(color = p.onSurfaceMuted, fontSize = if (tightClock) 9.sp else 10.sp),
                        maxLines = 1
                    )
                }
            }
        }

        WidgetBlock.HERO_STAT -> {
            val multi = d.effectiveBlocks().size >= 2
            val tightStat = (compact || square) && multi
            Column(modifier = GlanceModifier.fillMaxWidth()) {
                Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Text(b.label.ifBlank { d.title }, style = TextStyle(color = p.onSurfaceMuted, fontSize = if (tightStat) 10.sp else 11.sp, fontWeight = FontWeight.Medium), modifier = GlanceModifier.defaultWeight(), maxLines = 1)
                    if (compact && d.liveSource != WidgetDesign.LIVE_NONE) {
                        Box(
                            modifier = GlanceModifier
                                .cornerRadius(99.dp)
                                .background(p.tileBg)
                                .clickable(actionRunCallback<RefreshLiveWidgetAction>())
                                .padding(horizontal = 6.dp, vertical = 1.dp)
                        ) {
                            Text("↻", style = TextStyle(color = p.accent, fontSize = 10.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                        }
                    }
                }
                Text(
                    b.value.ifBlank { d.metricValue.ifBlank { "—" } },
                    style = TextStyle(color = p.accent, fontSize = if (tightStat) 21.sp else if (compact) 24.sp else if (tall) 36.sp else 32.sp, fontWeight = FontWeight.Bold),
                    maxLines = 1
                )
                if (b.caption.isNotBlank() || d.metricLabel.isNotBlank()) {
                    Text(b.caption.ifBlank { d.metricLabel }, style = TextStyle(color = p.onSurface, fontSize = if (tightStat) 10.sp else 11.sp), maxLines = 1)
                }
            }
        }

        WidgetBlock.SPARKLINE -> {
            val pts = b.points.ifEmpty { d.sparkline }
            val tightSpark = (compact || square) && d.effectiveBlocks().size >= 2
            if (pts.size >= 2) {
                val sparkBmp = WidgetVisuals.renderSparkline(pts, p.accentArgb, widthPx = 300, heightPx = 100)
                Column(modifier = GlanceModifier.fillMaxWidth().cornerRadius(14.dp).background(p.tileBg).padding(if (tightSpark) 6.dp else 8.dp)) {
                    Image(
                        provider = ImageProvider(sparkBmp),
                        contentDescription = b.label.ifBlank { "Trend" },
                        contentScale = ContentScale.Fit,
                        modifier = GlanceModifier.fillMaxWidth().height(if (tightSpark) 26.dp else if (tall) 58.dp else 38.dp)
                    )
                    Text(
                        b.label.ifBlank { d.lastUpdated.ifBlank { "${pts.size} pts" } },
                        style = TextStyle(color = p.onSurfaceMuted, fontSize = 9.sp),
                        maxLines = 1
                    )
                }
            }
        }

        WidgetBlock.ACTION_TILES -> {
            val list = b.tiles.ifEmpty { d.actions }.ifEmpty { listOf(WidgetAction(d.buttonLabel, d.url)) }.take(if (compact) 2 else 4)
            val rows = if (square && list.size > 2) list.chunked(2) else if (square) list.map { listOf(it) } else if (wide && list.size > 2) list.chunked(2) else listOf(list)
            Column(modifier = GlanceModifier.fillMaxWidth()) {
                if (b.label.isNotBlank() && !compact) {
                    Text(b.label, style = TextStyle(color = p.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                    Spacer(GlanceModifier.height(5.dp))
                }
                rows.forEachIndexed { rIdx, rowItems ->
                    if (rIdx > 0) Spacer(GlanceModifier.height(5.dp))
                    Row(modifier = GlanceModifier.fillMaxWidth()) {
                        rowItems.forEachIndexed { cIdx, action ->
                            if (cIdx > 0) Spacer(GlanceModifier.width(5.dp))
                            val tileIntent = if (action.url.isNotBlank() || action.targetPackage.isNotBlank() || action.targetActivity.isNotBlank()) {
                                LinkLauncher.buildLaunchIntent(
                                    context = context,
                                    rawUrl = action.url,
                                    openMode = d.openMode,
                                    targetPackage = action.targetPackage.ifBlank { d.targetPackage },
                                    targetActivity = action.targetActivity.ifBlank { d.targetActivity }
                                )
                            } else {
                                openIntent
                            }
                            Box(
                                modifier = GlanceModifier
                                    .defaultWeight()
                                    .cornerRadius(12.dp)
                                    .background(if (rIdx == 0 && cIdx == 0) p.accent else p.tileBg)
                                    .clickable(actionStartActivity(tileIntent))
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                                contentAlignment = Alignment.CenterStart
                            ) {
                                Text(
                                    "${action.label} ↗",
                                    style = TextStyle(
                                        color = if (rIdx == 0 && cIdx == 0) p.onAccent else p.onSurface,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold
                                    ),
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }
        }

        WidgetBlock.MEDIA_CARD -> {
            val isNarrowSplit = d.effectiveBlocks().size >= 2 && (d.layoutMode == WidgetDesign.LAYOUT_SPLIT_HERO || d.layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC)
            val badge = b.badge.ifBlank { d.buttonLabel }
            val sub = b.subtitle.ifBlank { d.subtitle }
            if (isNarrowSplit && !compact && !square) {
                Column(modifier = GlanceModifier.fillMaxWidth().cornerRadius(14.dp).background(p.tileBg).padding(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = GlanceModifier.fillMaxWidth()) {
                        if (bitmap != null) {
                            Image(
                                provider = ImageProvider(bitmap),
                                contentDescription = b.label.ifBlank { d.title },
                                contentScale = ContentScale.Crop,
                                modifier = GlanceModifier.width(38.dp).height(38.dp).cornerRadius(10.dp)
                            )
                        }
                        Spacer(GlanceModifier.defaultWeight())
                        if (badge.isNotBlank()) {
                            Box(modifier = GlanceModifier.cornerRadius(99.dp).background(p.accent).padding(horizontal = 8.dp, vertical = 3.dp)) {
                                Text(badge, style = TextStyle(color = p.onAccent, fontSize = 9.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                            }
                        }
                    }
                    Spacer(GlanceModifier.height(5.dp))
                    Text(b.label.ifBlank { d.title }, style = TextStyle(color = p.onSurface, fontSize = 12.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                    if (sub.isNotBlank()) {
                        Text(sub, style = TextStyle(color = p.onSurfaceMuted, fontSize = 10.sp), maxLines = 1)
                    }
                }
            } else {
                Row(verticalAlignment = Alignment.CenterVertically, modifier = GlanceModifier.fillMaxWidth()) {
                    if (bitmap != null) {
                        val dim = if (compact) 42.dp else if (tall) 76.dp else 56.dp
                        Image(
                            provider = ImageProvider(bitmap),
                            contentDescription = b.label.ifBlank { d.title },
                            contentScale = ContentScale.Crop,
                            modifier = GlanceModifier.width(dim).height(dim).cornerRadius(14.dp)
                        )
                        Spacer(GlanceModifier.width(10.dp))
                    }
                    Column(modifier = GlanceModifier.defaultWeight()) {
                        Text(b.label.ifBlank { d.title }, style = TextStyle(color = p.onSurface, fontSize = if (compact) 13.sp else 15.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                        if (sub.isNotBlank() && !compact) {
                            Text(sub, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 2)
                        }
                    }
                    if (!compact && badge.isNotBlank()) {
                        Spacer(GlanceModifier.width(6.dp))
                        Box(modifier = GlanceModifier.cornerRadius(99.dp).background(p.accent).padding(horizontal = 10.dp, vertical = 5.dp)) {
                            Text(badge, style = TextStyle(color = p.onAccent, fontSize = 10.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                        }
                    }
                }
            }
        }

        else -> {
            Column(
                modifier = GlanceModifier.fillMaxWidth().cornerRadius(14.dp).background(p.tileBg).padding(9.dp)
            ) {
                Text(
                    b.text.ifBlank { d.subtitle.ifBlank { d.title } },
                    style = TextStyle(color = p.onSurface, fontSize = if (compact) 11.sp else 12.sp, fontWeight = FontWeight.Medium),
                    maxLines = if (tall) 3 else 2
                )
                if (!compact && b.author.isNotBlank()) {
                    Spacer(GlanceModifier.height(3.dp))
                    Text("— ${b.author}", style = TextStyle(color = p.accent, fontSize = 10.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                }
            }
        }
    }
}

@Composable
private fun BlockStepPill(label: String, blockId: String, delta: Int, p: ResolvedPalette, secondary: Boolean) {
    Box(
        modifier = GlanceModifier
            .cornerRadius(99.dp)
            .background(if (secondary) p.trackBg else p.accent)
            .clickable(
                actionRunCallback<AdjustBlockGaugeAction>(
                    actionParametersOf(
                        WidgetActionKeys.BLOCK_ID to blockId,
                        WidgetActionKeys.PROGRESS_DELTA to delta
                    )
                )
            )
            .padding(horizontal = 11.dp, vertical = 4.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            label,
            style = TextStyle(
                color = if (secondary) p.onSurface else p.onAccent,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            ),
            maxLines = 1
        )
    }
}

private fun composeColor(argb: Int): Color = Color(
    red = android.graphics.Color.red(argb) / 255f,
    green = android.graphics.Color.green(argb) / 255f,
    blue = android.graphics.Color.blue(argb) / 255f,
    alpha = android.graphics.Color.alpha(argb) / 255f
)
