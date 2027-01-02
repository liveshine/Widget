package com.liveshine.linkwidget

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WidgetDesignTest {
    @Test
    fun ensureReadableFixesLowContrast() {
        val bg = 0xFF121614.toInt()
        val unreadable = 0xFF1C201E.toInt()
        val fixed = WidgetDesign.ensureReadable(bg, unreadable, 4.5)
        assertTrue(WidgetDesign.contrastRatio(bg, fixed) >= 4.5)
    }

    @Test
    fun bestOnColorChoosesDarkForBrightAccent() {
        val bright = 0xFFD6F0E1.toInt()
        val onColor = WidgetDesign.bestOnColor(bright)
        assertTrue(WidgetDesign.contrastRatio(bright, onColor) >= 4.5)
    }

    @Test
    fun progressClampsToRange() {
        val raw = """{"title":"Study","progressPercent":140,"kind":"progress","colorMode":"dynamic"}"""
        val parsed = WidgetDesign.fromJson(raw)
        assertEquals(100, parsed?.progressPercent)
        assertEquals("dynamic", parsed?.colorMode)
    }

    @Test
    fun compareVersionNamesHandlesCrossRepoBuildNumbers() {
        assertTrue(AppUpdateChecker.compareVersionNames("0.3.51", "0.4")!! < 0)
        assertTrue(AppUpdateChecker.compareVersionNames("0.4", "0.3.51")!! > 0)
        assertEquals(0, AppUpdateChecker.compareVersionNames("v0.4", "0.4"))
        assertTrue(AppUpdateChecker.compareVersionNames("1.0", "0.9")!! > 0)
        assertTrue(AppUpdateChecker.compareVersionNames("0.4.1", "0.4")!! > 0)
    }

    @Test
    fun toggleChecklistItemUpdatesProgressAndLabel() {
        val widget = WidgetDesign(
            title = "Focus",
            subtitle = "Tasks",
            kind = "list",
            items = listOf("One", "Two", "Three", "Four"),
            checkedItems = listOf(true, false, false, false)
        )
        val toggled = widget.toggleChecklistItem(1)
        assertEquals(2, toggled.completedCount())
        assertEquals(50, toggled.progressPercent)
        assertEquals("2 of 4 done", toggled.metricLabel)
        val untoggled = toggled.toggleChecklistItem(1)
        assertEquals(1, untoggled.completedCount())
        assertEquals(25, untoggled.progressPercent)
    }

    @Test
    fun adjustProgressRespectsBoundsAndStep() {
        val widget = WidgetDesign(
            title = "Hydration",
            subtitle = "Daily",
            kind = "progress",
            currentValue = 7,
            targetValue = 8,
            stepSize = 1,
            metricLabel = "7 of 8 glasses",
            progressPercent = 88
        )
        val up = widget.adjustProgress(1)
        assertEquals(8, up.currentValue)
        assertEquals(100, up.progressPercent)
        assertEquals("8/8", up.metricValue)
        val clamped = up.adjustProgress(1)
        assertEquals(8, clamped.currentValue)
        val down = clamped.adjustProgress(-1)
        assertEquals(7, down.currentValue)
        assertEquals("7/8", down.metricValue)
    }

    @Test
    fun blueprintBlocksAndDotMatrixRoundTripThroughJson() {
        val original = WidgetDesign(
            title = "Rajasthan History",
            subtitle = "Lectures",
            kind = "media",
            layoutMode = WidgetDesign.LAYOUT_SPLIT_HERO,
            surfaceFinish = WidgetDesign.FINISH_DOT_MATRIX,
            visualStyle = WidgetDesign.STYLE_BOLD,
            liveSource = WidgetDesign.LIVE_WEATHER,
            liveCity = "Jaipur",
            sparkline = listOf(14, 15, 18),
            blocks = listOf(
                WidgetBlock(id = "playlist", type = WidgetBlock.MEDIA_CARD, label = "Rajasthan History", subtitle = "Playlist", badge = "PLAYLIST"),
                WidgetBlock(id = "meter", type = WidgetBlock.BAR_METER, label = "Lectures", current = 3, target = 16, step = 1, unit = "lec", segments = 8),
                WidgetBlock(id = "deck", type = WidgetBlock.FLASHCARD, label = "Dates", entries = listOf("1576 · Haldighati", "1949 · Merger"), activeIndex = 0)
            )
        )
        val decoded = WidgetDesign.fromJson(original.toJson())!!
        assertEquals(WidgetDesign.LAYOUT_SPLIT_HERO, decoded.layoutMode)
        assertEquals(WidgetDesign.FINISH_DOT_MATRIX, decoded.surfaceFinish)
        assertEquals(3, decoded.blocks.size)
        assertEquals(8, decoded.blocks[1].segments)

        val adjusted = decoded.adjustBlockProgress("meter", 1)
        assertEquals(4, adjusted.blocks[1].current)

        val cycled = adjusted.cycleFlashcard("deck", -1)
        assertEquals(1, cycled.blocks[2].activeIndex)
    }

    @Test
    fun createdByAiRoundTripsThroughJson() {
        val aiWidget = WidgetDesign(
            title = "AI Focus",
            subtitle = "Created with Gemini",
            kind = "progress",
            createdByAi = true
        )
        val decodedAi = WidgetDesign.fromJson(aiWidget.toJson())
        assertEquals(true, decodedAi?.createdByAi)

        val starter = WidgetDesign.fromJson("""{"title":"Starter","kind":"text"}""")
        assertEquals(false, starter?.createdByAi)
    }

    @Test
    fun customPropsStripBoilerplateAndApplyBlockBindings() {
        val original = WidgetDesign(
            title = "Kyoto Flight",
            subtitle = "Trip countdown",
            kind = "calendar",
            blocks = listOf(
                WidgetBlock(id = "flight", type = WidgetBlock.COUNTDOWN, eventTitle = "Kyoto Flight", targetDate = "2026-10-12"),
                WidgetBlock(id = "pack", type = WidgetBlock.CHECKLIST, label = "Carry-on", items = listOf(ChecklistRow("Passport", false)))
            ),
            customProps = listOf(
                CustomProperty("showEyebrow", "Show eyebrow", CustomProperty.TYPE_TOGGLE, "true", field = "showEyebrow"),
                CustomProperty("density", "Spacing", CustomProperty.TYPE_CHOICE, "cozy", listOf("cozy", "compact"), field = "density"),
                CustomProperty("tripDate", "Departure date", CustomProperty.TYPE_DATE, "2026-10-12", blockId = "flight", propKey = "targetDate"),
                CustomProperty("packingList", "Packing items", CustomProperty.TYPE_MULTILINE, "Passport\nAdapter", blockId = "pack", propKey = "itemsText"),
                CustomProperty("accent", "Accent", CustomProperty.TYPE_COLOR, "#7AD9B3", field = "accentColor")
            ),
            createdByAi = true
        )
        val decoded = WidgetDesign.fromJson(original.toJson())!!
        val cleanProps = decoded.effectiveCustomProps()
        assertTrue(cleanProps.none { it.key == "showEyebrow" || it.key == "density" })
        assertTrue(cleanProps.any { it.blockId == "flight" && it.propKey == "targetDate" })

        val updated = decoded
            .applyCustomProp("tripDate", "2026-11-20")
            .applyCustomProp("packingList", "Passport\nCamera\nRail pass")
            .applyCustomProp("accent", "#92C5FD")
        assertEquals("2026-11-20", updated.blocks[0].targetDate)
        assertEquals(3, updated.blocks[1].items.size)
        assertEquals("Rail pass", updated.blocks[1].items[2].text)
        assertEquals("#92C5FD", updated.accentColor)
        assertEquals(WidgetDesign.COLOR_CUSTOM, updated.colorMode)
    }

    @Test
    fun browserPinningAndDeepLinksRoundTripAndValidateSafely() {
        val ytPlaylist = "https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu"
        assertTrue(WidgetDesign.isSafeTargetUri(ytPlaylist))
        assertTrue(WidgetDesign.isSafeTargetUri("spotify:collection:tracks"))
        assertTrue(WidgetDesign.isSafeTargetUri("obsidian://open?vault=Notes"))
        assertTrue(!WidgetDesign.isSafeTargetUri("javascript:alert(1)"))
        assertTrue(!WidgetDesign.isSafeTargetUri("file:///etc/passwd"))
        assertEquals("https://m.youtube.com/watch?v=1", WidgetDesign.normalizeTargetUri("m.youtube.com/watch?v=1"))

        val browserPinned = WidgetDesign(
            title = "Study Mix",
            subtitle = "Playlist in browser",
            kind = "media",
            visualStyle = WidgetDesign.STYLE_GLASS,
            url = ytPlaylist,
            openMode = WidgetDesign.OPEN_BROWSER
        )
        val decodedBrowser = WidgetDesign.fromJson(browserPinned.toJson())!!
        assertEquals(WidgetDesign.OPEN_BROWSER, decodedBrowser.openMode)
        assertEquals(ytPlaylist, decodedBrowser.url)
        assertEquals("Browser · youtube.com", decodedBrowser.describeTarget())

        val appWidget = WidgetDesign(
            title = "Liked Songs",
            subtitle = "Spotify library",
            kind = "actions",
            url = "spotify:collection:tracks",
            openMode = WidgetDesign.OPEN_APP,
            targetPackage = "com.spotify.music",
            targetAppName = "Spotify"
        )
        val decodedApp = WidgetDesign.fromJson(appWidget.toJson())!!
        assertEquals(WidgetDesign.OPEN_APP, decodedApp.openMode)
        assertEquals("com.spotify.music", decodedApp.targetPackage)
        assertEquals("Spotify", decodedApp.targetAppName)
        assertEquals("Spotify · spotify link", decodedApp.describeTarget())
    }

    @Test
    fun inAppScreenAndShortcutFieldsRoundTripSafely() {
        assertEquals(
            "com.android.settings.Settings\$WifiSettingsActivity",
            WidgetDesign.sanitizeActivityName("com.android.settings.Settings\$WifiSettingsActivity")
        )
        assertEquals("", WidgetDesign.sanitizeActivityName("bad activity!"))

        val screenWidget = WidgetDesign(
            title = "Wi-Fi",
            subtitle = "Settings screen",
            kind = "actions",
            url = "",
            openMode = WidgetDesign.OPEN_APP,
            targetPackage = "com.android.settings",
            targetAppName = "Settings",
            targetActivity = "com.android.settings.Settings\$WifiSettingsActivity",
            targetShortcutLabel = "Wi-Fi & Internet"
        )
        val decoded = WidgetDesign.fromJson(screenWidget.toJson())!!
        assertEquals("", decoded.url)
        assertEquals("com.android.settings", decoded.targetPackage)
        assertEquals(
            "com.android.settings.Settings\$WifiSettingsActivity",
            decoded.targetActivity
        )
        assertEquals("Wi-Fi & Internet", decoded.targetShortcutLabel)
        assertEquals("Settings · Wi-Fi & Internet", decoded.describeTarget())
    }
}
