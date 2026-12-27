package com.mi2027.agenda

import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class DatosTest {
    private val rutina = """{"items":{"b1":{"t":"Correr","a":"salud","s":"05:00","e":"06:00","wd":[1,3]},
        "c1":{"t":"Cumpleaños de Ñata","a":"familia","md":"02-29"}},"habits":{"h1":{"t":"Leer","days":[0,1],"n":1}}}"""
    private val base = Room.inMemoryDatabaseBuilder(ApplicationProvider.getApplicationContext(), BaseDatos::class.java)
        .allowMainThreadQueries().build()
    private val repo = Repositorio(base)
    private val puente = Puente(repo, { rutina }, {}, {})

    @After fun cerrar() = base.close()

    private fun leer() = JSONObject(puente.leerTodo())

    @Test fun `la primera vez carga la rutina y despues respeta los cambios`() {
        assertEquals("Correr", leer().getJSONObject("base").getJSONObject("main").getJSONObject("items").getJSONObject("b1").getString("t"))
        assertEquals("", puente.guardar("base", "main", """{"items":{},"habits":{}}"""))
        assertEquals(0, leer().getJSONObject("base").getJSONObject("main").getJSONObject("items").length())
    }

    @Test fun `sin rutina incluida arranca vacia`() {
        val vacio = JSONObject(Puente(repo, { null }, {}, {}).leerTodo())
        assertEquals(0, vacio.getJSONObject("base").length())
    }

    @Test fun `la agenda incluida se carga una sola vez y no pisa los cambios`() {
        val agenda = """{"cal":{"2027-01-04":{"n":3,"v":1,"ev":[{"i":"a","t":"Cena","k":"2027-01-04","s":1110,"e":1170}]}}}"""
        val con = Puente(repo, { rutina }, {}, {}, agendaInicial = { agenda })
        assertEquals("Cena", JSONObject(con.leerTodo()).getJSONObject("cal").getJSONObject("2027-01-04").getJSONArray("ev").getJSONObject(0).getString("t"))
        con.guardar("cal", "2027-01-04", """{"n":3,"v":2,"ev":[]}""")
        assertEquals(0, JSONObject(con.leerTodo()).getJSONObject("cal").getJSONObject("2027-01-04").getJSONArray("ev").length())
    }

    @Test fun `sin internet el clima no falla`() = assertEquals(null, Clima.leer("http://127.0.0.1:9/"))

    @Test fun `guarda, reemplaza y borra`() {
        puente.guardar("days", "2027-01-04", """{"done":{"h1":true}}""")
        puente.guardar("days", "2027-01-04", """{"done":{"h1":false}}""")
        assertEquals(1, leer().getJSONObject("days").length())
        puente.borrar("days", "2027-01-04")
        assertEquals(0, leer().getJSONObject("days").length())
    }

    @Test fun `un error al guardar se informa`() {
        assertTrue(puente.guardar("otra", "x", "{}").isNotEmpty())
        assertTrue(puente.guardar("days", "2027-01-04", "{roto").isNotEmpty())
    }

    @Test fun `exportar e importar devuelve lo mismo`() {
        leer()
        puente.guardar("items", "n1", """{"t":"Dentista \"ñ\" </script>","a":"familia","date":"2027-01-05","s":"16:00","e":"17:00"}""")
        puente.guardar("days", "2027-01-05", """{"mv":{"b1":[{"s":300,"e":330}]},"top":[{"t":"Uno","d":true}]}""")
        puente.guardar("lista", "l1", """{"t":"Comprar flores","n":1,"d":false}""")
        puente.guardar("notas", "a", """{"t":"","x":"línea 1\nlínea 2","n":2}""")
        puente.guardar("mapas", "m", """{"t":"Salud","n":3,"h":[{"t":"Pierna","h":[{"t":"Lunes","h":[]}]}]}""")
        puente.guardar("yo", "main", """{"palabra":"Constancia","rueda":{"Cuerpo":7},"rachas":[{"id":"r","t":"Azúcar","desde":"2027-01-01","mejor":0}]}""")
        puente.guardar("days", "2027-01-07", """{"est":{"b1300":1},"real":{"b1300":{"s":330,"e":390}}}""")
        puente.guardar("cal", "2027-01-04", """{"v":1,"ev":[{"i":"x","t":"Feriado","k":"2027-01-04","all":true},{"i":"y","t":"Cita","k":"2027-01-05","s":600,"e":660}]}""")
        puente.guardar("senal", "2027-01-05_pc_a1", """{"on":{"40":15},"ap":{"40":{"code":12}}}""")
        val antes = repo.todos()
        val copia = Respaldo.exportar(antes, "2027-01-05")
        puente.guardar("days", "2027-01-06", """{"done":{}}""")
        puente.borrar("items", "n1")

        puente.recibir { copia }
        assertTrue(JSONObject(puente.importacionPendiente()).getString("resumen").contains("2027-01-05"))
        assertEquals("se muestra una sola vez", "", puente.importacionPendiente())
        assertEquals("", puente.confirmarImportacion())
        assertEquals(antes, repo.todos())
    }

    @Test fun `acepta copias de la version 1`() {
        val vieja = """{"app":"mi-2027","version":1,"exportado":"2026-12-26","items":{},"base":{"main":$rutina},"days":{}}"""
        assertEquals(1, Respaldo.interpretar(vieja).documentos.size)
    }

    @Test fun `importar una rutina conserva los dias marcados`() {
        puente.guardar("days", "2027-01-05", """{"done":{"h1":true}}""")
        puente.recibir { "\uFEFF$rutina" }
        assertEquals("", puente.confirmarImportacion())
        assertEquals(listOf("base", "days"), repo.todos().map { it.coleccion })
    }

    @Test fun `un archivo malo se rechaza sin tocar nada`() {
        leer()
        val antes = repo.todos()
        val malos = listOf(
            "", "hola", "[]", "{}", """{"items":{}}""",
            rutina.replace("05:00", "5:00"), rutina.replace("06:00", "04:00"), rutina.replace("02-29", "13-01"),
            rutina.replace("[1,3]", "[7]"), rutina.replace("[0,1]", "null"),
            """{"app":"mi-2027","version":3,"items":{},"base":{},"days":{}}""",
            """{"app":"mi-2027","version":1,"items":{},"base":{},"days":{"ayer":{}}}""",
            """{"app":"mi-2027","version":2,"items":{},"base":{},"days":{},"notas":{"n":{"t":"Sin texto","n":1}}}""",
            """{"app":"mi-2027","version":2,"items":{},"base":{},"days":{},"mapas":{"m":{"t":"A","n":1,"h":[{"h":[]}]}}}""",
            """{"app":"mi-2027","version":2,"items":{},"base":{},"days":{},"yo":{"main":{"rachas":[{"id":"r","t":"x"}]}}}""",
            """{"app":"mi-2027","version":1,"items":{},"base":{},"days":{"2027-01-01":{"mv":{"b1":5}}}}""",
            """{"app":"mi-2027","version":2,"items":{},"base":{},"days":{"2027-01-01":{"real":{"b1":{"s":5}}}}}""",
            """{"app":"mi-2027","version":2,"items":{},"base":{},"days":{},"cal":{"2027-01-04":{"v":1,"ev":[{"i":"y","t":"Sin hora","k":"2027-01-05"}]}}}""",
        )
        malos.forEach { malo ->
            assertThrows(malo, CopiaInvalida::class.java) { Respaldo.interpretar(malo) }
            puente.recibir { malo }
            assertTrue(JSONObject(puente.importacionPendiente()).has("error"))
            assertTrue(puente.confirmarImportacion().isNotEmpty())
        }
        assertEquals(antes, repo.todos())
    }
}
