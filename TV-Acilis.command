#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
read "tvIP?Salon kurulu TV’nin IP adresi [192.168.1.12]: "
echo 'Sonraki TV açılışı bekleniyor. Durdurmak için Control+C.'
exec node acilis.cjs "${tvIP:-192.168.1.12}"
