const fs = require('node:fs');
const os = require('node:os');
const QR = require('../QRCode');

function remoteCode() {
  const ip = Object.values(os.networkInterfaces()).flat().find(
    x => !x.internal && x.family === 'IPv4' && x.address.startsWith('192.168.1.')
  )?.address;
  if (!ip) throw Error('Mac’i TV ile aynı 192.168.1.x ağına bağla.');
  const url = 'http://' + ip + ':8731/';
  return { ...encode(url), music: encode('https://music.apple.com/tr/') };
}
function encode(url) {
  const qr = new QR(4, 2); // 33 modules, high error correction
  qr.addData(url);
  qr.make();
  const rows = qr.modules.map(row => row.map(Number).join(''));
  return { url, rows };
}

module.exports = remoteCode;
if (require.main === module) {
  const code = remoteCode();
  fs.writeFileSync(process.argv[2], 'window.salonRemote = ' + JSON.stringify(code) + ';');
  console.log('Mobil kumanda', code.url);
}
