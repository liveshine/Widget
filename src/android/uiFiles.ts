import type { RepoFile } from './coreFiles';

export const UI_AND_TEST_FILES: RepoFile[] = [
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/ui/theme/Theme.kt',
    category: 'Material 3 UI',
    language: 'kotlin',
    summary: 'Full Material 3 Dynamic Color theme using Android 12+ dynamicDarkColorScheme / dynamicLightColorScheme with calm tonal fallback.',
    content: `package com.liveshine.linkwidget.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.liveshine.linkwidget.R

val OutfitFont = FontFamily(
    Font(R.font.outfit_medium, FontWeight.Medium),
    Font(R.font.outfit_semibold, FontWeight.SemiBold),
    Font(R.font.outfit_bold, FontWeight.Bold)
)

val PlusJakartaSansFont = FontFamily(
    Font(R.font.plus_jakarta_sans_regular, FontWeight.Normal),
    Font(R.font.plus_jakarta_sans_medium, FontWeight.Medium),
    Font(R.font.plus_jakarta_sans_semibold, FontWeight.SemiBold),
    Font(R.font.plus_jakarta_sans_bold, FontWeight.Bold)
)

private val FallbackDark = darkColorScheme(
    primary = Color(0xFFA5D0BC),
    onPrimary = Color(0xFF103226),
    primaryContainer = Color(0xFF244A3B),
    onPrimaryContainer = Color(0xFFCFE8DC),
    secondary = Color(0xFFB9C8C0),
    secondaryContainer = Color(0xFF38463F),
    onSecondaryContainer = Color(0xFFDCE6E0),
    surface = Color(0xFF101412),
    surfaceContainerLow = Color(0xFF161B18),
    surfaceContainer = Color(0xFF1C221F),
    surfaceContainerHigh = Color(0xFF242B27),
    onSurface = Color(0xFFE3E8E4),
    onSurfaceVariant = Color(0xFFB8C2BC),
    outlineVariant = Color(0xFF343D38)
)

private val FallbackLight = lightColorScheme(
    primary = Color(0xFF3B6352),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFCFE8DC),
    onPrimaryContainer = Color(0xFF122920),
    secondary = Color(0xFF516159),
    secondaryContainer = Color(0xFFDCE6E0),
    onSecondaryContainer = Color(0xFF1C2822),
    surface = Color(0xFFF7F9F7),
    surfaceContainerLow = Color(0xFFF0F3F1),
    surfaceContainer = Color(0xFFE8EDE9),
    surfaceContainerHigh = Color(0xFFE0E6E2),
    onSurface = Color(0xFF181C1A),
    onSurfaceVariant = Color(0xFF4A544E),
    outlineVariant = Color(0xFFCBD3CE)
)

private val StudioTypography = Typography(
    displayLarge = TextStyle(fontFamily = OutfitFont, fontSize = 57.sp, lineHeight = 64.sp, fontWeight = FontWeight.Bold, letterSpacing = (-0.5).sp),
    displayMedium = TextStyle(fontFamily = OutfitFont, fontSize = 45.sp, lineHeight = 52.sp, fontWeight = FontWeight.Bold, letterSpacing = (-0.4).sp),
    displaySmall = TextStyle(fontFamily = OutfitFont, fontSize = 36.sp, lineHeight = 44.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.3).sp),
    headlineLarge = TextStyle(fontFamily = OutfitFont, fontSize = 32.sp, lineHeight = 38.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.3).sp),
    headlineMedium = TextStyle(fontFamily = OutfitFont, fontSize = 28.sp, lineHeight = 34.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.2).sp),
    headlineSmall = TextStyle(fontFamily = OutfitFont, fontSize = 24.sp, lineHeight = 30.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.2).sp),
    titleLarge = TextStyle(fontFamily = OutfitFont, fontSize = 20.sp, lineHeight = 26.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.2).sp),
    titleMedium = TextStyle(fontFamily = PlusJakartaSansFont, fontSize = 16.sp, lineHeight = 22.sp, fontWeight = FontWeight.SemiBold),
    titleSmall = TextStyle(fontFamily = PlusJakartaSansFont, fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight.SemiBold),
    bodyLarge = TextStyle(fontFamily = PlusJakartaSansFont, fontSize = 16.sp, lineHeight = 24.sp, fontWeight = FontWeight.Normal),
    bodyMedium = TextStyle(fontFamily = PlusJakartaSansFont, fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight.Normal),
    bodySmall = TextStyle(fontFamily = PlusJakartaSansFont, fontSize = 12.sp, lineHeight = 16.sp, fontWeight = FontWeight.Normal),
    labelLarge = TextStyle(fontFamily = PlusJakartaSansFont, fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight.Medium),
    labelMedium = TextStyle(fontFamily = PlusJakartaSansFont, fontSize = 12.sp, lineHeight = 16.sp, fontWeight = FontWeight.Medium),
    labelSmall = TextStyle(fontFamily = PlusJakartaSansFont, fontSize = 11.sp, lineHeight = 14.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.2.sp)
)

private val StudioShapes = Shapes(
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun WidgetStudioTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> FallbackDark
        else -> FallbackLight
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = StudioTypography,
        shapes = StudioShapes,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/GlanceWidgetReceiver.kt',
    category: 'Material 3 UI',
    language: 'kotlin',
    summary: 'Registers LinkGlanceWidget with the Android AppWidget host.',
    content: `package com.liveshine.linkwidget

import androidx.glance.appwidget.GlanceAppWidgetReceiver

class GlanceWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = LinkGlanceWidget()
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/LinkGlanceWidget.kt',
    category: 'Material 3 UI',
    language: 'kotlin',
    summary: 'Complete Material 3 Glance renderer with GlanceTheme dynamic colors, system corner radius, ContentScale.Crop, WCAG button ink, live TextClock, and 4 responsive tiers.',
    content: `package com.liveshine.linkwidget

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

    val showEyebrow = design.customPropBool("showEyebrow", true)
    val showSubtitle = design.customPropBool("showSubtitle", true)
    val tightDensity = design.customPropValue("density", "cozy").lowercase() == "compact"
    val renderDesign = if (showSubtitle) design else design.copy(subtitle = "")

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
                .padding(if (compact || tightDensity) 10.dp else 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (!compact && ((showEyebrow && design.eyebrow.isNotBlank()) || design.liveSource != WidgetDesign.LIVE_NONE || (design.kind == "list" && design.items.isNotEmpty()))) {
                Row(
                    modifier = GlanceModifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    if (showEyebrow && design.eyebrow.isNotBlank()) {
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
                            "\${design.completedCount()}/\${design.items.size}",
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
                                "↻ \${design.lastUpdated.ifBlank { "Sync" }}",
                                style = TextStyle(color = palette.accent, fontSize = 10.sp, fontWeight = FontWeight.Medium),
                                maxLines = 1
                            )
                        }
                    }
                }
                Spacer(GlanceModifier.height(if (tightDensity) 4.dp else 6.dp))
            }

            when (renderDesign.kind) {
                "progress" -> ProgressBentoTemplate(renderDesign, palette, compact, square, tall)
                "metric" -> MetricBentoTemplate(renderDesign, palette, compact, square, tall)
                "clock" -> ClockBentoTemplate(context, renderDesign, palette, compact, square, tall)
                "calendar" -> CalendarBentoTemplate(renderDesign, palette, compact, square, tall)
                "list" -> ChecklistBentoTemplate(renderDesign, palette, compact, square, tall)
                "actions" -> ShortcutsBentoTemplate(renderDesign, palette, openIntent, wide, square, tall)
                "media" -> MediaTemplate(renderDesign, bitmap, palette, compact, square, tall)
                "image" -> ImageTemplate(renderDesign, bitmap, palette, compact, square, tall)
                else -> TextTemplate(renderDesign, palette, compact, square, tall)
            }
        }
    }
}

@Composable
private fun ProgressBentoTemplate(
    d: WidgetDesign,
    p: ResolvedPalette,
    compact: Boolean,
    square: Boolean,
    tall: Boolean
) {
    val ringLabel = if (d.targetValue != 100 && d.targetValue > 0) {
        "\${d.currentValue}/\${d.targetValue}"
    } else {
        "\${d.progressPercent}%"
    }
    val ringBitmap = WidgetVisuals.renderProgressRing(
        percent = d.progressPercent,
        trackColor = p.tileArgb,
        accentColor = p.accentArgb,
        textColor = p.fgArgb,
        labelText = ringLabel,
        sizePx = if (compact) 128 else if (tall) 240 else 200
    )

    if (square) {
        Column(
            modifier = GlanceModifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Image(
                provider = ImageProvider(ringBitmap),
                contentDescription = "\${d.progressPercent}% progress",
                modifier = GlanceModifier.width(64.dp).height(64.dp)
            )
            Spacer(GlanceModifier.height(6.dp))
            Text(
                d.title,
                style = TextStyle(color = p.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Bold),
                maxLines = 1
            )
            Spacer(GlanceModifier.height(6.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                StepPillButton("−", -1, p, secondary = true)
                Spacer(GlanceModifier.width(6.dp))
                StepPillButton("+\${d.stepSize.coerceAtLeast(1)}", 1, p, secondary = false)
            }
        }
        return
    }

    Row(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        val ringDim = if (compact) 46.dp else if (tall) 92.dp else 76.dp
        Image(
            provider = ImageProvider(ringBitmap),
            contentDescription = "\${d.progressPercent}% progress",
            modifier = GlanceModifier.width(ringDim).height(ringDim)
        )
        Spacer(GlanceModifier.width(if (compact) 8.dp else 12.dp))
        Column(modifier = GlanceModifier.defaultWeight()) {
            Text(
                d.title,
                style = TextStyle(
                    color = p.onSurface,
                    fontSize = if (compact) 13.sp else if (tall) 19.sp else 16.sp,
                    fontWeight = FontWeight.Bold
                ),
                maxLines = if (tall) 2 else 1
            )
            if (d.metricLabel.isNotBlank()) {
                Text(
                    d.metricLabel,
                    style = TextStyle(color = p.accent, fontSize = 11.sp, fontWeight = FontWeight.Medium),
                    maxLines = 1
                )
            }
            if (tall && d.subtitle.isNotBlank()) {
                Spacer(GlanceModifier.height(2.dp))
                Text(
                    d.subtitle,
                    style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp),
                    maxLines = 2
                )
            }
            if (!compact) {
                Spacer(GlanceModifier.height(if (tall) 10.dp else 8.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    StepPillButton("−", -1, p, secondary = true)
                    Spacer(GlanceModifier.width(6.dp))
                    StepPillButton("+\${d.stepSize.coerceAtLeast(1)}", 1, p, secondary = false)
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
private fun MetricBentoTemplate(
    d: WidgetDesign,
    p: ResolvedPalette,
    compact: Boolean,
    square: Boolean,
    tall: Boolean
) {
    if (square) {
        Column(
            modifier = GlanceModifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                d.title.ifBlank { d.metricLabel },
                style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp, fontWeight = FontWeight.Medium),
                maxLines = 1
            )
            Spacer(GlanceModifier.height(4.dp))
            Text(
                d.metricValue.ifBlank { "—" },
                style = TextStyle(color = p.accent, fontSize = 30.sp, fontWeight = FontWeight.Bold),
                maxLines = 1
            )
            Spacer(GlanceModifier.height(4.dp))
            Box(
                modifier = GlanceModifier
                    .cornerRadius(99.dp)
                    .background(p.tileBg)
                    .padding(horizontal = 8.dp, vertical = 3.dp)
            ) {
                Text(
                    d.metricLabel.ifBlank { d.lastUpdated.ifBlank { "Live" } },
                    style = TextStyle(color = p.onSurface, fontSize = 10.sp),
                    maxLines = 1
                )
            }
        }
        return
    }

    if (tall) {
        Column(modifier = GlanceModifier.fillMaxWidth()) {
            Text(
                d.title.ifBlank { d.metricLabel },
                style = TextStyle(color = p.onSurfaceMuted, fontSize = 12.sp, fontWeight = FontWeight.Medium),
                maxLines = 1
            )
            Text(
                d.metricValue.ifBlank { "—" },
                style = TextStyle(color = p.accent, fontSize = 40.sp, fontWeight = FontWeight.Bold),
                maxLines = 1
            )
            if (d.metricLabel.isNotBlank()) {
                Text(d.metricLabel, style = TextStyle(color = p.onSurface, fontSize = 12.sp), maxLines = 1)
            }
            if (d.sparkline.size >= 2) {
                Spacer(GlanceModifier.height(10.dp))
                val sparkBmp = WidgetVisuals.renderSparkline(d.sparkline, p.accentArgb, widthPx = 420, heightPx = 120)
                Box(
                    modifier = GlanceModifier
                        .fillMaxWidth()
                        .cornerRadius(14.dp)
                        .background(p.tileBg)
                        .padding(8.dp)
                ) {
                    Image(
                        provider = ImageProvider(sparkBmp),
                        contentDescription = "Trend",
                        contentScale = ContentScale.Fit,
                        modifier = GlanceModifier.fillMaxWidth().height(54.dp)
                    )
                }
            } else if (d.subtitle.isNotBlank()) {
                Spacer(GlanceModifier.height(6.dp))
                Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 2)
            }
        }
        return
    }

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
                    fontSize = if (compact) 24.sp else 36.sp,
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
        if (!compact && d.sparkline.size >= 2) {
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
private fun ChecklistBentoTemplate(
    d: WidgetDesign,
    p: ResolvedPalette,
    compact: Boolean,
    square: Boolean,
    tall: Boolean
) {
    Text(
        d.title,
        style = TextStyle(color = p.onSurface, fontSize = if (compact || square) 13.sp else 15.sp, fontWeight = FontWeight.Bold),
        maxLines = 1
    )
    Spacer(GlanceModifier.height(5.dp))
    val checked = d.normalizedChecked()
    val maxRows = when {
        compact -> 1
        square -> 3
        tall -> 5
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
                .padding(horizontal = if (square) 7.dp else 9.dp, vertical = if (tall) 7.dp else 5.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Image(
                provider = ImageProvider(iconBmp),
                contentDescription = if (isDone) "Done" else "Not done",
                modifier = GlanceModifier.width(16.dp).height(16.dp)
            )
            Spacer(GlanceModifier.width(7.dp))
            Text(
                label,
                style = TextStyle(
                    color = if (isDone) p.onSurfaceMuted else p.onSurface,
                    fontSize = if (square) 10.sp else 12.sp,
                    textDecoration = if (isDone) TextDecoration.LineThrough else TextDecoration.None
                ),
                maxLines = 1
            )
        }
    }
}

@Composable
private fun ClockBentoTemplate(
    context: Context,
    d: WidgetDesign,
    p: ResolvedPalette,
    compact: Boolean,
    square: Boolean,
    tall: Boolean
) {
    val views = RemoteViews(context.packageName, R.layout.widget_clock_live)
    val today = LocalDate.now()
    if (square) {
        Column(
            modifier = GlanceModifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            AndroidRemoteViews(remoteViews = views)
            Text(
                today.format(DateTimeFormatter.ofPattern("EEEE")),
                style = TextStyle(color = p.onSurface, fontSize = 11.sp, fontWeight = FontWeight.Medium),
                maxLines = 1
            )
            if (d.subtitle.isNotBlank()) {
                Spacer(GlanceModifier.height(5.dp))
                Box(
                    modifier = GlanceModifier
                        .cornerRadius(99.dp)
                        .background(p.tileBg)
                        .padding(horizontal = 8.dp, vertical = 3.dp)
                ) {
                    Text(d.subtitle, style = TextStyle(color = p.accent, fontSize = 10.sp), maxLines = 1)
                }
            }
        }
        return
    }
    if (tall) {
        Column(modifier = GlanceModifier.fillMaxWidth()) {
            AndroidRemoteViews(remoteViews = views)
            Spacer(GlanceModifier.height(4.dp))
            Text(
                today.format(DateTimeFormatter.ofPattern("EEEE, d MMMM")),
                style = TextStyle(color = p.onSurface, fontSize = 14.sp, fontWeight = FontWeight.Medium),
                maxLines = 1
            )
            if (d.subtitle.isNotBlank()) {
                Spacer(GlanceModifier.height(10.dp))
                Box(
                    modifier = GlanceModifier
                        .fillMaxWidth()
                        .cornerRadius(14.dp)
                        .background(p.tileBg)
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Text(d.subtitle, style = TextStyle(color = p.accent, fontSize = 12.sp, fontWeight = FontWeight.Medium), maxLines = 2)
                }
            }
        }
        return
    }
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
private fun CalendarBentoTemplate(
    d: WidgetDesign,
    p: ResolvedPalette,
    compact: Boolean,
    square: Boolean,
    tall: Boolean
) {
    val today = LocalDate.now()
    if (square) {
        Column(
            modifier = GlanceModifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = GlanceModifier
                    .cornerRadius(16.dp)
                    .background(p.accent)
                    .padding(horizontal = 14.dp, vertical = 7.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        today.format(DateTimeFormatter.ofPattern("EEE")).uppercase(),
                        style = TextStyle(color = p.onAccent, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                    )
                    Text(
                        today.dayOfMonth.toString(),
                        style = TextStyle(color = p.onAccent, fontSize = 26.sp, fontWeight = FontWeight.Bold)
                    )
                }
            }
            Spacer(GlanceModifier.height(6.dp))
            Box(
                modifier = GlanceModifier
                    .fillMaxWidth()
                    .cornerRadius(10.dp)
                    .background(p.tileBg)
                    .padding(horizontal = 8.dp, vertical = 4.dp)
            ) {
                Text(
                    d.items.firstOrNull() ?: d.subtitle.ifBlank { today.format(DateTimeFormatter.ofPattern("MMMM yyyy")) },
                    style = TextStyle(color = p.onSurface, fontSize = 10.sp),
                    maxLines = 1
                )
            }
        }
        return
    }
    Row(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = GlanceModifier
                .cornerRadius(16.dp)
                .background(p.accent)
                .padding(horizontal = if (tall) 16.dp else 12.dp, vertical = if (tall) 10.dp else 8.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    today.format(DateTimeFormatter.ofPattern("EEE")).uppercase(),
                    style = TextStyle(color = p.onAccent, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                )
                Text(
                    today.dayOfMonth.toString(),
                    style = TextStyle(color = p.onAccent, fontSize = if (compact) 20.sp else if (tall) 30.sp else 26.sp, fontWeight = FontWeight.Bold)
                )
            }
        }
        Spacer(GlanceModifier.width(10.dp))
        Column(modifier = GlanceModifier.defaultWeight()) {
            val maxItems = if (compact) 1 else if (tall) 4 else 2
            d.items.take(maxItems).forEachIndexed { idx, item ->
                if (idx > 0) Spacer(GlanceModifier.height(4.dp))
                Box(
                    modifier = GlanceModifier
                        .fillMaxWidth()
                        .cornerRadius(10.dp)
                        .background(p.tileBg)
                        .padding(horizontal = 8.dp, vertical = if (tall) 7.dp else 5.dp)
                ) {
                    Text(item, style = TextStyle(color = p.onSurface, fontSize = if (tall) 12.sp else 11.sp), maxLines = 1)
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
    square: Boolean,
    tall: Boolean
) {
    Text(
        d.title,
        style = TextStyle(color = p.onSurface, fontSize = if (square) 13.sp else 14.sp, fontWeight = FontWeight.Bold),
        maxLines = 1
    )
    Spacer(GlanceModifier.height(7.dp))
    val list = d.actions.ifEmpty { listOf(WidgetAction(d.buttonLabel, d.url)) }.take(if (square) 2 else 4)
    val rows = if (square) list.map { listOf(it) } else if (wide && list.size > 2) list.chunked(2) else listOf(list)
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
                        .padding(horizontal = 12.dp, vertical = if (tall) 13.dp else 9.dp),
                    contentAlignment = Alignment.CenterStart
                ) {
                    Text(
                        "\${action.label} ↗",
                        style = TextStyle(
                            color = if (rIdx == 0 && cIdx == 0) p.onAccent else p.onSurface,
                            fontSize = if (tall) 13.sp else 12.sp,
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
private fun MediaTemplate(
    d: WidgetDesign,
    bitmap: Bitmap?,
    p: ResolvedPalette,
    compact: Boolean,
    square: Boolean,
    tall: Boolean
) {
    if (square) {
        Column(
            modifier = GlanceModifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            if (bitmap != null) {
                Image(
                    provider = ImageProvider(bitmap),
                    contentDescription = d.title,
                    contentScale = ContentScale.Crop,
                    modifier = GlanceModifier.width(64.dp).height(64.dp).cornerRadius(14.dp)
                )
                Spacer(GlanceModifier.height(6.dp))
            }
            Text(d.title, style = TextStyle(color = p.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Bold), maxLines = 1)
        }
        return
    }
    Row(verticalAlignment = Alignment.CenterVertically) {
        if (bitmap != null) {
            val dim = if (compact) 44.dp else if (tall) 88.dp else 62.dp
            Image(
                provider = ImageProvider(bitmap),
                contentDescription = d.title,
                contentScale = ContentScale.Crop,
                modifier = GlanceModifier.width(dim).height(dim).cornerRadius(14.dp)
            )
            Spacer(GlanceModifier.width(12.dp))
        }
        Column {
            Text(d.title, style = TextStyle(color = p.onSurface, fontSize = if (tall) 18.sp else 15.sp, fontWeight = FontWeight.Bold), maxLines = 1)
            if (d.subtitle.isNotBlank()) {
                Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = if (tall) 3 else 2)
            }
        }
    }
}

@Composable
private fun ImageTemplate(
    d: WidgetDesign,
    bitmap: Bitmap?,
    p: ResolvedPalette,
    compact: Boolean,
    square: Boolean,
    tall: Boolean
) {
    if (bitmap != null && !compact) {
        Image(
            provider = ImageProvider(bitmap),
            contentDescription = d.title,
            contentScale = ContentScale.Crop,
            modifier = GlanceModifier
                .fillMaxWidth()
                .height(if (tall) 128.dp else if (square) 78.dp else 72.dp)
                .cornerRadius(16.dp)
        )
        Spacer(GlanceModifier.height(6.dp))
    }
    Text(d.title, style = TextStyle(color = p.onSurface, fontSize = 15.sp, fontWeight = FontWeight.Bold), maxLines = 1)
    if (d.subtitle.isNotBlank()) {
        Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 1)
    }
}

@Composable
private fun TextTemplate(
    d: WidgetDesign,
    p: ResolvedPalette,
    compact: Boolean,
    square: Boolean,
    tall: Boolean
) {
    Text(
        d.title,
        style = TextStyle(
            color = p.onSurface,
            fontSize = if (compact) 15.sp else if (square) 16.sp else if (tall) 22.sp else 19.sp,
            fontWeight = FontWeight.Bold
        ),
        maxLines = if (tall) 3 else 2
    )
    if (d.subtitle.isNotBlank()) {
        Spacer(GlanceModifier.height(3.dp))
        Text(
            d.subtitle,
            style = TextStyle(color = p.onSurfaceMuted, fontSize = if (compact) 11.sp else 12.sp),
            maxLines = if (compact) 1 else if (tall) 3 else 2
        )
    }
}

private fun composeColor(argb: Int): Color = Color(
    red = android.graphics.Color.red(argb) / 255f,
    green = android.graphics.Color.green(argb) / 255f,
    blue = android.graphics.Color.blue(argb) / 255f,
    alpha = android.graphics.Color.alpha(argb) / 255f
)
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/WidgetConfigureActivity.kt',
    category: 'Material 3 UI',
    language: 'kotlin',
    summary: 'Unified Compose Material 3 widget configurator that saves per-widget designs and updates Glance directly.',
    content: `package com.liveshine.linkwidget

import android.appwidget.AppWidgetManager
import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.glance.appwidget.GlanceAppWidgetManager
import com.liveshine.linkwidget.ui.theme.WidgetStudioTheme
import kotlinx.coroutines.launch

class WidgetConfigureActivity : ComponentActivity() {
    @OptIn(ExperimentalMaterial3Api::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setResult(RESULT_CANCELED)

        val widgetId = intent?.getIntExtra(
            AppWidgetManager.EXTRA_APPWIDGET_ID,
            AppWidgetManager.INVALID_APPWIDGET_ID
        ) ?: AppWidgetManager.INVALID_APPWIDGET_ID

        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish()
            return
        }

        WidgetPreferences.seedDefaultsIfEmpty(this)
        val designs = WidgetPreferences.getRecent(this)

        setContent {
            WidgetStudioTheme {
                val scope = rememberCoroutineScope()
                val scheme = MaterialTheme.colorScheme
                Scaffold(
                    topBar = {
                        TopAppBar(
                            title = { Text("Choose a widget", fontWeight = FontWeight.SemiBold) },
                            actions = { TextButton(onClick = { finish() }) { Text("Cancel") } }
                        )
                    }
                ) { padding ->
                    if (designs.isEmpty()) {
                        Column(
                            modifier = Modifier.fillMaxSize().padding(padding).padding(24.dp),
                            verticalArrangement = Arrangement.Center
                        ) {
                            Text("No saved widgets yet", style = MaterialTheme.typography.titleLarge)
                            Text(
                                "Open Widget Studio to create your first interactive widget.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = scheme.onSurfaceVariant,
                                modifier = Modifier.padding(top = 8.dp)
                            )
                        }
                    } else {
                        LazyColumn(
                            modifier = Modifier.fillMaxSize().padding(padding),
                            contentPadding = PaddingValues(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            items(designs, key = { it.id }) { design ->
                                val isDynamic = design.colorMode == WidgetDesign.COLOR_DYNAMIC
                                val bg = if (isDynamic) scheme.surfaceContainer else Color(design.background())
                                val fg = if (isDynamic) scheme.onSurface else Color(design.foreground())
                                val accent = if (isDynamic) scheme.primary else Color(design.accent())
                                val muted = if (isDynamic) scheme.onSurfaceVariant else fg.copy(alpha = 0.72f)
                                Surface(
                                    shape = RoundedCornerShape(24.dp),
                                    color = bg,
                                    border = BorderStroke(1.dp, scheme.outlineVariant.copy(alpha = 0.45f)),
                                    modifier = Modifier.fillMaxWidth().clickable {
                                        scope.launch {
                                            WidgetPreferences.saveForWidget(this@WidgetConfigureActivity, widgetId, design)
                                            val manager = GlanceAppWidgetManager(this@WidgetConfigureActivity)
                                            val glanceId = manager.getGlanceIdBy(widgetId)
                                            LinkGlanceWidget().update(this@WidgetConfigureActivity, glanceId)
                                            val result = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
                                            setResult(RESULT_OK, result)
                                            finish()
                                        }
                                    }
                                ) {
                                    Column(
                                        modifier = Modifier.padding(16.dp),
                                        verticalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Box(
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(99.dp))
                                                    .background(accent.copy(alpha = 0.16f))
                                                    .padding(horizontal = 8.dp, vertical = 3.dp)
                                            ) {
                                                Text(
                                                    "\${design.visualStyle.replaceFirstChar { it.uppercase() }} · \${design.kind}",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = accent,
                                                    fontWeight = FontWeight.SemiBold
                                                )
                                            }
                                            Box(
                                                modifier = Modifier.size(10.dp).clip(CircleShape).background(accent)
                                            )
                                        }
                                        Text(
                                            design.title,
                                            style = MaterialTheme.typography.titleMedium,
                                            color = fg,
                                            fontWeight = FontWeight.SemiBold,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        if (design.kind == "progress") {
                                            LinearProgressIndicator(
                                                progress = { (design.progressPercent / 100f).coerceIn(0f, 1f) },
                                                modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(99.dp)),
                                                color = accent,
                                                trackColor = fg.copy(alpha = 0.14f)
                                            )
                                            Text(
                                                design.metricLabel.ifBlank { "\${design.progressPercent}% complete" },
                                                style = MaterialTheme.typography.labelSmall,
                                                color = muted
                                            )
                                        } else if (design.kind == "metric" && design.metricValue.isNotBlank()) {
                                            Text(
                                                design.metricValue,
                                                style = MaterialTheme.typography.headlineSmall,
                                                color = accent,
                                                fontWeight = FontWeight.Bold
                                            )
                                        } else if (design.kind == "list" && design.items.isNotEmpty()) {
                                            design.items.take(2).forEach { row ->
                                                Text("• $row", style = MaterialTheme.typography.bodySmall, color = muted, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                            }
                                        } else if (design.subtitle.isNotBlank()) {
                                            Text(
                                                design.subtitle,
                                                style = MaterialTheme.typography.bodySmall,
                                                color = muted,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                        Spacer(Modifier.height(2.dp))
                                        Text(
                                            "Tap to place on home screen",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = accent
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/MainActivity.kt',
    category: 'Material 3 UI',
    language: 'kotlin',
    summary: 'Complete Jetpack Compose Material 3 app with edge-to-edge Scaffold, NavigationBar, Dynamic Color toggle, restored in-app GitHub Release updater, and Glance updateAll().',
    content: `package com.liveshine.linkwidget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.graphics.Bitmap
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.ErrorOutline
import androidx.compose.material.icons.rounded.ExpandLess
import androidx.compose.material.icons.rounded.ExpandMore
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Link
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material.icons.rounded.Widgets
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TextField
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.appwidget.updateAll
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.liveshine.linkwidget.ui.theme.WidgetStudioTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val prefs = getSharedPreferences("widget_studio_settings", MODE_PRIVATE)

        setContent {
            var dynamicColor by remember { mutableStateOf(prefs.getBoolean("dynamic_color", true)) }
            val darkTheme = isSystemInDarkTheme()

            WidgetStudioTheme(darkTheme = darkTheme, dynamicColor = dynamicColor) {
                WidgetStudioApp(
                    darkTheme = darkTheme,
                    dynamicColor = dynamicColor,
                    onToggleDynamicColor = { enabled ->
                        dynamicColor = enabled
                        prefs.edit().putBoolean("dynamic_color", enabled).apply()
                    }
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun WidgetStudioApp(
    darkTheme: Boolean,
    dynamicColor: Boolean,
    onToggleDynamicColor: (Boolean) -> Unit
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val scope = rememberCoroutineScope()
    val snackbar = remember { SnackbarHostState() }

    var tab by remember { mutableIntStateOf(0) }
    var url by remember { mutableStateOf("") }
    var prompt by remember { mutableStateOf("") }
    var template by remember { mutableStateOf("auto") }
    var sizePreset by remember { mutableStateOf("4x2") }
    var colorMode by remember { mutableStateOf(WidgetDesign.COLOR_DYNAMIC) }
    var imageUri by remember { mutableStateOf("") }
    var isFetchingLink by remember { mutableStateOf(false) }
    var isGenerating by remember { mutableStateOf(false) }
    var latest by remember {
        WidgetPreferences.seedDefaultsIfEmpty(context)
        mutableStateOf(WidgetPreferences.getLatest(context))
    }
    var recent by remember { mutableStateOf(WidgetPreferences.getRecent(context)) }
    var hasKey by remember { mutableStateOf(ApiKeyVault.hasSavedKey(context)) }
    val settingsPrefs = remember {
        context.getSharedPreferences("widget_studio_settings", android.content.Context.MODE_PRIVATE)
    }
    var activeModel by remember {
        mutableStateOf(
            settingsPrefs.getString("gemini_model", GeminiClient.DEFAULT_MODEL)
                ?.takeIf { it.isNotBlank() }
                ?: GeminiClient.DEFAULT_MODEL
        )
    }
    var activeEffort by remember {
        mutableStateOf(
            settingsPrefs.getString("gemini_effort", GeminiClient.DEFAULT_EFFORT)
                ?.takeIf { it.isNotBlank() }
                ?: GeminiClient.DEFAULT_EFFORT
        )
    }
    var discoveredModels by remember { mutableStateOf<List<String>>(emptyList()) }
    var connectionState by remember { mutableStateOf<ConnectionResult?>(null) }
    var isTestingConnection by remember { mutableStateOf(false) }
    val installedVersionLabel = remember { AppUpdateChecker.currentVersionLabel(context) }
    val installedSigningStatus = remember { AppUpdateChecker.signingStatusLabel(context) }
    val isReleaseKeyInstalled = remember { AppUpdateChecker.isReleaseKeyInstalled(context) }

    // In-app GitHub Release updater state
    var latestBuildInfo by remember { mutableStateOf<LatestBuildInfo?>(null) }
    var isCheckingBuild by remember { mutableStateOf(false) }
    var availableUpdate by remember { mutableStateOf<AppUpdate?>(null) }
    var isUpdating by remember { mutableStateOf(false) }
    var updateProgress by remember { mutableStateOf<UpdateDownloadProgress?>(null) }
    var pendingDownloadId by remember { mutableStateOf<Long?>(null) }
    var signatureConflict by remember { mutableStateOf<UpdateResult.SignatureConflict?>(null) }

    // Poll GitHub latest release on open and every 15 minutes while active
    LaunchedEffect(Unit) {
        while (true) {
            val info = withContext(Dispatchers.IO) {
                AppUpdateChecker.fetchLatestBuild(context)
            }
            latestBuildInfo = info
            availableUpdate = if (info.isUpdateAvailable) info.update else null
            delay(15 * 60 * 1000L)
        }
    }

    fun launchUpdate(update: AppUpdate) {
        isUpdating = true
        updateProgress = UpdateDownloadProgress(status = "Starting download…")
        scope.launch {
            val result = UpdaterManager.downloadAndInstall(
                context = context,
                update = update,
                onProgress = { progress -> updateProgress = progress }
            )
            isUpdating = false
            updateProgress = null
            when (result) {
                is UpdateResult.InstalledPromptOpened -> {
                    pendingDownloadId = null
                }
                is UpdateResult.NeedsInstallPermission -> {
                    pendingDownloadId = result.downloadId
                    snackbar.showSnackbar("Allow installing updates, then return here.")
                }
                is UpdateResult.SignatureConflict -> {
                    pendingDownloadId = null
                    signatureConflict = result
                }
                is UpdateResult.Failed -> {
                    snackbar.showSnackbar(result.message)
                }
            }
        }
    }

    val activeConflict = signatureConflict
    if (activeConflict != null) {
        AlertDialog(
            onDismissRequest = { signatureConflict = null },
            title = { Text("One-time reinstall needed") },
            text = {
                Text(
                    "Your installed copy uses an older signing key (\${activeConflict.installedSha?.take(8) ?: "debug"}), " +
                        "so Android won't overwrite it with the signed release (\${activeConflict.incomingSha.take(8)}).\\n\\n" +
                        "The new v\${activeConflict.versionName} APK is safely saved in your Downloads folder as:\\n" +
                        "\${activeConflict.fileName}\\n\\n" +
                        "Uninstall this old copy once, then tap that file in Downloads to install. " +
                        "All future updates will install automatically without conflicts."
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        signatureConflict = null
                        UpdaterManager.requestUninstallSelf(context)
                    }
                ) {
                    Text("Uninstall old app")
                }
            },
            dismissButton = {
                TextButton(onClick = { signatureConflict = null }) {
                    Text("Later")
                }
            }
        )
    }

    // Resume pending APK install once user grants "Install unknown apps" permission
    DisposableEffect(lifecycleOwner, pendingDownloadId) {
        val observer = LifecycleEventObserver { _, event ->
            val downloadId = pendingDownloadId
            if (event == Lifecycle.Event.ON_RESUME && downloadId != null && UpdaterManager.canInstallUnknownApps(context)) {
                pendingDownloadId = null
                val result = UpdaterManager.openInstaller(context, downloadId)
                if (result is UpdateResult.Failed) {
                    scope.launch { snackbar.showSnackbar(result.message) }
                }
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val imagePicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            try {
                context.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
            } catch (_: Exception) { }
            imageUri = uri.toString()
        }
    }

    val scheme = MaterialTheme.colorScheme

    Scaffold(
        containerColor = scheme.surface,
        snackbarHost = { SnackbarHost(snackbar) },
        topBar = {
            Column {
                CenterAlignedTopAppBar(
                    colors = TopAppBarDefaults.centerAlignedTopAppBarColors(
                        containerColor = scheme.surface,
                        titleContentColor = scheme.onSurface
                    ),
                    title = {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(30.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(scheme.primaryContainer),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    Icons.Rounded.AutoAwesome,
                                    contentDescription = null,
                                    tint = scheme.onPrimaryContainer,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                            Text(
                                "Widget Studio",
                                style = MaterialTheme.typography.titleLarge.copy(
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                            )
                        }
                    }
                )
                HorizontalDivider(color = scheme.outlineVariant.copy(alpha = 0.35f))
            }
        },
        bottomBar = {
            Column {
                HorizontalDivider(color = scheme.outlineVariant.copy(alpha = 0.35f))
                NavigationBar(
                    containerColor = scheme.surfaceContainerLow,
                    tonalElevation = 0.dp
                ) {
                    val navColors = NavigationBarItemDefaults.colors(
                        selectedIconColor = scheme.onSecondaryContainer,
                        selectedTextColor = scheme.onSurface,
                        indicatorColor = scheme.secondaryContainer,
                        unselectedIconColor = scheme.onSurfaceVariant,
                        unselectedTextColor = scheme.onSurfaceVariant
                    )
                    NavigationBarItem(
                        selected = tab == 0,
                        onClick = { tab = 0 },
                        colors = navColors,
                        icon = { Icon(Icons.Rounded.AutoAwesome, contentDescription = null) },
                        label = { Text("Create", fontWeight = FontWeight.Medium) }
                    )
                    NavigationBarItem(
                        selected = tab == 1,
                        onClick = { recent = WidgetPreferences.getRecent(context); tab = 1 },
                        colors = navColors,
                        icon = { Icon(Icons.Rounded.Widgets, contentDescription = null) },
                        label = { Text("Library", fontWeight = FontWeight.Medium) }
                    )
                    NavigationBarItem(
                        selected = tab == 2,
                        onClick = { hasKey = ApiKeyVault.hasSavedKey(context); tab = 2 },
                        colors = navColors,
                        icon = { Icon(Icons.Rounded.Settings, contentDescription = null) },
                        label = { Text("Settings", fontWeight = FontWeight.Medium) }
                    )
                }
            }
        }
    ) { innerPadding ->
        AnimatedContent(
            targetState = tab,
            label = "tabTransition",
            transitionSpec = {
                val forward = targetState >= initialState
                val slideSpec = spring<androidx.compose.ui.unit.IntOffset>(
                    dampingRatio = Spring.DampingRatioNoBouncy,
                    stiffness = Spring.StiffnessMediumLow
                )
                val enter = slideInHorizontally(animationSpec = slideSpec) { width ->
                    if (forward) width / 8 else -width / 8
                } + fadeIn(animationSpec = tween(220)) + scaleIn(
                    initialScale = 0.985f,
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioLowBouncy,
                        stiffness = Spring.StiffnessMediumLow
                    )
                )
                val exit = slideOutHorizontally(animationSpec = slideSpec) { width ->
                    if (forward) -width / 10 else width / 10
                } + fadeOut(animationSpec = tween(160))
                enter togetherWith exit
            }
        ) { currentTab ->
        when (currentTab) {
            0 -> CreateScreen(
                padding = innerPadding,
                availableUpdate = availableUpdate,
                isUpdating = isUpdating,
                updateProgress = updateProgress,
                onDismissUpdate = { availableUpdate = null },
                onStartUpdate = { update -> launchUpdate(update) },
                url = url,
                onUrlChange = { url = it },
                isFetchingLink = isFetchingLink,
                onFetchLink = {
                    val cleaned = url.trim().let {
                        if (it.isBlank()) "" else if (it.startsWith("http")) it else "https://$it"
                    }
                    if (cleaned.isBlank() || !WidgetDesign.isWebUrl(cleaned)) {
                        scope.launch { snackbar.showSnackbar("Enter a valid https:// link first.") }
                    } else {
                        isFetchingLink = true
                        scope.launch {
                            try {
                                val meta = withContext(Dispatchers.IO) { LinkReader.read(cleaned) }
                                url = meta.url
                                if (prompt.isBlank()) {
                                    prompt = buildString {
                                        append(meta.title)
                                        if (meta.description.isNotBlank()) {
                                            append(" — ")
                                            append(meta.description.take(80))
                                        }
                                    }
                                }
                                snackbar.showSnackbar("Loaded link details.")
                            } catch (_: Exception) {
                                snackbar.showSnackbar("Could not read link details.")
                            } finally {
                                isFetchingLink = false
                            }
                        }
                    }
                },
                prompt = prompt,
                onPromptChange = { prompt = it },
                template = template,
                onTemplateSelect = { selected -> template = selected },
                sizePreset = sizePreset,
                onSizeChange = { sizePreset = it },
                colorMode = colorMode,
                onColorModeChange = { colorMode = it },
                imageUri = imageUri,
                onPickImage = { imagePicker.launch(arrayOf("image/*")) },
                onClearImage = { imageUri = "" },
                isGenerating = isGenerating,
                onGenerate = {
                    val key = ApiKeyVault.read(context)
                    if (key.isNullOrBlank()) {
                        tab = 2
                        scope.launch { snackbar.showSnackbar("Add your Gemini API key in Settings first.") }
                    } else {
                        isGenerating = true
                        scope.launch {
                            try {
                                val cleanedUrl = url.trim().let {
                                    if (it.isBlank()) "" else if (it.startsWith("http")) it else "https://$it"
                                }
                                val (result, usedModel) = withContext(Dispatchers.IO) {
                                    val meta = if (cleanedUrl.isNotBlank()) {
                                        runCatching { LinkReader.read(cleanedUrl) }
                                            .getOrElse { LinkMetadata(cleanedUrl, "Widget", "", "") }
                                    } else LinkMetadata("", prompt.take(46), "", "")

                                    val outcome = GeminiClient.generate(
                                        apiKey = key,
                                        model = activeModel,
                                        instruction = prompt.ifBlank { "Clean Material 3 widget." },
                                        metadata = meta,
                                        imageUri = imageUri,
                                        sizePreset = sizePreset,
                                        templateHint = template,
                                        colorMode = colorMode,
                                        isDarkTheme = darkTheme,
                                        effort = activeEffort
                                    )
                                    val cachedPath = WidgetImageCache.cacheIfNeeded(context, outcome.design)
                                    outcome.design.copy(cachedImagePath = cachedPath, createdByAi = true) to outcome.usedModel
                                }
                                if (usedModel != activeModel) {
                                    activeModel = usedModel
                                    settingsPrefs.edit().putString("gemini_model", usedModel).apply()
                                    if (activeEffort !in GeminiClient.supportedEfforts(usedModel)) {
                                        activeEffort = GeminiClient.DEFAULT_EFFORT
                                        settingsPrefs.edit().putString("gemini_effort", activeEffort).apply()
                                    }
                                }
                                WidgetPreferences.saveLatest(context, result)
                                LinkGlanceWidget().updateAll(context)
                                latest = result
                                recent = WidgetPreferences.getRecent(context)
                                tab = 1
                                snackbar.showSnackbar("Created \${result.title} — tap Edit to customize")
                            } catch (e: Exception) {
                                snackbar.showSnackbar(e.message ?: "Generation failed.")
                            } finally {
                                isGenerating = false
                            }
                        }
                    }
                }
            )

            1 -> LibraryScreen(
                padding = innerPadding,
                designs = recent,
                activeId = latest?.id,
                onSelect = { design ->
                    latest = design
                    WidgetPreferences.saveLatest(context, design)
                    scope.launch {
                        LinkGlanceWidget().updateAll(context)
                        snackbar.showSnackbar("Active widget: \${design.title}")
                    }
                },
                onSaveEdited = { edited ->
                    WidgetPreferences.updateWidgetAndLibrary(context, -1, edited)
                    if (latest?.id == edited.id) latest = edited
                    recent = WidgetPreferences.getRecent(context)
                    scope.launch {
                        LinkGlanceWidget().updateAll(context)
                        snackbar.showSnackbar("Saved changes to \${edited.title}")
                    }
                },
                onRefreshLive = { target ->
                    scope.launch {
                        try {
                            val refreshed = LiveFeedClient.refreshDesign(target)
                            WidgetPreferences.updateWidgetAndLibrary(context, -1, refreshed)
                            if (latest?.id == refreshed.id) latest = refreshed
                            recent = WidgetPreferences.getRecent(context)
                            LinkGlanceWidget().updateAll(context)
                            snackbar.showSnackbar("Synced \${refreshed.title}")
                        } catch (e: Exception) {
                            snackbar.showSnackbar("Live refresh failed: \${e.message ?: "try again"}")
                        }
                    }
                },
                onPin = { target ->
                    WidgetPreferences.saveLatest(context, target)
                    latest = target
                    scope.launch { LinkGlanceWidget().updateAll(context) }
                    val mgr = AppWidgetManager.getInstance(context)
                    if (Build.VERSION.SDK_INT >= 26 && mgr.isRequestPinAppWidgetSupported) {
                        mgr.requestPinAppWidget(ComponentName(context, GlanceWidgetReceiver::class.java), null, null)
                    } else {
                        scope.launch { snackbar.showSnackbar("Long-press home screen → Widgets → Widget Studio") }
                    }
                },
                onDuplicate = { original ->
                    val copy = original.copy(
                        id = "w_\${System.currentTimeMillis()}_\${(100..999).random()}",
                        title = "\${original.title} copy".take(46)
                    )
                    WidgetPreferences.saveLatest(context, copy)
                    recent = WidgetPreferences.getRecent(context)
                    latest = copy
                    scope.launch {
                        LinkGlanceWidget().updateAll(context)
                        snackbar.showSnackbar("Duplicated \${original.title}")
                    }
                },
                onNewWidget = { tab = 0 },
                onDelete = { design ->
                    WidgetPreferences.deleteRecent(context, design.id)
                    recent = WidgetPreferences.getRecent(context)
                    if (latest?.id == design.id) latest = recent.firstOrNull()
                },
                onRestoreExamples = {
                    val examples = WidgetPreferences.restoreExamples(context)
                    recent = examples
                    latest = examples.firstOrNull()
                    scope.launch { snackbar.showSnackbar("Restored 4 example widgets.") }
                }
            )

            2 -> SettingsScreen(
                padding = innerPadding,
                hasSavedKey = hasKey,
                activeModel = activeModel,
                activeEffort = activeEffort,
                discoveredModels = discoveredModels,
                onSelectModel = { modelId ->
                    activeModel = modelId
                    settingsPrefs.edit().putString("gemini_model", modelId).apply()
                    if (activeEffort !in GeminiClient.supportedEfforts(modelId)) {
                        activeEffort = GeminiClient.DEFAULT_EFFORT
                        settingsPrefs.edit().putString("gemini_effort", activeEffort).apply()
                    }
                    scope.launch { snackbar.showSnackbar("Model set to $modelId") }
                },
                onSelectEffort = { effort ->
                    activeEffort = effort
                    settingsPrefs.edit().putString("gemini_effort", effort).apply()
                },
                installedVersionLabel = installedVersionLabel,
                installedSigningStatus = installedSigningStatus,
                isReleaseKeyInstalled = isReleaseKeyInstalled,
                latestBuildInfo = latestBuildInfo,
                isCheckingBuild = isCheckingBuild,
                isUpdating = isUpdating,
                updateProgress = updateProgress,
                onCheckLatestBuild = {
                    isCheckingBuild = true
                    scope.launch {
                        val info = withContext(Dispatchers.IO) {
                            AppUpdateChecker.fetchLatestBuild(context)
                        }
                        latestBuildInfo = info
                        availableUpdate = if (info.isUpdateAvailable) info.update else null
                        isCheckingBuild = false
                        val msg = when {
                            info.error != null -> info.error
                            info.isUpdateAvailable -> "Newer build available: v\${info.latestName}"
                            info.isSameName || info.isUpToDate -> "You already have the latest build."
                            else -> "Installed build is newer than latest release."
                        }
                        snackbar.showSnackbar(msg)
                    }
                },
                onInstallUpdate = { update -> launchUpdate(update) },
                connectionState = connectionState,
                isTestingConnection = isTestingConnection,
                dynamicColor = dynamicColor,
                onToggleDynamicColor = onToggleDynamicColor,
                onSaveKey = { value ->
                    val cleaned = value.trim()
                    ApiKeyVault.save(context, cleaned)
                    hasKey = true
                    connectionState = null
                    scope.launch { snackbar.showSnackbar("API key encrypted in Android Keystore.") }
                },
                onTestConnection = { typedKey ->
                    val keyToTest = typedKey.trim().ifBlank { ApiKeyVault.read(context).orEmpty() }
                    if (keyToTest.isBlank()) {
                        connectionState = ConnectionResult.Failed("Paste or save a Gemini API key first.")
                    } else {
                        isTestingConnection = true
                        connectionState = null
                        scope.launch {
                            val result = GeminiClient.testConnection(keyToTest, activeModel)
                            connectionState = result
                            isTestingConnection = false
                            if (result is ConnectionResult.Connected) {
                                discoveredModels = result.modelIds
                                activeModel = result.model
                                settingsPrefs.edit().putString("gemini_model", result.model).apply()
                                if (activeEffort !in GeminiClient.supportedEfforts(result.model)) {
                                    activeEffort = GeminiClient.DEFAULT_EFFORT
                                    settingsPrefs.edit().putString("gemini_effort", activeEffort).apply()
                                }
                                snackbar.showSnackbar("Connected using \${result.model}")
                            } else if (result is ConnectionResult.Failed) {
                                snackbar.showSnackbar(result.message)
                            }
                        }
                    }
                },
                onForgetKey = {
                    ApiKeyVault.clear(context)
                    hasKey = false
                    connectionState = null
                    discoveredModels = emptyList()
                    activeModel = GeminiClient.DEFAULT_MODEL
                    activeEffort = GeminiClient.DEFAULT_EFFORT
                    settingsPrefs.edit()
                        .remove("gemini_model")
                        .remove("gemini_effort")
                        .apply()
                    scope.launch { snackbar.showSnackbar("Saved key removed.") }
                }
            )
        }
        }
    }
}

@Composable
private fun StudioCard(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    val scheme = MaterialTheme.colorScheme
    Card(
        modifier = modifier
            .fillMaxWidth()
            .animateContentSize(
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioLowBouncy,
                    stiffness = Spring.StiffnessMediumLow
                )
            ),
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = scheme.surfaceContainerLow),
        border = BorderStroke(1.dp, scheme.outlineVariant.copy(alpha = 0.42f))
    ) {
        content()
    }
}

@Composable
private fun rememberWidgetBitmap(design: WidgetDesign): Bitmap? {
    val context = LocalContext.current
    var bitmap by remember(design.id, design.cachedImagePath, design.imageUri, design.imageUrl) {
        mutableStateOf<Bitmap?>(null)
    }
    LaunchedEffect(design.id, design.cachedImagePath, design.imageUri, design.imageUrl) {
        val hasSource = design.cachedImagePath.isNotBlank() ||
            design.imageUri.isNotBlank() ||
            design.imageUrl.isNotBlank()
        bitmap = if (hasSource) {
            withContext(Dispatchers.IO) { WidgetImageCache.loadBitmap(context, design) }
        } else {
            null
        }
    }
    return bitmap
}

@Composable
private fun rememberUriBitmap(rawUri: String): Bitmap? {
    val context = LocalContext.current
    var bitmap by remember(rawUri) { mutableStateOf<Bitmap?>(null) }
    LaunchedEffect(rawUri) {
        bitmap = if (rawUri.isBlank()) {
            null
        } else {
            withContext(Dispatchers.IO) {
                WidgetImageCache.loadBitmap(context, WidgetDesign(title = "thumb", subtitle = "", imageUri = rawUri))
            }
        }
    }
    return bitmap
}

@Composable
private fun CreateScreen(
    padding: PaddingValues,
    availableUpdate: AppUpdate?,
    isUpdating: Boolean,
    updateProgress: UpdateDownloadProgress?,
    onDismissUpdate: () -> Unit,
    onStartUpdate: (AppUpdate) -> Unit,
    url: String,
    onUrlChange: (String) -> Unit,
    isFetchingLink: Boolean,
    onFetchLink: () -> Unit,
    prompt: String,
    onPromptChange: (String) -> Unit,
    template: String,
    onTemplateSelect: (String) -> Unit,
    sizePreset: String,
    onSizeChange: (String) -> Unit,
    colorMode: String,
    onColorModeChange: (String) -> Unit,
    imageUri: String,
    onPickImage: () -> Unit,
    onClearImage: () -> Unit,
    isGenerating: Boolean,
    onGenerate: () -> Unit
) {
    val scheme = MaterialTheme.colorScheme
    var promptGoal by remember { mutableStateOf<String?>(null) }
    var showMoreOptions by remember { mutableStateOf(false) }
    val selectedThumb = rememberUriBitmap(imageUri)

    val templates = listOf("auto", "progress", "list", "metric", "clock", "calendar", "actions")
    val sizes = listOf("2x1", "2x2", "4x2", "4x3")
    val colorModes = listOf(
        Triple(WidgetDesign.COLOR_DYNAMIC, "Dynamic", Icons.Rounded.Palette),
        Triple(WidgetDesign.COLOR_AI, "AI palette", Icons.Rounded.AutoAwesome)
    )
    val goals = listOf(
        Triple("Habit ring", "progress", "Interactive Bento habit ring tracking 8 glasses a day, starting at 5/8 with −/+ buttons"),
        Triple("Checklist", "list", "Interactive Bento checklist with 4 concise daily tasks that can be ticked on the home screen"),
        Triple("Live weather", "metric", "Glass live weather widget with Open-Meteo temperature, condition, and trend sparkline"),
        Triple("Live crypto", "metric", "Glass live Bitcoin price widget showing BTC/USD, 24h change, and sparkline"),
        Triple("Calm clock", "clock", "Minimal Bento digital clock with a calm focus window chip"),
        Triple("Link grid", "actions", "Bold Bento 2x2 shortcut hub with 4 quick-launch tiles")
    )

    val fieldColors = TextFieldDefaults.colors(
        focusedContainerColor = scheme.surfaceContainerHigh,
        unfocusedContainerColor = scheme.surfaceContainerHigh,
        disabledContainerColor = scheme.surfaceContainerHigh,
        focusedIndicatorColor = Color.Transparent,
        unfocusedIndicatorColor = Color.Transparent,
        disabledIndicatorColor = Color.Transparent,
        focusedTextColor = scheme.onSurface,
        unfocusedTextColor = scheme.onSurface,
        focusedPlaceholderColor = scheme.onSurfaceVariant.copy(alpha = 0.72f),
        unfocusedPlaceholderColor = scheme.onSurfaceVariant.copy(alpha = 0.72f),
        focusedLeadingIconColor = scheme.onSurfaceVariant,
        unfocusedLeadingIconColor = scheme.onSurfaceVariant
    )

    val extraSummary = buildString {
        append(sizePreset)
        append(" · ")
        append(if (colorMode == WidgetDesign.COLOR_DYNAMIC) "Dynamic" else "AI palette")
        if (template != "auto") append(" · \${template.replaceFirstChar { it.uppercase() }}")
        if (imageUri.isNotBlank()) append(" · Image")
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(padding),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        if (availableUpdate != null) {
            item {
                StudioCard {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                "Latest release available",
                                style = MaterialTheme.typography.labelSmall,
                                color = scheme.primary,
                                fontWeight = FontWeight.SemiBold
                            )
                            Text(
                                "v\${availableUpdate.versionName} (Build \${availableUpdate.versionCode})",
                                style = MaterialTheme.typography.titleMedium,
                                color = scheme.onSurface
                            )
                        }
                        AnimatedVisibility(visible = isUpdating && updateProgress != null) {
                            val current = updateProgress
                            if (current != null) {
                                UpdateProgressBlock(current)
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { onStartUpdate(availableUpdate) },
                                enabled = !isUpdating,
                                shape = RoundedCornerShape(999.dp),
                                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 0.dp),
                                modifier = Modifier.height(38.dp)
                            ) {
                                if (isUpdating) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(16.dp),
                                        strokeWidth = 2.dp,
                                        color = scheme.onPrimary
                                    )
                                    Spacer(Modifier.width(6.dp))
                                    Text(
                                        updateProgress?.percent?.let { "$it%" } ?: "Downloading…",
                                        fontWeight = FontWeight.SemiBold
                                    )
                                } else {
                                    Icon(
                                        Icons.Rounded.Download,
                                        contentDescription = null,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(Modifier.width(6.dp))
                                    Text("Update now", fontWeight = FontWeight.SemiBold)
                                }
                            }
                            TextButton(
                                onClick = onDismissUpdate,
                                enabled = !isUpdating,
                                modifier = Modifier.height(38.dp)
                            ) {
                                Text("Later", fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }
        }

        // Clean, uncluttered 3-step creation flow (no preview card, no Customize button)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(3.dp), modifier = Modifier.padding(horizontal = 4.dp)) {
                Text(
                    "New AI widget",
                    style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Bold),
                    color = scheme.onSurface
                )
                Text(
                    "Pick a starter or describe what you want. You can edit AI widgets later in Library.",
                    style = MaterialTheme.typography.bodySmall,
                    color = scheme.onSurfaceVariant
                )
            }
        }

        // Step 1: Quick starter chips
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(goals) { (label, kindHint, basePrompt) ->
                    val selected = promptGoal == label
                    Surface(
                        onClick = {
                            promptGoal = label
                            onTemplateSelect(kindHint)
                            onPromptChange(basePrompt)
                        },
                        shape = RoundedCornerShape(14.dp),
                        color = if (selected) scheme.primaryContainer else scheme.surfaceContainerLow,
                        contentColor = if (selected) scheme.onPrimaryContainer else scheme.onSurface,
                        border = BorderStroke(
                            1.dp,
                            if (selected) scheme.primary.copy(alpha = 0.55f) else scheme.outlineVariant.copy(alpha = 0.45f)
                        )
                    ) {
                        Text(
                            label,
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 13.dp, vertical = 9.dp)
                        )
                    }
                }
            }
        }

        // Step 2: Prompt box + optional attached image chip + collapsed More options
        item {
            StudioCard {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    TextField(
                        value = prompt,
                        onValueChange = {
                            onPromptChange(it)
                            if (it.isBlank()) promptGoal = null
                        },
                        placeholder = {
                            Text(
                                "e.g. Daily water tracker 5/8, Tokyo weather, or 4 tasks…",
                                fontSize = 14.sp
                            )
                        },
                        minLines = 3,
                        maxLines = 6,
                        shape = RoundedCornerShape(18.dp),
                        colors = fieldColors,
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (imageUri.isNotBlank()) {
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = scheme.surfaceContainerHigh,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                if (selectedThumb != null) {
                                    Image(
                                        bitmap = selectedThumb.asImageBitmap(),
                                        contentDescription = "Selected widget image",
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier.size(40.dp).clip(RoundedCornerShape(10.dp))
                                    )
                                } else {
                                    Box(
                                        modifier = Modifier
                                            .size(40.dp)
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(scheme.primaryContainer),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(Icons.Rounded.Image, contentDescription = null, tint = scheme.onPrimaryContainer, modifier = Modifier.size(20.dp))
                                    }
                                }
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("Image attached", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                                    Text("Will be saved with this widget", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                                }
                                IconButton(onClick = onClearImage, modifier = Modifier.size(32.dp)) {
                                    Icon(Icons.Rounded.Close, contentDescription = "Remove image", modifier = Modifier.size(18.dp))
                                }
                            }
                        }
                    }

                    // Collapsed options toggle
                    Surface(
                        onClick = { showMoreOptions = !showMoreOptions },
                        shape = RoundedCornerShape(14.dp),
                        color = scheme.surfaceContainerHigh
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Rounded.Tune, contentDescription = null, tint = scheme.primary, modifier = Modifier.size(16.dp))
                                Text(
                                    "More options",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    color = scheme.onSurface
                                )
                                Text(
                                    extraSummary,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = scheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            Icon(
                                if (showMoreOptions) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore,
                                contentDescription = null,
                                tint = scheme.onSurfaceVariant,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }

                    AnimatedVisibility(
                        visible = showMoreOptions,
                        enter = expandVertically(
                            animationSpec = spring(
                                dampingRatio = Spring.DampingRatioLowBouncy,
                                stiffness = Spring.StiffnessMediumLow
                            )
                        ) + fadeIn(animationSpec = tween(180)),
                        exit = shrinkVertically(animationSpec = tween(160)) + fadeOut(animationSpec = tween(120))
                    ) {
                        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text("Size", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant, fontWeight = FontWeight.SemiBold)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(999.dp))
                                        .background(scheme.surfaceContainerHigh)
                                        .padding(4.dp),
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    sizes.forEach { s ->
                                        val active = sizePreset == s
                                        Surface(
                                            onClick = { onSizeChange(s) },
                                            shape = RoundedCornerShape(999.dp),
                                            color = if (active) scheme.secondaryContainer else Color.Transparent,
                                            contentColor = if (active) scheme.onSecondaryContainer else scheme.onSurfaceVariant,
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Box(modifier = Modifier.padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
                                                Text(s, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                                            }
                                        }
                                    }
                                }
                            }

                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text("Color source", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant, fontWeight = FontWeight.SemiBold)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(999.dp))
                                        .background(scheme.surfaceContainerHigh)
                                        .padding(4.dp),
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    colorModes.forEach { (key, label, icon) ->
                                        val active = colorMode == key
                                        Surface(
                                            onClick = { onColorModeChange(key) },
                                            shape = RoundedCornerShape(999.dp),
                                            color = if (active) scheme.secondaryContainer else Color.Transparent,
                                            contentColor = if (active) scheme.onSecondaryContainer else scheme.onSurfaceVariant,
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(vertical = 8.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.Center
                                            ) {
                                                Icon(icon, contentDescription = null, modifier = Modifier.size(15.dp))
                                                Spacer(Modifier.width(6.dp))
                                                Text(label, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                                            }
                                        }
                                    }
                                }
                            }

                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text("Template", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant, fontWeight = FontWeight.SemiBold)
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    items(templates) { kind ->
                                        val selected = template == kind
                                        Surface(
                                            onClick = { onTemplateSelect(kind) },
                                            shape = RoundedCornerShape(12.dp),
                                            color = if (selected) scheme.secondaryContainer else scheme.surfaceContainerHigh,
                                            contentColor = if (selected) scheme.onSecondaryContainer else scheme.onSurfaceVariant
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 11.dp, vertical = 7.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                                            ) {
                                                if (selected) Icon(Icons.Rounded.Check, contentDescription = null, modifier = Modifier.size(13.dp))
                                                Text(kind.replaceFirstChar { it.uppercase() }, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                                            }
                                        }
                                    }
                                }
                            }

                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text("Image & optional link", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant, fontWeight = FontWeight.SemiBold)
                                FilledTonalButton(
                                    onClick = onPickImage,
                                    shape = RoundedCornerShape(14.dp),
                                    colors = ButtonDefaults.filledTonalButtonColors(
                                        containerColor = scheme.surfaceContainerHigh,
                                        contentColor = scheme.onSurface
                                    ),
                                    modifier = Modifier.fillMaxWidth().height(44.dp)
                                ) {
                                    Icon(Icons.Rounded.Image, contentDescription = null, modifier = Modifier.size(17.dp))
                                    Spacer(Modifier.width(8.dp))
                                    Text(if (imageUri.isBlank()) "Choose image from gallery" else "Change attached image", fontWeight = FontWeight.SemiBold)
                                }
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    TextField(
                                        value = url,
                                        onValueChange = onUrlChange,
                                        placeholder = { Text("https://example.com (optional)", fontSize = 13.sp) },
                                        singleLine = true,
                                        shape = RoundedCornerShape(14.dp),
                                        colors = fieldColors,
                                        modifier = Modifier.weight(1f)
                                    )
                                    FilledTonalButton(
                                        onClick = onFetchLink,
                                        enabled = !isFetchingLink,
                                        shape = RoundedCornerShape(14.dp),
                                        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 0.dp),
                                        modifier = Modifier.height(50.dp)
                                    ) {
                                        if (isFetchingLink) {
                                            CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                                        } else {
                                            Text("Fetch", fontWeight = FontWeight.SemiBold)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Step 3: High-contrast Generate button with visible progress spinner + text
        item {
            Button(
                onClick = onGenerate,
                enabled = !isGenerating,
                shape = RoundedCornerShape(28.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = scheme.primary,
                    contentColor = scheme.onPrimary,
                    disabledContainerColor = scheme.primary.copy(alpha = 0.88f),
                    disabledContentColor = scheme.onPrimary
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(54.dp)
            ) {
                if (isGenerating) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(18.dp),
                        strokeWidth = 2.2.dp,
                        color = scheme.onPrimary
                    )
                    Spacer(Modifier.width(10.dp))
                    Text("Generating…", fontWeight = FontWeight.SemiBold, color = scheme.onPrimary)
                } else {
                    Icon(
                        Icons.Rounded.AutoAwesome,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text("Generate widget", fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
private fun MiniWidgetCanvas(
    latest: WidgetDesign?,
    draftPrompt: String,
    draftUrl: String,
    previewKind: String,
    colorMode: String,
    onQuickUpdate: (WidgetDesign) -> Unit = {},
    onRefreshLive: (WidgetDesign) -> Unit = {}
) {
    val scheme = MaterialTheme.colorScheme
    val useDynamic = colorMode == WidgetDesign.COLOR_DYNAMIC

    val targetBg = if (useDynamic || latest == null) {
        scheme.surfaceContainerHigh
    } else {
        Color(latest.background())
    }
    val targetFg = if (useDynamic || latest == null) {
        scheme.onSurface
    } else {
        Color(latest.foreground())
    }
    val targetAccent = if (useDynamic || latest == null) {
        scheme.primary
    } else {
        Color(latest.accent())
    }
    val targetOnAccent = if (useDynamic || latest == null) {
        scheme.onPrimary
    } else {
        Color(latest.onAccent())
    }

    val colorSpring = spring<Color>(stiffness = Spring.StiffnessMediumLow)
    val bgColor by animateColorAsState(targetValue = targetBg, animationSpec = colorSpring, label = "widgetBg")
    val fgColor by animateColorAsState(targetValue = targetFg, animationSpec = colorSpring, label = "widgetFg")
    val tileBg = fgColor.copy(alpha = 0.09f)
    val mutedColor = fgColor.copy(alpha = 0.72f)
    val accentColor by animateColorAsState(targetValue = targetAccent, animationSpec = colorSpring, label = "widgetAccent")
    val onAccentColor by animateColorAsState(targetValue = targetOnAccent, animationSpec = colorSpring, label = "widgetOnAccent")

    val activeDesign = latest ?: WidgetDesign(
        title = draftPrompt.trim().take(36).ifBlank { "Your widget" },
        subtitle = draftUrl.trim().take(40).ifBlank { "Interactive Bento widget" },
        kind = previewKind,
        eyebrow = previewKind.replaceFirstChar { it.uppercase() },
        progressPercent = 63,
        currentValue = 5,
        targetValue = 8,
        stepSize = 1,
        metricValue = "18°C",
        metricLabel = "5 of 8 glasses",
        items = listOf("Review morning plan", "Deep work sprint", "Walk 20 min"),
        checkedItems = listOf(true, false, false)
    )
    val attachedBitmap = rememberWidgetBitmap(activeDesign)

    val sizePreset = activeDesign.sizePreset
    val compact = sizePreset == "2x1"
    val square = sizePreset == "2x2"
    val tall = sizePreset == "4x3"
    val showEyebrow = activeDesign.customPropBool("showEyebrow", true)
    val showSubtitle = activeDesign.customPropBool("showSubtitle", true)
    val tightDensity = activeDesign.customPropValue("density", "cozy").equals("compact", ignoreCase = true)
    val renderDesign = if (showSubtitle) activeDesign else activeDesign.copy(subtitle = "")

    val progressPct = activeDesign.progressPercent
    val animatedProgress by animateFloatAsState(
        targetValue = (progressPct / 100f).coerceIn(0f, 1f),
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioLowBouncy,
            stiffness = Spring.StiffnessMediumLow
        ),
        label = "widgetProgress"
    )
    val targetCornerDp = when (activeDesign.cornerStyle) {
        "rounded" -> 28.dp
        "compact" -> 16.dp
        else -> 24.dp
    }
    val cornerDp by animateDpAsState(
        targetValue = targetCornerDp,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioLowBouncy,
            stiffness = Spring.StiffnessMediumLow
        ),
        label = "widgetCorner"
    )

    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
        Surface(
            shape = RoundedCornerShape(cornerDp),
            color = bgColor,
            contentColor = fgColor,
            border = BorderStroke(
                width = if (activeDesign.visualStyle == WidgetDesign.STYLE_GLASS) 1.5.dp else 1.dp,
                color = if (activeDesign.visualStyle == WidgetDesign.STYLE_GLASS) {
                    accentColor.copy(alpha = 0.35f)
                } else {
                    fgColor.copy(alpha = 0.1f)
                }
            ),
            modifier = (if (square) Modifier.width(196.dp) else Modifier.fillMaxWidth())
                .animateContentSize(
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioLowBouncy,
                        stiffness = Spring.StiffnessMediumLow
                    )
                )
        ) {
            Column(
                modifier = Modifier.padding(
                    when {
                        compact || tightDensity -> 10.dp
                        square -> 12.dp
                        else -> 14.dp
                    }
                ),
                verticalArrangement = Arrangement.spacedBy(if (compact || tightDensity) 4.dp else 8.dp)
            ) {
                if (!compact && activeDesign.kind != "image" && (showEyebrow || (previewKind == "list" && activeDesign.items.isNotEmpty()) || (activeDesign.liveSource != WidgetDesign.LIVE_NONE && latest != null))) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            if (attachedBitmap != null && activeDesign.kind != "media" && !square) {
                                Image(
                                    bitmap = attachedBitmap.asImageBitmap(),
                                    contentDescription = null,
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.size(20.dp).clip(RoundedCornerShape(6.dp))
                                )
                            }
                            if (showEyebrow) {
                                Surface(shape = RoundedCornerShape(999.dp), color = tileBg, contentColor = accentColor) {
                                    Text(
                                        activeDesign.eyebrow.ifBlank { activeDesign.visualStyle.replaceFirstChar { it.uppercase() } },
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.SemiBold,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                                    )
                                }
                            }
                        }
                        if (previewKind == "list" && activeDesign.items.isNotEmpty()) {
                            Text(
                                "\${activeDesign.completedCount()}/\${activeDesign.items.size}",
                                style = MaterialTheme.typography.labelSmall,
                                color = mutedColor,
                                fontWeight = FontWeight.SemiBold
                            )
                        } else if (activeDesign.liveSource != WidgetDesign.LIVE_NONE && latest != null) {
                            Surface(
                                onClick = { onRefreshLive(latest) },
                                shape = RoundedCornerShape(999.dp),
                                color = tileBg,
                                contentColor = accentColor
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(12.dp))
                                    if (!square) {
                                        Text(
                                            activeDesign.lastUpdated.ifBlank { "Sync" },
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                AnimatedContent(
                    targetState = Triple(activeDesign.id, previewKind, sizePreset),
                    label = "widgetSwitch",
                    transitionSpec = {
                        val enter = fadeIn(animationSpec = tween(220)) + scaleIn(
                            initialScale = 0.95f,
                            animationSpec = spring(
                                dampingRatio = Spring.DampingRatioLowBouncy,
                                stiffness = Spring.StiffnessMediumLow
                            )
                        )
                        val exit = fadeOut(animationSpec = tween(140))
                        (enter togetherWith exit).using(SizeTransform(clip = false))
                    }
                ) { (_, activeKind, _) ->
                    when (activeKind) {
                        "progress" -> {
                            val ringLabel = if (activeDesign.targetValue != 100 && activeDesign.targetValue > 0) {
                                "\${activeDesign.currentValue}/\${activeDesign.targetValue}"
                            } else {
                                "$progressPct%"
                            }
                            if (square) {
                                Column(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Box(modifier = Modifier.size(68.dp), contentAlignment = Alignment.Center) {
                                        CircularProgressIndicator(
                                            progress = { animatedProgress },
                                            modifier = Modifier.fillMaxSize(),
                                            strokeWidth = 7.dp,
                                            color = accentColor,
                                            trackColor = tileBg,
                                            strokeCap = StrokeCap.Round,
                                            gapSize = 0.dp
                                        )
                                        Text(ringLabel, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = fgColor)
                                    }
                                    Text(activeDesign.title, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis, textAlign = TextAlign.Center)
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Surface(onClick = { onQuickUpdate(activeDesign.adjustProgress(-1)) }, shape = RoundedCornerShape(999.dp), color = tileBg, contentColor = fgColor) {
                                            Text("−", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp))
                                        }
                                        Surface(onClick = { onQuickUpdate(activeDesign.adjustProgress(1)) }, shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                            Text("+\${activeDesign.stepSize.coerceAtLeast(1)}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp))
                                        }
                                    }
                                }
                            } else {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(modifier = Modifier.size(if (compact) 48.dp else if (tall) 88.dp else 72.dp), contentAlignment = Alignment.Center) {
                                        CircularProgressIndicator(
                                            progress = { animatedProgress },
                                            modifier = Modifier.fillMaxSize(),
                                            strokeWidth = if (compact) 5.dp else if (tall) 8.dp else 7.dp,
                                            color = accentColor,
                                            trackColor = tileBg,
                                            strokeCap = StrokeCap.Round,
                                            gapSize = 0.dp
                                        )
                                        Text(ringLabel, style = if (compact) MaterialTheme.typography.labelSmall else MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold, color = fgColor)
                                    }
                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Text(activeDesign.title, style = if (tall) MaterialTheme.typography.titleLarge else MaterialTheme.typography.titleMedium, maxLines = if (tall) 2 else 1, overflow = TextOverflow.Ellipsis)
                                        if (!compact) {
                                            Text(renderDesign.metricLabel.ifBlank { renderDesign.subtitle }, style = MaterialTheme.typography.bodySmall, color = accentColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                            if (tall && renderDesign.subtitle.isNotBlank()) {
                                                Text(renderDesign.subtitle, style = MaterialTheme.typography.labelSmall, color = mutedColor, maxLines = 2, overflow = TextOverflow.Ellipsis)
                                            }
                                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                                Surface(onClick = { onQuickUpdate(activeDesign.adjustProgress(-1)) }, shape = RoundedCornerShape(999.dp), color = tileBg, contentColor = fgColor) {
                                                    Text("−", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 14.dp, vertical = 4.dp))
                                                }
                                                Surface(onClick = { onQuickUpdate(activeDesign.adjustProgress(1)) }, shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                                    Text("+\${activeDesign.stepSize.coerceAtLeast(1)}", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 14.dp, vertical = 5.dp))
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        "list" -> {
                            val checked = activeDesign.normalizedChecked()
                            val maxRows = when {
                                compact -> 1
                                square -> 3
                                tall -> 5
                                else -> 3
                            }
                            Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                Text(activeDesign.title, style = if (square) MaterialTheme.typography.titleSmall else MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                activeDesign.items.take(maxRows).forEachIndexed { idx, rowLabel ->
                                    val isDone = checked.getOrElse(idx) { false }
                                    Surface(
                                        onClick = { onQuickUpdate(activeDesign.toggleChecklistItem(idx)) },
                                        shape = RoundedCornerShape(12.dp),
                                        color = tileBg,
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = if (square) 8.dp else 10.dp, vertical = if (tall) 8.dp else 6.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                                        ) {
                                            Box(
                                                modifier = Modifier
                                                    .size(16.dp)
                                                    .clip(RoundedCornerShape(5.dp))
                                                    .background(if (isDone) accentColor else mutedColor.copy(alpha = 0.25f)),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                if (isDone) Icon(Icons.Rounded.Check, contentDescription = null, tint = onAccentColor, modifier = Modifier.size(12.dp))
                                            }
                                            Text(
                                                rowLabel,
                                                style = MaterialTheme.typography.bodySmall.copy(
                                                    textDecoration = if (isDone) TextDecoration.LineThrough else TextDecoration.None
                                                ),
                                                color = if (isDone) mutedColor else fgColor,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        "metric" -> {
                            if (square) {
                                Column(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Text(activeDesign.title, style = MaterialTheme.typography.labelSmall, color = mutedColor, maxLines = 1)
                                    Text(activeDesign.metricValue.ifBlank { "—" }, style = MaterialTheme.typography.headlineMedium.copy(fontWeight = FontWeight.Bold), color = accentColor, maxLines = 1)
                                    Text(activeDesign.metricLabel.ifBlank { activeDesign.lastUpdated }, style = MaterialTheme.typography.labelSmall, color = fgColor, maxLines = 1)
                                }
                            } else {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                        Text(activeDesign.title, style = MaterialTheme.typography.labelMedium, color = mutedColor, maxLines = 1)
                                        Text(
                                            activeDesign.metricValue.ifBlank { "—" },
                                            style = (if (compact) MaterialTheme.typography.headlineSmall else if (tall) MaterialTheme.typography.displaySmall else MaterialTheme.typography.headlineLarge).copy(fontWeight = FontWeight.Bold),
                                            color = accentColor
                                        )
                                        if (!compact) {
                                            Text(renderDesign.metricLabel.ifBlank { renderDesign.subtitle }, style = MaterialTheme.typography.bodySmall, color = fgColor, maxLines = if (tall) 2 else 1, overflow = TextOverflow.Ellipsis)
                                        }
                                    }
                                    if (!compact && activeDesign.liveSource != WidgetDesign.LIVE_NONE && latest != null) {
                                        Surface(onClick = { onRefreshLive(latest) }, shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                            Text("Refresh", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 13.dp, vertical = 7.dp))
                                        }
                                    }
                                }
                            }
                        }

                        "clock" -> {
                            val nowTime = remember { SimpleDateFormat("h:mm", Locale.getDefault()).format(Date()) }
                            val nowDate = remember { SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(Date()) }
                            if (square) {
                                Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(nowTime, style = MaterialTheme.typography.headlineLarge.copy(fontWeight = FontWeight.Bold), color = fgColor)
                                    Text(nowDate, style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                                }
                            } else {
                                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                    Column {
                                        Text(nowTime, style = (if (compact) MaterialTheme.typography.headlineMedium else if (tall) MaterialTheme.typography.displayMedium else MaterialTheme.typography.displaySmall).copy(fontWeight = FontWeight.Bold), color = fgColor)
                                        Text(nowDate, style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                                    }
                                    if (!compact && showSubtitle) {
                                        Surface(shape = RoundedCornerShape(14.dp), color = tileBg, contentColor = accentColor) {
                                            Text(activeDesign.subtitle.ifBlank { "Focus" }, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp))
                                        }
                                    }
                                }
                            }
                        }

                        "calendar" -> {
                            val dayNum = remember { SimpleDateFormat("d", Locale.getDefault()).format(Date()) }
                            val dayName = remember { SimpleDateFormat("EEE", Locale.getDefault()).format(Date()).uppercase(Locale.getDefault()) }
                            if (square) {
                                Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Surface(shape = RoundedCornerShape(16.dp), color = accentColor, contentColor = onAccentColor) {
                                        Column(modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                            Text(dayName, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                                            Text(dayNum, style = MaterialTheme.typography.headlineSmall.copy(fontSize = 22.sp, fontWeight = FontWeight.Bold))
                                        }
                                    }
                                    Text(activeDesign.items.firstOrNull() ?: activeDesign.title, style = MaterialTheme.typography.labelSmall, color = fgColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            } else {
                                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                    Surface(shape = RoundedCornerShape(16.dp), color = accentColor, contentColor = onAccentColor) {
                                        Column(modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                            Text(dayName, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                                            Text(dayNum, style = MaterialTheme.typography.headlineSmall.copy(fontSize = if (tall) 26.sp else 22.sp, fontWeight = FontWeight.Bold))
                                        }
                                    }
                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        val rows = activeDesign.items.ifEmpty { listOf(activeDesign.title) }.take(if (compact) 1 else if (tall) 4 else 2)
                                        rows.forEach { ev ->
                                            Surface(shape = RoundedCornerShape(10.dp), color = tileBg, modifier = Modifier.fillMaxWidth()) {
                                                Text(ev, style = MaterialTheme.typography.bodySmall, color = fgColor, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(horizontal = 9.dp, vertical = if (tall) 6.dp else 4.dp))
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        "actions" -> {
                            val chips = if (activeDesign.actions.isNotEmpty()) {
                                activeDesign.actions.take(if (square || compact) 2 else 4).map { it.label }
                            } else {
                                if (square || compact) listOf("Docs", "Calendar") else listOf("Docs", "Calendar", "Mail", "Drive")
                            }
                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(activeDesign.title, style = if (square) MaterialTheme.typography.titleSmall else MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                val rows = if (square) chips.map { listOf(it) } else chips.chunked(2)
                                rows.forEachIndexed { rIdx, pair ->
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                                        pair.forEachIndexed { cIdx, label ->
                                            Surface(
                                                shape = RoundedCornerShape(14.dp),
                                                color = if (rIdx == 0 && cIdx == 0) accentColor else tileBg,
                                                contentColor = if (rIdx == 0 && cIdx == 0) onAccentColor else fgColor,
                                                modifier = Modifier.weight(1f)
                                            ) {
                                                Text(
                                                    "$label ↗",
                                                    style = MaterialTheme.typography.labelMedium,
                                                    fontWeight = FontWeight.SemiBold,
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis,
                                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = if (tall) 12.dp else 8.dp)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        "image" -> {
                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                if (attachedBitmap != null && !compact) {
                                    Image(
                                        bitmap = attachedBitmap.asImageBitmap(),
                                        contentDescription = activeDesign.title,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier.fillMaxWidth().height(if (tall) 118.dp else 72.dp).clip(RoundedCornerShape(14.dp))
                                    )
                                }
                                Text(activeDesign.title, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                if (activeDesign.subtitle.isNotBlank()) {
                                    Text(activeDesign.subtitle, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            }
                        }

                        "media" -> {
                            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                if (attachedBitmap != null) {
                                    Image(
                                        bitmap = attachedBitmap.asImageBitmap(),
                                        contentDescription = activeDesign.title,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier.size(if (compact) 42.dp else if (tall) 78.dp else 56.dp).clip(RoundedCornerShape(12.dp))
                                    )
                                }
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(activeDesign.title, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text(activeDesign.subtitle, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = if (tall) 3 else 2, overflow = TextOverflow.Ellipsis)
                                }
                            }
                        }

                        else -> {
                            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(activeDesign.title, style = if (tall) MaterialTheme.typography.titleLarge else MaterialTheme.typography.titleMedium, maxLines = if (tall) 3 else 2, overflow = TextOverflow.Ellipsis)
                                    Text(activeDesign.subtitle, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = if (compact) 1 else if (tall) 3 else 2, overflow = TextOverflow.Ellipsis)
                                }
                                if (!compact) {
                                    Surface(shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                        Text(activeDesign.buttonLabel, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun LibraryScreen(
    padding: PaddingValues,
    designs: List<WidgetDesign>,
    activeId: String?,
    onSelect: (WidgetDesign) -> Unit,
    onSaveEdited: (WidgetDesign) -> Unit,
    onRefreshLive: (WidgetDesign) -> Unit,
    onPin: (WidgetDesign) -> Unit,
    onDuplicate: (WidgetDesign) -> Unit,
    onNewWidget: () -> Unit,
    onDelete: (WidgetDesign) -> Unit,
    onRestoreExamples: () -> Unit
) {
    val scheme = MaterialTheme.colorScheme
    var editingDraft by remember { mutableStateOf<WidgetDesign?>(null) }

    val activeEditor = editingDraft
    if (activeEditor != null) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                StudioCard {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Surface(
                                    shape = RoundedCornerShape(999.dp),
                                    color = if (activeEditor.createdByAi) scheme.primaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (activeEditor.createdByAi) scheme.onPrimaryContainer else scheme.onSurfaceVariant
                                ) {
                                    Text(
                                        if (activeEditor.createdByAi) "AI widget" else "Starter",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                                    )
                                }
                                Text(
                                    activeEditor.sizePreset,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = scheme.onSurfaceVariant,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Surface(
                                    onClick = { onPin(activeEditor) },
                                    shape = RoundedCornerShape(999.dp),
                                    color = scheme.secondaryContainer,
                                    contentColor = scheme.onSecondaryContainer
                                ) {
                                    Text(
                                        "Pin",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp)
                                    )
                                }
                                IconButton(onClick = { editingDraft = null }, modifier = Modifier.size(32.dp)) {
                                    Icon(Icons.Rounded.Close, contentDescription = "Close editor", modifier = Modifier.size(18.dp))
                                }
                            }
                        }

                        MiniWidgetCanvas(
                            latest = activeEditor,
                            draftPrompt = "",
                            draftUrl = activeEditor.url,
                            previewKind = activeEditor.kind,
                            colorMode = activeEditor.colorMode,
                            onQuickUpdate = { updated -> editingDraft = updated },
                            onRefreshLive = onRefreshLive
                        )
                    }
                }
            }

            item {
                CustomizeWidgetCard(
                    design = activeEditor,
                    onChange = { editingDraft = it },
                    onApply = {
                        onSaveEdited(activeEditor)
                        editingDraft = null
                    },
                    onCancel = { editingDraft = null }
                )
            }
        }
        return
    }

    if (designs.isEmpty()) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(20.dp),
            contentAlignment = Alignment.Center
        ) {
            StudioCard {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 24.dp, vertical = 32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(scheme.primaryContainer),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            Icons.Rounded.Widgets,
                            contentDescription = null,
                            tint = scheme.onPrimaryContainer,
                            modifier = Modifier.size(26.dp)
                        )
                    }
                    Text("No saved widgets yet", style = MaterialTheme.typography.titleMedium)
                    Text(
                        "Create a widget or reload the 4 starter examples.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = scheme.onSurfaceVariant
                    )
                    FilledTonalButton(
                        onClick = onRestoreExamples,
                        shape = RoundedCornerShape(999.dp)
                    ) {
                        Text("Load 4 examples", fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
        return
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(padding),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 2.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    "\${designs.size} \${if (designs.size == 1) "widget" else "widgets"}",
                    style = MaterialTheme.typography.labelLarge,
                    color = scheme.onSurfaceVariant,
                    fontWeight = FontWeight.SemiBold
                )
                FilledTonalButton(
                    onClick = onNewWidget,
                    shape = RoundedCornerShape(999.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
                    modifier = Modifier.height(34.dp)
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("New", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                }
            }
        }
        items(designs, key = { it.id }) { design ->
            val isActive = design.id == activeId
            val bitmap = rememberWidgetBitmap(design)
            val swatchBg = if (design.colorMode == WidgetDesign.COLOR_DYNAMIC) {
                scheme.primaryContainer
            } else {
                Color(design.background())
            }
            val swatchDot = if (design.colorMode == WidgetDesign.COLOR_DYNAMIC) {
                scheme.primary
            } else {
                Color(design.accent())
            }
            StudioCard(modifier = Modifier.animateItem()) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(50.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(swatchBg),
                            contentAlignment = Alignment.Center
                        ) {
                            if (bitmap != null) {
                                Image(
                                    bitmap = bitmap.asImageBitmap(),
                                    contentDescription = design.title,
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.fillMaxSize()
                                )
                            } else {
                                Box(
                                    modifier = Modifier
                                        .size(16.dp)
                                        .clip(CircleShape)
                                        .background(swatchDot)
                                )
                            }
                        }
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    design.title,
                                    style = MaterialTheme.typography.titleMedium,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.weight(1f, fill = false)
                                )
                                Surface(
                                    shape = RoundedCornerShape(999.dp),
                                    color = if (design.createdByAi) scheme.primaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (design.createdByAi) scheme.onPrimaryContainer else scheme.onSurfaceVariant
                                ) {
                                    Text(
                                        if (design.createdByAi) "AI" else "Starter",
                                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp),
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp)
                                    )
                                }
                            }
                            Text(
                                "\${design.kind} · \${design.sizePreset} · \${design.visualStyle}",
                                style = MaterialTheme.typography.labelSmall,
                                color = scheme.onSurfaceVariant
                            )
                        }
                        IconButton(onClick = { onDuplicate(design) }, modifier = Modifier.size(34.dp)) {
                            Icon(Icons.Rounded.ContentCopy, contentDescription = "Duplicate widget", tint = scheme.onSurfaceVariant, modifier = Modifier.size(17.dp))
                        }
                        IconButton(onClick = { onDelete(design) }, modifier = Modifier.size(34.dp)) {
                            Icon(Icons.Rounded.DeleteOutline, contentDescription = "Delete widget", tint = scheme.onSurfaceVariant, modifier = Modifier.size(19.dp))
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        FilledTonalButton(
                            onClick = { onSelect(design) },
                            shape = RoundedCornerShape(999.dp),
                            colors = ButtonDefaults.filledTonalButtonColors(
                                containerColor = if (isActive) scheme.primary else scheme.secondaryContainer,
                                contentColor = if (isActive) scheme.onPrimary else scheme.onSecondaryContainer
                            ),
                            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 0.dp),
                            modifier = Modifier.height(36.dp)
                        ) { Text(if (isActive) "Active" else "Use", fontWeight = FontWeight.SemiBold) }

                        FilledTonalButton(
                            onClick = { editingDraft = design },
                            shape = RoundedCornerShape(999.dp),
                            colors = ButtonDefaults.filledTonalButtonColors(
                                containerColor = scheme.surfaceContainerHigh,
                                contentColor = scheme.onSurface
                            ),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 0.dp),
                            modifier = Modifier.height(36.dp)
                        ) {
                            Icon(Icons.Rounded.Edit, contentDescription = null, modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(5.dp))
                            Text("Edit", fontWeight = FontWeight.SemiBold)
                        }

                        Spacer(Modifier.weight(1f))

                        TextButton(
                            onClick = { onPin(design) },
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 0.dp),
                            modifier = Modifier.height(36.dp)
                        ) { Text("Pin", fontWeight = FontWeight.SemiBold) }
                    }
                }
            }
        }
    }
}

@Composable
private fun SettingsIconBadge(icon: ImageVector) {
    val scheme = MaterialTheme.colorScheme
    Box(
        modifier = Modifier
            .size(36.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(scheme.primaryContainer),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            icon,
            contentDescription = null,
            tint = scheme.onPrimaryContainer,
            modifier = Modifier.size(18.dp)
        )
    }
}

@Composable
private fun CustomizeWidgetCard(
    design: WidgetDesign,
    onChange: (WidgetDesign) -> Unit,
    onApply: () -> Unit,
    onCancel: () -> Unit
) {
    val scheme = MaterialTheme.colorScheme
    val fieldColors = TextFieldDefaults.colors(
        focusedContainerColor = scheme.surfaceContainerHigh,
        unfocusedContainerColor = scheme.surfaceContainerHigh,
        focusedIndicatorColor = Color.Transparent,
        unfocusedIndicatorColor = Color.Transparent,
        focusedTextColor = scheme.onSurface,
        unfocusedTextColor = scheme.onSurface
    )
    val swatches = listOf(
        Triple("Sage", "#1C2521", "#A5D0BC") to "#EAF2EE",
        Triple("Fjord", "#1B2133", "#A9BAFA") to "#E8EDFB",
        Triple("Clay", "#2A1F1C", "#E8AE96") to "#F6ECE8",
        Triple("Sunlit", "#F4F1EC", "#3B6352") to "#1C1A17",
        Triple("Amber", "#262116", "#EBC475") to "#F7F1E2",
        Triple("Ink", "#16181D", "#C8CEDC") to "#EEF1F6"
    )
    val corners = listOf("system" to "System", "rounded" to "Soft", "compact" to "Tight")

    StudioCard {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(Icons.Rounded.Tune, contentDescription = null, tint = scheme.primary, modifier = Modifier.size(18.dp))
                    Text("Customize widget", style = MaterialTheme.typography.titleMedium)
                }
                Text(design.sizePreset, style = MaterialTheme.typography.labelSmall, color = scheme.primary, fontWeight = FontWeight.SemiBold)
            }

            val customProps = design.effectiveCustomProps()
            if (customProps.isNotEmpty()) {
                val quickTints = listOf("#A5D0BC", "#A9BAFA", "#E8AE96", "#EBC475", "#3B6352", "#F28B82")
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(18.dp))
                        .background(scheme.surfaceContainerHigh.copy(alpha = 0.6f))
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        if (design.customProps.isNotEmpty()) "Widget properties (AI)" else "Widget properties",
                        style = MaterialTheme.typography.labelMedium,
                        color = scheme.primary,
                        fontWeight = FontWeight.SemiBold
                    )
                    customProps.forEach { prop ->
                        when (prop.type) {
                            CustomProperty.TYPE_TOGGLE -> {
                                val checked = prop.value.equals("true", ignoreCase = true) || prop.value == "1" || prop.value.equals("yes", ignoreCase = true)
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(prop.label, style = MaterialTheme.typography.bodySmall, color = scheme.onSurface, modifier = Modifier.weight(1f))
                                    Switch(
                                        checked = checked,
                                        onCheckedChange = { next ->
                                            onChange(design.applyCustomProp(prop.key, if (next) "true" else "false"))
                                        }
                                    )
                                }
                            }
                            CustomProperty.TYPE_CHOICE -> {
                                val choices = prop.options.ifEmpty { listOf("cozy", "compact") }
                                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(prop.label, style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        items(choices) { choice ->
                                            val active = prop.value.equals(choice, ignoreCase = true)
                                            Surface(
                                                onClick = { onChange(design.applyCustomProp(prop.key, choice)) },
                                                shape = RoundedCornerShape(999.dp),
                                                color = if (active) scheme.primary else scheme.surfaceContainerHigh,
                                                contentColor = if (active) scheme.onPrimary else scheme.onSurfaceVariant
                                            ) {
                                                Text(
                                                    choice.replaceFirstChar { it.uppercase() },
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontWeight = FontWeight.SemiBold,
                                                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                            CustomProperty.TYPE_COLOR -> {
                                val palette = (listOf(prop.value) + quickTints)
                                    .filter { it.matches(Regex("^#[0-9A-Fa-f]{6}$")) }
                                    .distinctBy { it.lowercase() }
                                    .take(7)
                                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(prop.label, style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                                        Text(prop.value, style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        palette.forEach { hex ->
                                            val selected = prop.value.equals(hex, ignoreCase = true)
                                            Surface(
                                                onClick = { onChange(design.applyCustomProp(prop.key, hex)) },
                                                shape = CircleShape,
                                                color = Color(android.graphics.Color.parseColor(hex)),
                                                border = if (selected) BorderStroke(2.dp, scheme.onSurface) else BorderStroke(1.dp, scheme.outlineVariant),
                                                modifier = Modifier.size(26.dp)
                                            ) {}
                                        }
                                    }
                                }
                            }
                            CustomProperty.TYPE_NUMBER -> {
                                val num = prop.value.toDoubleOrNull()?.toInt() ?: 0
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(prop.label, style = MaterialTheme.typography.bodySmall, color = scheme.onSurface, modifier = Modifier.weight(1f))
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Surface(
                                            onClick = { onChange(design.applyCustomProp(prop.key, (num - 1).coerceAtLeast(0).toString())) },
                                            shape = CircleShape,
                                            color = scheme.surfaceContainerHigh,
                                            contentColor = scheme.onSurface
                                        ) {
                                            Icon(Icons.Rounded.Remove, contentDescription = "Decrease", modifier = Modifier.padding(6.dp).size(15.dp))
                                        }
                                        Text(num.toString(), style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold, color = scheme.onSurface)
                                        Surface(
                                            onClick = { onChange(design.applyCustomProp(prop.key, (num + 1).toString())) },
                                            shape = CircleShape,
                                            color = scheme.primaryContainer,
                                            contentColor = scheme.onPrimaryContainer
                                        ) {
                                            Icon(Icons.Rounded.Add, contentDescription = "Increase", modifier = Modifier.padding(6.dp).size(15.dp))
                                        }
                                    }
                                }
                            }
                            else -> {
                                TextField(
                                    value = prop.value,
                                    onValueChange = { onChange(design.applyCustomProp(prop.key, it.take(96))) },
                                    label = { Text(prop.label, fontSize = 11.sp) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(14.dp),
                                    colors = fieldColors,
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                        }
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                TextField(
                    value = design.eyebrow,
                    onValueChange = { onChange(design.copy(eyebrow = it.take(28))) },
                    label = { Text("Eyebrow", fontSize = 11.sp) },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = fieldColors,
                    modifier = Modifier.weight(1f)
                )
                TextField(
                    value = design.buttonLabel,
                    onValueChange = { onChange(design.copy(buttonLabel = it.take(18))) },
                    label = { Text("Button", fontSize = 11.sp) },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = fieldColors,
                    modifier = Modifier.weight(1f)
                )
            }

            TextField(
                value = design.title,
                onValueChange = { onChange(design.copy(title = it.take(46))) },
                label = { Text("Title", fontSize = 11.sp) },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                colors = fieldColors,
                modifier = Modifier.fillMaxWidth()
            )

            TextField(
                value = design.subtitle,
                onValueChange = { onChange(design.copy(subtitle = it.take(96))) },
                label = { Text("Subtitle", fontSize = 11.sp) },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                colors = fieldColors,
                modifier = Modifier.fillMaxWidth()
            )

            val sizes = listOf("2x1", "2x2", "4x2", "4x3")
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Size", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(999.dp))
                        .background(scheme.surfaceContainerHigh)
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    sizes.forEach { preset ->
                        val active = design.sizePreset == preset
                        Surface(
                            onClick = { onChange(design.copy(sizePreset = preset)) },
                            shape = RoundedCornerShape(999.dp),
                            color = if (active) scheme.primary else Color.Transparent,
                            contentColor = if (active) scheme.onPrimary else scheme.onSurfaceVariant,
                            modifier = Modifier.weight(1f)
                        ) {
                            Box(modifier = Modifier.padding(vertical = 7.dp), contentAlignment = Alignment.Center) {
                                Text(preset, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }

            val visualStyles = listOf(
                WidgetDesign.STYLE_BENTO to "Bento",
                WidgetDesign.STYLE_GLASS to "Glass",
                WidgetDesign.STYLE_BOLD to "Bold",
                WidgetDesign.STYLE_MINIMAL to "Minimal"
            )
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Visual style", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(999.dp))
                        .background(scheme.surfaceContainerHigh)
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    visualStyles.forEach { (id, label) ->
                        val active = design.visualStyle == id
                        Surface(
                            onClick = { onChange(design.copy(visualStyle = id)) },
                            shape = RoundedCornerShape(999.dp),
                            color = if (active) scheme.secondaryContainer else Color.Transparent,
                            contentColor = if (active) scheme.onSecondaryContainer else scheme.onSurfaceVariant,
                            modifier = Modifier.weight(1f)
                        ) {
                            Box(modifier = Modifier.padding(vertical = 7.dp), contentAlignment = Alignment.Center) {
                                Text(label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }

            if (design.kind == "progress") {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Progress", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                        Text("\${design.progressPercent}% (\${design.currentValue}/\${design.targetValue})", style = MaterialTheme.typography.labelSmall, color = scheme.primary, fontWeight = FontWeight.Bold)
                    }
                    Slider(
                        value = design.progressPercent.toFloat(),
                        onValueChange = { pct ->
                            val p = pct.toInt().coerceIn(0, 100)
                            val cur = ((p / 100f) * design.targetValue.coerceAtLeast(1)).toInt()
                            onChange(design.copy(progressPercent = p, currentValue = cur))
                        },
                        valueRange = 0f..100f
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        TextField(
                            value = design.targetValue.toString(),
                            onValueChange = { raw ->
                                val t = raw.filter { it.isDigit() }.toIntOrNull()?.coerceIn(1, 9999) ?: 100
                                val cur = design.currentValue.coerceIn(0, t)
                                onChange(design.copy(targetValue = t, currentValue = cur, progressPercent = ((cur * 100f) / t).toInt()))
                            },
                            label = { Text("Goal target", fontSize = 11.sp) },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            colors = fieldColors,
                            modifier = Modifier.weight(1f)
                        )
                        TextField(
                            value = design.stepSize.toString(),
                            onValueChange = { raw ->
                                val s = raw.filter { it.isDigit() }.toIntOrNull()?.coerceIn(1, 500) ?: 1
                                onChange(design.copy(stepSize = s))
                            },
                            label = { Text("+/− step", fontSize = 11.sp) },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            colors = fieldColors,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }

            if (design.kind == "metric") {
                val feedOptions = listOf(
                    WidgetDesign.LIVE_NONE to "Manual",
                    WidgetDesign.LIVE_WEATHER to "Weather",
                    WidgetDesign.LIVE_CRYPTO to "BTC",
                    WidgetDesign.LIVE_FX to "EUR/USD",
                    WidgetDesign.LIVE_QUOTE to "Quote"
                )
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Live data feed (no key needed)", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(feedOptions) { (id, label) ->
                            val active = design.liveSource == id
                            Surface(
                                onClick = { onChange(design.copy(liveSource = id)) },
                                shape = RoundedCornerShape(999.dp),
                                color = if (active) scheme.primaryContainer else scheme.surfaceContainerHigh,
                                contentColor = if (active) scheme.onPrimaryContainer else scheme.onSurfaceVariant
                            ) {
                                Text(label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp))
                            }
                        }
                    }
                    if (design.liveSource == WidgetDesign.LIVE_WEATHER) {
                        TextField(
                            value = design.liveCity,
                            onValueChange = { onChange(design.copy(liveCity = it.take(40))) },
                            label = { Text("City name", fontSize = 11.sp) },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            colors = fieldColors,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    TextField(
                        value = design.metricValue,
                        onValueChange = { onChange(design.copy(metricValue = it.take(16))) },
                        label = { Text("Value", fontSize = 11.sp) },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        modifier = Modifier.weight(1f)
                    )
                    TextField(
                        value = design.metricLabel,
                        onValueChange = { onChange(design.copy(metricLabel = it.take(42))) },
                        label = { Text("Unit label", fontSize = 11.sp) },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        modifier = Modifier.weight(1.3f)
                    )
                }
            }

            if (design.kind == "list") {
                TextField(
                    value = design.items.joinToString("\\n"),
                    onValueChange = { raw ->
                        val parsed = raw.split("\\n").map { it.trim().take(70) }.filter { it.isNotBlank() }.take(5)
                        val checked = List(parsed.size) { idx -> design.checkedItems.getOrElse(idx) { false } }
                        onChange(design.copy(items = parsed, checkedItems = checked))
                    },
                    label = { Text("Checklist items (one per line)", fontSize = 11.sp) },
                    minLines = 2,
                    maxLines = 4,
                    shape = RoundedCornerShape(14.dp),
                    colors = fieldColors,
                    modifier = Modifier.fillMaxWidth()
                )
            }

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Corners", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(999.dp))
                        .background(scheme.surfaceContainerHigh)
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    corners.forEach { (id, label) ->
                        val active = design.cornerStyle == id
                        Surface(
                            onClick = { onChange(design.copy(cornerStyle = id)) },
                            shape = RoundedCornerShape(999.dp),
                            color = if (active) scheme.secondaryContainer else Color.Transparent,
                            contentColor = if (active) scheme.onSecondaryContainer else scheme.onSurfaceVariant,
                            modifier = Modifier.weight(1f)
                        ) {
                            Box(modifier = Modifier.padding(vertical = 7.dp), contentAlignment = Alignment.Center) {
                                Text(label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Color presets", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    item {
                        val isDyn = design.colorMode == WidgetDesign.COLOR_DYNAMIC
                        Surface(
                            onClick = { onChange(design.copy(colorMode = WidgetDesign.COLOR_DYNAMIC)) },
                            shape = RoundedCornerShape(999.dp),
                            color = if (isDyn) scheme.primaryContainer else scheme.surfaceContainerHigh,
                            contentColor = if (isDyn) scheme.onPrimaryContainer else scheme.onSurfaceVariant
                        ) {
                            Text(
                                "Dynamic",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                            )
                        }
                    }
                    items(swatches) { (triple, fgHex) ->
                        val (name, bgHex, accentHex) = triple
                        val selected = design.colorMode == WidgetDesign.COLOR_CUSTOM && design.backgroundColor.equals(bgHex, ignoreCase = true)
                        Surface(
                            onClick = {
                                onChange(
                                    design.copy(
                                        colorMode = WidgetDesign.COLOR_CUSTOM,
                                        backgroundColor = bgHex,
                                        textColor = fgHex,
                                        accentColor = accentHex
                                    )
                                )
                            },
                            shape = RoundedCornerShape(999.dp),
                            color = if (selected) scheme.secondaryContainer else scheme.surfaceContainerHigh,
                            border = if (selected) BorderStroke(1.5.dp, scheme.primary) else null
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(12.dp)
                                        .clip(CircleShape)
                                        .background(Color(android.graphics.Color.parseColor(accentHex)))
                                )
                                Text(name, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, color = scheme.onSurface)
                            }
                        }
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                FilledTonalButton(
                    onClick = onCancel,
                    shape = RoundedCornerShape(999.dp),
                    colors = ButtonDefaults.filledTonalButtonColors(
                        containerColor = scheme.surfaceContainerHigh,
                        contentColor = scheme.onSurface
                    ),
                    modifier = Modifier.weight(0.85f).height(44.dp)
                ) { Text("Cancel", fontWeight = FontWeight.SemiBold) }
                Button(
                    onClick = onApply,
                    shape = RoundedCornerShape(999.dp),
                    modifier = Modifier.weight(1.3f).height(44.dp)
                ) { Text("Save & apply", fontWeight = FontWeight.SemiBold) }
            }
        }
    }
}

@Composable
private fun SettingsScreen(
    padding: PaddingValues,
    hasSavedKey: Boolean,
    activeModel: String,
    activeEffort: String,
    discoveredModels: List<String>,
    onSelectModel: (String) -> Unit,
    onSelectEffort: (String) -> Unit,
    installedVersionLabel: String,
    installedSigningStatus: String,
    isReleaseKeyInstalled: Boolean,
    latestBuildInfo: LatestBuildInfo?,
    isCheckingBuild: Boolean,
    isUpdating: Boolean,
    updateProgress: UpdateDownloadProgress?,
    onCheckLatestBuild: () -> Unit,
    onInstallUpdate: (AppUpdate) -> Unit,
    connectionState: ConnectionResult?,
    isTestingConnection: Boolean,
    dynamicColor: Boolean,
    onToggleDynamicColor: (Boolean) -> Unit,
    onSaveKey: (String) -> Unit,
    onTestConnection: (String) -> Unit,
    onForgetKey: () -> Unit
) {
    val scheme = MaterialTheme.colorScheme
    var keyInput by remember { mutableStateOf("") }
    var visible by remember { mutableStateOf(false) }

    val fieldColors = TextFieldDefaults.colors(
        focusedContainerColor = scheme.surfaceContainerHigh,
        unfocusedContainerColor = scheme.surfaceContainerHigh,
        focusedIndicatorColor = Color.Transparent,
        unfocusedIndicatorColor = Color.Transparent,
        focusedTextColor = scheme.onSurface,
        unfocusedTextColor = scheme.onSurface
    )

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(padding),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            StudioCard {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    SettingsIconBadge(Icons.Rounded.Palette)
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Dynamic wallpaper colors", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "Sync app and widgets with Android 12+ Material You.",
                            style = MaterialTheme.typography.bodySmall,
                            color = scheme.onSurfaceVariant
                        )
                    }
                    Switch(checked = dynamicColor, onCheckedChange = onToggleDynamicColor)
                }
            }
        }

        item {
            StudioCard {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        SettingsIconBadge(Icons.Rounded.Shield)
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Gemini API key", style = MaterialTheme.typography.titleMedium)
                            Text(
                                if (hasSavedKey) "Encrypted in Android Keystore · $activeModel" else "Not configured yet · $activeModel",
                                style = MaterialTheme.typography.bodySmall,
                                color = scheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                    TextField(
                        value = keyInput,
                        onValueChange = { keyInput = it },
                        placeholder = { Text("Paste your Gemini API key", fontSize = 13.sp) },
                        singleLine = true,
                        shape = RoundedCornerShape(16.dp),
                        colors = fieldColors,
                        visualTransformation = if (visible) VisualTransformation.None else PasswordVisualTransformation(),
                        trailingIcon = {
                            IconButton(onClick = { visible = !visible }) {
                                Icon(
                                    if (visible) Icons.Rounded.VisibilityOff else Icons.Rounded.Visibility,
                                    contentDescription = "Toggle visibility"
                                )
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (connectionState != null) {
                        val isConnected = connectionState is ConnectionResult.Connected
                        val bannerBg = if (isConnected) scheme.primaryContainer else scheme.errorContainer
                        val bannerFg = if (isConnected) scheme.onPrimaryContainer else scheme.onErrorContainer
                        val bannerIcon = if (isConnected) Icons.Rounded.CheckCircle else Icons.Rounded.ErrorOutline
                        val bannerText = when (connectionState) {
                            is ConnectionResult.Connected ->
                                "Connected · using \${connectionState.model} (\${connectionState.availableModels} models ready)"
                            is ConnectionResult.Failed ->
                                connectionState.message
                        }
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = bannerBg,
                            contentColor = bannerFg,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(bannerIcon, contentDescription = null, modifier = Modifier.size(18.dp))
                                Text(
                                    bannerText,
                                    style = MaterialTheme.typography.bodySmall,
                                    fontWeight = FontWeight.Medium
                                )
                            }
                        }
                    }
                    FilledTonalButton(
                        onClick = { onTestConnection(keyInput) },
                        enabled = !isTestingConnection,
                        shape = RoundedCornerShape(999.dp),
                        colors = ButtonDefaults.filledTonalButtonColors(
                            containerColor = scheme.secondaryContainer,
                            contentColor = scheme.onSecondaryContainer
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(46.dp)
                    ) {
                        if (isTestingConnection) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(16.dp),
                                strokeWidth = 2.dp,
                                color = scheme.onSecondaryContainer
                            )
                            Spacer(Modifier.width(8.dp))
                            Text("Testing connection…", fontWeight = FontWeight.SemiBold)
                        } else {
                            Icon(Icons.Rounded.CheckCircle, contentDescription = null, modifier = Modifier.size(17.dp))
                            Spacer(Modifier.width(8.dp))
                            Text("Test API connection", fontWeight = FontWeight.SemiBold)
                        }
                    }
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Button(
                            onClick = { if (keyInput.isNotBlank()) { onSaveKey(keyInput); keyInput = "" } },
                            shape = RoundedCornerShape(999.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(46.dp)
                        ) { Text("Save securely", fontWeight = FontWeight.SemiBold) }
                        FilledTonalButton(
                            onClick = onForgetKey,
                            shape = RoundedCornerShape(999.dp),
                            colors = ButtonDefaults.filledTonalButtonColors(
                                containerColor = scheme.surfaceContainerHigh,
                                contentColor = scheme.onSurface
                            ),
                            modifier = Modifier
                                .weight(0.85f)
                                .height(46.dp)
                        ) { Text("Forget", fontWeight = FontWeight.SemiBold) }
                    }
                }
            }
        }

        item {
            val presetIds = remember { GeminiClient.MODEL_PRESETS.map { it.id }.toSet() }
            val extraModels = discoveredModels.filterNot { it in presetIds }
            val supportedEfforts = GeminiClient.supportedEfforts(activeModel)
            StudioCard {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        SettingsIconBadge(Icons.Rounded.AutoAwesome)
                        Column(modifier = Modifier.weight(1f)) {
                            Text("AI model & effort", style = MaterialTheme.typography.titleMedium)
                            Text(
                                "Active: $activeModel · \${GeminiClient.effortLabel(activeEffort)}",
                                style = MaterialTheme.typography.bodySmall,
                                color = scheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            "Model",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant,
                            fontWeight = FontWeight.Medium
                        )
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(GeminiClient.MODEL_PRESETS) { option ->
                                val selected = activeModel == option.id
                                Surface(
                                    onClick = { onSelectModel(option.id) },
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (selected) scheme.primaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (selected) scheme.onPrimaryContainer else scheme.onSurface
                                ) {
                                    Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)) {
                                        Text(option.label, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                                        Text(
                                            option.tier,
                                            style = MaterialTheme.typography.labelSmall,
                                            color = if (selected) scheme.onPrimaryContainer.copy(alpha = 0.8f) else scheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }
                            items(extraModels) { modelId ->
                                val selected = activeModel == modelId
                                Surface(
                                    onClick = { onSelectModel(modelId) },
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (selected) scheme.primaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (selected) scheme.onPrimaryContainer else scheme.onSurface
                                ) {
                                    Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)) {
                                        Text(modelId, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                                        Text(
                                            "From key",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = if (selected) scheme.onPrimaryContainer.copy(alpha = 0.8f) else scheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }
                        }
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            if (supportedEfforts.size > 1) "Thinking effort" else "Thinking effort (not configurable for this model)",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant,
                            fontWeight = FontWeight.Medium
                        )
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(supportedEfforts) { effort ->
                                val active = activeEffort == effort
                                Surface(
                                    onClick = { onSelectEffort(effort) },
                                    shape = RoundedCornerShape(999.dp),
                                    color = if (active) scheme.secondaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (active) scheme.onSecondaryContainer else scheme.onSurfaceVariant
                                ) {
                                    Text(
                                        GeminiClient.effortLabel(effort),
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        item {
            StudioCard {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        SettingsIconBadge(Icons.Rounded.Info)
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Latest build & updates", style = MaterialTheme.typography.titleMedium)
                            Text(
                                "Installed: $installedVersionLabel",
                                style = MaterialTheme.typography.bodySmall,
                                color = scheme.onSurfaceVariant
                            )
                            Text(
                                installedSigningStatus,
                                style = MaterialTheme.typography.labelSmall,
                                color = if (isReleaseKeyInstalled) scheme.primary else scheme.error
                            )
                        }
                    }
                    val info = latestBuildInfo
                    val latestError = info?.error
                    val latestUpdate = info?.update
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = scheme.surfaceContainerHigh,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(
                                text = when {
                                    info == null -> "Latest release: checking…"
                                    latestError != null -> "Latest release: unavailable"
                                    info.latestName != null -> "Latest release: v\${info.latestName} (Build \${info.latestCode ?: "?"})"
                                    else -> "Latest release: unknown"
                                },
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.SemiBold,
                                color = scheme.onSurface
                            )
                            Text(
                                text = when {
                                    info == null -> "Fetching from liveshine/Widget…"
                                    latestError != null -> latestError
                                    info.isUpdateAvailable -> "Newer build available\${info.publishedDate?.let { " · $it" } ?: ""}"
                                    info.isSameName -> "Same build name installed — you are up to date."
                                    info.isUpToDate -> "You are up to date\${info.publishedDate?.let { " · $it" } ?: ""}"
                                    else -> "Installed v\${info.installedName} is newer than latest release (v\${info.latestName})."
                                },
                                style = MaterialTheme.typography.labelSmall,
                                color = when {
                                    info?.isUpdateAvailable == true -> scheme.primary
                                    latestError != null -> scheme.error
                                    else -> scheme.onSurfaceVariant
                                }
                            )
                        }
                    }
                    AnimatedVisibility(visible = isUpdating && updateProgress != null) {
                        val current = updateProgress
                        if (current != null) {
                            UpdateProgressBlock(current)
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        FilledTonalButton(
                            onClick = onCheckLatestBuild,
                            enabled = !isCheckingBuild && !isUpdating,
                            shape = RoundedCornerShape(999.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
                            colors = ButtonDefaults.filledTonalButtonColors(
                                containerColor = scheme.secondaryContainer,
                                contentColor = scheme.onSecondaryContainer
                            ),
                            modifier = Modifier.weight(1f).height(44.dp)
                        ) {
                            if (isCheckingBuild) {
                                CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                            } else {
                                Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(15.dp))
                                Spacer(Modifier.width(5.dp))
                                Text(
                                    "Check latest",
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1,
                                    softWrap = false,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                        if (latestUpdate != null && info?.isUpdateAvailable == true) {
                            Button(
                                onClick = { onInstallUpdate(latestUpdate) },
                                enabled = !isUpdating,
                                shape = RoundedCornerShape(999.dp),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
                                modifier = Modifier.weight(1f).height(44.dp)
                            ) {
                                if (isUpdating) {
                                    CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp, color = scheme.onPrimary)
                                    Spacer(Modifier.width(6.dp))
                                    Text(
                                        updateProgress?.percent?.let { "$it%" } ?: "…",
                                        fontWeight = FontWeight.SemiBold,
                                        maxLines = 1,
                                        softWrap = false
                                    )
                                } else {
                                    Text(
                                        "Install latest",
                                        fontWeight = FontWeight.SemiBold,
                                        maxLines = 1,
                                        softWrap = false,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }
                    }
                    if (latestUpdate != null && info?.isUpdateAvailable == true) {
                        Text(
                            "If Android shows \\"package conflicts\\", uninstall once and install the latest signed release APK.",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun UpdateProgressBlock(progress: UpdateDownloadProgress) {
    val scheme = MaterialTheme.colorScheme
    val pct = progress.percent
    val sizeText = when {
        progress.totalBytes > 0L -> {
            val doneMb = String.format(java.util.Locale.US, "%.1f", progress.downloadedBytes / (1024f * 1024f))
            val totalMb = String.format(java.util.Locale.US, "%.1f", progress.totalBytes / (1024f * 1024f))
            "\${pct ?: 0}% · $doneMb / $totalMb MB"
        }
        progress.downloadedBytes > 0L -> {
            val doneMb = String.format(java.util.Locale.US, "%.1f", progress.downloadedBytes / (1024f * 1024f))
            "$doneMb MB"
        }
        else -> ""
    }
    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                progress.status,
                style = MaterialTheme.typography.labelSmall,
                color = scheme.primary,
                fontWeight = FontWeight.SemiBold
            )
            if (sizeText.isNotBlank()) {
                Text(
                    sizeText,
                    style = MaterialTheme.typography.labelSmall,
                    color = scheme.onSurfaceVariant
                )
            }
        }
        if (pct != null) {
            val animated by animateFloatAsState(
                targetValue = (pct / 100f).coerceIn(0f, 1f),
                animationSpec = tween(durationMillis = 220),
                label = "updateDownloadProgress"
            )
            LinearProgressIndicator(
                progress = { animated },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(RoundedCornerShape(999.dp)),
                color = scheme.primary,
                trackColor = scheme.secondaryContainer
            )
        } else {
            LinearProgressIndicator(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(RoundedCornerShape(999.dp)),
                color = scheme.primary,
                trackColor = scheme.secondaryContainer
            )
        }
    }
}

`,
  },
  {
    path: 'app/src/test/kotlin/com/liveshine/linkwidget/WidgetDesignTest.kt',
    category: 'Tests & CI',
    language: 'kotlin',
    summary: 'Unit tests verifying WCAG contrast helpers, JSON serialization, and safe action parsing.',
    content: `package com.liveshine.linkwidget

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WidgetDesignTest {
    @Test
    fun ensureReadableFixesLowContrast() {
        val bg = 0xFF121614.toInt()
        val unreadable = 0xFF1C201E.toInt()
        val fixed = WidgetDesign.ensureReadable(bg, unreadable, 4.5)
        assertTrue(WidgetDesign.contrastRatio(bg, fixed) >= 4.5)
    }

    @Test
    fun bestOnColorChoosesDarkForBrightAccent() {
        val bright = 0xFFD6F0E1.toInt()
        val onColor = WidgetDesign.bestOnColor(bright)
        assertTrue(WidgetDesign.contrastRatio(bright, onColor) >= 4.5)
    }

    @Test
    fun progressClampsToRange() {
        val raw = """{"title":"Study","progressPercent":140,"kind":"progress","colorMode":"dynamic"}"""
        val parsed = WidgetDesign.fromJson(raw)
        assertEquals(100, parsed?.progressPercent)
        assertEquals("dynamic", parsed?.colorMode)
    }

    @Test
    fun compareVersionNamesHandlesCrossRepoBuildNumbers() {
        assertTrue(AppUpdateChecker.compareVersionNames("0.3.51", "0.4")!! < 0)
        assertTrue(AppUpdateChecker.compareVersionNames("0.4", "0.3.51")!! > 0)
        assertEquals(0, AppUpdateChecker.compareVersionNames("v0.4", "0.4"))
        assertTrue(AppUpdateChecker.compareVersionNames("1.0", "0.9")!! > 0)
        assertTrue(AppUpdateChecker.compareVersionNames("0.4.1", "0.4")!! > 0)
    }

    @Test
    fun toggleChecklistItemUpdatesProgressAndLabel() {
        val widget = WidgetDesign(
            title = "Focus",
            subtitle = "Tasks",
            kind = "list",
            items = listOf("One", "Two", "Three", "Four"),
            checkedItems = listOf(true, false, false, false)
        )
        val toggled = widget.toggleChecklistItem(1)
        assertEquals(2, toggled.completedCount())
        assertEquals(50, toggled.progressPercent)
        assertEquals("2 of 4 done", toggled.metricLabel)
        val untoggled = toggled.toggleChecklistItem(1)
        assertEquals(1, untoggled.completedCount())
        assertEquals(25, untoggled.progressPercent)
    }

    @Test
    fun adjustProgressRespectsBoundsAndStep() {
        val widget = WidgetDesign(
            title = "Hydration",
            subtitle = "Daily",
            kind = "progress",
            currentValue = 7,
            targetValue = 8,
            stepSize = 1,
            metricLabel = "7 of 8 glasses",
            progressPercent = 88
        )
        val up = widget.adjustProgress(1)
        assertEquals(8, up.currentValue)
        assertEquals(100, up.progressPercent)
        assertEquals("8/8", up.metricValue)
        val clamped = up.adjustProgress(1)
        assertEquals(8, clamped.currentValue)
        val down = clamped.adjustProgress(-1)
        assertEquals(7, down.currentValue)
        assertEquals("7/8", down.metricValue)
    }

    @Test
    fun bentoFieldsRoundTripThroughJson() {
        val original = WidgetDesign(
            title = "London",
            subtitle = "Live",
            kind = "metric",
            visualStyle = WidgetDesign.STYLE_GLASS,
            liveSource = WidgetDesign.LIVE_WEATHER,
            liveCity = "Tokyo",
            sparkline = listOf(14, 15, 18),
            currentValue = 5,
            targetValue = 8,
            stepSize = 1
        )
        val decoded = WidgetDesign.fromJson(original.toJson())
        assertEquals(WidgetDesign.STYLE_GLASS, decoded?.visualStyle)
        assertEquals(WidgetDesign.LIVE_WEATHER, decoded?.liveSource)
        assertEquals("Tokyo", decoded?.liveCity)
        assertEquals(listOf(14, 15, 18), decoded?.sparkline)
        assertEquals(5, decoded?.currentValue)
        assertEquals(8, decoded?.targetValue)
        assertEquals(false, decoded?.createdByAi)
    }

    @Test
    fun createdByAiRoundTripsThroughJson() {
        val aiWidget = WidgetDesign(
            title = "AI Focus",
            subtitle = "Created with Gemini",
            kind = "progress",
            createdByAi = true
        )
        val decodedAi = WidgetDesign.fromJson(aiWidget.toJson())
        assertEquals(true, decodedAi?.createdByAi)

        val starter = WidgetDesign.fromJson("""{"title":"Starter","kind":"text"}""")
        assertEquals(false, starter?.createdByAi)
    }

    @Test
    fun customPropsRoundTripAndApplyBindings() {
        val original = WidgetDesign(
            title = "Water",
            subtitle = "Stay hydrated",
            kind = "progress",
            currentValue = 3,
            targetValue = 8,
            stepSize = 1,
            customProps = listOf(
                CustomProperty("showEyebrow", "Show eyebrow", CustomProperty.TYPE_TOGGLE, "true", field = "showEyebrow"),
                CustomProperty("density", "Spacing", CustomProperty.TYPE_CHOICE, "cozy", listOf("cozy", "compact"), field = "density"),
                CustomProperty("dailyGoal", "Daily goal", CustomProperty.TYPE_NUMBER, "8", field = "targetValue"),
                CustomProperty("accent", "Accent", CustomProperty.TYPE_COLOR, "#7AD9B3", field = "accentColor")
            ),
            createdByAi = true
        )
        val decoded = WidgetDesign.fromJson(original.toJson())!!
        assertEquals(4, decoded.customProps.size)
        assertEquals(true, decoded.customPropBool("showEyebrow"))

        val updated = decoded
            .applyCustomProp("showEyebrow", "false")
            .applyCustomProp("density", "compact")
            .applyCustomProp("dailyGoal", "10")
            .applyCustomProp("accent", "#92C5FD")
        assertEquals(false, updated.customPropBool("showEyebrow"))
        assertEquals("compact", updated.customPropValue("density"))
        assertEquals(10, updated.targetValue)
        assertEquals(30, updated.progressPercent)
        assertEquals("#92C5FD", updated.accentColor)
        assertEquals(WidgetDesign.COLOR_CUSTOM, updated.colorMode)
    }
}
`,
  },
  {
    path: '.github/workflows/android.yml',
    category: 'Tests & CI',
    language: 'yaml',
    summary: 'Runs unit tests before building APKs and publishes SHA-256 digest in release body for safe in-app updates.',
    content: `name: Android build

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: write
  actions: read

jobs:
  build:
    name: Test, build, and publish Widget Studio
    runs-on: ubuntu-latest
    env:
      WIDGETS_KEYSTORE_PASSWORD: \${{ secrets.WIDGETS_KEYSTORE_PASSWORD }}
    steps:
      - uses: actions/checkout@v4
      - name: Compute unique build name
        id: meta
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
        shell: bash
        run: |
          set -euo pipefail
          SHORT_SHA="$(echo "\${GITHUB_SHA}" | cut -c1-7)"
          BUILD_STAMP="$(date -u +%Y%m%d-%H%M)"

          # Compute next sequential vMAJOR.MINOR build name (v0.4, v0.5, ..., v0.9, v1.0, ...).
          # Scans ALL three sources so it advances cleanly even when no GitHub Release exists:
          #   1. All GitHub Releases (releases?per_page=100)
          #   2. All Git Tags (remote + local)
          #   3. All GitHub Actions Artifacts (debug APKs uploaded in earlier runs)
          git fetch --tags --force --quiet 2>/dev/null || true
          LOCAL_TAGS="$(git tag -l 'v*' 2>/dev/null || true)"

          AUTH_HEADER=()
          if [ -n "\${GITHUB_TOKEN:-}" ]; then
            AUTH_HEADER=(-H "Authorization: Bearer \${GITHUB_TOKEN}")
          fi

          RELEASES_JSON="$(curl -fsSL "\${AUTH_HEADER[@]}" -H "Accept: application/vnd.github+json" \\
            "https://api.github.com/repos/\${GITHUB_REPOSITORY}/releases?per_page=100" 2>/dev/null || echo '[]')"
          ARTIFACTS_JSON="$(curl -fsSL "\${AUTH_HEADER[@]}" -H "Accept: application/vnd.github+json" \\
            "https://api.github.com/repos/\${GITHUB_REPOSITORY}/actions/artifacts?per_page=100" 2>/dev/null || echo '{}')"

          MAX_STEP="$(RELEASES_JSON="\${RELEASES_JSON}" ARTIFACTS_JSON="\${ARTIFACTS_JSON}" LOCAL_TAGS="\${LOCAL_TAGS}" python3 - <<'PY'
          import json, os, re

          best = 3  # First sequential version is step 4 => v0.4

          def record(raw):
              global best
              if not raw:
                  return
              s = str(raw).strip()
              s = re.sub(r"^Widget\\s+Studio\\s*", "", s, flags=re.I).strip()
              # Match standalone vX.Y or X.Y (strictly 2 numeric segments, ignores legacy 0.3.51)
              m = re.fullmatch(r"[vV]?(\\d+)\\.(\\d+)", s)
              if m:
                  step = int(m.group(1)) * 10 + int(m.group(2))
                  if step > best:
                      best = step

          # 1. Releases
          try:
              releases = json.loads(os.environ.get("RELEASES_JSON", "[]"))
              if isinstance(releases, list):
                  for rel in releases:
                      body = rel.get("body") or ""
                      bm = re.search(r"(?m)^VERSION_NAME=([^\\r\\n]+)", body)
                      if bm:
                          record(bm.group(1))
                      record(rel.get("tag_name") or "")
                      record(rel.get("name") or "")
          except Exception:
              pass

          # 2. Local + fetched Git tags
          for line in os.environ.get("LOCAL_TAGS", "").splitlines():
              record(line)

          # 3. GitHub Actions artifacts (e.g. widget-studio-debug-v0.4-b20-2895689)
          try:
              art_payload = json.loads(os.environ.get("ARTIFACTS_JSON", "{}"))
              for art in art_payload.get("artifacts") or []:
                  name = art.get("name") or ""
                  am = re.search(r"widget-studio-(?:debug-)?v(\\d+\\.\\d+)(?:-|$)", name)
                  if am:
                      record(am.group(1))
          except Exception:
              pass

          print(best)
          PY
          )"

          if ! [[ "\${MAX_STEP}" =~ ^[0-9]+$ ]]; then
            MAX_STEP=3
          fi
          NEXT_STEP=$(( MAX_STEP + 1 ))
          if [ "\${NEXT_STEP}" -lt 4 ]; then
            NEXT_STEP=4
          fi

          # Extra guard: never reuse an existing git tag.
          while git rev-parse "refs/tags/v$(( NEXT_STEP / 10 )).$(( NEXT_STEP % 10 ))" >/dev/null 2>&1; do
            NEXT_STEP=$(( NEXT_STEP + 1 ))
          done

          VERSION_NAME="$(( NEXT_STEP / 10 )).$(( NEXT_STEP % 10 ))"
          APK_BASE="widget-studio-v\${VERSION_NAME}"
          ARTIFACT_NAME="widget-studio-debug-v\${VERSION_NAME}-b\${{ github.run_number }}-\${SHORT_SHA}"
          TAG_NAME="v\${VERSION_NAME}"

          echo "WIDGET_VERSION_NAME=\${VERSION_NAME}" >> "$GITHUB_ENV"
          echo "short_sha=\${SHORT_SHA}" >> "$GITHUB_OUTPUT"
          echo "version_name=\${VERSION_NAME}" >> "$GITHUB_OUTPUT"
          echo "apk_base=\${APK_BASE}" >> "$GITHUB_OUTPUT"
          echo "artifact_name=\${ARTIFACT_NAME}" >> "$GITHUB_OUTPUT"
          echo "tag_name=\${TAG_NAME}" >> "$GITHUB_OUTPUT"
          echo "Build ID: \${TAG_NAME} (versionCode=\${{ github.run_number }}, sha=\${SHORT_SHA}, utc=\${BUILD_STAMP})"
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"
      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.10.2"
      - name: Ensure bundled font resources
        shell: bash
        run: |
          set -euo pipefail
          FONT_DIR="app/src/main/res/font"
          mkdir -p "$FONT_DIR"
          download_if_missing() {
            if [ ! -s "$FONT_DIR/$1" ]; then
              curl -fsSL "$2" -o "$FONT_DIR/$1"
            fi
          }
          download_if_missing "plus_jakarta_sans_regular.ttf" "https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_qU7NSg.ttf"
          download_if_missing "plus_jakarta_sans_medium.ttf"  "https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_m07NSg.ttf"
          download_if_missing "plus_jakarta_sans_semibold.ttf" "https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_d0nNSg.ttf"
          download_if_missing "plus_jakarta_sans_bold.ttf"    "https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_TknNSg.ttf"
          download_if_missing "outfit_medium.ttf"             "https://fonts.gstatic.com/s/outfit/v15/QGYyz_MVcBeNP4NjuGObqx1XmO1I4QK1C4E.ttf"
          download_if_missing "outfit_semibold.ttf"           "https://fonts.gstatic.com/s/outfit/v15/QGYyz_MVcBeNP4NjuGObqx1XmO1I4e6yC4E.ttf"
          download_if_missing "outfit_bold.ttf"               "https://fonts.gstatic.com/s/outfit/v15/QGYyz_MVcBeNP4NjuGObqx1XmO1I4deyC4E.ttf"
      - name: Run unit tests
        shell: bash
        run: |
          set -o pipefail
          if ! gradle testDebugUnitTest --no-daemon 2>&1 | tee gradle-test.log; then
            grep -E '^(e: |Execution failed|Caused by:|FAILURE:|AAPT:|ERROR:)|FAILED$|^\\* What went wrong:' -A 2 gradle-test.log | grep -v '^--$' | grep -v '^> Task' | head -n 9 | while IFS= read -r line; do
              echo "::error::\${line}"
            done
            exit 1
          fi
      - name: Check signing secret status
        if: env.WIDGETS_KEYSTORE_PASSWORD == ''
        shell: bash
        run: |
          echo "::warning::WIDGETS_KEYSTORE_PASSWORD secret is empty. Signed release APK will be skipped; only the debug artifact will be built."
      - name: Restore persistent signing key
        if: env.WIDGETS_KEYSTORE_PASSWORD != ''
        shell: bash
        run: |
          set -euo pipefail
          if [ ! -s signing/widget-studio-signing.p12.enc.b64 ]; then
            echo "::error::Missing signing/widget-studio-signing.p12.enc.b64 — copy this file into liveshine/Widget so updates use the same key."
            exit 1
          fi
          base64 --decode signing/widget-studio-signing.p12.enc.b64 > "$RUNNER_TEMP/widget-studio-signing.p12.enc"
          openssl enc -d -aes-256-cbc -pbkdf2 -iter 250000 \\
            -in "$RUNNER_TEMP/widget-studio-signing.p12.enc" \\
            -out "$GITHUB_WORKSPACE/app-signing.p12" \\
            -pass env:WIDGETS_KEYSTORE_PASSWORD
          test -s "$GITHUB_WORKSPACE/app-signing.p12"
          FINGERPRINT="$(keytool -list -v -keystore "$GITHUB_WORKSPACE/app-signing.p12" -storetype PKCS12 -alias widgetstudio -storepass "$WIDGETS_KEYSTORE_PASSWORD" | grep -m1 'SHA256:' | sed 's/.*SHA256:[[:space:]]*//' | tr -d ':' | tr 'A-F' 'a-f' || true)"
          EXPECTED="78585d643e2751c6c332b93401a9c0d3987426c02bf1dca79560950a8576fa05"
          if [ -n "$FINGERPRINT" ] && [ "$FINGERPRINT" != "$EXPECTED" ]; then
            echo "::error::Signing key mismatch! Expected \${EXPECTED} but got \${FINGERPRINT}. Aborting so updates never conflict."
            exit 1
          fi
          echo "Signing key verified: \${FINGERPRINT:-OK}"
      - name: Assemble debug APK
        run: gradle assembleDebug
      - name: Name debug APK uniquely
        if: env.WIDGETS_KEYSTORE_PASSWORD == ''
        shell: bash
        run: |
          cp app/build/outputs/apk/debug/app-debug.apk "app/build/outputs/apk/debug/\${{ steps.meta.outputs.apk_base }}-UNSIGNED-DEBUG.apk"
      - name: Upload debug artifact (only when signing secret is missing)
        if: env.WIDGETS_KEYSTORE_PASSWORD == ''
        uses: actions/upload-artifact@v4
        with:
          name: \${{ steps.meta.outputs.artifact_name }}-UNSIGNED-DEBUG
          path: app/build/outputs/apk/debug/\${{ steps.meta.outputs.apk_base }}-UNSIGNED-DEBUG.apk
          retention-days: 7
      - name: Record build version tag
        if: github.event_name != 'pull_request' && env.WIDGETS_KEYSTORE_PASSWORD == ''
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
        shell: bash
        run: |
          set -euo pipefail
          TAG="\${{ steps.meta.outputs.tag_name }}"
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          if ! git rev-parse "refs/tags/\${TAG}" >/dev/null 2>&1; then
            git tag -a "\${TAG}" -m "Widget Studio \${TAG} (Build \${{ github.run_number }})"
            git push origin "refs/tags/\${TAG}"
          fi
      - name: Assemble signed release APK
        if: env.WIDGETS_KEYSTORE_PASSWORD != ''
        run: gradle assembleRelease
      - name: Compute APK SHA-256
        if: env.WIDGETS_KEYSTORE_PASSWORD != ''
        id: sha
        run: |
          cp app/build/outputs/apk/release/app-release.apk "app/build/outputs/apk/release/\${{ steps.meta.outputs.apk_base }}.apk"
          cp app/build/outputs/apk/release/app-release.apk app/build/outputs/apk/release/widget-studio.apk
          echo "hash=$(sha256sum app/build/outputs/apk/release/widget-studio.apk | awk '{print $1}')" >> "$GITHUB_OUTPUT"
      - name: Upload signed release APK artifact
        if: env.WIDGETS_KEYSTORE_PASSWORD != ''
        uses: actions/upload-artifact@v4
        with:
          name: widget-studio-signed-\${{ steps.meta.outputs.tag_name }}-b\${{ github.run_number }}-\${{ steps.meta.outputs.short_sha }}
          path: app/build/outputs/apk/release/\${{ steps.meta.outputs.apk_base }}.apk
          retention-days: 14
      - name: Publish latest release
        if: github.event_name != 'pull_request' && env.WIDGETS_KEYSTORE_PASSWORD != ''
        uses: softprops/action-gh-release@v3
        with:
          tag_name: \${{ steps.meta.outputs.tag_name }}
          name: Widget Studio \${{ steps.meta.outputs.tag_name }}
          body: |
            VERSION_CODE=\${{ github.run_number }}
            VERSION_NAME=\${{ steps.meta.outputs.version_name }}
            SHA256=\${{ steps.sha.outputs.hash }}
            SIGNING_CERT_SHA256=78585d643e2751c6c332b93401a9c0d3987426c02bf1dca79560950a8576fa05
            Material 3 + Dynamic Color release \${{ steps.meta.outputs.tag_name }} (Build \${{ github.run_number }}, \${{ steps.meta.outputs.short_sha }}).
          files: |
            app/build/outputs/apk/release/widget-studio.apk
            app/build/outputs/apk/release/\${{ steps.meta.outputs.apk_base }}.apk
          make_latest: true
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
`,
  },
];
