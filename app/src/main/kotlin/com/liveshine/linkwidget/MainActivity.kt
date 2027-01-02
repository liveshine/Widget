package com.liveshine.linkwidget

import android.app.Activity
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
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Apps
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.CalendarToday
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
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material.icons.rounded.Link
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Shuffle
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
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.toArgb
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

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
    var openMode by remember { mutableStateOf(WidgetDesign.OPEN_AUTO) }
    var targetPackage by remember { mutableStateOf("") }
    var targetAppName by remember { mutableStateOf("") }
    var targetActivity by remember { mutableStateOf("") }
    var targetShortcutLabel by remember { mutableStateOf("") }
    var prompt by remember { mutableStateOf("") }
    var layoutHint by remember { mutableStateOf("auto") }
    var finishHint by remember { mutableStateOf("auto") }
    var sizePreset by remember { mutableStateOf("4x2") }
    var colorMode by remember { mutableStateOf(WidgetDesign.COLOR_AI) }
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
                    "Your installed copy uses an older signing key (${activeConflict.installedSha?.take(8) ?: "debug"}), " +
                        "so Android won't overwrite it with the signed release (${activeConflict.incomingSha.take(8)}).\n\n" +
                        "The new v${activeConflict.versionName} APK is safely saved in your Downloads folder as:\n" +
                        "${activeConflict.fileName}\n\n" +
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
                openMode = openMode,
                onOpenModeChange = { openMode = it },
                targetPackage = targetPackage,
                targetAppName = targetAppName,
                targetActivity = targetActivity,
                targetShortcutLabel = targetShortcutLabel,
                onSelectTargetApp = { pkg, appName, activity, shortcutLabel, suggestedUri ->
                    targetPackage = pkg
                    targetAppName = appName
                    targetActivity = activity
                    targetShortcutLabel = shortcutLabel
                    if (!suggestedUri.isNullOrBlank() && (url.isBlank() || suggestedUri.startsWith("intent:", ignoreCase = true))) {
                        url = suggestedUri
                    } else if (pkg.isBlank() && activity.isBlank() && url.startsWith("intent:", ignoreCase = true)) {
                        url = ""
                    }
                    if ((pkg.isNotBlank() || activity.isNotBlank()) && openMode == WidgetDesign.OPEN_AUTO) {
                        openMode = WidgetDesign.OPEN_APP
                    } else if (pkg.isBlank() && activity.isBlank() && openMode == WidgetDesign.OPEN_APP && WidgetDesign.isWebUrl(WidgetDesign.normalizeTargetUri(url))) {
                        openMode = WidgetDesign.OPEN_AUTO
                    }
                },
                isFetchingLink = isFetchingLink,
                onFetchLink = {
                    val cleaned = WidgetDesign.normalizeTargetUri(url)
                    if (cleaned.isBlank() || !WidgetDesign.isSafeTargetUri(cleaned)) {
                        scope.launch { snackbar.showSnackbar("Enter a valid link or app deep link first.") }
                    } else if (!WidgetDesign.isWebUrl(cleaned)) {
                        url = cleaned
                        scope.launch { snackbar.showSnackbar("App deep link ready — tap Generate or pick an app.") }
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
                layoutHint = layoutHint,
                onLayoutHintSelect = { selected -> layoutHint = selected },
                finishHint = finishHint,
                onFinishHintSelect = { selected -> finishHint = selected },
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
                                val cleanedUrl = WidgetDesign.normalizeTargetUri(url)
                                val safeUrl = if (cleanedUrl.isNotBlank() && WidgetDesign.isSafeTargetUri(cleanedUrl)) cleanedUrl else ""
                                val (result, usedModel) = withContext(Dispatchers.IO) {
                                    val meta = when {
                                        WidgetDesign.isWebUrl(safeUrl) -> runCatching { LinkReader.read(safeUrl) }
                                            .getOrElse { LinkMetadata(safeUrl, "Web link", "", "") }
                                        safeUrl.isNotBlank() -> LinkMetadata(safeUrl, targetAppName.ifBlank { prompt.take(46).ifBlank { "App shortcut" } }, "", "")
                                        else -> LinkMetadata("", targetAppName.ifBlank { prompt.take(46) }, "", "")
                                    }

                                    val outcome = GeminiClient.generate(
                                        apiKey = key,
                                        model = activeModel,
                                        instruction = prompt.ifBlank {
                                            when {
                                                targetAppName.isNotBlank() && safeUrl.isNotBlank() -> "Widget opening $targetAppName to $safeUrl"
                                                targetAppName.isNotBlank() -> "Quick launch widget for $targetAppName"
                                                safeUrl.isNotBlank() -> "Styled link widget for $safeUrl"
                                                else -> "Clean bespoke Material 3 widget."
                                            }
                                        },
                                        metadata = meta,
                                        imageUri = imageUri,
                                        sizePreset = sizePreset,
                                        layoutHint = layoutHint,
                                        finishHint = finishHint,
                                        colorMode = colorMode,
                                        isDarkTheme = darkTheme,
                                        effort = activeEffort,
                                        openModeHint = openMode,
                                        targetPackageHint = targetPackage,
                                        targetAppNameHint = targetAppName,
                                        targetActivityHint = targetActivity,
                                        targetShortcutLabelHint = targetShortcutLabel
                                    )
                                    val cachedPath = WidgetImageCache.cacheIfNeeded(context, outcome.design)
                                    outcome.design.copy(
                                        url = safeUrl,
                                        openMode = if (openMode != WidgetDesign.OPEN_AUTO) openMode else outcome.design.openMode,
                                        targetPackage = targetPackage,
                                        targetAppName = targetAppName,
                                        targetActivity = targetActivity,
                                        targetShortcutLabel = targetShortcutLabel,
                                        cachedImagePath = cachedPath,
                                        createdByAi = true
                                    ) to outcome.usedModel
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
                                snackbar.showSnackbar("Created ${result.title} — tap Edit to customize")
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
                        snackbar.showSnackbar("Active widget: ${design.title}")
                    }
                },
                onSaveEdited = { edited ->
                    val normalizedEdited = edited.copy(
                        url = WidgetDesign.normalizeTargetUri(edited.url).let { if (WidgetDesign.isSafeTargetUri(it)) it else "" },
                        targetPackage = WidgetDesign.sanitizePackageName(edited.targetPackage),
                        targetActivity = WidgetDesign.sanitizeActivityName(edited.targetActivity),
                        targetShortcutLabel = edited.targetShortcutLabel.trim().take(48),
                        openMode = WidgetDesign.sanitizeOpenMode(edited.openMode)
                    )
                    WidgetPreferences.updateWidgetAndLibrary(context, -1, normalizedEdited)
                    if (latest?.id == normalizedEdited.id) latest = normalizedEdited
                    recent = WidgetPreferences.getRecent(context)
                    scope.launch {
                        LinkGlanceWidget().updateAll(context)
                        snackbar.showSnackbar("Saved changes to ${normalizedEdited.title}")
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
                            snackbar.showSnackbar("Synced ${refreshed.title}")
                        } catch (e: Exception) {
                            snackbar.showSnackbar("Live refresh failed: ${e.message ?: "try again"}")
                        }
                    }
                },
                onTestLaunch = { target ->
                    val err = LinkLauncher.openInAppOrBrowser(context, target)
                    if (err != null) {
                        scope.launch { snackbar.showSnackbar(err) }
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
                        id = "w_${System.currentTimeMillis()}_${(100..999).random()}",
                        title = "${original.title} copy".take(46),
                        blocks = original.blocks.map { b ->
                            b.copy(
                                days = b.days.map { it.copy() },
                                items = b.items.map { it.copy() },
                                points = b.points.toList(),
                                entries = b.entries.toList(),
                                tiles = b.tiles.map { it.copy() }
                            )
                        },
                        customProps = original.customProps.map { it.copy(options = it.options.toList()) }
                    )
                    WidgetPreferences.saveLatest(context, copy)
                    recent = WidgetPreferences.getRecent(context)
                    latest = copy
                    scope.launch {
                        LinkGlanceWidget().updateAll(context)
                        snackbar.showSnackbar("Duplicated ${original.title}")
                    }
                },
                onNewWidget = { tab = 0 },
                onDelete = { design ->
                    WidgetPreferences.deleteRecent(context, design.id)
                    recent = WidgetPreferences.getRecent(context)
                    if (latest?.id == design.id) latest = recent.firstOrNull()
                },
                onClearAll = {
                    WidgetPreferences.clearAll(context)
                    recent = emptyList()
                    latest = null
                    scope.launch { snackbar.showSnackbar("Cleared all widgets from library.") }
                },
                onRestoreExamples = {
                    val examples = WidgetPreferences.restoreExamples(context)
                    recent = examples
                    latest = examples.firstOrNull()
                    scope.launch { snackbar.showSnackbar("Loaded 5 AI-generated test widgets.") }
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

private data class CreativeSparkItem(
    val id: String,
    val label: String,
    val prompt: String,
    val layoutHint: String = "auto",
    val finishHint: String = "auto",
    val url: String = "",
    val openMode: String = WidgetDesign.OPEN_AUTO,
    val targetPackage: String = "",
    val targetAppName: String = "",
    val targetActivity: String = "",
    val targetShortcutLabel: String = ""
)

private val CREATIVE_SPARKS = listOf(
    CreativeSparkItem(
        id = "countdown-trip",
        label = "Trip countdown",
        layoutHint = WidgetDesign.LAYOUT_EDITORIAL,
        finishHint = WidgetDesign.FINISH_PAPER,
        prompt = "Kyoto Flight countdown to a target date paired with a 4-item carry-on packing checklist on warm editorial paper."
    ),
    CreativeSparkItem(
        id = "streak-hydration",
        label = "Streak + ring",
        layoutHint = WidgetDesign.LAYOUT_BENTO_MOSAIC,
        finishHint = WidgetDesign.FINISH_LAYERED,
        prompt = "Bento mosaic widget pairing an interactive 8-glass hydration ring counter with a tappable 7-day habit streak tracker."
    ),
    CreativeSparkItem(
        id = "flashcard-vocab",
        label = "Flashcard deck",
        layoutHint = WidgetDesign.LAYOUT_POSTER,
        finishHint = WidgetDesign.FINISH_OBSIDIAN,
        prompt = "Flippable Japanese travel phrase flashcard deck with 4 useful phrases and a daily study tip note in bold contrast."
    ),
    CreativeSparkItem(
        id = "world-clock",
        label = "Dual timezone",
        layoutHint = WidgetDesign.LAYOUT_SPLIT_HERO,
        finishHint = WidgetDesign.FINISH_MATTE,
        prompt = "Remote team desk widget showing Tokyo and San Francisco live clocks alongside a deep work status note."
    ),
    CreativeSparkItem(
        id = "pomodoro-bar",
        label = "Reading meter",
        layoutHint = WidgetDesign.LAYOUT_SPLIT_HERO,
        finishHint = WidgetDesign.FINISH_LAYERED,
        prompt = "Segmented book reading meter tracking 180 of 320 pages in 20-page steps alongside a favorite literary quote."
    ),
    CreativeSparkItem(
        id = "browser-playlist",
        label = "Nothing playlist",
        layoutHint = WidgetDesign.LAYOUT_SPLIT_HERO,
        finishHint = WidgetDesign.FINISH_DOT_MATRIX,
        url = "https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu",
        openMode = WidgetDesign.OPEN_BROWSER,
        prompt = "Nothing Widgets inspired modular study tracker for this YouTube lecture playlist with a segmented lecture meter, poster summary, and default browser launch."
    ),
    CreativeSparkItem(
        id = "in-app-shortcut",
        label = "In-app screen",
        layoutHint = WidgetDesign.LAYOUT_COMPACT_BAR,
        finishHint = WidgetDesign.FINISH_OBSIDIAN,
        url = "",
        openMode = WidgetDesign.OPEN_APP,
        targetPackage = "com.android.settings",
        targetAppName = "Settings",
        targetActivity = "com.android.settings.Settings\$WifiSettingsActivity",
        targetShortcutLabel = "Wi-Fi & Internet",
        prompt = "Quick Settings screen launcher card opening Android Wi-Fi & Internet with no link needed."
    ),
    CreativeSparkItem(
        id = "live-weather",
        label = "Live weather",
        layoutHint = WidgetDesign.LAYOUT_SPLIT_HERO,
        finishHint = WidgetDesign.FINISH_FROSTED,
        prompt = "Frosted glass live weather dashboard for Kyoto with current temperature hero stat and hourly sparkline."
    )
)

private val LAYOUT_MODE_OPTIONS = listOf(
    WidgetDesign.LAYOUT_BENTO_MOSAIC to "Bento mosaic",
    WidgetDesign.LAYOUT_SPLIT_HERO to "Split hero",
    WidgetDesign.LAYOUT_EDITORIAL to "Editorial",
    WidgetDesign.LAYOUT_POSTER to "Poster",
    WidgetDesign.LAYOUT_COMPACT_BAR to "Compact bar"
)

private val SURFACE_FINISH_OPTIONS = listOf(
    WidgetDesign.FINISH_LAYERED to "Layered",
    WidgetDesign.FINISH_FROSTED to "Frosted",
    WidgetDesign.FINISH_OBSIDIAN to "Obsidian",
    WidgetDesign.FINISH_DOT_MATRIX to "Dot matrix",
    WidgetDesign.FINISH_PAPER to "Paper",
    WidgetDesign.FINISH_MATTE to "Matte"
)

private fun surfaceFinishLabel(finish: String): String =
    SURFACE_FINISH_OPTIONS.firstOrNull { it.first == finish }?.second ?: "Layered"

private fun layoutModeLabel(mode: String): String =
    LAYOUT_MODE_OPTIONS.firstOrNull { it.first == mode }?.second ?: "Bento mosaic"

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
    openMode: String,
    onOpenModeChange: (String) -> Unit,
    targetPackage: String,
    targetAppName: String,
    targetActivity: String,
    targetShortcutLabel: String,
    onSelectTargetApp: (String, String, String, String, String?) -> Unit,
    isFetchingLink: Boolean,
    onFetchLink: () -> Unit,
    prompt: String,
    onPromptChange: (String) -> Unit,
    layoutHint: String,
    onLayoutHintSelect: (String) -> Unit,
    finishHint: String,
    onFinishHintSelect: (String) -> Unit,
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
    var selectedSparkId by remember { mutableStateOf<String?>(null) }
    var showMoreOptions by remember { mutableStateOf(false) }
    var showAppPicker by remember { mutableStateOf(false) }
    val selectedThumb = rememberUriBitmap(imageUri)

    if (showAppPicker) {
        InstalledAppPickerDialog(
            selectedPackage = targetPackage,
            onDismiss = { showAppPicker = false },
            onSelect = { pkg, appName, activity, shortcutLabel, exampleUri ->
                onSelectTargetApp(pkg, appName, activity, shortcutLabel, exampleUri)
                showAppPicker = false
            }
        )
    }

    fun applySpark(spark: CreativeSparkItem) {
        selectedSparkId = spark.id
        onPromptChange(spark.prompt)
        onLayoutHintSelect(spark.layoutHint)
        onFinishHintSelect(spark.finishHint)
        if (spark.targetPackage.isNotBlank() || spark.targetActivity.isNotBlank()) {
            onSelectTargetApp(
                spark.targetPackage,
                spark.targetAppName,
                spark.targetActivity,
                spark.targetShortcutLabel,
                spark.url.takeIf { it.isNotBlank() }
            )
            if (spark.url.isBlank()) onUrlChange("")
            onOpenModeChange(spark.openMode)
        } else if (spark.url.isNotBlank()) {
            onSelectTargetApp("", "", "", "", null)
            onUrlChange(spark.url)
            onOpenModeChange(spark.openMode)
        }
    }

    val layoutOptions = listOf("auto" to "Auto") + LAYOUT_MODE_OPTIONS
    val finishOptions = listOf("auto" to "Auto") + SURFACE_FINISH_OPTIONS
    val sizes = listOf("2x1", "2x2", "4x2", "4x3")
    val colorModes = listOf(
        Triple(WidgetDesign.COLOR_DYNAMIC, "Dynamic", Icons.Rounded.Palette),
        Triple(WidgetDesign.COLOR_AI, "AI palette", Icons.Rounded.AutoAwesome)
    )
    val openModes = listOf(
        WidgetDesign.OPEN_AUTO to "Auto",
        WidgetDesign.OPEN_BROWSER to "Default browser",
        WidgetDesign.OPEN_APP to "Installed app"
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
        if (finishHint != "auto") append(" · ${surfaceFinishLabel(finishHint)}")
        if (layoutHint != "auto") append(" · ${layoutModeLabel(layoutHint)}")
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
                    }
                }
            }
        }

        // Clean, uncluttered 3-step creation flow
        item {
            Column(verticalArrangement = Arrangement.spacedBy(3.dp), modifier = Modifier.padding(horizontal = 4.dp)) {
                Text(
                    "New AI widget",
                    style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Bold),
                    color = scheme.onSurface
                )
                Text(
                    "Pick a creative spark or describe anything you want. AI composes custom blocks & widget-specific entries.",
                    style = MaterialTheme.typography.bodySmall,
                    color = scheme.onSurfaceVariant
                )
            }
        }

        // Step 1: Creative sparks + Surprise idea shuffle
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 4.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "Creative sparks",
                        style = MaterialTheme.typography.labelSmall,
                        color = scheme.onSurfaceVariant,
                        fontWeight = FontWeight.SemiBold
                    )
                    Surface(
                        onClick = {
                            val pool = CREATIVE_SPARKS.filter { it.id != selectedSparkId }.ifEmpty { CREATIVE_SPARKS }
                            applySpark(pool.random())
                        },
                        shape = RoundedCornerShape(999.dp),
                        color = scheme.primaryContainer,
                        contentColor = scheme.onPrimaryContainer
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Icon(Icons.Rounded.Shuffle, contentDescription = null, modifier = Modifier.size(13.dp))
                            Text("Surprise idea", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(CREATIVE_SPARKS, key = { it.id }) { spark ->
                        val selected = selectedSparkId == spark.id
                        Surface(
                            onClick = { applySpark(spark) },
                            shape = RoundedCornerShape(14.dp),
                            color = if (selected) scheme.primaryContainer else scheme.surfaceContainerLow,
                            contentColor = if (selected) scheme.onPrimaryContainer else scheme.onSurface,
                            border = BorderStroke(
                                1.dp,
                                if (selected) scheme.primary.copy(alpha = 0.55f) else scheme.outlineVariant.copy(alpha = 0.45f)
                            )
                        ) {
                            Text(
                                spark.label,
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.padding(horizontal = 13.dp, vertical = 9.dp)
                            )
                        }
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
                            if (it.isBlank()) selectedSparkId = null
                        },
                        placeholder = {
                            Text(
                                "e.g. Kyoto countdown + packing list, flippable Japanese flashcards, or YouTube playlist card…",
                                fontSize = 14.sp
                            )
                        },
                        minLines = 3,
                        maxLines = 6,
                        shape = RoundedCornerShape(18.dp),
                        colors = fieldColors,
                        modifier = Modifier.fillMaxWidth()
                    )

                    // Compact link / installed app target + open behavior selector
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            TextField(
                                value = url,
                                onValueChange = onUrlChange,
                                leadingIcon = { Icon(Icons.Rounded.Link, contentDescription = null, modifier = Modifier.size(18.dp)) },
                                placeholder = { Text("Link or app deep link (optional)", fontSize = 13.sp) },
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp),
                                colors = fieldColors,
                                modifier = Modifier.weight(1f)
                            )
                            FilledTonalButton(
                                onClick = { showAppPicker = true },
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.filledTonalButtonColors(
                                    containerColor = if (targetPackage.isNotBlank()) scheme.primaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (targetPackage.isNotBlank()) scheme.onPrimaryContainer else scheme.onSurface
                                ),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
                                modifier = Modifier.height(50.dp)
                            ) {
                                Icon(Icons.Rounded.Apps, contentDescription = "Pick installed app", modifier = Modifier.size(17.dp))
                                Spacer(Modifier.width(5.dp))
                                Text("Apps", fontWeight = FontWeight.SemiBold)
                            }
                            if (WidgetDesign.isWebUrl(WidgetDesign.normalizeTargetUri(url))) {
                                FilledTonalButton(
                                    onClick = onFetchLink,
                                    enabled = !isFetchingLink,
                                    shape = RoundedCornerShape(14.dp),
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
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

                        if (targetPackage.isNotBlank() || targetActivity.isNotBlank() || targetShortcutLabel.isNotBlank()) {
                            val appLabel = targetAppName.ifBlank { targetPackage }.ifBlank { "App shortcut" }
                            val screenLabel = targetShortcutLabel.ifBlank {
                                targetActivity.substringAfterLast('.').substringAfterLast('$')
                            }
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = scheme.primaryContainer.copy(alpha = 0.72f),
                                contentColor = scheme.onPrimaryContainer,
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Icon(
                                        if (screenLabel.isNotBlank()) Icons.Rounded.Bolt else Icons.Rounded.Apps,
                                        contentDescription = null,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            if (screenLabel.isNotBlank()) "$appLabel · $screenLabel" else "Target app: $appLabel",
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.SemiBold,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        Text(
                                            targetActivity.ifBlank { targetPackage },
                                            style = MaterialTheme.typography.labelSmall,
                                            color = scheme.onPrimaryContainer.copy(alpha = 0.75f),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                    IconButton(
                                        onClick = { onSelectTargetApp("", "", "", "", null) },
                                        modifier = Modifier.size(28.dp)
                                    ) {
                                        Icon(Icons.Rounded.Close, contentDescription = "Clear target app", modifier = Modifier.size(16.dp))
                                    }
                                }
                            }
                        }

                        if (url.isNotBlank() || targetPackage.isNotBlank() || targetActivity.isNotBlank()) {
                            Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                Text("Open link in", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant, fontWeight = FontWeight.SemiBold)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(999.dp))
                                        .background(scheme.surfaceContainerHigh)
                                        .padding(4.dp),
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    openModes.forEach { (modeId, label) ->
                                        val active = openMode == modeId
                                        Surface(
                                            onClick = { onOpenModeChange(modeId) },
                                            shape = RoundedCornerShape(999.dp),
                                            color = if (active) scheme.primary else Color.Transparent,
                                            contentColor = if (active) scheme.onPrimary else scheme.onSurfaceVariant,
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Box(modifier = Modifier.padding(vertical = 7.dp), contentAlignment = Alignment.Center) {
                                                Text(
                                                    label,
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontWeight = FontWeight.SemiBold,
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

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
                                Text("Layout", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant, fontWeight = FontWeight.SemiBold)
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    items(layoutOptions) { (modeId, modeLabel) ->
                                        val selected = layoutHint == modeId
                                        Surface(
                                            onClick = { onLayoutHintSelect(modeId) },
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
                                                Text(modeLabel, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                                            }
                                        }
                                    }
                                }
                            }

                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text("Surface finish", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant, fontWeight = FontWeight.SemiBold)
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    items(finishOptions) { (fId, fLabel) ->
                                        val selected = finishHint == fId
                                        Surface(
                                            onClick = { onFinishHintSelect(fId) },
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
                                                Text(fLabel, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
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
                                Text("Image", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant, fontWeight = FontWeight.SemiBold)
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

private fun splitFlashcardText(raw: String): Pair<String, String> {
    for (sep in listOf(" — ", " - ", " | ", ": ")) {
        val idx = raw.indexOf(sep)
        if (idx > 0) return raw.substring(0, idx).trim() to raw.substring(idx + sep.length).trim()
    }
    return raw to ""
}

private fun formatOffsetTime(offsetMinutes: Int): Pair<String, String> {
    val now = Date()
    val tz = if (offsetMinutes == 0) {
        TimeZone.getDefault()
    } else {
        java.util.SimpleTimeZone(offsetMinutes * 60_000, "CUSTOM")
    }
    val timeFmt = SimpleDateFormat("HH:mm", Locale.getDefault()).apply { timeZone = tz }
    val dateFmt = SimpleDateFormat("EEE, MMM d", Locale.getDefault()).apply { timeZone = tz }
    return timeFmt.format(now) to dateFmt.format(now)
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
    val accentColor by animateColorAsState(targetValue = targetAccent, animationSpec = colorSpring, label = "widgetAccent")
    val onAccentColor by animateColorAsState(targetValue = targetOnAccent, animationSpec = colorSpring, label = "widgetOnAccent")

    val activeDesign = latest ?: WidgetDesign(
        title = draftPrompt.trim().take(36).ifBlank { "Your widget" },
        subtitle = draftUrl.trim().take(40).ifBlank { "Composable widget" },
        kind = previewKind,
        eyebrow = previewKind.replaceFirstChar { it.uppercase() }
    )
    val attachedBitmap = rememberWidgetBitmap(activeDesign)

    val finish = activeDesign.surfaceFinish.ifBlank { WidgetDesign.finishForVisualStyle(activeDesign.visualStyle) }
    val layoutMode = activeDesign.layoutMode.ifBlank { WidgetDesign.LAYOUT_BENTO_MOSAIC }
    val tileBg = when (finish) {
        WidgetDesign.FINISH_FROSTED -> Color.White.copy(alpha = 0.11f)
        WidgetDesign.FINISH_OBSIDIAN -> accentColor.copy(alpha = 0.18f)
        WidgetDesign.FINISH_DOT_MATRIX -> fgColor.copy(alpha = 0.08f)
        WidgetDesign.FINISH_PAPER -> fgColor.copy(alpha = 0.06f)
        else -> fgColor.copy(alpha = 0.09f)
    }
    val mutedColor = fgColor.copy(alpha = 0.72f)
    val trackColor = fgColor.copy(alpha = 0.14f)

    val sizePreset = activeDesign.sizePreset
    val compact = sizePreset == "2x1"
    val square = sizePreset == "2x2"
    val tall = sizePreset == "4x3"
    val blocks = activeDesign.effectiveBlocks()

    val targetCornerDp = when (activeDesign.cornerStyle) {
        "rounded" -> 28.dp
        "compact" -> 16.dp
        else -> 24.dp
    }
    val cornerDp by animateDpAsState(
        targetValue = targetCornerDp,
        animationSpec = spring(dampingRatio = Spring.DampingRatioLowBouncy, stiffness = Spring.StiffnessMediumLow),
        label = "widgetCorner"
    )

    val surfaceBorder = when (finish) {
        WidgetDesign.FINISH_FROSTED -> BorderStroke(1.5.dp, Color.White.copy(alpha = 0.28f))
        WidgetDesign.FINISH_OBSIDIAN -> BorderStroke(1.4.dp, accentColor.copy(alpha = 0.45f))
        WidgetDesign.FINISH_DOT_MATRIX -> BorderStroke(1.1.dp, fgColor.copy(alpha = 0.22f))
        WidgetDesign.FINISH_PAPER -> BorderStroke(1.dp, fgColor.copy(alpha = 0.18f))
        WidgetDesign.FINISH_MATTE -> BorderStroke(1.dp, fgColor.copy(alpha = 0.12f))
        else -> BorderStroke(1.dp, accentColor.copy(alpha = 0.22f))
    }

    val surfaceBrush = when (finish) {
        WidgetDesign.FINISH_FROSTED -> Brush.linearGradient(listOf(bgColor, bgColor.copy(alpha = 0.90f), accentColor.copy(alpha = 0.16f)))
        WidgetDesign.FINISH_OBSIDIAN -> Brush.linearGradient(listOf(bgColor, accentColor.copy(alpha = 0.18f)))
        else -> null
    }

    @Composable
    fun RenderBlock(block: WidgetBlock, isSecondary: Boolean) {
        when (block.type) {
            WidgetBlock.COUNTDOWN -> {
                val info = WidgetDesign.computeDaysUntil(block.targetDate)
                val daysText = info?.let { if (it.first == 0L) "Today" else "${kotlin.math.abs(it.first)}d" } ?: "Soon"
                val subBadge = info?.second ?: ""
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = if (isSecondary || finish == WidgetDesign.FINISH_LAYERED) tileBg else Color.Transparent,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(if (isSecondary || finish == WidgetDesign.FINISH_LAYERED) 10.dp else 2.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                Icon(Icons.Rounded.CalendarToday, contentDescription = null, tint = accentColor, modifier = Modifier.size(11.dp))
                                Text(
                                    block.targetDate.ifBlank { "Target date" },
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp),
                                    color = accentColor,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1
                                )
                            }
                            Text(
                                block.eventTitle.ifBlank { activeDesign.title },
                                style = if (square) MaterialTheme.typography.titleSmall else MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = fgColor,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            if (block.note.isNotBlank() && !compact) {
                                Text(block.note, style = MaterialTheme.typography.labelSmall, color = mutedColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                        Surface(shape = RoundedCornerShape(14.dp), color = accentColor.copy(alpha = 0.18f), contentColor = accentColor) {
                            Column(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text(daysText, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                                if (subBadge.isNotBlank()) {
                                    Text(subBadge, style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp))
                                }
                            }
                        }
                    }
                }
            }

            WidgetBlock.RING_GAUGE -> {
                val cur = block.current.coerceAtLeast(0)
                val tgt = block.target.coerceAtLeast(1)
                val pct = ((cur * 100f) / tgt).toInt().coerceIn(0, 100)
                val animProg by animateFloatAsState(
                    targetValue = (pct / 100f).coerceIn(0f, 1f),
                    animationSpec = spring(dampingRatio = Spring.DampingRatioLowBouncy, stiffness = Spring.StiffnessMediumLow),
                    label = "ringProg_${block.id}"
                )
                val ringLabel = if (tgt != 100) "$cur/$tgt" else "$pct%"
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = if (layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC) tileBg else Color.Transparent,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    if (square || (layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC && blocks.size > 1)) {
                        Column(
                            modifier = Modifier.padding(8.dp).fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Text(block.label.ifBlank { activeDesign.title }, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, color = fgColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Box(modifier = Modifier.size(62.dp), contentAlignment = Alignment.Center) {
                                CircularProgressIndicator(
                                    progress = { animProg },
                                    modifier = Modifier.fillMaxSize(),
                                    strokeWidth = 6.dp,
                                    color = accentColor,
                                    trackColor = trackColor,
                                    strokeCap = StrokeCap.Round,
                                    gapSize = 0.dp
                                )
                                Text(ringLabel, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = fgColor)
                            }
                            if (!compact) {
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Surface(onClick = { onQuickUpdate(activeDesign.adjustBlockProgress(block.id, -1)) }, shape = RoundedCornerShape(999.dp), color = trackColor, contentColor = fgColor) {
                                        Text("−", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 10.dp, vertical = 3.dp))
                                    }
                                    Surface(onClick = { onQuickUpdate(activeDesign.adjustBlockProgress(block.id, 1)) }, shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                        Text("+${block.step.coerceAtLeast(1)}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
                                    }
                                }
                            }
                        }
                    } else {
                        Row(
                            modifier = Modifier.padding(4.dp).fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(modifier = Modifier.size(if (compact) 46.dp else if (tall) 78.dp else 66.dp), contentAlignment = Alignment.Center) {
                                CircularProgressIndicator(
                                    progress = { animProg },
                                    modifier = Modifier.fillMaxSize(),
                                    strokeWidth = if (compact) 5.dp else 7.dp,
                                    color = accentColor,
                                    trackColor = trackColor,
                                    strokeCap = StrokeCap.Round,
                                    gapSize = 0.dp
                                )
                                Text(ringLabel, style = if (compact) MaterialTheme.typography.labelSmall else MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = fgColor)
                            }
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text(block.label.ifBlank { activeDesign.title }, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis, color = fgColor)
                                if (!compact) {
                                    Text(
                                        if (block.unit.isNotBlank()) "$cur of $tgt ${block.unit}" else "$pct% complete",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = accentColor,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Surface(onClick = { onQuickUpdate(activeDesign.adjustBlockProgress(block.id, -1)) }, shape = RoundedCornerShape(999.dp), color = tileBg, contentColor = fgColor) {
                                            Text("−", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 12.dp, vertical = 3.dp))
                                        }
                                        Surface(onClick = { onQuickUpdate(activeDesign.adjustBlockProgress(block.id, 1)) }, shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                            Text("+${block.step.coerceAtLeast(1)}", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            WidgetBlock.BAR_METER -> {
                val cur = block.current.coerceAtLeast(0)
                val tgt = block.target.coerceAtLeast(1)
                val step = block.step.coerceAtLeast(1)
                val barBmp = remember(cur, tgt, block.segments, trackColor, accentColor) {
                    WidgetVisuals.renderBarMeter(cur, tgt, block.segments, trackColor.toArgb(), accentColor.toArgb(), 320, 24)
                }
                val isNarrowSplit = blocks.size >= 2 && (layoutMode == WidgetDesign.LAYOUT_SPLIT_HERO || layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC)
                Surface(shape = RoundedCornerShape(16.dp), color = tileBg, modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        if (isNarrowSplit) {
                            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text(block.label.ifBlank { activeDesign.title }, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, color = fgColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text("$cur/$tgt ${block.unit}".trim(), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = accentColor, maxLines = 1)
                            }
                        } else {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(block.label.ifBlank { activeDesign.title }, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, color = fgColor, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
                                Text("$cur/$tgt ${block.unit}".trim(), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = accentColor)
                            }
                        }
                        Image(bitmap = barBmp.asImageBitmap(), contentDescription = null, modifier = Modifier.fillMaxWidth().height(10.dp))
                        if (!compact) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Surface(onClick = { onQuickUpdate(activeDesign.adjustBlockProgress(block.id, -1)) }, shape = RoundedCornerShape(999.dp), color = trackColor, contentColor = fgColor) {
                                        Text("−", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 10.dp, vertical = 3.dp))
                                    }
                                    Surface(onClick = { onQuickUpdate(activeDesign.adjustBlockProgress(block.id, 1)) }, shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                        Text("+$step", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
                                    }
                                }
                            }
                        }
                    }
                }
            }

            WidgetBlock.STREAK_DOTS -> {
                val days = block.days.take(7)
                val doneCount = days.count { it.done }
                Surface(shape = RoundedCornerShape(16.dp), color = tileBg, modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(block.label.ifBlank { "Streak" }, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, color = fgColor, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
                            Text("$doneCount/${days.size}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = accentColor)
                        }
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            days.forEachIndexed { dIdx, d ->
                                Surface(
                                    onClick = { onQuickUpdate(activeDesign.toggleStreakDot(block.id, dIdx)) },
                                    shape = RoundedCornerShape(10.dp),
                                    color = if (d.done) accentColor else trackColor,
                                    contentColor = if (d.done) onAccentColor else mutedColor,
                                    modifier = Modifier.weight(1f).height(26.dp)
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Text(d.label, style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp), fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }
                }
            }

            WidgetBlock.CHECKLIST -> {
                val rows = block.items
                val maxRows = when {
                    compact -> 1
                    square -> 3
                    tall -> 4
                    else -> 3
                }
                Column(verticalArrangement = Arrangement.spacedBy(4.dp), modifier = Modifier.fillMaxWidth()) {
                    if (block.label.isNotBlank()) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(block.label, style = MaterialTheme.typography.labelSmall, color = mutedColor, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
                            Text("${rows.count { it.done }}/${rows.size}", style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold)
                        }
                    }
                    rows.take(maxRows).forEachIndexed { idx, row ->
                        Surface(
                            onClick = { onQuickUpdate(activeDesign.toggleBlockChecklistItem(block.id, idx)) },
                            shape = RoundedCornerShape(11.dp),
                            color = tileBg,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = if (square) 8.dp else 10.dp, vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(15.dp)
                                        .clip(RoundedCornerShape(5.dp))
                                        .background(if (row.done) accentColor else mutedColor.copy(alpha = 0.25f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    if (row.done) Icon(Icons.Rounded.Check, contentDescription = null, tint = onAccentColor, modifier = Modifier.size(11.dp))
                                }
                                Text(
                                    row.text,
                                    style = MaterialTheme.typography.bodySmall.copy(
                                        textDecoration = if (row.done) TextDecoration.LineThrough else TextDecoration.None
                                    ),
                                    color = if (row.done) mutedColor else fgColor,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }
            }

            WidgetBlock.FLASHCARD -> {
                val entries = block.entries.ifEmpty { listOf(activeDesign.title) }
                val idx = block.activeIndex.coerceIn(0, entries.lastIndex)
                val (front, back) = splitFlashcardText(entries[idx])
                Surface(shape = RoundedCornerShape(16.dp), color = tileBg, modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(11.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(block.label.ifBlank { activeDesign.title }, style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp), color = accentColor, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
                            Surface(shape = RoundedCornerShape(999.dp), color = trackColor, contentColor = fgColor) {
                                Text("${idx + 1}/${entries.size}", style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp), fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp))
                            }
                        }
                        Text(front, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = fgColor, maxLines = 2, overflow = TextOverflow.Ellipsis)
                        if (back.isNotBlank()) {
                            Text(back, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 2, overflow = TextOverflow.Ellipsis)
                        }
                        if (entries.size > 1 && !compact) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                                Surface(onClick = { onQuickUpdate(activeDesign.cycleFlashcard(block.id, 1)) }, shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                    Text("${block.ctaLabel.ifBlank { "Next" }} ›", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp))
                                }
                            }
                        }
                    }
                }
            }

            WidgetBlock.LIVE_CLOCK -> {
                val (timeTxt, dateTxt) = remember(block.offsetMinutes) { formatOffsetTime(block.offsetMinutes) }
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = if (layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC || blocks.size > 1) tileBg else Color.Transparent,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(if (blocks.size > 1 || layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC) 10.dp else 2.dp),
                        verticalArrangement = Arrangement.spacedBy(2.dp)
                    ) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                Icon(Icons.Rounded.Schedule, contentDescription = null, tint = mutedColor, modifier = Modifier.size(12.dp))
                                Text(block.cityLabel.ifBlank { "Local" }, style = MaterialTheme.typography.labelSmall, color = mutedColor, fontWeight = FontWeight.SemiBold, maxLines = 1)
                            }
                            if (block.badgeText.isNotBlank() && !compact) {
                                Surface(shape = RoundedCornerShape(999.dp), color = trackColor, contentColor = accentColor) {
                                    Text(block.badgeText, style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp), fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp))
                                }
                            }
                        }
                        Text(
                            timeTxt,
                            style = (if (compact) MaterialTheme.typography.headlineSmall else if (blocks.size > 1) MaterialTheme.typography.headlineMedium else MaterialTheme.typography.displaySmall).copy(fontWeight = FontWeight.Bold),
                            color = accentColor
                        )
                        Text(dateTxt, style = MaterialTheme.typography.labelSmall, color = mutedColor)
                    }
                }
            }

            WidgetBlock.HERO_STAT -> {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp), modifier = Modifier.fillMaxWidth()) {
                    Text(block.label.ifBlank { activeDesign.title }, style = MaterialTheme.typography.labelSmall, color = mutedColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    Text(
                        block.value.ifBlank { activeDesign.metricValue.ifBlank { "—" } },
                        style = (if (compact) MaterialTheme.typography.headlineSmall else if (tall) MaterialTheme.typography.displaySmall else MaterialTheme.typography.headlineLarge).copy(fontWeight = FontWeight.Bold),
                        color = accentColor,
                        maxLines = 1
                    )
                    val cap = block.caption.ifBlank { activeDesign.metricLabel }
                    if (cap.isNotBlank() && !compact) {
                        Text(cap, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }

            WidgetBlock.SPARKLINE -> {
                val pts = block.points.ifEmpty { activeDesign.sparkline }
                if (pts.size >= 2) {
                    val sparkBmp = remember(pts, accentColor) {
                        WidgetVisuals.renderSparkline(pts, accentColor.toArgb(), 320, 76)
                    }
                    Surface(shape = RoundedCornerShape(16.dp), color = tileBg, modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(9.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Image(bitmap = sparkBmp.asImageBitmap(), contentDescription = null, contentScale = ContentScale.FillWidth, modifier = Modifier.fillMaxWidth().height(if (tall) 52.dp else 38.dp))
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(block.label.ifBlank { "Trend" }, style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp), color = mutedColor)
                                Text(activeDesign.lastUpdated.ifBlank { "${pts.size} pts" }, style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp), color = mutedColor)
                            }
                        }
                    }
                }
            }

            WidgetBlock.ACTION_TILES -> {
                val chips = block.tiles.ifEmpty { activeDesign.actions }.take(if (square || compact) 2 else 4)
                Column(verticalArrangement = Arrangement.spacedBy(5.dp), modifier = Modifier.fillMaxWidth()) {
                    if (block.label.isNotBlank()) {
                        Text(block.label, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis, color = fgColor)
                    }
                    val rows = if (square || chips.size == 1) chips.map { listOf(it) } else chips.chunked(2)
                    rows.forEachIndexed { rIdx, pair ->
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                            pair.forEachIndexed { cIdx, tile ->
                                val highlighted = rIdx == 0 && cIdx == 0 && finish == WidgetDesign.FINISH_OBSIDIAN
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (highlighted) accentColor else tileBg,
                                    contentColor = if (highlighted) onAccentColor else fgColor,
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text("${tile.label} ↗", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp))
                                }
                            }
                        }
                    }
                }
            }

            WidgetBlock.MEDIA_CARD -> {
                val isNarrowSplit = blocks.size >= 2 && (layoutMode == WidgetDesign.LAYOUT_SPLIT_HERO || layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC)
                val badge = block.badge.ifBlank { activeDesign.buttonLabel }
                val sub = block.subtitle.ifBlank { activeDesign.subtitle }
                if (isNarrowSplit && !compact && !square) {
                    Surface(shape = RoundedCornerShape(16.dp), color = tileBg, modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                if (attachedBitmap != null) {
                                    Image(
                                        bitmap = attachedBitmap.asImageBitmap(),
                                        contentDescription = activeDesign.title,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier.size(40.dp).clip(RoundedCornerShape(10.dp))
                                    )
                                }
                                if (badge.isNotBlank()) {
                                    Surface(shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                        Text(badge.uppercase(), style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp), fontWeight = FontWeight.Bold, maxLines = 1, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                                    }
                                }
                            }
                            Text(block.label.ifBlank { activeDesign.title }, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis, color = fgColor)
                            if (sub.isNotBlank()) {
                                Text(sub, style = MaterialTheme.typography.bodySmall.copy(fontSize = 10.sp), color = mutedColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                } else {
                    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        if (attachedBitmap != null) {
                            Image(
                                bitmap = attachedBitmap.asImageBitmap(),
                                contentDescription = activeDesign.title,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.size(if (compact) 40.dp else if (tall) 68.dp else 52.dp).clip(RoundedCornerShape(12.dp))
                            )
                        }
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(block.label.ifBlank { activeDesign.title }, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis, color = fgColor)
                            if (sub.isNotBlank() && !compact) {
                                Text(sub, style = MaterialTheme.typography.bodySmall, color = mutedColor, maxLines = 2, overflow = TextOverflow.Ellipsis)
                            }
                        }
                        if (!square && badge.isNotBlank()) {
                            Surface(shape = RoundedCornerShape(999.dp), color = accentColor, contentColor = onAccentColor) {
                                Text(badge, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 11.dp, vertical = 5.dp))
                            }
                        }
                    }
                }
            }

            else -> {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = if (blocks.size > 1 || layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC) tileBg else Color.Transparent,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(if (blocks.size > 1 || layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC) 10.dp else 2.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(block.text.ifBlank { activeDesign.subtitle.ifBlank { activeDesign.title } }, style = MaterialTheme.typography.bodyMedium, color = fgColor, maxLines = if (tall) 3 else 2, overflow = TextOverflow.Ellipsis)
                        if (block.author.isNotBlank() && !compact) {
                            Text("— ${block.author}", style = MaterialTheme.typography.labelSmall, color = accentColor, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }
        }
    }

    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
        Surface(
            shape = RoundedCornerShape(cornerDp),
            color = bgColor,
            contentColor = fgColor,
            border = surfaceBorder,
            modifier = (if (square) Modifier.width(196.dp) else Modifier.fillMaxWidth())
                .animateContentSize(
                    animationSpec = spring(dampingRatio = Spring.DampingRatioLowBouncy, stiffness = Spring.StiffnessMediumLow)
                )
        ) {
            Box(
                modifier = Modifier
                    .then(if (surfaceBrush != null) Modifier.background(surfaceBrush) else Modifier)
                    .then(
                        if (finish == WidgetDesign.FINISH_DOT_MATRIX) {
                            Modifier.drawBehind {
                                val stepPx = 11.dp.toPx()
                                val radiusPx = 1.1.dp.toPx()
                                val dotColor = fgColor.copy(alpha = 0.12f)
                                var y = stepPx * 0.6f
                                while (y < size.height) {
                                    var x = stepPx * 0.6f
                                    while (x < size.width) {
                                        drawCircle(color = dotColor, radius = radiusPx, center = Offset(x, y))
                                        x += stepPx
                                    }
                                    y += stepPx
                                }
                            }
                        } else {
                            Modifier
                        }
                    )
            ) {
                Column(
                    modifier = Modifier.padding(if (compact) 10.dp else if (square) 12.dp else 14.dp),
                    verticalArrangement = Arrangement.spacedBy(if (compact) 4.dp else 8.dp)
                ) {
                    val targetChip = activeDesign.describeTarget()
                    if (!compact && (activeDesign.eyebrow.isNotBlank() || targetChip.isNotBlank() || (activeDesign.liveSource != WidgetDesign.LIVE_NONE && latest != null))) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                modifier = Modifier.weight(1f, fill = false)
                            ) {
                                if (activeDesign.eyebrow.isNotBlank()) {
                                    if (finish == WidgetDesign.FINISH_DOT_MATRIX) {
                                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                            Box(modifier = Modifier.size(6.dp).clip(CircleShape).background(accentColor))
                                            Text(
                                                activeDesign.eyebrow.uppercase(),
                                                style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace, letterSpacing = 1.sp),
                                                color = fgColor,
                                                fontWeight = FontWeight.Bold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    } else {
                                        Surface(shape = RoundedCornerShape(999.dp), color = accentColor.copy(alpha = 0.18f), contentColor = accentColor) {
                                            Text(
                                                activeDesign.eyebrow,
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.SemiBold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                                            )
                                        }
                                    }
                                } else if (targetChip.isNotBlank()) {
                                    Surface(shape = RoundedCornerShape(999.dp), color = tileBg, contentColor = accentColor) {
                                        Text(
                                            targetChip,
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.SemiBold,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                                        )
                                    }
                                }
                            }
                            if (activeDesign.liveSource != WidgetDesign.LIVE_NONE && latest != null) {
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
                                            Text(activeDesign.lastUpdated.ifBlank { "Sync" }, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                                        }
                                    }
                                }
                            } else if (activeDesign.eyebrow.isNotBlank() && targetChip.isNotBlank() && !square) {
                                Text(
                                    targetChip,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = mutedColor,
                                    fontWeight = FontWeight.Medium,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }

                    AnimatedContent(
                        targetState = Triple(activeDesign.id, layoutMode, sizePreset),
                        label = "widgetSwitch",
                        transitionSpec = {
                            val enter = fadeIn(animationSpec = tween(220)) + scaleIn(
                                initialScale = 0.95f,
                                animationSpec = spring(dampingRatio = Spring.DampingRatioLowBouncy, stiffness = Spring.StiffnessMediumLow)
                            )
                            val exit = fadeOut(animationSpec = tween(140))
                            (enter togetherWith exit).using(SizeTransform(clip = false))
                        }
                    ) { (_, _, _) ->
                        if (compact || layoutMode == WidgetDesign.LAYOUT_COMPACT_BAR || square) {
                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                blocks.firstOrNull()?.let { RenderBlock(it, false) }
                            }
                        } else if (blocks.size >= 2 && (layoutMode == WidgetDesign.LAYOUT_SPLIT_HERO || layoutMode == WidgetDesign.LAYOUT_BENTO_MOSAIC)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(modifier = Modifier.weight(1f)) {
                                    RenderBlock(blocks[0], false)
                                }
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    blocks.drop(1).take(if (tall) 2 else 1).forEach { blk ->
                                        RenderBlock(blk, true)
                                    }
                                }
                            }
                        } else {
                            Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
                                blocks.take(if (tall) 3 else 2).forEachIndexed { idx, blk ->
                                    RenderBlock(blk, idx > 0)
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
    onTestLaunch: (WidgetDesign) -> Unit,
    onPin: (WidgetDesign) -> Unit,
    onDuplicate: (WidgetDesign) -> Unit,
    onNewWidget: () -> Unit,
    onDelete: (WidgetDesign) -> Unit,
    onClearAll: () -> Unit,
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
                    onTestLaunch = { onTestLaunch(activeEditor) },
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
                        "Generate a new AI widget or load the 5 AI test widgets.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = scheme.onSurfaceVariant
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = onNewWidget,
                            shape = RoundedCornerShape(999.dp)
                        ) {
                            Text("Generate", fontWeight = FontWeight.SemiBold)
                        }
                        FilledTonalButton(
                            onClick = onRestoreExamples,
                            shape = RoundedCornerShape(999.dp)
                        ) {
                            Text("Load 5 AI widgets", fontWeight = FontWeight.SemiBold)
                        }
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
                    "${designs.size} ${if (designs.size == 1) "widget" else "widgets"}",
                    style = MaterialTheme.typography.labelLarge,
                    color = scheme.onSurfaceVariant,
                    fontWeight = FontWeight.SemiBold
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(
                        onClick = onClearAll,
                        shape = RoundedCornerShape(999.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
                        modifier = Modifier.height(34.dp)
                    ) {
                        Icon(Icons.Rounded.DeleteOutline, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Clear", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                    }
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
                                "${design.sizePreset} · ${surfaceFinishLabel(design.surfaceFinish)} · ${design.effectiveBlocks().size} ${if (design.effectiveBlocks().size == 1) "block" else "blocks"}",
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
    onTestLaunch: () -> Unit,
    onApply: () -> Unit,
    onCancel: () -> Unit
) {
    val scheme = MaterialTheme.colorScheme
    var showAppPicker by remember { mutableStateOf(false) }
    var showAppearance by remember(design.id) { mutableStateOf(false) }

    if (showAppPicker) {
        InstalledAppPickerDialog(
            selectedPackage = design.targetPackage,
            onDismiss = { showAppPicker = false },
            onSelect = { pkg, appName, activity, shortcutLabel, exampleUri ->
                val nextUrl = if (!exampleUri.isNullOrBlank() && (design.url.isBlank() || exampleUri.startsWith("intent:", ignoreCase = true))) {
                    exampleUri
                } else if (pkg.isBlank() && activity.isBlank() && design.url.startsWith("intent:", ignoreCase = true)) {
                    ""
                } else {
                    design.url
                }
                val nextMode = when {
                    (pkg.isNotBlank() || activity.isNotBlank()) && design.openMode == WidgetDesign.OPEN_AUTO -> WidgetDesign.OPEN_APP
                    pkg.isBlank() && activity.isBlank() && design.openMode == WidgetDesign.OPEN_APP && WidgetDesign.isWebUrl(WidgetDesign.normalizeTargetUri(nextUrl)) -> WidgetDesign.OPEN_AUTO
                    else -> design.openMode
                }
                onChange(
                    design.copy(
                        targetPackage = pkg,
                        targetAppName = appName,
                        targetActivity = activity,
                        targetShortcutLabel = shortcutLabel,
                        url = nextUrl,
                        openMode = nextMode
                    )
                )
                showAppPicker = false
            }
        )
    }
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
    val targetLabel = design.describeTarget()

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
                Text(
                    "${design.sizePreset} · ${surfaceFinishLabel(design.surfaceFinish)}",
                    style = MaterialTheme.typography.labelSmall,
                    color = scheme.primary,
                    fontWeight = FontWeight.SemiBold
                )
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
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "Widget entries",
                            style = MaterialTheme.typography.labelMedium,
                            color = scheme.primary,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            "Unique to this widget",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant
                        )
                    }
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
                                val isOffset = prop.propKey == "offsetMinutes"
                                val stepDelta = if (isOffset) 30 else 1
                                val minAllowed = when {
                                    isOffset -> -720
                                    prop.propKey == "target" || prop.propKey == "step" -> 1
                                    else -> 0
                                }
                                val maxAllowed = if (isOffset) 840 else 100000
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(prop.label, style = MaterialTheme.typography.bodySmall, color = scheme.onSurface, modifier = Modifier.weight(1f))
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Surface(
                                            onClick = {
                                                onChange(design.applyCustomProp(prop.key, (num - stepDelta).coerceIn(minAllowed, maxAllowed).toString()))
                                            },
                                            shape = CircleShape,
                                            color = scheme.surfaceContainerHigh,
                                            contentColor = scheme.onSurface
                                        ) {
                                            Icon(Icons.Rounded.Remove, contentDescription = "Decrease", modifier = Modifier.padding(6.dp).size(15.dp))
                                        }
                                        Text(num.toString(), style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold, color = scheme.onSurface)
                                        Surface(
                                            onClick = {
                                                onChange(design.applyCustomProp(prop.key, (num + stepDelta).coerceIn(minAllowed, maxAllowed).toString()))
                                            },
                                            shape = CircleShape,
                                            color = scheme.primaryContainer,
                                            contentColor = scheme.onPrimaryContainer
                                        ) {
                                            Icon(Icons.Rounded.Add, contentDescription = "Increase", modifier = Modifier.padding(6.dp).size(15.dp))
                                        }
                                    }
                                }
                            }
                            CustomProperty.TYPE_DATE -> {
                                TextField(
                                    value = prop.value,
                                    onValueChange = { onChange(design.applyCustomProp(prop.key, it.take(10))) },
                                    label = { Text("${prop.label} (YYYY-MM-DD)", fontSize = 11.sp) },
                                    leadingIcon = { Icon(Icons.Rounded.CalendarToday, contentDescription = null, modifier = Modifier.size(16.dp)) },
                                    placeholder = { Text("2027-03-28", fontSize = 12.sp) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(14.dp),
                                    colors = fieldColors,
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                            CustomProperty.TYPE_MULTILINE -> {
                                TextField(
                                    value = prop.value,
                                    onValueChange = { onChange(design.applyCustomProp(prop.key, it.take(600))) },
                                    label = { Text(prop.label, fontSize = 11.sp) },
                                    minLines = 3,
                                    maxLines = 5,
                                    shape = RoundedCornerShape(14.dp),
                                    colors = fieldColors,
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                            else -> {
                                TextField(
                                    value = prop.value,
                                    onValueChange = { onChange(design.applyCustomProp(prop.key, it.take(120))) },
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

            if (targetLabel.isNotBlank()) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = scheme.surfaceContainerHigh.copy(alpha = 0.6f),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "Opens: $targetLabel",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f)
                        )
                        Surface(
                            onClick = onTestLaunch,
                            shape = RoundedCornerShape(999.dp),
                            color = scheme.primaryContainer,
                            contentColor = scheme.onPrimaryContainer
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Icon(Icons.Rounded.OpenInNew, contentDescription = null, modifier = Modifier.size(13.dp))
                                Text("Test", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }

            // Collapsible generic appearance, layout & destination drawer
            Surface(
                onClick = { showAppearance = !showAppearance },
                shape = RoundedCornerShape(14.dp),
                color = scheme.surfaceContainerHigh
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(1.dp), modifier = Modifier.weight(1f)) {
                        Text(
                            "Appearance, layout & size",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = scheme.onSurface
                        )
                        Text(
                            "${design.sizePreset} · ${layoutModeLabel(design.layoutMode)} · ${surfaceFinishLabel(design.surfaceFinish)}",
                            style = MaterialTheme.typography.labelSmall,
                            color = scheme.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    Icon(
                        if (showAppearance) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore,
                        contentDescription = null,
                        tint = scheme.onSurfaceVariant,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }

            AnimatedVisibility(
                visible = showAppearance,
                enter = expandVertically(
                    animationSpec = spring(dampingRatio = Spring.DampingRatioLowBouncy, stiffness = Spring.StiffnessMediumLow)
                ) + fadeIn(animationSpec = tween(180)),
                exit = shrinkVertically(animationSpec = tween(160)) + fadeOut(animationSpec = tween(120))
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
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
                        label = { Text("Header title", fontSize = 11.sp) },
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

                    // Destination & open-mode controls
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(18.dp))
                            .background(scheme.surfaceContainerHigh.copy(alpha = 0.55f))
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            "Destination & open behavior",
                            style = MaterialTheme.typography.labelMedium,
                            color = scheme.primary,
                            fontWeight = FontWeight.SemiBold
                        )
                        TextField(
                            value = design.url,
                            onValueChange = { onChange(design.copy(url = it.take(1024))) },
                            label = { Text("Link or app deep link URI", fontSize = 11.sp) },
                            placeholder = { Text("Optional — or pick an app / in-app shortcut below", fontSize = 12.sp) },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            colors = fieldColors,
                            modifier = Modifier.fillMaxWidth()
                        )
                        val appButtonLabel = buildString {
                            val base = design.targetAppName.ifBlank { design.targetPackage }
                            val scr = design.targetShortcutLabel.ifBlank {
                                design.targetActivity.substringAfterLast('.').substringAfterLast('$')
                            }
                            if (base.isBlank() && scr.isBlank()) {
                                append("Pick app or in-app shortcut")
                            } else if (base.isNotBlank() && scr.isNotBlank()) {
                                append("$base · $scr")
                            } else {
                                append(base.ifBlank { scr })
                            }
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            FilledTonalButton(
                                onClick = { showAppPicker = true },
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.filledTonalButtonColors(
                                    containerColor = if (design.targetPackage.isNotBlank() || design.targetActivity.isNotBlank()) scheme.primaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (design.targetPackage.isNotBlank() || design.targetActivity.isNotBlank()) scheme.onPrimaryContainer else scheme.onSurface
                                ),
                                modifier = Modifier.weight(1f).height(42.dp)
                            ) {
                                Icon(
                                    if (design.targetShortcutLabel.isNotBlank() || design.targetActivity.isNotBlank()) Icons.Rounded.Bolt else Icons.Rounded.Apps,
                                    contentDescription = null,
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(Modifier.width(6.dp))
                                Text(appButtonLabel, maxLines = 1, overflow = TextOverflow.Ellipsis, fontWeight = FontWeight.SemiBold)
                            }
                            if (design.targetPackage.isNotBlank() || design.targetActivity.isNotBlank() || design.targetShortcutLabel.isNotBlank()) {
                                IconButton(
                                    onClick = {
                                        onChange(
                                            design.copy(
                                                targetPackage = "",
                                                targetAppName = "",
                                                targetActivity = "",
                                                targetShortcutLabel = ""
                                            )
                                        )
                                    },
                                    modifier = Modifier.size(36.dp)
                                ) {
                                    Icon(Icons.Rounded.Close, contentDescription = "Clear app", modifier = Modifier.size(17.dp))
                                }
                            }
                        }
                        val openModeChoices = listOf(
                            WidgetDesign.OPEN_AUTO to "Auto",
                            WidgetDesign.OPEN_BROWSER to "Default browser",
                            WidgetDesign.OPEN_APP to "Installed app"
                        )
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(999.dp))
                                .background(scheme.surfaceContainerHigh)
                                .padding(4.dp),
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            openModeChoices.forEach { (id, label) ->
                                val active = design.openMode == id
                                Surface(
                                    onClick = { onChange(design.copy(openMode = id)) },
                                    shape = RoundedCornerShape(999.dp),
                                    color = if (active) scheme.primary else Color.Transparent,
                                    contentColor = if (active) scheme.onPrimary else scheme.onSurfaceVariant,
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Box(modifier = Modifier.padding(vertical = 7.dp), contentAlignment = Alignment.Center) {
                                        Text(label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    }
                                }
                            }
                        }
                    }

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

                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Layout", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(LAYOUT_MODE_OPTIONS) { (id, label) ->
                                val active = design.layoutMode == id
                                Surface(
                                    onClick = { onChange(design.copy(layoutMode = id)) },
                                    shape = RoundedCornerShape(999.dp),
                                    color = if (active) scheme.secondaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (active) scheme.onSecondaryContainer else scheme.onSurfaceVariant
                                ) {
                                    Text(label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp))
                                }
                            }
                        }
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Surface finish", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(SURFACE_FINISH_OPTIONS) { (id, label) ->
                                val active = design.surfaceFinish == id
                                Surface(
                                    onClick = {
                                        onChange(design.copy(surfaceFinish = id, visualStyle = WidgetDesign.visualStyleForFinish(id)))
                                    },
                                    shape = RoundedCornerShape(999.dp),
                                    color = if (active) scheme.secondaryContainer else scheme.surfaceContainerHigh,
                                    contentColor = if (active) scheme.onSecondaryContainer else scheme.onSurfaceVariant
                                ) {
                                    Text(label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp))
                                }
                            }
                        }
                    }

                    val feedOptions = listOf(
                        WidgetDesign.LIVE_NONE to "Manual",
                        WidgetDesign.LIVE_WEATHER to "Weather",
                        WidgetDesign.LIVE_CRYPTO to "BTC",
                        WidgetDesign.LIVE_FX to "EUR/USD",
                        WidgetDesign.LIVE_QUOTE to "Quote"
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Live data feed", style = MaterialTheme.typography.labelSmall, color = scheme.onSurfaceVariant)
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
                                label = { Text("Weather city", fontSize = 11.sp) },
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp),
                                colors = fieldColors,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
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
private fun InstalledAppPickerDialog(
    selectedPackage: String,
    onDismiss: () -> Unit,
    onSelect: (
        packageName: String,
        appName: String,
        activityName: String,
        shortcutLabel: String,
        suggestedUri: String?
    ) -> Unit
) {
    val context = LocalContext.current
    val scheme = MaterialTheme.colorScheme
    var query by remember { mutableStateOf("") }
    var pickerTab by remember { mutableIntStateOf(0) } // 0 = Apps & screens, 1 = Shortcut pickers
    var apps by remember { mutableStateOf<List<InstalledAppInfo>?>(null) }
    var shortcutProviders by remember { mutableStateOf<List<ShortcutProviderInfo>?>(null) }
    var inspectingApp by remember { mutableStateOf<InstalledAppInfo?>(null) }
    var appScreens by remember { mutableStateOf<List<InAppScreenInfo>?>(null) }
    var pendingShortcutApp by remember { mutableStateOf<Pair<String, String>?>(null) }

    val shortcutLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val fallbackPkg = pendingShortcutApp?.first.orEmpty()
            val parsed = LinkLauncher.parseShortcutResult(result.data, fallbackPkg)
            if (parsed != null) {
                val chosenAppName = pendingShortcutApp?.second?.takeIf { it.isNotBlank() }
                    ?: parsed.packageName
                onSelect(
                    parsed.packageName.ifBlank { fallbackPkg },
                    chosenAppName,
                    "",
                    parsed.shortcutLabel,
                    parsed.shortcutUri
                )
            }
        }
        pendingShortcutApp = null
    }

    LaunchedEffect(Unit) {
        apps = withContext(Dispatchers.IO) { LinkLauncher.loadInstalledApps(context) }
        shortcutProviders = withContext(Dispatchers.IO) { LinkLauncher.loadShortcutProviders(context) }
    }

    LaunchedEffect(inspectingApp?.packageName) {
        val target = inspectingApp
        appScreens = if (target == null) {
            null
        } else {
            withContext(Dispatchers.IO) { LinkLauncher.loadInAppScreens(context, target.packageName) }
        }
    }

    val loadedApps = apps
    val loadedShortcuts = shortcutProviders
    val filteredApps = remember(loadedApps, query) {
        val list = loadedApps.orEmpty()
        val q = query.trim().lowercase()
        if (q.isBlank()) list
        else list.filter { it.appName.lowercase().contains(q) || it.packageName.lowercase().contains(q) }
    }
    val filteredShortcuts = remember(loadedShortcuts, query) {
        val list = loadedShortcuts.orEmpty()
        val q = query.trim().lowercase()
        if (q.isBlank()) list
        else list.filter {
            it.appName.lowercase().contains(q) ||
                it.shortcutLabel.lowercase().contains(q) ||
                it.packageName.lowercase().contains(q)
        }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            val currentApp = inspectingApp
            if (currentApp != null) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    IconButton(
                        onClick = { inspectingApp = null; query = "" },
                        modifier = Modifier.size(32.dp)
                    ) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back to apps")
                    }
                    Text(
                        "Screens in ${currentApp.appName}",
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            } else {
                Text("Apps & in-app shortcuts")
            }
        },
        text = {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                val currentApp = inspectingApp
                if (currentApp == null) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(999.dp))
                            .background(scheme.surfaceContainerHigh)
                            .padding(4.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        listOf("Installed apps", "In-app shortcuts").forEachIndexed { idx, label ->
                            val active = pickerTab == idx
                            Surface(
                                onClick = { pickerTab = idx },
                                shape = RoundedCornerShape(999.dp),
                                color = if (active) scheme.primary else Color.Transparent,
                                contentColor = if (active) scheme.onPrimary else scheme.onSurfaceVariant,
                                modifier = Modifier.weight(1f)
                            ) {
                                Box(modifier = Modifier.padding(vertical = 7.dp), contentAlignment = Alignment.Center) {
                                    Text(label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                                }
                            }
                        }
                    }
                }

                TextField(
                    value = query,
                    onValueChange = { query = it },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, modifier = Modifier.size(18.dp)) },
                    placeholder = {
                        Text(
                            if (currentApp != null) "Filter screens inside ${currentApp.appName}…"
                            else if (pickerTab == 1) "Search shortcut pickers (Settings, Chats, Drive)…"
                            else "Search installed apps or package name…",
                            fontSize = 13.sp
                        )
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = TextFieldDefaults.colors(
                        focusedContainerColor = scheme.surfaceContainerHigh,
                        unfocusedContainerColor = scheme.surfaceContainerHigh,
                        focusedIndicatorColor = Color.Transparent,
                        unfocusedIndicatorColor = Color.Transparent
                    ),
                    modifier = Modifier.fillMaxWidth()
                )

                if (currentApp != null) {
                    val screens = appScreens
                    val filteredScreens = remember(screens, query) {
                        val list = screens.orEmpty()
                        val q = query.trim().lowercase()
                        if (q.isBlank()) list
                        else list.filter { it.label.lowercase().contains(q) || it.activityName.lowercase().contains(q) }
                    }
                    Surface(
                        onClick = { onSelect(currentApp.packageName, currentApp.appName, "", "", null) },
                        shape = RoundedCornerShape(12.dp),
                        color = scheme.primaryContainer.copy(alpha = 0.72f),
                        contentColor = scheme.onPrimaryContainer,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text("Open ${currentApp.appName} home screen", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                            Icon(Icons.Rounded.OpenInNew, contentDescription = null, modifier = Modifier.size(15.dp))
                        }
                    }
                    if (screens == null) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(vertical = 18.dp),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            CircularProgressIndicator(modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
                            Spacer(Modifier.width(8.dp))
                            Text("Scanning in-app screens…", style = MaterialTheme.typography.bodySmall)
                        }
                    } else if (filteredScreens.isEmpty()) {
                        Text(
                            "This app does not expose internal screens or shortcut pickers. You can still select the app above.",
                            style = MaterialTheme.typography.bodySmall,
                            color = scheme.onSurfaceVariant,
                            modifier = Modifier.padding(vertical = 10.dp)
                        )
                    } else {
                        LazyColumn(
                            modifier = Modifier.fillMaxWidth().heightIn(max = 270.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            items(filteredScreens, key = { it.activityName + it.isShortcutPicker }) { scr ->
                                Surface(
                                    onClick = {
                                        if (scr.isShortcutPicker) {
                                            pendingShortcutApp = currentApp.packageName to currentApp.appName
                                            runCatching {
                                                shortcutLauncher.launch(
                                                    LinkLauncher.buildCreateShortcutIntent(currentApp.packageName, scr.activityName)
                                                )
                                            }
                                        } else {
                                            onSelect(currentApp.packageName, currentApp.appName, scr.activityName, scr.label, null)
                                        }
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (scr.isShortcutPicker) scheme.secondaryContainer else scheme.surfaceContainerLow,
                                    border = BorderStroke(1.dp, scheme.outlineVariant.copy(alpha = 0.45f)),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 11.dp, vertical = 9.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        Icon(
                                            if (scr.isShortcutPicker) Icons.Rounded.Bolt else Icons.Rounded.OpenInNew,
                                            contentDescription = null,
                                            tint = scheme.primary,
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                if (scr.isShortcutPicker) "Pick from app menu: ${scr.label}" else scr.label,
                                                style = MaterialTheme.typography.labelMedium,
                                                fontWeight = FontWeight.SemiBold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                scr.activityName.substringAfterLast('.'),
                                                style = MaterialTheme.typography.labelSmall,
                                                color = scheme.onSurfaceVariant,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                } else if (pickerTab == 1) {
                    if (loadedShortcuts == null) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(vertical = 20.dp),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            CircularProgressIndicator(modifier = Modifier.size(22.dp), strokeWidth = 2.2.dp)
                            Spacer(Modifier.width(10.dp))
                            Text("Finding shortcut pickers…", style = MaterialTheme.typography.bodySmall)
                        }
                    } else if (filteredShortcuts.isEmpty()) {
                        Text(
                            "No Android shortcut providers matched. Try the Installed apps tab and tap Screens on any app.",
                            style = MaterialTheme.typography.bodySmall,
                            color = scheme.onSurfaceVariant,
                            modifier = Modifier.padding(vertical = 12.dp)
                        )
                    } else {
                        LazyColumn(
                            modifier = Modifier.fillMaxWidth().heightIn(max = 310.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            items(filteredShortcuts, key = { "${it.packageName}/${it.activityName}" }) { provider ->
                                Surface(
                                    onClick = {
                                        pendingShortcutApp = provider.packageName to provider.appName
                                        runCatching {
                                            shortcutLauncher.launch(
                                                LinkLauncher.buildCreateShortcutIntent(provider.packageName, provider.activityName)
                                            )
                                        }
                                    },
                                    shape = RoundedCornerShape(14.dp),
                                    color = scheme.surfaceContainerLow,
                                    border = BorderStroke(1.dp, scheme.outlineVariant.copy(alpha = 0.45f)),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 9.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        if (provider.icon != null) {
                                            Image(
                                                bitmap = provider.icon.asImageBitmap(),
                                                contentDescription = provider.shortcutLabel,
                                                modifier = Modifier.size(34.dp).clip(RoundedCornerShape(9.dp))
                                            )
                                        } else {
                                            Box(
                                                modifier = Modifier
                                                    .size(34.dp)
                                                    .clip(RoundedCornerShape(9.dp))
                                                    .background(scheme.secondaryContainer),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Icon(Icons.Rounded.Bolt, contentDescription = null, modifier = Modifier.size(18.dp))
                                            }
                                        }
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                provider.shortcutLabel,
                                                style = MaterialTheme.typography.labelLarge,
                                                fontWeight = FontWeight.SemiBold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                provider.appName,
                                                style = MaterialTheme.typography.labelSmall,
                                                color = scheme.onSurfaceVariant,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                        Icon(Icons.Rounded.Bolt, contentDescription = null, tint = scheme.primary, modifier = Modifier.size(16.dp))
                                    }
                                }
                            }
                        }
                    }
                } else if (loadedApps == null) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 20.dp),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        CircularProgressIndicator(modifier = Modifier.size(22.dp), strokeWidth = 2.2.dp)
                        Spacer(Modifier.width(10.dp))
                        Text("Loading installed apps…", style = MaterialTheme.typography.bodySmall)
                    }
                } else if (filteredApps.isEmpty()) {
                    Text(
                        "No matching apps found on this device.",
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurfaceVariant,
                        modifier = Modifier.padding(vertical = 12.dp)
                    )
                } else {
                    LazyColumn(
                        modifier = Modifier.fillMaxWidth().heightIn(max = 310.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        items(filteredApps, key = { it.packageName }) { app ->
                            val isSelected = app.packageName == selectedPackage
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = if (isSelected) scheme.primaryContainer else scheme.surfaceContainerLow,
                                border = BorderStroke(
                                    1.dp,
                                    if (isSelected) scheme.primary else scheme.outlineVariant.copy(alpha = 0.45f)
                                ),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { onSelect(app.packageName, app.appName, "", "", null) }
                            ) {
                                Column(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        if (app.icon != null) {
                                            Image(
                                                bitmap = app.icon.asImageBitmap(),
                                                contentDescription = app.appName,
                                                modifier = Modifier.size(34.dp).clip(RoundedCornerShape(9.dp))
                                            )
                                        } else {
                                            Box(
                                                modifier = Modifier
                                                    .size(34.dp)
                                                    .clip(RoundedCornerShape(9.dp))
                                                    .background(scheme.secondaryContainer),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Icon(Icons.Rounded.Apps, contentDescription = null, modifier = Modifier.size(18.dp))
                                            }
                                        }
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                app.appName,
                                                style = MaterialTheme.typography.labelLarge,
                                                fontWeight = FontWeight.SemiBold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                app.packageName,
                                                style = MaterialTheme.typography.labelSmall,
                                                color = scheme.onSurfaceVariant,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                        Surface(
                                            onClick = { inspectingApp = app; query = "" },
                                            shape = RoundedCornerShape(999.dp),
                                            color = if (app.supportsShortcutPicker) scheme.secondaryContainer else scheme.surfaceContainerHigh,
                                            contentColor = if (app.supportsShortcutPicker) scheme.onSecondaryContainer else scheme.onSurface
                                        ) {
                                            Text(
                                                "Screens",
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.SemiBold,
                                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp)
                                            )
                                        }
                                    }
                                    if (app.deepLinkExamples.isNotEmpty()) {
                                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                            items(app.deepLinkExamples) { exampleUri ->
                                                Surface(
                                                    onClick = { onSelect(app.packageName, app.appName, "", "", exampleUri) },
                                                    shape = RoundedCornerShape(999.dp),
                                                    color = scheme.surfaceContainerHigh
                                                ) {
                                                    Text(
                                                        exampleUri,
                                                        style = MaterialTheme.typography.labelSmall,
                                                        maxLines = 1,
                                                        overflow = TextOverflow.Ellipsis,
                                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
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
        },
        confirmButton = {
            if (selectedPackage.isNotBlank()) {
                TextButton(onClick = { onSelect("", "", "", "", null) }) {
                    Text("Clear app")
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Close")
            }
        }
    )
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
                                    info.latestName != null -> "Latest release: v${info.latestName} (Build ${info.latestCode ?: "?"})"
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

