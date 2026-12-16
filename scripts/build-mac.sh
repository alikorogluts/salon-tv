#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
app="build/Salon.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp macos/Info.plist "$app/Contents/"
cp -R macos/Salon.icns QRCode app.js gece.jpg index.html logo.svg receiver.html server.cjs ui.css "$app/Contents/Resources/"
swiftc -module-cache-path "$PWD/build/modules" -O macos/Salon.swift -o "$app/Contents/MacOS/Salon"
codesign --force --sign - "$app"
codesign --verify --deep --strict "$app"
