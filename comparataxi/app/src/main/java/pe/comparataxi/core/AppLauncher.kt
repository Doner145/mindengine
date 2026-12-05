package pe.comparataxi.core

import android.content.Context
import android.content.Intent
import android.net.Uri
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

/**
 * Enlaces para abrir cada app con origen y destino ya cargados.
 * Se prueban en orden; si ninguno funciona se abre la app normal y el destino
 * queda copiado en el portapapeles.
 */
object DeepLinks {

    private fun c(d: Double) = String.format(Locale.US, "%.6f", d)
    private fun enc(s: String) = Uri.encode(s)

    fun candidates(app: RideApp, from: Place, to: Place): List<Uri> = when (app) {
        // Formato documentado por Uber ("Ride Request Deeplinks").
        RideApp.UBER -> listOf(
            "uber://?action=setPickup" +
                "&pickup[latitude]=${c(from.lat)}&pickup[longitude]=${c(from.lon)}" +
                "&pickup[nickname]=${enc(from.name)}&pickup[formatted_address]=${enc(from.address)}" +
                "&dropoff[latitude]=${c(to.lat)}&dropoff[longitude]=${c(to.lon)}" +
                "&dropoff[nickname]=${enc(to.name)}&dropoff[formatted_address]=${enc(to.address)}",
        )

        // Yango usa el esquema heredado de Yandex Taxi.
        RideApp.YANGO -> {
            val q = "start-lat=${c(from.lat)}&start-lon=${c(from.lon)}" +
                "&end-lat=${c(to.lat)}&end-lon=${c(to.lon)}&ref=comparataxi"
            listOf("yandextaxi://route?$q", "yango://route?$q")
        }

        // Experimental: formato de "journey" de Cabify; si la app lo ignora,
        // hay que poner el destino a mano (queda copiado).
        RideApp.CABIFY -> {
            fun stop(p: Place) = JSONObject()
                .put("loc", JSONObject().put("latitude", p.lat).put("longitude", p.lon))
                .put("name", p.name)
                .put("addr", p.address)
            val json = JSONObject().put("stops", JSONArray().put(stop(from)).put(stop(to))).toString()
            listOf("cabify://cabify/journey?json=${enc(json)}")
        }

        // inDrive no tiene un enlace público conocido con ruta.
        RideApp.INDRIVE -> emptyList()
    }.map(Uri::parse)
}

data class LaunchResult(val launched: Boolean, val deepLink: Boolean)

object AppLauncher {

    fun isInstalled(ctx: Context, app: RideApp): Boolean =
        runCatching { ctx.packageManager.getPackageInfo(app.packageName, 0) }.isSuccess

    fun launch(ctx: Context, app: RideApp, from: Place, to: Place): LaunchResult {
        val pm = ctx.packageManager
        for (uri in DeepLinks.candidates(app, from, to)) {
            val intent = Intent(Intent.ACTION_VIEW, uri)
                .setPackage(app.packageName)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            if (pm.resolveActivity(intent, 0) != null &&
                runCatching { ctx.startActivity(intent) }.isSuccess
            ) {
                return LaunchResult(launched = true, deepLink = true)
            }
        }
        val launch = pm.getLaunchIntentForPackage(app.packageName)
            ?.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            ?: return LaunchResult(launched = false, deepLink = false)
        val ok = runCatching { ctx.startActivity(launch) }.isSuccess
        return LaunchResult(launched = ok, deepLink = false)
    }
}
