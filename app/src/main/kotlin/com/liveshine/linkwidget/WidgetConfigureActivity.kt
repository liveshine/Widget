package com.liveshine.linkwidget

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
                                                    "${design.surfaceFinish.replace('-', ' ').replaceFirstChar { it.uppercase() }} · ${design.layoutMode.replace('-', ' ')}",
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
                                        val firstBlock = design.effectiveBlocks().firstOrNull()
                                        when (firstBlock?.type) {
                                            WidgetBlock.RING_GAUGE, WidgetBlock.BAR_METER -> {
                                                val safeT = firstBlock.target.coerceAtLeast(1)
                                                val pct = (firstBlock.current.toFloat() / safeT.toFloat()).coerceIn(0f, 1f)
                                                LinearProgressIndicator(
                                                    progress = { pct },
                                                    modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(99.dp)),
                                                    color = accent,
                                                    trackColor = fg.copy(alpha = 0.14f)
                                                )
                                                Text(
                                                    "${firstBlock.current}/${safeT} ${firstBlock.unit}".trim(),
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = muted
                                                )
                                            }
                                            WidgetBlock.COUNTDOWN -> {
                                                val dInfo = WidgetDesign.computeDaysUntil(firstBlock.targetDate)
                                                Text(
                                                    "${firstBlock.eventTitle.ifBlank { design.title }} · ${dInfo?.second ?: firstBlock.targetDate}",
                                                    style = MaterialTheme.typography.bodyMedium,
                                                    color = accent,
                                                    fontWeight = FontWeight.Bold,
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis
                                                )
                                            }
                                            WidgetBlock.FLASHCARD -> {
                                                Text(
                                                    firstBlock.entries.firstOrNull() ?: design.subtitle,
                                                    style = MaterialTheme.typography.bodySmall,
                                                    color = muted,
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis
                                                )
                                            }
                                            WidgetBlock.HERO_STAT -> {
                                                Text(
                                                    firstBlock.value.ifBlank { design.metricValue },
                                                    style = MaterialTheme.typography.headlineSmall,
                                                    color = accent,
                                                    fontWeight = FontWeight.Bold
                                                )
                                            }
                                            WidgetBlock.CHECKLIST -> {
                                                firstBlock.items.take(2).forEach { row ->
                                                    Text("• ${row.text}", style = MaterialTheme.typography.bodySmall, color = muted, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                                }
                                            }
                                            else -> if (design.subtitle.isNotBlank()) {
                                                Text(
                                                    design.subtitle,
                                                    style = MaterialTheme.typography.bodySmall,
                                                    color = muted,
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis
                                                )
                                            }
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
