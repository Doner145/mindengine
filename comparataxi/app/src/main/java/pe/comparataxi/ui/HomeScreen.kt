package pe.comparataxi.ui

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.Settings
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.launch
import pe.comparataxi.core.AppLauncher
import pe.comparataxi.core.AppResult
import pe.comparataxi.core.Comparison
import pe.comparataxi.core.ComparisonState
import pe.comparataxi.core.Diagnostics
import pe.comparataxi.core.Geo
import pe.comparataxi.core.Place
import pe.comparataxi.core.Prefs
import pe.comparataxi.core.ResultStatus
import pe.comparataxi.core.RideApp
import pe.comparataxi.core.formatSoles
import pe.comparataxi.service.PriceReaderService

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(serviceEnabled: Boolean) {
    val ctx = LocalContext.current
    val state by Comparison.state.collectAsStateWithLifecycle()
    var from by remember { mutableStateOf<Place?>(null) }
    var to by remember { mutableStateOf<Place?>(null) }
    var recents by remember { mutableStateOf(Prefs.recentPlaces(ctx)) }

    Scaffold(topBar = { TopAppBar(title = { Text("ComparaTaxi Lima") }) }) { pad ->
        Column(
            Modifier
                .padding(pad)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            if (!serviceEnabled) SetupCard()

            if (state.running || state.finished) ResultsCard(state)

            PlaceField(
                label = "Origen",
                selected = from,
                onSelected = { from = it },
                allowMyLocation = true,
                recents = recents,
            )
            PlaceField(
                label = "Destino",
                selected = to,
                onSelected = { to = it },
                allowMyLocation = false,
                recents = recents,
            )
            if (from != null && to != null) {
                TextButton(onClick = { val f = from; from = to; to = f }) { Text("⇅ Invertir origen y destino") }
            }

            Button(
                onClick = {
                    val f = from ?: return@Button
                    val t = to ?: return@Button
                    val svc = PriceReaderService.instance
                    val apps = Prefs.enabledApps(ctx)
                    when {
                        svc == null -> toast(ctx, "Activa primero el lector en Accesibilidad")
                        apps.isEmpty() -> toast(ctx, "Elige al menos una app")
                        else -> {
                            Prefs.addRecent(ctx, t)
                            if (f.name != "Mi ubicación") Prefs.addRecent(ctx, f)
                            recents = Prefs.recentPlaces(ctx)
                            svc.startComparison(f, t, apps)
                        }
                    }
                },
                enabled = from != null && to != null && !state.running,
                modifier = Modifier.fillMaxWidth().height(52.dp),
            ) {
                Text("Comparar precios", style = MaterialTheme.typography.titleMedium)
            }

            AppsCard()
            SettingsCard()
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun SetupCard() {
    val ctx = LocalContext.current
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Activa el lector de precios (una sola vez)", style = MaterialTheme.typography.titleMedium)
            Text(
                "1. Toca \"Abrir Accesibilidad\" → Apps descargadas → ComparaTaxi → actívalo.\n" +
                    "2. Si Android dice \"Ajuste restringido\": vuelve aquí, toca \"Info de la app\", " +
                    "luego el menú ⋮ (arriba a la derecha) → \"Permitir ajustes restringidos\" y repite el paso 1.",
                style = MaterialTheme.typography.bodyMedium,
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = {
                    ctx.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
                }) { Text("Abrir Accesibilidad") }
                OutlinedButton(onClick = {
                    ctx.startActivity(
                        Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
                            .setData(Uri.fromParts("package", ctx.packageName, null)),
                    )
                }) { Text("Info de la app") }
            }
            Text(
                "El lector solo mira la pantalla de Uber, Cabify, Yango e inDrive mientras comparas. " +
                    "No envía nada a internet.",
                style = MaterialTheme.typography.bodySmall,
            )
        }
    }
}

@Composable
private fun PlaceField(
    label: String,
    selected: Place?,
    onSelected: (Place?) -> Unit,
    allowMyLocation: Boolean,
    recents: List<Place>,
) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    var query by remember { mutableStateOf("") }
    var results by remember { mutableStateOf<List<Place>>(emptyList()) }
    var loading by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf<String?>(null) }

    val search: () -> Unit = {
        if (query.isNotBlank()) scope.launch {
            loading = true
            message = null
            results = Geo.search(ctx, query)
            if (results.isEmpty()) message = "No encontré esa dirección. Prueba con calle y distrito."
            loading = false
        }
    }
    val fetchLocation: () -> Unit = {
        scope.launch {
            loading = true
            message = null
            val p = Geo.currentLocation(ctx)
            if (p != null) onSelected(p) else message = "No pude obtener tu ubicación. ¿Está activado el GPS?"
            loading = false
        }
    }
    val permLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions(),
    ) { granted ->
        if (granted.values.any { it }) fetchLocation() else message = "Sin permiso de ubicación"
    }

    Card {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(label, style = MaterialTheme.typography.titleSmall)
            if (selected != null) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(selected.name, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold)
                        Text(selected.address, style = MaterialTheme.typography.bodySmall)
                    }
                    TextButton(onClick = { onSelected(null) }) { Text("Cambiar") }
                }
            } else {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    placeholder = { Text("Ej: Jockey Plaza, Av. Larco 345 Miraflores") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                    keyboardActions = KeyboardActions(onSearch = { search() }),
                    trailingIcon = { TextButton(onClick = search) { Text("Buscar") } },
                    modifier = Modifier.fillMaxWidth(),
                )
                if (allowMyLocation) {
                    OutlinedButton(onClick = {
                        val has = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) ==
                            PackageManager.PERMISSION_GRANTED ||
                            ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) ==
                            PackageManager.PERMISSION_GRANTED
                        if (has) {
                            fetchLocation()
                        } else {
                            permLauncher.launch(
                                arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION),
                            )
                        }
                    }) { Text("📍 Usar mi ubicación") }
                }
                if (loading) LinearProgressIndicator(Modifier.fillMaxWidth())
                message?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }

                results.forEach { p ->
                    PlaceRow(p) {
                        onSelected(p)
                        results = emptyList()
                        query = ""
                    }
                }
                if (results.isEmpty() && recents.isNotEmpty()) {
                    Text("Recientes", style = MaterialTheme.typography.labelMedium)
                    recents.take(5).forEach { p -> PlaceRow(p) { onSelected(p) } }
                }
            }
        }
    }
}

@Composable
private fun PlaceRow(p: Place, onClick: () -> Unit) {
    Column(
        Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(vertical = 6.dp),
    ) {
        Text(p.name, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
        Text(p.address, style = MaterialTheme.typography.bodySmall)
    }
    HorizontalDivider()
}

@Composable
private fun ResultsCard(state: ComparisonState) {
    val list = state.sorted
    val cheapest = if (state.running) null else list.firstOrNull { it.price != null }
    Card {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(
                if (state.running) "Comparando… (${state.index + 1}/${state.order.size})" else "Resultados",
                style = MaterialTheme.typography.titleMedium,
            )
            Text(
                "${state.from?.name.orEmpty()} → ${state.to?.name.orEmpty()}",
                style = MaterialTheme.typography.bodySmall,
            )
            if (state.running) LinearProgressIndicator(Modifier.fillMaxWidth())
            list.forEach { r -> ResultRow(r, isBest = r === cheapest, state = state) }
            if (!state.running) {
                TextButton(onClick = { Comparison.clear() }) { Text("Limpiar resultados") }
            }
        }
    }
}

@Composable
private fun ResultRow(r: AppResult, isBest: Boolean, state: ComparisonState) {
    val ctx = LocalContext.current
    var expanded by remember { mutableStateOf(false) }
    var manual by remember { mutableStateOf("") }
    Surface(
        color = if (isBest) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
        shape = RoundedCornerShape(12.dp),
    ) {
        Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(12.dp).background(Color(r.app.color), CircleShape))
                Spacer(Modifier.width(8.dp))
                Text(r.app.displayName, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                Text(
                    r.price?.let { formatSoles(it) } ?: statusText(r.status),
                    style = if (r.price != null) MaterialTheme.typography.titleLarge else MaterialTheme.typography.bodyMedium,
                    fontWeight = if (r.price != null) FontWeight.Bold else FontWeight.Normal,
                )
            }
            if (isBest) {
                Text("★ La más barata", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
            }
            when {
                r.manualPrice != null -> Text("Precio ingresado a mano", style = MaterialTheme.typography.bodySmall)
                r.bestOption?.label?.isNotBlank() == true -> Text(r.bestOption!!.label, style = MaterialTheme.typography.bodySmall)
            }
            if (r.options.size > 1) {
                TextButton(onClick = { expanded = !expanded }) {
                    Text(if (expanded) "Ocultar opciones" else "Ver las ${r.options.size} opciones")
                }
                if (expanded) {
                    r.options.forEach {
                        Text("${formatSoles(it.amount)} · ${it.label.ifBlank { "—" }}", style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
            if (!state.running && r.status != ResultStatus.NOT_INSTALLED) {
                if (r.price == null || r.manualPrice != null) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(
                            value = manual,
                            onValueChange = { manual = it },
                            label = { Text("Precio que viste (S/)") },
                            singleLine = true,
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            modifier = Modifier.weight(1f),
                        )
                        TextButton(onClick = {
                            Comparison.setManualPrice(r.app, manual.replace(',', '.').toDoubleOrNull())
                        }) { Text("Guardar") }
                    }
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                    Button(onClick = {
                        val f = state.from
                        val t = state.to
                        if (f != null && t != null) AppLauncher.launch(ctx, r.app, f, t)
                    }) { Text("Pedir en ${r.app.displayName}") }
                }
            }
        }
    }
}

private fun statusText(s: ResultStatus) = when (s) {
    ResultStatus.PENDING -> "En cola"
    ResultStatus.READING -> "Leyendo…"
    ResultStatus.FOUND -> "—"
    ResultStatus.NOT_FOUND -> "No detectado"
    ResultStatus.NOT_INSTALLED -> "No instalada"
    ResultStatus.SKIPPED -> "Omitida"
}

@Composable
private fun AppsCard() {
    val ctx = LocalContext.current
    Card {
        Column(Modifier.padding(12.dp)) {
            Text("Apps a comparar", style = MaterialTheme.typography.titleSmall)
            RideApp.entries.forEach { app ->
                var on by remember { mutableStateOf(Prefs.isAppEnabled(ctx, app)) }
                val installed = remember { AppLauncher.isInstalled(ctx, app) }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = on, onCheckedChange = {
                        on = it
                        Prefs.setAppEnabled(ctx, app, it)
                    })
                    Text(app.displayName, modifier = Modifier.weight(1f))
                    if (!installed) {
                        Text("no instalada", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                    }
                }
            }
        }
    }
}

@Composable
private fun SettingsCard() {
    val ctx = LocalContext.current
    var auto by remember { mutableStateOf(Prefs.autoAdvance(ctx)) }
    var motos by remember { mutableStateOf(Prefs.includeNonCars(ctx)) }
    var diag by remember { mutableStateOf(Prefs.diagnostics(ctx)) }
    Card {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("Ajustes", style = MaterialTheme.typography.titleSmall)
            SwitchRow("Pasar a la siguiente app en cuanto detecte el precio", auto) {
                auto = it
                Prefs.setAutoAdvance(ctx, it)
            }
            SwitchRow("Incluir motos y envíos", motos) {
                motos = it
                Prefs.setIncludeNonCars(ctx, it)
            }
            SwitchRow("Modo diagnóstico (guarda lo que el lector ve en cada app)", diag) {
                diag = it
                Prefs.setDiagnostics(ctx, it)
            }
            if (diag) {
                OutlinedButton(onClick = {
                    if (Diagnostics.hasData()) {
                        Diagnostics.share(ctx)
                    } else {
                        toast(ctx, "Haz una comparación primero")
                    }
                }) { Text("Compartir diagnóstico") }
                Text(
                    "Incluye los textos de las pantallas (direcciones, nombres). Revísalo antes de enviarlo.",
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }
    }
}

@Composable
private fun SwitchRow(text: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(text, modifier = Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium)
        Switch(checked = checked, onCheckedChange = onChange)
    }
}

private fun toast(ctx: Context, msg: String) = Toast.makeText(ctx, msg, Toast.LENGTH_LONG).show()
