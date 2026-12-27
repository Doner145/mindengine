package com.mi2027.agenda

import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/** Pronóstico por horas de Lima, de Open-Meteo: gratis y sin clave. Es lo único que la app pide a internet y no envía ningún dato. */
object Clima {
    private const val DIRECCION = "https://api.open-meteo.com/v1/forecast?latitude=-12.05&longitude=-77.04" +
        "&timezone=America%2FLima&forecast_days=7&hourly=temperature_2m,precipitation_probability,uv_index"
    private const val MAXIMO = 200_000

    /** El JSON tal como llega, o null si no hay internet. No llamar desde el hilo principal. */
    fun leer(direccion: String = DIRECCION): String? = try {
        val c = URL(direccion).openConnection() as HttpURLConnection
        try {
            c.connectTimeout = 10_000
            c.readTimeout = 10_000
            if (c.responseCode != 200) null else c.inputStream.use { it.reader().readText() }.takeIf { it.length < MAXIMO }
        } finally {
            c.disconnect()
        }
    } catch (e: IOException) {
        null
    }
}
