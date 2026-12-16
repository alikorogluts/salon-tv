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
  const headers = { origin, 'x-salon': key, 'x-tv': new URL(url).hostname };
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
  console.log('QR, ağ erişimi, oturum, kare aktarımı ve durdurma başarılı');
})();
