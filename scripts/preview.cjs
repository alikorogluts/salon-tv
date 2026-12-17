const fs = require('node:fs');
let remote;
try {
  remote = require('./remote-qr.cjs')();
} catch (error) {
  console.warn(error.message);
}
const html = fs
  .readFileSync('tv/index.html', 'utf8')
  .replace(
    'src="hearth.mp4"',
    'src="data:video/mp4;base64,' + fs.readFileSync('tv/hearth.mp4').toString('base64') + '"'
  )
  .replace(
    '<script src="remote.js"></script>',
    '<script>window.salonRemote=' + JSON.stringify(remote) + ';</script>'
  )
  .replace(/<script src="\$WEBAPIS[^"]*"><\/script>/, '')
  .replace(
    'url(gece.jpg)',
    'url(data:image/jpeg;base64,' + fs.readFileSync('tv/gece.jpg').toString('base64') + ')'
  );
fs.mkdirSync('build', { recursive: true });
fs.writeFileSync('build/Salon-TV-Onizleme.html', html);
