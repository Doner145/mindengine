package com.mi2027.agenda

import android.webkit.JavascriptInterface
import org.json.JSONObject

/**
 * Lo único que la página puede pedirle al celular. Corre en el hilo de JavaScript del WebView, no en el principal.
 * Los métodos que escriben devuelven "" si todo salió bien o el mensaje de error.
 */
class Puente(
    private val repositorio: Repositorio,
    private val rutinaInicial: () -> String?,
    private val pedirExportar: () -> Unit,
    private val pedirImportar: () -> Unit,
    private val pedirDictado: () -> Unit = {},
    private val clima: () -> Unit = {},
    private val agendaInicial: () -> String? = { null },
) {
    private var pendiente: Copia? = null
    private var porMostrar: String? = null

    @JavascriptInterface
    fun leerTodo(): String = try {
        repositorio.sembrar(rutinaInicial())
        repositorio.sembrarAgenda(agendaInicial)
        Respaldo.agrupar(repositorio.todos()).toString()
    } catch (e: Exception) {
        JSONObject().put("error", e.message ?: e.toString()).toString()
    }

    @JavascriptInterface
    fun guardar(coleccion: String, id: String, json: String): String = intentar { repositorio.guardar(coleccion, id, json) }

    @JavascriptInterface
    fun borrar(coleccion: String, id: String): String = intentar { repositorio.borrar(coleccion, id) }

    @JavascriptInterface
    fun exportar() = pedirExportar()

    @JavascriptInterface
    fun importar() = pedirImportar()

    /** Abre el reconocimiento de voz del celular. El texto vuelve por window.dictado. */
    @JavascriptInterface
    fun dictar() = pedirDictado()

    /** Pide el pronóstico de Lima. Llega por window.llegaClima; sin internet no pasa nada y vale lo normal del mes. */
    @JavascriptInterface
    fun pedirClima() = clima()

    /** Entrega una sola vez el resultado de revisar el archivo elegido. "" si no hay nada nuevo. */
    @JavascriptInterface
    @Synchronized
    fun importacionPendiente(): String = porMostrar.orEmpty().also { porMostrar = null }

    @JavascriptInterface
    @Synchronized
    fun confirmarImportacion(): String {
        val copia = pendiente ?: return "Vuelve a elegir el archivo."
        return intentar { repositorio.importar(copia) }.also { if (it.isEmpty()) pendiente = null }
    }

    /** Revisa el texto del archivo elegido y lo deja a la espera de que el usuario confirme. */
    @Synchronized
    fun recibir(leer: () -> String) {
        pendiente = null
        porMostrar = try {
            val copia = Respaldo.interpretar(leer())
            pendiente = copia
            JSONObject().put("resumen", copia.resumen).put("aviso", copia.aviso)
        } catch (e: CopiaInvalida) {
            JSONObject().put("error", e.message)
        } catch (e: Exception) {
            JSONObject().put("error", "No se pudo leer el archivo: ${e.message}")
        }.toString()
    }

    private fun intentar(accion: () -> Unit): String = try {
        accion()
        ""
    } catch (e: Exception) {
        e.message ?: e.toString()
    }
}
