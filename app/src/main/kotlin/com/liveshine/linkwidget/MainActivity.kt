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
                                snackbar.showSnackbar("Created ${result.title}")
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
                        snackbar.showSnackbar("Saved changes to ${edited.title}")
                    }
                },
                onQuickUpdate = { updated ->
                    WidgetPreferences.updateWidgetAndLibrary(context, -1, updated)
                    latest = updated
                    recent = WidgetPreferences.getRecent(context)
                    scope.launch { LinkGlanceWidget().updateAll(context) }
                },
                onRefreshLive = { target ->
                    scope.launch {
                        try {
                            val refreshed = LiveFeedClient.refreshDesign(target)
                            WidgetPreferences.updateWidgetAndLibrary(context, -1, refreshed)
                            latest = refreshed
                            recent = WidgetPreferences.getRecent(context)
                            LinkGlanceWidget().updateAll(context)
                            snackbar.showSnackbar("Synced ${refreshed.title}")
                        } catch (e: Exception) {
                            snackbar.showSnackbar("Live refresh failed: ${e.message ?: "try again"}")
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
                            info.isUpdateAvailable -> "Newer build available: v${info.latestName}"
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
                                snackbar.showSnackbar("Connected using ${result.model}")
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
    onQuickUpdate: (WidgetDesign) -> Unit,
    onRefreshLive: (WidgetDesign) -> Unit,
    onPin: () -> Unit
) {
    val scheme = MaterialTheme.colorScheme
    var showCustomizer by remember { mutableStateOf(false) }
    var draftEdit by remember { mutableStateOf<WidgetDesign?>(null) }
    var promptGoal by remember { mutableStateOf<String?>(null) }
    var promptTone by remember { mutableStateOf("Bento") }
    var showOptionalLink by remember { mutableStateOf(url.isNotBlank()) }

    val templates = listOf("auto", "progress", "list", "metric", "clock", "calendar", "actions")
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
                                "v${availableUpdate.versionName} (Build ${availableUpdate.versionCode})",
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
                            "If Android shows \"package conflicts\", uninstall once and install the latest signed release APK.",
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
                "Editing · ${currentDraft.kind} · ${currentDraft.sizePreset}"
            } else if (latest != null) {
                "Latest · ${latest.kind} · $sizePreset"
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
                        colorMode = effectiveColorMode,
                        onQuickUpdate = { updated ->
                            if (showCustomizer) draftEdit = updated
                            onQuickUpdate(updated)
                        },
                        onRefreshLive = onRefreshLive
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

        // Tonal Composer Card (Interactive Presets + Prompt + Collapsible Optional Link)
        item {
            StudioCard {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            "Style presets",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant,
                            fontWeight = FontWeight.Medium
                        )
                        val goals = listOf(
                            Triple("Habit ring", "progress", "Create an interactive Bento habit ring widget with target 8 glasses, current 5, step +1, and clean −/+ controls"),
                            Triple("Checklist", "list", "Create an interactive Bento checklist widget with 4 concise daily tasks that can be ticked off on the home screen"),
                            Triple("Live weather", "metric", "Create a Glass live weather widget with Open-Meteo temperature, condition label, and hourly trend sparkline"),
                            Triple("Live crypto", "metric", "Create a Glass live Bitcoin price widget showing BTC/USD, 24h change, and sparkline trend"),
                            Triple("Calm clock", "clock", "Create a calm Bento digital clock widget with a clean focus window chip"),
                            Triple("Link grid", "actions", "Create a bold Bento 2x2 shortcut hub widget with 4 high-contrast launcher tiles")
                        )
                        val tones = listOf("Bento", "Glass", "Bold", "Minimal")
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(goals) { (label, kindHint, basePrompt) ->
                                val selected = promptGoal == label
                                Surface(
                                    onClick = {
                                        promptGoal = label
                                        onTemplateSelect(kindHint)
                                        onPromptChange("$basePrompt. Visual style: ${promptTone.lowercase()}.")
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
                                            onPromptChange("${g.third}. Visual style: ${tone.lowercase()}.")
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
                                    "Pick a preset above or describe a habit ring, checklist, or live feed…",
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

                    TextButton(
                        onClick = { showOptionalLink = !showOptionalLink },
                        contentPadding = PaddingValues(horizontal = 4.dp, vertical = 0.dp),
                        modifier = Modifier.height(30.dp)
                    ) {
                        Icon(Icons.Rounded.Link, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(Modifier.width(5.dp))
                        Text(
                            if (showOptionalLink) "Hide optional link" else "Add optional link",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold
                        )
                    }

                    AnimatedVisibility(visible = showOptionalLink) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            TextField(
                                value = url,
                                onValueChange = onUrlChange,
                                placeholder = { Text("https://example.com", fontSize = 13.sp) },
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
        title = draftPrompt.trim().take(36).ifBlank {
            when (previewKind) {
                "metric" -> "London"
                "clock" -> "Morning glance"
                "calendar" -> "Up next today"
                "list" -> "Today's focus"
                "actions" -> "Workspace hub"
                else -> "Daily hydration"
            }
        },
        subtitle = draftUrl.trim().take(40).ifBlank {
            when (previewKind) {
                "metric" -> "Tap Refresh for live data"
                "clock" -> "Deep focus window"
                "calendar" -> "Design review at 2:30 PM"
                else -> "Interactive Bento widget"
            }
        },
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
        modifier = Modifier
            .fillMaxWidth()
            .animateContentSize(
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioLowBouncy,
                    stiffness = Spring.StiffnessMediumLow
                )
            )
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(shape = RoundedCornerShape(999.dp), color = tileBg, contentColor = accentColor) {
                    Text(
                        activeDesign.eyebrow.ifBlank { activeDesign.visualStyle.replaceFirstChar { it.uppercase() } },
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                    )
                }
                if (previewKind == "list" && activeDesign.items.isNotEmpty()) {
                    Text(
                        "${activeDesign.completedCount()}/${activeDesign.items.size}",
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
                            Text(
                                activeDesign.lastUpdated.ifBlank { "Sync" },
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }
            }

            AnimatedContent(
                targetState = Triple(activeDesign.id, previewKind, activeDesign.visualStyle),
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
                            "${activeDesign.currentValue}/${activeDesign.targetValue}"
                        } else {
                            "$progressPct%"
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Box(modifier = Modifier.size(72.dp), contentAlignment = Alignment.Center) {
                                CircularProgressIndicator(
                                    progress = { animatedProgress },
                                    modifier = Modifier.fillMaxSize(),
                                    strokeWidth = 7.dp,
                                    color = accentColor,
                                    trackColor = tileBg,
                                    strokeCap = StrokeCap.Round,
                                    gapSize = 0.dp
                                )
                                Text(
                                    ringLabel,
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.Bold,
                                    color = fgColor
                                )
                            }
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text(activeDesign.title, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(
                                    activeDesign.metricLabel.ifBlank { activeDesign.subtitle },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = accentColor,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Surface(
                                        onClick = { onQuickUpdate(activeDesign.adjustProgress(-1)) },
                                        shape = RoundedCornerShape(999.dp),
                                        color = tileBg,
                                        contentColor = fgColor
                                    ) {
                                        Text(
                                            "−",
                                            style = MaterialTheme.typography.labelLarge,
                                            fontWeight = FontWeight.Bold,
                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 4.dp)
                                        )
                                    }
                                    Surface(
                                        onClick = { onQuickUpdate(activeDesign.adjustProgress(1)) },
                                        shape = RoundedCornerShape(999.dp),
                                        color = accentColor,
                                        contentColor = onAccentColor
                                    ) {
                                        Text(
                                            "+${activeDesign.stepSize.coerceAtLeast(1)}",
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.Bold,
                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 5.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }

                    "list" -> {
                        val checked = activeDesign.normalizedChecked()
                        Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                            Text(activeDesign.title, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            activeDesign.items.take(4).forEachIndexed { idx, rowLabel ->
                                val isDone = checked.getOrElse(idx) { false }
                                Surface(
                                    onClick = { onQuickUpdate(activeDesign.toggleChecklistItem(idx)) },
                                    shape = RoundedCornerShape(12.dp),
                                    color = tileBg,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(18.dp)
                                                .clip(RoundedCornerShape(6.dp))
                                                .background(if (isDone) accentColor else Color.Transparent),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            if (isDone) {
                                                Icon(Icons.Rounded.Check, contentDescription = null, tint = onAccentColor, modifier = Modifier.size(13.dp))
                                            } else {
                                                Box(
                                                    modifier = Modifier
                                                        .fillMaxSize()
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .background(mutedColor.copy(alpha = 0.25f))
                                                )
                                            }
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
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text(activeDesign.title, style = MaterialTheme.typography.labelMedium, color = mutedColor, maxLines = 1)
                                Text(
                                    activeDesign.metricValue.ifBlank { "—" },
                                    style = MaterialTheme.typography.headlineLarge.copy(fontWeight = FontWeight.Bold),
                                    color = accentColor
                                )
                                Text(
                                    activeDesign.metricLabel.ifBlank { activeDesign.subtitle },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = fgColor,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            if (activeDesign.liveSource != WidgetDesign.LIVE_NONE && latest != null) {
                                Surface(
                                    onClick = { onRefreshLive(latest) },
                                    shape = RoundedCornerShape(999.dp),
                                    color = accentColor,
                                    contentColor = onAccentColor
                                ) {
                                    Text(
                                        "Refresh",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.padding(horizontal = 13.dp, vertical = 7.dp)
                                    )
                                }
                            }
                        }
                    }

                    "clock" -> {
                        val nowTime = remember { SimpleDateFormat("h:mm", Locale.getDefault()).format(Date()) }
                        val nowDate = remember { SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(Date()) }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column {
                                Text(nowTime, style = MaterialTheme.typography.displaySmall.copy(fontWeight = FontWeight.Bold), color = fgColor)
                                Text(nowDate, style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                            }
                            Surface(shape = RoundedCornerShape(14.dp), color = tileBg, contentColor = accentColor) {
                                Text(
                                    activeDesign.subtitle.ifBlank { "Focus" },
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                )
                            }
                        }
                    }

                    "calendar" -> {
                        val dayNum = remember { SimpleDateFormat("d", Locale.getDefault()).format(Date()) }
                        val dayName = remember { SimpleDateFormat("EEE", Locale.getDefault()).format(Date()).uppercase(Locale.getDefault()) }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Surface(shape = RoundedCornerShape(16.dp), color = accentColor, contentColor = onAccentColor) {
                                Column(
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(dayName, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                                    Text(dayNum, style = MaterialTheme.typography.headlineSmall.copy(fontSize = 22.sp, fontWeight = FontWeight.Bold))
                                }
                            }
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                val rows = activeDesign.items.ifEmpty { listOf(activeDesign.title) }.take(2)
                                rows.forEach { ev ->
                                    Surface(shape = RoundedCornerShape(10.dp), color = tileBg, modifier = Modifier.fillMaxWidth()) {
                                        Text(
                                            ev,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = fgColor,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }

                    "actions" -> {
                        val chips = if (activeDesign.actions.isNotEmpty()) {
                            activeDesign.actions.take(4).map { it.label }
                        } else {
                            listOf("Docs", "Calendar", "Mail", "Drive")
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(activeDesign.title, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            chips.chunked(2).forEachIndexed { rIdx, pair ->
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
                                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    else -> {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text(activeDesign.title, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(activeDesign.subtitle, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 2, overflow = TextOverflow.Ellipsis)
                            }
                            Surface(shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                Text(
                                    activeDesign.buttonLabel,
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp)
                                )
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
                            "${design.kind} · ${design.colorMode} · ${design.sizePreset}",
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
                        Text("${design.progressPercent}% (${design.currentValue}/${design.targetValue})", style = MaterialTheme.typography.labelSmall, color = scheme.primary, fontWeight = FontWeight.Bold)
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
                    value = design.items.joinToString("\n"),
                    onValueChange = { raw ->
                        val parsed = raw.split("\n").map { it.trim().take(70) }.filter { it.isNotBlank() }.take(5)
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
                                "Connected · using ${connectionState.model} (${connectionState.availableModels} models ready)"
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
                                "Active: $activeModel · ${GeminiClient.effortLabel(activeEffort)}",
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
                                    info.latestName != null -> "Latest release: v${info.latestName} (Build ${info.latestCode ?: "?"})"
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
                                    info.isUpdateAvailable -> "Newer build available${info.publishedDate?.let { " · $it" } ?: ""}"
                                    info.isSameName -> "Same build name installed — you are up to date."
                                    info.isUpToDate -> "You are up to date${info.publishedDate?.let { " · $it" } ?: ""}"
                                    else -> "Installed v${info.installedName} is newer than latest release (v${info.latestName})."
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
                            "If Android shows \"package conflicts\", uninstall once and install the latest signed release APK.",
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
            "${pct ?: 0}% · $doneMb / $totalMb MB"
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

