# Firmador automático de planos

Un solo archivo: **`firmar.bat`**. Firma en lote los planos PDF (cajetín Ausenco / Compañía Minera Ares):
lee los nombres del cajetín y coloca la firma de cada persona en sus casillas.

## Uso

1. Ponga `firmar.bat` en una carpeta y, junto a él, una carpeta `firmas\` con una imagen por persona.
2. Haga doble clic en `firmar.bat`. En la ventana, **arrastre los PDF o la carpeta de planos**
   (o pegue la ruta) y presione Enter. Puede firmar varios lotes seguidos; Enter sin nada para salir.
   También puede arrastrar los PDF o la carpeta directamente sobre `firmar.bat`.
3. El resultado queda en `firmados\` y esa carpeta se abre al terminar.
   - De una carpeta se firman **solo los PDF que están directamente en ella**; los de sus
     subcarpetas no se tocan (la ventana indica cuántos se omitieron).
   - La ventana muestra una barra de progreso animada con porcentaje, tiempo y tiempo restante,
     una línea por plano (`[ OK ]` firmado, `[ !! ]` falta alguna firma, `[ERROR]`) y un resumen.

La primera vez descarga un Python portable (unos 50 MB) en `python\`. No instala nada en Windows
ni pide permisos de administrador. Si Windows muestra *"Windows protegió su PC"*, pulse
**Más información → Ejecutar de todas formas**. Si hay proxy, la descarga necesita acceso a
`www.python.org`, `bootstrap.pypa.io`, `pypi.org` y `files.pythonhosted.org`.

## Firmas

- **Formato:** JPG o PNG, con fondo claro o transparente. El fondo se quita y la firma se recorta
  sola; no hace falta prepararlas. Las firmas tenues, de trazo muy fino o en capturas pequeñas se
  refuerzan automáticamente para que se lean al tamaño del cajetín.
- **Nombre del archivo:** debe contener nombre y apellido, por ejemplo `Christopher Coica.jpg` o
  `Firma de Juan Alvarado.png`. Se reconoce por inicial + apellido, que es como aparece en el
  cajetín: `C. COICA`, `J. ALVARADO`.
- **Iniciales de la tabla de revisiones:** se deducen de los nombres del cajetín
  (`C. COICA` → `CC`).
- **`firmas\equivalencias.txt` (opcional):** para casos que no se reconocen solos:
  ```
  # persona del cajetín = archivo de firma
  A. CALLUPE = Armando.jpg
  P. MINAYA = Firma Pilar.png
  # iniciales de la tabla de revisiones = persona
  JQ = J. QUIJANO
  ```

## Dónde firma

1. **Cajetín de responsables** (DIBUJADO, REVISADO, DISEÑADO, DIS. APRO, PROY. APRO): a la derecha
   del nombre, entre el final del nombre y la columna de la fecha, apoyada en la línea base del
   texto (como una firma a mano). Con nombres largos la firma roza el final del nombre. Para volver a firmar a la izquierda, cambie `LADO_FIRMA_CAJETIN` a
   `"izquierda"` al inicio de la sección Python de `firmar.bat`.
2. **Tabla de revisiones**: en la revisión más reciente, en las columnas POR, REV, ING y APRO:
   - si encima de esa revisión hay una fila vacía (`.`), la firma va dentro de esa fila;
   - si la revisión ocupa la primera fila, la firma va encima del borde de la tabla.
3. **Sellos (opcionales)**, siempre juntos: el sello de revisión del cliente (~101 × 74 mm) y
   debajo el sello CIP (~47 × 28 mm), en la columna derecha **debajo de las NOTAS** (si no hay notas, debajo de
   la LEYENDA), centrados y fijos. Si no caben ahí, van juntos sobre el cajetín como sellos movibles.
4. **Iniciales de la tabla de revisiones**: se buscan en el cajetín, en `equivalencias.txt` y en los
   nombres de los archivos de firma (`Firma Giovanna chumpitaz.jpg` → GC), así firma también a quien
   no figura en el cajetín.

## Sellos

Copie las imágenes en `firmas\sellos\`:

- sello CIP: un nombre que contenga `CIP` o `YERIC`, p. ej. `Sello CIP Yeric.png`;
- sello del cliente: un nombre que contenga `CLIENTE`, p. ej. `Sello cliente.png`.

Como no van en todos los planos, en cada lote el programa pregunta por cada sello:
`[S]` en todos, `[N]` en ninguno (Enter) o `[P]` preguntar plano por plano.
El sello CIP se limpia conservando sus colores y con fondo transparente. El sello de revisión del
cliente (el formulario Aprobado / Atender comentarios) se coloca con su fondo blanco, para que se
pueda llenar sin que el dibujo de abajo estorbe.

**Ubicación.** Los dos sellos van juntos en la columna derecha del plano, debajo de las notas (o
de la leyenda): el del cliente arriba y el CIP debajo. Ahí quedan **fijos** y no se pueden mover.
Si no hay espacio libre suficiente, se reorganizan juntos sobre el cajetín como **sellos movibles**
(anotación tipo sello): en Adobe Acrobat/Reader, Bluebeam o Foxit se arrastran con el mouse. La
ventana avisa en qué planos pasó eso. Los sellos **siempre conservan su tamaño** (nunca se achican para caber). Ese tamaño se define en `SELLOS`, al inicio de la sección
Python de `firmar.bat`.

**Planos que ya traen sello.** Antes de sellar, el programa revisa si el plano ya tiene el sello
(como texto, como imagen insertada desde CAD o como sello agregado antes por el firmador). Si ya lo
tiene, no agrega otro: solo firma, y lo indica en la ventana y en el informe (`ya tenía ...`).

El plano no se modifica: la firma se agrega como una capa encima. El PDF debe conservar el texto:
en AutoCAD use *Capture fonts used in the drawing*, no *Convert all text to geometry*.

## Resultado (`firmados\`)

- Los planos firmados, con el **mismo nombre** del original.
- `informe_firmas.csv` (se abre en Excel): una fila por casilla, con la persona, el archivo de firma
  usado y el estado (`firmado`, `sellado`, `falta firma`, aviso o error).
- `revision_firmas.png`: todas las firmas ya limpias y el nombre de cajetín que se les asignó,
  para revisarlas de un vistazo.

## Opciones (terminal)

```
firmar.bat CARPETA [--persona "A. CALLUPE"] [--solo-cajetin] [--simular]
           [--sello-cip si|no|preguntar] [--sello-cliente si|no|preguntar]
```

- `--persona`: firma solo las casillas de esa persona. Se puede repetir.
- `--solo-cajetin`: no firma la tabla de revisiones.
- `--simular`: genera el informe sin crear los PDF.
- `--sello-cip`, `--sello-cliente`: deciden el sello sin preguntar.

## Cómo funciona

`firmar.bat` es a la vez script de Windows y programa Python. La parte de Windows prepara el Python
portable y luego se ejecuta a sí misma con `python -x`, que salta la primera línea. Los tamaños y
márgenes de la firma están al inicio de la sección Python.
