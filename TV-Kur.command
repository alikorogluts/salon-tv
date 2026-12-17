#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cli="$HOME/tizen-studio/tools/ide/bin/tizen"
sdb="$HOME/tizen-studio/tools/sdb"
profile="$HOME/tizen-studio-data/profile/profiles.xml"
defaultIP=192.168.1.12
read "tvIP?TV IP adresi [${defaultIP}]: "
tvIP=${tvIP:-$defaultIP}
node -e "if(!require('node:net').isIPv4(process.argv[1])||!process.argv[1].startsWith('192.168.1.'))process.exit(1)" "$tvIP"
addr="$tvIP:26101"
if ! "$sdb" connect "$addr" || ! "$sdb" devices | awk -v ip="$addr" '$1==ip && $2=="device"{ok=1}END{exit !ok}'; then
  echo 'SDB bağlantısı yeniden deneniyor.'
  "$sdb" start-server
  "$sdb" connect "$addr" || true
fi
"$sdb" devices | awk -v ip="$addr" '$1==ip && $2=="device" && $3=="UE49K6500"{found=1}END{exit !found}' || { echo 'TV bulunamadı. IP adresini ve geliştirici modunu kontrol et.';exit 1; }
if ! grep -Eq '<profile[[:space:]]' "$profile"; then
 echo 'Samsung TV profili bulunamadı. Tizen Studio içinden Tools → Certificate Manager → + → Samsung → TV yolunu izle.'
 echo 'Samsung seçeneği yoksa Package Manager → Extension SDK → Samsung Certificate Extension kurulumunu tamamla.'
 open "$HOME/tizen-studio/TizenStudio.app"
 exit 1
fi
"$cli" security-profiles list
read "name?Samsung TV imza profili [SalonTVDevice]: "
name=${name:-SalonTVDevice}
[[ "$name" =~ ^[a-zA-Z0-9_-]+$ ]] && grep -Fq "name=\"$name\"" "$profile" || exit 1
out=$(mktemp -d)
mkdir "$out/src"
cp tv/{config.xml,index.html,icon.png,gece.jpg,hearth.mp4} "$out/src/"
node scripts/remote-qr.cjs "$out/src/remote.js"
"$cli" package -t wgt -s "$name" -o "$out" -- "$out/src"
test -s "$out/Salon.wgt"
"$cli" install -s "$addr" -n Salon.wgt -- "$out"
"$sdb" -s "$addr" shell 0 applist | grep -F SalonTV024.Salon | grep -F "$(node -p 'require("./package.json").version')" || { echo 'Kurulum doğrulanamadı. Tizen Device Manager içinden Permit to install applications ayarını kontrol et.';exit 1; }
node -e 'require("./acilis.cjs").launchDevice(process.argv[1])' "$addr"
echo 'Salon kuruldu. Mac üzerinden açılış takibi istersen TV-Acilis.command dosyasını çalıştır.'
