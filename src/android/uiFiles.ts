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
        Text("\${d.progressPercent}%", style = TextStyle(color = p.accent, fontSize = if (compact) 20.sp else 26.sp, fontWeight = FontWeight.Bold))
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
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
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

        val designs = WidgetPreferences.getRecent(this)

        setContent {
            WidgetStudioTheme {
                val scope = rememberCoroutineScope()
                Scaffold(
                    topBar = {
                        TopAppBar(
                            title = { Text("Choose a widget") },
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
                                "Open Widget Studio to create your first Material 3 widget.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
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
                                ElevatedCard(
                                    colors = CardDefaults.elevatedCardColors(
                                        containerColor = MaterialTheme.colorScheme.surfaceContainer
                                    ),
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
                                    Column(modifier = Modifier.padding(16.dp)) {
                                        Text(
                                            design.kind.replaceFirstChar { it.uppercase() } + " · " + design.colorMode,
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                        Text(design.title, style = MaterialTheme.typography.titleMedium)
                                        if (design.subtitle.isNotBlank()) {
                                            Row(modifier = Modifier.padding(top = 4.dp)) {
                                                Text(
                                                    design.subtitle,
                                                    style = MaterialTheme.typography.bodyMedium,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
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
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.ErrorOutline
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Link
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material.icons.rounded.Widgets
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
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

    // In-app GitHub Release updater state
    var latestBuildInfo by remember { mutableStateOf<LatestBuildInfo?>(null) }
    var isCheckingBuild by remember { mutableStateOf(false) }
    var availableUpdate by remember { mutableStateOf<AppUpdate?>(null) }
    var isUpdating by remember { mutableStateOf(false) }
    var updateProgress by remember { mutableStateOf<UpdateDownloadProgress?>(null) }
    var pendingDownloadId by remember { mutableStateOf<Long?>(null) }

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
                is UpdateResult.Failed -> {
                    snackbar.showSnackbar(result.message)
                }
            }
        }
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
                isGenerating = isGenerating,
                latest = latest,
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
                                    outcome.design.copy(cachedImagePath = cachedPath) to outcome.usedModel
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
                                snackbar.showSnackbar("Created \${result.title}")
                            } catch (e: Exception) {
                                snackbar.showSnackbar(e.message ?: "Generation failed.")
                            } finally {
                                isGenerating = false
                            }
                        }
                    }
                },
                onApplyCustomDesign = { edited ->
                    WidgetPreferences.saveLatest(context, edited)
                    latest = edited
                    recent = WidgetPreferences.getRecent(context)
                    scope.launch {
                        LinkGlanceWidget().updateAll(context)
                        snackbar.showSnackbar("Saved changes to \${edited.title}")
                    }
                },
                onPin = {
                    val mgr = AppWidgetManager.getInstance(context)
                    if (Build.VERSION.SDK_INT >= 26 && mgr.isRequestPinAppWidgetSupported) {
                        mgr.requestPinAppWidget(ComponentName(context, GlanceWidgetReceiver::class.java), null, null)
                    } else {
                        scope.launch { snackbar.showSnackbar("Long-press home screen → Widgets → Widget Studio") }
                    }
                }
            )

            1 -> LibraryScreen(
                padding = innerPadding,
                designs = recent,
                onSelect = { design ->
                    latest = design
                    WidgetPreferences.saveLatest(context, design)
                    scope.launch {
                        LinkGlanceWidget().updateAll(context)
                        snackbar.showSnackbar("Active widget switched to \${design.title}")
                    }
                    tab = 0
                },
                onDelete = { design ->
                    WidgetPreferences.deleteRecent(context, design.id)
                    recent = WidgetPreferences.getRecent(context)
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
    isGenerating: Boolean,
    latest: WidgetDesign?,
    onGenerate: () -> Unit,
    onApplyCustomDesign: (WidgetDesign) -> Unit,
    onPin: () -> Unit
) {
    val scheme = MaterialTheme.colorScheme
    var showCustomizer by remember { mutableStateOf(false) }
    var draftEdit by remember { mutableStateOf<WidgetDesign?>(null) }
    var promptGoal by remember { mutableStateOf<String?>(null) }
    var promptTone by remember { mutableStateOf("Calm") }

    val templates = listOf("auto", "progress", "metric", "clock", "calendar", "list", "actions", "media", "image", "text")
    val sizes = listOf("2x1", "2x2", "4x2", "4x3")
    val colorModes = listOf(
        Triple(WidgetDesign.COLOR_DYNAMIC, "Dynamic", Icons.Rounded.Palette),
        Triple(WidgetDesign.COLOR_AI, "AI palette", Icons.Rounded.AutoAwesome)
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
                        Text(
                            "If Android shows \\"package conflicts\\", uninstall once and install the latest signed release APK.",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant
                        )
                    }
                }
            }
        }

        // Live Widget Preview Card — always shown so fresh installs look rich immediately
        item {
            val currentDraft = draftEdit
            val activePreview = if (showCustomizer && currentDraft != null) currentDraft else latest
            val previewKind = if (activePreview != null && (showCustomizer || template == "auto")) {
                activePreview.kind
            } else if (template == "auto") {
                "progress"
            } else {
                template
            }
            val effectiveColorMode = if (showCustomizer && currentDraft != null) {
                currentDraft.colorMode
            } else {
                colorMode
            }
            val previewBadge = if (showCustomizer && currentDraft != null) {
                "Editing · \${currentDraft.kind} · \${currentDraft.sizePreset}"
            } else if (latest != null) {
                "Latest · \${latest.kind} · $sizePreset"
            } else {
                "Preview · $previewKind · $sizePreset"
            }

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
                        Text(
                            previewBadge,
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.primary,
                            fontWeight = FontWeight.SemiBold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f)
                        )
                        Spacer(Modifier.width(8.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Surface(
                                onClick = {
                                    if (!showCustomizer) {
                                        val seedKind = if (latest != null) latest.kind else if (template == "auto") "progress" else template
                                        draftEdit = latest ?: WidgetDesign(
                                            url = url.trim(),
                                            title = prompt.trim().take(36).ifBlank {
                                                when (seedKind) {
                                                    "metric" -> "Daily focus"
                                                    "clock" -> "Morning glance"
                                                    "calendar" -> "Up next today"
                                                    "list" -> "Quick checklist"
                                                    "actions" -> "Quick shortcuts"
                                                    else -> "Study sprint"
                                                }
                                            },
                                            subtitle = if (seedKind == "progress") "Tap Customize to adjust anytime" else "Clean Material 3 widget",
                                            buttonLabel = "Open",
                                            colorMode = colorMode,
                                            sizePreset = sizePreset,
                                            kind = seedKind,
                                            eyebrow = seedKind.replaceFirstChar { it.uppercase() },
                                            metricValue = "4.2h",
                                            metricLabel = "Focus today",
                                            progressPercent = 68,
                                            items = if (seedKind == "list") listOf("Review notes", "Finish chapter 4", "Prep slides") else emptyList()
                                        )
                                        showCustomizer = true
                                    } else {
                                        showCustomizer = false
                                    }
                                },
                                shape = RoundedCornerShape(999.dp),
                                color = if (showCustomizer) scheme.primary else scheme.surfaceContainerHigh,
                                contentColor = if (showCustomizer) scheme.onPrimary else scheme.onSurface
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Icon(Icons.Rounded.Tune, contentDescription = null, modifier = Modifier.size(13.dp))
                                    Text(
                                        if (showCustomizer) "Done" else "Customize",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                            }
                            Surface(
                                onClick = onPin,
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
                        }
                    }

                    MiniWidgetCanvas(
                        latest = activePreview,
                        draftPrompt = prompt,
                        draftUrl = url,
                        previewKind = previewKind,
                        colorMode = effectiveColorMode
                    )
                }
            }
        }

        // Zero-AI On-Device Widget Customizer Card with spring expand/collapse
        item(key = "customizer_panel") {
            val activeDraft = draftEdit
            AnimatedVisibility(
                visible = showCustomizer && activeDraft != null,
                enter = expandVertically(
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioLowBouncy,
                        stiffness = Spring.StiffnessMediumLow
                    )
                ) + fadeIn(animationSpec = tween(220)),
                exit = shrinkVertically(
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioNoBouncy,
                        stiffness = Spring.StiffnessMedium
                    )
                ) + fadeOut(animationSpec = tween(160))
            ) {
                if (activeDraft != null) {
                    CustomizeWidgetCard(
                        design = activeDraft,
                        onChange = { draftEdit = it },
                        onApply = {
                            val updated = draftEdit ?: activeDraft
                            onApplyCustomDesign(updated)
                            onColorModeChange(updated.colorMode)
                            onSizeChange(updated.sizePreset)
                            showCustomizer = false
                        },
                        onCancel = { showCustomizer = false }
                    )
                }
            }
        }

        // Tonal Composer Card (Link + Fetch + Prompt)
        item {
            StudioCard {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            "Link (optional)",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant,
                            fontWeight = FontWeight.Medium
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            TextField(
                                value = url,
                                onValueChange = onUrlChange,
                                placeholder = { Text("https://example.com", fontSize = 13.sp) },
                                leadingIcon = {
                                    Icon(
                                        Icons.Rounded.Link,
                                        contentDescription = null,
                                        modifier = Modifier.size(18.dp)
                                    )
                                },
                                singleLine = true,
                                shape = RoundedCornerShape(16.dp),
                                colors = fieldColors,
                                modifier = Modifier.weight(1f)
                            )
                            FilledTonalButton(
                                onClick = onFetchLink,
                                enabled = !isFetchingLink,
                                shape = RoundedCornerShape(16.dp),
                                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 0.dp),
                                modifier = Modifier.height(52.dp)
                            ) {
                                if (isFetchingLink) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(16.dp),
                                        strokeWidth = 2.dp
                                    )
                                } else {
                                    Text("Fetch", fontWeight = FontWeight.SemiBold)
                                }
                            }
                        }
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            "Quick prompt builder",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant,
                            fontWeight = FontWeight.Medium
                        )
                        val goals = listOf(
                            Triple("Track goal", "progress", "Create a customizable progress tracker widget with an editable title, short subtitle, button label, and adjustable progress slider at 65%"),
                            Triple("Daily glance", "metric", "Create a customizable hero metric widget with an editable number, unit label, status line, and quick action button"),
                            Triple("Checklist", "list", "Create a customizable checklist widget with 3 short editable task items, a concise title, and calm Material 3 spacing"),
                            Triple("Quick links", "actions", "Create a customizable shortcut widget with editable button labels and clean high-contrast pills"),
                            Triple("Highlight", "text", "Create a customizable focus card with an editable eyebrow tag, crisp headline, supporting line, and action verb")
                        )
                        val tones = listOf("Calm", "Minimal", "Bold")
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(goals) { (label, kindHint, basePrompt) ->
                                val selected = promptGoal == label
                                Surface(
                                    onClick = {
                                        promptGoal = label
                                        onTemplateSelect(kindHint)
                                        onPromptChange("$basePrompt. Style: $promptTone Material 3 palette.")
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    color = if (selected) scheme.primaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (selected) scheme.onPrimaryContainer else scheme.onSurfaceVariant
                                ) {
                                    Text(
                                        label,
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                    )
                                }
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            tones.forEach { tone ->
                                val active = promptTone == tone
                                Surface(
                                    onClick = {
                                        promptTone = tone
                                        val g = goals.firstOrNull { it.first == promptGoal }
                                        if (g != null) {
                                            onPromptChange("\${g.third}. Style: $tone Material 3 palette.")
                                        }
                                    },
                                    shape = RoundedCornerShape(999.dp),
                                    color = if (active) scheme.secondaryContainer else Color.Transparent,
                                    contentColor = if (active) scheme.onSecondaryContainer else scheme.onSurfaceVariant,
                                    border = if (active) null else BorderStroke(1.dp, scheme.outlineVariant.copy(alpha = 0.6f))
                                ) {
                                    Text(
                                        tone,
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Medium,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                    )
                                }
                            }
                        }
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            "Describe your widget",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant,
                            fontWeight = FontWeight.Medium
                        )
                        TextField(
                            value = prompt,
                            onValueChange = onPromptChange,
                            placeholder = {
                                Text(
                                    "Pick a quick builder above or describe a customizable widget…",
                                    fontSize = 13.sp
                                )
                            },
                            minLines = 3,
                            maxLines = 5,
                            shape = RoundedCornerShape(16.dp),
                            colors = fieldColors,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
        }

        // Tonal Style & Layout Options Card
        item {
            StudioCard {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            "Template",
                            style = MaterialTheme.typography.labelLarge,
                            color = scheme.onSurface,
                            fontWeight = FontWeight.SemiBold
                        )
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(templates) { kind ->
                                val selected = template == kind
                                Surface(
                                    onClick = { onTemplateSelect(kind) },
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (selected) scheme.secondaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (selected) scheme.onSecondaryContainer else scheme.onSurfaceVariant
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                                    ) {
                                        if (selected) {
                                            Icon(
                                                Icons.Rounded.Check,
                                                contentDescription = null,
                                                modifier = Modifier.size(14.dp)
                                            )
                                        }
                                        Text(
                                            kind.replaceFirstChar { it.uppercase() },
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                    }
                                }
                            }
                        }
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            "Size",
                            style = MaterialTheme.typography.labelLarge,
                            color = scheme.onSurface,
                            fontWeight = FontWeight.SemiBold
                        )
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
                                    Box(
                                        modifier = Modifier.padding(vertical = 8.dp),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            s,
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                    }
                                }
                            }
                        }
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            "Color source",
                            style = MaterialTheme.typography.labelLarge,
                            color = scheme.onSurface,
                            fontWeight = FontWeight.SemiBold
                        )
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
                                        Text(
                                            label,
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Primary Action Row
        item {
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp)
            ) {
                FilledTonalButton(
                    onClick = onPickImage,
                    shape = RoundedCornerShape(26.dp),
                    colors = ButtonDefaults.filledTonalButtonColors(
                        containerColor = scheme.surfaceContainerHigh,
                        contentColor = scheme.onSurface
                    ),
                    modifier = Modifier
                        .weight(1f)
                        .height(52.dp)
                ) {
                    Icon(Icons.Rounded.Image, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        if (imageUri.isBlank()) "Image" else "Image set",
                        fontWeight = FontWeight.SemiBold
                    )
                }
                Button(
                    onClick = onGenerate,
                    enabled = !isGenerating,
                    shape = RoundedCornerShape(26.dp),
                    modifier = Modifier
                        .weight(1.45f)
                        .height(52.dp)
                ) {
                    if (isGenerating) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(18.dp),
                            strokeWidth = 2.dp,
                            color = scheme.onPrimary
                        )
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
}

@Composable
private fun MiniWidgetCanvas(
    latest: WidgetDesign?,
    draftPrompt: String,
    draftUrl: String,
    previewKind: String,
    colorMode: String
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
    val mutedColor = fgColor.copy(alpha = 0.72f)
    val accentColor by animateColorAsState(targetValue = targetAccent, animationSpec = colorSpring, label = "widgetAccent")
    val onAccentColor by animateColorAsState(targetValue = targetOnAccent, animationSpec = colorSpring, label = "widgetOnAccent")

    val titleText = latest?.title?.ifBlank { null }
        ?: draftPrompt.trim().take(36).ifBlank {
            when (previewKind) {
                "metric" -> "Daily focus"
                "clock" -> "Morning glance"
                "calendar" -> "Up next today"
                "list" -> "Quick checklist"
                "actions" -> "Quick shortcuts"
                "media" -> "Now playing"
                "image" -> "Saved highlight"
                "text" -> "Reading list"
                else -> "Study sprint"
            }
        }
    val subtitleText = latest?.subtitle?.ifBlank { null }
        ?: draftUrl.trim().take(40).ifBlank {
            when (previewKind) {
                "metric" -> "38 min ahead of yesterday"
                "clock" -> "Synced with your wallpaper"
                "calendar" -> "Design review at 2:30 PM"
                "actions" -> "Tap to jump straight in"
                "media" -> "Ambient Focus Mix"
                else -> "Describe a widget below to customize"
            }
        }
    val eyebrowText = latest?.eyebrow?.ifBlank { null } ?: previewKind.replaceFirstChar { it.uppercase() }
    val progressPct = latest?.progressPercent ?: 68
    val animatedProgress by animateFloatAsState(
        targetValue = (progressPct / 100f).coerceIn(0f, 1f),
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioLowBouncy,
            stiffness = Spring.StiffnessMediumLow
        ),
        label = "widgetProgress"
    )
    val metricValueText = latest?.metricValue?.ifBlank { null } ?: "4.2h"
    val metricLabelText = latest?.metricLabel?.ifBlank { null } ?: "Focus today"
    val buttonLabelText = latest?.buttonLabel?.ifBlank { null } ?: "Open"
    val targetCornerDp = when (latest?.cornerStyle) {
        "rounded" -> 28.dp
        "compact" -> 14.dp
        else -> 22.dp
    }
    val cornerDp by animateDpAsState(
        targetValue = targetCornerDp,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioLowBouncy,
            stiffness = Spring.StiffnessMediumLow
        ),
        label = "widgetCorner"
    )

    Surface(
        shape = RoundedCornerShape(cornerDp),
        color = bgColor,
        contentColor = fgColor,
        border = BorderStroke(1.dp, fgColor.copy(alpha = 0.08f)),
        modifier = Modifier
            .fillMaxWidth()
            .animateContentSize(
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioLowBouncy,
                    stiffness = Spring.StiffnessMediumLow
                )
            )
    ) {
        AnimatedContent(
            targetState = Triple(latest?.id ?: "draft", previewKind, latest?.sizePreset ?: "4x2"),
            label = "widgetSwitch",
            transitionSpec = {
                val enter = fadeIn(animationSpec = tween(220)) + scaleIn(
                    initialScale = 0.94f,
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
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(eyebrowText, style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                            Text(titleText, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                        Text(
                            "$progressPct%",
                            style = MaterialTheme.typography.headlineSmall,
                            color = accentColor,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    LinearProgressIndicator(
                        progress = { animatedProgress },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(999.dp)),
                        color = accentColor,
                        trackColor = fgColor.copy(alpha = 0.14f),
                        strokeCap = StrokeCap.Round,
                        gapSize = 0.dp,
                        drawStopIndicator = {}
                    )
                    Text(subtitleText, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }

            "metric" -> {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(eyebrowText, style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                        Text(metricValueText, style = MaterialTheme.typography.headlineLarge.copy(fontWeight = FontWeight.Bold), color = fgColor)
                        Text(metricLabelText, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 1)
                    }
                    Surface(shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                        Text(
                            buttonLabelText,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                        )
                    }
                }
            }

            "clock" -> {
                val nowTime = remember {
                    SimpleDateFormat("h:mm", Locale.getDefault()).format(Date())
                }
                val nowDate = remember {
                    SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(Date())
                }
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(nowDate, style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                        Text(nowTime, style = MaterialTheme.typography.displaySmall.copy(fontWeight = FontWeight.Bold), color = fgColor)
                    }
                    Column(horizontalAlignment = Alignment.End, modifier = Modifier.weight(1f)) {
                        Text(titleText, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(subtitleText, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }

            "calendar" -> {
                val dayNum = remember { SimpleDateFormat("d", Locale.getDefault()).format(Date()) }
                val monthName = remember { SimpleDateFormat("MMM", Locale.getDefault()).format(Date()).uppercase(Locale.getDefault()) }
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Surface(shape = RoundedCornerShape(16.dp), color = accentColor, contentColor = onAccentColor) {
                        Column(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(monthName, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                            Text(dayNum, style = MaterialTheme.typography.headlineSmall.copy(fontSize = 22.sp, fontWeight = FontWeight.Bold))
                        }
                    }
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(eyebrowText, style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                        Text(titleText, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(subtitleText, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }

            "list" -> {
                val rows = if (latest != null && latest.items.isNotEmpty()) {
                    latest.items.take(3)
                } else {
                    listOf("Review notes", "Finish chapter 4", "Prep slides")
                }
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(titleText, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    rows.forEach { entry ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(accentColor)
                            )
                            Text(entry, style = MaterialTheme.typography.bodySmall, color = fgColor.copy(alpha = 0.9f), maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }

            "actions" -> {
                val chips = if (latest != null && latest.actions.isNotEmpty()) {
                    latest.actions.take(3).map { it.label }
                } else {
                    listOf("Open", "Notes", "Focus")
                }
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(eyebrowText, style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                        Text(titleText, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        chips.forEachIndexed { idx, label ->
                            Surface(
                                shape = RoundedCornerShape(999.dp),
                                color = if (idx == 0) accentColor else fgColor.copy(alpha = 0.12f),
                                contentColor = if (idx == 0) onAccentColor else fgColor
                            ) {
                                Text(
                                    label,
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                                )
                            }
                        }
                    }
                }
            }

            else -> {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(eyebrowText, style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                        Text(titleText, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(subtitleText, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    }
                    Surface(shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                        Text(
                            buttonLabelText,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                        )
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
    onSelect: (WidgetDesign) -> Unit,
    onDelete: (WidgetDesign) -> Unit,
    onRestoreExamples: () -> Unit
) {
    val scheme = MaterialTheme.colorScheme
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
        items(designs, key = { it.id }) { design ->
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
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(swatchBg),
                        contentAlignment = Alignment.Center
                    ) {
                        Box(
                            modifier = Modifier
                                .size(14.dp)
                                .clip(CircleShape)
                                .background(swatchDot)
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            design.title,
                            style = MaterialTheme.typography.titleMedium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            "\${design.kind} · \${design.colorMode} · \${design.sizePreset}",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant
                        )
                    }
                    FilledTonalButton(
                        onClick = { onSelect(design) },
                        shape = RoundedCornerShape(999.dp),
                        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 0.dp),
                        modifier = Modifier.height(36.dp)
                    ) { Text("Use", fontWeight = FontWeight.SemiBold) }
                    IconButton(onClick = { onDelete(design) }) {
                        Icon(Icons.Rounded.DeleteOutline, contentDescription = "Delete widget", tint = scheme.onSurfaceVariant)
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
                    Text("Customize without AI", style = MaterialTheme.typography.titleMedium)
                }
                Text("Instant edit", style = MaterialTheme.typography.labelSmall, color = scheme.primary, fontWeight = FontWeight.SemiBold)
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

            if (design.kind == "progress") {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Progress", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                        Text("\${design.progressPercent}%", style = MaterialTheme.typography.labelSmall, color = scheme.primary, fontWeight = FontWeight.Bold)
                    }
                    Slider(
                        value = design.progressPercent.toFloat(),
                        onValueChange = { onChange(design.copy(progressPercent = it.toInt().coerceIn(0, 100))) },
                        valueRange = 0f..100f
                    )
                }
            }

            if (design.kind == "metric") {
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
                        onChange(design.copy(items = parsed))
                    },
                    label = { Text("Items (one per line)", fontSize = 11.sp) },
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
                                    info == null -> "Fetching from liveshine/Widgets…"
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

          # Find the latest published vMAJOR.MINOR version and bump by 0.1 (starting at 0.4).
          NEXT_STEP=4
          AUTH_HEADER=()
          if [ -n "\${GITHUB_TOKEN:-}" ]; then
            AUTH_HEADER=(-H "Authorization: Bearer \${GITHUB_TOKEN}")
          fi

          LATEST_JSON="$(curl -fsSL "\${AUTH_HEADER[@]}" -H "Accept: application/vnd.github+json" \\
            "https://api.github.com/repos/\${GITHUB_REPOSITORY}/releases/latest" 2>/dev/null || true)"

          if [ -n "\${LATEST_JSON}" ]; then
            LAST_VER="$(python3 -c '
          import json, re, sys
          data = json.load(sys.stdin)
          body = data.get("body") or ""
          m = re.search(r"(?m)^VERSION_NAME=([^\\r\\n]+)", body)
          raw = m.group(1).strip() if m else (data.get("tag_name") or data.get("name") or "")
          raw = re.sub(r"^Widget\\s+Studio\\s*", "", raw, flags=re.I).strip()
          raw = re.sub(r"^[vV]+", "", raw).strip()
          print(raw)
          ' <<< "\${LATEST_JSON}" 2>/dev/null || true)"

            if [[ "\${LAST_VER}" =~ ^([0-9]+)\\.([0-9]+)$ ]]; then
              LAST_MAJOR="\${BASH_REMATCH[1]}"
              LAST_MINOR="\${BASH_REMATCH[2]}"
              LAST_STEP=$(( 10#\${LAST_MAJOR} * 10 + 10#\${LAST_MINOR} ))
              if [ "\${LAST_STEP}" -ge 4 ]; then
                NEXT_STEP=$(( LAST_STEP + 1 ))
              fi
            fi
          fi

          # Skip any version tag that already exists in git tags.
          git fetch --tags --quiet 2>/dev/null || true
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
            echo "::error::Missing signing/widget-studio-signing.p12.enc.b64 — keep this file in liveshine/Widgets so updates use the same key."
            exit 1
          fi
          base64 --decode signing/widget-studio-signing.p12.enc.b64 > "$RUNNER_TEMP/widget-studio-signing.p12.enc"
          openssl enc -d -aes-256-cbc -pbkdf2 -iter 250000 \\
            -in "$RUNNER_TEMP/widget-studio-signing.p12.enc" \\
            -out "$GITHUB_WORKSPACE/app-signing.p12" \\
            -pass env:WIDGETS_KEYSTORE_PASSWORD
          test -s "$GITHUB_WORKSPACE/app-signing.p12"
          FINGERPRINT="$(keytool -list -v -keystore "$GITHUB_WORKSPACE/app-signing.p12" -storetype PKCS12 -alias widgetstudio -storepass "$WIDGETS_KEYSTORE_PASSWORD" | grep -m1 'SHA256:' || true)"
          echo "Signing key verified: \${FINGERPRINT:-OK}"
      - name: Assemble debug APK
        run: gradle assembleDebug
      - name: Name debug APK uniquely
        shell: bash
        run: |
          cp app/build/outputs/apk/debug/app-debug.apk "app/build/outputs/apk/debug/\${{ steps.meta.outputs.apk_base }}-debug.apk"
      - uses: actions/upload-artifact@v4
        with:
          name: \${{ steps.meta.outputs.artifact_name }}
          path: app/build/outputs/apk/debug/\${{ steps.meta.outputs.apk_base }}-debug.apk
          retention-days: 14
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
