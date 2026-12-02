#!/bin/sh
# Compila los programas de la sesión 6 a un solo archivo IIFE, sin módulos ES.
# Uso: sh programas/compilar.sh
# Necesita Node.js 18 o posterior. npx descarga esbuild 0.28.2 a su caché, fuera del repositorio.
# Los datos de la conversación, de las búsquedas y de la memoria entran al archivo compilado desde ejemplos/datos/*.json.
set -e
cd "$(dirname "$0")"
npx --yes esbuild@0.28.2 src/principal.jsx --bundle --format=iife --target=es2019 --charset=utf8 \
  --legal-comments=none --outfile=../assets/js/programas.js
echo "Listo: assets/js/programas.js"
