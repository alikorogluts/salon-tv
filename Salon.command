#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
command -v node >/dev/null || { echo 'Node.js 20+ gerekiyor'; exit 1; }
node server.cjs &
pid=$!
trap 'kill $pid 2>/dev/null' EXIT
sleep 1
if kill -0 $pid 2>/dev/null; then
 open -a 'Google Chrome' http://127.0.0.1:8731/ || open http://127.0.0.1:8731/
 echo "Kapatmak için Control+C"
 wait $pid
fi
