package com.liveshine.linkwidget

import kotlinx.coroutines.delay
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.SocketTimeoutException
import java.net.URL

object GeminiClient {
    const val DEFAULT_MODEL = "gemini-3.8-flash"
    private const val MAX_ATTEMPTS = 3
    private val RETRYABLE = setOf(429, 500, 502, 503, 504)
    private val SUPPORTED_KINDS = setOf(
        "text", "image", "metric", "progress", "list",
        "actions", "clock", "calendar", "media"
    )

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
        onStatus: (String) -> Unit = {}
    ): WidgetDesign {
        val modelId = model.trim().ifBlank { DEFAULT_MODEL }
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
            Craft calm, balanced, glanceable home-screen widgets for Android 15 / Material You.
            Rules:
            - Natural Sentence case or Title Case; avoid shouting ALL CAPS.
            - Crisp hierarchy: titles <= 46 chars, subtitles <= 96 chars, verbs on buttons ("Resume", "Listen", "Open").
            - Never invent live data, fake times, fake weather, metrics, or unverified URLs.
            - For clock widgets, leave time out of text fields because Android TextClock renders live time.
            - Action URLs must match the Source URL or URLs written inside the user prompt verbatim.
            - Tonal palette harmony: use refined Material 3 surfaces (avoid harsh #000000 + neon lime unless asked).
            - Guarantee WCAG AA contrast: textColor >= 4.5:1 and accentColor >= 3.0:1 vs backgroundColor.
        """.trimIndent()

        val prompt = """
            Template hint: $requestedKind
            Target size: $sizePreset
            Color mode: $colorMode (system theme: ${if (isDarkTheme) "dark" else "light"})
            Source URL: ${metadata.url.ifBlank { "(standalone)" }}
            Page title: ${metadata.title}
            Page description: ${metadata.description}
            Preview image: ${metadata.imageUrl}
            Local image attached: ${if (imageUri.isBlank()) "no" else "yes"}
            User request: ${instruction.take(700)}
        """.trimIndent()

        val request = JSONObject()
            .put("system_instruction", JSONObject().put("parts", JSONArray().put(JSONObject().put("text", systemInstruction))))
            .put("contents", JSONArray().put(
                JSONObject().put("role", "user")
                    .put("parts", JSONArray().put(JSONObject().put("text", prompt)))
            ))
            .put("generationConfig", JSONObject()
                .put("responseMimeType", "application/json")
                .put("responseSchema", schema))

        val endpoint = URL("https://generativelanguage.googleapis.com/v1beta/models/$modelId:generateContent")
        var lastError: Exception? = null

        for (attempt in 0 until MAX_ATTEMPTS) {
            val conn = endpoint.openConnection() as HttpURLConnection
            try {
                conn.requestMethod = "POST"
                conn.connectTimeout = 15_000
                conn.readTimeout = 45_000
                conn.doOutput = true
                conn.setRequestProperty("Content-Type", "application/json; charset=utf-8")
                conn.setRequestProperty("x-goog-api-key", apiKey)
                conn.outputStream.use { it.write(request.toString().toByteArray(Charsets.UTF_8)) }

                val code = conn.responseCode
                val body = (if (code in 200..299) conn.inputStream else conn.errorStream)
                    ?.bufferedReader()?.use { it.readText() }.orEmpty()

                if (code !in 200..299) {
                    if (code in RETRYABLE && attempt < MAX_ATTEMPTS - 1) {
                        onStatus("Gemini is busy (HTTP $code). Retrying…")
                        delay(1_200L shl attempt)
                        continue
                    }
                    throw IllegalStateException("Gemini HTTP $code: ${extractError(body)}")
                }
                return parseResponse(body, metadata, imageUri, sizePreset, requestedKind, colorMode, instruction)
            } catch (e: SocketTimeoutException) {
                lastError = e
                if (attempt == MAX_ATTEMPTS - 1) throw IllegalStateException("Gemini timed out.", e)
                onStatus("Request timed out. Retrying…")
                delay(1_000L)
            } catch (e: IOException) {
                lastError = e
                if (attempt == MAX_ATTEMPTS - 1) throw IllegalStateException("Network connection failed.", e)
                onStatus("Network issue. Retrying…")
                delay(1_200L shl attempt)
            } finally {
                conn.disconnect()
            }
        }
        throw IllegalStateException("Could not complete Gemini request.", lastError)
    }

    private fun extractError(raw: String): String = try {
        JSONObject(raw).optJSONObject("error")?.optString("message").orEmpty()
            .ifBlank { "No details provided." }
    } catch (_: Exception) {
        "No details provided."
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
        val json = JSONObject(text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1))

        val allowedUrls = LinkedHashSet<String>().apply {
            if (metadata.url.isNotBlank()) add(metadata.url)
            Regex("""https?://[^\s<>"')]+""").findAll(instruction).forEach {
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
