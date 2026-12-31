@echo off & setlocal & goto :inicio
r"""
===============================================================================
 FIRMADOR AUTOMATICO DE PLANOS  -  un solo archivo
-------------------------------------------------------------------------------
 Uso:   doble clic en firmar.bat, arrastre a la ventana los PDF o la carpeta
        (o pegue la ruta) y presione Enter.
        Tambien puede arrastrar los PDF / la carpeta sobre este archivo.

 Carpetas junto a este archivo (se crean solas):
   firmas\     una imagen por persona (JPG/PNG, cualquier fondo claro).
               El nombre del archivo debe contener nombre y apellido:
               "Christopher Coica.jpg", "Firma de Juan Alvarado.png"...
               Se reconoce por inicial + apellido: C. COICA, J. ALVARADO.
               Opcional: firmas\equivalencias.txt (ver ayuda en pantalla).
   firmas\sellos\  sellos opcionales; el programa pregunta si se colocan:
               "Sello CIP Yeric.png" (nombre con CIP) y
               "Sello cliente.png"   (nombre con CLIENTE).
   firmados\   planos firmados (mismo nombre) + informe_firmas.csv + revision_firmas.png
 De una carpeta se firman solo los PDF que estan en ella, no los de sus subcarpetas.
   python\     Python portable (se descarga solo la primera vez, ~50 MB)

 Este archivo es a la vez script de Windows (esta parte) y programa Python
 (despues de las comillas). Windows ejecuta solo esta parte, que prepara
 Python y luego se ejecuta a si mismo con "python -x".
===============================================================================
:inicio
rem Se reabre dentro de una consola que no se cierra sola: si algo falla,
rem el mensaje queda en pantalla.
if "%FIRMADOR_CONSOLA%"=="1" goto :principal
set "FIRMADOR_CONSOLA=1"
cmd /k ""%~f0" %*"
exit /b

:principal
title Firmador de planos
set "AQUI=%~dp0"
set "PY=%AQUI%python\python.exe"
set "PYVER=3.12.7"
set "LIBS=pdfplumber pypdf reportlab pillow"
set "PYTHONUTF8=1"
echo Firmador de planos
echo Carpeta: %AQUI%
echo.

call :instalar || goto :fin

echo Iniciando el firmador...
rem Sin argumentos: el programa pide arrastrar o pegar las rutas en la ventana.
if "%~1"=="" (
  "%PY%" -x "%~f0"
  if errorlevel 1 goto :fin
  exit
)
rem Rutas arrastradas sobre el archivo (fuera de un bloque por si llevan parentesis).
"%PY%" -x "%~f0" %*

:fin
echo.
pause
exit

rem ---------------------------------------------------------------------------
rem Prepara un Python portable en "python\" (solo la primera vez).
rem No instala nada en Windows ni requiere permisos de administrador.
rem Si la carpeta quedo incompleta (archivos borrados), la vuelve a crear.
rem ---------------------------------------------------------------------------
:instalar
echo Comprobando Python...
if exist "%PY%" (
  "%PY%" -c "import pdfplumber, pypdf, reportlab, PIL" >nul 2>&1 && exit /b 0
  "%PY%" -c "pass" >nul 2>&1 || (
    echo La carpeta "python" esta incompleta o danada: se vuelve a instalar.
    rmdir /s /q "%AQUI%python"
  )
)
if exist "%AQUI%python\" if not exist "%PY%" rmdir /s /q "%AQUI%python"
echo Preparando Python %PYVER% portable y librerias (~50 MB, solo la primera vez).
echo.
set "ARQ=amd64"
if /i "%PROCESSOR_ARCHITECTURE%"=="ARM64" set "ARQ=arm64"
if /i "%PROCESSOR_ARCHITECTURE%"=="x86" if not defined PROCESSOR_ARCHITEW6432 set "ARQ=win32"
set "PS=powershell -NoProfile -ExecutionPolicy Bypass -Command $ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol='Tls12';"
if not exist "%PY%" (
  echo [1/3] Python %PYVER% [%ARQ%]...
  %PS% "$z=Join-Path $env:TEMP 'python-embed-firmador.zip'; Invoke-WebRequest -UseBasicParsing -Uri 'https://www.python.org/ftp/python/%PYVER%/python-%PYVER%-embed-%ARQ%.zip' -OutFile $z; Expand-Archive -Force -Path $z -DestinationPath '%AQUI%python'; Remove-Item $z; $f=Get-ChildItem '%AQUI%python\python*._pth' | Select-Object -First 1; (Get-Content $f.FullName) -replace '^#\s*import site','import site' | Set-Content $f.FullName" || goto :error_descarga
)
"%PY%" -c "pass" >nul 2>&1 || goto :error_bloqueado
"%PY%" -m pip --version >nul 2>&1 || (
  echo [2/3] pip...
  %PS% "Invoke-WebRequest -UseBasicParsing -Uri 'https://bootstrap.pypa.io/get-pip.py' -OutFile '%AQUI%python\get-pip.py'" || goto :error_descarga
  "%PY%" "%AQUI%python\get-pip.py" --no-warn-script-location -q || goto :error_descarga
)
echo [3/3] Librerias...
"%PY%" -m pip install --no-warn-script-location --disable-pip-version-check -q %LIBS% || goto :error_descarga
"%PY%" -c "import pdfplumber, pypdf, reportlab, PIL" || goto :error_descarga
rem Solo python.exe es necesario: se borran los demas ejecutables.
del /q "%AQUI%python\pythonw.exe" "%AQUI%python\Scripts\*.exe" "%AQUI%python\get-pip.py" >nul 2>&1
echo Instalacion lista.
echo.
exit /b 0

:error_descarga
echo.
echo ERROR: no se pudo descargar o instalar Python.
echo  - Revise la conexion a internet.
echo  - Si hay proxy o bloqueo de descargas, pida acceso a www.python.org,
echo    bootstrap.pypa.io, pypi.org y files.pythonhosted.org
echo  - Para reintentar desde cero, borre la carpeta "python".
exit /b 1

:error_bloqueado
echo.
echo ERROR: Windows no permite ejecutar:
echo   %PY%
echo Suele ser el antivirus o una directiva de la empresa que bloquea
echo programas fuera de "Archivos de programa". Pida a TI que autorice ese
echo archivo, o mueva la carpeta del firmador a una ubicacion permitida.
exit /b 1
"""
# =============================================================================
#  Programa Python
# =============================================================================
from __future__ import annotations

import argparse
import csv
import io
import os
import re
import shutil
import sys
import threading
import time
import traceback
import unicodedata
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path

import pdfplumber
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps, ImageStat
from pypdf import PdfReader, PdfWriter, Transformation
from pypdf.generic import (ArrayObject, DictionaryObject, FloatObject, NameObject, NumberObject,
                           StreamObject, TextStringObject)
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

# -----------------------------------------------------------------------------
#  Configuración (puntos PDF; 1 pt = 0,353 mm)
# -----------------------------------------------------------------------------
CARGOS = ("DIBUJADO", "REVISADO", "DISEÑADO", "DIS. APRO", "PROY. APRO")
COLUMNAS_REVISION = ("POR", "REV", "ING", "APRO")
CELDA_VACIA = {"", ".", "-"}

LADO_FIRMA_CAJETIN = "derecha" # "derecha": entre el nombre y la fecha; "izquierda": entre el cargo y el nombre
ALTO_FIRMA_CAJETIN = 11.0      # alto máximo junto al nombre
FRACCION_FILA_CAJETIN = 0.42   # ... o esta fracción del alto de la fila (lo menor)
MARGEN_CAJETIN = 1.5           # separación mínima con el texto vecino
ANCHO_MINIMO_CAJETIN = 22.0    # si el hueco es más angosto, la firma pisa el final del nombre
ALTO_FIRMA_REVISION = 10.0     # alto máximo en la tabla de revisiones
FRACCION_FILA_REVISION = 0.8   # ... dentro de una fila vacía
FRACCION_COLUMNA_REVISION = 0.85
SEPARACION_SOBRE_TABLA = 3.0   # cuando se firma encima de la tabla
TOLERANCIA_LINEA = 4.0         # diferencia vertical para "misma línea de texto"
LARGO_MINIMO_LINEA = 20.0      # trazos más cortos no son líneas de la grilla

EXTENSIONES_IMAGEN = {".png", ".jpg", ".jpeg", ".bmp", ".tif", ".tiff", ".webp", ".gif"}
PALABRAS_IGNORADAS = {"FIRMA", "FIRMAS", "DE", "DEL", "LA", "ING", "ARQ", "PNG", "JPG", "JPEG"}
ANCHO_MAXIMO_FIRMA_PX = 800
TONO_MAXIMO_TINTA = 85         # tinta más clara que esto (0-255) se oscurece, sin cambiar el color
TRAZO_MINIMO = 1 / 55          # grosor mínimo del trazo respecto del alto de la firma
ALTO_MINIMO_FIRMA_PX = 300     # imágenes más chicas (capturas) se amplían antes de limpiarlas
OPACIDAD_TIPICA_TRAZO = 220    # opacidad que debe alcanzar la mitad del trazo (0-255)
ARCHIVO_EQUIVALENCIAS = "equivalencias.txt"

# Sellos (opcionales; se pregunta en cada lote si se colocan)
CARPETA_SELLOS = "sellos"            # dentro de la carpeta de firmas
SELLOS = {    # tipo: (palabras en el nombre, alto pt, ancho máx pt, fondo blanco, se busca lugar desde)
    "CIP": (("CIP", "YERIC"), 55.0, 170.0, False, "derecha"),        # transparente: se ve el plano debajo
    "CLIENTE": (("CLIENTE",), 211.0, 290.0, True, "izquierda"),      # ~101 x 74 mm, formulario a llenar
}
ORDEN_SELLOS = ("CLIENTE", "CIP")    # orden en que se ubican
SEPARACION_SELLO = 8.0               # sobre la línea superior del cajetín
MARGEN_SELLO = 8.0                   # con el marco y entre sellos
PASO_BUSQUEDA_SELLO = 5.0
ANCHO_MAXIMO_SELLO_PX = 1200
SELLOS_MOVIBLES = True               # True: el sello se puede arrastrar al abrir el PDF (anotación tipo sello)
                                     # False: queda fijo en el plano, como las firmas


# -----------------------------------------------------------------------------
#  Texto
# -----------------------------------------------------------------------------
def normalizar(texto: str) -> str:
    """Mayúsculas, espacios simples, NFC (conserva tildes para comparar cargos)."""
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", texto)).strip().upper()


def sin_tildes(texto: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", texto) if unicodedata.category(c) != "Mn")


def decodificar_nombre(nombre: str) -> str:
    """Repara nombres de ZIP con caracteres escapados: 'Luis #U00d1ope' -> 'Luis Ñope'."""
    return re.sub(r"#U([0-9A-Fa-f]{4})", lambda m: chr(int(m.group(1), 16)), nombre)


def palabras_de(nombre: str) -> list[str]:
    """'Firma de Juan_Alvarado 1' -> ['JUAN', 'ALVARADO']."""
    limpio = sin_tildes(decodificar_nombre(nombre)).upper()
    return [p for p in re.findall(r"[A-Z]+", limpio) if p not in PALABRAS_IGNORADAS]


def clave_persona(nombre: str) -> tuple[str, str] | None:
    """('C', 'COICA') para 'C. COICA' o 'Christopher Coica'."""
    p = palabras_de(nombre)
    return (p[0][0], p[-1]) if len(p) >= 2 else None


def iniciales_de(nombre: str) -> str:
    clave = clave_persona(nombre)
    return clave[0] + clave[1][0] if clave else ""


# -----------------------------------------------------------------------------
#  Firmas
# -----------------------------------------------------------------------------
def _percentil(hist: list[int], fraccion: float, desde_claro: bool) -> int:
    """Tono en el que se acumula `fraccion` de los píxeles del histograma."""
    total, acumulado = sum(hist), 0
    tonos = range(255, -1, -1) if desde_claro else range(256)
    for tono in tonos:
        acumulado += hist[tono]
        if acumulado >= total * fraccion:
            return tono
    return 255 if desde_claro else 0


def _contar(mascara: Image.Image) -> int:
    return mascara.histogram()[255]


def _engrosar_si_fino(alfa: Image.Image, alto_firma: int) -> Image.Image:
    """Engrosa el trazo si es muy fino para el tamaño al que se imprime la firma.

    El grosor se estima comparando el trazo con su versión erosionada: en una
    línea de grosor g, la erosión deja aproximadamente (g - 2) / g del área.
    """
    trazo = alfa.point(lambda v: 255 if v >= 100 else 0)
    area = _contar(trazo)
    if not area:
        return alfa
    queda = _contar(trazo.filter(ImageFilter.MinFilter(3))) / area
    grosor = 2 / max(1 - queda, 0.05)
    deseado = alto_firma * TRAZO_MINIMO
    if grosor >= deseado:
        return alfa
    lado = 2 * max(1, round((deseado - grosor) / 2)) + 1      # 3, 5, 7...
    return alfa.filter(ImageFilter.MaxFilter(min(lado, 9)))


def limpiar_firma(ruta: Path) -> Image.Image:
    """Abre una firma y devuelve RGBA con fondo transparente, recortada al trazo.

    En imágenes sin transparencia (escaneos, fotos, capturas) el trazo se pinta
    con el color real de la tinta y la transparencia sale de qué tan oscuro es
    cada píxel respecto del papel. Así los bordes suaves no aclaran la firma y
    las firmas tenues quedan con el trazo más fuerte opaco.
    """
    with Image.open(ruta) as original:
        img = ImageOps.exif_transpose(original).convert("RGBA")
    if img.width > 2 * ANCHO_MAXIMO_FIRMA_PX:      # acelera fotos muy grandes
        img = img.resize((2 * ANCHO_MAXIMO_FIRMA_PX,
                          round(img.height * 2 * ANCHO_MAXIMO_FIRMA_PX / img.width)), Image.LANCZOS)
    elif img.height < ALTO_MINIMO_FIRMA_PX:         # capturas chicas: trazo más suave al engrosar
        escala = ALTO_MINIMO_FIRMA_PX / img.height
        img = img.resize((round(img.width * escala), ALTO_MINIMO_FIRMA_PX), Image.BICUBIC)

    if img.getchannel("A").getextrema()[0] > 250:
        rgb = img.convert("RGB")
        gris = rgb.convert("L")
        papel = _percentil(gris.histogram(), 0.30, desde_claro=True)   # tono claro dominante
        umbral = max(min(papel - 25, 235), 100)                         # más claro que esto: papel
        trazo = gris.point(lambda v: 255 if v < umbral else 0)
        if trazo.getbbox() is None:
            raise ValueError("no se detectó trazo")
        # Tinta: promedio del 10 % más oscuro del trazo.
        hist_trazo = gris.histogram(mask=trazo)
        corte = _percentil(hist_trazo, 0.10, desde_claro=False)
        oscuros = gris.point(lambda v: 255 if v <= corte else 0)
        tinta = ImageStat.Stat(rgb, mask=oscuros).mean
        tono_tinta = ImageStat.Stat(gris, mask=oscuros).mean[0]
        rango = max(umbral - tono_tinta, 1)
        alfa = gris.point(lambda v: 0 if v >= umbral else min(255, round((umbral - v) * 255 / rango)))
        # Trazo fino o tenue: si la mitad del trazo queda semitransparente, se refuerza.
        hist_alfa = alfa.histogram()
        hist_alfa[:25] = [0] * 25
        if sum(hist_alfa):
            mediana = _percentil(hist_alfa, 0.5, desde_claro=False)
            if mediana < OPACIDAD_TIPICA_TRAZO:
                k = OPACIDAD_TIPICA_TRAZO / max(mediana, 1)
                alfa = alfa.point(lambda v: v if v < 25 else min(255, round(v * k)))
        # Tinta muy clara (lápiz, captura de pantalla): se oscurece conservando el color.
        factor = min(1.0, TONO_MAXIMO_TINTA / max(tono_tinta, 1))
        tinta = tuple(round(c * factor) for c in tinta)
        img = Image.new("RGBA", img.size, tinta + (255,))
    else:
        alfa = img.getchannel("A")             # ya trae transparencia: se respeta

    alfa = alfa.point(lambda v: 0 if v < 25 else v)   # quita motas tenues
    caja = alfa.getbbox()
    if caja is None:
        raise ValueError("no se detectó trazo")
    alfa = _engrosar_si_fino(alfa, alto_firma=caja[3] - caja[1])
    img.putalpha(alfa)
    caja = alfa.getbbox()
    m = 4
    img = img.crop((max(caja[0] - m, 0), max(caja[1] - m, 0),
                    min(caja[2] + m, img.width), min(caja[3] + m, img.height)))
    if img.width > ANCHO_MAXIMO_FIRMA_PX:
        alto = round(img.height * ANCHO_MAXIMO_FIRMA_PX / img.width)
        img = img.resize((ANCHO_MAXIMO_FIRMA_PX, alto), Image.LANCZOS)
    return img


def limpiar_sello(ruta: Path, fondo_blanco: bool = False) -> Image.Image:
    """Sello con fondo transparente conservando sus colores.

    Cada píxel se "despega" del papel: la transparencia sale del canal más
    oscuro y el color se recupera como si el sello estuviera sobre blanco,
    así los bordes no quedan aclarados ni el sello pierde su color.
    """
    with Image.open(ruta) as original:
        img = ImageOps.exif_transpose(original).convert("RGBA")
    if img.width > ANCHO_MAXIMO_SELLO_PX:
        img = img.resize((ANCHO_MAXIMO_SELLO_PX, round(img.height * ANCHO_MAXIMO_SELLO_PX / img.width)),
                         Image.LANCZOS)
    if fondo_blanco:
        # Se recorta al borde exterior y se deja opaco (el blanco tapa el dibujo de abajo).
        fondo = Image.new("RGBA", img.size, (255, 255, 255, 255))
        img = Image.alpha_composite(fondo, img)
        gris = img.convert("L")
        papel = _percentil(gris.histogram(), 0.30, desde_claro=True)
        caja = gris.point(lambda v: 255 if v < papel - 40 else 0).getbbox()
        if caja is None:
            raise ValueError("no se detectó el sello")
        return img.crop(caja)
    if img.getchannel("A").getextrema()[0] <= 250:
        alfa = img.getchannel("A")             # ya trae transparencia
    else:
        r, g, b, _ = img.split()
        minimo = ImageChops.darker(ImageChops.darker(r, g), b)
        papel = _percentil(img.convert("L").histogram(), 0.30, desde_claro=True)
        limite = papel - 20                       # más claro que esto: papel
        tinta = _percentil(minimo.histogram(), 0.05, desde_claro=False)
        if tinta >= limite:
            raise ValueError("no se detectó el sello")
        rango = limite - tinta
        tabla_alfa = [0 if m >= limite else min(255, round((limite - m) * 255 / rango)) for m in range(256)]
        origen = img.tobytes()
        destino = bytearray(len(origen))
        for i, m in enumerate(minimo.tobytes()):
            a = tabla_alfa[m]
            if a:
                j = 4 * i
                k = 255 / a
                for c in range(3):
                    destino[j + c] = max(0, min(255, round(papel - (papel - origen[j + c]) * k)))
                destino[j + 3] = a
        img = Image.frombytes("RGBA", img.size, bytes(destino))
        alfa = img.getchannel("A")
    caja = alfa.point(lambda v: 0 if v < 25 else 255).getbbox()
    if caja is None:
        raise ValueError("no se detectó el sello")
    m = 4
    return img.crop((max(caja[0] - m, 0), max(caja[1] - m, 0),
                     min(caja[2] + m, img.width), min(caja[3] + m, img.height)))


def buscar_sellos(carpeta_firmas: Path) -> dict[str, Path]:
    """Sellos disponibles: {tipo: archivo}, en firmas\\sellos o en firmas (nombre con SELLO)."""
    carpeta = carpeta_firmas / CARPETA_SELLOS
    carpeta.mkdir(parents=True, exist_ok=True)
    candidatos = [p for p in sorted(carpeta.iterdir()) if p.is_file() and p.suffix.lower() in EXTENSIONES_IMAGEN]
    candidatos += [p for p in sorted(carpeta_firmas.iterdir()) if es_archivo_sello(p)]
    encontrados: dict[str, Path] = {}
    for p in candidatos:
        nombre = sin_tildes(normalizar(decodificar_nombre(p.stem)))
        for tipo, (claves, *_) in SELLOS.items():
            if tipo not in encontrados and any(c in nombre for c in claves):
                encontrados[tipo] = p
                break
    return encontrados


def es_archivo_sello(p: Path) -> bool:
    return (p.is_file() and p.suffix.lower() in EXTENSIONES_IMAGEN
            and sin_tildes(normalizar(p.stem)).startswith("SELLO"))


class RegistroFirmas:
    """Encuentra la firma de cada persona en la carpeta de firmas.

    Reglas, en orden:
      1. equivalencias.txt:  "A. CALLUPE = Alex Callupe.png"  o  "JQ = J. QUISPE"
      2. archivo cuyo nombre coincide exactamente con la persona
      3. archivo con la misma inicial y el mismo apellido:
         "C. COICA" -> "Christopher Coica.jpg", "Firma de Carlos Coica.png"
    """

    def __init__(self, carpeta: Path):
        self.carpeta = carpeta
        self.archivos = sorted(p for p in carpeta.iterdir()
                               if p.is_file() and p.suffix.lower() in EXTENSIONES_IMAGEN
                               and not es_archivo_sello(p))
        self.sellos = buscar_sellos(carpeta)
        self.equivalencias = self._leer_equivalencias(carpeta / ARCHIVO_EQUIVALENCIAS)
        self._busquedas: dict[str, Path | None] = {}
        self._imagenes: dict[Path, Image.Image] = {}
        self._lectores: dict[Path, ImageReader] = {}

    @staticmethod
    def _leer_equivalencias(ruta: Path) -> dict[str, str]:
        if not ruta.exists():
            return {}
        datos = {}
        for linea in ruta.read_text(encoding="utf-8-sig").splitlines():
            linea = linea.split("#", 1)[0].strip()
            if "=" in linea:
                clave, valor = (s.strip() for s in linea.split("=", 1))
                if clave and valor:
                    datos[normalizar(clave)] = valor
        return datos

    def personas_por_iniciales(self) -> dict[str, str]:
        """Equivalencias del tipo 'JQ = J. QUISPE' (claves de 2-3 letras)."""
        return {k: normalizar(v) for k, v in self.equivalencias.items() if re.fullmatch(r"[A-ZÑ]{2,3}", k)}

    def buscar(self, persona: str) -> Path | None:
        if persona not in self._busquedas:
            self._busquedas[persona] = self._buscar(persona)
        return self._busquedas[persona]

    def _buscar(self, persona: str) -> Path | None:
        objetivo = self.equivalencias.get(normalizar(persona), persona)
        directo = self.carpeta / objetivo
        if directo.is_file():
            return directo
        exactos = [p for p in self.archivos if palabras_de(p.stem) == palabras_de(objetivo)]
        if exactos:
            return exactos[0]
        clave = clave_persona(objetivo)
        if clave is None:
            return None
        inicial, apellido = clave
        candidatos = [p for p in self.archivos
                      if (pal := palabras_de(p.stem)) and len(pal) >= 2
                      and pal[0][0] == inicial and apellido in pal[1:]]
        distintos = {p.read_bytes() for p in candidatos}
        if len(distintos) > 1:
            CONSOLA.aviso(f"varias firmas posibles para {persona}: {', '.join(p.name for p in candidatos)}; "
                          f"se usa {candidatos[0].name} (defina cuál en {ARCHIVO_EQUIVALENCIAS})")
        return candidatos[0] if candidatos else None

    def imagen(self, ruta: Path) -> Image.Image:
        if ruta not in self._imagenes:
            tipo = next((t for t, r in self.sellos.items() if r == ruta), None)
            if tipo is None:
                self._imagenes[ruta] = limpiar_firma(ruta)
            else:
                self._imagenes[ruta] = limpiar_sello(ruta, fondo_blanco=SELLOS[tipo][3])
        return self._imagenes[ruta]

    def lector(self, ruta: Path) -> ImageReader:
        if ruta not in self._lectores:
            self._lectores[ruta] = ImageReader(self.imagen(ruta))
        return self._lectores[ruta]


# -----------------------------------------------------------------------------
#  Geometría y lectura de la página
# -----------------------------------------------------------------------------
@dataclass(frozen=True)
class Caja:
    x0: float
    top: float
    x1: float
    bottom: float

    @property
    def ancho(self) -> float:
        return self.x1 - self.x0

    @property
    def alto(self) -> float:
        return self.bottom - self.top

    @property
    def cx(self) -> float:
        return (self.x0 + self.x1) / 2

    @property
    def cy(self) -> float:
        return (self.top + self.bottom) / 2


@dataclass
class Casilla:
    """Lugar donde debe ir una firma."""
    pagina: int
    zona: str             # "cajetín" o "revisión"
    etiqueta: str         # cargo o columna
    persona: str
    hueco: Caja           # espacio disponible
    alto_max: float
    anclar_abajo: bool = False   # True: la firma se apoya en el borde inferior del hueco

    def ubicar(self, ancho_img: int, alto_img: int) -> Caja:
        """Caja final de la firma, conservando proporción, dentro del hueco."""
        proporcion = ancho_img / alto_img
        alto = self.alto_max
        ancho = alto * proporcion
        if ancho > self.hueco.ancho:
            ancho, alto = self.hueco.ancho, self.hueco.ancho / proporcion
        cx = self.hueco.cx
        if self.anclar_abajo:
            return Caja(cx - ancho / 2, self.hueco.bottom - alto, cx + ancho / 2, self.hueco.bottom)
        cy = self.hueco.cy
        return Caja(cx - ancho / 2, cy - alto / 2, cx + ancho / 2, cy + alto / 2)


@dataclass
class Palabra:
    texto: str
    caja: Caja


class Pagina:
    """Texto y líneas de grilla de una página."""

    def __init__(self, numero: int, pagina):
        self.numero = numero
        self.pdf = pagina
        self.palabras = [
            Palabra(normalizar(w["text"]), Caja(w["x0"], w["top"], w["x1"], w["bottom"]))
            for w in pagina.extract_words(keep_blank_chars=True, x_tolerance=2)
        ]
        bordes = pagina.edges
        self.horizontales = [e for e in bordes if e["orientation"] == "h" and e["x1"] - e["x0"] >= LARGO_MINIMO_LINEA]
        self.verticales = [e for e in bordes if e["orientation"] == "v" and e["bottom"] - e["top"] >= LARGO_MINIMO_LINEA]

    def buscar(self, texto: str) -> list[Palabra]:
        return [p for p in self.palabras if p.texto == texto]

    def en_linea(self, y: float) -> list[Palabra]:
        return [p for p in self.palabras if abs(p.caja.cy - y) < TOLERANCIA_LINEA]

    def limites_fila(self, x: float, y: float, alto_defecto: float) -> tuple[float, float]:
        """Líneas horizontales inmediatamente encima y debajo del punto (x, y)."""
        ys = [e["top"] for e in self.horizontales if e["x0"] - 0.5 <= x <= e["x1"] + 0.5]
        arriba = [t for t in ys if t < y - 1]
        abajo = [t for t in ys if t > y + 1]
        return (max(arriba) if arriba else y - alto_defecto / 2,
                min(abajo) if abajo else y + alto_defecto / 2)

    def columna(self, x: float, y: float) -> Caja | None:
        """Celda vertical (entre dos líneas) que contiene el punto (x, y)."""
        cruzan = [e for e in self.verticales if e["top"] - 1 <= y <= e["bottom"] + 1]
        izq = [e for e in cruzan if e["x0"] < x]
        der = [e for e in cruzan if e["x0"] > x]
        if not izq or not der:
            return None
        a = max(izq, key=lambda e: e["x0"])
        b = min(der, key=lambda e: e["x0"])
        return Caja(a["x0"], min(a["top"], b["top"]), b["x0"], max(a["bottom"], b["bottom"]))


# -----------------------------------------------------------------------------
#  Detección de casillas
# -----------------------------------------------------------------------------
def casillas_cajetin(pag: Pagina) -> list[Casilla]:
    """Cajetín de responsables: firma junto al nombre (lado según LADO_FIRMA_CAJETIN)."""
    casillas = []
    for cargo in CARGOS:
        for etiqueta in pag.buscar(cargo):
            derecha = [p for p in pag.en_linea(etiqueta.caja.cy)
                       if etiqueta.caja.x1 < p.caja.x0 < etiqueta.caja.x1 + 90 and p.texto not in CELDA_VACIA]
            if not derecha:
                continue
            nombre = min(derecha, key=lambda p: p.caja.x0)
            arriba, abajo = pag.limites_fila(nombre.caja.x0, nombre.caja.cy, alto_defecto=28.35)
            alto = min(ALTO_FIRMA_CAJETIN, FRACCION_FILA_CAJETIN * (abajo - arriba))
            if LADO_FIRMA_CAJETIN == "izquierda":
                x0 = etiqueta.caja.x1 + MARGEN_CAJETIN
                x1 = nombre.caja.x0 - MARGEN_CAJETIN
            else:
                x0, x1 = _hueco_derecha_del_nombre(pag, nombre)
                # centrada en la línea base del nombre, como una firma a mano
                medio = min(nombre.caja.bottom - arriba, abajo - nombre.caja.bottom)
                arriba, abajo = nombre.caja.bottom - medio, nombre.caja.bottom + medio
            hueco = Caja(x0, arriba, x1, abajo)
            casillas.append(Casilla(pag.numero, "cajetín", cargo, nombre.texto, hueco, alto))
    return casillas


def _hueco_derecha_del_nombre(pag: Pagina, nombre: Palabra) -> tuple[float, float]:
    """Espacio entre el final del nombre y la fecha.

    Llega hasta la línea de la columna y puede cruzarla un poco si antes de la
    fecha queda espacio libre. Con nombres largos, la firma pisa el final del nombre.
    """
    celda = pag.columna(nombre.caja.cx, nombre.caja.cy)
    siguientes = [p for p in pag.en_linea(nombre.caja.cy) if p.caja.x0 > nombre.caja.x1 + 0.5]
    tope = min((p.caja.x0 for p in siguientes), default=nombre.caja.x1 + 40) - MARGEN_CAJETIN
    x1 = min(celda.x1 + 2, tope) if celda else tope
    x0 = nombre.caja.x1 + MARGEN_CAJETIN
    if x1 - x0 < ANCHO_MINIMO_CAJETIN:
        x0 = x1 - ANCHO_MINIMO_CAJETIN
    return x0, x1


def casillas_revision(pag: Pagina, por_iniciales: dict[str, str]) -> tuple[list[Casilla], list[str]]:
    """Tabla de revisiones: firma la revisión más reciente (POR, REV, ING, APRO).

    Si encima de esa revisión hay una fila vacía, la firma va en esa fila;
    si la revisión ocupa la primera fila, va encima del borde de la tabla.
    """
    cabecera_por = [p for p in pag.buscar("POR") if any(q.texto == "FECHA" for q in pag.en_linea(p.caja.cy))]
    if not cabecera_por:
        return [], ["no se encontró la tabla de revisiones"]
    y_cabecera = cabecera_por[0].caja.cy
    cabecera = {p.texto: p for p in pag.en_linea(y_cabecera) if p.texto in COLUMNAS_REVISION + ("NO",)}
    columnas = {k: pag.columna(p.caja.cx, p.caja.cy) for k, p in cabecera.items()}

    col_no = columnas.get("NO")
    if col_no is None:
        return [], ["no se encontró la columna 'No' de la tabla de revisiones"]
    numeros = sorted((p for p in pag.palabras
                      if col_no.x0 < p.caja.cx < col_no.x1 and col_no.top < p.caja.cy < y_cabecera - TOLERANCIA_LINEA),
                     key=lambda p: p.caja.top)
    ultima = next((p for p in numeros if p.texto not in CELDA_VACIA), None)
    if ultima is None:
        return [], ["la tabla de revisiones está vacía"]

    casillas, avisos = [], []
    for nombre_col in COLUMNAS_REVISION:
        col = columnas.get(nombre_col)
        if col is None:
            avisos.append(f"columna {nombre_col} no encontrada")
            continue
        celda = [p for p in pag.en_linea(ultima.caja.cy) if col.x0 < p.caja.cx < col.x1]
        iniciales = celda[0].texto if celda else ""
        if iniciales in CELDA_VACIA:
            continue
        persona = por_iniciales.get(iniciales)
        etiqueta = f"{nombre_col} rev {ultima.texto}"
        if persona is None:
            avisos.append(f"{etiqueta}: iniciales '{iniciales}' sin persona asociada")
            continue

        ancho = col.ancho * FRACCION_COLUMNA_REVISION
        arriba_fila, _ = pag.limites_fila(col.cx, ultima.caja.cy, alto_defecto=14.17)
        if arriba_fila - col.top > 2:      # hay una fila encima: firmar dentro de ella
            arriba_ant, _ = pag.limites_fila(col.cx, arriba_fila - 2, alto_defecto=14.17)
            arriba_ant = max(arriba_ant, col.top)
            hueco = Caja(col.cx - ancho / 2, arriba_ant, col.cx + ancho / 2, arriba_fila)
            alto = min(ALTO_FIRMA_REVISION, FRACCION_FILA_REVISION * hueco.alto)
            casillas.append(Casilla(pag.numero, "revisión", etiqueta, persona, hueco, alto))
        else:                              # primera fila: firmar sobre la tabla
            base = col.top - SEPARACION_SOBRE_TABLA
            hueco = Caja(col.cx - ancho / 2, base - ALTO_FIRMA_REVISION, col.cx + ancho / 2, base)
            casillas.append(Casilla(pag.numero, "revisión", etiqueta, persona, hueco,
                                    ALTO_FIRMA_REVISION, anclar_abajo=True))
    return casillas, avisos


def _obstaculos(pag: Pagina, arriba: float, abajo: float) -> list[tuple[float, float, float, float, float]]:
    """Texto, líneas e imágenes de una franja: (x0, top, x1, bottom, peso)."""
    obst = []
    for c in pag.pdf.chars:
        if c["bottom"] > arriba and c["top"] < abajo:
            obst.append((c["x0"], c["top"], c["x1"], c["bottom"], 5.0))
    for e in pag.pdf.edges:
        if e["bottom"] > arriba and e["top"] < abajo:
            obst.append((e["x0"] - 0.5, e["top"] - 0.5, e["x1"] + 0.5, e["bottom"] + 0.5, 1.0))
    for i in pag.pdf.images:
        if i["bottom"] > arriba and i["top"] < abajo:
            obst.append((i["x0"], i["top"], i["x1"], i["bottom"], 1.0))
    return obst


def _choques(caja: Caja, obst) -> float:
    total = 0.0
    for x0, t, x1, b, peso in obst:
        w = min(x1, caja.x1) - max(x0, caja.x0)
        h = min(b, caja.bottom) - max(t, caja.top)
        if w > 0 and h > 0:
            total += peso * max(w * h, w, h)
    return total


def ubicar_sellos(pag: Pagina, pedidos: list[tuple[str, Path, Image.Image]]) -> list[tuple[str, Path, Caja]]:
    """Sellos en la franja sobre el cajetín.

    Cada sello se prueba desde su lado preferido (SELLOS) y se usa la primera
    posición sin texto ni dibujo debajo; si no hay ninguna libre, la que menos tapa.
    """
    referencia = next((p for cargo in CARGOS for p in pag.buscar(cargo)), None)
    if referencia is None or not pedidos:
        return []
    tope, _ = pag.limites_fila(referencia.caja.x0, referencia.caja.cy, alto_defecto=28.35)
    linea = max((e for e in pag.horizontales if abs(e["top"] - tope) < 1),
                key=lambda e: e["x1"] - e["x0"], default=None)
    izquierda, derecha = (linea["x0"], linea["x1"]) if linea else (0.0, float(pag.pdf.width))
    alto_max = max(SELLOS[t][1] for t, _, _ in pedidos)
    obst = _obstaculos(pag, tope - SEPARACION_SELLO - alto_max, tope - SEPARACION_SELLO)
    colocados = []
    for tipo, archivo, img in pedidos:
        _, alto, ancho_max, _, desde = SELLOS[tipo]
        ancho = alto * img.width / img.height
        if ancho > ancho_max:
            ancho, alto = ancho_max, ancho_max * img.height / img.width
        y1 = tope - SEPARACION_SELLO
        mejor = None
        xs, x_fin = izquierda + MARGEN_SELLO, derecha - MARGEN_SELLO - ancho
        paso = PASO_BUSQUEDA_SELLO
        if desde == "derecha":
            xs, x_fin, paso = x_fin, xs, -paso
        x = xs
        while (x <= x_fin) if paso > 0 else (x >= x_fin):
            caja = Caja(x, y1 - alto, x + ancho, y1)
            puntos = _choques(caja, obst)
            if mejor is None or puntos < mejor[0]:
                mejor = (puntos, caja)
            if puntos == 0:
                break
            x += paso
        if mejor is None:
            continue
        caja = mejor[1]
        colocados.append((tipo, archivo, caja))
        obst.append((caja.x0 - MARGEN_SELLO, caja.top, caja.x1 + MARGEN_SELLO, caja.bottom, 1000.0))
    return colocados


# -----------------------------------------------------------------------------
#  Firma de un PDF
# -----------------------------------------------------------------------------
@dataclass
class Opciones:
    solo_cajetin: bool = False
    simular: bool = False
    personas: set[str] | None = None
    sellos: dict[str, str] | None = None   # tipo -> "si" / "no" / "preguntar" (None: se pregunta)


class Informe:
    CAMPOS = ("plano", "pagina", "zona", "casilla", "persona", "archivo_firma", "estado")

    def __init__(self):
        self.filas: list[dict] = []

    def agregar(self, plano: str, estado: str, casilla: Casilla | None = None,
                archivo: Path | None = None, pagina: int | None = None):
        numero = casilla.pagina if casilla else pagina
        self.filas.append({
            "plano": plano,
            "pagina": numero + 1 if numero is not None else "",
            "zona": casilla.zona if casilla else "",
            "casilla": casilla.etiqueta if casilla else "",
            "persona": casilla.persona if casilla else "",
            "archivo_firma": archivo.name if archivo else "",
            "estado": estado,
        })

    def guardar(self, ruta: Path):
        ruta.parent.mkdir(parents=True, exist_ok=True)
        with open(ruta, "w", newline="", encoding="utf-8-sig") as f:   # utf-8-sig: Excel lee bien las tildes
            escritor = csv.DictWriter(f, fieldnames=self.CAMPOS, delimiter=";")
            escritor.writeheader()
            escritor.writerows(self.filas)


def detectar(entrada: Path, firmas: RegistroFirmas, op: Opciones, informe: Informe,
             sellos: tuple[str, ...] = ()) -> dict[int, list[tuple[Casilla, Path, Caja]]]:
    """Devuelve, por página, las firmas y sellos a estampar: (casilla, archivo, caja)."""
    plan: dict[int, list[tuple[Casilla, Path, Caja]]] = {}
    with pdfplumber.open(entrada) as pdf:
        for numero, pagina_pdf in enumerate(pdf.pages):
            pag = Pagina(numero, pagina_pdf)
            casillas = casillas_cajetin(pag)
            if not casillas:
                CONSOLA.aviso(f"{entrada.name} pág {numero + 1}: sin cajetín de responsables")
                informe.agregar(entrada.name, "sin cajetín", pagina=numero)
                continue
            if not op.solo_cajetin:
                por_iniciales = {iniciales_de(c.persona): c.persona for c in casillas}
                por_iniciales.update(firmas.personas_por_iniciales())
                revision, avisos = casillas_revision(pag, por_iniciales)
                casillas += revision
                for aviso in avisos:
                    CONSOLA.aviso(f"{entrada.name} pág {numero + 1}: {aviso}")
                    informe.agregar(entrada.name, f"aviso: {aviso}", pagina=numero)
            if op.personas is not None:
                casillas = [c for c in casillas if c.persona in op.personas]

            for c in casillas:
                archivo = firmas.buscar(c.persona)
                if archivo is None:
                    informe.agregar(entrada.name, "falta firma", c)
                    continue
                try:
                    img = firmas.imagen(archivo)
                except Exception as e:
                    CONSOLA.error(f"imagen {archivo.name}: {e}")
                    informe.agregar(entrada.name, f"imagen inválida: {e}", c, archivo)
                    continue
                caja = c.ubicar(*img.size)
                plan.setdefault(numero, []).append((c, archivo, caja))
                informe.agregar(entrada.name, "simulado" if op.simular else "firmado", c, archivo)

            pedidos = []
            for tipo in (t for t in ORDEN_SELLOS if t in sellos):
                archivo = firmas.sellos[tipo]
                try:
                    pedidos.append((tipo, archivo, firmas.imagen(archivo)))
                except Exception as e:
                    CONSOLA.error(f"sello {archivo.name}: {e}")
            for tipo, archivo, caja in ubicar_sellos(pag, pedidos):
                c = Casilla(numero, "sello", tipo, "", caja, caja.alto)
                plan.setdefault(numero, []).append((c, archivo, caja))
                informe.agregar(entrada.name, "simulado" if op.simular else "sellado", c, archivo)
    return plan


def estampar(entrada: Path, salida: Path, plan: dict[int, list[tuple[Casilla, Path, Caja]]], firmas: RegistroFirmas):
    """Agrega las firmas como una capa sobre cada página; el resto no se toca."""
    lector = PdfReader(str(entrada))
    escritor = PdfWriter(clone_from=lector)
    for numero, firmas_pagina in plan.items():
        pagina = escritor.pages[numero]
        mb = pagina.mediabox
        ancho, alto = float(mb.width), float(mb.height)
        movibles = [e for e in firmas_pagina if SELLOS_MOVIBLES and e[0].zona == "sello"]
        fijas = [e for e in firmas_pagina if e not in movibles]
        for casilla, archivo, caja in movibles:
            _anotacion_sello(escritor, numero, casilla, firmas.lector(archivo), caja, alto, mb)
        if not fijas:
            continue
        buffer = io.BytesIO()
        lienzo = canvas.Canvas(buffer, pagesize=(ancho, alto))
        for _, archivo, caja in fijas:
            lienzo.drawImage(firmas.lector(archivo), caja.x0, alto - caja.bottom,
                             caja.ancho, caja.alto, mask="auto")
        lienzo.save()
        capa = PdfReader(buffer).pages[0]
        if float(mb.left) or float(mb.bottom):
            capa.add_transformation(Transformation().translate(float(mb.left), float(mb.bottom)))
        pagina.merge_page(capa)
    salida.parent.mkdir(parents=True, exist_ok=True)
    with open(salida, "wb") as f:
        escritor.write(f)


def _anotacion_sello(escritor: PdfWriter, numero: int, casilla: Casilla, imagen: ImageReader,
                     caja: Caja, alto_pagina: float, mb):
    """Sello como anotación tipo "sello" (stamp): se ve e imprime como parte del
    plano, y en Adobe Acrobat/Reader, Bluebeam o Foxit se puede arrastrar."""
    buffer = io.BytesIO()
    lienzo = canvas.Canvas(buffer, pagesize=(caja.ancho, caja.alto))
    lienzo.drawImage(imagen, 0, 0, caja.ancho, caja.alto, mask="auto")
    lienzo.save()
    origen = PdfReader(buffer).pages[0]
    apariencia = StreamObject()
    apariencia.set_data(origen.get_contents().get_data())
    apariencia.update({
        NameObject("/Type"): NameObject("/XObject"),
        NameObject("/Subtype"): NameObject("/Form"),
        NameObject("/BBox"): ArrayObject([FloatObject(0), FloatObject(0),
                                          FloatObject(caja.ancho), FloatObject(caja.alto)]),
        NameObject("/Resources"): origen["/Resources"].clone(escritor),
    })
    x0, y0 = float(mb.left) + caja.x0, float(mb.bottom) + alto_pagina - caja.bottom
    nombre = "Sello CIP" if casilla.etiqueta == "CIP" else "Sello de revisión del cliente"
    anotacion = DictionaryObject({
        NameObject("/Type"): NameObject("/Annot"),
        NameObject("/Subtype"): NameObject("/Stamp"),
        NameObject("/Rect"): ArrayObject([FloatObject(x0), FloatObject(y0),
                                          FloatObject(x0 + caja.ancho), FloatObject(y0 + caja.alto)]),
        NameObject("/AP"): DictionaryObject({NameObject("/N"): escritor._add_object(apariencia)}),
        NameObject("/F"): NumberObject(4),                     # se imprime
        NameObject("/T"): TextStringObject("Firmador"),
        NameObject("/Contents"): TextStringObject(nombre),
        NameObject("/Subj"): TextStringObject(nombre),
    })
    escritor.add_annotation(numero, anotacion)


def lamina_de_firmas(firmas: RegistroFirmas, destino: Path):
    """Imagen con todas las firmas ya limpias, para revisarlas de un vistazo."""
    filas = []
    for archivo in firmas.archivos:
        try:
            filas.append((archivo, firmas.imagen(archivo)))
        except Exception:
            filas.append((archivo, None))
    if not filas:
        return
    celda_w, celda_h, texto_w = 320, 110, 330
    hoja = Image.new("RGB", (texto_w + celda_w + 20, celda_h * len(filas) + 10), "white")
    dibujo = ImageDraw.Draw(hoja)
    for i, (archivo, img) in enumerate(filas):
        y = 5 + i * celda_h
        clave = clave_persona(archivo.stem)
        cajetin = f"{clave[0]}. {clave[1]}" if clave else "(sin apellido)"
        dibujo.text((10, y + 35), sin_tildes(decodificar_nombre(archivo.name)), fill="black")
        dibujo.text((10, y + 55), f"cajetin: {sin_tildes(cajetin)}", fill=(90, 90, 90))
        dibujo.rectangle((texto_w, y + 5, texto_w + celda_w, y + celda_h - 5), outline=(210, 210, 210))
        if img is None:
            dibujo.text((texto_w + 10, y + 45), "ERROR: no se pudo leer", fill="red")
            continue
        miniatura = img.copy()
        miniatura.thumbnail((celda_w - 10, celda_h - 15))
        hoja.paste(miniatura, (texto_w + 5, y + 8), miniatura)
    destino.parent.mkdir(parents=True, exist_ok=True)
    hoja.save(destino)


# -----------------------------------------------------------------------------
#  Consola: colores, barra de progreso animada y mensajes
# -----------------------------------------------------------------------------
LOGO = r"""
 ███████╗██╗██████╗ ███╗   ███╗ █████╗ ██████╗  ██████╗ ██████╗
 ██╔════╝██║██╔══██╗████╗ ████║██╔══██╗██╔══██╗██╔═══██╗██╔══██╗
 █████╗  ██║██████╔╝██╔████╔██║███████║██║  ██║██║   ██║██████╔╝
 ██╔══╝  ██║██╔══██╗██║╚██╔╝██║██╔══██║██║  ██║██║   ██║██╔══██╗
 ██║     ██║██║  ██║██║ ╚═╝ ██║██║  ██║██████╔╝╚██████╔╝██║  ██║
 ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝  ╚═╝╚═════╝  ╚═════╝ ╚═╝  ╚═╝""".strip("\n")


def _mmss(segundos: float) -> str:
    segundos = int(segundos)
    return f"{segundos // 60:02d}:{segundos % 60:02d}"


class Consola:
    """Salida en pantalla: colores, barra de progreso animada y mensajes con etiqueta."""
    ESTILOS = {"cian": "96", "azul": "94", "verde": "92", "amarillo": "93", "rojo": "91",
               "gris": "90", "blanco": "97", "magenta": "95", "negrita": "1"}
    GIRO = "░▒▓█▓▒"

    def __init__(self):
        self.interactiva = sys.stdout.isatty()
        self.ansi = self.interactiva and self._activar_ansi()
        self._lock = threading.RLock()
        self._barra: dict | None = None
        self._cuadro = 0
        self._en_pausa = False

    @staticmethod
    def _activar_ansi() -> bool:
        if os.name != "nt":
            return True
        try:
            import ctypes
            k = ctypes.windll.kernel32  # type: ignore[attr-defined]
            h = k.GetStdHandle(-11)
            modo = ctypes.c_uint32()
            if not k.GetConsoleMode(h, ctypes.byref(modo)):
                return False
            return bool(k.SetConsoleMode(h, modo.value | 0x0004))   # colores ANSI
        except Exception:
            return False

    def c(self, texto: str, *estilos: str) -> str:
        if not self.ansi or not estilos:
            return texto
        return f"\x1b[{';'.join(self.ESTILOS[e] for e in estilos)}m{texto}\x1b[0m"

    def _ancho(self) -> int:
        return max(50, shutil.get_terminal_size((100, 30)).columns - 1)

    def _limpiar_linea(self):
        sys.stdout.write("\r\x1b[2K" if self.ansi else "\r" + " " * self._ancho() + "\r")

    def _pausa_breve(self, segundos: float):
        if self.interactiva:
            time.sleep(segundos)

    # --- mensajes -------------------------------------------------------------
    def escribir(self, texto: str = ""):
        with self._lock:
            barra_visible = self._barra is not None and self.interactiva and not self._en_pausa
            if barra_visible:
                self._limpiar_linea()
            print(texto, flush=True)
            if barra_visible:
                self._dibujar()

    def _etiqueta(self, marca: str, color: str, texto: str, sangria: str = " "):
        self.escribir(f"{sangria}{self.c(f'[{marca}]', color, 'negrita')} {texto}")

    def ok(self, texto: str, sangria: str = " "):
        self._etiqueta(" OK ", "verde", texto, sangria)

    def info(self, texto: str, sangria: str = " "):
        self._etiqueta(" >> ", "cian", texto, sangria)

    def aviso(self, texto: str, sangria: str = " "):
        self._etiqueta(" !! ", "amarillo", texto, sangria)

    def error(self, texto: str, sangria: str = " "):
        self._etiqueta("ERROR", "rojo", texto, sangria)

    def titulo(self, texto: str):
        ancho = min(self._ancho(), 78)
        relleno = max(ancho - len(texto) - 6, 4)
        izq = relleno // 2
        self.escribir("\n " + self.c("═" * izq + f"╡ {texto} ╞" + "═" * (relleno - izq), "cian"))

    def portada(self, version: str):
        if self.ansi:
            sys.stdout.write("\x1b[2J\x1b[H")
        colores = ("cian", "cian", "azul", "azul", "magenta", "magenta")
        for linea, color in zip(LOGO.splitlines(), colores):
            self.escribir(" " + self.c(linea, color, "negrita"))
            self._pausa_breve(0.04)
        self.escribir(self.c(f"  P L A N O S   ·   firma automática de cajetín, revisiones y sellos   ·   {version}",
                             "gris"))
        self.escribir()

    def paso(self, texto: str, valor: str, color: str = "verde", marca: str = " OK "):
        """Línea de arranque: [ OK ] Texto ............ valor"""
        puntos = "." * max(3, 28 - len(texto))
        self._pausa_breve(0.07)
        self.escribir(f" {self.c(f'[{marca}]', color, 'negrita')} {texto} {self.c(puntos, 'gris')} "
                      f"{self.c(valor, 'blanco')}")

    # --- barra de progreso ----------------------------------------------------
    def barra_inicio(self, total: int):
        with self._lock:
            self._barra = {"total": max(total, 1), "valor": 0.0, "texto": "", "inicio": time.monotonic()}
        if self.interactiva:
            threading.Thread(target=self._animar, daemon=True).start()

    def barra(self, valor: float, texto: str):
        with self._lock:
            if self._barra is None:
                return
            self._barra["valor"], self._barra["texto"] = valor, texto
            if self.interactiva and not self._en_pausa:
                self._dibujar()

    def barra_fin(self):
        with self._lock:
            if self._barra is not None and self.interactiva:
                self._barra["valor"] = self._barra["total"]
                self._barra["texto"] = "listo"
                self._dibujar()
                sys.stdout.write("\n")
                sys.stdout.flush()
            self._barra = None

    def _animar(self):
        while True:
            time.sleep(0.12)
            with self._lock:
                if self._barra is None:
                    return
                if not self._en_pausa:
                    self._cuadro += 1
                    self._dibujar()

    def _dibujar(self):
        b = self._barra
        ancho = self._ancho()
        fraccion = min(1.0, b["valor"] / b["total"])
        transcurrido = time.monotonic() - b["inicio"]
        largo = max(12, min(36, ancho - 62))
        llenos = int(fraccion * largo)
        frente = "" if llenos >= largo else self.GIRO[self._cuadro % len(self.GIRO)]
        vacios = largo - llenos - len(frente)
        resto = ""
        if 0.03 < fraccion < 1:
            resto = f" · faltan {_mmss(transcurrido / fraccion * (1 - fraccion))}"
        hechos = min(int(b["valor"] + 1e-9), b["total"])
        izquierda = f" [{'█' * llenos}{frente}{'·' * vacios}] {fraccion * 100:5.1f}%  {hechos}/{b['total']}  "
        tiempo = f"{_mmss(transcurrido)}{resto}  "
        texto = b["texto"][: max(0, ancho - len(izquierda) - len(tiempo) - 1)]
        linea = (" " + self.c("[", "gris") + self.c("█" * llenos, "cian") + self.c(frente, "azul")
                 + self.c("·" * vacios, "gris") + self.c("]", "gris")
                 + self.c(f" {fraccion * 100:5.1f}%", "blanco", "negrita") + f"  {hechos}/{b['total']}  "
                 + self.c(tiempo, "gris") + self.c(texto, "cian"))
        self._limpiar_linea()
        sys.stdout.write(linea)
        sys.stdout.flush()

    @contextmanager
    def pausa(self):
        """Detiene la animación mientras se pide algo por teclado."""
        with self._lock:
            self._en_pausa = True
            if self._barra is not None and self.interactiva:
                self._limpiar_linea()
                sys.stdout.flush()
        try:
            yield
        finally:
            with self._lock:
                self._en_pausa = False
                if self._barra is not None and self.interactiva:
                    self._dibujar()


CONSOLA = Consola()
VERSION = "v5"


# -----------------------------------------------------------------------------
#  Programa principal
# -----------------------------------------------------------------------------
def recolectar(rutas: list[str], excluir: Path) -> list[tuple[Path, Path]]:
    """(pdf, nombre para la salida). De una carpeta toma solo los PDF que están
    directamente en ella; las subcarpetas no se revisan."""
    pdfs = []
    for texto in rutas:
        ruta = Path(texto)
        if ruta.is_dir():
            if ruta.resolve() == excluir:
                CONSOLA.aviso(f"se ignora la carpeta de salida: {ruta}")
                continue
            internos = 0
            for p in sorted(ruta.iterdir(), key=lambda x: x.name.lower()):
                if p.is_file() and p.suffix.lower() == ".pdf" and not p.stem.endswith("_firmado"):
                    pdfs.append((p, Path(p.name)))
                elif p.is_dir() and p.resolve() != excluir:
                    internos += sum(1 for q in p.rglob("*.pdf"))
            if internos:
                CONSOLA.info(f"{internos} PDF en subcarpetas de {ruta.name} no se firman (solo la carpeta principal)")
        elif ruta.is_file() and ruta.suffix.lower() == ".pdf":
            pdfs.append((ruta, Path(ruta.name)))
        else:
            CONSOLA.aviso(f"se ignora {texto}")
    return pdfs


def abrir_carpeta(ruta: Path):
    if os.name == "nt":
        os.startfile(ruta)  # type: ignore[attr-defined]


def rutas_de_texto(linea: str) -> list[str]:
    """Rutas arrastradas o pegadas en la consola.

    Windows pone entre comillas las rutas con espacios: "C:\\a b\\x.pdf" C:\\c.pdf
    Una ruta pegada sin comillas (con espacios) se acepta si existe tal cual.
    """
    linea = linea.strip()
    if not linea:
        return []
    if Path(linea.strip('"')).exists():
        return [linea.strip('"')]
    return [a or b for a, b in re.findall(r'"([^"]+)"|(\S+)', linea)]


def preguntar(texto: str, opciones: str, defecto: str) -> str:
    """Pregunta en la consola; devuelve la letra elegida (sin consola: el defecto)."""
    with CONSOLA.pausa():
        while True:
            try:
                r = input(texto).strip().upper()[:1]
            except (EOFError, KeyboardInterrupt):
                print()
                return defecto
            if not r:
                return defecto
            if r in opciones:
                return r
            print(f"  Responda {' / '.join(opciones)}.")


def _boton(letra: str, texto: str) -> str:
    return f"{CONSOLA.c(f'[{letra}]', 'cian', 'negrita')} {texto}"


def elegir_sellos(firmas: RegistroFirmas, op: Opciones, cantidad: int) -> dict[str, str]:
    """Para cada sello disponible: "si", "no" o "preguntar" (plano por plano)."""
    elegidos = dict(op.sellos or {})
    modos = {}
    for tipo in ORDEN_SELLOS[::-1]:
        archivo = firmas.sellos.get(tipo)
        if archivo is None:
            continue
        if tipo in elegidos:
            modos[tipo] = elegidos[tipo]
            continue
        nombre = "sello CIP" if tipo == "CIP" else "sello de revisión del cliente"
        CONSOLA.escribir(f"\n {CONSOLA.c('?', 'magenta', 'negrita')} ¿Colocar el {CONSOLA.c(nombre, 'blanco', 'negrita')}"
                         f" {CONSOLA.c(f'({archivo.name})', 'gris')}"
                         + (f" en estos {cantidad} planos?" if cantidad > 1 else "?"))
        if cantidad == 1:
            r = preguntar(f"   {_boton('S', 'sí')}   {_boton('N', 'no')}   (Enter = no) ► ", "SN", "N")
        else:
            r = preguntar(f"   {_boton('S', 'en todos')}   {_boton('N', 'en ninguno')}   "
                          f"{_boton('P', 'preguntar en cada plano')}   (Enter = ninguno) ► ", "SNP", "N")
        modos[tipo] = {"S": "si", "N": "no", "P": "preguntar"}[r]
    return modos


def sellos_del_plano(modos: dict[str, str], relativa: Path) -> tuple[str, ...]:
    elegidos = []
    for tipo in ORDEN_SELLOS[::-1]:
        modo = modos.get(tipo, "no")
        if modo == "preguntar":
            nombre = "sello CIP" if tipo == "CIP" else "sello del cliente"
            r = preguntar(f" {CONSOLA.c('?', 'magenta', 'negrita')} ¿{nombre} en "
                          f"{CONSOLA.c(relativa.name, 'blanco')}? [S/N] (Enter = no) ► ", "SN", "N")
            modo = "si" if r == "S" else "no"
        if modo == "si":
            elegidos.append(tipo)
    return tuple(elegidos)


def firmar_lote(entradas: list[str], firmas: RegistroFirmas, salida: Path, op: Opciones,
                informe: Informe | None = None) -> int:
    """Firma un lote. El informe se acumula si se pasa uno (modo interactivo)."""
    CONSOLA.titulo("ANÁLISIS")
    pdfs = recolectar(entradas, excluir=salida)
    if not pdfs:
        CONSOLA.aviso("No se encontraron planos PDF en lo indicado (solo se revisa la carpeta principal).")
        return 2
    CONSOLA.ok(f"{len(pdfs)} plano(s) PDF encontrados")

    informe = informe if informe is not None else Informe()
    previas = len(informe.filas)
    modos = elegir_sellos(firmas, op, len(pdfs))
    CONSOLA.titulo("FIRMANDO" if not op.simular else "SIMULACIÓN")
    firmados = total_firmas = total_sellos = 0
    inicio = time.monotonic()
    CONSOLA.barra_inicio(len(pdfs))
    for i, (pdf, relativa) in enumerate(pdfs):
        t0 = time.monotonic()
        try:
            sellos = sellos_del_plano(modos, relativa)
            CONSOLA.barra(i + 0.05, f"analizando {pdf.name}")
            filas_antes = len(informe.filas)
            plan = detectar(pdf, firmas, op, informe, sellos)
            destino = salida / relativa
            if destino.resolve() == pdf.resolve():
                raise ValueError("el plano ya está en la carpeta de salida; no se sobrescribe el original")
            if plan and not op.simular:
                CONSOLA.barra(i + 0.7, f"estampando {pdf.name}")
                estampar(pdf, destino, plan, firmas)   # mismo nombre que el original, en la carpeta de salida
            entradas_plan = [e for lista in plan.values() for e in lista]
            n_sellos = sum(1 for c, _, _ in entradas_plan if c.zona == "sello")
            n_firmas = len(entradas_plan) - n_sellos
            total_firmas += n_firmas
            total_sellos += n_sellos
            firmados += bool(plan)
            faltan_plano = sorted({f["persona"] for f in informe.filas[filas_antes:] if f["estado"] == "falta firma"})
            detalle = (f"{CONSOLA.c(pdf.name, 'blanco')}  {CONSOLA.c('·', 'gris')} {n_firmas} firmas"
                       + (f" {CONSOLA.c('·', 'gris')} {n_sellos} sello(s)" if n_sellos else "")
                       + CONSOLA.c(f"  {time.monotonic() - t0:.1f} s", "gris"))
            if not plan:
                CONSOLA.aviso(f"{CONSOLA.c(pdf.name, 'blanco')}  sin firmas colocadas")
            elif faltan_plano:
                CONSOLA.aviso(detalle + CONSOLA.c(f"  faltan: {', '.join(faltan_plano)}", "amarillo"))
            else:
                CONSOLA.ok(detalle)
        except Exception as e:   # un plano dañado no detiene el lote
            CONSOLA.error(f"{pdf.name}: {e}")
            informe.agregar(pdf.name, f"error: {e}")
        CONSOLA.barra(i + 1, pdf.name)
    CONSOLA.barra_fin()

    informe.guardar(salida / "informe_firmas.csv")
    lamina_de_firmas(firmas, salida / "revision_firmas.png")

    faltan = sorted({f["persona"] for f in informe.filas[previas:] if f["estado"] == "falta firma"})
    color = "verde" if firmados == len(pdfs) and not faltan else "amarillo"
    CONSOLA.titulo("RESUMEN")
    def fila(nombre, valor, col="blanco"):
        CONSOLA.escribir(f"  {CONSOLA.c(nombre.ljust(16), 'gris')} {CONSOLA.c(str(valor), col, 'negrita')}")
    fila("Planos", f"{firmados}/{len(pdfs)} {'revisados' if op.simular else 'firmados'}", color)
    fila("Firmas", total_firmas)
    if total_sellos:
        fila("Sellos", f"{total_sellos}  (movibles: revíselos al abrir el PDF)" if SELLOS_MOVIBLES else total_sellos)
    fila("Tiempo", _mmss(time.monotonic() - inicio))
    fila("Salida", salida, "cian")
    if faltan:
        fila("Faltan firmas", ", ".join(faltan), "amarillo")
        CONSOLA.escribir(CONSOLA.c(f'  Agregue la imagen en "firmas" o una línea en firmas\\{ARCHIVO_EQUIVALENCIAS}, '
                                   f"p. ej.:  {faltan[0]} = Nombre Apellido.png", "gris"))
    CONSOLA.escribir(CONSOLA.c("  Detalle: informe_firmas.csv  ·  firmas reconocidas: revision_firmas.png", "gris"))
    CONSOLA.escribir(" " + CONSOLA.c("═" * min(CONSOLA._ancho(), 78), "cian"))
    return 0 if firmados == len(pdfs) and not faltan else 1


def modo_interactivo(firmas: RegistroFirmas, salida: Path, op: Opciones) -> int:
    """Pide rutas en la consola hasta que se presione Enter sin escribir nada."""
    resultado, hubo_lote, informe = 0, False, Informe()
    while True:
        CONSOLA.escribir()
        CONSOLA.escribir(f" {CONSOLA.c('┌─', 'cian')} Arrastre aquí los PDF o la {CONSOLA.c('carpeta', 'blanco', 'negrita')}"
                         " de planos (o pegue la ruta) y presione Enter")
        CONSOLA.escribir(f" {CONSOLA.c('│', 'cian')}  {CONSOLA.c('De una carpeta se firman solo los PDF de esa carpeta, no los de sus subcarpetas.', 'gris')}")
        CONSOLA.escribir(f" {CONSOLA.c('└─', 'cian')} {CONSOLA.c('Enter vacío para salir', 'gris')}")
        try:
            linea = input(" " + CONSOLA.c("► ", "cian", "negrita"))
        except KeyboardInterrupt:
            break
        except EOFError:
            CONSOLA.error("No se pudo leer lo escrito en la ventana.")
            return 1
        entradas = rutas_de_texto(linea)
        if not entradas:
            break
        resultado = firmar_lote(entradas, firmas, salida, op, informe)
        hubo_lote = True
    if hubo_lote:
        abrir_carpeta(salida)
    return resultado


def main(argv: list[str] | None = None) -> int:
    base = Path(sys.argv[0]).resolve().parent
    ap = argparse.ArgumentParser(prog="firmar.bat", description="Firma automática de planos PDF.")
    ap.add_argument("entradas", nargs="*", help="carpetas o PDFs a firmar (sin nada: se piden en la ventana)")
    ap.add_argument("--firmas", type=Path, default=base / "firmas", help="carpeta de imágenes de firma")
    ap.add_argument("--salida", type=Path, default=base / "firmados", help="carpeta de salida")
    ap.add_argument("--persona", action="append", metavar="NOMBRE",
                    help='firmar solo las casillas de esta persona, p. ej. --persona "A. CALLUPE"')
    ap.add_argument("--solo-cajetin", action="store_true", help="no firmar la tabla de revisiones")
    ap.add_argument("--simular", action="store_true", help="solo informar, sin generar PDFs")
    for tipo in SELLOS:
        ap.add_argument(f"--sello-{tipo.lower()}", choices=("si", "no", "preguntar"),
                        help=f"colocar el sello {tipo} sin preguntar por el lote")
    args = ap.parse_args(argv)

    CONSOLA.portada(VERSION)
    CONSOLA.paso("Motor PDF", "listo")
    args.firmas.mkdir(parents=True, exist_ok=True)
    firmas = RegistroFirmas(args.firmas)
    if not firmas.archivos:
        CONSOLA.paso("Firmas", "ninguna", "rojo", "ERROR")
        CONSOLA.escribir(f"   Copie en {args.firmas} una imagen por persona, con nombre y apellido en el\n"
                         '   nombre del archivo (p. ej. "Christopher Coica.jpg") y vuelva a ejecutar.')
        abrir_carpeta(args.firmas)
        if not args.entradas:
            input("Presione Enter para salir.")
        return 2
    CONSOLA.paso("Firmas cargadas", f"{len(firmas.archivos)}")
    equivalencias = len(firmas.equivalencias)
    if equivalencias:
        CONSOLA.paso("Equivalencias", f"{equivalencias}")
    for tipo in SELLOS:
        nombre = "Sello CIP" if tipo == "CIP" else "Sello del cliente"
        if tipo in firmas.sellos:
            CONSOLA.paso(nombre, firmas.sellos[tipo].name)
        else:
            CONSOLA.paso(nombre, f"no encontrado (copie la imagen en firmas\\{CARPETA_SELLOS})", "amarillo", " !! ")
    salida = args.salida.resolve()
    CONSOLA.paso("Carpeta de salida", str(salida))
    op = Opciones(solo_cajetin=args.solo_cajetin, simular=args.simular,
                  personas={normalizar(p) for p in args.persona} if args.persona else None,
                  sellos={t: v for t in SELLOS if (v := getattr(args, f"sello_{t.lower()}"))})
    if not args.entradas:
        return modo_interactivo(firmas, salida, op)
    resultado = firmar_lote(args.entradas, firmas, salida, op)
    abrir_carpeta(salida)
    return resultado


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception:
        CONSOLA.barra_fin()
        traceback.print_exc()
        CONSOLA.error("Error inesperado. Envíe una captura de esta ventana.")
        sys.exit(1)
