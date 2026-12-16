const fs = require('node:fs');
const html = fs.readFileSync('tv/index.html', 'utf8')
  .replace(/<script src="\$WEBAPIS[^"]*"><\/script>/, '')
  .replace('url(gece.jpg)', 'url(data:image/jpeg;base64,' + fs.readFileSync('tv/gece.jpg').toString('base64') + ')');
fs.mkdirSync('build', { recursive: true });
fs.writeFileSync('build/Salon-TV-Onizleme.html', html);
