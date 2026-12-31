package com.liveshine.linkwidget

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
