package pe.comparataxi.core

import java.util.Collections
import java.util.IdentityHashMap

/**
 * Busca precios en soles dentro de la pantalla de una app de taxi y les pone
 * una etiqueta con el texto cercano (categoría, tiempo de llegada...).
 */
object PriceParser {

    const val MIN_PRICE = 3.0
    const val MAX_PRICE = 800.0

    private const val NUM = """(\d{1,4}(?:[.,]\d{1,2})?)(?!\d)"""

    /** "S/ 12.50", "S/12,50", "S/. 15", "PEN 15.00" */
    private val PREFIX = Regex("""(?:S/\.?|PEN)\s*$NUM""", RegexOption.IGNORE_CASE)

    /** "12,50 S/", "15 PEN" (algunos formatos regionales) */
    private val SUFFIX = Regex("""(?<![\d.,])$NUM\s*(?:S/|PEN\b)""", RegexOption.IGNORE_CASE)

    /** Montos que no son el precio del viaje. */
    private val NOT_A_FARE = Regex(
        """descuento|dscto|dcto|ahorr|cup[oó]n|promo|saldo|propina|recarga|\bgana|bono|cr[eé]dito|regalo|%""",
        RegexOption.IGNORE_CASE,
    )

    /** Categorías que no son taxi para pasajeros. */
    private val NOT_A_CAR = Regex(
        """\bmoto|motorbike|delivery|env[ií]o|paquete|courier|\bflash\b|mensajer|carga\b|mudanza""",
        RegexOption.IGNORE_CASE,
    )

    private val ONLY_NUMBER = Regex("""^\s*\d{1,4}(?:[.,]\d{1,2})?\s*$""")
    private val HAS_LETTERS = Regex("""\p{L}{2,}""")

    data class Match(val amount: Double, val raw: String, val start: Int, val end: Int)

    /** Precios que aparecen en un texto. */
    fun findPrices(text: String): List<Match> {
        val out = PREFIX.findAll(text).mapNotNull { toMatch(it) }.toList()
        if (out.isNotEmpty()) return out
        return SUFFIX.findAll(text).mapNotNull { toMatch(it) }.toList()
    }

    private fun toMatch(m: MatchResult): Match? {
        val value = m.groupValues[1].replace(',', '.').toDoubleOrNull() ?: return null
        return Match(value, m.value.trim(), m.range.first, m.range.last + 1)
    }

    /** Todas las opciones con precio de la pantalla, de la más barata a la más cara. */
    fun extract(root: UiNode, includeNonCars: Boolean = false): List<PriceOption> {
        val priceNodes = ArrayList<PriceNode>()
        collect(root, emptyList(), priceNodes)
        val priceSet: MutableSet<UiNode> = Collections.newSetFromMap(IdentityHashMap())
        priceNodes.forEach { priceSet += it.node }

        val options = LinkedHashMap<Pair<Double, String>, PriceOption>()
        for (pn in priceNodes) {
            val matches = findPrices(pn.text).filter { m ->
                m.amount in MIN_PRICE..MAX_PRICE && !NOT_A_FARE.containsMatchIn(window(pn.text, m))
            }
            if (matches.isEmpty()) continue
            val label = buildLabel(pn, priceSet)
            if (!includeNonCars && NOT_A_CAR.containsMatchIn(label + " " + pn.text)) continue
            for (m in matches) {
                options.putIfAbsent(m.amount to label, PriceOption(m.amount, label, m.raw))
            }
        }
        return options.values.sortedBy { it.amount }
    }

    private class PriceNode(val node: UiNode, val text: String, val ancestors: List<UiNode>)

    private fun ownText(n: UiNode): String? =
        listOfNotNull(n.text, n.desc?.takeIf { it != n.text }).joinToString(" ").ifBlank { null }

    private fun collect(n: UiNode, ancestors: List<UiNode>, out: MutableList<PriceNode>) {
        if (!n.visible) return
        val own = ownText(n)
        if (own != null && findPrices(own).isNotEmpty()) {
            out += PriceNode(n, own, ancestors)
            return // los hijos suelen repetir el mismo texto
        }
        val visibleKids = n.children.filter { it.visible }
        val kidTexts = visibleKids.mapNotNull { ownText(it) }
        val anyKidHasPrice = kidTexts.any { findPrices(it).isNotEmpty() }
        if (!anyKidHasPrice && visibleKids.isNotEmpty() && visibleKids.all { it.children.isEmpty() }) {
            // Símbolo y número en vistas separadas: ["S/", "12.50"]
            val joined = kidTexts.joinToString(" ")
            if (kidTexts.any { ONLY_NUMBER.matches(it) } && findPrices(joined).isNotEmpty()) {
                out += PriceNode(n, joined, ancestors)
                return
            }
        }
        val next = listOf(n) + ancestors
        for (c in n.children) collect(c, next, out)
    }

    /** Texto alrededor del precio, para decidir si es un descuento u otra cosa. */
    private fun window(text: String, m: Match): String {
        val from = (m.start - 25).coerceAtLeast(0)
        val to = (m.end + 25).coerceAtMost(text.length)
        return text.substring(from, to).replace(m.raw, " ")
    }

    private fun buildLabel(pn: PriceNode, priceSet: Set<UiNode>): String {
        val parts = ArrayList<String>()
        // Texto del mismo nodo sin el precio ("UberX, 4 min, S/ 12.50" -> "UberX, 4 min")
        var leftover = pn.text
        findPrices(pn.text).forEach { leftover = leftover.replace(it.raw, " ") }
        leftover = leftover.replace(Regex("""[\s,·•|-]+"""), " ").trim()
        if (HAS_LETTERS.containsMatchIn(leftover)) parts += leftover.take(60)

        // Textos vecinos: subimos por los padres mientras el grupo tenga un solo precio.
        if (parts.isEmpty()) {
            for (anc in pn.ancestors.take(4)) {
                if (countPriceNodes(anc, priceSet) > 1) break
                val texts = ArrayList<String>()
                collectTexts(anc, pn.node, texts)
                if (texts.isNotEmpty()) {
                    parts += texts
                    break
                }
            }
        }
        return parts.distinct().take(3).joinToString(" · ").take(90)
    }

    private fun countPriceNodes(n: UiNode, priceSet: Set<UiNode>): Int {
        var c = if (n in priceSet) 1 else 0
        for (k in n.children) c += countPriceNodes(k, priceSet)
        return c
    }

    private fun collectTexts(n: UiNode, skip: UiNode, out: MutableList<String>) {
        if (out.size >= 8 || n === skip || !n.visible) return
        ownText(n)?.trim()?.let { t ->
            if (t.length in 2..60 && HAS_LETTERS.containsMatchIn(t) && findPrices(t).isEmpty()) out += t
        }
        for (c in n.children) collectTexts(c, skip, out)
    }
}
