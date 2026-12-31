plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

val workflowBuildNumber = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 3
val workflowVersionName = System.getenv("WIDGET_VERSION_NAME") ?: "0.3.0"
val stableSigningPassword = System.getenv("WIDGETS_KEYSTORE_PASSWORD")

android {
    namespace = "com.liveshine.linkwidget"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.liveshine.linkwidget"
        minSdk = 26
        targetSdk = 35
        versionCode = workflowBuildNumber
        versionName = workflowVersionName
    }

    signingConfigs {
        if (!stableSigningPassword.isNullOrBlank()) {
            create("stableRelease") {
                storeFile = rootProject.file("app-signing.p12")
                storeType = "PKCS12"
                storePassword = stableSigningPassword
                keyAlias = "widgetstudio"
                keyPassword = stableSigningPassword
            }
        }
    }

    buildTypes {
        getByName("release") {
            if (!stableSigningPassword.isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("stableRelease")
            }
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2025.02.00")
    implementation(composeBom)

    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    implementation("androidx.glance:glance-appwidget:1.2.0")
    implementation("androidx.glance:glance-material3:1.2.0")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
