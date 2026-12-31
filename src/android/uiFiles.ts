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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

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
    headlineSmall = TextStyle(fontSize = 24.sp, fontWeight = FontWeight.SemiBold, lineHeight = 30.sp),
    titleLarge = TextStyle(fontSize = 20.sp, fontWeight = FontWeight.SemiBold, lineHeight = 26.sp),
    titleMedium = TextStyle(fontSize = 16.sp, fontWeight = FontWeight.SemiBold, lineHeight = 22.sp),
    bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 20.sp),
    labelLarge = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.Medium),
    labelSmall = TextStyle(fontSize = 11.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.2.sp)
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
import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material.icons.rounded.Widgets
import androidx.compose.material3.Button
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.glance.appwidget.updateAll
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.liveshine.linkwidget.ui.theme.WidgetStudioTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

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
    var isGenerating by remember { mutableStateOf(false) }
    var latest by remember { mutableStateOf(WidgetPreferences.getLatest(context)) }
    var recent by remember { mutableStateOf(WidgetPreferences.getRecent(context)) }
    var hasKey by remember { mutableStateOf(ApiKeyVault.hasSavedKey(context)) }

    // In-app GitHub Release updater state
    var availableUpdate by remember { mutableStateOf<AppUpdate?>(null) }
    var isUpdating by remember { mutableStateOf(false) }
    var pendingDownloadId by remember { mutableStateOf<Long?>(null) }

    // Poll GitHub latest release on open and every 15 minutes while active
    LaunchedEffect(Unit) {
        while (true) {
            val found = withContext(Dispatchers.IO) {
                runCatching { AppUpdateChecker.findUpdate(context) }.getOrNull()
            }
            availableUpdate = found
            delay(15 * 60 * 1000L)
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

    Scaffold(
        snackbarHost = { SnackbarHost(snackbar) },
        topBar = {
            CenterAlignedTopAppBar(
                title = { Text("Widget Studio") }
            )
        },
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    selected = tab == 0,
                    onClick = { tab = 0 },
                    icon = { Icon(Icons.Rounded.AutoAwesome, contentDescription = null) },
                    label = { Text("Create") }
                )
                NavigationBarItem(
                    selected = tab == 1,
                    onClick = { recent = WidgetPreferences.getRecent(context); tab = 1 },
                    icon = { Icon(Icons.Rounded.Widgets, contentDescription = null) },
                    label = { Text("Library") }
                )
                NavigationBarItem(
                    selected = tab == 2,
                    onClick = { hasKey = ApiKeyVault.hasSavedKey(context); tab = 2 },
                    icon = { Icon(Icons.Rounded.Settings, contentDescription = null) },
                    label = { Text("Settings") }
                )
            }
        }
    ) { innerPadding ->
        when (tab) {
            0 -> CreateScreen(
                padding = innerPadding,
                availableUpdate = availableUpdate,
                isUpdating = isUpdating,
                onDismissUpdate = { availableUpdate = null },
                onStartUpdate = { update ->
                    isUpdating = true
                    scope.launch {
                        val result = UpdaterManager.downloadAndInstall(context, update)
                        isUpdating = false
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
                },
                url = url,
                onUrlChange = { url = it },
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
                                val result = withContext(Dispatchers.IO) {
                                    val meta = if (cleanedUrl.isNotBlank()) {
                                        runCatching { LinkReader.read(cleanedUrl) }
                                            .getOrElse { LinkMetadata(cleanedUrl, "Widget", "", "") }
                                    } else LinkMetadata("", prompt.take(46), "", "")

                                    val generated = GeminiClient.generate(
                                        apiKey = key,
                                        model = GeminiClient.DEFAULT_MODEL,
                                        instruction = prompt.ifBlank { "Clean Material 3 widget." },
                                        metadata = meta,
                                        imageUri = imageUri,
                                        sizePreset = sizePreset,
                                        templateHint = template,
                                        colorMode = colorMode,
                                        isDarkTheme = darkTheme
                                    )
                                    val cachedPath = WidgetImageCache.cacheIfNeeded(context, generated)
                                    generated.copy(cachedImagePath = cachedPath)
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
                }
            )

            2 -> SettingsScreen(
                padding = innerPadding,
                hasSavedKey = hasKey,
                dynamicColor = dynamicColor,
                onToggleDynamicColor = onToggleDynamicColor,
                onSaveKey = { value ->
                    ApiKeyVault.save(context, value)
                    hasKey = true
                    scope.launch { snackbar.showSnackbar("API key encrypted in Android Keystore.") }
                },
                onForgetKey = {
                    ApiKeyVault.clear(context)
                    hasKey = false
                    scope.launch { snackbar.showSnackbar("Saved key removed.") }
                }
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun CreateScreen(
    padding: PaddingValues,
    availableUpdate: AppUpdate?,
    isUpdating: Boolean,
    onDismissUpdate: () -> Unit,
    onStartUpdate: (AppUpdate) -> Unit,
    url: String,
    onUrlChange: (String) -> Unit,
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
    onPin: () -> Unit
) {
    val templates = listOf("auto", "progress", "metric", "clock", "calendar", "list", "actions", "media", "image", "text")
    val sizes = listOf("2x1", "2x2", "4x2", "4x3")
    val colorModes = listOf(WidgetDesign.COLOR_DYNAMIC to "Dynamic", WidgetDesign.COLOR_AI to "AI palette")

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        if (availableUpdate != null) {
            item {
                ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            "Update available",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            "Widget Studio \${availableUpdate.versionName}",
                            style = MaterialTheme.typography.titleMedium
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { onStartUpdate(availableUpdate) },
                                enabled = !isUpdating
                            ) {
                                if (isUpdating) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(16.dp),
                                        strokeWidth = 2.dp,
                                        color = MaterialTheme.colorScheme.onPrimary
                                    )
                                } else {
                                    Text("Update now")
                                }
                            }
                            TextButton(onClick = onDismissUpdate, enabled = !isUpdating) {
                                Text("Later")
                            }
                        }
                    }
                }
            }
        }
        if (latest != null) {
            item {
                ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(18.dp)) {
                        Text(
                            latest.eyebrow.ifBlank { latest.kind.replaceFirstChar { it.uppercase() } },
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(latest.title, style = MaterialTheme.typography.titleLarge)
                        if (latest.subtitle.isNotBlank()) {
                            Text(
                                latest.subtitle,
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(top = 4.dp)
                            )
                        }
                        Spacer(Modifier.height(12.dp))
                        FilledTonalButton(onClick = onPin) { Text("Add to home screen") }
                    }
                }
            }
        }

        item {
            OutlinedTextField(
                value = url,
                onValueChange = onUrlChange,
                label = { Text("Link (optional)") },
                placeholder = { Text("https://example.com") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }

        item {
            OutlinedTextField(
                value = prompt,
                onValueChange = onPromptChange,
                label = { Text("Describe your widget") },
                placeholder = { Text("Study tracker at 68%, calm daily agenda, quick shortcuts…") },
                minLines = 3,
                maxLines = 5,
                modifier = Modifier.fillMaxWidth()
            )
        }

        item {
            Text("Template", style = MaterialTheme.typography.labelLarge)
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(top = 8.dp)
            ) {
                items(templates) { kind ->
                    FilterChip(
                        selected = template == kind,
                        onClick = { onTemplateSelect(kind) },
                        label = { Text(kind.replaceFirstChar { it.uppercase() }) }
                    )
                }
            }
        }

        item {
            Text("Size", style = MaterialTheme.typography.labelLarge)
            SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) {
                sizes.forEachIndexed { idx, s ->
                    SegmentedButton(
                        selected = sizePreset == s,
                        onClick = { onSizeChange(s) },
                        shape = SegmentedButtonDefaults.itemShape(idx, sizes.size)
                    ) { Text(s) }
                }
            }
        }

        item {
            Text("Color source", style = MaterialTheme.typography.labelLarge)
            SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) {
                colorModes.forEachIndexed { idx, (key, label) ->
                    SegmentedButton(
                        selected = colorMode == key,
                        onClick = { onColorModeChange(key) },
                        shape = SegmentedButtonDefaults.itemShape(idx, colorModes.size)
                    ) { Text(label) }
                }
            }
        }

        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(onClick = onPickImage, modifier = Modifier.weight(1f)) {
                    Icon(Icons.Rounded.Image, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.size(8.dp))
                    Text(if (imageUri.isBlank()) "Image" else "Image set")
                }
                Button(onClick = onGenerate, enabled = !isGenerating, modifier = Modifier.weight(1.4f)) {
                    if (isGenerating) {
                        CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp, color = MaterialTheme.colorScheme.onPrimary)
                    } else {
                        Text("Generate widget")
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
    onDelete: (WidgetDesign) -> Unit
) {
    if (designs.isEmpty()) {
        Column(
            modifier = Modifier.fillMaxSize().padding(padding).padding(24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text("No saved widgets yet", style = MaterialTheme.typography.titleLarge)
            Text(
                "Create a widget to see it saved here for reuse.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(top = 6.dp)
            )
        }
        return
    }
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        items(designs, key = { it.id }) { design ->
            ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(design.title, style = MaterialTheme.typography.titleMedium)
                        Text(
                            "\${design.kind} · \${design.colorMode} · \${design.sizePreset}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    FilledTonalButton(onClick = { onSelect(design) }) { Text("Use") }
                    IconButton(onClick = { onDelete(design) }) {
                        Icon(Icons.Rounded.DeleteOutline, contentDescription = "Delete widget")
                    }
                }
            }
        }
    }
}

@Composable
private fun SettingsScreen(
    padding: PaddingValues,
    hasSavedKey: Boolean,
    dynamicColor: Boolean,
    onToggleDynamicColor: (Boolean) -> Unit,
    onSaveKey: (String) -> Unit,
    onForgetKey: () -> Unit
) {
    var keyInput by remember { mutableStateOf("") }
    var visible by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Dynamic wallpaper colors", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "Sync app and widgets with Android 12+ Material You.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Switch(checked = dynamicColor, onCheckedChange = onToggleDynamicColor)
                }
            }
        }

        item {
            ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Gemini API key", style = MaterialTheme.typography.titleMedium)
                    Text(
                        if (hasSavedKey) "Encrypted in Android Keystore." else "Not configured on this device yet.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    OutlinedTextField(
                        value = keyInput,
                        onValueChange = { keyInput = it },
                        label = { Text("API key") },
                        singleLine = true,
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
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        Button(
                            onClick = { if (keyInput.isNotBlank()) { onSaveKey(keyInput); keyInput = "" } },
                            modifier = Modifier.weight(1f)
                        ) { Text("Save securely") }
                        OutlinedButton(onClick = onForgetKey, modifier = Modifier.weight(1f)) { Text("Forget") }
                    }
                }
            }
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
      WIDGET_VERSION_NAME: 0.3.\${{ github.run_number }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"
      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.10.2"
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
      - name: Restore persistent signing key
        if: env.WIDGETS_KEYSTORE_PASSWORD != ''
        shell: bash
        run: |
          set -euo pipefail
          base64 --decode signing/widget-studio-signing.p12.enc.b64 > "$RUNNER_TEMP/widget-studio-signing.p12.enc"
          openssl enc -d -aes-256-cbc -pbkdf2 -iter 250000 \\
            -in "$RUNNER_TEMP/widget-studio-signing.p12.enc" \\
            -out "$GITHUB_WORKSPACE/app-signing.p12" \\
            -pass env:WIDGETS_KEYSTORE_PASSWORD
          test -s "$GITHUB_WORKSPACE/app-signing.p12"
      - name: Assemble debug APK
        run: gradle assembleDebug
      - uses: actions/upload-artifact@v4
        with:
          name: linkwidget-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          retention-days: 14
      - name: Assemble signed release APK
        if: env.WIDGETS_KEYSTORE_PASSWORD != ''
        run: gradle assembleRelease
      - name: Compute APK SHA-256
        if: env.WIDGETS_KEYSTORE_PASSWORD != ''
        id: sha
        run: |
          cp app/build/outputs/apk/release/app-release.apk app/build/outputs/apk/release/widget-studio.apk
          echo "hash=$(sha256sum app/build/outputs/apk/release/widget-studio.apk | awk '{print $1}')" >> "$GITHUB_OUTPUT"
      - name: Publish latest release
        if: github.event_name != 'pull_request' && env.WIDGETS_KEYSTORE_PASSWORD != ''
        uses: softprops/action-gh-release@v3
        with:
          tag_name: widget-studio-build-\${{ github.run_number }}
          name: Widget Studio build \${{ github.run_number }}
          body: |
            VERSION_CODE=\${{ github.run_number }}
            VERSION_NAME=0.3.\${{ github.run_number }}
            SHA256=\${{ steps.sha.outputs.hash }}
            Material 3 + Dynamic Color release.
          files: app/build/outputs/apk/release/widget-studio.apk
          make_latest: true
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
`,
  },
];
