# Keep Glance widget receiver & configure activity
-keep class com.liveshine.linkwidget.GlanceWidgetReceiver { *; }
-keep class com.liveshine.linkwidget.WidgetConfigureActivity { *; }
-keep class com.liveshine.linkwidget.LinkGlanceWidget { *; }

# Keep org.json usage cleanly
-keepclassmembers class org.json.** { *; }
