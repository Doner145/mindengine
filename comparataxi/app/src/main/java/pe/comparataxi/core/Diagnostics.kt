package pe.comparataxi.core

import android.content.Context
import android.content.Intent
import androidx.core.content.FileProvider
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.ConcurrentHashMap

/**
 * Guarda lo que el lector "ve" en cada app (textos e ids de vistas) para poder
 * ajustar el lector cuando una app cambia su diseño. Se queda en el teléfono
 * hasta que el usuario decide compartirlo.
 */
object Diagnostics {
    private const val MAX_CHARS = 60_000
    private val lastSeen = ConcurrentHashMap<RideApp, String>()
    private val lastWithPrices = ConcurrentHashMap<RideApp, String>()

    fun clear() {
        lastSeen.clear()
        lastWithPrices.clear()
    }

    fun hasData() = lastSeen.isNotEmpty()

    fun record(app: RideApp, root: UiNode, options: List<PriceOption>) {
        val sb = StringBuilder()
        val time = SimpleDateFormat("HH:mm:ss", Locale.US).format(Date())
        sb.append("=== ").append(app.displayName).append(" (").append(app.packageName).append(") ")
            .append(time).append('\n')
        sb.append("Precios detectados: ")
        if (options.isEmpty()) sb.append("ninguno")
        options.forEach { sb.append("\n  ").append(formatSoles(it.amount)).append(" | ").append(it.label).append(" | ").append(it.raw) }
        sb.append("\n--- árbol de vistas ---\n")
        dump(root, 0, sb)
        val text = sb.toString().take(MAX_CHARS)
        lastSeen[app] = text
        if (options.isNotEmpty()) lastWithPrices[app] = text
    }

    private fun dump(n: UiNode, depth: Int, sb: StringBuilder) {
        if (sb.length > MAX_CHARS) return
        sb.append("  ".repeat(depth.coerceAtMost(30)))
        sb.append(n.className ?: "?")
        n.viewId?.let { sb.append(" #").append(it.substringAfter(":id/")) }
        n.text?.let { sb.append(" text=\"").append(it.replace('\n', ' ').take(120)).append('"') }
        n.desc?.let { sb.append(" desc=\"").append(it.replace('\n', ' ').take(120)).append('"') }
        if (!n.visible) sb.append(" [oculto]")
        sb.append('\n')
        n.children.forEach { dump(it, depth + 1, sb) }
    }

    fun share(ctx: Context) {
        val body = StringBuilder("ComparaTaxi – diagnóstico\n")
        RideApp.entries.forEach { app ->
            lastWithPrices[app]?.let { body.append("\n[Última pantalla con precios]\n").append(it) }
            lastSeen[app]?.takeIf { it != lastWithPrices[app] }
                ?.let { body.append("\n[Última pantalla vista]\n").append(it) }
        }
        val dir = File(ctx.cacheDir, "diag").apply { mkdirs() }
        val file = File(dir, "diagnostico.txt").apply { writeText(body.toString()) }
        val uri = FileProvider.getUriForFile(ctx, "${ctx.packageName}.files", file)
        val send = Intent(Intent.ACTION_SEND)
            .setType("text/plain")
            .putExtra(Intent.EXTRA_STREAM, uri)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        ctx.startActivity(Intent.createChooser(send, "Compartir diagnóstico"))
    }
}
