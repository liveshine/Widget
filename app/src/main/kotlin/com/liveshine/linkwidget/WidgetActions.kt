package com.liveshine.linkwidget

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
}

data class InstalledAppInfo(
    val packageName: String,
    val appName: String,
    val icon: Bitmap? = null,
    val deepLinkExamples: List<String> = emptyList()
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
            results.add(InstalledAppInfo(packageName = pkg, appName = label, icon = iconBmp, deepLinkExamples = examples))
        }
        return results.sortedWith(
            compareByDescending<InstalledAppInfo> { it.packageName in PRESETS_BY_PKG }
                .thenBy { it.appName.lowercase() }
        )
    }

    fun buildLaunchIntent(
        context: Context,
        rawUrl: String,
        openMode: String,
        targetPackage: String
    ): Intent {
        val pm = context.packageManager
        val cleanedUrl = WidgetDesign.normalizeTargetUri(rawUrl)
        val cleanPkg = WidgetDesign.sanitizePackageName(targetPackage)
        val mode = WidgetDesign.sanitizeOpenMode(openMode)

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
                if (cleanPkg.isNotBlank() && mode != WidgetDesign.OPEN_BROWSER) {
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
        val intent = buildLaunchIntent(context, design.url, design.openMode, design.targetPackage)
        if (intent.component?.className == MainActivity::class.java.name &&
            (design.url.isNotBlank() || design.targetPackage.isNotBlank())
        ) {
            return "Could not find an app to open that destination on this device."
        }
        return try {
            context.startActivity(intent)
            null
        } catch (e: Exception) {
            e.message ?: "Could not open target."
        }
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
