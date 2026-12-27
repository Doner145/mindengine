package com.mi2027.agenda

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.os.SystemClock
import android.speech.RecognizerIntent
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.addCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts.CreateDocument
import androidx.activity.result.contract.ActivityResultContracts.OpenDocument
import androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult
import androidx.core.net.toUri
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat
import org.json.JSONObject
import java.io.FileNotFoundException
import java.io.IOException
import java.time.LocalDate
import java.util.concurrent.Executors

class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private lateinit var puente: Puente
    private lateinit var repositorio: Repositorio
    private val disco = Executors.newSingleThreadExecutor()
    private val red = Executors.newSingleThreadExecutor()
    private var margenes = ""

    private val exportarA = registerForActivityResult(CreateDocument("application/json")) { uri -> uri?.let(::exportar) }
    private val importarDe = registerForActivityResult(OpenDocument()) { uri -> uri?.let(::importar) }

    // Escucha la app de voz del celular (la de Google): por eso esta no necesita permiso de micrófono ni de internet.
    private val dictarCon = registerForActivityResult(StartActivityForResult()) { r ->
        val texto = r.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()?.trim()
        when {
            !texto.isNullOrEmpty() -> web.evaluateJavascript("window.dictado?.(${JSONObject.quote(texto)})", null)
            r.resultCode == RESULT_OK || r.resultCode == RecognizerIntent.RESULT_NO_MATCH -> decir("No escuché nada. Toca Hablar e inténtalo de nuevo.")
            r.resultCode != RESULT_CANCELED -> decir("El dictado del celular falló. Revisa tu internet o el permiso de micrófono de la app de Google.")
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT))
        super.onCreate(savedInstanceState)
        repositorio = Repositorio(BaseDatos.de(this))
        puente = Puente(
            repositorio,
            rutinaInicial = { incluido("rutina.json") },
            pedirExportar = { runOnUiThread { abrir { exportarA.launch("mi-2027-copia-${LocalDate.now()}.json") } } },
            // Muchos celulares no reconocen el tipo .json: se muestran todos los archivos y se revisa el contenido.
            pedirImportar = { runOnUiThread { abrir { importarDe.launch(arrayOf("*/*")) } } },
            clima = { red.execute { Clima.leer()?.let { t -> runOnUiThread { if (!isDestroyed) web.evaluateJavascript("window.llegaClima?.(${JSONObject.quote(t)})", null) } } } },
            agendaInicial = { incluido("agenda.json") },
            pedirDictado = { runOnUiThread { abrir("Tu celular no tiene dictado. Instala o activa la app de Google.") { dictarCon.launch(DICTADO) } } },
        )
        web = crearWeb()
        val marco = FrameLayout(this).apply {
            setBackgroundColor(getColor(R.color.noche))
            addView(web, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        }
        setContentView(marco)
        ViewCompat.setOnApplyWindowInsetsListener(marco) { _, insets ->
            val barras = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val teclado = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom
            marco.setPadding(barras.left, 0, barras.right, teclado)
            val px = resources.displayMetrics.density
            val abajo = if (teclado > 0) 0 else barras.bottom
            margenes = "document.documentElement.style.setProperty('--sat','${barras.top / px}px');" +
                "document.documentElement.style.setProperty('--sab','${abajo / px}px');"
            web.evaluateJavascript(margenes, null)
            WindowInsetsCompat.CONSUMED
        }
        onBackPressedDispatcher.addCallback(this) {
            web.evaluateJavascript("window.atras?.()") { if (it != "true") moveTaskToBack(true) }
        }
        web.loadUrl(PAGINA)
        avisarSiWebViewViejo()
    }

    override fun onPause() {
        web.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
    }

    override fun onDestroy() {
        (web.parent as? FrameLayout)?.removeView(web)
        web.destroy()
        disco.shutdown()
        red.shutdownNow()
        super.onDestroy()
    }

    // El JavaScript es el de la propia app: solo se cargan sus archivos y no hay permiso de internet.
    @SuppressLint("SetJavaScriptEnabled")
    private fun crearWeb() = WebView(this).apply {
        setBackgroundColor(getColor(R.color.noche))
        isVerticalScrollBarEnabled = false
        settings.javaScriptEnabled = true
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        settings.blockNetworkLoads = true // la página nunca sale a internet
        settings.textZoom = minOf(settings.textZoom, 100) // con la letra grande del sistema, los textos se salían de sus tarjetas
        addJavascriptInterface(puente, "Android")
        val archivos = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this@MainActivity))
            .build()
        webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse =
                archivos.shouldInterceptRequest(request.url)?.apply { responseHeaders = mapOf("Content-Security-Policy" to POLITICA) }
                    ?: WebResourceResponse("text/plain", "utf-8", 403, "Bloqueado", emptyMap(), "".byteInputStream())

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = request.url.toString() != PAGINA

            override fun onPageFinished(view: WebView, url: String) = view.evaluateJavascript(margenes, null)

            // Si Android cierra el proceso de la página por memoria, se vuelve a abrir en vez de cerrar la app.
            // Si se cae otra vez enseguida, se avisa: reabrir sin fin dejaría la pantalla en blanco.
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                val ahora = SystemClock.elapsedRealtime()
                val seguida = ultimaCaida != 0L && ahora - ultimaCaida < 5 * 60_000
                ultimaCaida = ahora
                if (seguida) avisarCaida() else recreate()
                return true
            }
        }
    }

    private fun incluido(archivo: String): String? = try {
        assets.open(archivo).bufferedReader().use { it.readText() }
    } catch (e: FileNotFoundException) {
        null
    }

    private fun exportar(uri: Uri) = disco.execute {
        val mensaje = try {
            val texto = Respaldo.exportar(repositorio.todos(), LocalDate.now().toString())
            val salida = contentResolver.openOutputStream(uri, "wt") ?: throw IOException("no se pudo abrir el archivo")
            salida.use { it.write(texto.toByteArray()) }
            "Copia guardada."
        } catch (e: Exception) {
            "No se pudo guardar la copia: ${e.message}"
        }
        decir(mensaje)
    }

    private fun importar(uri: Uri) = disco.execute {
        puente.recibir {
            val entrada = contentResolver.openInputStream(uri) ?: throw IOException("no se pudo abrir")
            val bytes = entrada.use { it.readNBytesCompat(MAXIMO + 1) }
            if (bytes.size > MAXIMO) throw CopiaInvalida("El archivo es demasiado grande para ser una copia de esta agenda.")
            bytes.decodeToString()
        }
        // Si la página aún está cargando, ella misma pregunta al terminar.
        runOnUiThread { if (!isDestroyed) web.evaluateJavascript("window.revisarImportacion?.()", null) }
    }

    private fun decir(mensaje: String) = runOnUiThread {
        if (!isDestroyed) web.evaluateJavascript("window.decir?.(${JSONObject.quote(mensaje)})", null)
    }

    private fun abrir(falta: String = "Tu celular no tiene una app para elegir archivos.", selector: () -> Unit) = try {
        selector()
    } catch (e: ActivityNotFoundException) {
        decir(falta)
    }

    private fun avisarCaida() {
        AlertDialog.Builder(this)
            .setTitle("No se pudo mostrar la agenda")
            .setMessage("Tus datos siguen guardados. Actualiza \"Android System WebView\" en Play Store y vuelve a intentar.")
            .setPositiveButton("Reintentar") { _, _ -> recreate() }
            .setNegativeButton("Cerrar") { _, _ -> finish() }
            .setCancelable(false)
            .show()
    }

    private fun avisarSiWebViewViejo() {
        val version = WebViewCompat.getCurrentWebViewPackage(this)?.versionName?.substringBefore('.')?.toIntOrNull() ?: return
        if (version >= WEBVIEW_MINIMO) return
        AlertDialog.Builder(this)
            .setTitle("Falta una actualización")
            .setMessage("La app necesita una versión más nueva de \"Android System WebView\" (tienes la $version). Actualízala en Play Store y vuelve a abrir la app.")
            .setPositiveButton("Actualizar") { _, _ ->
                abrir { startActivity(Intent(Intent.ACTION_VIEW, "market://details?id=com.google.android.webview".toUri())) }
            }
            .setNegativeButton("Cerrar", null)
            .show()
    }

    private companion object {
        var ultimaCaida = 0L
        val DICTADO: Intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-PE")
            .putExtra(RecognizerIntent.EXTRA_PROMPT, "¿Qué surgió?")
        const val PAGINA = "https://${WebViewAssetLoader.DEFAULT_DOMAIN}/assets/index.html"
        const val POLITICA = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:"
        const val MAXIMO = 5_000_000
        const val WEBVIEW_MINIMO = 104 // la página usa `translate` de CSS
    }
}

/** InputStream.readNBytes existe recién desde Android 13. */
private fun java.io.InputStream.readNBytesCompat(limite: Int): ByteArray {
    val salida = java.io.ByteArrayOutputStream()
    val trozo = ByteArray(8192)
    while (salida.size() < limite) {
        val n = read(trozo, 0, minOf(trozo.size, limite - salida.size()))
        if (n < 0) break
        salida.write(trozo, 0, n)
    }
    return salida.toByteArray()
}
