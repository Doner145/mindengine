package pe.comparataxi.core

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject

object Prefs {
    private fun p(ctx: Context): SharedPreferences =
        ctx.getSharedPreferences("ajustes", Context.MODE_PRIVATE)

    fun isAppEnabled(ctx: Context, app: RideApp) = p(ctx).getBoolean("app_${app.name}", true)
    fun setAppEnabled(ctx: Context, app: RideApp, on: Boolean) =
        p(ctx).edit().putBoolean("app_${app.name}", on).apply()

    fun enabledApps(ctx: Context): List<RideApp> = RideApp.entries.filter { isAppEnabled(ctx, it) }

    /** Pasar a la siguiente app en cuanto el precio se estabiliza. */
    fun autoAdvance(ctx: Context) = p(ctx).getBoolean("auto_advance", true)
    fun setAutoAdvance(ctx: Context, on: Boolean) = p(ctx).edit().putBoolean("auto_advance", on).apply()

    /** Incluir motos y envíos en la comparación. */
    fun includeNonCars(ctx: Context) = p(ctx).getBoolean("include_non_cars", false)
    fun setIncludeNonCars(ctx: Context, on: Boolean) =
        p(ctx).edit().putBoolean("include_non_cars", on).apply()

    /** Guardar lo que el lector ve en cada app, para ajustarlo. */
    fun diagnostics(ctx: Context) = p(ctx).getBoolean("diagnostics", false)
    fun setDiagnostics(ctx: Context, on: Boolean) = p(ctx).edit().putBoolean("diagnostics", on).apply()

    fun recentPlaces(ctx: Context): List<Place> = runCatching {
        val arr = JSONArray(p(ctx).getString("recent", "[]"))
        (0 until arr.length()).map {
            val o = arr.getJSONObject(it)
            Place(o.getString("n"), o.optString("a"), o.getDouble("lat"), o.getDouble("lon"))
        }
    }.getOrDefault(emptyList())

    fun addRecent(ctx: Context, place: Place) {
        val list = (listOf(place) + recentPlaces(ctx).filter { it.name != place.name }).take(8)
        val arr = JSONArray()
        list.forEach {
            arr.put(JSONObject().put("n", it.name).put("a", it.address).put("lat", it.lat).put("lon", it.lon))
        }
        p(ctx).edit().putString("recent", arr.toString()).apply()
    }
}
