package com.mi2027.agenda

import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject

/** Archivo ya revisado. `reemplaza` son las colecciones que se vacían antes de guardar. */
class Copia(val documentos: List<Documento>, val reemplaza: List<String>, val resumen: String, val aviso: String)

class CopiaInvalida(mensaje: String) : Exception(mensaje)

/** Lee y escribe el JSON de exportar e importar. */
object Respaldo {
    val COLECCIONES = listOf("items", "base", "days", "lista", "notas", "mapas", "yo", "cal", "senal", "charla", "cambios", "apren")
    private val DE_LA_VERSION_1 = COLECCIONES.take(3)
    private const val APP = "mi-2027"
    private const val VERSION = 2
    private val FECHA = Regex("""\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])""")
    private val MES_DIA = Regex("""(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])""")
    private val HORA = Regex("""([01]\d|2[0-3]):[0-5]\d""")

    /** Un objeto por colección, {"items":{id:doc},...}: la forma que espera puente.js. */
    fun agrupar(documentos: List<Documento>): JSONObject {
        val o = JSONObject()
        COLECCIONES.forEach { o.put(it, JSONObject()) }
        documentos.forEach { o.getJSONObject(it.coleccion).put(it.id, JSONObject(it.json)) }
        return o
    }

    fun exportar(documentos: List<Documento>, fecha: String): String =
        agrupar(documentos).put("app", APP).put("version", VERSION).put("exportado", fecha).toString(1)

    /** Acepta una copia exportada por la app o un archivo de rutina (`items` y `habits`). */
    fun interpretar(texto: String): Copia {
        val o = try {
            JSONObject(texto.removePrefix("\uFEFF"))
        } catch (e: JSONException) {
            throw CopiaInvalida("El archivo no es un JSON válido o está incompleto.")
        }
        return try {
            if (o.optString("app") == APP) copiaCompleta(o) else rutina(o)
        } catch (e: JSONException) {
            throw CopiaInvalida("El archivo no tiene la forma de una copia de Mi 2027.")
        }
    }

    private fun copiaCompleta(o: JSONObject): Copia {
        if (o.getInt("version") > VERSION) throw CopiaInvalida("Esta copia es de una versión más nueva de la app. Actualízala primero.")
        // Las copias de la versión 1 no traen las colecciones que se agregaron después.
        COLECCIONES.minus(DE_LA_VERSION_1.toSet()).forEach { if (!o.has(it)) o.put(it, JSONObject()) }
        val docs = COLECCIONES.flatMap { c -> o.getJSONObject(c).campos().map { (id, d) -> Documento(c, id, d.toString()) } }
        revisarItems(o.getJSONObject("items"))
        o.getJSONObject("base").optJSONObject("main")?.let(::revisarRutina)
        o.getJSONObject("days").campos().forEach { (k, d) -> revisarDia(k, d) }
        listOf("lista", "notas", "mapas").forEach { c ->
            o.getJSONObject(c).campos().forEach { (_, d) -> exigir(d.opt("t") is String && d.opt("n") is Number, c) }
        }
        o.getJSONObject("notas").campos().forEach { (_, d) -> exigir(d.opt("x") is String, "notas") }
        o.getJSONObject("mapas").campos().forEach { (_, d) -> revisarRama(d) }
        o.getJSONObject("yo").optJSONObject("main")?.let(::revisarYo)
        o.getJSONObject("cal").campos().forEach { (k, d) -> revisarSemana(k, d) }
        o.getJSONObject("senal").campos().forEach { (k, d) ->
            exigir(k.length > 11 && k.take(10).matches(FECHA) && listOf("on", "ap", "m").all { !d.has(it) || d.opt(it) is JSONObject }, "las señales")
        }
        val dias = docs.count { it.coleccion == "days" }
        val cambios = docs.count { it.coleccion == "items" }
        return Copia(
            docs, COLECCIONES,
            "Copia del ${o.optString("exportado", "día desconocido")}: tu rutina, $cambios eventos o cambios tuyos y $dias días con registros.",
            "Reemplaza todo lo que hay ahora en la app.",
        )
    }

    private fun rutina(o: JSONObject): Copia {
        val main = JSONObject().put("items", o.getJSONObject("items")).put("habits", o.getJSONObject("habits"))
        revisarRutina(main)
        return Copia(
            listOf(Documento("base", "main", main.toString())), listOf("base"),
            "Rutina con ${main.getJSONObject("items").length()} bloques y fechas, y ${main.getJSONObject("habits").length()} hábitos.",
            "Reemplaza tu rutina base. Tus eventos agregados y lo que marcaste cada día se mantienen.",
        )
    }

    // Un dato mal formado dejaría la agenda en blanco, así que se rechaza antes de guardar.

    private fun revisarRutina(main: JSONObject) {
        revisarItems(main.getJSONObject("items"))
        main.getJSONObject("habits").campos().forEach { (id, h) ->
            exigir(h.opt("t") is String && h.opt("days").esDiasSemana() && h.opt("n") is Number, "el hábito \"$id\"")
        }
    }

    private fun revisarItems(items: JSONObject) = items.campos().forEach { (id, i) ->
        if (i.optBoolean("del")) return@forEach
        val lugar = "\"${i.optString("t", id)}\""
        exigir(i.opt("t") is String, "\"$id\"")
        exigir(!i.has("date") || i.getString("date").matches(FECHA), lugar)
        exigir(!i.has("md") || i.getString("md").matches(MES_DIA), lugar)
        exigir(!i.has("wd") || i.opt("wd").esDiasSemana(), lugar)
        if (i.has("s") || i.has("e")) {
            val s = i.getString("s")
            val e = i.getString("e")
            exigir(s.matches(HORA) && e.matches(HORA) && s < e, lugar)
        }
    }

    private fun revisarDia(k: String, d: JSONObject) {
        exigir(k.matches(FECHA), "el día \"$k\"")
        listOf("done", "bk", "est", "real", "rep").forEach { exigir(!d.has(it) || d.opt(it) is JSONObject, "el día $k") }
        d.optJSONObject("real")?.campos()?.forEach { (_, r) -> exigir(r.opt("s") is Number && r.opt("e") is Number, "el día $k") }
        exigir(!d.has("top") || d.opt("top") is JSONArray, "el día $k")
        val mv = if (d.has("mv")) d.getJSONObject("mv") else return
        mv.keys().forEach { id ->
            val tramos = mv.getJSONArray(id)
            for (n in 0 until tramos.length()) tramos.getJSONObject(n).let {
                exigir(it.opt("s") is Number && it.opt("e") is Number, "el día $k")
            }
        }
    }

    private fun revisarRama(r: JSONObject) {
        exigir(r.opt("t") is String, "mapas")
        val hijas = if (r.has("h")) r.getJSONArray("h") else return
        for (n in 0 until hijas.length()) revisarRama(hijas.getJSONObject(n))
    }

    private fun revisarSemana(k: String, d: JSONObject) {
        val ev = d.getJSONArray("ev")
        exigir(k.matches(FECHA) && d.opt("v") is Number, "la semana $k")
        for (n in 0 until ev.length()) ev.getJSONObject(n).let {
            val horas = it.optBoolean("all") || it.opt("s") is Number && it.opt("e") is Number
            exigir(horas && it.opt("i") is String && it.opt("t") is String && it.optString("k").matches(FECHA), "la semana $k")
        }
    }

    private fun revisarYo(yo: JSONObject) {
        fun lista(campo: String, revisar: (JSONObject) -> Boolean) {
            val l = if (yo.has(campo)) yo.getJSONArray(campo) else return
            for (n in 0 until l.length()) exigir(l.getJSONObject(n).let { it.opt("id") is String && it.opt("t") is String && revisar(it) }, campo)
        }
        lista("metas") { true }
        lista("rachas") { it.optString("desde").matches(FECHA) }
        exigir(!yo.has("rueda") || yo.opt("rueda") is JSONObject, "la rueda")
    }

    private fun exigir(bien: Boolean, lugar: String) {
        if (!bien) throw CopiaInvalida("Hay un dato mal escrito en $lugar. No se cambió nada.")
    }

    private fun JSONObject.campos(): List<Pair<String, JSONObject>> = keys().asSequence().map { it to getJSONObject(it) }.toList()

    private fun Any?.esDiasSemana() = this is JSONArray && (0 until length()).all { opt(it) is Int && getInt(it) in 0..6 }
}
