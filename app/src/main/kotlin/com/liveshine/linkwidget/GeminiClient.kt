package com.liveshine.linkwidget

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
            ConnectionResult.Failed("Network error: ${e.message ?: "could not reach Gemini."}")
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
        layoutHint: String = "auto",
        finishHint: String = "auto",
        colorMode: String = WidgetDesign.COLOR_DYNAMIC,
        isDarkTheme: Boolean = true,
        effort: String = DEFAULT_EFFORT,
        openModeHint: String = WidgetDesign.OPEN_AUTO,
        targetPackageHint: String = "",
        targetAppNameHint: String = "",
        targetActivityHint: String = "",
        targetShortcutLabelHint: String = "",
        onStatus: (String) -> Unit = {}
    ): GenerateOutcome = withContext(Dispatchers.IO) {
        val cleanKey = apiKey.trim()
        require(cleanKey.isNotBlank()) { "Add your Gemini API key in Settings first." }

        var modelId = model.trim().ifBlank { DEFAULT_MODEL }
        require(Regex("^[A-Za-z0-9._-]{1,100}$").matches(modelId)) {
            "Model ID contains unsupported characters."
        }
        val requestedLayout = layoutHint.lowercase().takeIf {
            it == "auto" || it in WidgetDesign.LAYOUT_MODES
        } ?: "auto"
        val requestedFinish = finishHint.lowercase().takeIf {
            it == "auto" || it in WidgetDesign.SURFACE_FINISHES
        } ?: "auto"
        val normalizedOpenMode = WidgetDesign.sanitizeOpenMode(openModeHint)
        val normalizedTargetPkg = WidgetDesign.sanitizePackageName(targetPackageHint)
        val normalizedTargetAct = WidgetDesign.sanitizeActivityName(targetActivityHint)
        val cleanTargetAppName = targetAppNameHint.trim().take(48)
        val cleanTargetShortcutLabel = targetShortcutLabelHint.trim().take(48)

        val blockItemSchema = JSONObject()
            .put("type", "OBJECT")
            .put("properties", JSONObject()
                .put("id", JSONObject().put("type", "STRING"))
                .put("type", JSONObject().put("type", "STRING"))
                .put("label", JSONObject().put("type", "STRING"))
                .put("value", JSONObject().put("type", "STRING"))
                .put("caption", JSONObject().put("type", "STRING"))
                .put("trend", JSONObject().put("type", "STRING"))
                .put("eventTitle", JSONObject().put("type", "STRING"))
                .put("targetDate", JSONObject().put("type", "STRING"))
                .put("note", JSONObject().put("type", "STRING"))
                .put("current", JSONObject().put("type", "INTEGER"))
                .put("target", JSONObject().put("type", "INTEGER"))
                .put("step", JSONObject().put("type", "INTEGER"))
                .put("unit", JSONObject().put("type", "STRING"))
                .put("segments", JSONObject().put("type", "INTEGER"))
                .put("days", JSONObject().put("type", "ARRAY").put("items",
                    JSONObject().put("type", "OBJECT").put("properties", JSONObject()
                        .put("label", JSONObject().put("type", "STRING"))
                        .put("done", JSONObject().put("type", "BOOLEAN"))
                    ).put("required", JSONArray(listOf("label", "done")))
                ))
                .put("items", JSONObject().put("type", "ARRAY").put("items",
                    JSONObject().put("type", "OBJECT").put("properties", JSONObject()
                        .put("text", JSONObject().put("type", "STRING"))
                        .put("done", JSONObject().put("type", "BOOLEAN"))
                    ).put("required", JSONArray(listOf("text", "done")))
                ))
                .put("points", JSONObject().put("type", "ARRAY").put("items", JSONObject().put("type", "INTEGER")))
                .put("cityLabel", JSONObject().put("type", "STRING"))
                .put("offsetMinutes", JSONObject().put("type", "INTEGER"))
                .put("badgeText", JSONObject().put("type", "STRING"))
                .put("entries", JSONObject().put("type", "ARRAY").put("items", JSONObject().put("type", "STRING")))
                .put("activeIndex", JSONObject().put("type", "INTEGER"))
                .put("ctaLabel", JSONObject().put("type", "STRING"))
                .put("tiles", JSONObject().put("type", "ARRAY").put("items",
                    JSONObject().put("type", "OBJECT").put("properties", JSONObject()
                        .put("label", JSONObject().put("type", "STRING"))
                        .put("url", JSONObject().put("type", "STRING"))
                        .put("targetPackage", JSONObject().put("type", "STRING"))
                        .put("targetActivity", JSONObject().put("type", "STRING"))
                    ).put("required", JSONArray(listOf("label", "url")))
                ))
                .put("subtitle", JSONObject().put("type", "STRING"))
                .put("badge", JSONObject().put("type", "STRING"))
                .put("text", JSONObject().put("type", "STRING"))
                .put("author", JSONObject().put("type", "STRING"))
            )
            .put("required", JSONArray(listOf("id", "type")))

        val schema = JSONObject()
            .put("type", "OBJECT")
            .put("properties", JSONObject()
                .put("kind", JSONObject().put("type", "STRING"))
                .put("layoutMode", JSONObject().put("type", "STRING"))
                .put("surfaceFinish", JSONObject().put("type", "STRING"))
                .put("visualStyle", JSONObject().put("type", "STRING"))
                .put("openMode", JSONObject().put("type", "STRING"))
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
                .put("liveCity", JSONObject().put("type", "STRING"))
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
                .put("blocks", JSONObject().put("type", "ARRAY").put("items", blockItemSchema))
                .put("customProps", JSONObject().put("type", "ARRAY").put("items",
                    JSONObject().put("type", "OBJECT").put("properties", JSONObject()
                        .put("key", JSONObject().put("type", "STRING"))
                        .put("label", JSONObject().put("type", "STRING"))
                        .put("type", JSONObject().put("type", "STRING"))
                        .put("value", JSONObject().put("type", "STRING"))
                        .put("options", JSONObject().put("type", "ARRAY").put("items", JSONObject().put("type", "STRING")))
                        .put("field", JSONObject().put("type", "STRING"))
                        .put("blockId", JSONObject().put("type", "STRING"))
                        .put("propKey", JSONObject().put("type", "STRING"))
                    ).put("required", JSONArray(listOf("key", "label", "type", "value", "options", "field", "blockId", "propKey")))
                ))
                .put("designNotes", JSONObject().put("type", "STRING"))
            )
            .put("required", JSONArray(listOf(
                "kind", "layoutMode", "surfaceFinish", "visualStyle", "openMode", "eyebrow", "title", "subtitle",
                "metricValue", "metricLabel", "progressPercent", "currentValue", "targetValue", "stepSize",
                "liveSource", "liveCity", "items", "actions", "buttonLabel",
                "backgroundColor", "textColor", "accentColor", "imageUrl", "blocks", "customProps", "designNotes"
            )))

        val systemInstruction = """
            You are a bespoke Android 15 Material 3 widget architect.
            Compose every widget from 1 to 3 synergistic interactive blocks inside blocks[] paired with an evocative layoutMode and surfaceFinish so different requests look distinctly unique.
            Block types for blocks[]:
            - "countdown": (eventTitle, targetDate "YYYY-MM-DD", note)
            - "ring_gauge": tap -/+ circular ring (label, current, target, step, unit)
            - "bar_meter": segmented/smooth progress bar with -/+ controls (label, current, target, step, unit, segments)
            - "streak_dots": tappable 5-7 day dots (label, days: [{label, done}])
            - "checklist": checkable rows (label, items: [{text, done}])
            - "flashcard": tap-to-cycle card deck (label, entries: string[], activeIndex: 0, ctaLabel)
            - "live_clock": real ticking clock (cityLabel, offsetMinutes, badgeText) — use 2 blocks for dual-timezone
            - "hero_stat": bold readout (label, value, caption, trend: up|down|flat)
            - "sparkline": compact chart (label, points: 5-8 ints)
            - "action_tiles": 1-4 shortcut pills (label, tiles: [{label, url}] from allowed URLs)
            - "media_card": poster/launcher card (label, subtitle, badge)
            - "quote_note": editorial quote/note (text, author)
            layoutMode: editorial-stack, split-hero, bento-mosaic, poster-card, compact-bar.
            surfaceFinish: layered-bento, frosted-glass, obsidian-bold, dot-matrix (Nothing OS tactile dot-grid in obsidian #111113 or chalk #F2F2F0 with crimson LED #D71921 accent), editorial-paper (warm paper cream with dark ink), matte-tonal.
            Rules:
            - Vary palette and surfaceFinish purposefully to match mood (dot-matrix with signal red #D71921 for Nothing-style tactical cards, warm paper for reading/checklists, frosted glass for live weather/playlists, obsidian bold for quick launchers, layered bento for habits).
            - For playlists or web links (e.g. YouTube lecture playlists), use the real provided Page title, Page description, and Preview image URL in a media_card + direct action_tiles ("Open Playlist", verbatim Source URL, openMode: "browser"). NEVER invent fake lecture counts or watch progress!
            - Zero-hallucination: NEVER invent fake device status (like "Connected", "Home 5GHz Wi-Fi active", "85% battery") in hero_stat; App/Settings launchers use action_tiles or media_card ONLY. For dual-timezone clocks, use strictly live_clock blocks — do NOT staple unrelated focus meters onto a clock. NEVER invent fake exam dates or venue names when not provided.
            - openMode must be: auto, browser, or app ("browser" opens web links in default browser; "app" opens inside installed app/deep link).
            - liveSource: none, weather, crypto, fx, or quote. Put city in liveCity when weather.
            - ALWAYS output 2 to 6 customProps strictly tied to THIS widget's real content and blocks using blockId + propKey (e.g. countdown targetDate with type "date", checklist itemsText or flashcard entriesText with type "multiline", ring/bar target/step/unit, live_clock cityLabel/offsetMinutes, or liveCity). NEVER output generic showEyebrow, showSubtitle, or density boilerplate!
            - Keep URLs verbatim from Source URL or user prompt. NEVER invent content:// or file:// URLs in action_tiles or customProps; leave tile url empty "" when launching the widget's target app/screen. Countdown targetDate MUST be strictly after Today's date. Ensure WCAG AA contrast (textColor >= 4.5:1, accentColor >= 3.0:1 vs backgroundColor). Natural Sentence/Title Case.
        """.trimIndent()

        val todayIso = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date())
        val prompt = """
            Compose a unique, interactive Android home-screen widget blueprint.
            Today's date (YYYY-MM-DD): $todayIso
            Layout hint: $requestedLayout (${if (requestedLayout == "auto") "pick best layoutMode" else "use this layoutMode"})
            Surface finish hint: $requestedFinish (${if (requestedFinish == "auto") "pick best surfaceFinish" else "use this surfaceFinish"})
            Target size: $sizePreset
            Color mode: $colorMode (system theme: ${if (isDarkTheme) "dark" else "light"})
            Source URL or deep link: ${metadata.url.ifBlank { "(standalone)" }}
            Open mode hint: $normalizedOpenMode
            Target installed app: ${cleanTargetAppName.ifBlank { normalizedTargetPkg.ifBlank { "(auto)" } }}
            Target in-app screen: ${cleanTargetShortcutLabel.ifBlank { normalizedTargetAct.ifBlank { "(default)" } }}
            Page title: ${metadata.title}
            Page description: ${metadata.description}
            Preview image: ${metadata.imageUrl}
            Local image attached: ${if (imageUri.isBlank()) "no" else "yes"}
            User request: ${instruction.take(700)}
            Compose 1-3 complementary blocks in blocks[] and widget-specific customProps bound via blockId and propKey.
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
                val design = parseResponse(
                    raw = body,
                    metadata = metadata,
                    imageUri = imageUri,
                    sizePreset = sizePreset,
                    requestedLayout = requestedLayout,
                    requestedFinish = requestedFinish,
                    colorMode = colorMode,
                    instruction = instruction,
                    openModeHint = normalizedOpenMode,
                    targetPackageHint = normalizedTargetPkg,
                    targetAppNameHint = cleanTargetAppName,
                    targetActivityHint = normalizedTargetAct,
                    targetShortcutLabelHint = cleanTargetShortcutLabel
                )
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

    private fun inferKindFromBlocks(blocks: List<WidgetBlock>): String = when (blocks.firstOrNull()?.type) {
        WidgetBlock.RING_GAUGE, WidgetBlock.BAR_METER, WidgetBlock.STREAK_DOTS -> "progress"
        WidgetBlock.CHECKLIST -> "list"
        WidgetBlock.COUNTDOWN -> "calendar"
        WidgetBlock.LIVE_CLOCK -> "clock"
        WidgetBlock.ACTION_TILES -> "actions"
        WidgetBlock.MEDIA_CARD -> "media"
        WidgetBlock.HERO_STAT, WidgetBlock.SPARKLINE -> "metric"
        else -> "text"
    }

    private fun parseResponse(
        raw: String,
        metadata: LinkMetadata,
        imageUri: String,
        sizePreset: String,
        requestedLayout: String,
        requestedFinish: String,
        colorMode: String,
        instruction: String,
        openModeHint: String,
        targetPackageHint: String,
        targetAppNameHint: String,
        targetActivityHint: String,
        targetShortcutLabelHint: String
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

        val parsedBlocks = WidgetDesign.sanitizeBlocksJson(json.optJSONArray("blocks"))
        val cleanUrl = WidgetDesign.normalizeTargetUri(metadata.url)
        val allowedUrls = LinkedHashSet<String>().apply {
            if (cleanUrl.isNotBlank() && WidgetDesign.isSafeTargetUri(cleanUrl)) add(cleanUrl)
            Regex("""(?:https?://|[a-zA-Z][a-zA-Z0-9+.-]{1,24}:)[^\s<>"')]+""").findAll(instruction).forEach {
                val candidate = it.value.trimEnd('.', ',', ';', ')', ']')
                if (WidgetDesign.isSafeTargetUri(candidate)) add(candidate)
            }
        }
        val checklistBlock = parsedBlocks.firstOrNull { it.type == WidgetBlock.CHECKLIST }
        val gaugeBlock = parsedBlocks.firstOrNull { it.type == WidgetBlock.RING_GAUGE || it.type == WidgetBlock.BAR_METER }
        val tilesBlock = parsedBlocks.firstOrNull { it.type == WidgetBlock.ACTION_TILES }
        val sparkBlock = parsedBlocks.firstOrNull { it.type == WidgetBlock.SPARKLINE }

        val items = buildList {
            val arr = json.optJSONArray("items") ?: JSONArray()
            for (i in 0 until minOf(arr.length(), 6)) {
                arr.optString(i).trim().takeIf { it.isNotBlank() }?.let { add(it.take(70)) }
            }
        }.ifEmpty { checklistBlock?.items?.map { it.text }.orEmpty() }
        val checkedItems = items.indices.map { idx -> checklistBlock?.items?.getOrNull(idx)?.done ?: false }

        val actions = buildList {
            val arr = json.optJSONArray("actions") ?: JSONArray()
            for (i in 0 until minOf(arr.length(), 4)) {
                val obj = arr.optJSONObject(i) ?: continue
                val label = obj.optString("label").trim().take(22)
                val dest = WidgetDesign.normalizeTargetUri(obj.optString("url"))
                if (label.isNotBlank() && (allowedUrls.isEmpty() || dest in allowedUrls)) add(WidgetAction(label, dest))
            }
        }.ifEmpty { tilesBlock?.tiles?.filter { it.url.isNotBlank() }.orEmpty() }

        val kindRaw = json.optString("kind", "").lowercase()
        val kind = when {
            kindRaw in SUPPORTED_KINDS -> kindRaw
            parsedBlocks.isNotEmpty() -> inferKindFromBlocks(parsedBlocks)
            else -> "text"
        }

        val rawFinish = json.optString("surfaceFinish", "").lowercase()
        val rawStyle = json.optString("visualStyle", WidgetDesign.STYLE_BENTO).lowercase()
        val resolvedFinish = when {
            requestedFinish in WidgetDesign.SURFACE_FINISHES -> requestedFinish
            rawFinish in WidgetDesign.SURFACE_FINISHES -> rawFinish
            rawStyle in WidgetDesign.VISUAL_STYLES -> WidgetDesign.finishForVisualStyle(rawStyle)
            else -> WidgetDesign.FINISH_LAYERED
        }
        val resolvedStyle = if (rawStyle in WidgetDesign.VISUAL_STYLES) rawStyle else WidgetDesign.visualStyleForFinish(resolvedFinish)

        val rawLayout = json.optString("layoutMode", "").lowercase()
        val resolvedLayout = when {
            requestedLayout in WidgetDesign.LAYOUT_MODES -> requestedLayout
            rawLayout in WidgetDesign.LAYOUT_MODES -> rawLayout
            parsedBlocks.size >= 2 -> WidgetDesign.LAYOUT_SPLIT_HERO
            else -> WidgetDesign.LAYOUT_EDITORIAL
        }

        val rawOpenMode = WidgetDesign.sanitizeOpenMode(json.optString("openMode", WidgetDesign.OPEN_AUTO))
        val resolvedOpenMode = if (openModeHint != WidgetDesign.OPEN_AUTO) openModeHint else rawOpenMode
        val rawLive = json.optString("liveSource", WidgetDesign.LIVE_NONE).lowercase()
        val target = (gaugeBlock?.target ?: json.optInt("targetValue", 100)).coerceIn(1, 100000)
        val pctRaw = json.optInt("progressPercent", 0).coerceIn(0, 100)
        val current = when {
            gaugeBlock != null -> gaugeBlock.current.coerceIn(0, target)
            json.has("currentValue") -> json.optInt("currentValue", 0).coerceIn(0, 100000)
            else -> ((pctRaw / 100f) * target).toInt()
        }
        val pct = if (pctRaw > 0) pctRaw else ((current * 100f) / target).toInt().coerceIn(0, 100)
        val step = (gaugeBlock?.step ?: json.optInt("stepSize", if (target <= 20) 1 else 10)).coerceIn(1, 1000)

        return WidgetDesign(
            url = if (WidgetDesign.isSafeTargetUri(cleanUrl)) cleanUrl else "",
            openMode = resolvedOpenMode,
            targetPackage = targetPackageHint,
            targetAppName = targetAppNameHint,
            targetActivity = targetActivityHint,
            targetShortcutLabel = targetShortcutLabelHint,
            title = json.optString("title", metadata.title).ifBlank { metadata.title }.take(46),
            subtitle = json.optString("subtitle", metadata.description).take(96),
            buttonLabel = json.optString("buttonLabel", "Open").ifBlank { "Open" }.take(18),
            imageUri = imageUri,
            imageUrl = if (imageUri.isNotBlank()) "" else json.optString("imageUrl", metadata.imageUrl),
            backgroundColor = validHex(json.optString("backgroundColor"), "#1C2521"),
            textColor = validHex(json.optString("textColor"), "#EAF2EE"),
            accentColor = validHex(json.optString("accentColor"), "#A5D0BC"),
            colorMode = colorMode,
            visualStyle = resolvedStyle,
            layoutMode = resolvedLayout,
            surfaceFinish = resolvedFinish,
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
            liveCity = json.optString("liveCity", "London").ifBlank { "London" }.take(48),
            items = items,
            checkedItems = checkedItems,
            sparkline = sparkBlock?.points.orEmpty(),
            actions = actions,
            blocks = parsedBlocks,
            customProps = WidgetDesign.sanitizeCustomPropsJson(json.optJSONArray("customProps")),
            designNotes = json.optString("designNotes").take(160),
            createdByAi = true
        )
    }

    private fun validHex(value: String, fallback: String): String =
        if (Regex("^#[0-9A-Fa-f]{6}$").matches(value)) value.uppercase() else fallback
}
