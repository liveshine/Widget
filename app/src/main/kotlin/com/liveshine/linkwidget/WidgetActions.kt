package com.liveshine.linkwidget

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.net.Uri
import android.os.Build
import androidx.glance.GlanceId
import androidx.glance.action.ActionParameters
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.action.ActionCallback

object WidgetActionKeys {
    val ITEM_INDEX = ActionParameters.Key<Int>("item_index")
    val PROGRESS_DELTA = ActionParameters.Key<Int>("progress_delta")
    val BLOCK_ID = ActionParameters.Key<String>("block_id")
}

data class InstalledAppInfo(
    val packageName: String,
    val appName: String,
    val icon: Bitmap? = null,
    val deepLinkExamples: List<String> = emptyList(),
    val supportsShortcutPicker: Boolean = false
)

data class InAppScreenInfo(
    val activityName: String,
    val label: String,
    val isShortcutPicker: Boolean = false
)

data class ShortcutProviderInfo(
    val packageName: String,
    val activityName: String,
    val appName: String,
    val shortcutLabel: String,
    val icon: Bitmap? = null
)

data class ShortcutPickResult(
    val shortcutUri: String,
    val shortcutLabel: String,
    val packageName: String
)

data class AppDeepLinkPreset(
    val packageName: String,
    val appName: String,
    val examples: List<String>
)

object LinkLauncher {
    private val KNOWN_BROWSERS = listOf(
        "com.android.chrome",
        "org.mozilla.firefox",
        "com.brave.browser",
        "com.microsoft.emmx",
        "com.sec.android.app.sbrowser",
        "com.opera.browser",
        "com.duckduckgo.mobile.android",
        "com.vivaldi.browser"
    )

    val DEEP_LINK_PRESETS = listOf(
        AppDeepLinkPreset(
            packageName = "com.google.android.youtube",
            appName = "YouTube",
            examples = listOf(
                "https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu",
                "vnd.youtube://playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu"
            )
        ),
        AppDeepLinkPreset(
            packageName = "com.spotify.music",
            appName = "Spotify",
            examples = listOf(
                "spotify:collection:tracks",
                "spotify:playlist:37i9dQZF1DXcBWIGoYBM5M"
            )
        ),
        AppDeepLinkPreset(
            packageName = "md.obsidian",
            appName = "Obsidian",
            examples = listOf("obsidian://daily", "obsidian://open")
        ),
        AppDeepLinkPreset(
            packageName = "com.whatsapp",
            appName = "WhatsApp",
            examples = listOf("whatsapp://send?text=Hi", "https://wa.me/")
        ),
        AppDeepLinkPreset(
            packageName = "org.telegram.messenger",
            appName = "Telegram",
            examples = listOf("tg://resolve?domain=telegram")
        ),
        AppDeepLinkPreset(
            packageName = "com.google.android.apps.maps",
            appName = "Google Maps",
            examples = listOf("geo:0,0?q=coffee+near+me", "google.navigation:q=Home")
        ),
        AppDeepLinkPreset(
            packageName = "notion.id",
            appName = "Notion",
            examples = listOf("notion://www.notion.so")
        ),
        AppDeepLinkPreset(
            packageName = "com.discord",
            appName = "Discord",
            examples = listOf("discord://discord.com/channels/@me")
        )
    )

    private val PRESETS_BY_PKG = DEEP_LINK_PRESETS.associateBy { it.packageName }

    fun resolveDefaultBrowserPackage(context: Context): String? {
        val pm = context.packageManager
        val probe = Intent(Intent.ACTION_VIEW, Uri.parse("https://example.invalid"))
            .addCategory(Intent.CATEGORY_BROWSABLE)

        val resolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.resolveActivity(probe, PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_DEFAULT_ONLY.toLong()))
        } else {
            @Suppress("DEPRECATION")
            pm.resolveActivity(probe, PackageManager.MATCH_DEFAULT_ONLY)
        }?.activityInfo?.packageName

        if (!resolved.isNullOrBlank() && resolved != "android" && !resolved.startsWith("com.android.internal") && resolved != context.packageName) {
            return resolved
        }

        val appBrowserProbe = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_APP_BROWSER)
        val mainResolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.resolveActivity(appBrowserProbe, PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_DEFAULT_ONLY.toLong()))
        } else {
            @Suppress("DEPRECATION")
            pm.resolveActivity(appBrowserProbe, PackageManager.MATCH_DEFAULT_ONLY)
        }?.activityInfo?.packageName

        if (!mainResolved.isNullOrBlank() && mainResolved != "android" && !mainResolved.startsWith("com.android.internal") && mainResolved != context.packageName) {
            return mainResolved
        }

        val candidates = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.queryIntentActivities(probe, PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_ALL.toLong()))
        } else {
            @Suppress("DEPRECATION")
            pm.queryIntentActivities(probe, PackageManager.MATCH_ALL)
        }.mapNotNull { it.activityInfo?.packageName }.filter {
            it != "android" && !it.startsWith("com.android.internal") && it != context.packageName
        }

        for (preferred in KNOWN_BROWSERS) {
            if (preferred in candidates) return preferred
        }
        return candidates.firstOrNull()
    }

    fun loadInstalledApps(context: Context): List<InstalledAppInfo> {
        val pm = context.packageManager
        val shortcutPkgs = queryShortcutActivities(pm).mapNotNull { it.activityInfo?.packageName }.toSet()
        val launcherIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val activities = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.queryIntentActivities(launcherIntent, PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_ALL.toLong()))
        } else {
            @Suppress("DEPRECATION")
            pm.queryIntentActivities(launcherIntent, 0)
        }

        val seen = LinkedHashSet<String>()
        val results = mutableListOf<InstalledAppInfo>()
        for (info in activities) {
            val act = info.activityInfo ?: continue
            val pkg = act.packageName ?: continue
            if (pkg == context.packageName || !seen.add(pkg)) continue
            val label = runCatching { info.loadLabel(pm).toString().trim() }.getOrDefault("").ifBlank { pkg }
            val iconBmp = runCatching { drawableToBitmap(info.loadIcon(pm)) }.getOrNull()
            val examples = PRESETS_BY_PKG[pkg]?.examples.orEmpty()
            results.add(
                InstalledAppInfo(
                    packageName = pkg,
                    appName = label,
                    icon = iconBmp,
                    deepLinkExamples = examples,
                    supportsShortcutPicker = pkg in shortcutPkgs
                )
            )
        }
        return results.sortedWith(
            compareByDescending<InstalledAppInfo> { it.supportsShortcutPicker || it.packageName in PRESETS_BY_PKG }
                .thenBy { it.appName.lowercase() }
        )
    }

    fun loadShortcutProviders(context: Context): List<ShortcutProviderInfo> {
        val pm = context.packageManager
        return queryShortcutActivities(pm).mapNotNull { info ->
            val act = info.activityInfo ?: return@mapNotNull null
            val pkg = act.packageName ?: return@mapNotNull null
            if (pkg == context.packageName || !act.exported || !act.enabled) return@mapNotNull null
            val appLabel = runCatching {
                pm.getApplicationLabel(act.applicationInfo).toString().trim()
            }.getOrDefault("").ifBlank { pkg }
            val shortcutLabel = runCatching { info.loadLabel(pm).toString().trim() }
                .getOrDefault("")
                .ifBlank { humanizeActivityName(act.name) }
            val iconBmp = runCatching { drawableToBitmap(info.loadIcon(pm)) }.getOrNull()
            ShortcutProviderInfo(
                packageName = pkg,
                activityName = act.name,
                appName = appLabel,
                shortcutLabel = shortcutLabel,
                icon = iconBmp
            )
        }.sortedWith(compareBy({ it.appName.lowercase() }, { it.shortcutLabel.lowercase() }))
    }

    fun loadInAppScreens(context: Context, packageName: String): List<InAppScreenInfo> {
        val cleanPkg = WidgetDesign.sanitizePackageName(packageName)
        if (cleanPkg.isBlank()) return emptyList()
        val pm = context.packageManager
        val out = mutableListOf<InAppScreenInfo>()
        val seen = LinkedHashSet<String>()

        // 1. Any in-app shortcut pickers (ACTION_CREATE_SHORTCUT) inside this package
        val pkgShortcuts = queryShortcutActivities(pm, cleanPkg)
        for (info in pkgShortcuts) {
            val act = info.activityInfo ?: continue
            if (!act.exported || !act.enabled || !seen.add(act.name)) continue
            val lbl = runCatching { info.loadLabel(pm).toString().trim() }
                .getOrDefault("")
                .ifBlank { humanizeActivityName(act.name) }
            out.add(InAppScreenInfo(activityName = act.name, label = lbl, isShortcutPicker = true))
        }

        // 2. Exported activities (internal screens) inside this package that can be opened with no link
        val pkgInfo = runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                pm.getPackageInfo(cleanPkg, PackageManager.PackageInfoFlags.of(PackageManager.GET_ACTIVITIES.toLong()))
            } else {
                @Suppress("DEPRECATION")
                pm.getPackageInfo(cleanPkg, PackageManager.GET_ACTIVITIES)
            }
        }.getOrNull()

        pkgInfo?.activities?.forEach { act ->
            if (!act.exported || !act.enabled || !seen.add(act.name)) return@forEach
            val rawLabel = runCatching { act.loadLabel(pm).toString().trim() }.getOrDefault("")
            val appLabel = runCatching { pm.getApplicationLabel(act.applicationInfo).toString().trim() }.getOrDefault("")
            val friendly = if (rawLabel.isNotBlank() && rawLabel != appLabel && rawLabel != cleanPkg) {
                "$rawLabel (${humanizeActivityName(act.name)})"
            } else {
                humanizeActivityName(act.name)
            }
            out.add(InAppScreenInfo(activityName = act.name, label = friendly, isShortcutPicker = false))
        }
        return out
    }

    fun buildCreateShortcutIntent(packageName: String, activityName: String): Intent =
        Intent(Intent.ACTION_CREATE_SHORTCUT)
            .setComponent(ComponentName(packageName, activityName))

    fun parseShortcutResult(data: Intent?, fallbackPackage: String = ""): ShortcutPickResult? {
        if (data == null) return null
        val shortcutIntent: Intent? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            @Suppress("DEPRECATION")
            data.getParcelableExtra(Intent.EXTRA_SHORTCUT_INTENT, Intent::class.java)
        } else {
            @Suppress("DEPRECATION")
            data.getParcelableExtra(Intent.EXTRA_SHORTCUT_INTENT)
        }
        val uriString = shortcutIntent?.toUri(Intent.URI_INTENT_SCHEME)?.trim().orEmpty()
        if (uriString.isBlank()) return null
        @Suppress("DEPRECATION")
        val rawName = data.getStringExtra(Intent.EXTRA_SHORTCUT_NAME)?.trim().orEmpty()
        val pkg = shortcutIntent?.`package`?.takeIf { it.isNotBlank() }
            ?: shortcutIntent?.component?.packageName?.takeIf { it.isNotBlank() }
            ?: fallbackPackage
        return ShortcutPickResult(
            shortcutUri = uriString,
            shortcutLabel = rawName.ifBlank { "App shortcut" }.take(48),
            packageName = WidgetDesign.sanitizePackageName(pkg)
        )
    }

    fun buildLaunchIntent(
        context: Context,
        rawUrl: String,
        openMode: String,
        targetPackage: String,
        targetActivity: String = ""
    ): Intent {
        val pm = context.packageManager
        val cleanedUrl = WidgetDesign.normalizeTargetUri(rawUrl)
        val cleanPkg = WidgetDesign.sanitizePackageName(targetPackage)
        val cleanActivity = WidgetDesign.sanitizeActivityName(targetActivity)
        val mode = WidgetDesign.sanitizeOpenMode(openMode)

        // Direct serialized Android shortcut or explicit intent:// URI
        if (cleanedUrl.startsWith("intent:", ignoreCase = true)) {
            runCatching {
                val parsed = Intent.parseUri(cleanedUrl, Intent.URI_INTENT_SCHEME)
                parsed.selector = null
                parsed.removeFlags(
                    Intent.FLAG_GRANT_READ_URI_PERMISSION or
                        Intent.FLAG_GRANT_WRITE_URI_PERMISSION or
                        Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION or
                        Intent.FLAG_GRANT_PREFIX_URI_PERMISSION
                )
                parsed.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                if (cleanPkg.isNotBlank() && mode != WidgetDesign.OPEN_BROWSER && parsed.component == null && parsed.`package`.isNullOrBlank()) {
                    parsed.setPackage(cleanPkg)
                }
                if (parsed.resolveActivity(pm) != null) return parsed
                val fallback = parsed.getStringExtra("browser_fallback_url").orEmpty()
                if (WidgetDesign.isWebUrl(fallback)) {
                    return buildWebIntent(context, fallback, forceBrowser = mode == WidgetDesign.OPEN_BROWSER, pm = pm)
                        ?: Intent(context, MainActivity::class.java)
                }
            }
        }

        // Exported in-app screen (ComponentName) when no URL is supplied or mode prefers the app
        if (cleanPkg.isNotBlank() && cleanActivity.isNotBlank() &&
            (cleanedUrl.isBlank() || mode == WidgetDesign.OPEN_APP)
        ) {
            val screenIntent = Intent(Intent.ACTION_VIEW)
                .setComponent(ComponentName(cleanPkg, cleanActivity))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            if (cleanedUrl.isNotBlank() && WidgetDesign.isSafeTargetUri(cleanedUrl)) {
                screenIntent.data = Uri.parse(cleanedUrl)
            }
            if (screenIntent.resolveActivity(pm) != null) return screenIntent
            val mainScreen = Intent().setComponent(ComponentName(cleanPkg, cleanActivity))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            if (mainScreen.resolveActivity(pm) != null) return mainScreen
        }

        if (cleanedUrl.isBlank()) {
            if (cleanPkg.isNotBlank()) {
                pm.getLaunchIntentForPackage(cleanPkg)?.let { launch ->
                    return launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            }
            return Intent(context, MainActivity::class.java)
        }

        if (!WidgetDesign.isSafeTargetUri(cleanedUrl)) {
            return Intent(context, MainActivity::class.java)
        }

        if (mode == WidgetDesign.OPEN_BROWSER && WidgetDesign.isWebUrl(cleanedUrl)) {
            buildWebIntent(context, cleanedUrl, forceBrowser = true, pm = pm)?.let { return it }
        }

        if (cleanPkg.isNotBlank() && (mode == WidgetDesign.OPEN_APP || !WidgetDesign.isWebUrl(cleanedUrl) || mode == WidgetDesign.OPEN_AUTO)) {
            val targeted = Intent(Intent.ACTION_VIEW, Uri.parse(cleanedUrl))
                .setPackage(cleanPkg)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            if (WidgetDesign.isWebUrl(cleanedUrl)) {
                targeted.addCategory(Intent.CATEGORY_BROWSABLE)
            }
            if (targeted.resolveActivity(pm) != null) return targeted

            pm.getLaunchIntentForPackage(cleanPkg)?.let { launch ->
                return launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
        }

        val viewIntent = Intent(Intent.ACTION_VIEW, Uri.parse(cleanedUrl))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        if (WidgetDesign.isWebUrl(cleanedUrl)) {
            viewIntent.addCategory(Intent.CATEGORY_BROWSABLE)
        }
        if (viewIntent.resolveActivity(pm) != null) return viewIntent

        return Intent(context, MainActivity::class.java)
    }

    fun openInAppOrBrowser(context: Context, design: WidgetDesign): String? {
        val intent = buildLaunchIntent(
            context = context,
            rawUrl = design.url,
            openMode = design.openMode,
            targetPackage = design.targetPackage,
            targetActivity = design.targetActivity
        )
        if (intent.component?.className == MainActivity::class.java.name &&
            (design.url.isNotBlank() || design.targetPackage.isNotBlank() || design.targetActivity.isNotBlank())
        ) {
            return "Could not find an app or screen to open that target on this device."
        }
        return try {
            context.startActivity(intent)
            null
        } catch (_: SecurityException) {
            val cleanPkg = WidgetDesign.sanitizePackageName(design.targetPackage)
            val fallback = if (cleanPkg.isNotBlank()) context.packageManager.getLaunchIntentForPackage(cleanPkg) else null
            if (fallback != null) {
                runCatching {
                    context.startActivity(fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                    return null
                }
            }
            "That internal screen is locked by Android security; try the app's Shortcut Picker instead."
        } catch (e: Exception) {
            e.message ?: "Could not open target."
        }
    }

    private fun queryShortcutActivities(pm: PackageManager, pkg: String? = null) =
        Intent(Intent.ACTION_CREATE_SHORTCUT).apply {
            if (!pkg.isNullOrBlank()) setPackage(pkg)
        }.let { queryIntent ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                pm.queryIntentActivities(queryIntent, PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_ALL.toLong()))
            } else {
                @Suppress("DEPRECATION")
                pm.queryIntentActivities(queryIntent, 0)
            }
        }

    private fun humanizeActivityName(fullName: String): String {
        val raw = fullName.substringAfterLast('.').substringAfterLast('$')
        val stripped = raw.removeSuffix("Activity").ifBlank { raw }
        return stripped
            .replace(Regex("([a-z])([A-Z])"), "$1 $2")
            .replace('_', ' ')
            .trim()
            .ifBlank { raw }
    }

    private fun buildWebIntent(
        context: Context,
        url: String,
        forceBrowser: Boolean,
        pm: PackageManager
    ): Intent? {
        if (forceBrowser) {
            val browserPkg = resolveDefaultBrowserPackage(context)
            if (!browserPkg.isNullOrBlank()) {
                val pinned = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    .addCategory(Intent.CATEGORY_BROWSABLE)
                    .setPackage(browserPkg)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                if (pinned.resolveActivity(pm) != null) return pinned
            }
        }
        val generic = Intent(Intent.ACTION_VIEW, Uri.parse(url))
            .addCategory(Intent.CATEGORY_BROWSABLE)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return if (generic.resolveActivity(pm) != null) generic else null
    }

    private fun drawableToBitmap(drawable: Drawable): Bitmap {
        if (drawable is BitmapDrawable && drawable.bitmap != null) {
            return Bitmap.createScaledBitmap(drawable.bitmap, 72, 72, true)
        }
        val width = 72
        val height = 72
        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        drawable.setBounds(0, 0, width, height)
        drawable.draw(canvas)
        return bitmap
    }
}

class ToggleChecklistItemAction : ActionCallback {
    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters
    ) {
        val index = parameters[WidgetActionKeys.ITEM_INDEX] ?: return
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(glanceId)
        val current = WidgetPreferences.getForWidget(context, widgetId) ?: return
        val updated = current.toggleChecklistItem(index)
        WidgetPreferences.updateWidgetAndLibrary(context, widgetId, updated)
        LinkGlanceWidget().update(context, glanceId)
    }
}

class AdjustProgressAction : ActionCallback {
    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters
    ) {
        val delta = parameters[WidgetActionKeys.PROGRESS_DELTA] ?: return
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(glanceId)
        val current = WidgetPreferences.getForWidget(context, widgetId) ?: return
        val updated = current.adjustProgress(delta)
        WidgetPreferences.updateWidgetAndLibrary(context, widgetId, updated)
        LinkGlanceWidget().update(context, glanceId)
    }
}

class ToggleBlockCheckAction : ActionCallback {
    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters
    ) {
        val blockId = parameters[WidgetActionKeys.BLOCK_ID] ?: return
        val index = parameters[WidgetActionKeys.ITEM_INDEX] ?: return
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(glanceId)
        val current = WidgetPreferences.getForWidget(context, widgetId) ?: return
        val updated = current.toggleBlockChecklistItem(blockId, index)
        WidgetPreferences.updateWidgetAndLibrary(context, widgetId, updated)
        LinkGlanceWidget().update(context, glanceId)
    }
}

class AdjustBlockGaugeAction : ActionCallback {
    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters
    ) {
        val blockId = parameters[WidgetActionKeys.BLOCK_ID] ?: return
        val delta = parameters[WidgetActionKeys.PROGRESS_DELTA] ?: return
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(glanceId)
        val current = WidgetPreferences.getForWidget(context, widgetId) ?: return
        val updated = current.adjustBlockProgress(blockId, delta)
        WidgetPreferences.updateWidgetAndLibrary(context, widgetId, updated)
        LinkGlanceWidget().update(context, glanceId)
    }
}

class ToggleStreakDotAction : ActionCallback {
    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters
    ) {
        val blockId = parameters[WidgetActionKeys.BLOCK_ID] ?: return
        val index = parameters[WidgetActionKeys.ITEM_INDEX] ?: return
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(glanceId)
        val current = WidgetPreferences.getForWidget(context, widgetId) ?: return
        val updated = current.toggleStreakDot(blockId, index)
        WidgetPreferences.updateWidgetAndLibrary(context, widgetId, updated)
        LinkGlanceWidget().update(context, glanceId)
    }
}

class CycleFlashcardAction : ActionCallback {
    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters
    ) {
        val blockId = parameters[WidgetActionKeys.BLOCK_ID] ?: return
        val delta = parameters[WidgetActionKeys.PROGRESS_DELTA] ?: 1
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(glanceId)
        val current = WidgetPreferences.getForWidget(context, widgetId) ?: return
        val updated = current.cycleFlashcard(blockId, delta)
        WidgetPreferences.updateWidgetAndLibrary(context, widgetId, updated)
        LinkGlanceWidget().update(context, glanceId)
    }
}

class RefreshLiveWidgetAction : ActionCallback {
    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters
    ) {
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(glanceId)
        val current = WidgetPreferences.getForWidget(context, widgetId) ?: return
        if (current.liveSource == WidgetDesign.LIVE_NONE) return
        val updated = try {
            LiveFeedClient.refreshDesign(current)
        } catch (_: Exception) {
            current.copy(lastUpdated = "Retry")
        }
        WidgetPreferences.updateWidgetAndLibrary(context, widgetId, updated)
        LinkGlanceWidget().update(context, glanceId)
    }
}
