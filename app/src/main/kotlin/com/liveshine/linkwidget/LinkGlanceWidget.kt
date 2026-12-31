package com.liveshine.linkwidget

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.widget.RemoteViews
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.GlanceTheme
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalSize
import androidx.glance.action.clickable
import androidx.glance.appwidget.AndroidRemoteViews
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.LinearProgressIndicator
import androidx.glance.appwidget.SizeMode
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
    val background: ColorProvider,
    val surfaceVariant: ColorProvider,
    val onSurface: ColorProvider,
    val onSurfaceMuted: ColorProvider,
    val accent: ColorProvider,
    val onAccent: ColorProvider
)

@Composable
private fun resolvePalette(design: WidgetDesign): ResolvedPalette {
    val dynamic = design.colorMode == WidgetDesign.COLOR_DYNAMIC
    return if (dynamic) {
        ResolvedPalette(
            background = GlanceTheme.colors.widgetBackground,
            surfaceVariant = GlanceTheme.colors.secondaryContainer,
            onSurface = GlanceTheme.colors.onSurface,
            onSurfaceMuted = GlanceTheme.colors.onSurfaceVariant,
            accent = GlanceTheme.colors.primary,
            onAccent = GlanceTheme.colors.onPrimary
        )
    } else {
        val bg = composeColor(design.background())
        val fg = composeColor(design.foreground())
        val ac = composeColor(design.accent())
        val onAc = composeColor(design.onAccent())
        ResolvedPalette(
            background = ColorProvider(bg),
            surfaceVariant = ColorProvider(fg.copy(alpha = 0.12f)),
            onSurface = ColorProvider(fg),
            onSurfaceMuted = ColorProvider(fg.copy(alpha = 0.72f)),
            accent = ColorProvider(ac),
            onAccent = ColorProvider(onAc)
        )
    }
}

@Composable
private fun GlanceModifier.widgetCornerRadius(): GlanceModifier =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        this.cornerRadius(android.R.dimen.system_app_widget_background_radius)
    } else {
        this.cornerRadius(24.dp)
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
            "Tap to design your first Material 3 widget",
            style = TextStyle(color = GlanceTheme.colors.onSurface, fontSize = 14.sp, fontWeight = FontWeight.Bold)
        )
    }
}

@Composable
private fun MaterialWidgetCard(context: Context, design: WidgetDesign, bitmap: Bitmap?) {
    val size = LocalSize.current
    val compact = size.height < 100.dp
    val wide = size.width >= 230.dp
    val tall = size.height >= 190.dp
    val palette = resolvePalette(design)

    val openIntent = if (design.url.isBlank()) {
        Intent(context, MainActivity::class.java)
    } else {
        Intent(Intent.ACTION_VIEW, Uri.parse(design.url))
    }

    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .appWidgetBackground()
            .widgetCornerRadius()
            .background(palette.background)
            .clickable(actionStartActivity(openIntent))
            .padding(if (compact) 12.dp else 16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (design.eyebrow.isNotBlank() && !compact) {
            Text(
                design.eyebrow,
                style = TextStyle(color = palette.accent, fontSize = 11.sp, fontWeight = FontWeight.Medium),
                maxLines = 1
            )
            Spacer(GlanceModifier.height(3.dp))
        }

        when (design.kind) {
            "progress" -> ProgressTemplate(design, palette, compact)
            "metric" -> MetricTemplate(design, palette, compact)
            "clock" -> ClockTemplate(context, design, palette, compact)
            "calendar" -> CalendarTemplate(design, palette, compact, tall)
            "list" -> ListTemplate(design, palette, compact, tall)
            "actions" -> ActionsTemplate(design, palette, openIntent, wide)
            "media" -> MediaTemplate(design, bitmap, palette, compact)
            "image" -> ImageTemplate(design, bitmap, palette, compact, tall)
            else -> TextTemplate(design, palette, compact)
        }

        if (design.kind !in setOf("actions", "clock") && design.actions.isEmpty() && !compact) {
            Spacer(GlanceModifier.height(10.dp))
            ActionButton(design.buttonLabel, openIntent, palette)
        } else if (design.kind != "actions" && design.actions.isNotEmpty() && !compact) {
            Spacer(GlanceModifier.height(8.dp))
            Row {
                design.actions.take(if (wide) 3 else 2).forEachIndexed { idx, action ->
                    if (idx > 0) Spacer(GlanceModifier.width(6.dp))
                    ActionButton(action.label, Intent(Intent.ACTION_VIEW, Uri.parse(action.url)), palette)
                }
            }
        }
    }
}

@Composable
private fun TextTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean) {
    Text(d.title, style = TextStyle(color = p.onSurface, fontSize = if (compact) 15.sp else 20.sp, fontWeight = FontWeight.Bold), maxLines = 2)
    if (d.subtitle.isNotBlank()) {
        Spacer(GlanceModifier.height(3.dp))
        Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = if (compact) 11.sp else 12.sp), maxLines = if (compact) 1 else 2)
    }
}

@Composable
private fun MetricTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean) {
    Text(d.metricLabel.ifBlank { d.title }, style = TextStyle(color = p.onSurfaceMuted, fontSize = 12.sp), maxLines = 1)
    Text(d.metricValue.ifBlank { "—" }, style = TextStyle(color = p.accent, fontSize = if (compact) 28.sp else 38.sp, fontWeight = FontWeight.Bold), maxLines = 1)
    if (d.subtitle.isNotBlank() && !compact) {
        Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 2)
    }
}

@Composable
private fun ProgressTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean) {
    Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Column(modifier = GlanceModifier.defaultWeight()) {
            Text(d.title, style = TextStyle(color = p.onSurface, fontSize = if (compact) 14.sp else 16.sp, fontWeight = FontWeight.Bold), maxLines = 1)
            if (d.subtitle.isNotBlank() && !compact) {
                Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 1)
            }
        }
        Text("${d.progressPercent}%", style = TextStyle(color = p.accent, fontSize = if (compact) 20.sp else 26.sp, fontWeight = FontWeight.Bold))
    }
    Spacer(GlanceModifier.height(if (compact) 6.dp else 10.dp))
    LinearProgressIndicator(
        progress = d.progressPercent / 100f,
        modifier = GlanceModifier.fillMaxWidth().height(8.dp).cornerRadius(99.dp),
        color = p.accent,
        backgroundColor = p.surfaceVariant
    )
}

@Composable
private fun ClockTemplate(context: Context, d: WidgetDesign, p: ResolvedPalette, compact: Boolean) {
    val views = RemoteViews(context.packageName, R.layout.widget_clock_live)
    val today = LocalDate.now()
    AndroidRemoteViews(remoteViews = views)
    Text(
        today.format(DateTimeFormatter.ofPattern("EEEE, d MMMM")),
        style = TextStyle(color = p.onSurface, fontSize = if (compact) 11.sp else 13.sp, fontWeight = FontWeight.Medium),
        maxLines = 1
    )
    if (d.subtitle.isNotBlank() && !compact) {
        Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 1)
    }
}

@Composable
private fun CalendarTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean, tall: Boolean) {
    val today = LocalDate.now()
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(today.dayOfMonth.toString(), style = TextStyle(color = p.accent, fontSize = if (compact) 28.sp else 36.sp, fontWeight = FontWeight.Bold))
        Spacer(GlanceModifier.width(10.dp))
        Column {
            Text(today.format(DateTimeFormatter.ofPattern("EEEE")), style = TextStyle(color = p.onSurface, fontSize = 14.sp, fontWeight = FontWeight.Bold))
            Text(today.format(DateTimeFormatter.ofPattern("MMMM yyyy")), style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp))
        }
    }
    val maxItems = when {
        compact -> 1
        tall -> 4
        else -> 2
    }
    d.items.take(maxItems).forEach { item ->
        Spacer(GlanceModifier.height(4.dp))
        Text("·  $item", style = TextStyle(color = p.onSurface, fontSize = 11.sp), maxLines = 1)
    }
}

@Composable
private fun ListTemplate(d: WidgetDesign, p: ResolvedPalette, compact: Boolean, tall: Boolean) {
    Text(d.title, style = TextStyle(color = p.onSurface, fontSize = 16.sp, fontWeight = FontWeight.Bold), maxLines = 1)
    val maxItems = when {
        compact -> 2
        tall -> 5
        else -> 3
    }
    d.items.take(maxItems).forEach { item ->
        Spacer(GlanceModifier.height(4.dp))
        Text("•  $item", style = TextStyle(color = p.onSurface, fontSize = 12.sp), maxLines = 1)
    }
}

@Composable
private fun ActionsTemplate(d: WidgetDesign, p: ResolvedPalette, fallbackIntent: Intent, wide: Boolean) {
    Text(d.title, style = TextStyle(color = p.onSurface, fontSize = 15.sp, fontWeight = FontWeight.Bold), maxLines = 1)
    Spacer(GlanceModifier.height(8.dp))
    val list = d.actions.ifEmpty { listOf(WidgetAction(d.buttonLabel, d.url)) }
    Row(modifier = GlanceModifier.fillMaxWidth()) {
        list.take(if (wide) 3 else 2).forEachIndexed { idx, action ->
            if (idx > 0) Spacer(GlanceModifier.width(6.dp))
            val intent = if (action.url.isNotBlank()) Intent(Intent.ACTION_VIEW, Uri.parse(action.url)) else fallbackIntent
            ActionButton(action.label, intent, p)
        }
    }
}

@Composable
private fun MediaTemplate(d: WidgetDesign, bitmap: Bitmap?, p: ResolvedPalette, compact: Boolean) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        if (bitmap != null) {
            val dim = if (compact) 44.dp else 64.dp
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
            modifier = GlanceModifier.fillMaxWidth().height(if (tall) 110.dp else 72.dp).cornerRadius(16.dp)
        )
        Spacer(GlanceModifier.height(8.dp))
    }
    Text(d.title, style = TextStyle(color = p.onSurface, fontSize = 16.sp, fontWeight = FontWeight.Bold), maxLines = 1)
    if (d.subtitle.isNotBlank()) {
        Text(d.subtitle, style = TextStyle(color = p.onSurfaceMuted, fontSize = 11.sp), maxLines = 1)
    }
}

@Composable
private fun ActionButton(label: String, intent: Intent, p: ResolvedPalette) {
    Box(
        modifier = GlanceModifier
            .cornerRadius(99.dp)
            .background(p.accent)
            .clickable(actionStartActivity(intent))
            .padding(horizontal = 14.dp, vertical = 7.dp)
    ) {
        Text(
            label,
            style = TextStyle(color = p.onAccent, fontSize = 12.sp, fontWeight = FontWeight.Medium),
            maxLines = 1
        )
    }
}

private fun composeColor(argb: Int): Color = Color(
    red = android.graphics.Color.red(argb) / 255f,
    green = android.graphics.Color.green(argb) / 255f,
    blue = android.graphics.Color.blue(argb) / 255f,
    alpha = 1f
)
