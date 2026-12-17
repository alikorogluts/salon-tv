#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build/phone/web
cp scripts/phone.py build/phone/
cp index.html app.js ui.css logo.svg gece.jpg manifest.webmanifest icon-{192,512}.png sw.js build/phone/web/
node scripts/pocket.cjs
cp build/Salon-Cep.html build/phone/
cd build/phone
zip -q ../Salon-Telefon.zip Salon-Cep.html phone.py web/{index.html,app.js,ui.css,logo.svg,gece.jpg,manifest.webmanifest,icon-192.png,icon-512.png,sw.js}
