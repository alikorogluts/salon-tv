#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
app="build/Salon.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp macos/Info.plist "$app/Contents/"
bash scripts/phone.sh
mkdir -p "$app/Contents/Resources/build"
cp build/Salon-Cep.html build/Salon-Telefon.zip "$app/Contents/Resources/build/"
cp -R services.cjs package.json manifest.webmanifest sw.js icon-192.png icon-512.png macos/Salon.icns QRCode app.js gece.jpg index.html logo.svg receiver.html server.cjs ui.css "$app/Contents/Resources/"
swiftc -module-cache-path "$PWD/build/modules" -O macos/Salon.swift -o "$app/Contents/MacOS/Salon"
codesign --force --sign - "$app"
codesign --verify --deep --strict "$app"
