# ComparaTaxi Lima

App Android (uso personal) que abre **Uber, Cabify, Yango e inDrive** una tras otra
con tu ruta, lee el precio de cada una y te muestra cuál es la más barata.

## Cómo funciona

1. Eliges origen (o "Mi ubicación") y destino, y tocas **Comparar precios**.
2. La app abre cada app de taxi con la ruta ya cargada:
   - **Uber** y **Yango**: con enlace directo (origen y destino incluidos).
   - **Cabify**: con un enlace experimental; si no carga la ruta, la pones a mano.
   - **inDrive**: no tiene enlace con ruta; se abre y el destino queda copiado para pegarlo.
3. Un servicio de accesibilidad lee el precio de la pantalla. Cuando el precio se mantiene
   2 segundos, pasa a la siguiente app. Un panel flotante (que puedes arrastrar) muestra
   el avance y tiene los botones **Siguiente** y **Detener**.
4. Al final vuelves a ComparaTaxi con los precios ordenados y un botón **Pedir** para cada app.
   Si alguna no se pudo leer, puedes escribir el precio a mano.

## Instalar (Android 16)

1. Instala `ComparaTaxi.apk` (permite "instalar apps desconocidas" para tu navegador o gestor de archivos).
2. Abre ComparaTaxi → **Abrir Accesibilidad** → Apps descargadas → ComparaTaxi → activar.
3. Si Android dice **"Ajuste restringido"**: Ajustes → Apps → ComparaTaxi → menú ⋮ →
   **Permitir ajustes restringidos**, y repite el paso 2.

## Si no lee bien un precio

Activa **Modo diagnóstico** en Ajustes, haz una comparación y toca **Compartir diagnóstico**.
El archivo tiene los textos que el lector vio en cada app (revísalo: incluye direcciones).
Con eso se ajusta `PriceParser.kt`.

## Compilar

```
./gradlew testDebugUnitTest assembleRelease
```

El APK queda en `app/build/outputs/apk/release/app-release.apk`. Se firma con
`keystore/debug.keystore`, una llave de desarrollo fija (no es secreta) para poder
actualizar la app sin desinstalarla ni volver a activar la accesibilidad.

## Estructura

- `core/PriceParser.kt` – encuentra precios en soles en el árbol de la pantalla (con pruebas).
- `core/AppLauncher.kt` – enlaces para abrir cada app con la ruta.
- `service/PriceReaderService.kt` – servicio de accesibilidad que recorre las apps.
- `service/OverlayPanel.kt` – panel flotante durante la comparación.
- `ui/HomeScreen.kt` – pantalla principal (Compose).
