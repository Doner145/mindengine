package pe.comparataxi.core

/** Un punto de la ruta (origen o destino). */
data class Place(
    val name: String,
    val address: String,
    val lat: Double,
    val lon: Double,
)

/** Las apps de taxi que comparamos. */
enum class RideApp(val displayName: String, val packageName: String, val color: Long) {
    UBER("Uber", "com.ubercab", 0xFF000000),
    CABIFY("Cabify", "com.cabify.rider", 0xFF7145D6),
    YANGO("Yango", "com.yandex.yango", 0xFFE53935),
    INDRIVE("inDrive", "sinet.startup.inDriver", 0xFF7CB342);

    companion object {
        fun fromPackage(pkg: String?): RideApp? = entries.firstOrNull { it.packageName == pkg }
    }
}

/** Una opción de viaje con precio leída de la pantalla (p. ej. "UberX · 4 min", S/ 12.50). */
data class PriceOption(
    val amount: Double,
    val label: String,
    val raw: String,
)

/**
 * Copia simplificada del árbol de vistas de otra app, tomada desde el servicio
 * de accesibilidad. Es Kotlin puro para poder probar el lector sin un teléfono.
 */
data class UiNode(
    val text: String? = null,
    val desc: String? = null,
    val viewId: String? = null,
    val className: String? = null,
    val visible: Boolean = true,
    val children: List<UiNode> = emptyList(),
)

fun formatSoles(amount: Double): String = String.format(java.util.Locale.US, "S/ %.2f", amount)
