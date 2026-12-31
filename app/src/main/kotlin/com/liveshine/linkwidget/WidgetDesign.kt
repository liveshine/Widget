package com.liveshine.linkwidget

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

data class WidgetDesign(
    val id: String = "w_${System.currentTimeMillis()}",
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
            metricLabel = "$done of ${items.size} done"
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
                    id = json.optString("id").ifBlank { "w_${System.currentTimeMillis()}" },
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
                    designNotes = json.optString("designNotes").take(160),
                    createdByAi = json.optBoolean("createdByAi", false)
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
        val recentJson = JSONArray().apply { recent.take(30).forEach { put(it.toJson()) } }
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
