package com.liveshine.linkwidget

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
