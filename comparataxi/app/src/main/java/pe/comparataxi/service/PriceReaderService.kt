package pe.comparataxi.service

import android.accessibilityservice.AccessibilityService
import android.content.ClipData
import android.content.ClipboardManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import pe.comparataxi.core.AppLauncher
import pe.comparataxi.core.Comparison
import pe.comparataxi.core.Diagnostics
import pe.comparataxi.core.Place
import pe.comparataxi.core.PriceParser
import pe.comparataxi.core.Prefs
import pe.comparataxi.core.ResultStatus
import pe.comparataxi.core.RideApp
import pe.comparataxi.core.formatSoles
import pe.comparataxi.ui.MainActivity

/**
 * Abre cada app de taxi con la ruta, lee el precio de la pantalla y pasa a la
 * siguiente. Al terminar vuelve a ComparaTaxi con los resultados.
 */
class PriceReaderService : AccessibilityService() {

    companion object {
        /** Tiempo mínimo en cada app antes de aceptar un precio (deja cargar la pantalla). */
        private const val MIN_WAIT_MS = 3_000L
        /** El precio tiene que quedarse igual este tiempo para darlo por bueno. */
        private const val STABLE_MS = 2_000L
        /** Si en este tiempo no hay precio, se pasa a la siguiente app. */
        private const val MAX_WAIT_MS = 90_000L
        private const val TICK_MS = 700L

        @Volatile
        var instance: PriceReaderService? = null
            private set

        fun isEnabled(ctx: Context): Boolean {
            val enabled = Settings.Secure.getString(
                ctx.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
            ) ?: return false
            val me = ComponentName(ctx, PriceReaderService::class.java)
            return enabled.split(':').any { ComponentName.unflattenFromString(it) == me }
        }
    }

    private val handler = Handler(Looper.getMainLooper())
    private var overlay: OverlayPanel? = null

    private var startedAt = 0L
    private var stableSince = 0L
    private var lastKey: List<Double>? = null
    private var lastDiagAt = 0L

    private val tick = object : Runnable {
        override fun run() {
            onTick()
            if (Comparison.state.value.running) handler.postDelayed(this, TICK_MS)
        }
    }

    override fun onServiceConnected() {
        instance = this
    }

    override fun onUnbind(intent: Intent?): Boolean {
        stop(bringBack = false)
        instance = null
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        instance = null
        handler.removeCallbacksAndMessages(null)
        overlay?.remove()
        overlay = null
        super.onDestroy()
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // La lectura se hace con un temporizador (onTick); los eventos no hacen falta.
    }

    override fun onInterrupt() {}

    // ---------------------------------------------------------------- control

    fun startComparison(from: Place, to: Place, apps: List<RideApp>) {
        handler.removeCallbacksAndMessages(null)
        Diagnostics.clear()
        Comparison.start(from, to, apps)
        if (overlay == null) {
            overlay = OverlayPanel(this, onNext = { acceptCurrent() }, onStop = { stop(bringBack = true) })
        }
        overlay?.show()
        launchCurrent()
        handler.postDelayed(tick, TICK_MS)
    }

    fun stop(bringBack: Boolean) {
        val wasRunning = Comparison.state.value.running
        handler.removeCallbacksAndMessages(null)
        if (wasRunning) Comparison.cancel()
        overlay?.remove()
        if (wasRunning && bringBack) bringAppToFront()
    }

    private fun launchCurrent() {
        val s = Comparison.state.value
        val app = s.currentApp ?: return finish()
        val from = s.from ?: return finish()
        val to = s.to ?: return finish()

        if (!AppLauncher.isInstalled(this, app)) {
            Comparison.update(app) { it.copy(status = ResultStatus.NOT_INSTALLED) }
            return advance()
        }
        val r = AppLauncher.launch(this, app, from, to)
        if (!r.launched) {
            Comparison.update(app) { it.copy(status = ResultStatus.NOT_INSTALLED) }
            return advance()
        }
        if (!r.deepLink) copyToClipboard(to.name)
        Comparison.update(app) { it.copy(status = ResultStatus.READING, usedDeepLink = r.deepLink) }

        startedAt = SystemClock.elapsedRealtime()
        stableSince = 0L
        lastKey = null
        render()
    }

    /** Da por bueno lo que se leyó en la app actual y pasa a la siguiente. */
    private fun acceptCurrent() {
        val app = Comparison.state.value.currentApp ?: return
        Comparison.update(app) {
            it.copy(status = if (it.options.isNotEmpty()) ResultStatus.FOUND else ResultStatus.NOT_FOUND)
        }
        advance()
    }

    private fun advance() {
        if (Comparison.next()) launchCurrent() else finish()
    }

    private fun finish() {
        handler.removeCallbacksAndMessages(null)
        Comparison.finish()
        overlay?.remove()
        bringAppToFront()
    }

    private fun bringAppToFront() {
        val i = Intent(this, MainActivity::class.java).addFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP,
        )
        runCatching { startActivity(i) }
    }

    // ---------------------------------------------------------------- lectura

    private fun onTick() {
        val s = Comparison.state.value
        if (!s.running) return
        val app = s.currentApp ?: return
        val now = SystemClock.elapsedRealtime()

        val roots = windowRoots(app.packageName)
        if (roots.isNotEmpty()) {
            val snap = NodeSnapshot.from(roots)
            val options = PriceParser.extract(snap, Prefs.includeNonCars(this))
            if (Prefs.diagnostics(this) && (options.isNotEmpty() || now - lastDiagAt > 2_000)) {
                Diagnostics.record(app, snap, options)
                lastDiagAt = now
            }
            if (options.isNotEmpty()) Comparison.update(app) { it.copy(options = options) }

            val key = options.map { it.amount }.sorted()
            if (key.isNotEmpty()) {
                if (key != lastKey) {
                    lastKey = key
                    stableSince = now
                } else if (Prefs.autoAdvance(this) &&
                    now - stableSince >= STABLE_MS &&
                    now - startedAt >= MIN_WAIT_MS
                ) {
                    acceptCurrent()
                    return
                }
            }
        }

        if (now - startedAt > MAX_WAIT_MS) {
            acceptCurrent()
            return
        }
        render()
    }

    /** Ventanas visibles que pertenecen a la app que estamos leyendo. */
    private fun windowRoots(pkg: String): List<AccessibilityNodeInfo> {
        val fromWindows = runCatching { windows }.getOrNull().orEmpty()
            .mapNotNull { w -> runCatching { w.root }.getOrNull() }
            .filter { it.packageName?.toString() == pkg }
        if (fromWindows.isNotEmpty()) return fromWindows
        return listOfNotNull(rootInActiveWindow?.takeIf { it.packageName?.toString() == pkg })
    }

    private fun render() {
        val s = Comparison.state.value
        val app = s.currentApp ?: return
        val r = s.results[app] ?: return
        val title = "ComparaTaxi · ${s.index + 1}/${s.order.size} · ${app.displayName}"
        val best = r.bestOption
        val status = when {
            best != null && Prefs.autoAdvance(this) -> "Precio detectado, confirmando…"
            best != null -> "Precio detectado. Toca Siguiente para continuar."
            r.usedDeepLink -> "Buscando el precio… Si no aparece la ruta, ponla en la app."
            else -> "Escribe el destino en ${app.displayName} (ya está copiado: mantén presionado y pega)."
        }
        val detail = best?.let {
            formatSoles(it.amount) + (if (it.label.isNotBlank()) " · ${it.label}" else "")
        }
        overlay?.render(title, status, detail)
    }

    private fun copyToClipboard(text: String) {
        runCatching {
            getSystemService(ClipboardManager::class.java)
                ?.setPrimaryClip(ClipData.newPlainText("Destino", text))
        }
    }
}
