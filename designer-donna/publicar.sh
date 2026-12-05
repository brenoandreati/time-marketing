#!/bin/bash
# Gera o plano.js, junta os arquivos do site em ./publicar e publica na Cloudflare.
# Precisa da variável CLOUDFLARE_API_TOKEN.
set -e
cd "$(dirname "$0")"
python3 montar-plano.py
rm -rf publicar && mkdir publicar
cp index.html plano.js publicar/
npx --yes wrangler@4 deploy
