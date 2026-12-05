package pe.comparataxi.core

import android.annotation.SuppressLint
import android.content.Context
import android.location.Address
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import android.os.CancellationSignal
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import java.util.Locale
import kotlin.coroutines.resume

/** Búsqueda de direcciones (geocoder del sistema) limitada a Lima y Callao. */
object Geo {
    private const val SOUTH = -12.55
    private const val WEST = -77.25
    private const val NORTH = -11.55
    private const val EAST = -76.60
    private val LOCALE: Locale = Locale.forLanguageTag("es-PE")

    @Suppress("DEPRECATION")
    suspend fun search(ctx: Context, query: String): List<Place> = withContext(Dispatchers.IO) {
        if (!Geocoder.isPresent() || query.isBlank()) return@withContext emptyList()
        val q = if (query.contains("lima", ignoreCase = true) || query.contains("callao", true)) {
            query
        } else {
            "$query, Lima, Perú"
        }
        val g = Geocoder(ctx, LOCALE)
        val res = runCatching { g.getFromLocationName(q, 8, SOUTH, WEST, NORTH, EAST) }
            .getOrNull().orEmpty()
        res.map { toPlace(it, query) }.distinctBy { it.address }
    }

    @Suppress("DEPRECATION")
    private suspend fun reverse(ctx: Context, lat: Double, lon: Double): Place? = withContext(Dispatchers.IO) {
        if (!Geocoder.isPresent()) return@withContext null
        runCatching { Geocoder(ctx, LOCALE).getFromLocation(lat, lon, 1) }
            .getOrNull()?.firstOrNull()?.let { toPlace(it, "Mi ubicación") }
    }

    private fun toPlace(a: Address, fallback: String): Place {
        val line = a.getAddressLine(0) ?: fallback
        val feature = a.featureName
        val name = when {
            feature != null && !feature.first().isDigit() && !line.startsWith(feature) -> feature
            a.thoroughfare != null -> listOfNotNull(a.thoroughfare, a.subThoroughfare).joinToString(" ")
            else -> line.substringBefore(',')
        }
        return Place(name = name, address = line, lat = a.latitude, lon = a.longitude)
    }

    @SuppressLint("MissingPermission")
    suspend fun currentLocation(ctx: Context): Place? {
        val lm = ctx.getSystemService(LocationManager::class.java) ?: return null
        val providers = listOf(
            LocationManager.FUSED_PROVIDER,
            LocationManager.GPS_PROVIDER,
            LocationManager.NETWORK_PROVIDER,
        )
        val provider = providers.firstOrNull { runCatching { lm.isProviderEnabled(it) }.getOrDefault(false) }
        val fresh: Location? = if (provider == null) {
            null
        } else {
            withTimeoutOrNull(15_000) {
                suspendCancellableCoroutine { cont ->
                    val cs = CancellationSignal()
                    cont.invokeOnCancellation { cs.cancel() }
                    runCatching {
                        lm.getCurrentLocation(provider, cs, ctx.mainExecutor) { loc -> cont.resume(loc) }
                    }.onFailure { cont.resume(null) }
                }
            }
        }
        val loc = fresh ?: providers
            .mapNotNull { runCatching { lm.getLastKnownLocation(it) }.getOrNull() }
            .maxByOrNull { it.time }
            ?: return null
        val named = reverse(ctx, loc.latitude, loc.longitude)
        return Place(
            name = "Mi ubicación",
            address = named?.address ?: String.format(Locale.US, "%.5f, %.5f", loc.latitude, loc.longitude),
            lat = loc.latitude,
            lon = loc.longitude,
        )
    }
}
