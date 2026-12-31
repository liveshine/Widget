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
        templateHint: String = "auto",
        visualStyleHint: String = "auto",
        colorMode: String = WidgetDesign.COLOR_DYNAMIC,
        isDarkTheme: Boolean = true,
        effort: String = DEFAULT_EFFORT,
        openModeHint: String = WidgetDesign.OPEN_AUTO,
        targetPackageHint: String = "",
        targetAppNameHint: String = "",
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
        val requestedStyle = visualStyleHint.lowercase().takeIf {
            it == "auto" || it in WidgetDesign.VISUAL_STYLES
        } ?: "auto"
        val normalizedOpenMode = WidgetDesign.sanitizeOpenMode(openModeHint)
        val normalizedTargetPkg = WidgetDesign.sanitizePackageName(targetPackageHint)
        val cleanTargetAppName = targetAppNameHint.trim().take(48)

        val schema = JSONObject()
            .put("type", "OBJECT")
            .put("properties", JSONObject()
                .put("kind", JSONObject().put("type", "STRING"))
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
                "kind", "visualStyle", "openMode", "eyebrow", "title", "subtitle", "metricValue", "metricLabel",
                "progressPercent", "currentValue", "targetValue", "stepSize", "liveSource",
                "items", "actions", "buttonLabel",
                "backgroundColor", "textColor", "accentColor", "imageUrl", "customProps", "designNotes"
            )))

        val systemInstruction = """
            You are a senior Android Material 3 and Jetpack Glance widget designer.
            Craft modern, layered Bento, interactive home-screen widgets for Android 15 / Material You.
            Return ONLY one valid JSON object with keys: kind, visualStyle, openMode, eyebrow, title, subtitle, metricValue, metricLabel, progressPercent, currentValue, targetValue, stepSize, liveSource, items, actions, buttonLabel, backgroundColor, textColor, accentColor, imageUrl, customProps, designNotes.
            Rules:
            - Prefer interactive templates (progress, list, metric, clock, calendar, actions) or use actions/text/image/media when designing link or app shortcut cards.
            - visualStyle must be one of: bento, glass, bold, minimal.
            - openMode must be one of: auto, browser, app. Set "browser" when the user asks to open a web link (like YouTube playlists or articles) in their default web browser instead of a native app; set "app" when opening a native installed phone app or deep link; else "auto".
            - liveSource must be one of: none, weather, crypto, fx, quote (set weather/crypto/fx/quote only if user wants live auto-updating data).
            - For progress/habit widgets, provide realistic targetValue (e.g. 8 glasses, 100%, 30 mins), currentValue, stepSize (e.g. 1 or 10), and matching progressPercent so the home-screen -/+ buttons work immediately!
            - For list widgets, supply 3-4 concise checkable tasks in items so users can tick/untick them right on the home screen.
            - ALWAYS include 4 to 8 customProps entries so the user can customize this widget later in Library without calling AI again. Each item has: key (short camelCase), label (friendly label), type (text, number, toggle, choice, or color), value (string; "true"/"false" for toggle, #RRGGBB for color), options (2-5 strings for choice, else []), and field (one of: title, subtitle, eyebrow, url, openMode, targetPackage, buttonLabel, metricValue, metricLabel, backgroundColor, textColor, accentColor, visualStyle, cornerStyle, sizePreset, liveCity, currentValue, targetValue, stepSize, showEyebrow, showSubtitle, density, or ""). Include showEyebrow toggle, showSubtitle toggle, density choice ["cozy","compact"], accentColor color, plus widget-specific controls.
            - Modular editable design: keep eyebrow, title, subtitle, buttonLabel short and independent for zero-AI tweaking later.
            - Natural Sentence case or Title Case; avoid shouting ALL CAPS.
            - For clock widgets, omit time numbers because Android TextClock renders live time.
            - Action URLs must match Source URL, deep links, or URLs written inside the user prompt verbatim.
            - Guarantee WCAG AA contrast: textColor >= 4.5:1 and accentColor >= 3.0:1 vs backgroundColor.
            - designNotes: one short tip naming which fields or interactive controls the user can customize.
        """.trimIndent()

        val prompt = """
            Design an interactive Bento Material 3 Android home-screen widget.
            Template hint: $requestedKind
            Visual style hint: $requestedStyle
            Target size: $sizePreset
            Color mode: $colorMode (system theme: ${if (isDarkTheme) "dark" else "light"})
            Source URL or deep link: ${metadata.url.ifBlank { "(standalone)" }}
            Open mode hint: $normalizedOpenMode
            Target installed app: ${cleanTargetAppName.ifBlank { normalizedTargetPkg.ifBlank { "(auto)" } }}
            Page title: ${metadata.title}
            Page description: ${metadata.description}
            Preview image: ${metadata.imageUrl}
            Local image attached: ${if (imageUri.isBlank()) "no" else "yes"}
            User request: ${instruction.take(700)}
            Make it crisp, match the desired style & look, and remain easy to customize later.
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
                    requestedKind = requestedKind,
                    requestedStyle = requestedStyle,
                    colorMode = colorMode,
                    instruction = instruction,
                    openModeHint = normalizedOpenMode,
                    targetPackageHint = normalizedTargetPkg,
                    targetAppNameHint = cleanTargetAppName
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

    private fun parseResponse(
        raw: String,
        metadata: LinkMetadata,
        imageUri: String,
        sizePreset: String,
        requestedKind: String,
        requestedStyle: String,
        colorMode: String,
        instruction: String,
        openModeHint: String,
        targetPackageHint: String,
        targetAppNameHint: String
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

        val cleanUrl = WidgetDesign.normalizeTargetUri(metadata.url)
        val allowedUrls = LinkedHashSet<String>().apply {
            if (cleanUrl.isNotBlank() && WidgetDesign.isSafeTargetUri(cleanUrl)) add(cleanUrl)
            Regex("""(?:https?://|[a-zA-Z][a-zA-Z0-9+.-]{1,24}:)[^\s<>"')]+""").findAll(instruction).forEach {
                val candidate = it.value.trimEnd('.', ',', ';', ')', ']')
                if (WidgetDesign.isSafeTargetUri(candidate)) add(candidate)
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
            for (i in 0 until minOf(arr.length(), 4)) {
                val obj = arr.optJSONObject(i) ?: continue
                val label = obj.optString("label").trim().take(22)
                val dest = WidgetDesign.normalizeTargetUri(obj.optString("url"))
                if (label.isNotBlank() && dest in allowedUrls) add(WidgetAction(label, dest))
            }
        }

        val kindRaw = json.optString("kind", "text").lowercase()
        val kind = if (requestedKind == "auto") kindRaw.takeIf { it in SUPPORTED_KINDS } ?: "text" else requestedKind

        val rawStyle = json.optString("visualStyle", WidgetDesign.STYLE_BENTO).lowercase()
        val resolvedStyle = if (requestedStyle in WidgetDesign.VISUAL_STYLES) {
            requestedStyle
        } else {
            rawStyle.takeIf { it in WidgetDesign.VISUAL_STYLES } ?: WidgetDesign.STYLE_BENTO
        }
        val rawOpenMode = WidgetDesign.sanitizeOpenMode(json.optString("openMode", WidgetDesign.OPEN_AUTO))
        val resolvedOpenMode = if (openModeHint != WidgetDesign.OPEN_AUTO) openModeHint else rawOpenMode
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
            url = if (WidgetDesign.isSafeTargetUri(cleanUrl)) cleanUrl else "",
            openMode = resolvedOpenMode,
            targetPackage = targetPackageHint,
            targetAppName = targetAppNameHint,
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
