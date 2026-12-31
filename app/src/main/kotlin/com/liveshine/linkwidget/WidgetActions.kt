package com.liveshine.linkwidget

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
