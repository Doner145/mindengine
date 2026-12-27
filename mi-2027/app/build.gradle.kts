import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
}

// La firma propia no está en git. Si se pierde, las versiones nuevas no se instalan encima de la anterior.
val firma = Properties().apply {
    rootProject.file("keystore.properties").takeIf { it.exists() }?.inputStream()?.use { load(it) }
}

android {
    namespace = "com.mi2027.agenda"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.mi2027.agenda"
        minSdk = 29
        targetSdk = 36
        versionCode = 14
        versionName = "2.3"
    }

    signingConfigs {
        if (!firma.isEmpty) create("propia") {
            storeFile = rootProject.file(firma.getProperty("storeFile"))
            storePassword = firma.getProperty("storePassword")
            keyAlias = firma.getProperty("keyAlias")
            keyPassword = firma.getProperty("keyPassword")
        }
    }
    // Misma firma en debug y release: así una versión actualiza a la otra sin borrar los datos.
    buildTypes.configureEach {
        signingConfig = signingConfigs.findByName("propia") ?: signingConfigs.getByName("debug")
    }

    // La página y los datos iniciales se leen de sus carpetas. Sin datos/rutina.json la app arranca vacía.
    sourceSets["main"].assets.srcDirs("../web", "../datos")
    // La voz de Jarvis está en pausa: sus 33 MB no van en la app. Al retomarla, quitar "<dir>voz".
    androidResources.ignoreAssetsPattern = "!.svn:!.git:!.ds_store:!*.scc:.*:!CVS:!thumbs.db:!picasa.ini:!*~:<dir>voz"

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    testOptions.unitTests.isIncludeAndroidResources = true
}

kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }

ksp { arg("room.schemaLocation", "$projectDir/schemas") }

dependencies {
    implementation("androidx.activity:activity-ktx:1.12.4")
    implementation("androidx.core:core-ktx:1.17.0")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("androidx.room:room-runtime:2.8.4")
    ksp("androidx.room:room-compiler:2.8.4")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.16")
    testImplementation("androidx.test:core:1.7.0")
}
