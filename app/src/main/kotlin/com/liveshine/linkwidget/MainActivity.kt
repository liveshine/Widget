package com.liveshine.linkwidget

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
                                snackbar.showSnackbar("Created ${result.title}")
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
                        snackbar.showSnackbar("Active widget switched to ${design.title}")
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
                            "Widget Studio ${availableUpdate.versionName}",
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
                            "${design.kind} · ${design.colorMode} · ${design.sizePreset}",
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
