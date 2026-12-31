export interface RepoFile {
  path: string;
  category: 'Gradle & Build' | 'Resources & Manifest' | 'Core & AI' | 'Material 3 UI' | 'Tests & CI';
  language: 'kotlin' | 'xml' | 'yaml' | 'text';
  summary: string;
  content: string;
}

export const REMOVED_LEGACY_FILES: { path: string; reason: string }[] = [
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/LinkWidgetProvider.kt',
    reason: 'Replaced entirely by LinkGlanceWidget + GlanceWidgetReceiver (was unregistered in manifest).',
  },
  {
    path: 'app/src/main/res/xml/link_widget_info.xml',
    reason: 'Consolidated into glance_widget_info.xml with android:configure pointing to Compose picker.',
  },
  {
    path: 'app/src/main/res/layout/widget_link.xml',
    reason: 'Replaced by Glance Material 3 templates and widget_clock_live.xml for live TextClock.',
  },
  {
    path: 'app/src/main/res/drawable/widget_card_bg.xml',
    reason: 'No longer needed; Glance applies system corner radius and dynamic tonal backgrounds.',
  },
  {
    path: 'app/src/main/res/drawable/widget_cta_bg.xml',
    reason: 'No longer needed; Glance pill buttons use GlanceTheme.colors.primary with rounded corners.',
  },
];

export const CORE_AND_BUILD_FILES: RepoFile[] = [
  {
    path: 'settings.gradle.kts',
    category: 'Gradle & Build',
    language: 'kotlin',
    summary: 'Keeps Google & Maven Central repositories with clean root project name.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "WidgetStudio"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    category: 'Gradle & Build',
    language: 'kotlin',
    summary: 'AGP 8.7.3, Kotlin 2.0.21, and Compose Compiler plugin.',
    content: `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
  },
  {
    path: 'gradle.properties',
    category: 'Gradle & Build',
    language: 'text',
    summary: 'AndroidX, Kotlin official style, parallel builds.',
    content: `org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
org.gradle.parallel=true
android.useAndroidX=true
kotlin.code.style=official
`,
  },
  {
    path: 'app/build.gradle.kts',
    category: 'Gradle & Build',
    language: 'kotlin',
    summary: 'Adds Compose BOM, Material 3, glance-material3, Coroutines, Activity Compose, and enables R8 shrinking for release builds.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

val workflowBuildNumber = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 3
val workflowVersionName = System.getenv("WIDGET_VERSION_NAME") ?: "0.4"
val stableSigningPassword = System.getenv("WIDGETS_KEYSTORE_PASSWORD")

android {
    namespace = "com.liveshine.linkwidget"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.liveshine.linkwidget"
        minSdk = 26
        targetSdk = 35
        versionCode = workflowBuildNumber
        versionName = workflowVersionName
    }

    signingConfigs {
        if (!stableSigningPassword.isNullOrBlank()) {
            create("stableRelease") {
                storeFile = rootProject.file("app-signing.p12")
                storeType = "PKCS12"
                storePassword = stableSigningPassword
                keyAlias = "widgetstudio"
                keyPassword = stableSigningPassword
            }
        }
    }

    buildTypes {
        getByName("release") {
            if (!stableSigningPassword.isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("stableRelease")
            }
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2025.02.00")
    implementation(composeBom)

    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    implementation("androidx.glance:glance-appwidget:1.2.0")
    implementation("androidx.glance:glance-material3:1.2.0")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    category: 'Gradle & Build',
    language: 'text',
    summary: 'Safe R8 keep rules for Glance receivers and JSON models.',
    content: `# Keep Glance widget receiver & configure activity
-keep class com.liveshine.linkwidget.GlanceWidgetReceiver { *; }
-keep class com.liveshine.linkwidget.WidgetConfigureActivity { *; }
-keep class com.liveshine.linkwidget.LinkGlanceWidget { *; }

# Keep org.json usage cleanly
-keepclassmembers class org.json.** { *; }
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'Registers unified GlanceWidgetReceiver, FileProvider for APK updates, and adaptive themed launcher icon.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />

    <application
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/AppTheme">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".WidgetConfigureActivity"
            android:exported="true"
            android:label="@string/widget_configure_title"
            android:theme="@style/AppTheme">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_CONFIGURE" />
            </intent-filter>
        </activity>

        <receiver
            android:name=".GlanceWidgetReceiver"
            android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/glance_widget_info" />
        </receiver>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'App and widget metadata labels.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Widget Studio</string>
    <string name="widget_configure_title">Choose a widget</string>
    <string name="widget_description">Material 3 widgets designed with Gemini and dynamic wallpaper colors.</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/styles.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'Removes hardcoded purple/navy chrome so Android 15 edge-to-edge + Compose dynamic theme control the window.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="@android:style/Theme.Material.Light.NoActionBar">
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowLightStatusBar">true</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values-night/styles.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'Proper dark-mode startup theme avoiding white flash on launch.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="@android:style/Theme.Material.NoActionBar">
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/xml/glance_widget_info.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'Wires android:configure to WidgetConfigureActivity and defines flexible responsive cell bounds.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:configure="com.liveshine.linkwidget.WidgetConfigureActivity"
    android:description="@string/widget_description"
    android:initialLayout="@layout/widget_clock_live"
    android:minWidth="120dp"
    android:minHeight="64dp"
    android:minResizeWidth="110dp"
    android:minResizeHeight="64dp"
    android:previewImage="@mipmap/ic_launcher"
    android:resizeMode="horizontal|vertical"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen"
    android:widgetFeatures="reconfigurable" />
`,
  },
  {
    path: 'app/src/main/res/xml/file_paths.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'FileProvider paths for safe downloaded APK installs.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<paths>
    <external-files-path name="updates" path="Download/" />
</paths>
`,
  },
  {
    path: 'app/src/main/res/layout/widget_clock_live.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'Native Android TextClock layout embedded inside Glance so the Clock widget ticks accurately every minute.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<TextClock xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/glance_live_clock"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:format12Hour="h:mm"
    android:format24Hour="HH:mm"
    android:fontFamily="sans-serif-medium"
    android:includeFontPadding="false"
    android:textSize="44sp"
    android:textStyle="bold" />
`,
  },
  {
    path: 'app/src/main/res/values/colors.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'API 26+ adaptive icon fallback background color matching Material 3 Sage.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_bg">#CFE8DC</color>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values-v31/colors.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'Android 12+ Material You dynamic background color for launcher icon.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_bg">@android:color/system_accent2_100</color>
</resources>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_link.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'Crisp Material 3 vector foreground and monochrome icon for the adaptive launcher icon.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#122920"
        android:pathData="M36,34h16c2.21,0 4,1.79 4,4v12c0,2.21 -1.79,4 -4,4H36c-2.21,0 -4,-1.79 -4,-4V38C32,35.79 33.79,34 36,34zM64,34h8c2.21,0 4,1.79 4,4v32c0,2.21 -1.79,4 -4,4h-8c-2.21,0 -4,-1.79 -4,-4V38C60,35.79 61.79,34 64,34zM36,60h16c2.21,0 4,1.79 4,4v6c0,2.21 -1.79,4 -4,4H36c-2.21,0 -4,-1.79 -4,-4v-6C32,61.79 33.79,60 36,60z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    category: 'Resources & Manifest',
    language: 'xml',
    summary: 'Adaptive icon with API-safe Material You background and monochrome layer for Android 13+ themed icons.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_bg" />
    <foreground android:drawable="@drawable/ic_link" />
    <monochrome android:drawable="@drawable/ic_link" />
</adaptive-icon>
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/WidgetDesign.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'Adds colorMode (dynamic / ai / custom), cornerStyle, WCAG contrast helpers, and delete/update methods.',
    content: `package com.liveshine.linkwidget

import android.content.Context
import android.graphics.Color
import android.net.Uri
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

data class WidgetAction(val label: String, val url: String)

data class WidgetDesign(
    val id: String = "w_\${System.currentTimeMillis()}",
    val url: String = "",
    val title: String,
    val subtitle: String,
    val buttonLabel: String = "Open",
    val imageUri: String = "",
    val imageUrl: String = "",
    val cachedImagePath: String = "",
    val backgroundColor: String = "#1C2521",
    val textColor: String = "#EAF2EE",
    val accentColor: String = "#A5D0BC",
    val colorMode: String = COLOR_DYNAMIC,
    val cornerStyle: String = "system",
    val sizePreset: String = "4x2",
    val kind: String = "text",
    val eyebrow: String = "",
    val metricValue: String = "",
    val metricLabel: String = "",
    val progressPercent: Int = 0,
    val items: List<String> = emptyList(),
    val actions: List<WidgetAction> = emptyList(),
    val designNotes: String = ""
) {
    fun background(): Int = parseColor(backgroundColor, Color.rgb(28, 37, 33))
    fun foreground(): Int = ensureReadable(background(), parseColor(textColor, Color.rgb(234, 242, 238)), 4.5)
    fun accent(): Int = ensureReadable(background(), parseColor(accentColor, Color.rgb(165, 208, 188)), 3.0)
    fun onAccent(): Int = bestOnColor(accent())

    fun toJson(): String {
        val itemArray = JSONArray().apply {
            items.take(5).forEach { put(it.take(70)) }
        }
        val actionArray = JSONArray().apply {
            actions.take(3).forEach {
                put(JSONObject().put("label", it.label.take(22)).put("url", it.url))
            }
        }
        return JSONObject()
            .put("id", id)
            .put("url", url)
            .put("title", title.take(46))
            .put("subtitle", subtitle.take(96))
            .put("buttonLabel", buttonLabel.take(18))
            .put("imageUri", imageUri)
            .put("imageUrl", imageUrl)
            .put("cachedImagePath", cachedImagePath)
            .put("backgroundColor", backgroundColor)
            .put("textColor", textColor)
            .put("accentColor", accentColor)
            .put("colorMode", colorMode)
            .put("cornerStyle", cornerStyle)
            .put("sizePreset", sizePreset)
            .put("kind", kind)
            .put("eyebrow", eyebrow.take(28))
            .put("metricValue", metricValue.take(16))
            .put("metricLabel", metricLabel.take(42))
            .put("progressPercent", progressPercent.coerceIn(0, 100))
            .put("items", itemArray)
            .put("actions", actionArray)
            .put("designNotes", designNotes.take(160))
            .toString()
    }

    companion object {
        const val COLOR_DYNAMIC = "dynamic"
        const val COLOR_AI = "ai"
        const val COLOR_CUSTOM = "custom"

        private val allowedKinds = setOf(
            "text", "image", "metric", "progress", "list",
            "actions", "clock", "calendar", "media"
        )
        private val allowedColorModes = setOf(COLOR_DYNAMIC, COLOR_AI, COLOR_CUSTOM)

        fun fromJson(raw: String): WidgetDesign? {
            return try {
                val json = JSONObject(raw)
                val url = json.optString("url").trim()
                if (url.isNotBlank() && !isWebUrl(url)) return null

                val parsedItems = buildList {
                    val arr = json.optJSONArray("items") ?: JSONArray()
                    for (i in 0 until minOf(arr.length(), 5)) {
                        arr.optString(i).trim().takeIf { it.isNotBlank() }?.let { add(it.take(70)) }
                    }
                }
                val parsedActions = buildList {
                    val arr = json.optJSONArray("actions") ?: JSONArray()
                    for (i in 0 until minOf(arr.length(), 3)) {
                        val obj = arr.optJSONObject(i) ?: continue
                        val label = obj.optString("label").trim().take(22)
                        val dest = obj.optString("url").trim()
                        if (label.isNotBlank() && isWebUrl(dest)) add(WidgetAction(label, dest))
                    }
                }

                val rawKind = json.optString("kind", "text").lowercase()
                val rawMode = json.optString("colorMode", COLOR_DYNAMIC).lowercase()
                WidgetDesign(
                    id = json.optString("id").ifBlank { "w_\${System.currentTimeMillis()}" },
                    url = url,
                    title = json.optString("title", "Your widget").ifBlank { "Your widget" }.take(46),
                    subtitle = json.optString("subtitle").take(96),
                    buttonLabel = json.optString("buttonLabel", "Open").ifBlank { "Open" }.take(18),
                    imageUri = json.optString("imageUri"),
                    imageUrl = json.optString("imageUrl"),
                    cachedImagePath = json.optString("cachedImagePath"),
                    backgroundColor = validHex(json.optString("backgroundColor"), "#1C2521"),
                    textColor = validHex(json.optString("textColor"), "#EAF2EE"),
                    accentColor = validHex(json.optString("accentColor"), "#A5D0BC"),
                    colorMode = if (rawMode in allowedColorModes) rawMode else COLOR_DYNAMIC,
                    cornerStyle = json.optString("cornerStyle", "system"),
                    sizePreset = json.optString("sizePreset", "4x2"),
                    kind = if (rawKind in allowedKinds) rawKind else "text",
                    eyebrow = json.optString("eyebrow").take(28),
                    metricValue = json.optString("metricValue").take(16),
                    metricLabel = json.optString("metricLabel").take(42),
                    progressPercent = json.optInt("progressPercent", 0).coerceIn(0, 100),
                    items = parsedItems,
                    actions = parsedActions,
                    designNotes = json.optString("designNotes").take(160)
                )
            } catch (_: Exception) {
                null
            }
        }

        fun isWebUrl(value: String): Boolean = try {
            val uri = Uri.parse(value)
            (uri.scheme == "http" || uri.scheme == "https") && !uri.host.isNullOrBlank()
        } catch (_: Exception) {
            false
        }

        fun contrastRatio(c1: Int, c2: Int): Double {
            val l1 = luminance(c1)
            val l2 = luminance(c2)
            return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
        }

        fun bestOnColor(bg: Int): Int {
            val dark = 0xFF111412.toInt()
            val light = 0xFFF8FAF9.toInt()
            return if (contrastRatio(bg, dark) >= contrastRatio(bg, light)) dark else light
        }

        fun ensureReadable(bg: Int, fg: Int, minRatio: Double): Int =
            if (contrastRatio(bg, fg) >= minRatio) fg else bestOnColor(bg)

        private fun luminance(color: Int): Double {
            fun ch(v: Int): Double {
                val s = v / 255.0
                return if (s <= 0.03928) s / 12.92 else ((s + 0.055) / 1.055).pow(2.4)
            }
            val r = (color ushr 16) and 0xFF
            val g = (color ushr 8) and 0xFF
            val b = color and 0xFF
            return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)
        }

        private fun validHex(value: String, fallback: String): String =
            if (Regex("^#[0-9A-Fa-f]{6}$").matches(value)) value.uppercase() else fallback

        private fun parseColor(value: String, fallback: Int): Int = try {
            Color.parseColor(value)
        } catch (_: Exception) {
            fallback
        }
    }
}

object WidgetPreferences {
    private const val PREFS = "link_widget_designs"
    private const val LATEST = "latest_design"
    private const val RECENT = "recent_designs"
    private const val DEFAULTS_SEEDED = "defaults_seeded_v1"

    val SAMPLE_WIDGETS: List<WidgetDesign> = listOf(
        WidgetDesign(
            id = "sample-progress-study",
            url = "https://developer.android.com/develop/ui/compose/glance",
            title = "Study sprint",
            subtitle = "Next chapter: Dynamic Color tokens and TextClock",
            buttonLabel = "Resume",
            backgroundColor = "#1C2521",
            textColor = "#EAF2EE",
            accentColor = "#A5D0BC",
            colorMode = WidgetDesign.COLOR_DYNAMIC,
            cornerStyle = "system",
            sizePreset = "4x2",
            kind = "progress",
            eyebrow = "Focus plan",
            metricValue = "68%",
            metricLabel = "17 of 25 lessons done",
            progressPercent = 68,
            designNotes = "Customize the title, progress slider, or color preset anytime."
        ),
        WidgetDesign(
            id = "sample-metric-run",
            url = "https://fit.google.com",
            title = "Weekly distance",
            subtitle = "4.2 km left to reach your target",
            buttonLabel = "Open log",
            backgroundColor = "#2A1F1C",
            textColor = "#F6ECE8",
            accentColor = "#E8AE96",
            colorMode = WidgetDesign.COLOR_CUSTOM,
            cornerStyle = "system",
            sizePreset = "2x2",
            kind = "metric",
            eyebrow = "Running",
            metricValue = "24.8 km",
            metricLabel = "This week",
            progressPercent = 86,
            designNotes = "Swap the metric value and unit label without AI."
        ),
        WidgetDesign(
            id = "sample-list-today",
            url = "",
            title = "Daily checklist",
            subtitle = "Three calm priorities for today",
            buttonLabel = "Edit",
            backgroundColor = "#1C2521",
            textColor = "#EAF2EE",
            accentColor = "#A5D0BC",
            colorMode = WidgetDesign.COLOR_CUSTOM,
            cornerStyle = "rounded",
            sizePreset = "4x3",
            kind = "list",
            eyebrow = "Today",
            items = listOf(
                "Review study notes",
                "Walk 20 minutes",
                "Plan tomorrow evening"
            ),
            designNotes = "Add or edit checklist lines directly in Customize."
        ),
        WidgetDesign(
            id = "sample-actions-hub",
            url = "https://docs.google.com",
            title = "Workspace links",
            subtitle = "Jump straight into your daily tools",
            buttonLabel = "Open",
            backgroundColor = "#1B2133",
            textColor = "#E8EDFB",
            accentColor = "#A9BAFA",
            colorMode = WidgetDesign.COLOR_CUSTOM,
            cornerStyle = "system",
            sizePreset = "4x2",
            kind = "actions",
            eyebrow = "Shortcuts",
            actions = listOf(
                WidgetAction("Docs", "https://docs.google.com"),
                WidgetAction("Calendar", "https://calendar.google.com"),
                WidgetAction("Mail", "https://mail.google.com")
            ),
            designNotes = "Tweak the title, eyebrow, or switch to Dynamic color."
        )
    )

    private fun prefs(context: Context) =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun seedDefaultsIfEmpty(context: Context) {
        val p = prefs(context)
        if (p.getBoolean(DEFAULTS_SEEDED, false)) return
        val existing = getRecent(context)
        if (existing.isEmpty()) {
            val json = JSONArray().apply { SAMPLE_WIDGETS.forEach { put(it.toJson()) } }
            p.edit()
                .putString(LATEST, SAMPLE_WIDGETS.first().toJson())
                .putString(RECENT, json.toString())
                .putBoolean(DEFAULTS_SEEDED, true)
                .apply()
        } else {
            p.edit().putBoolean(DEFAULTS_SEEDED, true).apply()
        }
    }

    fun restoreExamples(context: Context): List<WidgetDesign> {
        val json = JSONArray().apply { SAMPLE_WIDGETS.forEach { put(it.toJson()) } }
        prefs(context).edit()
            .putString(LATEST, SAMPLE_WIDGETS.first().toJson())
            .putString(RECENT, json.toString())
            .putBoolean(DEFAULTS_SEEDED, true)
            .apply()
        return SAMPLE_WIDGETS
    }

    fun saveLatest(context: Context, design: WidgetDesign) {
        val recent = getRecent(context)
            .filterNot { it.id == design.id }
            .toMutableList()
        recent.add(0, design)
        val recentJson = JSONArray().apply { recent.take(30).forEach { put(it.toJson()) } }
        prefs(context).edit()
            .putString(LATEST, design.toJson())
            .putString(RECENT, recentJson.toString())
            .apply()
    }

    fun deleteRecent(context: Context, id: String) {
        val updated = getRecent(context).filterNot { it.id == id }
        val json = JSONArray().apply { updated.forEach { put(it.toJson()) } }
        prefs(context).edit().putString(RECENT, json.toString()).apply()
    }

    fun getLatest(context: Context): WidgetDesign? =
        prefs(context).getString(LATEST, null)?.let { WidgetDesign.fromJson(it) }

    fun getRecent(context: Context): List<WidgetDesign> {
        val raw = prefs(context).getString(RECENT, null) ?: return listOfNotNull(getLatest(context))
        return try {
            val array = JSONArray(raw)
            buildList {
                for (i in 0 until array.length()) {
                    WidgetDesign.fromJson(array.optString(i))?.let { add(it) }
                }
            }
        } catch (_: Exception) {
            listOfNotNull(getLatest(context))
        }
    }

    fun saveForWidget(context: Context, widgetId: Int, design: WidgetDesign) {
        prefs(context).edit().putString("widget_$widgetId", design.toJson()).apply()
    }

    fun getForWidget(context: Context, widgetId: Int): WidgetDesign? {
        val raw = prefs(context).getString("widget_$widgetId", null)
            ?: prefs(context).getString(LATEST, null)
        return raw?.let { WidgetDesign.fromJson(it) }
    }

    fun removeWidgets(context: Context, widgetIds: IntArray) {
        val editor = prefs(context).edit()
        widgetIds.forEach { editor.remove("widget_$it") }
        editor.apply()
    }
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/WidgetImageCache.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'New local scaled JPEG cache so widget images render instantly offline and survive revoked document URIs.',
    content: `package com.liveshine.linkwidget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL

object WidgetImageCache {
    private const val DIR_NAME = "widget_images"
    private const val MAX_DOWNLOAD_BYTES = 8 * 1024 * 1024
    private const val TARGET_W = 520
    private const val TARGET_H = 420

    fun cacheIfNeeded(context: Context, design: WidgetDesign): String {
        val source = design.imageUri.ifBlank { design.imageUrl }
        if (source.isBlank()) return ""

        val dir = File(context.filesDir, DIR_NAME).apply { mkdirs() }
        val targetFile = File(dir, "\${design.id.replace(Regex("[^A-Za-z0-9_-]"), "_")}.jpg")

        return try {
            val bitmap = decodeSource(context, source) ?: return design.cachedImagePath
            FileOutputStream(targetFile).use { out ->
                bitmap.compress(Bitmap.CompressFormat.JPEG, 86, out)
            }
            targetFile.absolutePath
        } catch (_: Exception) {
            design.cachedImagePath
        }
    }

    fun loadBitmap(context: Context, design: WidgetDesign): Bitmap? {
        if (design.cachedImagePath.isNotBlank()) {
            val file = File(design.cachedImagePath)
            if (file.exists()) {
                BitmapFactory.decodeFile(file.absolutePath)?.let { return it }
            }
        }
        val source = design.imageUri.ifBlank { design.imageUrl }
        if (source.isBlank()) return null
        return try {
            decodeSource(context, source)
        } catch (_: Exception) {
            null
        }
    }

    private fun decodeSource(context: Context, source: String): Bitmap? {
        val bytes = if (source.startsWith("content://") || source.startsWith("file://")) {
            context.contentResolver.openInputStream(Uri.parse(source))?.use { readLimited(it) }
        } else {
            val connection = URL(source).openConnection() as HttpURLConnection
            try {
                connection.connectTimeout = 5_000
                connection.readTimeout = 7_000
                connection.setRequestProperty("User-Agent", "Mozilla/5.0 WidgetStudio/1.0")
                connection.inputStream.use { readLimited(it) }
            } finally {
                connection.disconnect()
            }
        } ?: return null

        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
        val options = BitmapFactory.Options().apply {
            inSampleSize = sampleSize(bounds.outWidth, bounds.outHeight, TARGET_W, TARGET_H)
            inPreferredConfig = Bitmap.Config.ARGB_8888
        }
        return BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
    }

    private fun readLimited(input: InputStream): ByteArray {
        val out = ByteArrayOutputStream()
        val buf = ByteArray(8 * 1024)
        var total = 0
        while (true) {
            val n = input.read(buf)
            if (n < 0) break
            total += n
            if (total > MAX_DOWNLOAD_BYTES) throw IllegalArgumentException("Image exceeds 8 MB limit.")
            out.write(buf, 0, n)
        }
        return out.toByteArray()
    }

    private fun sampleSize(w: Int, h: Int, reqW: Int, reqH: Int): Int {
        if (w <= 0 || h <= 0) return 1
        var s = 1
        while (w / (s * 2) >= reqW && h / (s * 2) >= reqH) s *= 2
        return s
    }
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/GeminiClient.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'Adds strict responseSchema, Material 3 aesthetic prompt guidance, colorMode awareness, and contrast validation.',
    content: `package com.liveshine.linkwidget

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.SocketTimeoutException
import java.net.URL

sealed class ConnectionResult {
    data class Connected(
        val model: String,
        val availableModels: Int,
        val modelIds: List<String> = emptyList()
    ) : ConnectionResult()
    data class Failed(val message: String, val httpCode: Int? = null) : ConnectionResult()
}

data class GenerateOutcome(
    val design: WidgetDesign,
    val usedModel: String
)

data class ModelOption(
    val id: String,
    val label: String,
    val tier: String
)

object GeminiClient {
    const val DEFAULT_MODEL = "gemini-3.5-flash-lite"
    const val DEFAULT_EFFORT = "auto"

    val MODEL_PRESETS = listOf(
        ModelOption("gemini-3.5-flash-lite", "3.5 Flash Lite", "Free · Fast"),
        ModelOption("gemini-helium", "Gemini Helium", "Free · Smart"),
        ModelOption("gemini-2.5-flash", "2.5 Flash", "Balanced"),
        ModelOption("gemini-2.5-pro", "2.5 Pro", "Deep")
    )

    fun supportedEfforts(modelId: String): List<String> {
        val lower = modelId.lowercase()
        return when {
            lower.contains("helium") || lower.contains("4-neon") || lower.contains("4-hydrogen") ->
                listOf("auto", "minimal", "low", "medium", "high", "xhigh")
            lower.contains("3.5-flash-lite") || lower.contains("gemini-3") ->
                listOf("auto", "minimal", "low", "medium", "high")
            lower.contains("4-argon") || lower.contains("4-carbon") ->
                listOf("auto", "low", "medium", "high")
            lower.contains("2.5") ->
                listOf("auto", "low", "medium", "high")
            else -> listOf("auto")
        }
    }

    fun effortLabel(effort: String): String = when (effort) {
        "auto" -> "Auto"
        "minimal" -> "Minimal"
        "low" -> "Low"
        "medium" -> "Medium"
        "high" -> "High"
        "xhigh" -> "X-High"
        else -> effort.replaceFirstChar { it.uppercase() }
    }

    private const val MAX_ATTEMPTS = 3
    private val RETRYABLE = setOf(429, 500, 502, 503, 504)
    private val SUPPORTED_KINDS = setOf(
        "text", "image", "metric", "progress", "list",
        "actions", "clock", "calendar", "media"
    )
    private val PREFERRED_MODEL_ORDER = listOf(
        "gemini-3.5-flash-lite",
        "gemini-helium",
        "gemini-2.5-flash-lite",
        "gemini-2.5-flash",
        "gemini-3-flash-preview",
        "gemini-2.5-pro"
    )

    suspend fun testConnection(
        apiKey: String,
        preferredModel: String = DEFAULT_MODEL
    ): ConnectionResult = withContext(Dispatchers.IO) {
        val cleanKey = apiKey.trim()
        if (cleanKey.isBlank()) {
            return@withContext ConnectionResult.Failed("Enter or save a Gemini API key first.")
        }
        try {
            val models = fetchAvailableModels(cleanKey)
            if (models.isEmpty()) {
                return@withContext ConnectionResult.Failed(
                    "Connected to Google, but no text generation models are enabled for this key."
                )
            }
            val chosen = pickBestModel(models, preferredModel)
            ConnectionResult.Connected(
                model = chosen,
                availableModels = models.size,
                modelIds = models.take(12)
            )
        } catch (e: HttpFailure) {
            ConnectionResult.Failed(friendlyHttpError(e.code, e.detail), e.code)
        } catch (e: SocketTimeoutException) {
            ConnectionResult.Failed("Connection timed out. Check your internet connection.")
        } catch (e: IOException) {
            ConnectionResult.Failed("Network error: \${e.message ?: "could not reach Gemini."}")
        } catch (e: Exception) {
            ConnectionResult.Failed(e.message ?: "Connection check failed.")
        }
    }

    suspend fun generate(
        apiKey: String,
        model: String,
        instruction: String,
        metadata: LinkMetadata,
        imageUri: String,
        sizePreset: String,
        templateHint: String = "auto",
        colorMode: String = WidgetDesign.COLOR_DYNAMIC,
        isDarkTheme: Boolean = true,
        effort: String = DEFAULT_EFFORT,
        onStatus: (String) -> Unit = {}
    ): GenerateOutcome = withContext(Dispatchers.IO) {
        val cleanKey = apiKey.trim()
        require(cleanKey.isNotBlank()) { "Add your Gemini API key in Settings first." }

        var modelId = model.trim().ifBlank { DEFAULT_MODEL }
        require(Regex("^[A-Za-z0-9._-]{1,100}$").matches(modelId)) {
            "Model ID contains unsupported characters."
        }
        val requestedKind = templateHint.lowercase().takeIf {
            it == "auto" || it in SUPPORTED_KINDS
        } ?: "auto"

        val schema = JSONObject()
            .put("type", "OBJECT")
            .put("properties", JSONObject()
                .put("kind", JSONObject().put("type", "STRING"))
                .put("eyebrow", JSONObject().put("type", "STRING"))
                .put("title", JSONObject().put("type", "STRING"))
                .put("subtitle", JSONObject().put("type", "STRING"))
                .put("metricValue", JSONObject().put("type", "STRING"))
                .put("metricLabel", JSONObject().put("type", "STRING"))
                .put("progressPercent", JSONObject().put("type", "INTEGER"))
                .put("items", JSONObject().put("type", "ARRAY").put("items", JSONObject().put("type", "STRING")))
                .put("actions", JSONObject().put("type", "ARRAY").put("items",
                    JSONObject().put("type", "OBJECT").put("properties", JSONObject()
                        .put("label", JSONObject().put("type", "STRING"))
                        .put("url", JSONObject().put("type", "STRING"))
                    ).put("required", JSONArray().put("label").put("url"))
                ))
                .put("buttonLabel", JSONObject().put("type", "STRING"))
                .put("backgroundColor", JSONObject().put("type", "STRING"))
                .put("textColor", JSONObject().put("type", "STRING"))
                .put("accentColor", JSONObject().put("type", "STRING"))
                .put("imageUrl", JSONObject().put("type", "STRING"))
                .put("designNotes", JSONObject().put("type", "STRING"))
            )
            .put("required", JSONArray(listOf(
                "kind", "eyebrow", "title", "subtitle", "metricValue", "metricLabel",
                "progressPercent", "items", "actions", "buttonLabel",
                "backgroundColor", "textColor", "accentColor", "imageUrl", "designNotes"
            )))

        val systemInstruction = """
            You are a senior Android Material 3 and Jetpack Glance widget designer.
            Craft calm, balanced, glanceable, AND EASILY CUSTOMIZABLE home-screen widgets for Android 15 / Material You.
            Return ONLY one valid JSON object with keys: kind, eyebrow, title, subtitle, metricValue, metricLabel, progressPercent, items, actions, buttonLabel, backgroundColor, textColor, accentColor, imageUrl, designNotes.
            Rules:
            - kind must be one of: text, image, metric, progress, list, actions, clock, calendar, media.
            - Modular editable design: populate eyebrow, title, subtitle, and buttonLabel cleanly as independent short slots so the user can edit any word, number, progress percent, list item, or color later in the app without calling AI again.
            - Natural Sentence case or Title Case; avoid shouting ALL CAPS.
            - Crisp hierarchy: titles <= 46 chars, subtitles <= 96 chars, verbs on buttons ("Resume", "Listen", "Open").
            - Never invent live data, fake times, fake weather, or unverified URLs.
            - For clock widgets, leave time out of text fields because Android TextClock renders live time.
            - For progress widgets, always include a realistic starter progressPercent (0-100) only if implied or requested; otherwise use 0.
            - Action URLs must match the Source URL or URLs written inside the user prompt verbatim.
            - Tonal palette harmony: refined Material 3 surfaces (avoid harsh #000000 + neon lime unless asked).
            - Guarantee WCAG AA contrast: textColor >= 4.5:1 and accentColor >= 3.0:1 vs backgroundColor.
            - designNotes: one short tip naming which fields (e.g. progress, label, items, colors) the user can customize directly.
        """.trimIndent()

        val prompt = """
            Design a customizable Material 3 Android home-screen widget.
            Template hint: $requestedKind
            Target size: $sizePreset
            Color mode: $colorMode (system theme: \${if (isDarkTheme) "dark" else "light"})
            Source URL: \${metadata.url.ifBlank { "(standalone)" }}
            Page title: \${metadata.title}
            Page description: \${metadata.description}
            Preview image: \${metadata.imageUrl}
            Local image attached: \${if (imageUri.isBlank()) "no" else "yes"}
            User request: \${instruction.take(700)}
            Keep every field short, cleanly separated, and easy for the user to tweak manually later.
        """.trimIndent()

        var useSchema = true
        var useThinking = true
        var didAutoSwitchModel = false
        var lastError: Exception? = null

        for (attempt in 0 until MAX_ATTEMPTS) {
            val genConfig = JSONObject().put("responseMimeType", "application/json")
            if (useSchema) {
                genConfig.put("responseSchema", schema)
            }
            if (useThinking && effort != "auto" && effort in supportedEfforts(modelId)) {
                val lowerModel = modelId.lowercase()
                val thinkingObj = if (lowerModel.contains("2.5")) {
                    val budget = when (effort) {
                        "low" -> 512
                        "medium" -> 2048
                        "high" -> 8192
                        else -> null
                    }
                    budget?.let { JSONObject().put("thinkingBudget", it) }
                } else {
                    JSONObject().put("thinkingLevel", effort.uppercase())
                }
                if (thinkingObj != null) {
                    genConfig.put("thinkingConfig", thinkingObj)
                }
            }
            val request = JSONObject()
                .put("systemInstruction", JSONObject().put("parts", JSONArray().put(JSONObject().put("text", systemInstruction))))
                .put("contents", JSONArray().put(
                    JSONObject().put("role", "user")
                        .put("parts", JSONArray().put(JSONObject().put("text", prompt)))
                ))
                .put("generationConfig", genConfig)

            val endpoint = URL("https://generativelanguage.googleapis.com/v1beta/models/$modelId:generateContent")
            val conn = endpoint.openConnection() as HttpURLConnection
            try {
                conn.requestMethod = "POST"
                conn.connectTimeout = 15_000
                conn.readTimeout = 45_000
                conn.doOutput = true
                conn.setRequestProperty("Content-Type", "application/json; charset=utf-8")
                conn.setRequestProperty("x-goog-api-key", cleanKey)
                conn.outputStream.use { it.write(request.toString().toByteArray(Charsets.UTF_8)) }

                val code = conn.responseCode
                val body = (if (code in 200..299) conn.inputStream else conn.errorStream)
                    ?.bufferedReader()?.use { it.readText() }.orEmpty()

                if (code !in 200..299) {
                    val detail = extractError(body)
                    // Auto-discover an available model for this API key on 404
                    if (code == 404 && !didAutoSwitchModel && attempt < MAX_ATTEMPTS - 1) {
                        didAutoSwitchModel = true
                        val models = runCatching { fetchAvailableModels(cleanKey) }.getOrDefault(emptyList())
                        val fallback = pickBestModel(models, DEFAULT_MODEL)
                        if (models.isNotEmpty() && fallback != modelId) {
                            modelId = fallback
                            onStatus("Switching to available model $modelId…")
                            continue
                        }
                    }
                    // Retry without thinkingConfig if the selected model rejects effort setting
                    if (code == 400 && useThinking && detail.contains("thinking", ignoreCase = true) && attempt < MAX_ATTEMPTS - 1) {
                        useThinking = false
                        continue
                    }
                    // Retry without strict responseSchema if the model rejects schema features
                    if (code == 400 && useSchema && detail.contains("schema", ignoreCase = true) && attempt < MAX_ATTEMPTS - 1) {
                        useSchema = false
                        continue
                    }
                    if (code in RETRYABLE && attempt < MAX_ATTEMPTS - 1) {
                        onStatus("Gemini is busy (HTTP $code). Retrying…")
                        delay(1_200L shl attempt)
                        continue
                    }
                    throw IllegalStateException(friendlyHttpError(code, detail))
                }
                val design = parseResponse(body, metadata, imageUri, sizePreset, requestedKind, colorMode, instruction)
                return@withContext GenerateOutcome(design = design, usedModel = modelId)
            } catch (e: SocketTimeoutException) {
                lastError = e
                if (attempt == MAX_ATTEMPTS - 1) throw IllegalStateException("Gemini timed out. Try again.", e)
                onStatus("Request timed out. Retrying…")
                delay(1_000L)
            } catch (e: IOException) {
                lastError = e
                if (attempt == MAX_ATTEMPTS - 1) throw IllegalStateException("Network error. Check your connection.", e)
                onStatus("Network issue. Retrying…")
                delay(1_200L shl attempt)
            } finally {
                conn.disconnect()
            }
        }
        throw IllegalStateException("Could not complete Gemini request.", lastError)
    }

    private class HttpFailure(val code: Int, val detail: String) : Exception(detail)

    private fun fetchAvailableModels(apiKey: String): List<String> {
        val conn = URL("https://generativelanguage.googleapis.com/v1beta/models").openConnection() as HttpURLConnection
        try {
            conn.requestMethod = "GET"
            conn.connectTimeout = 12_000
            conn.readTimeout = 15_000
            conn.setRequestProperty("Accept", "application/json")
            conn.setRequestProperty("x-goog-api-key", apiKey)

            val code = conn.responseCode
            val body = (if (code in 200..299) conn.inputStream else conn.errorStream)
                ?.bufferedReader()?.use { it.readText() }.orEmpty()

            if (code !in 200..299) {
                throw HttpFailure(code, extractError(body))
            }

            val arr = JSONObject(body).optJSONArray("models") ?: JSONArray()
            val excludedTokens = listOf("embedding", "tts", "imagen", "veo", "lyria", "live", "aqa", "audio")
            val result = mutableListOf<String>()
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val methods = obj.optJSONArray("supportedGenerationMethods") ?: continue
                var supportsGenerate = false
                for (j in 0 until methods.length()) {
                    if (methods.optString(j) == "generateContent") {
                        supportsGenerate = true
                        break
                    }
                }
                if (!supportsGenerate) continue
                val id = obj.optString("name").removePrefix("models/").trim()
                val lower = id.lowercase()
                if (id.isNotBlank() && lower.contains("gemini") && excludedTokens.none { lower.contains(it) }) {
                    result.add(id)
                }
            }
            return result
        } finally {
            conn.disconnect()
        }
    }

    private fun pickBestModel(available: List<String>, preferred: String): String {
        val cleanPreferred = preferred.trim()
        if (cleanPreferred in available) return cleanPreferred
        for (candidate in PREFERRED_MODEL_ORDER) {
            if (candidate in available) return candidate
        }
        return available.firstOrNull { it.contains("flash", ignoreCase = true) }
            ?: available.firstOrNull()
            ?: DEFAULT_MODEL
    }

    private fun friendlyHttpError(code: Int, detail: String): String {
        val clean = detail.take(180)
        return when (code) {
            400 -> if (clean.contains("API key", ignoreCase = true)) "Invalid API key (HTTP 400). Double-check the key in Settings." else "Request rejected (HTTP 400): $clean"
            401, 403 -> "API key rejected (HTTP $code): $clean"
            404 -> "Model not available for this key (HTTP 404). Tap Test connection in Settings."
            429 -> "Rate limit or quota reached (HTTP 429). Wait a moment and try again."
            else -> "Gemini HTTP $code: $clean"
        }
    }

    private fun extractError(raw: String): String {
        return try {
            JSONObject(raw).optJSONObject("error")?.optString("message").orEmpty()
                .ifBlank { "No details provided." }
        } catch (_: Exception) {
            "No details provided."
        }
    }

    private fun parseResponse(
        raw: String,
        metadata: LinkMetadata,
        imageUri: String,
        sizePreset: String,
        requestedKind: String,
        colorMode: String,
        instruction: String
    ): WidgetDesign {
        val parts = JSONObject(raw).optJSONArray("candidates")?.optJSONObject(0)
            ?.optJSONObject("content")?.optJSONArray("parts") ?: JSONArray()
        val text = buildString {
            for (i in 0 until parts.length()) {
                append(parts.optJSONObject(i)?.optString("text").orEmpty())
            }
        }.trim()
        val start = text.indexOf('{')
        val end = text.lastIndexOf('}')
        require(start >= 0 && end > start) {
            "Gemini returned an unexpected response format. Try again."
        }
        val json = JSONObject(text.substring(start, end + 1))

        val allowedUrls = LinkedHashSet<String>().apply {
            if (metadata.url.isNotBlank()) add(metadata.url)
            Regex("""https?://[^\\s<>"')]+""").findAll(instruction).forEach {
                add(it.value.trimEnd('.', ',', ';', ')', ']'))
            }
        }
        val items = buildList {
            val arr = json.optJSONArray("items") ?: JSONArray()
            for (i in 0 until minOf(arr.length(), 5)) {
                arr.optString(i).trim().takeIf { it.isNotBlank() }?.let { add(it.take(70)) }
            }
        }
        val actions = buildList {
            val arr = json.optJSONArray("actions") ?: JSONArray()
            for (i in 0 until minOf(arr.length(), 3)) {
                val obj = arr.optJSONObject(i) ?: continue
                val label = obj.optString("label").trim().take(22)
                val dest = obj.optString("url").trim()
                if (label.isNotBlank() && dest in allowedUrls) add(WidgetAction(label, dest))
            }
        }

        val kindRaw = json.optString("kind", "text").lowercase()
        val kind = if (requestedKind == "auto") kindRaw.takeIf { it in SUPPORTED_KINDS } ?: "text" else requestedKind

        return WidgetDesign(
            url = metadata.url,
            title = json.optString("title", metadata.title).ifBlank { metadata.title }.take(46),
            subtitle = json.optString("subtitle", metadata.description).take(96),
            buttonLabel = json.optString("buttonLabel", "Open").ifBlank { "Open" }.take(18),
            imageUri = imageUri,
            imageUrl = if (imageUri.isNotBlank()) "" else json.optString("imageUrl", metadata.imageUrl),
            backgroundColor = validHex(json.optString("backgroundColor"), "#1C2521"),
            textColor = validHex(json.optString("textColor"), "#EAF2EE"),
            accentColor = validHex(json.optString("accentColor"), "#A5D0BC"),
            colorMode = colorMode,
            sizePreset = sizePreset,
            kind = kind,
            eyebrow = json.optString("eyebrow").take(28),
            metricValue = json.optString("metricValue").take(16),
            metricLabel = json.optString("metricLabel").take(42),
            progressPercent = json.optInt("progressPercent", 0).coerceIn(0, 100),
            items = items,
            actions = actions,
            designNotes = json.optString("designNotes").take(160)
        )
    }

    private fun validHex(value: String, fallback: String): String =
        if (Regex("^#[0-9A-Fa-f]{6}$").matches(value)) value.uppercase() else fallback
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/ApiKeyVault.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'Preserves Android Keystore AES-256-GCM encryption for the user-supplied Gemini key on-device.',
    content: `package com.liveshine.linkwidget

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

object ApiKeyVault {
    private const val KEY_ALIAS = "com.liveshine.linkwidget.gemini_key_v1"
    private const val PREFS_NAME = "secure_api_credentials"
    private const val VALUE_KEY = "gemini_api_key_ciphertext"
    private const val IV_KEY = "gemini_api_key_iv"

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun hasSavedKey(context: Context): Boolean =
        prefs(context).contains(VALUE_KEY) && prefs(context).contains(IV_KEY)

    @Synchronized
    fun save(context: Context, apiKey: String) {
        require(apiKey.isNotBlank()) { "Enter an API key before saving." }
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, secretKey())
        val encrypted = cipher.doFinal(apiKey.trim().toByteArray(Charsets.UTF_8))
        check(
            prefs(context).edit()
                .putString(VALUE_KEY, Base64.encodeToString(encrypted, Base64.NO_WRAP))
                .putString(IV_KEY, Base64.encodeToString(cipher.iv, Base64.NO_WRAP))
                .commit()
        ) { "Could not save encrypted API key." }
    }

    @Synchronized
    fun read(context: Context): String? {
        val p = prefs(context)
        val encrypted = p.getString(VALUE_KEY, null) ?: return null
        val iv = p.getString(IV_KEY, null) ?: return null
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, secretKey(), GCMParameterSpec(128, Base64.decode(iv, Base64.NO_WRAP)))
        return String(cipher.doFinal(Base64.decode(encrypted, Base64.NO_WRAP)), Charsets.UTF_8)
    }

    @Synchronized
    fun clear(context: Context) {
        prefs(context).edit().remove(VALUE_KEY).remove(IV_KEY).commit()
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        if (ks.containsAlias(KEY_ALIAS)) ks.deleteEntry(KEY_ALIAS)
    }

    private fun secretKey(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getKey(KEY_ALIAS, null) as? SecretKey)?.let { return it }
        val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        gen.init(
            KeyGenParameterSpec.Builder(KEY_ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .setRandomizedEncryptionRequired(true)
                .build()
        )
        return gen.generateKey()
    }
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/LinkReader.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'Reads Open Graph title, description, and preview image safely with timeouts and byte caps.',
    content: `package com.liveshine.linkwidget

import java.net.HttpURLConnection
import java.net.URL

data class LinkMetadata(
    val url: String,
    val title: String,
    val description: String,
    val imageUrl: String
)

object LinkReader {
    fun read(url: String): LinkMetadata {
        val fallback = try { URL(url).host.removePrefix("www.") } catch (_: Exception) { url }
        var title = fallback
        var description = ""
        var imageUrl = ""
        val conn = URL(url).openConnection() as HttpURLConnection
        try {
            conn.requestMethod = "GET"
            conn.instanceFollowRedirects = true
            conn.connectTimeout = 7_000
            conn.readTimeout = 7_000
            conn.setRequestProperty("User-Agent", "Mozilla/5.0 WidgetStudio/1.0")
            conn.setRequestProperty("Accept", "text/html,application/xhtml+xml")
            if (conn.responseCode in 200..299 && conn.contentType?.contains("text/html") == true) {
                val html = conn.inputStream.bufferedReader().use { reader ->
                    val out = StringBuilder()
                    val buf = CharArray(8192)
                    var total = 0
                    while (total < 400_000) {
                        val n = reader.read(buf, 0, minOf(buf.size, 400_000 - total))
                        if (n <= 0) break
                        out.append(buf, 0, n)
                        total += n
                    }
                    out.toString()
                }
                title = decode(meta(html, "og:title")).ifBlank { decode(findTitle(html)) }.ifBlank { fallback }
                description = decode(meta(html, "og:description")).ifBlank { decode(meta(html, "description")) }
                val img = meta(html, "og:image").ifBlank { meta(html, "twitter:image") }
                imageUrl = try { if (img.isBlank()) "" else URL(URL(url), img).toString() } catch (_: Exception) { "" }
            }
        } finally {
            conn.disconnect()
        }
        return LinkMetadata(url, title.take(100), description.take(220), imageUrl)
    }

    private fun findTitle(html: String): String =
        Regex("<title[^>]*>(.*?)</title>", setOf(RegexOption.IGNORE_CASE, RegexOption.DOT_MATCHES_ALL))
            .find(html)?.groupValues?.getOrNull(1)?.replace(Regex("<[^>]+>"), "").orEmpty()

    private fun meta(html: String, key: String): String {
        for (tag in Regex("<meta\\\\b[^>]*>", RegexOption.IGNORE_CASE).findAll(html)) {
            val name = Regex("""(?:name|property)\\s*=\\s*["']([^"']+)["']""", RegexOption.IGNORE_CASE)
                .find(tag.value)?.groupValues?.getOrNull(1)
            if (!name.equals(key, ignoreCase = true)) continue
            return Regex("""content\\s*=\\s*["']([^"']*)["']""", RegexOption.IGNORE_CASE)
                .find(tag.value)?.groupValues?.getOrNull(1).orEmpty()
        }
        return ""
    }

    private fun decode(s: String): String = s
        .replace("&amp;", "&").replace("&quot;", "\\\"")
        .replace("&#39;", "'").replace("&#x27;", "'")
        .replace("&lt;", "<").replace("&gt;", ">")
        .trim()
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/AppUpdateChecker.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'Adds optional SHA-256 verification metadata parsed from GitHub Releases so downloaded APKs can be checked before install.',
    content: `package com.liveshine.linkwidget

import android.content.Context
import android.os.Build
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

data class AppUpdate(
    val versionCode: Long,
    val versionName: String,
    val downloadUrl: String,
    val sha256: String?
)

data class LatestBuildInfo(
    val installedCode: Long,
    val installedName: String,
    val latestCode: Long?,
    val latestName: String?,
    val publishedDate: String?,
    val update: AppUpdate?,
    val error: String? = null
) {
    private val versionCmp: Int?
        get() = if (latestName != null) {
            AppUpdateChecker.compareVersionNames(latestName, installedName)
        } else {
            null
        }

    val isSameName: Boolean
        get() = latestName != null && (
            versionCmp == 0 ||
                AppUpdateChecker.normalizeVersionName(latestName)
                    .equals(AppUpdateChecker.normalizeVersionName(installedName), ignoreCase = true)
            )

    val isUpdateAvailable: Boolean
        get() {
            val cmp = versionCmp
            return when {
                update == null || latestName == null || isSameName -> false
                cmp != null -> cmp > 0
                latestCode != null -> latestCode > installedCode
                else -> false
            }
        }

    val isUpToDate: Boolean
        get() = latestName != null && (isSameName || (versionCmp == null && latestCode != null && latestCode == installedCode))

    val isInstalledNewer: Boolean
        get() {
            val cmp = versionCmp
            return when {
                latestName == null || isSameName -> false
                cmp != null -> cmp < 0
                latestCode != null -> latestCode < installedCode
                else -> false
            }
        }
}

object AppUpdateChecker {
    private const val LATEST_API =
        "https://api.github.com/repos/liveshine/Widgets/releases/latest"

    fun normalizeVersionName(raw: String): String {
        return raw.trim()
            .removePrefix("Widget Studio")
            .trim()
            .removePrefix("v")
            .removePrefix("V")
            .trim()
    }

    /**
     * Compares leading numeric version parts (e.g. "0.3.51-abc" vs "0.4").
     * Returns > 0 if [a] is newer than [b], 0 if equal, < 0 if older,
     * or null if either string does not start with a numeric version.
     */
    fun compareVersionNames(a: String, b: String): Int? {
        val partsA = parseNumericVersion(a) ?: return null
        val partsB = parseNumericVersion(b) ?: return null
        val maxLen = maxOf(partsA.size, partsB.size)
        for (i in 0 until maxLen) {
            val va = partsA.getOrElse(i) { 0 }
            val vb = partsB.getOrElse(i) { 0 }
            if (va != vb) return va.compareTo(vb)
        }
        return 0
    }

    private fun parseNumericVersion(raw: String): List<Int>? {
        val clean = normalizeVersionName(raw)
        val match = Regex("^(\\\\d+(?:\\\\.\\\\d+)*)").find(clean) ?: return null
        return match.groupValues[1].split('.').mapNotNull { it.toIntOrNull() }
            .takeIf { it.isNotEmpty() }
    }

    fun currentVersionLabel(context: Context): String {
        return try {
            val info = context.packageManager.getPackageInfo(context.packageName, 0)
            val code = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
            val name = info.versionName ?: "0.4"
            "v$name (Build $code)"
        } catch (_: Exception) {
            "v0.4"
        }
    }

    fun fetchLatestBuild(context: Context): LatestBuildInfo {
        val (installedCode, installedName) = try {
            val info = context.packageManager.getPackageInfo(context.packageName, 0)
            val code = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
            code to (info.versionName ?: "0.4")
        } catch (_: Exception) {
            0L to "0.4"
        }

        val conn = URL(LATEST_API).openConnection() as HttpURLConnection
        return try {
            conn.requestMethod = "GET"
            conn.connectTimeout = 8_000
            conn.readTimeout = 10_000
            conn.setRequestProperty("Accept", "application/vnd.github+json")
            conn.setRequestProperty("User-Agent", "WidgetStudio-Updater")
            val status = conn.responseCode
            if (status != HttpURLConnection.HTTP_OK) {
                return LatestBuildInfo(
                    installedCode = installedCode,
                    installedName = installedName,
                    latestCode = null,
                    latestName = null,
                    publishedDate = null,
                    update = null,
                    error = "Could not check latest release (HTTP $status)."
                )
            }
            val release = JSONObject(conn.inputStream.bufferedReader().use { it.readText() })
            if (release.optBoolean("draft") || release.optBoolean("prerelease")) {
                return LatestBuildInfo(
                    installedCode = installedCode,
                    installedName = installedName,
                    latestCode = null,
                    latestName = null,
                    publishedDate = null,
                    update = null,
                    error = "No stable release published yet."
                )
            }
            val body = release.optString("body")
            val code = Regex("(?m)^VERSION_CODE=(\\\\d+)\\\\s*$").find(body)?.groupValues?.getOrNull(1)?.toLongOrNull()
            val name = Regex("(?m)^VERSION_NAME=([^\\\\r\\\\n]+)").find(body)?.groupValues?.getOrNull(1)?.trim()
                ?: release.optString("tag_name").takeIf { it.isNotBlank() }
                ?: release.optString("name", "Latest")
            val cleanLatestName = normalizeVersionName(name).ifBlank { name }
            val sha = Regex("(?m)^SHA256=([A-Fa-f0-9]{64})\\\\s*$").find(body)?.groupValues?.getOrNull(1)?.lowercase()
            val published = release.optString("published_at").take(10).ifBlank { null }
            val assets = release.optJSONArray("assets")
            var apkUrl: String? = null
            var fallbackUrl: String? = null
            if (assets != null) {
                for (i in 0 until assets.length()) {
                    val asset = assets.optJSONObject(i) ?: continue
                    val assetName = asset.optString("name")
                    val url = asset.optString("browser_download_url").takeIf { it.startsWith("https://") } ?: continue
                    if (assetName == "widget-studio.apk") {
                        apkUrl = url
                        break
                    }
                    if (fallbackUrl == null && assetName.startsWith("widget-studio") && assetName.endsWith(".apk")) {
                        fallbackUrl = url
                    }
                }
            }
            val cmp = compareVersionNames(cleanLatestName, installedName)
            val isSame = cmp == 0 || cleanLatestName.equals(normalizeVersionName(installedName), ignoreCase = true)
            val isStrictlyNewer = when {
                isSame -> false
                cmp != null -> cmp > 0
                code != null -> code > installedCode
                else -> false
            }
            val latestAppUpdate = if (isStrictlyNewer && (apkUrl != null || fallbackUrl != null)) {
                AppUpdate(code ?: installedCode, cleanLatestName, apkUrl ?: fallbackUrl.orEmpty(), sha)
            } else {
                null
            }
            LatestBuildInfo(
                installedCode = installedCode,
                installedName = installedName,
                latestCode = code,
                latestName = cleanLatestName,
                publishedDate = published,
                update = latestAppUpdate
            )
        } catch (e: Exception) {
            LatestBuildInfo(
                installedCode = installedCode,
                installedName = installedName,
                latestCode = null,
                latestName = null,
                publishedDate = null,
                update = null,
                error = e.message ?: "Network error while checking releases."
            )
        } finally {
            conn.disconnect()
        }
    }

    fun findUpdate(context: Context): AppUpdate? {
        val info = fetchLatestBuild(context)
        return if (info.isUpdateAvailable) info.update else null
    }

    fun verifySha256(file: File, expectedHex: String): Boolean {
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buf = ByteArray(8192)
            while (true) {
                val read = input.read(buf)
                if (read <= 0) break
                digest.update(buf, 0, read)
            }
        }
        val actual = digest.digest().joinToString("") { "%02x".format(it) }
        return actual.equals(expectedHex, ignoreCase = true)
    }
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/UpdaterManager.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'Non-blocking coroutine APK downloader with DownloadManager, optional SHA-256 check, unknown-source permission flow, and Android installer launch.',
    content: `package com.liveshine.linkwidget

import android.app.DownloadManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.Settings
import androidx.core.content.FileProvider
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import java.io.File

data class UpdateDownloadProgress(
    val downloadedBytes: Long = 0L,
    val totalBytes: Long = -1L,
    val percent: Int? = null,
    val status: String = "Starting download…"
)

sealed class UpdateResult {
    data class InstalledPromptOpened(val downloadId: Long) : UpdateResult()
    data class NeedsInstallPermission(val downloadId: Long) : UpdateResult()
    data class Failed(val message: String) : UpdateResult()
}

object UpdaterManager {
    private fun formatReason(reason: Int): String = when (reason) {
        DownloadManager.ERROR_CANNOT_RESUME -> "cannot resume"
        DownloadManager.ERROR_DEVICE_NOT_FOUND -> "storage unavailable"
        DownloadManager.ERROR_FILE_ALREADY_EXISTS -> "file already exists"
        DownloadManager.ERROR_FILE_ERROR -> "file write error"
        DownloadManager.ERROR_HTTP_DATA_ERROR -> "network data error"
        DownloadManager.ERROR_INSUFFICIENT_SPACE -> "not enough storage"
        DownloadManager.ERROR_TOO_MANY_REDIRECTS -> "too many redirects"
        DownloadManager.ERROR_UNHANDLED_HTTP_CODE -> "unexpected HTTP response"
        DownloadManager.ERROR_UNKNOWN -> "unknown error"
        else -> if (reason != 0) "code $reason" else "unknown error"
    }

    suspend fun downloadAndInstall(
        context: Context,
        update: AppUpdate,
        onProgress: (UpdateDownloadProgress) -> Unit = {}
    ): UpdateResult =
        withContext(Dispatchers.IO) {
            val safeVer = AppUpdateChecker.normalizeVersionName(update.versionName)
                .replace(Regex("[^A-Za-z0-9._-]"), "-")
                .ifBlank { update.versionCode.toString() }
            val fileName = "widget-studio-v$safeVer-b\${update.versionCode}.apk"
            val targetFile = File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), fileName)
            if (targetFile.exists()) targetFile.delete()

            withContext(Dispatchers.Main) {
                onProgress(UpdateDownloadProgress(status = "Starting download…"))
            }

            val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            val request = DownloadManager.Request(Uri.parse(update.downloadUrl))
                .setTitle("Widget Studio v$safeVer")
                .setDescription("Downloading version v$safeVer")
                .setMimeType("application/vnd.android.package-archive")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setAllowedOverMetered(true)
                .setAllowedOverRoaming(false)
                .setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS, fileName)

            val downloadId = try {
                manager.enqueue(request)
            } catch (e: Exception) {
                return@withContext UpdateResult.Failed(e.message ?: "Could not start download.")
            }

            var status = DownloadManager.STATUS_PENDING
            var reason = 0
            var downloaded = 0L
            var total = -1L
            var lastEmittedKey = ""

            for (attempt in 0 until 480) {
                manager.query(DownloadManager.Query().setFilterById(downloadId))?.use { cursor ->
                    if (cursor.moveToFirst()) {
                        status = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
                        reason = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON))
                        downloaded = cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR))
                        total = cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES))
                    }
                }
                val percent = if (total > 0L) {
                    ((downloaded * 100L) / total).toInt().coerceIn(0, 100)
                } else {
                    null
                }
                val label = when (status) {
                    DownloadManager.STATUS_PENDING -> "Waiting for download…"
                    DownloadManager.STATUS_PAUSED -> "Download paused…"
                    DownloadManager.STATUS_RUNNING -> "Downloading v$safeVer…"
                    DownloadManager.STATUS_SUCCESSFUL -> "Download complete"
                    else -> "Preparing download…"
                }
                val key = "$label|$percent|\${downloaded / 65536L}|$total"
                if (key != lastEmittedKey) {
                    lastEmittedKey = key
                    val snapshot = UpdateDownloadProgress(
                        downloadedBytes = downloaded,
                        totalBytes = total,
                        percent = percent,
                        status = label
                    )
                    withContext(Dispatchers.Main) { onProgress(snapshot) }
                }
                if (status == DownloadManager.STATUS_SUCCESSFUL || status == DownloadManager.STATUS_FAILED) {
                    break
                }
                delay(250)
            }

            if (status != DownloadManager.STATUS_SUCCESSFUL) {
                return@withContext UpdateResult.Failed("Download failed (\${formatReason(reason)}). Try again.")
            }

            if (!update.sha256.isNullOrBlank() && targetFile.exists()) {
                withContext(Dispatchers.Main) {
                    onProgress(
                        UpdateDownloadProgress(
                            downloadedBytes = targetFile.length(),
                            totalBytes = targetFile.length(),
                            percent = 100,
                            status = "Verifying checksum…"
                        )
                    )
                }
                val valid = AppUpdateChecker.verifySha256(targetFile, update.sha256)
                if (!valid) {
                    targetFile.delete()
                    return@withContext UpdateResult.Failed("Update checksum mismatch. Download cancelled.")
                }
            }

            withContext(Dispatchers.Main) {
                onProgress(
                    UpdateDownloadProgress(
                        downloadedBytes = targetFile.length().takeIf { it > 0L } ?: downloaded,
                        totalBytes = targetFile.length().takeIf { it > 0L } ?: total,
                        percent = 100,
                        status = "Opening Android installer…"
                    )
                )
            }

            openInstaller(context, downloadId, targetFile)
        }

    fun canInstallUnknownApps(context: Context): Boolean =
        Build.VERSION.SDK_INT < Build.VERSION_CODES.O || context.packageManager.canRequestPackageInstalls()

    fun openInstaller(context: Context, downloadId: Long, fallbackFile: File? = null): UpdateResult {
        if (!canInstallUnknownApps(context)) {
            val settingsIntent = Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:\${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(settingsIntent)
            return UpdateResult.NeedsInstallPermission(downloadId)
        }

        val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val apkUri: Uri? = if (fallbackFile != null && fallbackFile.exists()) {
            FileProvider.getUriForFile(context, "\${context.packageName}.fileprovider", fallbackFile)
        } else {
            manager.getUriForDownloadedFile(downloadId)
        }

        if (apkUri == null) {
            return UpdateResult.Failed("Downloaded APK could not be opened. Try again.")
        }

        val installIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(apkUri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        return try {
            context.startActivity(installIntent)
            UpdateResult.InstalledPromptOpened(downloadId)
        } catch (e: Exception) {
            UpdateResult.Failed(e.message ?: "Could not launch Android installer.")
        }
    }
}
`,
  },
];
