package com.liveshine.linkwidget

/**
 * Complete catalog of 91 Nothing-style responsive & square replica widgets.
 * Mirrors web `src/utils/nothingPack.ts` so the Android APK Library ships with
 * every requested capsule, split clock, dot countdown, calculator, media bar,
 * contact card, app combo, weather glyph, and interactive control.
 */
data class NothingReplicaSpec(
    val id: String,
    val title: String,
    val subtitle: String,
    val sizePreset: String,
    val category: String,
    val shape: String,
    val kind: String,
    val url: String = "",
    val openMode: String = WidgetDesign.OPEN_AUTO,
    val targetPackage: String = "",
    val targetActivity: String = "",
    val items: List<String> = emptyList()
)

object NothingReplicaWidgets {
    const val ACCENT_RED = "#D71921"
    const val BG_DARK = "#1C1C1E"
    const val TEXT_WHITE = "#FFFFFF"

    val ALL: List<NothingReplicaSpec> = listOf(
        // Device & System Info
        NothingReplicaSpec("rep-free-storage", "Free Storage", "85 GB Free", "2x1", "system", "responsive", "metric", targetPackage = "com.android.settings", targetActivity = "com.android.settings.Settings\$StorageDashboardActivity"),
        NothingReplicaSpec("rep-data-usage", "Data Usage", "940.40 MB", "2x1", "system", "responsive", "metric", targetPackage = "com.android.settings", targetActivity = "com.android.settings.Settings\$DataUsageSummaryActivity"),
        NothingReplicaSpec("rep-speed-test", "Speed Test", "Speed Test", "2x1", "system", "responsive", "actions", url = "https://fast.com", openMode = WidgetDesign.OPEN_BROWSER),
        NothingReplicaSpec("rep-android-version", "Android Version", "Android 16", "2x1", "system", "responsive", "metric", targetPackage = "com.android.settings", targetActivity = "com.android.settings.Settings\$MyDeviceInfoActivity"),
        NothingReplicaSpec("rep-uptime", "Uptime", "Up Time", "2x1", "system", "responsive", "metric"),
        NothingReplicaSpec("rep-your-name", "Your Name", "Your Name", "2x1", "system", "responsive", "text"),
        NothingReplicaSpec("rep-device-ip", "Device IP", "Device IP", "2x1", "system", "responsive", "metric"),
        NothingReplicaSpec("rep-device-name", "Device Name", "Device Name", "2x1", "system", "responsive", "text"),
        NothingReplicaSpec("rep-device-all-info", "Device All Info", "System telemetry grid", "4x2", "system", "responsive", "metric"),
        NothingReplicaSpec("rep-all-info", "All Info", "7-pill daily summary", "4x2", "system", "responsive", "metric"),
        NothingReplicaSpec("rep-battery-oval", "Battery Oval", "75 %", "2x2", "system", "responsive", "metric"),
        NothingReplicaSpec("rep-battery-ring", "Battery Ring", "75%", "2x2", "system", "square", "progress"),
        NothingReplicaSpec("rep-earbuds-oval", "Earbuds Oval", "75%", "2x2", "system", "responsive", "metric"),
        NothingReplicaSpec("rep-earbuds-oval-name", "Earbuds Oval Name", "Earbuds Name · 75%", "2x2", "system", "responsive", "metric"),
        NothingReplicaSpec("rep-earbuds-dark", "Earbuds Dark", "No Buds Found", "2x2", "system", "square", "actions"),
        NothingReplicaSpec("rep-screen-time-oval", "Screen Time Oval", "1h30m", "2x2", "system", "responsive", "metric"),

        // Apps, Combos & Search
        NothingReplicaSpec("rep-app-youtube", "YouTube", "YouTube", "2x1", "apps", "responsive", "actions", url = "https://m.youtube.com", targetPackage = "com.google.android.youtube"),
        NothingReplicaSpec("rep-app-chrome", "Chrome", "Chrome", "2x1", "apps", "responsive", "actions", url = "https://www.google.com", openMode = WidgetDesign.OPEN_BROWSER, targetPackage = "com.android.chrome"),
        NothingReplicaSpec("rep-app-google", "Google", "Google", "2x1", "apps", "responsive", "actions", url = "https://www.google.com", targetPackage = "com.google.android.googlequicksearchbox"),
        NothingReplicaSpec("rep-app-playstore", "PlayStore", "Playstore", "2x1", "apps", "responsive", "actions", targetPackage = "com.android.vending"),
        NothingReplicaSpec("rep-app-gmail", "Gmail", "Gmail", "2x1", "apps", "responsive", "actions", targetPackage = "com.google.android.gm"),
        NothingReplicaSpec("rep-app-photos", "Google Photos", "Photos", "2x1", "apps", "responsive", "actions", targetPackage = "com.google.android.apps.photos"),
        NothingReplicaSpec("rep-app-gemini", "Gemini", "Gemini", "2x1", "apps", "responsive", "actions", url = "https://gemini.google.com", targetPackage = "com.google.android.apps.bard"),
        NothingReplicaSpec("rep-app-sheets", "Google Sheet", "Sheets", "2x1", "apps", "responsive", "actions", targetPackage = "com.google.android.apps.docs.editors.sheets"),
        NothingReplicaSpec("rep-app-docs", "Google Docs", "Docs", "2x1", "apps", "responsive", "actions", targetPackage = "com.google.android.apps.docs.editors.docs"),
        NothingReplicaSpec("rep-app-maps", "Google Maps", "Maps", "2x1", "apps", "responsive", "actions", targetPackage = "com.google.android.apps.maps"),
        NothingReplicaSpec("rep-app-gpay", "Google Pay", "Gpay", "2x1", "apps", "responsive", "actions", targetPackage = "com.google.android.apps.nbu.paisa.user"),
        NothingReplicaSpec("rep-app-claude", "Claude", "Claude", "1x1", "apps", "square", "actions", url = "https://claude.ai", targetPackage = "com.anthropic.claude"),
        NothingReplicaSpec("rep-whatsapp-chat", "Whatsapp Chat", "Whatsapp", "2x1", "apps", "responsive", "actions", targetPackage = "com.whatsapp"),
        NothingReplicaSpec("rep-telegram-chat", "Telegram Chat", "Telegram", "2x1", "apps", "responsive", "actions", targetPackage = "org.telegram.messenger"),
        NothingReplicaSpec("rep-folder-horizontal", "Folder Horizontal", "6 social & media apps", "4x2", "apps", "responsive", "actions"),
        NothingReplicaSpec("rep-ai-app-combo", "AI App Combo", "6 AI assistant apps", "4x2", "apps", "responsive", "actions"),
        NothingReplicaSpec("rep-google-app-combo", "Google App Combo", "6 Google apps", "4x2", "apps", "responsive", "actions"),
        NothingReplicaSpec("rep-calendar-search", "Calendar Search", "Search & date pill", "4x2", "apps", "responsive", "actions"),
        NothingReplicaSpec("rep-ai-combo-2", "AI Combo 2", "4 AI shortcuts", "2x2", "apps", "square", "actions"),
        NothingReplicaSpec("rep-ai-combo-3", "AI Combo 3", "Paired AI capsules", "2x2", "apps", "square", "actions"),
        NothingReplicaSpec("rep-search-bar", "Search Bar", "YouTube + AI search", "4x2", "apps", "responsive", "actions"),
        NothingReplicaSpec("rep-google-search-bar", "Google Search Bar", "YouTube + Gemini + G", "2x2", "apps", "square", "actions"),
        NothingReplicaSpec("rep-google-pill-search", "Google Pill Search", "Lens + Gemini + Google", "2x2", "apps", "square", "actions"),

        // Clocks, Alarms, Dates & Countdowns
        NothingReplicaSpec("rep-alarm", "Alarm", "02:30", "2x2", "clocks", "square", "clock"),
        NothingReplicaSpec("rep-alarm-round", "Alarm Round", "07:00 AM", "2x2", "clocks", "square", "clock"),
        NothingReplicaSpec("rep-alarm-bar", "Alarm Bar", "07:00 AM", "4x2", "clocks", "responsive", "clock"),
        NothingReplicaSpec("rep-alarm-oval", "Alarm Oval", "07:00 AM", "2x1", "clocks", "responsive", "clock"),
        NothingReplicaSpec("rep-world-clock-split", "World Clock Split", "New Delhi / London", "4x2", "clocks", "responsive", "clock"),
        NothingReplicaSpec("rep-world-clock-pill", "World Clock Pill", "New Delhi / London", "4x2", "clocks", "responsive", "clock"),
        NothingReplicaSpec("rep-world-clock-vertical", "World Clock Vertical", "New Delhi / London", "2x2", "clocks", "square", "clock"),
        NothingReplicaSpec("rep-world-clock-dual", "World Clock Dual", "LONDON · 10:30", "2x2", "clocks", "square", "clock"),
        NothingReplicaSpec("rep-date-long", "Date Long", "Date & time pill", "4x2", "clocks", "responsive", "clock"),
        NothingReplicaSpec("rep-date-greeting", "Date Greeting", "Have a good day", "2x2", "clocks", "square", "clock"),
        NothingReplicaSpec("rep-date-time-pill", "Date Time Pill", "Vertical red capsule", "2x2", "clocks", "square", "clock"),
        NothingReplicaSpec("rep-date-time-block", "Date Time Block", "Circles + red date pill", "2x2", "clocks", "square", "clock"),
        NothingReplicaSpec("rep-calendar-month-2", "Calendar Month 2", "Split month view", "4x2", "clocks", "responsive", "calendar"),
        NothingReplicaSpec("rep-day-countdown", "Day Countdown", "Hours remaining today", "2x2", "clocks", "square", "calendar"),
        NothingReplicaSpec("rep-month-countdown", "Month Countdown", "Days remaining in month", "2x2", "clocks", "square", "calendar"),
        NothingReplicaSpec("rep-year-countdown", "Year Countdown", "365-dot year matrix", "4x2", "clocks", "responsive", "calendar"),

        // Weather & Sky
        NothingReplicaSpec("rep-weather-oval", "Weather Oval", "24° NEW YORK", "2x1", "weather", "responsive", "metric"),
        NothingReplicaSpec("rep-weather-3day", "Weather 3-Day", "New York · 28°", "2x2", "weather", "square", "metric"),
        NothingReplicaSpec("rep-weather-details", "Weather Details", "18° · H:24° L:16°", "2x2", "weather", "square", "metric"),
        NothingReplicaSpec("rep-uv-index", "UV Index", "02 LOW LEVEL", "2x2", "weather", "square", "metric"),
        NothingReplicaSpec("rep-air-quality", "Air Quality", "75 MODERATE", "2x2", "weather", "square", "metric"),
        NothingReplicaSpec("rep-moonset", "Moonset", "3:40 MOONSET", "2x1", "weather", "responsive", "metric"),
        NothingReplicaSpec("rep-moonrise", "Moonrise", "4:30 MOONRISE", "2x1", "weather", "responsive", "metric"),

        // Contacts
        NothingReplicaSpec("rep-contact-card", "Contact Card", "Contact Name", "2x2", "contacts", "square", "actions"),
        NothingReplicaSpec("rep-contact-photo", "Contact Photo", "Quick call & message", "2x2", "contacts", "square", "actions"),
        NothingReplicaSpec("rep-contact-grid", "Contact Grid", "4 favorite contacts", "2x2", "contacts", "square", "actions"),
        NothingReplicaSpec("rep-contact-photo-round", "Contact Photo Round", "Speed dial avatar", "1x1", "contacts", "square", "actions"),
        NothingReplicaSpec("rep-message-photo", "Message Photo", "Quick chat avatar", "1x1", "contacts", "square", "actions"),
        NothingReplicaSpec("rep-contact-pill", "Contact", "Contact", "2x1", "contacts", "responsive", "actions", targetPackage = "com.google.android.contacts"),
        NothingReplicaSpec("rep-message-pill", "Message", "Message", "2x1", "contacts", "responsive", "actions", targetPackage = "com.google.android.apps.messaging"),

        // Controls, Media & Interactive
        NothingReplicaSpec("rep-music-bar", "Music Bar", "Volume & playback bar", "4x2", "controls", "responsive", "media"),
        NothingReplicaSpec("rep-music-player", "Music Player", "Compact media cluster", "2x2", "controls", "square", "media"),
        NothingReplicaSpec("rep-dark-mode-1x1", "Dark Mode", "Theme toggle", "1x1", "controls", "square", "actions"),
        NothingReplicaSpec("rep-dark-mode-2x1", "Dark Mode", "Light Mode", "2x1", "controls", "responsive", "actions"),
        NothingReplicaSpec("rep-dark-mode-2x2", "Dark Mode", "Light Mode", "2x2", "controls", "square", "actions"),
        NothingReplicaSpec("rep-sound-ring", "Sound Ring", "Ring", "2x2", "controls", "responsive", "actions"),
        NothingReplicaSpec("rep-sound-mode", "Sound Mode", "Vibrate", "2x1", "controls", "responsive", "actions"),
        NothingReplicaSpec("rep-sound-mode-round", "Sound Mode Round", "Vertical slider", "2x1", "controls", "responsive", "actions"),
        NothingReplicaSpec("rep-sound-mode-square", "Sound Mode Square", "Mute / Vibrate / Ring", "2x2", "controls", "square", "actions"),
        NothingReplicaSpec("rep-tap-counter-vertical", "Tap Counter Vertical", "85", "2x2", "controls", "square", "progress"),
        NothingReplicaSpec("rep-tap-counter-oval", "Tap Counter Oval", "85", "2x1", "controls", "responsive", "progress"),
        NothingReplicaSpec("rep-tap-counter-dots", "Tap Counter Dots", "100-dot grid", "2x2", "controls", "square", "progress"),
        NothingReplicaSpec("rep-calculator", "Calculator", "Working keypad", "3x2", "controls", "responsive", "actions"),
        NothingReplicaSpec("rep-dice", "Dice", "Tap to roll", "2x2", "controls", "square", "progress"),
        NothingReplicaSpec("rep-fidget-spinner", "Fidget Spinner", "Tap to spin", "2x2", "controls", "square", "actions"),
        NothingReplicaSpec("rep-spin-bottle", "Spin Bottle", "Tap to spin", "2x2", "controls", "square", "actions"),

        // Lifestyle
        NothingReplicaSpec("rep-bookmark", "Bookmark", "3 saved links", "2x2", "lifestyle", "square", "list", items = listOf("My Internet", "Appslab.com", "UI Designs")),
        NothingReplicaSpec("rep-age-tracker", "Age Tracker", "5844 DAYS", "2x2", "lifestyle", "square", "metric"),
        NothingReplicaSpec("rep-event-card", "Event Card", "Aman's Birthday", "2x2", "lifestyle", "square", "calendar"),
        NothingReplicaSpec("rep-quotes-tap", "Quotes Tap", "Tap to cycle quote", "2x2", "lifestyle", "square", "text"),
        NothingReplicaSpec("rep-pedometer-steps", "Pedometer Steps 2", "3,200 steps", "2x2", "lifestyle", "square", "progress"),
        NothingReplicaSpec("rep-pedometer-ring", "Pedometer Ring", "3,200 steps", "2x2", "lifestyle", "square", "progress")
    )

    fun toDesigns(): List<WidgetDesign> = ALL.map { spec ->
        WidgetDesign(
            id = spec.id,
            url = spec.url,
            openMode = spec.openMode,
            targetPackage = spec.targetPackage,
            targetActivity = spec.targetActivity,
            targetShortcutLabel = if (spec.targetActivity.isNotBlank()) spec.title else "",
            title = spec.title,
            subtitle = spec.subtitle,
            buttonLabel = "Open",
            backgroundColor = BG_DARK,
            textColor = TEXT_WHITE,
            accentColor = ACCENT_RED,
            colorMode = WidgetDesign.COLOR_AI,
            cornerStyle = "rounded",
            visualStyle = WidgetDesign.STYLE_BOLD,
            layoutMode = WidgetDesign.LAYOUT_BENTO_MOSAIC,
            surfaceFinish = WidgetDesign.FINISH_DOT_MATRIX,
            sizePreset = spec.sizePreset,
            kind = spec.kind,
            eyebrow = spec.category.uppercase(),
            metricLabel = spec.subtitle,
            items = spec.items
        )
    }
}
