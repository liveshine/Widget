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
    <external-path name="public_updates" path="Download/" />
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
import kotlin.math.roundToInt

data class WidgetAction(val label: String, val url: String)

data class CustomProperty(
    val key: String,
    val label: String,
    val type: String = TYPE_TEXT,
    val value: String = "",
    val options: List<String> = emptyList(),
    val field: String = ""
) {
    companion object {
        const val TYPE_TEXT = "text"
        const val TYPE_NUMBER = "number"
        const val TYPE_TOGGLE = "toggle"
        const val TYPE_CHOICE = "choice"
        const val TYPE_COLOR = "color"
        val ALLOWED_TYPES = setOf(TYPE_TEXT, TYPE_NUMBER, TYPE_TOGGLE, TYPE_CHOICE, TYPE_COLOR)
    }
}

data class WidgetDesign(
    val id: String = "w_\${System.currentTimeMillis()}_\${(100..999).random()}",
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
    val visualStyle: String = STYLE_BENTO,
    val sizePreset: String = "4x2",
    val kind: String = "progress",
    val eyebrow: String = "",
    val metricValue: String = "",
    val metricLabel: String = "",
    val progressPercent: Int = 0,
    val currentValue: Int = 0,
    val targetValue: Int = 100,
    val stepSize: Int = 10,
    val items: List<String> = emptyList(),
    val checkedItems: List<Boolean> = emptyList(),
    val sparkline: List<Int> = emptyList(),
    val liveSource: String = LIVE_NONE,
    val liveCity: String = "London",
    val lastUpdated: String = "",
    val actions: List<WidgetAction> = emptyList(),
    val customProps: List<CustomProperty> = emptyList(),
    val designNotes: String = "",
    val createdByAi: Boolean = false
) {
    fun background(): Int = parseColor(backgroundColor, Color.rgb(28, 37, 33))
    fun foreground(): Int = ensureReadable(background(), parseColor(textColor, Color.rgb(234, 242, 238)), 4.5)
    fun accent(): Int = ensureReadable(background(), parseColor(accentColor, Color.rgb(165, 208, 188)), 3.0)
    fun onAccent(): Int = bestOnColor(accent())

    fun normalizedChecked(): List<Boolean> =
        List(items.size) { idx -> checkedItems.getOrElse(idx) { false } }

    fun completedCount(): Int = normalizedChecked().count { it }

    fun toggleChecklistItem(index: Int): WidgetDesign {
        if (index !in items.indices) return this
        val next = normalizedChecked().toMutableList()
        next[index] = !next[index]
        val done = next.count { it }
        return copy(
            checkedItems = next,
            progressPercent = if (items.isNotEmpty()) ((done * 100f) / items.size).roundToInt() else 0,
            metricLabel = "$done of \${items.size} done"
        )
    }

    fun adjustProgress(direction: Int): WidgetDesign {
        val safeTarget = targetValue.coerceAtLeast(1)
        val safeStep = stepSize.coerceAtLeast(1)
        val baseCurrent = if (targetValue in 1..999 && currentValue >= 0) {
            currentValue
        } else {
            ((progressPercent / 100f) * safeTarget).roundToInt()
        }
        val nextCurrent = (baseCurrent + direction * safeStep).coerceIn(0, safeTarget)
        val nextPct = ((nextCurrent * 100f) / safeTarget).roundToInt().coerceIn(0, 100)
        val updatedLabel = if (safeTarget != 100) {
            val unit = metricLabel.substringAfterLast(" ", "done")
                .takeIf { it.isNotBlank() && it.all { ch -> ch.isLetter() } } ?: "done"
            "$nextCurrent of $safeTarget $unit"
        } else {
            "$nextPct% complete"
        }
        return copy(
            currentValue = nextCurrent,
            targetValue = safeTarget,
            progressPercent = nextPct,
            metricValue = if (safeTarget != 100) "$nextCurrent/$safeTarget" else "$nextPct%",
            metricLabel = updatedLabel
        )
    }

    fun effectiveCustomProps(): List<CustomProperty> {
        if (customProps.isNotEmpty()) return customProps
        val base = mutableListOf(
            CustomProperty("showEyebrow", "Show eyebrow", CustomProperty.TYPE_TOGGLE, "true", field = "showEyebrow"),
            CustomProperty("showSubtitle", "Show subtitle", CustomProperty.TYPE_TOGGLE, "true", field = "showSubtitle"),
            CustomProperty("density", "Spacing", CustomProperty.TYPE_CHOICE, "cozy", listOf("cozy", "compact"), field = "density"),
            CustomProperty("accentColor", "Accent color", CustomProperty.TYPE_COLOR, accentColor, field = "accentColor")
        )
        when (kind) {
            "progress" -> {
                base.add(CustomProperty("targetValue", "Daily goal", CustomProperty.TYPE_NUMBER, targetValue.coerceAtLeast(1).toString(), field = "targetValue"))
                base.add(CustomProperty("stepSize", "+/− step", CustomProperty.TYPE_NUMBER, stepSize.coerceAtLeast(1).toString(), field = "stepSize"))
            }
            "metric" -> {
                if (liveSource == LIVE_WEATHER) {
                    base.add(CustomProperty("liveCity", "City", CustomProperty.TYPE_TEXT, liveCity.ifBlank { "London" }, field = "liveCity"))
                } else {
                    base.add(CustomProperty("metricValue", "Main value", CustomProperty.TYPE_TEXT, metricValue, field = "metricValue"))
                    base.add(CustomProperty("metricLabel", "Unit label", CustomProperty.TYPE_TEXT, metricLabel, field = "metricLabel"))
                }
            }
            "actions" -> {
                base.add(CustomProperty("buttonLabel", "Default button", CustomProperty.TYPE_TEXT, buttonLabel, field = "buttonLabel"))
            }
        }
        return base
    }

    fun customPropValue(key: String, fallback: String = ""): String =
        customProps.firstOrNull { it.key == key || it.field == key }?.value ?: fallback

    fun customPropBool(key: String, fallback: Boolean = true): Boolean {
        val raw = customPropValue(key, "")
        if (raw.isBlank()) return fallback
        return raw.lowercase() != "false" && raw != "0"
    }

    fun applyCustomProp(key: String, rawValue: String): WidgetDesign {
        val props = effectiveCustomProps().toMutableList()
        val idx = props.indexOfFirst { it.key == key }
        if (idx < 0) return this
        val target = props[idx]
        var nextVal = when (target.type) {
            CustomProperty.TYPE_TOGGLE -> if (rawValue.lowercase() == "false" || rawValue == "0") "false" else "true"
            CustomProperty.TYPE_COLOR -> validHex(rawValue, target.value.ifBlank { accentColor })
            else -> rawValue.take(96)
        }
        val binding = target.field.ifBlank { target.key }
        var updated = this
        when (binding) {
            "title" -> updated = updated.copy(title = nextVal.take(46).ifBlank { updated.title })
            "subtitle" -> updated = updated.copy(subtitle = nextVal.take(96))
            "eyebrow" -> updated = updated.copy(eyebrow = nextVal.take(28))
            "buttonLabel" -> updated = updated.copy(buttonLabel = nextVal.take(18).ifBlank { "Open" })
            "metricValue" -> updated = updated.copy(metricValue = nextVal.take(16))
            "metricLabel" -> updated = updated.copy(metricLabel = nextVal.take(42))
            "liveCity" -> updated = updated.copy(liveCity = nextVal.take(48).ifBlank { "London" })
            "backgroundColor" -> updated = updated.copy(colorMode = COLOR_CUSTOM, backgroundColor = validHex(nextVal, updated.backgroundColor))
            "textColor" -> updated = updated.copy(colorMode = COLOR_CUSTOM, textColor = validHex(nextVal, updated.textColor))
            "accentColor" -> updated = updated.copy(colorMode = COLOR_CUSTOM, accentColor = validHex(nextVal, updated.accentColor))
            "visualStyle" -> nextVal.lowercase().takeIf { it in VISUAL_STYLES }?.let { updated = updated.copy(visualStyle = it) }
            "cornerStyle" -> nextVal.lowercase().takeIf { it in setOf("system", "rounded", "compact") }?.let { updated = updated.copy(cornerStyle = it) }
            "sizePreset" -> nextVal.lowercase().takeIf { it in setOf("2x1", "2x2", "4x2", "4x3") }?.let { updated = updated.copy(sizePreset = it) }
            "targetValue" -> {
                val t = nextVal.filter { it.isDigit() }.toIntOrNull()?.coerceIn(1, 100000) ?: 100
                val cur = updated.currentValue.coerceIn(0, t)
                val pct = ((cur * 100f) / t).roundToInt().coerceIn(0, 100)
                updated = updated.copy(
                    targetValue = t,
                    currentValue = cur,
                    progressPercent = pct,
                    metricValue = if (t != 100) "$cur/$t" else "$pct%"
                )
                nextVal = t.toString()
            }
            "currentValue" -> {
                val safeT = updated.targetValue.coerceAtLeast(1)
                val cur = nextVal.filter { it.isDigit() }.toIntOrNull()?.coerceIn(0, safeT) ?: 0
                val pct = ((cur * 100f) / safeT).roundToInt().coerceIn(0, 100)
                updated = updated.copy(
                    currentValue = cur,
                    progressPercent = pct,
                    metricValue = if (safeT != 100) "$cur/$safeT" else "$pct%"
                )
                nextVal = cur.toString()
            }
            "stepSize" -> {
                val st = nextVal.filter { it.isDigit() }.toIntOrNull()?.coerceIn(1, 1000) ?: 1
                updated = updated.copy(stepSize = st)
                nextVal = st.toString()
            }
        }
        props[idx] = target.copy(value = nextVal)
        return updated.copy(customProps = props)
    }

    fun toJson(): String {
        val itemArray = JSONArray().apply {
            items.take(5).forEach { put(it.take(70)) }
        }
        val checkedArray = JSONArray().apply {
            normalizedChecked().take(5).forEach { put(it) }
        }
        val sparkArray = JSONArray().apply {
            sparkline.take(12).forEach { put(it) }
        }
        val actionArray = JSONArray().apply {
            actions.take(4).forEach {
                put(JSONObject().put("label", it.label.take(22)).put("url", it.url))
            }
        }
        val propsArray = JSONArray().apply {
            customProps.take(10).forEach { prop ->
                val opts = JSONArray().apply { prop.options.take(6).forEach { put(it.take(24)) } }
                put(
                    JSONObject()
                        .put("key", prop.key.take(32))
                        .put("label", prop.label.take(32))
                        .put("type", prop.type)
                        .put("value", prop.value.take(96))
                        .put("options", opts)
                        .put("field", prop.field.take(28))
                )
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
            .put("visualStyle", visualStyle)
            .put("sizePreset", sizePreset)
            .put("kind", kind)
            .put("eyebrow", eyebrow.take(28))
            .put("metricValue", metricValue.take(16))
            .put("metricLabel", metricLabel.take(42))
            .put("progressPercent", progressPercent.coerceIn(0, 100))
            .put("currentValue", currentValue.coerceIn(0, 100000))
            .put("targetValue", targetValue.coerceIn(1, 100000))
            .put("stepSize", stepSize.coerceIn(1, 1000))
            .put("items", itemArray)
            .put("checkedItems", checkedArray)
            .put("sparkline", sparkArray)
            .put("liveSource", liveSource)
            .put("liveCity", liveCity.take(48))
            .put("lastUpdated", lastUpdated.take(24))
            .put("actions", actionArray)
            .put("customProps", propsArray)
            .put("designNotes", designNotes.take(160))
            .put("createdByAi", createdByAi)
            .toString()
    }

    companion object {
        const val COLOR_DYNAMIC = "dynamic"
        const val COLOR_AI = "ai"
        const val COLOR_CUSTOM = "custom"

        const val STYLE_BENTO = "bento"
        const val STYLE_GLASS = "glass"
        const val STYLE_BOLD = "bold"
        const val STYLE_MINIMAL = "minimal"

        const val LIVE_NONE = "none"
        const val LIVE_WEATHER = "weather"
        const val LIVE_CRYPTO = "crypto"
        const val LIVE_FX = "fx"
        const val LIVE_QUOTE = "quote"

        val VISUAL_STYLES = listOf(STYLE_BENTO, STYLE_GLASS, STYLE_BOLD, STYLE_MINIMAL)
        val LIVE_SOURCES = listOf(LIVE_NONE, LIVE_WEATHER, LIVE_CRYPTO, LIVE_FX, LIVE_QUOTE)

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
                val parsedChecked = buildList {
                    val arr = json.optJSONArray("checkedItems") ?: JSONArray()
                    for (i in 0 until minOf(arr.length(), parsedItems.size)) {
                        add(arr.optBoolean(i, false))
                    }
                }
                val parsedSpark = buildList {
                    val arr = json.optJSONArray("sparkline") ?: JSONArray()
                    for (i in 0 until minOf(arr.length(), 12)) {
                        add(arr.optInt(i, 0))
                    }
                }
                val parsedActions = buildList {
                    val arr = json.optJSONArray("actions") ?: JSONArray()
                    for (i in 0 until minOf(arr.length(), 4)) {
                        val obj = arr.optJSONObject(i) ?: continue
                        val label = obj.optString("label").trim().take(22)
                        val dest = obj.optString("url").trim()
                        if (label.isNotBlank() && isWebUrl(dest)) add(WidgetAction(label, dest))
                    }
                }
                val parsedProps = sanitizeCustomPropsJson(json.optJSONArray("customProps"))

                val rawKind = json.optString("kind", "progress").lowercase()
                val rawMode = json.optString("colorMode", COLOR_DYNAMIC).lowercase()
                val rawStyle = json.optString("visualStyle", STYLE_BENTO).lowercase()
                val rawLive = json.optString("liveSource", LIVE_NONE).lowercase()
                val pct = json.optInt("progressPercent", 0).coerceIn(0, 100)
                val target = json.optInt("targetValue", 100).coerceIn(1, 100000)
                val current = if (json.has("currentValue")) {
                    json.optInt("currentValue", 0).coerceIn(0, 100000)
                } else {
                    ((pct / 100f) * target).roundToInt()
                }
                val step = json.optInt("stepSize", if (target <= 20) 1 else 10).coerceIn(1, 1000)

                WidgetDesign(
                    id = json.optString("id").ifBlank { "w_\${System.currentTimeMillis()}_\${(100..999).random()}" },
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
                    visualStyle = if (rawStyle in VISUAL_STYLES) rawStyle else STYLE_BENTO,
                    sizePreset = json.optString("sizePreset", "4x2"),
                    kind = if (rawKind in allowedKinds) rawKind else "progress",
                    eyebrow = json.optString("eyebrow").take(28),
                    metricValue = json.optString("metricValue").take(16),
                    metricLabel = json.optString("metricLabel").take(42),
                    progressPercent = pct,
                    currentValue = current,
                    targetValue = target,
                    stepSize = step,
                    items = parsedItems,
                    checkedItems = parsedChecked,
                    sparkline = parsedSpark,
                    liveSource = if (rawLive in LIVE_SOURCES) rawLive else LIVE_NONE,
                    liveCity = json.optString("liveCity", "London").ifBlank { "London" }.take(48),
                    lastUpdated = json.optString("lastUpdated").take(24),
                    actions = parsedActions,
                    customProps = parsedProps,
                    designNotes = json.optString("designNotes").take(160),
                    createdByAi = json.optBoolean("createdByAi", false)
                )
            } catch (_: Exception) {
                null
            }
        }

        fun sanitizeCustomPropsJson(arr: JSONArray?): List<CustomProperty> {
            if (arr == null) return emptyList()
            val seen = LinkedHashSet<String>()
            val out = mutableListOf<CustomProperty>()
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val key = obj.optString("key").trim().replace(Regex("[^a-zA-Z0-9_-]"), "").take(32)
                val label = obj.optString("label").trim().take(32)
                if (key.isBlank() || label.isBlank() || !seen.add(key)) continue
                val rawType = obj.optString("type", CustomProperty.TYPE_TEXT).lowercase()
                val type = if (rawType in CustomProperty.ALLOWED_TYPES) rawType else CustomProperty.TYPE_TEXT
                val opts = buildList {
                    val oArr = obj.optJSONArray("options")
                    if (type == CustomProperty.TYPE_CHOICE && oArr != null) {
                        for (j in 0 until minOf(oArr.length(), 6)) {
                            oArr.optString(j).trim().take(24).takeIf { it.isNotBlank() }?.let { add(it) }
                        }
                    }
                }
                var value = obj.optString("value").trim().take(96)
                when (type) {
                    CustomProperty.TYPE_TOGGLE -> {
                        value = if (value.lowercase() == "false" || value == "0") "false" else "true"
                    }
                    CustomProperty.TYPE_COLOR -> {
                        value = validHex(value, "#A5D0BC")
                    }
                    CustomProperty.TYPE_CHOICE -> {
                        if (opts.size >= 2 && value !in opts) value = opts.first()
                    }
                }
                val field = obj.optString("field").trim().take(28)
                out.add(CustomProperty(key, label, type, value, if (opts.size >= 2) opts else emptyList(), field))
                if (out.size >= 10) break
            }
            return out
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
    private const val DEFAULTS_SEEDED = "defaults_seeded_v2"

    val SAMPLE_WIDGETS: List<WidgetDesign> = listOf(
        WidgetDesign(
            id = "sample-habit-water",
            url = "",
            title = "Daily hydration",
            subtitle = "Tap + or − right on your home screen",
            buttonLabel = "Add",
            backgroundColor = "#142621",
            textColor = "#EAF6F1",
            accentColor = "#7AD9B3",
            colorMode = WidgetDesign.COLOR_DYNAMIC,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_BENTO,
            sizePreset = "4x2",
            kind = "progress",
            eyebrow = "Habit ring",
            metricValue = "5/8",
            metricLabel = "5 of 8 glasses",
            progressPercent = 63,
            currentValue = 5,
            targetValue = 8,
            stepSize = 1,
            designNotes = "Interactive ring widget: tap − and + directly from the home screen."
        ),
        WidgetDesign(
            id = "sample-checklist-today",
            url = "",
            title = "Today's focus",
            subtitle = "Tap any row to check it off",
            buttonLabel = "Done",
            backgroundColor = "#18202B",
            textColor = "#EEF3FA",
            accentColor = "#8FB8FF",
            colorMode = WidgetDesign.COLOR_CUSTOM,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_BENTO,
            sizePreset = "4x3",
            kind = "list",
            eyebrow = "Checklist",
            metricLabel = "1 of 4 done",
            progressPercent = 25,
            items = listOf(
                "Review morning plan",
                "Deep work sprint (45m)",
                "Walk outside for 20 min",
                "Read 15 pages"
            ),
            checkedItems = listOf(true, false, false, false),
            designNotes = "Live interactive checklist — tap any task row to tick or untick."
        ),
        WidgetDesign(
            id = "sample-live-weather",
            url = "https://open-meteo.com",
            title = "London",
            subtitle = "Tap Refresh for live Open-Meteo data",
            buttonLabel = "Refresh",
            backgroundColor = "#1F2633",
            textColor = "#EDF2FA",
            accentColor = "#92C5FD",
            colorMode = WidgetDesign.COLOR_CUSTOM,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_GLASS,
            sizePreset = "4x2",
            kind = "metric",
            eyebrow = "Live weather",
            metricValue = "18°C",
            metricLabel = "London · Open-Meteo",
            progressPercent = 60,
            sparkline = listOf(14, 15, 16, 18, 19, 17, 15),
            liveSource = WidgetDesign.LIVE_WEATHER,
            liveCity = "London",
            lastUpdated = "Tap refresh",
            designNotes = "Switch city or feed (Weather, BTC, EUR/USD, Quote) in Customize."
        ),
        WidgetDesign(
            id = "sample-actions-hub",
            url = "https://docs.google.com",
            title = "Workspace hub",
            subtitle = "Your everyday shortcuts in one Bento grid",
            buttonLabel = "Open",
            backgroundColor = "#2A1E1B",
            textColor = "#FBF0EC",
            accentColor = "#F4AC8D",
            colorMode = WidgetDesign.COLOR_CUSTOM,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_BOLD,
            sizePreset = "4x2",
            kind = "actions",
            eyebrow = "Shortcuts",
            actions = listOf(
                WidgetAction("Docs", "https://docs.google.com"),
                WidgetAction("Calendar", "https://calendar.google.com"),
                WidgetAction("Mail", "https://mail.google.com"),
                WidgetAction("Drive", "https://drive.google.com")
            ),
            designNotes = "2x2 Bento shortcut grid with high-contrast bold styling."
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
        val recentJson = JSONArray().apply { recent.forEach { put(it.toJson()) } }
        prefs(context).edit()
            .putString(LATEST, design.toJson())
            .putString(RECENT, recentJson.toString())
            .apply()
    }

    fun updateWidgetAndLibrary(context: Context, widgetId: Int, updated: WidgetDesign) {
        val p = prefs(context)
        val editor = p.edit()
        if (widgetId != -1) {
            editor.putString("widget_$widgetId", updated.toJson())
        }
        val latest = getLatest(context)
        if (latest == null || latest.id == updated.id) {
            editor.putString(LATEST, updated.toJson())
        }
        val recent = getRecent(context).map { if (it.id == updated.id) updated else it }
        val recentJson = JSONArray().apply { recent.forEach { put(it.toJson()) } }
        editor.putString(RECENT, recentJson.toString())
        editor.apply()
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
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/WidgetVisuals.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'Pure Android Canvas bitmap renderers for progress rings, sparkline charts, Bento/Glass backdrops, and checkboxes.',
    content: `package com.liveshine.linkwidget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import kotlin.math.max
import kotlin.math.min

/**
 * Pure Android Canvas bitmap renderers for Jetpack Glance widgets.
 * Produces crisp circular progress rings, sparkline area charts,
 * layered Bento/Glass/Bold backdrops, and vector-sharp checkbox icons.
 */
object WidgetVisuals {

    fun renderProgressRing(
        percent: Int,
        trackColor: Int,
        accentColor: Int,
        textColor: Int,
        labelText: String = "$percent%",
        sizePx: Int = 220
    ): Bitmap {
        val size = sizePx.coerceIn(96, 360)
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val stroke = size * 0.12f
        val inset = stroke / 2f + 4f
        val rect = RectF(inset, inset, size - inset, size - inset)

        val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = stroke
            color = trackColor
            strokeCap = Paint.Cap.ROUND
        }
        canvas.drawArc(rect, 0f, 360f, false, trackPaint)

        val sweep = (percent.coerceIn(0, 100) / 100f) * 360f
        if (sweep > 0f) {
            val arcPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = stroke
                color = accentColor
                strokeCap = Paint.Cap.ROUND
            }
            canvas.drawArc(rect, -90f, sweep, false, arcPaint)
        }

        val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = textColor
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            textSize = if (labelText.length <= 4) size * 0.24f else size * 0.19f
        }
        val baseline = size / 2f - (textPaint.descent() + textPaint.ascent()) / 2f
        canvas.drawText(labelText, size / 2f, baseline, textPaint)
        return bitmap
    }

    fun renderSparkline(
        points: List<Int>,
        accentColor: Int,
        widthPx: Int = 360,
        heightPx: Int = 96
    ): Bitmap {
        val w = widthPx.coerceIn(120, 640)
        val h = heightPx.coerceIn(40, 180)
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        if (points.size < 2) return bitmap

        val canvas = Canvas(bitmap)
        val padX = 12f
        val padTop = 14f
        val padBottom = 10f
        val minVal = points.minOrNull() ?: 0
        val maxVal = points.maxOrNull() ?: 1
        val span = max(1, maxVal - minVal).toFloat()
        val usableW = w - padX * 2f
        val usableH = h - padTop - padBottom

        fun xAt(i: Int): Float = padX + (i.toFloat() / (points.size - 1)) * usableW
        fun yAt(v: Int): Float = padTop + (1f - (v - minVal) / span) * usableH

        val linePath = Path()
        val fillPath = Path()
        linePath.moveTo(xAt(0), yAt(points[0]))
        fillPath.moveTo(xAt(0), h - padBottom)
        fillPath.lineTo(xAt(0), yAt(points[0]))

        for (i in 1 until points.size) {
            val prevX = xAt(i - 1)
            val prevY = yAt(points[i - 1])
            val curX = xAt(i)
            val curY = yAt(points[i])
            val midX = (prevX + curX) / 2f
            linePath.cubicTo(midX, prevY, midX, curY, curX, curY)
            fillPath.cubicTo(midX, prevY, midX, curY, curX, curY)
        }
        fillPath.lineTo(xAt(points.lastIndex), h - padBottom)
        fillPath.close()

        val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            shader = LinearGradient(
                0f, padTop, 0f, h.toFloat(),
                withAlpha(accentColor, 95),
                withAlpha(accentColor, 8),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawPath(fillPath, fillPaint)

        val linePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 6f
            color = accentColor
            strokeCap = Paint.Cap.ROUND
            strokeJoin = Paint.Join.ROUND
        }
        canvas.drawPath(linePath, linePaint)

        val lastX = xAt(points.lastIndex)
        val lastY = yAt(points.last())
        val haloPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = withAlpha(accentColor, 90)
        }
        val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = accentColor
        }
        canvas.drawCircle(lastX, lastY, 12f, haloPaint)
        canvas.drawCircle(lastX, lastY, 6.5f, dotPaint)
        return bitmap
    }

    fun renderBackdrop(
        bgColor: Int,
        accentColor: Int,
        visualStyle: String,
        widthPx: Int = 600,
        heightPx: Int = 340,
        cornerRadiusPx: Float = 56f
    ): Bitmap {
        val w = widthPx.coerceIn(200, 900)
        val h = heightPx.coerceIn(120, 640)
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val rect = RectF(0f, 0f, w.toFloat(), h.toFloat())
        val path = Path().apply {
            addRoundRect(rect, cornerRadiusPx, cornerRadiusPx, Path.Direction.CW)
        }
        canvas.save()
        canvas.clipPath(path)

        when (visualStyle) {
            WidgetDesign.STYLE_GLASS -> {
                val base = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = LinearGradient(
                        0f, 0f, w.toFloat(), h.toFloat(),
                        blend(bgColor, Color.WHITE, 0.10f),
                        blend(bgColor, Color.BLACK, 0.12f),
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, base)
                val glow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = RadialGradient(
                        w * 0.88f, h * 0.12f, max(w, h) * 0.65f,
                        withAlpha(accentColor, 85),
                        Color.TRANSPARENT,
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, glow)
            }
            WidgetDesign.STYLE_BOLD -> {
                val base = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = LinearGradient(
                        0f, 0f, w.toFloat(), h.toFloat(),
                        blend(bgColor, accentColor, 0.18f),
                        bgColor,
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, base)
            }
            WidgetDesign.STYLE_MINIMAL -> {
                canvas.drawColor(bgColor)
            }
            else -> {
                val base = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = LinearGradient(
                        0f, 0f, 0f, h.toFloat(),
                        blend(bgColor, Color.WHITE, 0.05f),
                        bgColor,
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, base)
                val glow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = RadialGradient(
                        w * 0.92f, h * 0.08f, max(w, h) * 0.55f,
                        withAlpha(accentColor, 50),
                        Color.TRANSPARENT,
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, glow)
            }
        }
        canvas.restore()

        val borderAlpha = when (visualStyle) {
            WidgetDesign.STYLE_GLASS -> 88
            WidgetDesign.STYLE_BOLD -> 58
            WidgetDesign.STYLE_MINIMAL -> 52
            else -> 44
        }
        val strokeColor = if (visualStyle == WidgetDesign.STYLE_MINIMAL) {
            withAlpha(accentColor, borderAlpha)
        } else {
            withAlpha(Color.WHITE, borderAlpha)
        }
        val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 3f
            color = strokeColor
        }
        val borderRect = RectF(1.5f, 1.5f, w - 1.5f, h - 1.5f)
        canvas.drawRoundRect(borderRect, cornerRadiusPx, cornerRadiusPx, borderPaint)
        return bitmap
    }

    fun renderCheckIcon(
        checked: Boolean,
        accentColor: Int,
        onAccentColor: Int,
        borderColor: Int,
        sizePx: Int = 56
    ): Bitmap {
        val size = sizePx.coerceIn(32, 96)
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val r = size * 0.30f
        val inset = 4f
        val rect = RectF(inset, inset, size - inset, size - inset)

        if (checked) {
            val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.FILL
                color = accentColor
            }
            canvas.drawRoundRect(rect, r, r, fill)

            val check = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = size * 0.12f
                color = onAccentColor
                strokeCap = Paint.Cap.ROUND
                strokeJoin = Paint.Join.ROUND
            }
            val p = Path().apply {
                moveTo(size * 0.28f, size * 0.52f)
                lineTo(size * 0.44f, size * 0.68f)
                lineTo(size * 0.74f, size * 0.34f)
            }
            canvas.drawPath(p, check)
        } else {
            val outline = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = size * 0.085f
                color = borderColor
            }
            canvas.drawRoundRect(rect, r, r, outline)
        }
        return bitmap
    }

    fun withAlpha(color: Int, alpha: Int): Int =
        Color.argb(alpha.coerceIn(0, 255), Color.red(color), Color.green(color), Color.blue(color))

    fun blend(c1: Int, c2: Int, ratio: Float): Int {
        val t = min(1f, max(0f, ratio))
        val r = (Color.red(c1) * (1f - t) + Color.red(c2) * t).toInt()
        val g = (Color.green(c1) * (1f - t) + Color.green(c2) * t).toInt()
        val b = (Color.blue(c1) * (1f - t) + Color.blue(c2) * t).toInt()
        return Color.rgb(r, g, b)
    }
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/LiveFeedClient.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'No-API-key public live feed client for Open-Meteo weather, CoinGecko BTC, Frankfurter FX, and ZenQuotes.',
    content: `package com.liveshine.linkwidget

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.roundToInt

/**
 * Fetches live, no-API-key public data to keep Glance widgets fresh on the home screen.
 * Supports: Open-Meteo (weather), CoinGecko (BTC/USD), Frankfurter (EUR/USD), ZenQuotes (daily quote).
 */
object LiveFeedClient {
    suspend fun refreshDesign(design: WidgetDesign): WidgetDesign = withContext(Dispatchers.IO) {
        val stamp = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm"))
        when (design.liveSource) {
            WidgetDesign.LIVE_WEATHER -> fetchWeather(design, stamp)
            WidgetDesign.LIVE_CRYPTO -> fetchCrypto(design, stamp)
            WidgetDesign.LIVE_FX -> fetchFx(design, stamp)
            WidgetDesign.LIVE_QUOTE -> fetchQuote(design, stamp)
            else -> design
        }
    }

    private fun httpGet(url: String): String {
        val conn = URL(url).openConnection() as HttpURLConnection
        return try {
            conn.requestMethod = "GET"
            conn.connectTimeout = 8_000
            conn.readTimeout = 8_000
            conn.setRequestProperty("Accept", "application/json")
            conn.setRequestProperty("User-Agent", "WidgetStudio-Android")
            if (conn.responseCode !in 200..299) {
                throw IllegalStateException("HTTP \${conn.responseCode}")
            }
            conn.inputStream.bufferedReader().use { it.readText() }
        } finally {
            conn.disconnect()
        }
    }

    private fun fetchWeather(design: WidgetDesign, stamp: String): WidgetDesign {
        val cityQuery = design.liveCity.trim().ifBlank { "London" }
        val encoded = URLEncoder.encode(cityQuery, "UTF-8")
        val geoJson = JSONObject(httpGet("https://geocoding-api.open-meteo.com/v1/search?name=$encoded&count=1&format=json"))
        val first = geoJson.optJSONArray("results")?.optJSONObject(0)
            ?: throw IllegalStateException("City not found: $cityQuery")
        val lat = first.getDouble("latitude")
        val lon = first.getDouble("longitude")
        val name = first.optString("name", cityQuery)

        val forecastUrl = "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon" +
            "&current=temperature_2m,relative_humidity_2m,weather_code&hourly=temperature_2m&forecast_days=1"
        val weatherJson = JSONObject(httpGet(forecastUrl))
        val current = weatherJson.getJSONObject("current")
        val temp = current.getDouble("temperature_2m").roundToInt()
        val humidity = current.optInt("relative_humidity_2m", 0)
        val condition = wmoLabel(current.optInt("weather_code", 0))

        val hourlyTemps = weatherJson.optJSONObject("hourly")?.optJSONArray("temperature_2m")
        val spark = buildList {
            if (hourlyTemps != null && hourlyTemps.length() >= 7) {
                val stride = (hourlyTemps.length() / 7).coerceAtLeast(1)
                var idx = 0
                while (idx < hourlyTemps.length() && size < 7) {
                    add(hourlyTemps.optDouble(idx, temp.toDouble()).roundToInt())
                    idx += stride
                }
            }
        }
        return design.copy(
            eyebrow = "Live weather",
            title = name,
            metricValue = "\${temp}°C",
            metricLabel = "$condition · \${humidity}% humidity",
            subtitle = "Updated $stamp · Open-Meteo",
            sparkline = if (spark.size >= 2) spark else design.sparkline,
            lastUpdated = stamp,
            url = "https://open-meteo.com"
        )
    }

    private fun fetchCrypto(design: WidgetDesign, stamp: String): WidgetDesign {
        val raw = httpGet("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true")
        val btc = JSONObject(raw).getJSONObject("bitcoin")
        val price = btc.getDouble("usd")
        val change = btc.optDouble("usd_24h_change", 0.0)
        val sign = if (change >= 0) "+" else ""
        val formattedPrice = if (price >= 1000) {
            "$\${String.format(Locale.US, "%,.0f", price)}"
        } else {
            "$\${String.format(Locale.US, "%.2f", price)}"
        }
        val base = price.roundToInt()
        val trend = if (change >= 0) {
            listOf(base - 4, base - 3, base - 2, base - 2, base - 1, base, base + 1)
        } else {
            listOf(base + 4, base + 3, base + 2, base + 1, base + 1, base, base - 1)
        }
        return design.copy(
            eyebrow = "Live crypto",
            title = "Bitcoin (BTC)",
            metricValue = formattedPrice,
            metricLabel = "$sign\${String.format(Locale.US, "%.1f", change)}% (24h)",
            subtitle = "Updated $stamp · CoinGecko",
            sparkline = trend,
            lastUpdated = stamp,
            url = "https://www.coingecko.com"
        )
    }

    private fun fetchFx(design: WidgetDesign, stamp: String): WidgetDesign {
        val raw = httpGet("https://api.frankfurter.app/latest?from=EUR&to=USD")
        val rate = JSONObject(raw).getJSONObject("rates").getDouble("USD")
        val formatted = String.format(Locale.US, "%.4f", rate)
        return design.copy(
            eyebrow = "Live FX rate",
            title = "EUR → USD",
            metricValue = formatted,
            metricLabel = "1 Euro in US Dollars",
            subtitle = "Updated $stamp · Frankfurter",
            lastUpdated = stamp,
            url = "https://www.frankfurter.app"
        )
    }

    private fun fetchQuote(design: WidgetDesign, stamp: String): WidgetDesign {
        val arr = JSONArray(httpGet("https://zenquotes.io/api/random"))
        val obj = arr.getJSONObject(0)
        val quote = obj.optString("q", "Stay focused and keep shipping.").take(92)
        val author = obj.optString("a", "Daily note").take(38)
        return design.copy(
            eyebrow = "Daily quote",
            title = author,
            subtitle = "\\"$quote\\"",
            metricValue = "",
            metricLabel = "Updated $stamp",
            lastUpdated = stamp,
            url = "https://zenquotes.io"
        )
    }

    private fun wmoLabel(code: Int): String = when (code) {
        0 -> "Clear sky"
        1, 2 -> "Partly cloudy"
        3 -> "Overcast"
        45, 48 -> "Foggy"
        51, 53, 55 -> "Drizzle"
        61, 63, 65 -> "Rain"
        71, 73, 75 -> "Snow"
        80, 81, 82 -> "Showers"
        95, 96, 99 -> "Thunderstorm"
        else -> "Fair"
    }
}
`,
  },
  {
    path: 'app/src/main/kotlin/com/liveshine/linkwidget/WidgetActions.kt',
    category: 'Core & AI',
    language: 'kotlin',
    summary: 'Glance ActionCallbacks for home-screen checklist toggling, −/+ progress buttons, and live feed refresh.',
    content: `package com.liveshine.linkwidget

import android.content.Context
import androidx.glance.GlanceId
import androidx.glance.action.ActionParameters
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.action.ActionCallback

object WidgetActionKeys {
    val ITEM_INDEX = ActionParameters.Key<Int>("item_index")
    val PROGRESS_DELTA = ActionParameters.Key<Int>("progress_delta")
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
                .put("visualStyle", JSONObject().put("type", "STRING"))
                .put("eyebrow", JSONObject().put("type", "STRING"))
                .put("title", JSONObject().put("type", "STRING"))
                .put("subtitle", JSONObject().put("type", "STRING"))
                .put("metricValue", JSONObject().put("type", "STRING"))
                .put("metricLabel", JSONObject().put("type", "STRING"))
                .put("progressPercent", JSONObject().put("type", "INTEGER"))
                .put("currentValue", JSONObject().put("type", "INTEGER"))
                .put("targetValue", JSONObject().put("type", "INTEGER"))
                .put("stepSize", JSONObject().put("type", "INTEGER"))
                .put("liveSource", JSONObject().put("type", "STRING"))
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
                .put("customProps", JSONObject().put("type", "ARRAY").put("items",
                    JSONObject().put("type", "OBJECT").put("properties", JSONObject()
                        .put("key", JSONObject().put("type", "STRING"))
                        .put("label", JSONObject().put("type", "STRING"))
                        .put("type", JSONObject().put("type", "STRING"))
                        .put("value", JSONObject().put("type", "STRING"))
                        .put("options", JSONObject().put("type", "ARRAY").put("items", JSONObject().put("type", "STRING")))
                        .put("field", JSONObject().put("type", "STRING"))
                    ).put("required", JSONArray(listOf("key", "label", "type", "value", "options", "field")))
                ))
                .put("designNotes", JSONObject().put("type", "STRING"))
            )
            .put("required", JSONArray(listOf(
                "kind", "visualStyle", "eyebrow", "title", "subtitle", "metricValue", "metricLabel",
                "progressPercent", "currentValue", "targetValue", "stepSize", "liveSource",
                "items", "actions", "buttonLabel",
                "backgroundColor", "textColor", "accentColor", "imageUrl", "customProps", "designNotes"
            )))

        val systemInstruction = """
            You are a senior Android Material 3 and Jetpack Glance widget designer.
            Craft modern, layered Bento, interactive home-screen widgets for Android 15 / Material You.
            Return ONLY one valid JSON object with keys: kind, visualStyle, eyebrow, title, subtitle, metricValue, metricLabel, progressPercent, currentValue, targetValue, stepSize, liveSource, items, actions, buttonLabel, backgroundColor, textColor, accentColor, imageUrl, customProps, designNotes.
            Rules:
            - Prefer the 6 interactive templates: progress, list, metric, clock, calendar, actions. Only use text/image/media if explicitly asked.
            - visualStyle must be one of: bento, glass, bold, minimal.
            - liveSource must be one of: none, weather, crypto, fx, quote (set weather/crypto/fx/quote only if user wants live auto-updating data).
            - For progress/habit widgets, provide realistic targetValue (e.g. 8 glasses, 100%, 30 mins), currentValue, stepSize (e.g. 1 or 10), and matching progressPercent so the home-screen -/+ buttons work immediately!
            - For list widgets, supply 3-4 concise checkable tasks in items so users can tick/untick them right on the home screen.
            - ALWAYS include 4 to 8 customProps entries so the user can customize this widget later in Library without calling AI again. Each item has: key (short camelCase), label (friendly label), type (text, number, toggle, choice, or color), value (string; "true"/"false" for toggle, #RRGGBB for color), options (2-5 strings for choice, else []), and field (one of: title, subtitle, eyebrow, buttonLabel, metricValue, metricLabel, backgroundColor, textColor, accentColor, visualStyle, cornerStyle, sizePreset, liveCity, currentValue, targetValue, stepSize, showEyebrow, showSubtitle, density, or ""). Include showEyebrow toggle, showSubtitle toggle, density choice ["cozy","compact"], accentColor color, plus widget-specific controls.
            - Modular editable design: keep eyebrow, title, subtitle, buttonLabel short and independent for zero-AI tweaking later.
            - Natural Sentence case or Title Case; avoid shouting ALL CAPS.
            - For clock widgets, omit time numbers because Android TextClock renders live time.
            - Action URLs must match Source URL or URLs written inside the user prompt verbatim.
            - Guarantee WCAG AA contrast: textColor >= 4.5:1 and accentColor >= 3.0:1 vs backgroundColor.
            - designNotes: one short tip naming which fields or interactive controls the user can customize.
        """.trimIndent()

        val prompt = """
            Design an interactive Bento Material 3 Android home-screen widget.
            Template hint: $requestedKind
            Target size: $sizePreset
            Color mode: $colorMode (system theme: \${if (isDarkTheme) "dark" else "light"})
            Source URL: \${metadata.url.ifBlank { "(standalone)" }}
            Page title: \${metadata.title}
            Page description: \${metadata.description}
            Preview image: \${metadata.imageUrl}
            Local image attached: \${if (imageUri.isBlank()) "no" else "yes"}
            User request: \${instruction.take(700)}
            Make it crisp, interactive (ring +/- counters, checkable list rows, live feed refresh, or shortcut grid), and easy to customize later.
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

        val rawStyle = json.optString("visualStyle", WidgetDesign.STYLE_BENTO).lowercase()
        val rawLive = json.optString("liveSource", WidgetDesign.LIVE_NONE).lowercase()
        val pct = json.optInt("progressPercent", 0).coerceIn(0, 100)
        val target = json.optInt("targetValue", 100).coerceIn(1, 100000)
        val current = if (json.has("currentValue")) {
            json.optInt("currentValue", 0).coerceIn(0, 100000)
        } else {
            ((pct / 100f) * target).toInt()
        }
        val step = json.optInt("stepSize", if (target <= 20) 1 else 10).coerceIn(1, 1000)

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
            visualStyle = if (rawStyle in WidgetDesign.VISUAL_STYLES) rawStyle else WidgetDesign.STYLE_BENTO,
            sizePreset = sizePreset,
            kind = kind,
            eyebrow = json.optString("eyebrow").take(28),
            metricValue = json.optString("metricValue").take(16),
            metricLabel = json.optString("metricLabel").take(42),
            progressPercent = pct,
            currentValue = current,
            targetValue = target,
            stepSize = step,
            liveSource = if (rawLive in WidgetDesign.LIVE_SOURCES) rawLive else WidgetDesign.LIVE_NONE,
            items = items,
            actions = actions,
            customProps = WidgetDesign.sanitizeCustomPropsJson(json.optJSONArray("customProps")),
            designNotes = json.optString("designNotes").take(160),
            createdByAi = true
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
        .replace("&amp;", "&").replace("&quot;", "\\"")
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
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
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
        "https://api.github.com/repos/liveshine/Widget/releases/latest"

    /** SHA-256 of the persistent LiveShine release signing certificate (v0.7, v0.8, and future). */
    const val RELEASE_CERT_SHA256 =
        "78585d643e2751c6c332b93401a9c0d3987426c02bf1dca79560950a8576fa05"

    private fun extractFirstSignerSha256(info: PackageInfo?): String? {
        if (info == null) return null
        val certBytes: ByteArray? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            val signingInfo = info.signingInfo ?: return null
            val signers = if (signingInfo.hasMultipleSigners()) {
                signingInfo.apkContentsSigners
            } else {
                signingInfo.signingCertificateHistory
            }
            signers?.firstOrNull()?.toByteArray()
        } else {
            @Suppress("DEPRECATION")
            info.signatures?.firstOrNull()?.toByteArray()
        }
        if (certBytes == null) return null
        val digest = MessageDigest.getInstance("SHA-256").digest(certBytes)
        return digest.joinToString("") { "%02x".format(it) }
    }

    fun installedSigningSha256(context: Context): String? {
        return try {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                PackageManager.GET_SIGNING_CERTIFICATES
            } else {
                @Suppress("DEPRECATION")
                PackageManager.GET_SIGNATURES
            }
            val info = context.packageManager.getPackageInfo(context.packageName, flags)
            extractFirstSignerSha256(info)
        } catch (_: Exception) {
            null
        }
    }

    fun archiveSigningSha256(context: Context, apkFile: File): String? {
        return try {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                PackageManager.GET_SIGNING_CERTIFICATES
            } else {
                @Suppress("DEPRECATION")
                PackageManager.GET_SIGNATURES
            }
            val info = context.packageManager.getPackageArchiveInfo(apkFile.absolutePath, flags)
            extractFirstSignerSha256(info)
        } catch (_: Exception) {
            null
        }
    }

    fun isReleaseKeyInstalled(context: Context): Boolean {
        val current = installedSigningSha256(context) ?: return false
        return current.equals(RELEASE_CERT_SHA256, ignoreCase = true)
    }

    fun signingStatusLabel(context: Context): String {
        val current = installedSigningSha256(context) ?: return "Signing: unknown"
        return if (current.equals(RELEASE_CERT_SHA256, ignoreCase = true)) {
            "Signing: Release key · \${current.take(8)}"
        } else {
            "Signing: Old/debug key (\${current.take(8)}) — uninstall once for release updates"
        }
    }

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
import java.io.FileInputStream
import java.io.FileOutputStream

data class UpdateDownloadProgress(
    val downloadedBytes: Long = 0L,
    val totalBytes: Long = -1L,
    val percent: Int? = null,
    val status: String = "Starting download…"
)

sealed class UpdateResult {
    data class InstalledPromptOpened(val downloadId: Long) : UpdateResult()
    data class NeedsInstallPermission(val downloadId: Long) : UpdateResult()
    data class SignatureConflict(
        val fileName: String,
        val versionName: String,
        val installedSha: String?,
        val incomingSha: String
    ) : UpdateResult()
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
            val publicTarget = try {
                File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), fileName)
            } catch (_: Exception) {
                null
            }
            val appTarget = File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), fileName)

            withContext(Dispatchers.Main) {
                onProgress(UpdateDownloadProgress(status = "Starting download…"))
            }

            val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            val request = DownloadManager.Request(Uri.parse(update.downloadUrl))
                .setTitle("Widget Studio v$safeVer")
                .setDescription("Saved in Downloads so it stays safe if you reinstall")
                .setMimeType("application/vnd.android.package-archive")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setAllowedOverMetered(true)
                .setAllowedOverRoaming(false)

            // Save to public Downloads/ so the APK survives uninstalling an older debug-signed app.
            val savedToPublic = try {
                if (publicTarget != null && publicTarget.exists()) publicTarget.delete()
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
                true
            } catch (_: Exception) {
                if (appTarget.exists()) appTarget.delete()
                request.setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS, fileName)
                false
            }
            val fallbackFile = if (savedToPublic) publicTarget else appTarget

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

            // Copy to a temporary cache file via DownloadManager FD for reliable checksum + signing check on Android 8-15.
            val verifyFile = File(context.cacheDir, "verify_update.apk")
            if (verifyFile.exists()) verifyFile.delete()
            val copiedOk = try {
                manager.openDownloadedFile(downloadId)?.use { pfd ->
                    FileInputStream(pfd.fileDescriptor).use { input ->
                        FileOutputStream(verifyFile).use { output ->
                            input.copyTo(output)
                        }
                    }
                }
                verifyFile.exists() && verifyFile.length() > 0L
            } catch (_: Exception) {
                false
            }
            val inspectFile = when {
                copiedOk -> verifyFile
                fallbackFile != null && fallbackFile.exists() -> fallbackFile
                else -> null
            }

            try {
                if (inspectFile != null) {
                    if (!update.sha256.isNullOrBlank()) {
                        withContext(Dispatchers.Main) {
                            onProgress(
                                UpdateDownloadProgress(
                                    downloadedBytes = inspectFile.length(),
                                    totalBytes = inspectFile.length(),
                                    percent = 100,
                                    status = "Verifying checksum…"
                                )
                            )
                        }
                        val valid = AppUpdateChecker.verifySha256(inspectFile, update.sha256)
                        if (!valid) {
                            manager.remove(downloadId)
                            return@withContext UpdateResult.Failed("Update checksum mismatch. Download cancelled.")
                        }
                    }

                    // Pre-check signing certificate so users never hit the cryptic Android package-conflict dialog.
                    val installedSha = AppUpdateChecker.installedSigningSha256(context)
                    val incomingSha = AppUpdateChecker.archiveSigningSha256(context, inspectFile)
                    if (incomingSha != null && installedSha != null && !installedSha.equals(incomingSha, ignoreCase = true)) {
                        return@withContext UpdateResult.SignatureConflict(
                            fileName = fileName,
                            versionName = safeVer,
                            installedSha = installedSha,
                            incomingSha = incomingSha
                        )
                    }
                }
            } finally {
                if (verifyFile.exists()) verifyFile.delete()
            }

            withContext(Dispatchers.Main) {
                onProgress(
                    UpdateDownloadProgress(
                        downloadedBytes = fallbackFile?.length()?.takeIf { it > 0L } ?: downloaded,
                        totalBytes = fallbackFile?.length()?.takeIf { it > 0L } ?: total,
                        percent = 100,
                        status = "Opening Android installer…"
                    )
                )
            }

            openInstaller(context, downloadId, fallbackFile)
        }

    fun canInstallUnknownApps(context: Context): Boolean =
        Build.VERSION.SDK_INT < Build.VERSION_CODES.O || context.packageManager.canRequestPackageInstalls()

    fun requestUninstallSelf(context: Context) {
        val intent = Intent(Intent.ACTION_DELETE, Uri.parse("package:\${context.packageName}"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        try {
            context.startActivity(intent)
        } catch (_: Exception) {
            // Fallback to App Info screen
            val appInfo = Intent(
                Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:\${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(appInfo)
        }
    }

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
        val apkUri: Uri? = manager.getUriForDownloadedFile(downloadId) ?: if (
            fallbackFile != null && fallbackFile.exists()
        ) {
            try {
                FileProvider.getUriForFile(context, "\${context.packageName}.fileprovider", fallbackFile)
            } catch (_: Exception) {
                null
            }
        } else {
            null
        }

        if (apkUri == null) {
            return UpdateResult.Failed("Downloaded APK could not be opened. Open Downloads and tap the file.")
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
