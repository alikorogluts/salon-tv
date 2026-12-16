#!/bin/zsh
set -eu
pm="$HOME/tizen-studio/package-manager/package-manager-cli.bin"
[[ -x "$pm" ]] || { echo "Tizen Studio bulunamadı."; exit 1; }
echo "Önce Tizen Studio, Device Manager ve Package Manager'ı kapat."
read "answer?Samsung Certificate Extension kurulumunu başlatmak için Enter'a bas. "
"$pm" install cert-add-on
if [[ -d "$HOME/tizen-studio/.info/cert-add-on" ]]; then
 echo "Tizen Studio → Tools → Certificate Manager → + → Samsung → TV"
else
 echo "Kurulum doğrulanamadı. ~/.package-manager/install-log/package-manager içindeki son kaydı kontrol et."
 exit 1
fi
