const assert = require('node:assert/strict'),
  fs = require('node:fs');
(async () => {
  const origin = 'http://127.0.0.1:18731',
    get = (p) => fetch(origin + p),
    { url, key } = await (await get('/info')).json();
  assert.equal((await fetch(url + '/info')).status, 404);
  assert.equal((await get('/server.cjs')).status, 404);
  assert.equal((await get('/qr')).status, 200);
  assert.equal((await fetch(origin + '/start', { method: 'POST' })).status, 403);
  const headers = { origin, 'x-salon': key, 'x-tv': new URL(url).hostname === '127.0.0.2' ? '127.0.0.1' : new URL(url).hostname };
  const post = (p, body) => fetch(origin + p, { headers, method: 'POST', body });
  const route = await (await post('/start')).text();
  headers['x-id'] = route.split('/')[3];
  const img = fs.readFileSync('tv/icon.png');
  img[0] = 255;
  img[1] = 216;
  assert.equal((await post('/frame', img)).status, 204);
  assert.equal((await fetch(route)).status, 200);
  let r = await fetch(route + 'frame?t=1');
  console.log(r.status);
  assert.equal((await r.arrayBuffer()).byteLength, img.length);
  assert.equal((await post('/stop')).status, 200);
  assert.equal((await fetch(route)).status, 404);
  const film = fs.readFileSync('tv/hearth.mp4');
  const upload = await post('/media', new Blob([film], { type: 'video/mp4' }));
  assert.equal(upload.status, 200);
  const player = await upload.text();
  assert.match(await (await fetch(player)).text(), /<video/);
  const chunk = await fetch(player + 'file', { headers: { range: 'bytes=4-7' } });
  assert.equal(chunk.status, 206);
  assert.equal(await chunk.text(), 'ftyp');
  assert.equal((await fetch(player + 'file', { headers: { range: 'bytes=22-8' } })).status, 416);
  headers['x-id'] = player.split('/')[3];
  assert.equal((await post('/stop')).status, 200);
  assert.equal((await fetch(player)).status, 404);
  console.log('MP4, range and revocation passed.');
  console.log('QR, ağ erişimi, oturum, kare aktarımı ve durdurma başarılı');
})();
const services = require('./services.cjs');
assert.equal(
  services.latest('x refs/tags/v1.9.9\ny refs/tags/v1.10.0\nz refs/tags/v3.0.0-beta'),
  '1.10.0'
);
assert.ok(services.compare('1.10.0', '1.9.9') > 0);
const reply = 'HTTP/1.1 200 OK\r\nST: urn:schemas-upnp-org:device:MediaRenderer:1\r\n';
assert.equal(services.validReply(reply, '192.168.1.12', '192.168.1.13'), true);
assert.equal(services.validReply(reply, '10.0.0.12', '192.168.1.13'), false);
assert.equal(services.validReply('invalid', '192.168.1.12', '192.168.1.13'), false);
console.log('SSDP response filtering and version comparisons passed.');
