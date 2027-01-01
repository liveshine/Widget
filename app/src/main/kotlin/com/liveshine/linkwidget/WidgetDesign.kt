package com.liveshine.linkwidget

import android.content.Context
import android.graphics.Color
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt

data class WidgetAction(
    val label: String,
    val url: String,
    val targetPackage: String = "",
    val targetActivity: String = ""
)

data class ChecklistRow(val text: String, val done: Boolean = false)

data class StreakDay(val label: String, val done: Boolean = false)

data class WidgetBlock(
    val id: String,
    val type: String,
    val label: String = "",
    val value: String = "",
    val caption: String = "",
    val trend: String = "flat",
    val eventTitle: String = "",
    val targetDate: String = "",
    val note: String = "",
    val current: Int = 0,
    val target: Int = 100,
    val step: Int = 1,
    val unit: String = "",
    val segments: Int = 0,
    val days: List<StreakDay> = emptyList(),
    val items: List<ChecklistRow> = emptyList(),
    val points: List<Int> = emptyList(),
    val cityLabel: String = "",
    val offsetMinutes: Int = 0,
    val badgeText: String = "",
    val entries: List<String> = emptyList(),
    val activeIndex: Int = 0,
    val ctaLabel: String = "Next",
    val tiles: List<WidgetAction> = emptyList(),
    val subtitle: String = "",
    val badge: String = "",
    val text: String = "",
    val author: String = ""
) {
    companion object {
        const val HERO_STAT = "hero_stat"
        const val COUNTDOWN = "countdown"
        const val RING_GAUGE = "ring_gauge"
        const val BAR_METER = "bar_meter"
        const val STREAK_DOTS = "streak_dots"
        const val CHECKLIST = "checklist"
        const val SPARKLINE = "sparkline"
        const val LIVE_CLOCK = "live_clock"
        const val FLASHCARD = "flashcard"
        const val ACTION_TILES = "action_tiles"
        const val MEDIA_CARD = "media_card"
        const val QUOTE_NOTE = "quote_note"

        val ALLOWED_TYPES = setOf(
            HERO_STAT, COUNTDOWN, RING_GAUGE, BAR_METER, STREAK_DOTS, CHECKLIST,
            SPARKLINE, LIVE_CLOCK, FLASHCARD, ACTION_TILES, MEDIA_CARD, QUOTE_NOTE
        )
    }
}

data class CustomProperty(
    val key: String,
    val label: String,
    val type: String = TYPE_TEXT,
    val value: String = "",
    val options: List<String> = emptyList(),
    val field: String = "",
    val blockId: String = "",
    val propKey: String = ""
) {
    companion object {
        const val TYPE_TEXT = "text"
        const val TYPE_MULTILINE = "multiline"
        const val TYPE_DATE = "date"
        const val TYPE_NUMBER = "number"
        const val TYPE_TOGGLE = "toggle"
        const val TYPE_CHOICE = "choice"
        const val TYPE_COLOR = "color"
        val ALLOWED_TYPES = setOf(TYPE_TEXT, TYPE_MULTILINE, TYPE_DATE, TYPE_NUMBER, TYPE_TOGGLE, TYPE_CHOICE, TYPE_COLOR)
    }
}

data class WidgetDesign(
    val id: String = "w_${System.currentTimeMillis()}_${(100..999).random()}",
    val url: String = "",
    val openMode: String = OPEN_AUTO,
    val targetPackage: String = "",
    val targetAppName: String = "",
    val targetActivity: String = "",
    val targetShortcutLabel: String = "",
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
    val layoutMode: String = LAYOUT_BENTO_MOSAIC,
    val surfaceFinish: String = FINISH_LAYERED,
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
    val blocks: List<WidgetBlock> = emptyList(),
    val customProps: List<CustomProperty> = emptyList(),
    val designNotes: String = "",
    val createdByAi: Boolean = false
) {
    fun describeTarget(): String {
        val cleanUrl = url.trim()
        val appLabel = targetAppName.ifBlank { targetPackage }.trim()
        val screenLabel = targetShortcutLabel.ifBlank {
            targetActivity.substringAfterLast('.').substringAfterLast('$')
        }.trim()
        if (cleanUrl.isBlank() && appLabel.isBlank() && screenLabel.isBlank()) return ""
        if (openMode == OPEN_BROWSER && isWebUrl(cleanUrl)) {
            val host = Regex("^https?://([^/?#]+)", RegexOption.IGNORE_CASE)
                .find(cleanUrl)?.groupValues?.getOrNull(1)
                ?.removePrefix("www.")?.removePrefix("m.") ?: "Link"
            return "Browser · $host"
        }
        if (screenLabel.isNotBlank() && appLabel.isNotBlank()) return "$appLabel · $screenLabel"
        if (screenLabel.isNotBlank()) return screenLabel
        if (cleanUrl.isBlank()) return "App · $appLabel"
        val hostOrScheme = if (isWebUrl(cleanUrl)) {
            Regex("^https?://([^/?#]+)", RegexOption.IGNORE_CASE)
                .find(cleanUrl)?.groupValues?.getOrNull(1)
                ?.removePrefix("www.")?.removePrefix("m.") ?: "Link"
        } else {
            cleanUrl.substringBefore(':').lowercase().ifBlank { "app" } + " link"
        }
        return when {
            openMode == OPEN_APP && appLabel.isNotBlank() -> "$appLabel · $hostOrScheme"
            appLabel.isNotBlank() -> "$appLabel · $hostOrScheme"
            else -> hostOrScheme
        }
    }

    fun background(): Int = parseColor(backgroundColor, Color.rgb(28, 37, 33))
    fun foreground(): Int = ensureReadable(background(), parseColor(textColor, Color.rgb(234, 242, 238)), 4.5)
    fun accent(): Int = ensureReadable(background(), parseColor(accentColor, Color.rgb(165, 208, 188)), 3.0)
    fun onAccent(): Int = bestOnColor(accent())

    fun normalizedChecked(): List<Boolean> =
        List(items.size) { idx -> checkedItems.getOrElse(idx) { false } }

    fun completedCount(): Int = normalizedChecked().count { it }

    fun effectiveBlocks(): List<WidgetBlock> {
        if (blocks.isNotEmpty()) return blocks
        return when (kind) {
            "progress" -> listOf(
                WidgetBlock(
                    id = "main_ring",
                    type = WidgetBlock.RING_GAUGE,
                    label = title,
                    current = currentValue,
                    target = targetValue.coerceAtLeast(1),
                    step = stepSize.coerceAtLeast(1),
                    unit = metricLabel.substringAfterLast(" ", "")
                )
            )
            "list" -> listOf(
                WidgetBlock(
                    id = "main_list",
                    type = WidgetBlock.CHECKLIST,
                    label = title,
                    items = items.mapIndexed { idx, txt -> ChecklistRow(txt, checkedItems.getOrElse(idx) { false }) }
                )
            )
            "metric" -> buildList {
                add(
                    WidgetBlock(
                        id = "main_stat",
                        type = WidgetBlock.HERO_STAT,
                        label = title,
                        value = metricValue.ifBlank { "—" },
                        caption = metricLabel.ifBlank { subtitle }
                    )
                )
                if (sparkline.size >= 2) {
                    add(WidgetBlock(id = "main_spark", type = WidgetBlock.SPARKLINE, label = "Trend", points = sparkline))
                }
            }
            "clock" -> listOf(
                WidgetBlock(
                    id = "main_clock",
                    type = WidgetBlock.LIVE_CLOCK,
                    cityLabel = liveCity.ifBlank { "Local" },
                    offsetMinutes = 0,
                    badgeText = subtitle.ifBlank { "Focus" }
                )
            )
            "calendar" -> listOf(
                WidgetBlock(
                    id = "main_agenda",
                    type = WidgetBlock.CHECKLIST,
                    label = title,
                    items = (items.ifEmpty { listOf(subtitle.ifBlank { title }) }).mapIndexed { idx, txt ->
                        ChecklistRow(txt, checkedItems.getOrElse(idx) { false })
                    }
                )
            )
            "actions" -> listOf(
                WidgetBlock(
                    id = "main_tiles",
                    type = WidgetBlock.ACTION_TILES,
                    label = title,
                    tiles = actions.ifEmpty { listOf(WidgetAction(buttonLabel.ifBlank { "Open" }, url)) }
                )
            )
            "media", "image" -> listOf(
                WidgetBlock(
                    id = "main_media",
                    type = WidgetBlock.MEDIA_CARD,
                    label = title,
                    subtitle = subtitle,
                    badge = eyebrow.ifBlank { buttonLabel }
                )
            )
            else -> listOf(
                WidgetBlock(
                    id = "main_quote",
                    type = WidgetBlock.QUOTE_NOTE,
                    text = subtitle.ifBlank { title },
                    author = if (subtitle.isNotBlank()) title else ""
                )
            )
        }
    }

    fun toggleBlockChecklistItem(blockId: String, index: Int): WidgetDesign {
        val currentBlocks = effectiveBlocks().toMutableList()
        val bIdx = currentBlocks.indexOfFirst { it.id == blockId && it.type == WidgetBlock.CHECKLIST }
        if (bIdx < 0) return toggleChecklistItem(index)
        val block = currentBlocks[bIdx]
        if (index !in block.items.indices) return this
        val nextRows = block.items.toMutableList()
        nextRows[index] = nextRows[index].copy(done = !nextRows[index].done)
        currentBlocks[bIdx] = block.copy(items = nextRows)
        val done = nextRows.count { it.done }
        return copy(
            blocks = currentBlocks,
            items = nextRows.map { it.text },
            checkedItems = nextRows.map { it.done },
            progressPercent = if (nextRows.isNotEmpty()) ((done * 100f) / nextRows.size).roundToInt() else 0,
            metricLabel = "$done of ${nextRows.size} done"
        )
    }

    fun toggleChecklistItem(index: Int): WidgetDesign {
        val firstList = effectiveBlocks().firstOrNull { it.type == WidgetBlock.CHECKLIST }
        if (firstList != null && blocks.isNotEmpty() && index in firstList.items.indices) {
            return toggleBlockChecklistItem(firstList.id, index)
        }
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

    fun adjustBlockProgress(blockId: String, direction: Int): WidgetDesign {
        val currentBlocks = effectiveBlocks().toMutableList()
        val bIdx = currentBlocks.indexOfFirst {
            it.id == blockId && (it.type == WidgetBlock.RING_GAUGE || it.type == WidgetBlock.BAR_METER)
        }
        if (bIdx < 0) return adjustProgress(direction)
        val block = currentBlocks[bIdx]
        val safeTarget = block.target.coerceAtLeast(1)
        val safeStep = block.step.coerceAtLeast(1)
        val cur = block.current.coerceIn(0, safeTarget)
        val nextCurrent = (cur + direction * safeStep).coerceIn(0, safeTarget)
        val nextPct = ((nextCurrent * 100f) / safeTarget).roundToInt().coerceIn(0, 100)
        currentBlocks[bIdx] = block.copy(current = nextCurrent, target = safeTarget, step = safeStep)
        val unit = block.unit.trim()
        return copy(
            blocks = currentBlocks,
            currentValue = nextCurrent,
            targetValue = safeTarget,
            stepSize = safeStep,
            progressPercent = nextPct,
            metricValue = if (safeTarget != 100) "$nextCurrent/$safeTarget" else "$nextPct%",
            metricLabel = if (unit.isNotBlank()) "$nextCurrent of $safeTarget $unit" else "$nextCurrent/$safeTarget"
        )
    }

    fun adjustProgress(direction: Int): WidgetDesign {
        val firstGauge = effectiveBlocks().firstOrNull {
            it.type == WidgetBlock.RING_GAUGE || it.type == WidgetBlock.BAR_METER
        }
        if (firstGauge != null && blocks.isNotEmpty()) {
            return adjustBlockProgress(firstGauge.id, direction)
        }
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

    fun toggleStreakDot(blockId: String, dayIndex: Int): WidgetDesign {
        val currentBlocks = effectiveBlocks().toMutableList()
        val bIdx = currentBlocks.indexOfFirst { it.id == blockId && it.type == WidgetBlock.STREAK_DOTS }
        if (bIdx < 0) return this
        val block = currentBlocks[bIdx]
        if (dayIndex !in block.days.indices) return this
        val nextDays = block.days.toMutableList()
        nextDays[dayIndex] = nextDays[dayIndex].copy(done = !nextDays[dayIndex].done)
        currentBlocks[bIdx] = block.copy(days = nextDays)
        return copy(blocks = currentBlocks)
    }

    fun cycleFlashcard(blockId: String, direction: Int = 1): WidgetDesign {
        val currentBlocks = effectiveBlocks().toMutableList()
        val bIdx = currentBlocks.indexOfFirst { it.id == blockId && it.type == WidgetBlock.FLASHCARD }
        if (bIdx < 0) return this
        val block = currentBlocks[bIdx]
        if (block.entries.size <= 1) return this
        val n = block.entries.size
        val nextIdx = (block.activeIndex + direction + n * 4) % n
        currentBlocks[bIdx] = block.copy(activeIndex = nextIdx)
        return copy(blocks = currentBlocks, metricValue = "${nextIdx + 1}/$n")
    }

    fun effectiveCustomProps(): List<CustomProperty> {
        val filteredExisting = customProps.filterNot {
            val k = it.key.lowercase()
            val f = it.field.lowercase()
            k in GENERIC_BOILERPLATE_KEYS || f in GENERIC_BOILERPLATE_KEYS
        }
        if (filteredExisting.isNotEmpty()) return filteredExisting

        val out = mutableListOf<CustomProperty>()
        val seenKeys = LinkedHashSet<String>()
        fun addProp(p: CustomProperty) {
            if (seenKeys.add(p.key)) out.add(p)
        }
        effectiveBlocks().forEach { b ->
            when (b.type) {
                WidgetBlock.COUNTDOWN -> {
                    addProp(CustomProperty("${b.id}_event", "Countdown event", CustomProperty.TYPE_TEXT, b.eventTitle.ifBlank { title }, blockId = b.id, propKey = "eventTitle"))
                    addProp(CustomProperty("${b.id}_date", "Target date", CustomProperty.TYPE_DATE, b.targetDate.ifBlank { futureIsoDate(14) }, blockId = b.id, propKey = "targetDate"))
                    addProp(CustomProperty("${b.id}_note", "Countdown note", CustomProperty.TYPE_TEXT, b.note, blockId = b.id, propKey = "note"))
                }
                WidgetBlock.RING_GAUGE, WidgetBlock.BAR_METER -> {
                    addProp(CustomProperty("${b.id}_target", "${b.label.ifBlank { "Goal" }} target", CustomProperty.TYPE_NUMBER, b.target.toString(), blockId = b.id, propKey = "target"))
                    addProp(CustomProperty("${b.id}_step", "+/− step size", CustomProperty.TYPE_NUMBER, b.step.toString(), blockId = b.id, propKey = "step"))
                    addProp(CustomProperty("${b.id}_unit", "Unit label", CustomProperty.TYPE_TEXT, b.unit, blockId = b.id, propKey = "unit"))
                }
                WidgetBlock.STREAK_DOTS -> {
                    addProp(CustomProperty("${b.id}_days", "Streak day labels", CustomProperty.TYPE_TEXT, b.days.joinToString(", ") { it.label }, blockId = b.id, propKey = "dayLabelsText"))
                }
                WidgetBlock.CHECKLIST -> {
                    addProp(CustomProperty("${b.id}_items", b.label.ifBlank { "Checklist items (one per line)" }, CustomProperty.TYPE_MULTILINE, b.items.joinToString("\n") { it.text }, blockId = b.id, propKey = "itemsText"))
                }
                WidgetBlock.FLASHCARD -> {
                    addProp(CustomProperty("${b.id}_entries", "Cards / entries (one per line)", CustomProperty.TYPE_MULTILINE, b.entries.joinToString("\n"), blockId = b.id, propKey = "entriesText"))
                    addProp(CustomProperty("${b.id}_cta", "Cycle button label", CustomProperty.TYPE_TEXT, b.ctaLabel.ifBlank { "Next" }, blockId = b.id, propKey = "ctaLabel"))
                }
                WidgetBlock.LIVE_CLOCK -> {
                    addProp(CustomProperty("${b.id}_city", "City / zone label", CustomProperty.TYPE_TEXT, b.cityLabel.ifBlank { "Local" }, blockId = b.id, propKey = "cityLabel"))
                    addProp(CustomProperty("${b.id}_offset", "UTC offset (minutes)", CustomProperty.TYPE_NUMBER, b.offsetMinutes.toString(), blockId = b.id, propKey = "offsetMinutes"))
                    addProp(CustomProperty("${b.id}_badge", "Clock status note", CustomProperty.TYPE_TEXT, b.badgeText, blockId = b.id, propKey = "badgeText"))
                }
                WidgetBlock.HERO_STAT -> {
                    if (liveSource == LIVE_WEATHER) {
                        addProp(CustomProperty("liveCity", "Weather city", CustomProperty.TYPE_TEXT, liveCity.ifBlank { "London" }, field = "liveCity"))
                    } else if (liveSource == LIVE_NONE) {
                        addProp(CustomProperty("${b.id}_value", b.label.ifBlank { "Hero value" }, CustomProperty.TYPE_TEXT, b.value, blockId = b.id, propKey = "value"))
                    }
                    addProp(CustomProperty("${b.id}_caption", "Stat caption", CustomProperty.TYPE_TEXT, b.caption, blockId = b.id, propKey = "caption"))
                }
                WidgetBlock.QUOTE_NOTE -> {
                    addProp(CustomProperty("${b.id}_text", "Note / quote body", CustomProperty.TYPE_MULTILINE, b.text, blockId = b.id, propKey = "text"))
                    addProp(CustomProperty("${b.id}_author", "Author / footer", CustomProperty.TYPE_TEXT, b.author, blockId = b.id, propKey = "author"))
                }
                WidgetBlock.MEDIA_CARD -> {
                    addProp(CustomProperty("${b.id}_label", "Card heading", CustomProperty.TYPE_TEXT, b.label.ifBlank { title }, blockId = b.id, propKey = "label"))
                    addProp(CustomProperty("${b.id}_sub", "Artist / description", CustomProperty.TYPE_TEXT, b.subtitle.ifBlank { subtitle }, blockId = b.id, propKey = "subtitle"))
                }
                WidgetBlock.ACTION_TILES -> {
                    addProp(CustomProperty(
                        "${b.id}_tiles",
                        "Shortcut tiles (Label | URL)",
                        CustomProperty.TYPE_MULTILINE,
                        b.tiles.joinToString("\n") { if (it.url.isNotBlank()) "${it.label} | ${it.url}" else it.label },
                        blockId = b.id,
                        propKey = "tilesText"
                    ))
                }
            }
        }
        return out.take(8)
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
            CustomProperty.TYPE_MULTILINE -> rawValue.take(600)
            else -> rawValue.take(120)
        }
        var updated = this

        if (target.blockId.isNotBlank() && target.propKey.isNotBlank()) {
            val currentBlocks = updated.effectiveBlocks().toMutableList()
            val bIdx = currentBlocks.indexOfFirst { it.id == target.blockId }
            if (bIdx >= 0) {
                var b = currentBlocks[bIdx]
                when (target.propKey) {
                    "eventTitle" -> b = b.copy(eventTitle = nextVal.trim().take(56).ifBlank { b.eventTitle })
                    "targetDate" -> {
                        val dt = nextVal.trim()
                        if (Regex("^\\d{4}-\\d{2}-\\d{2}$").matches(dt)) {
                            b = b.copy(targetDate = dt)
                            computeDaysUntil(dt)?.let { updated = updated.copy(metricValue = it.second) }
                        }
                    }
                    "note" -> b = b.copy(note = nextVal.trim().take(64))
                    "target" -> {
                        val num = nextVal.filter { it.isDigit() }.toIntOrNull()?.coerceIn(1, 100000) ?: 100
                        val cur = b.current.coerceIn(0, num)
                        val pct = ((cur * 100f) / num).roundToInt().coerceIn(0, 100)
                        b = b.copy(target = num, current = cur)
                        nextVal = num.toString()
                        updated = updated.copy(targetValue = num, currentValue = cur, progressPercent = pct, metricValue = if (num != 100) "$cur/$num" else "$pct%")
                    }
                    "current" -> {
                        val safeT = b.target.coerceAtLeast(1)
                        val cur = nextVal.filter { it.isDigit() }.toIntOrNull()?.coerceIn(0, safeT) ?: 0
                        val pct = ((cur * 100f) / safeT).roundToInt().coerceIn(0, 100)
                        b = b.copy(current = cur)
                        nextVal = cur.toString()
                        updated = updated.copy(currentValue = cur, progressPercent = pct, metricValue = if (safeT != 100) "$cur/$safeT" else "$pct%")
                    }
                    "step" -> {
                        val st = nextVal.filter { it.isDigit() }.toIntOrNull()?.coerceIn(1, 1000) ?: 1
                        b = b.copy(step = st)
                        nextVal = st.toString()
                        updated = updated.copy(stepSize = st)
                    }
                    "unit" -> b = b.copy(unit = nextVal.trim().take(20))
                    "label" -> b = b.copy(label = nextVal.trim().take(48))
                    "value" -> {
                        val v = nextVal.trim().take(20)
                        b = b.copy(value = v)
                        updated = updated.copy(metricValue = v)
                    }
                    "caption" -> {
                        val c = nextVal.trim().take(64)
                        b = b.copy(caption = c)
                        updated = updated.copy(metricLabel = c.take(42))
                    }
                    "text" -> b = b.copy(text = nextVal.trim().take(180))
                    "author" -> b = b.copy(author = nextVal.trim().take(48))
                    "subtitle" -> {
                        val s = nextVal.trim().take(96)
                        b = b.copy(subtitle = s)
                        updated = updated.copy(subtitle = s)
                    }
                    "badge" -> b = b.copy(badge = nextVal.trim().take(24))
                    "ctaLabel" -> b = b.copy(ctaLabel = nextVal.trim().take(20).ifBlank { "Next" })
                    "cityLabel" -> b = b.copy(cityLabel = nextVal.trim().take(32).ifBlank { "Local" })
                    "offsetMinutes" -> {
                        val off = (nextVal.toIntOrNull() ?: 0).coerceIn(-720, 840)
                        b = b.copy(offsetMinutes = off)
                        nextVal = off.toString()
                    }
                    "badgeText" -> b = b.copy(badgeText = nextVal.trim().take(32))
                    "dayLabelsText" -> {
                        val labels = nextVal.split(',', '|', '\n').map { it.trim().take(4) }.filter { it.isNotBlank() }.take(7)
                        if (labels.isNotEmpty()) {
                            b = b.copy(days = labels.mapIndexed { dIdx, lbl -> StreakDay(lbl, b.days.getOrNull(dIdx)?.done ?: false) })
                        }
                    }
                    "itemsText" -> {
                        val lines = nextVal.split('\n').map { it.trim().take(70) }.filter { it.isNotBlank() }.take(6)
                        val rows = lines.mapIndexed { rIdx, txt -> ChecklistRow(txt, b.items.getOrNull(rIdx)?.done ?: false) }
                        b = b.copy(items = rows)
                        updated = updated.copy(items = rows.map { it.text }, checkedItems = rows.map { it.done })
                    }
                    "entriesText" -> {
                        val lines = nextVal.split('\n').map { it.trim().take(140) }.filter { it.isNotBlank() }.take(12)
                        if (lines.isNotEmpty()) {
                            b = b.copy(entries = lines, activeIndex = b.activeIndex.coerceIn(0, lines.lastIndex))
                        }
                    }
                    "tilesText" -> {
                        val oldTiles = b.tiles
                        val parsed = nextVal.split('\n').mapIndexedNotNull { tIdx, line ->
                            val parts = line.split('|').map { it.trim() }
                            val lbl = parts.firstOrNull()?.take(22).orEmpty()
                            if (lbl.isBlank()) return@mapIndexedNotNull null
                            val rawUrl = parts.getOrNull(1)?.let { normalizeTargetUri(it) } ?: oldTiles.getOrNull(tIdx)?.url.orEmpty()
                            val safe = if (rawUrl.isNotBlank() && isSafeTargetUri(rawUrl)) rawUrl else ""
                            WidgetAction(
                                label = lbl,
                                url = safe,
                                targetPackage = oldTiles.getOrNull(tIdx)?.targetPackage.orEmpty(),
                                targetActivity = oldTiles.getOrNull(tIdx)?.targetActivity.orEmpty()
                            )
                        }.take(4)
                        if (parsed.isNotEmpty()) {
                            b = b.copy(tiles = parsed)
                            updated = updated.copy(actions = parsed.filter { it.url.isNotBlank() })
                        }
                    }
                }
                currentBlocks[bIdx] = b
                props[idx] = target.copy(value = nextVal)
                return updated.copy(blocks = currentBlocks, customProps = props)
            }
        }

        val binding = target.field.ifBlank { target.key }
        when (binding) {
            "title" -> updated = updated.copy(title = nextVal.take(46).ifBlank { updated.title })
            "subtitle" -> updated = updated.copy(subtitle = nextVal.take(96))
            "eyebrow" -> updated = updated.copy(eyebrow = nextVal.take(28))
            "url" -> {
                val normalized = normalizeTargetUri(rawValue)
                if (normalized.isBlank() || isSafeTargetUri(normalized)) {
                    updated = updated.copy(url = normalized)
                    nextVal = normalized
                }
            }
            "openMode" -> {
                val mode = sanitizeOpenMode(nextVal)
                updated = updated.copy(openMode = mode)
                nextVal = mode
            }
            "targetPackage" -> {
                val pkg = sanitizePackageName(nextVal)
                updated = updated.copy(targetPackage = pkg)
                nextVal = pkg
            }
            "targetActivity" -> {
                val act = sanitizeActivityName(nextVal)
                updated = updated.copy(targetActivity = act)
                nextVal = act
            }
            "targetShortcutLabel" -> {
                val lbl = nextVal.trim().take(48)
                updated = updated.copy(targetShortcutLabel = lbl)
                nextVal = lbl
            }
            "buttonLabel" -> updated = updated.copy(buttonLabel = nextVal.take(18).ifBlank { "Open" })
            "metricValue" -> updated = updated.copy(metricValue = nextVal.take(16))
            "metricLabel" -> updated = updated.copy(metricLabel = nextVal.take(42))
            "liveCity" -> updated = updated.copy(liveCity = nextVal.take(48).ifBlank { "London" })
            "backgroundColor" -> updated = updated.copy(colorMode = COLOR_CUSTOM, backgroundColor = validHex(nextVal, updated.backgroundColor))
            "textColor" -> updated = updated.copy(colorMode = COLOR_CUSTOM, textColor = validHex(nextVal, updated.textColor))
            "accentColor" -> updated = updated.copy(colorMode = COLOR_CUSTOM, accentColor = validHex(nextVal, updated.accentColor))
            "visualStyle" -> nextVal.lowercase().takeIf { it in VISUAL_STYLES }?.let {
                updated = updated.copy(visualStyle = it, surfaceFinish = finishForVisualStyle(it))
            }
            "surfaceFinish" -> nextVal.lowercase().takeIf { it in SURFACE_FINISHES }?.let {
                updated = updated.copy(surfaceFinish = it, visualStyle = visualStyleForFinish(it))
            }
            "layoutMode" -> nextVal.lowercase().takeIf { it in LAYOUT_MODES }?.let {
                updated = updated.copy(layoutMode = it)
            }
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
        val itemArray = JSONArray().apply { items.take(6).forEach { put(it.take(70)) } }
        val checkedArray = JSONArray().apply { normalizedChecked().take(6).forEach { put(it) } }
        val sparkArray = JSONArray().apply { sparkline.take(12).forEach { put(it) } }
        val actionArray = JSONArray().apply {
            actions.take(4).forEach {
                put(
                    JSONObject()
                        .put("label", it.label.take(22))
                        .put("url", it.url)
                        .put("targetPackage", it.targetPackage)
                        .put("targetActivity", it.targetActivity)
                )
            }
        }
        val blocksArray = JSONArray().apply {
            blocks.take(4).forEach { b ->
                val obj = JSONObject()
                    .put("id", b.id)
                    .put("type", b.type)
                    .put("label", b.label)
                if (b.value.isNotBlank()) obj.put("value", b.value)
                if (b.caption.isNotBlank()) obj.put("caption", b.caption)
                if (b.trend.isNotBlank()) obj.put("trend", b.trend)
                if (b.eventTitle.isNotBlank()) obj.put("eventTitle", b.eventTitle)
                if (b.targetDate.isNotBlank()) obj.put("targetDate", b.targetDate)
                if (b.note.isNotBlank()) obj.put("note", b.note)
                if (b.type == WidgetBlock.RING_GAUGE || b.type == WidgetBlock.BAR_METER) {
                    obj.put("current", b.current).put("target", b.target).put("step", b.step).put("unit", b.unit)
                    if (b.segments > 0) obj.put("segments", b.segments)
                }
                if (b.days.isNotEmpty()) {
                    obj.put("days", JSONArray().apply {
                        b.days.forEach { d -> put(JSONObject().put("label", d.label).put("done", d.done)) }
                    })
                }
                if (b.items.isNotEmpty()) {
                    obj.put("items", JSONArray().apply {
                        b.items.forEach { it -> put(JSONObject().put("text", it.text).put("done", it.done)) }
                    })
                }
                if (b.points.isNotEmpty()) {
                    obj.put("points", JSONArray().apply { b.points.forEach { put(it) } })
                }
                if (b.type == WidgetBlock.LIVE_CLOCK) {
                    obj.put("cityLabel", b.cityLabel).put("offsetMinutes", b.offsetMinutes).put("badgeText", b.badgeText)
                }
                if (b.entries.isNotEmpty()) {
                    obj.put("entries", JSONArray().apply { b.entries.forEach { put(it) } })
                    obj.put("activeIndex", b.activeIndex).put("ctaLabel", b.ctaLabel)
                }
                if (b.tiles.isNotEmpty()) {
                    obj.put("tiles", JSONArray().apply {
                        b.tiles.forEach { t ->
                            put(JSONObject().put("label", t.label).put("url", t.url).put("targetPackage", t.targetPackage).put("targetActivity", t.targetActivity))
                        }
                    })
                }
                if (b.subtitle.isNotBlank()) obj.put("subtitle", b.subtitle)
                if (b.badge.isNotBlank()) obj.put("badge", b.badge)
                if (b.text.isNotBlank()) obj.put("text", b.text)
                if (b.author.isNotBlank()) obj.put("author", b.author)
                put(obj)
            }
        }
        val propsArray = JSONArray().apply {
            customProps.take(10).forEach { prop ->
                val opts = JSONArray().apply { prop.options.take(6).forEach { put(it.take(24)) } }
                put(
                    JSONObject()
                        .put("key", prop.key.take(32))
                        .put("label", prop.label.take(36))
                        .put("type", prop.type)
                        .put("value", prop.value.take(600))
                        .put("options", opts)
                        .put("field", prop.field.take(28))
                        .put("blockId", prop.blockId.take(32))
                        .put("propKey", prop.propKey.take(32))
                )
            }
        }
        return JSONObject()
            .put("id", id)
            .put("url", url)
            .put("openMode", sanitizeOpenMode(openMode))
            .put("targetPackage", sanitizePackageName(targetPackage))
            .put("targetAppName", targetAppName.take(48))
            .put("targetActivity", sanitizeActivityName(targetActivity))
            .put("targetShortcutLabel", targetShortcutLabel.take(48))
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
            .put("layoutMode", layoutMode)
            .put("surfaceFinish", surfaceFinish)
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
            .put("blocks", blocksArray)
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

        const val LAYOUT_EDITORIAL = "editorial-stack"
        const val LAYOUT_SPLIT_HERO = "split-hero"
        const val LAYOUT_BENTO_MOSAIC = "bento-mosaic"
        const val LAYOUT_POSTER = "poster-card"
        const val LAYOUT_COMPACT_BAR = "compact-bar"

        const val FINISH_LAYERED = "layered-bento"
        const val FINISH_FROSTED = "frosted-glass"
        const val FINISH_OBSIDIAN = "obsidian-bold"
        const val FINISH_DOT_MATRIX = "dot-matrix"
        const val FINISH_PAPER = "editorial-paper"
        const val FINISH_MATTE = "matte-tonal"

        const val LIVE_NONE = "none"
        const val LIVE_WEATHER = "weather"
        const val LIVE_CRYPTO = "crypto"
        const val LIVE_FX = "fx"
        const val LIVE_QUOTE = "quote"

        const val OPEN_AUTO = "auto"
        const val OPEN_BROWSER = "browser"
        const val OPEN_APP = "app"

        val VISUAL_STYLES = listOf(STYLE_BENTO, STYLE_GLASS, STYLE_BOLD, STYLE_MINIMAL)
        val LAYOUT_MODES = listOf(LAYOUT_BENTO_MOSAIC, LAYOUT_SPLIT_HERO, LAYOUT_EDITORIAL, LAYOUT_POSTER, LAYOUT_COMPACT_BAR)
        val SURFACE_FINISHES = listOf(FINISH_LAYERED, FINISH_FROSTED, FINISH_OBSIDIAN, FINISH_DOT_MATRIX, FINISH_PAPER, FINISH_MATTE)
        val LIVE_SOURCES = listOf(LIVE_NONE, LIVE_WEATHER, LIVE_CRYPTO, LIVE_FX, LIVE_QUOTE)
        val OPEN_MODES = setOf(OPEN_AUTO, OPEN_BROWSER, OPEN_APP)

        private val GENERIC_BOILERPLATE_KEYS = setOf("showeyebrow", "showsubtitle", "density")

        private val BLOCKED_SCHEMES = setOf(
            "javascript", "data", "file", "vbscript", "content",
            "about", "blob", "filesystem", "jar", "view-source"
        )
        private val SCHEME_REGEX = Regex("^([a-zA-Z][a-zA-Z0-9+.-]{0,31}):(.*)$")
        private val DOMAIN_PREFIX_REGEX = Regex("^[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}(/.*|\\?.*|#.*)?$")
        private val PACKAGE_REGEX = Regex("^[a-zA-Z][a-zA-Z0-9_]*(\\.[a-zA-Z0-9_]+)+$")
        private val ACTIVITY_REGEX = Regex("^[a-zA-Z][a-zA-Z0-9_$]*(\\.[a-zA-Z0-9_$]+)+$")

        private val allowedKinds = setOf(
            "text", "image", "metric", "progress", "list",
            "actions", "clock", "calendar", "media"
        )
        private val allowedColorModes = setOf(COLOR_DYNAMIC, COLOR_AI, COLOR_CUSTOM)

        fun visualStyleForFinish(finish: String): String = when (finish) {
            FINISH_FROSTED -> STYLE_GLASS
            FINISH_OBSIDIAN, FINISH_DOT_MATRIX -> STYLE_BOLD
            FINISH_PAPER, FINISH_MATTE -> STYLE_MINIMAL
            else -> STYLE_BENTO
        }

        fun finishForVisualStyle(style: String): String = when (style) {
            STYLE_GLASS -> FINISH_FROSTED
            STYLE_BOLD -> FINISH_OBSIDIAN
            STYLE_MINIMAL -> FINISH_MATTE
            else -> FINISH_LAYERED
        }

        fun futureIsoDate(daysAhead: Long): String = runCatching {
            LocalDate.now().plusDays(daysAhead).toString()
        }.getOrDefault("2027-01-15")

        fun computeDaysUntil(targetDateStr: String): Pair<Long, String>? {
            val trimmed = targetDateStr.trim()
            if (trimmed.isBlank()) return null
            return runCatching {
                val target = LocalDate.parse(trimmed)
                val diff = ChronoUnit.DAYS.between(LocalDate.now(), target)
                val badge = when {
                    diff == 0L -> "Today"
                    diff == 1L -> "Tomorrow"
                    diff > 1L -> "${diff}d left"
                    else -> "${abs(diff)}d ago"
                }
                diff to badge
            }.getOrNull()
        }

        fun sanitizeOpenMode(value: String): String =
            value.trim().lowercase().takeIf { it in OPEN_MODES } ?: OPEN_AUTO

        fun sanitizePackageName(value: String): String {
            val trimmed = value.trim()
            return if (trimmed.length <= 128 && PACKAGE_REGEX.matches(trimmed)) trimmed else ""
        }

        fun sanitizeActivityName(value: String): String {
            val trimmed = value.trim()
            return if (trimmed.length <= 180 && ACTIVITY_REGEX.matches(trimmed)) trimmed else ""
        }

        fun sanitizeBlocksJson(arr: JSONArray?): List<WidgetBlock> {
            if (arr == null) return emptyList()
            val out = mutableListOf<WidgetBlock>()
            val seenIds = LinkedHashSet<String>()
            for (i in 0 until minOf(arr.length(), 4)) {
                val obj = arr.optJSONObject(i) ?: continue
                val type = obj.optString("type").trim().lowercase()
                if (type !in WidgetBlock.ALLOWED_TYPES) continue
                var id = obj.optString("id").trim().replace(Regex("[^a-zA-Z0-9_-]"), "").take(32)
                    .ifBlank { "blk_${i + 1}" }
                while (!seenIds.add(id)) id = "${id}_$i"

                val days = buildList {
                    val dArr = obj.optJSONArray("days")
                    if (dArr != null) {
                        for (j in 0 until minOf(dArr.length(), 7)) {
                            val dObj = dArr.optJSONObject(j)
                            if (dObj != null) {
                                val lbl = dObj.optString("label").trim().take(4)
                                if (lbl.isNotBlank()) add(StreakDay(lbl, dObj.optBoolean("done", false)))
                            } else {
                                dArr.optString(j).trim().take(4).takeIf { it.isNotBlank() }?.let {
                                    add(StreakDay(it, false))
                                }
                            }
                        }
                    }
                }
                val rowItems = buildList {
                    val iArr = obj.optJSONArray("items")
                    if (iArr != null) {
                        for (j in 0 until minOf(iArr.length(), 6)) {
                            val rObj = iArr.optJSONObject(j)
                            if (rObj != null) {
                                val txt = rObj.optString("text").trim().take(70)
                                if (txt.isNotBlank()) add(ChecklistRow(txt, rObj.optBoolean("done", false)))
                            } else {
                                iArr.optString(j).trim().take(70).takeIf { it.isNotBlank() }?.let {
                                    add(ChecklistRow(it, false))
                                }
                            }
                        }
                    }
                }
                val pts = buildList {
                    val pArr = obj.optJSONArray("points")
                    if (pArr != null) {
                        for (j in 0 until minOf(pArr.length(), 12)) add(pArr.optInt(j, 0))
                    }
                }
                val entries = buildList {
                    val eArr = obj.optJSONArray("entries")
                    if (eArr != null) {
                        for (j in 0 until minOf(eArr.length(), 12)) {
                            eArr.optString(j).trim().take(140).takeIf { it.isNotBlank() }?.let { add(it) }
                        }
                    }
                }
                val tiles = buildList {
                    val tArr = obj.optJSONArray("tiles")
                    if (tArr != null) {
                        for (j in 0 until minOf(tArr.length(), 4)) {
                            val tObj = tArr.optJSONObject(j) ?: continue
                            val lbl = tObj.optString("label").trim().take(22)
                            if (lbl.isBlank()) continue
                            val rawUrl = normalizeTargetUri(tObj.optString("url"))
                            val safeUrl = if (rawUrl.isNotBlank() && isSafeTargetUri(rawUrl)) rawUrl else ""
                            add(WidgetAction(
                                label = lbl,
                                url = safeUrl,
                                targetPackage = sanitizePackageName(tObj.optString("targetPackage")),
                                targetActivity = sanitizeActivityName(tObj.optString("targetActivity"))
                            ))
                        }
                    }
                }

                if (type == WidgetBlock.CHECKLIST && rowItems.isEmpty()) continue
                if (type == WidgetBlock.SPARKLINE && pts.size < 2) continue
                if (type == WidgetBlock.FLASHCARD && entries.isEmpty()) continue
                if (type == WidgetBlock.ACTION_TILES && tiles.isEmpty()) continue

                val targetVal = obj.optInt("target", 100).coerceIn(1, 100000)
                val currentVal = obj.optInt("current", 0).coerceIn(0, targetVal)
                val stepVal = obj.optInt("step", if (targetVal <= 20) 1 else 10).coerceIn(1, 1000)
                val rawDate = obj.optString("targetDate").trim()
                val safeDate = if (type == WidgetBlock.COUNTDOWN) {
                    if (Regex("^\\d{4}-\\d{2}-\\d{2}$").matches(rawDate)) rawDate else futureIsoDate(14)
                } else ""

                out.add(
                    WidgetBlock(
                        id = id,
                        type = type,
                        label = obj.optString("label").trim().take(48),
                        value = obj.optString("value").trim().take(20),
                        caption = obj.optString("caption").trim().take(64),
                        trend = obj.optString("trend", "flat").trim().lowercase(),
                        eventTitle = obj.optString("eventTitle").trim().take(56),
                        targetDate = safeDate,
                        note = obj.optString("note").trim().take(64),
                        current = currentVal,
                        target = targetVal,
                        step = stepVal,
                        unit = obj.optString("unit").trim().take(20),
                        segments = obj.optInt("segments", 0).coerceIn(0, 12),
                        days = if (type == WidgetBlock.STREAK_DOTS && days.isEmpty()) {
                            listOf("M", "T", "W", "T", "F", "S", "S").mapIndexed { idx, l -> StreakDay(l, idx < 3) }
                        } else days,
                        items = rowItems,
                        points = pts,
                        cityLabel = obj.optString("cityLabel").trim().take(32),
                        offsetMinutes = obj.optInt("offsetMinutes", 0).coerceIn(-720, 840),
                        badgeText = obj.optString("badgeText").trim().take(32),
                        entries = entries,
                        activeIndex = if (entries.isNotEmpty()) obj.optInt("activeIndex", 0).coerceIn(0, entries.lastIndex) else 0,
                        ctaLabel = obj.optString("ctaLabel", "Next").trim().take(20).ifBlank { "Next" },
                        tiles = tiles,
                        subtitle = obj.optString("subtitle").trim().take(96),
                        badge = obj.optString("badge").trim().take(24),
                        text = obj.optString("text").trim().take(180),
                        author = obj.optString("author").trim().take(48)
                    )
                )
            }
            return out
        }

        fun fromJson(raw: String): WidgetDesign? {
            return try {
                val json = JSONObject(raw)
                val url = normalizeTargetUri(json.optString("url"))
                if (url.isNotBlank() && !isSafeTargetUri(url)) return null

                val parsedBlocks = sanitizeBlocksJson(json.optJSONArray("blocks"))

                val parsedItems = buildList {
                    val arr = json.optJSONArray("items") ?: JSONArray()
                    for (i in 0 until minOf(arr.length(), 6)) {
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
                        val dest = normalizeTargetUri(obj.optString("url"))
                        val pkg = sanitizePackageName(obj.optString("targetPackage"))
                        val act = sanitizeActivityName(obj.optString("targetActivity"))
                        if (label.isNotBlank() && (isSafeTargetUri(dest) || pkg.isNotBlank() || act.isNotBlank())) {
                            add(WidgetAction(label, if (isSafeTargetUri(dest)) dest else "", pkg, act))
                        }
                    }
                }
                val parsedProps = sanitizeCustomPropsJson(json.optJSONArray("customProps"))

                val rawKind = json.optString("kind", "progress").lowercase()
                val rawMode = json.optString("colorMode", COLOR_DYNAMIC).lowercase()
                val rawStyle = json.optString("visualStyle", STYLE_BENTO).lowercase()
                val rawFinish = json.optString("surfaceFinish", finishForVisualStyle(rawStyle)).lowercase()
                val rawLayout = json.optString("layoutMode", if (parsedBlocks.size >= 2) LAYOUT_SPLIT_HERO else LAYOUT_EDITORIAL).lowercase()
                val rawLive = json.optString("liveSource", LIVE_NONE).lowercase()
                val pct = json.optInt("progressPercent", 0).coerceIn(0, 100)
                val target = json.optInt("targetValue", 100).coerceIn(1, 100000)
                val current = if (json.has("currentValue")) {
                    json.optInt("currentValue", 0).coerceIn(0, 100000)
                } else {
                    ((pct / 100f) * target).roundToInt()
                }
                val step = json.optInt("stepSize", if (target <= 20) 1 else 10).coerceIn(1, 1000)
                val safeFinish = if (rawFinish in SURFACE_FINISHES) rawFinish else FINISH_LAYERED
                val safeStyle = if (rawStyle in VISUAL_STYLES) rawStyle else visualStyleForFinish(safeFinish)

                WidgetDesign(
                    id = json.optString("id").ifBlank { "w_${System.currentTimeMillis()}_${(100..999).random()}" },
                    url = url,
                    openMode = sanitizeOpenMode(json.optString("openMode", OPEN_AUTO)),
                    targetPackage = sanitizePackageName(json.optString("targetPackage")),
                    targetAppName = json.optString("targetAppName").trim().take(48),
                    targetActivity = sanitizeActivityName(json.optString("targetActivity")),
                    targetShortcutLabel = json.optString("targetShortcutLabel").trim().take(48),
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
                    visualStyle = safeStyle,
                    layoutMode = if (rawLayout in LAYOUT_MODES) rawLayout else LAYOUT_BENTO_MOSAIC,
                    surfaceFinish = safeFinish,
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
                    blocks = parsedBlocks,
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
                val label = obj.optString("label").trim().take(36)
                val field = obj.optString("field").trim().take(28)
                if (key.isBlank() || label.isBlank() || !seen.add(key)) continue
                if (key.lowercase() in GENERIC_BOILERPLATE_KEYS || field.lowercase() in GENERIC_BOILERPLATE_KEYS) continue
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
                val maxLen = if (type == CustomProperty.TYPE_MULTILINE) 600 else 120
                var value = obj.optString("value").trim().take(maxLen)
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
                    CustomProperty.TYPE_DATE -> {
                        if (value.isNotBlank() && !Regex("^\\d{4}-\\d{2}-\\d{2}$").matches(value)) {
                            value = futureIsoDate(14)
                        }
                    }
                }
                val blockId = obj.optString("blockId").trim().take(32)
                val propKey = obj.optString("propKey").trim().take(32)
                out.add(CustomProperty(key, label, type, value, if (opts.size >= 2) opts else emptyList(), field, blockId, propKey))
                if (out.size >= 10) break
            }
            return out
        }

        fun normalizeTargetUri(raw: String): String {
            val trimmed = raw.trim()
            if (trimmed.isBlank()) return ""
            if (SCHEME_REGEX.matches(trimmed)) return trimmed
            return if (DOMAIN_PREFIX_REGEX.matches(trimmed)) "https://$trimmed" else trimmed
        }

        fun isWebUrl(value: String): Boolean {
            val trimmed = value.trim()
            if (trimmed.isBlank()) return false
            val match = Regex("^https?://([^/?#\\s]+)(.*)$", RegexOption.IGNORE_CASE).matchEntire(trimmed)
                ?: return false
            return match.groupValues[1].isNotBlank()
        }

        fun isSafeTargetUri(value: String): Boolean {
            val trimmed = value.trim()
            if (trimmed.isBlank() || trimmed.length > 2048 || trimmed.any { it.isWhitespace() }) return false
            if (isWebUrl(trimmed)) return true
            val match = SCHEME_REGEX.matchEntire(trimmed) ?: return false
            val scheme = match.groupValues[1].lowercase()
            val remainder = match.groupValues[2]
            if (scheme in BLOCKED_SCHEMES) return false
            if (scheme == "http" || scheme == "https") return isWebUrl(trimmed)
            return remainder.isNotBlank() && remainder != "//"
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
    private const val DEFAULTS_SEEDED = "defaults_seeded_v5"

    private val LEGACY_SAMPLE_IDS = setOf(
        "sample-habit-water",
        "sample-kyoto-countdown",
        "sample-flashcard-japanese",
        "sample-live-weather",
        "ai-wifi-settings-screen",
        "ai-ras-exam-stack"
    )

    val SAMPLE_WIDGETS: List<WidgetDesign> = listOf(
        WidgetDesign(
            id = "ai-rajasthan-playlist",
            url = "https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu",
            openMode = WidgetDesign.OPEN_BROWSER,
            title = "राजस्थान का इतिहास , कुलदीप सर",
            subtitle = "By IAS Gaurav Budania",
            buttonLabel = "Open",
            imageUrl = "https://i.ytimg.com/vi/QdbgkCltQ4I/hqdefault.jpg",
            backgroundColor = "#111113",
            textColor = "#F5F5F4",
            accentColor = "#D71921",
            colorMode = WidgetDesign.COLOR_AI,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_BOLD,
            layoutMode = WidgetDesign.LAYOUT_SPLIT_HERO,
            surfaceFinish = WidgetDesign.FINISH_DOT_MATRIX,
            sizePreset = "4x2",
            kind = "media",
            eyebrow = "PLAYLIST",
            actions = listOf(
                WidgetAction("Open Playlist", "https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu")
            ),
            blocks = listOf(
                WidgetBlock(
                    id = "playlist_media",
                    type = WidgetBlock.MEDIA_CARD,
                    label = "राजस्थान का इतिहास , कुलदीप सर",
                    subtitle = "By IAS Gaurav Budania",
                    badge = "PLAYLIST"
                ),
                WidgetBlock(
                    id = "playlist_action",
                    type = WidgetBlock.ACTION_TILES,
                    label = "Quick Launch",
                    tiles = listOf(
                        WidgetAction("Open Playlist", "https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu")
                    )
                )
            ),
            customProps = listOf(
                CustomProperty("mediaLabel", "Playlist Title", CustomProperty.TYPE_TEXT, "राजस्थान का इतिहास , कुलदीप सर", blockId = "playlist_media", propKey = "label"),
                CustomProperty("mediaSubtitle", "Channel Author", CustomProperty.TYPE_TEXT, "By IAS Gaurav Budania", blockId = "playlist_media", propKey = "subtitle"),
                CustomProperty("playlistUrl", "Playlist URL", CustomProperty.TYPE_TEXT, "Open Playlist | https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu", blockId = "playlist_action", propKey = "tilesText")
            ),
            designNotes = "A split-hero dot-matrix widget pairing real YouTube playlist artwork with a direct browser launcher.",
            createdByAi = true
        ),
        WidgetDesign(
            id = "ai-nothing-clocks",
            url = "",
            openMode = WidgetDesign.OPEN_AUTO,
            title = "Dual Timezones",
            subtitle = "New Delhi and London synchronized local time",
            buttonLabel = "Details",
            backgroundColor = "#111113",
            textColor = "#F5F5F4",
            accentColor = "#D71921",
            colorMode = WidgetDesign.COLOR_AI,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_BOLD,
            layoutMode = WidgetDesign.LAYOUT_BENTO_MOSAIC,
            surfaceFinish = WidgetDesign.FINISH_DOT_MATRIX,
            sizePreset = "4x2",
            kind = "clock",
            eyebrow = "WORLD TIME",
            liveCity = "New Delhi",
            blocks = listOf(
                WidgetBlock(id = "delhi_clock", type = WidgetBlock.LIVE_CLOCK, label = "New Delhi", cityLabel = "New Delhi", offsetMinutes = 330, badgeText = "IST"),
                WidgetBlock(id = "london_clock", type = WidgetBlock.LIVE_CLOCK, label = "London", cityLabel = "London", offsetMinutes = 0, badgeText = "GMT")
            ),
            customProps = listOf(
                CustomProperty("delhiCity", "Delhi City Label", CustomProperty.TYPE_TEXT, "New Delhi", blockId = "delhi_clock", propKey = "cityLabel"),
                CustomProperty("delhiOffset", "Delhi Offset (mins)", CustomProperty.TYPE_NUMBER, "330", blockId = "delhi_clock", propKey = "offsetMinutes"),
                CustomProperty("londonCity", "London City Label", CustomProperty.TYPE_TEXT, "London", blockId = "london_clock", propKey = "cityLabel"),
                CustomProperty("londonOffset", "London Offset (mins)", CustomProperty.TYPE_NUMBER, "0", blockId = "london_clock", propKey = "offsetMinutes")
            ),
            designNotes = "Clean dot-matrix dual timezone world clock widget featuring strictly two side-by-side live_clock blocks.",
            createdByAi = true
        ),
        WidgetDesign(
            id = "ai-quick-settings",
            url = "",
            openMode = WidgetDesign.OPEN_APP,
            targetPackage = "com.android.settings",
            targetAppName = "Settings",
            targetActivity = "com.android.settings.Settings\$WifiSettingsActivity",
            targetShortcutLabel = "Quick Settings",
            title = "Quick Settings",
            subtitle = "Direct shortcuts to core system preferences",
            buttonLabel = "Open",
            backgroundColor = "#111216",
            textColor = "#F3F4F6",
            accentColor = "#60A5FA",
            colorMode = WidgetDesign.COLOR_AI,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_BOLD,
            layoutMode = WidgetDesign.LAYOUT_COMPACT_BAR,
            surfaceFinish = WidgetDesign.FINISH_OBSIDIAN,
            sizePreset = "4x2",
            kind = "actions",
            eyebrow = "CONTROLS",
            blocks = listOf(
                WidgetBlock(
                    id = "settings_tiles",
                    type = WidgetBlock.ACTION_TILES,
                    label = "System Toggles",
                    tiles = listOf(
                        WidgetAction("Wi-Fi", "", "com.android.settings", "com.android.settings.Settings\$WifiSettingsActivity"),
                        WidgetAction("Bluetooth", "", "com.android.settings", "com.android.settings.Settings\$ConnectedDeviceDashboardActivity"),
                        WidgetAction("Battery", "", "com.android.settings", "com.android.settings.Settings\$PowerUsageSummaryActivity"),
                        WidgetAction("Display", "", "com.android.settings", "com.android.settings.Settings\$DisplaySettingsActivity")
                    )
                )
            ),
            customProps = listOf(
                CustomProperty("widgetTitle", "Widget Title", CustomProperty.TYPE_TEXT, "Quick Settings", field = "title"),
                CustomProperty("tilesConfiguration", "Shortcut Tiles", CustomProperty.TYPE_MULTILINE, "Wi-Fi\nBluetooth\nBattery\nDisplay", blockId = "settings_tiles", propKey = "tilesText")
            ),
            designNotes = "Clean obsidian-bold compact bar providing direct access to core system settings via action tiles.",
            createdByAi = true
        ),
        WidgetDesign(
            id = "ai-jaipur-weather",
            url = "https://open-meteo.com/",
            openMode = WidgetDesign.OPEN_AUTO,
            title = "Jaipur Weather",
            subtitle = "Current atmospheric conditions and 24-hour temperature trend",
            buttonLabel = "Refresh",
            backgroundColor = "#13231F",
            textColor = "#E6F4EA",
            accentColor = "#66BB6A",
            colorMode = WidgetDesign.COLOR_AI,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_GLASS,
            layoutMode = WidgetDesign.LAYOUT_SPLIT_HERO,
            surfaceFinish = WidgetDesign.FINISH_FROSTED,
            sizePreset = "4x2",
            kind = "metric",
            eyebrow = "Live Forecast",
            metricValue = "28°C",
            metricLabel = "Jaipur",
            sparkline = listOf(22, 24, 27, 29, 28, 26, 24),
            liveSource = WidgetDesign.LIVE_WEATHER,
            liveCity = "Jaipur",
            lastUpdated = "Tap refresh",
            actions = listOf(WidgetAction("Open-Meteo", "https://open-meteo.com/")),
            blocks = listOf(
                WidgetBlock(id = "jaipur_stat", type = WidgetBlock.HERO_STAT, label = "Temperature", value = "28°C", caption = "Jaipur, Rajasthan", trend = "up"),
                WidgetBlock(id = "jaipur_trend", type = WidgetBlock.SPARKLINE, label = "24h Trend", points = listOf(22, 24, 27, 29, 28, 26, 24))
            ),
            customProps = listOf(
                CustomProperty("cityName", "City Name", CustomProperty.TYPE_TEXT, "Jaipur", field = "liveCity"),
                CustomProperty("statLabel", "Stat Label", CustomProperty.TYPE_TEXT, "Temperature", blockId = "jaipur_stat", propKey = "label"),
                CustomProperty("statCaption", "Weather Caption", CustomProperty.TYPE_TEXT, "Jaipur, Rajasthan", blockId = "jaipur_stat", propKey = "caption")
            ),
            designNotes = "A split-hero frosted glass weather widget pairing a live hero stat and a 24-hour temperature sparkline for Jaipur.",
            createdByAi = true
        ),
        WidgetDesign(
            id = "ai-daily-priorities",
            url = "",
            openMode = WidgetDesign.OPEN_AUTO,
            title = "Daily Priorities",
            subtitle = "Quiet focus for the hours ahead",
            buttonLabel = "Reset",
            backgroundColor = "#F5EFE6",
            textColor = "#1E1B16",
            accentColor = "#4A7C64",
            colorMode = WidgetDesign.COLOR_AI,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_MINIMAL,
            layoutMode = WidgetDesign.LAYOUT_EDITORIAL,
            surfaceFinish = WidgetDesign.FINISH_PAPER,
            sizePreset = "4x2",
            kind = "list",
            eyebrow = "Today",
            metricValue = "0/4",
            metricLabel = "Completed",
            progressPercent = 0,
            currentValue = 0,
            targetValue = 4,
            stepSize = 1,
            items = listOf(
                "Review morning correspondence",
                "Deep work session (90m)",
                "Afternoon walk outside",
                "Read chapter 3 of book"
            ),
            checkedItems = listOf(false, false, false, false),
            blocks = listOf(
                WidgetBlock(
                    id = "priorities_checklist",
                    type = WidgetBlock.CHECKLIST,
                    label = "Today's Focus",
                    items = listOf(
                        ChecklistRow("Review morning correspondence", false),
                        ChecklistRow("Deep work session (90m)", false),
                        ChecklistRow("Afternoon walk outside", false),
                        ChecklistRow("Read chapter 3 of book", false)
                    )
                )
            ),
            customProps = listOf(
                CustomProperty("checklistTitle", "List Heading", CustomProperty.TYPE_TEXT, "Today's Focus", blockId = "priorities_checklist", propKey = "label"),
                CustomProperty("taskItems", "Task Items", CustomProperty.TYPE_MULTILINE, "Review morning correspondence\nDeep work session (90m)\nAfternoon walk outside\nRead chapter 3 of book", blockId = "priorities_checklist", propKey = "itemsText")
            ),
            designNotes = "Clean editorial paper layout featuring a single interactive checklist block for managing daily priorities with calm contrast.",
            createdByAi = true
        )
    )

    private fun prefs(context: Context) =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun seedDefaultsIfEmpty(context: Context) {
        val p = prefs(context)
        if (p.getBoolean(DEFAULTS_SEEDED, false)) return
        val existing = getRecent(context).filterNot { it.id in LEGACY_SAMPLE_IDS }
        val merged = existing + SAMPLE_WIDGETS.filter { s -> existing.none { it.id == s.id } }
        val json = JSONArray().apply { merged.forEach { put(it.toJson()) } }
        p.edit()
            .putString(LATEST, merged.first().toJson())
            .putString(RECENT, json.toString())
            .putBoolean(DEFAULTS_SEEDED, true)
            .apply()
    }

    fun clearAll(context: Context) {
        prefs(context).edit()
            .putString(RECENT, "[]")
            .remove(LATEST)
            .putBoolean(DEFAULTS_SEEDED, true)
            .apply()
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
