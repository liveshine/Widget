package com.liveshine.linkwidget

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
                throw IllegalStateException("HTTP ${conn.responseCode}")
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
            metricValue = "${temp}°C",
            metricLabel = "$condition · ${humidity}% humidity",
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
            "$${String.format(Locale.US, "%,.0f", price)}"
        } else {
            "$${String.format(Locale.US, "%.2f", price)}"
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
            metricLabel = "$sign${String.format(Locale.US, "%.1f", change)}% (24h)",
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
            subtitle = "\"$quote\"",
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
