package com.mi2027.agenda

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.Upsert
import org.json.JSONObject

/** Un documento del prototipo: `items/blo00`, `base/main`, `days/2027-01-01`. El contenido va como JSON. */
@Entity(tableName = "documentos", primaryKeys = ["coleccion", "id"])
data class Documento(val coleccion: String, val id: String, val json: String)

@Dao
interface DocumentoDao {
    @Query("SELECT * FROM documentos ORDER BY coleccion, id")
    fun todos(): List<Documento>

    @Query("SELECT COUNT(*) FROM documentos")
    fun contar(): Int

    @Query("SELECT COUNT(*) FROM documentos WHERE coleccion = :coleccion")
    fun contarDe(coleccion: String): Int

    @Upsert
    fun guardar(documentos: List<Documento>)

    @Query("DELETE FROM documentos WHERE coleccion = :coleccion AND id = :id")
    fun borrar(coleccion: String, id: String)

    @Query("DELETE FROM documentos WHERE coleccion = :coleccion")
    fun vaciar(coleccion: String)
}

@Database(entities = [Documento::class], version = 1)
abstract class BaseDatos : RoomDatabase() {
    abstract fun documentos(): DocumentoDao

    companion object {
        @Volatile private var unica: BaseDatos? = null

        fun de(contexto: Context): BaseDatos = unica ?: synchronized(this) {
            unica ?: Room.databaseBuilder(contexto.applicationContext, BaseDatos::class.java, "mi2027.db")
                .build().also { unica = it }
        }
    }
}

/** Todas las funciones leen o escriben en disco: no llamarlas desde el hilo principal. */
class Repositorio(private val base: BaseDatos) {
    private val dao = base.documentos()

    /** Carga la rutina incluida en la app solo si todavía no hay ningún dato. */
    fun sembrar(rutina: String?) {
        if (rutina == null) return
        base.runInTransaction { if (dao.contar() == 0) dao.guardar(Respaldo.interpretar(rutina).documentos) }
    }

    /** Carga una sola vez la agenda incluida ({"cal":{lunes:semana}}): solo si aún no hay ninguna semana guardada. */
    fun sembrarAgenda(leer: () -> String?) {
        if (dao.contarDe("cal") > 0) return
        val cal = JSONObject(leer() ?: return).getJSONObject("cal")
        base.runInTransaction { dao.guardar(cal.keys().asSequence().map { Documento("cal", it, cal.getJSONObject(it).toString()) }.toList()) }
    }

    fun todos(): List<Documento> = dao.todos()

    fun guardar(coleccion: String, id: String, json: String) {
        require(coleccion in Respaldo.COLECCIONES && id.isNotEmpty()) { "Dato desconocido: $coleccion/$id" }
        dao.guardar(listOf(Documento(coleccion, id, JSONObject(json).toString())))
    }

    fun borrar(coleccion: String, id: String) = dao.borrar(coleccion, id)

    /** Todo o nada: si algo falla, quedan los datos de antes. */
    fun importar(copia: Copia) = base.runInTransaction {
        copia.reemplaza.forEach(dao::vaciar)
        dao.guardar(copia.documentos)
    }
}
