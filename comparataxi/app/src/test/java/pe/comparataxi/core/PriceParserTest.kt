package pe.comparataxi.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class PriceParserTest {

    private fun t(text: String) = UiNode(text = text, className = "TextView")
    private fun group(vararg kids: UiNode) = UiNode(className = "ViewGroup", children = kids.toList())

    @Test
    fun formatosDePrecio() {
        assertEquals(12.5, PriceParser.findPrices("S/ 12.50").single().amount, 0.001)
        assertEquals(12.5, PriceParser.findPrices("S/12,50").single().amount, 0.001)
        assertEquals(15.0, PriceParser.findPrices("S/. 15").single().amount, 0.001)
        assertEquals(15.0, PriceParser.findPrices("PEN 15.00").single().amount, 0.001)
        assertEquals(9.9, PriceParser.findPrices("9,90 S/").single().amount, 0.001)
        assertEquals(12.0, PriceParser.findPrices("S/ 12.00 – 15.00").first().amount, 0.001)
        assertTrue(PriceParser.findPrices("4 min · 3,2 km").isEmpty())
    }

    @Test
    fun listaDeCategoriasTipoUber() {
        val screen = group(
            group(t("UberX"), t("4 min"), t("S/ 14.20")),
            group(t("Comfort"), t("6 min"), t("S/ 19.80")),
            group(t("Moto"), t("2 min"), t("S/ 7.10")),
            group(t("Promo"), t("S/ 5 de descuento en tu próximo viaje")),
        )
        val options = PriceParser.extract(screen)
        assertEquals(listOf(14.2, 19.8), options.map { it.amount })
        assertEquals("UberX · 4 min", options.first().label)

        val withMotos = PriceParser.extract(screen, includeNonCars = true)
        assertEquals(7.1, withMotos.first().amount, 0.001)
    }

    @Test
    fun simboloYNumeroSeparados() {
        val screen = group(
            group(t("Económico"), group(t("S/"), t("11.90"))),
        )
        val options = PriceParser.extract(screen)
        assertEquals(11.9, options.single().amount, 0.001)
        assertEquals("Económico", options.single().label)
    }

    @Test
    fun descripcionDeAccesibilidad() {
        val screen = group(
            UiNode(desc = "Cabify Lite, llega en 5 min, S/ 13.40", children = listOf(t("Lite"), t("S/ 13.40"))),
        )
        val options = PriceParser.extract(screen)
        assertEquals(13.4, options.single().amount, 0.001)
        assertTrue(options.single().label.startsWith("Cabify Lite"))
    }

    @Test
    fun ignoraOcultosSaldoYMontosFueraDeRango() {
        val screen = group(
            t("Saldo: S/ 20.00"),
            UiNode(text = "S/ 30.00", visible = false),
            t("S/ 1.00"),
            group(t("Precio recomendado"), t("S/ 16")),
        )
        val options = PriceParser.extract(screen)
        assertEquals(listOf(16.0), options.map { it.amount })
        assertEquals("Precio recomendado", options.single().label)
    }
}
