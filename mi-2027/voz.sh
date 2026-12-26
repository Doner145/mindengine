#!/bin/sh
# Descarga la voz de Jarvis a web/voz/ (33 MB). Necesita curl, tar con bzip2 y npm.
# Voz: Miro es-ES de OpenVoiceOS, CC BY-NC-SA 4.0 (gratis, uso no comercial). Motor: onnxruntime-web, MIT.
set -e
cd "$(dirname "$0")"; D=web/voz; T=$(mktemp -d); mkdir -p $D
curl -sSfL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-es_ES-miro-high-int8.tar.bz2 | tar xj -C "$T"
M="$T/vits-piper-es_ES-miro-high-int8"; cp "$M/es_ES-miro-high.onnx" $D/jarvis.onnx; cp "$M/es_ES-miro-high.onnx.json" $D/jarvis.json; cp "$M/README.md" $D/LICENCIA.md
(cd "$T" && npm pack --silent onnxruntime-web@1.31.1 >/dev/null && tar xzf onnxruntime-web-1.31.1.tgz)
O="$T/package/dist"; cp "$O/ort.wasm.min.js" $D/; cp "$O/ort-wasm-simd-threaded.wasm" $D/ort.wasm; cp "$O/ort-wasm-simd-threaded.mjs" $D/ort-modulo.js
rm -r "$T"; ls -l $D
