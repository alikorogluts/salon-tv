const http = require('node:http'),
  fs = require('node:fs'),
  os = require('node:os'),
  crypto = require('node:crypto'),
  QR = require('./QRCode');
const lan = Object.values(os.networkInterfaces())
  .flat()
  .filter(
    (a) =>
      a.family === 'IPv4' &&
      !a.internal &&
      /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)
  )
  .map((a) => a.address);
const ip = lan.find((x) => x.startsWith('192.168.1.')) || lan[0],
  port = process.env.SALON_TEST === '1' ? 18731 : 8731;
const url = 'http://' + ip + ':' + port,
  local = 'http://127.0.0.1:' + port;
const id = () => crypto.randomBytes(16).toString('hex'),
  key = id();
let session;
const files = {
  '/gece.jpg': 'gece.jpg',
  '/': 'index.html',
  '/ui.css': 'ui.css',
  '/app.js': 'app.js',
  '/logo.svg': 'logo.svg'
};
function qr() {
  const q = new QR(3, 1);
  q.addData(url + '/');
  q.make();
  let s =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 37 37" shape-rendering="crispEdges"><rect x="-4" y="-4" width="37" height="37" fill="white"/>';
  q.modules.forEach((row, y) =>
    row.forEach((on, x) => {
      if (on) s += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    })
  );
  return s + '</svg>';
}
function handle(req, res) {
  const p = req.url,
    host = req.headers.host,
    here = req.socket.localAddress === '127.0.0.1',
    origin = here ? local : url;
  function send(code, data = '', type = 'text/plain') {
    res.writeHead(code, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': here ? 'display-capture=(self)' : 'display-capture=()'
    });
    res.end(data);
  }
  if ('http://' + host !== origin || (req.headers.origin && req.headers.origin !== origin))
    return send(403);
  if (req.method === 'GET') {
    if (Object.hasOwn(files, p))
      return send(
        200,
        fs.readFileSync(__dirname + '/' + files[p]),
        p.endsWith('.jpg')
          ? 'image/jpeg'
          : p.endsWith('js')
            ? 'text/javascript'
            : p.endsWith('css')
              ? 'text/css'
              : p.endsWith('svg')
                ? 'image/svg+xml'
                : 'text/html; charset=utf-8'
      );
    if (here && p === '/info')
      return send(200, JSON.stringify({ key, url: ip ? url : null }), 'application/json');
    if (here && ip && p === '/qr') return send(200, qr(), 'image/svg+xml');
    const s = session;
    if (s && (here || req.socket.remoteAddress === s.tv) && p.startsWith('/' + s.id + '/')) {
      const leaf = p.split('?')[0].slice(34);
      if (s.media) {
        if (!leaf) {
          const element =
            s.type === 'video/mp4'
              ? '<video controls autoplay playsinline src="file"></video>'
              : '<img src="file" alt="Salon">';
          return send(
            200,
            '<!doctype html><meta charset="utf-8"><title>Salon</title><style>body{margin:0;background:black}img,video{height:100vh;width:100%;object-fit:contain}</style>' +
              element,
            'text/html'
          );
        }
        if (leaf !== 'file') return send(404);
        const length = s.media.length,
          range = req.headers.range;
        let start = 0,
          end = length - 1;
        if (range) {
          const match = /^bytes=(\d+)-(\d*)$/.exec(range);
          if (!match) return send(416);
          start = Number(match[1]);
          if (match[2]) end = Math.min(end, Number(match[2]));
          if (start > end) return send(416);
          res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + length);
        }
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Length', end - start + 1);
        return send(range ? 206 : 200, s.media.subarray(start, end + 1), s.type);
      }
      if (!leaf)
        return send(200, fs.readFileSync(__dirname + '/receiver.html'), 'text/html; charset=utf-8');
      if (leaf === 'frame' && s.frame && Date.now() - s.last < 4000)
        return send(200, s.frame, 'image/jpeg');
    }
    return send(404);
  }
  if (
    !here ||
    req.method !== 'POST' ||
    req.headers['x-salon'] !== key ||
    req.headers.origin !== local
  )
    return send(403);
  if ((p === '/start' || p === '/media') && ip) {
    const tv = req.headers['x-tv'];
    if (
      !require('node:net').isIPv4(tv || '') ||
      !lan.some((a) => a.split('.').slice(0, 3).join('.') === tv.split('.').slice(0, 3).join('.'))
    )
      return send(400);
    if (p === '/media') {
      const type = req.headers['content-type'],
        size = Number(req.headers['content-length']);
      if (
        !['image/jpeg', 'image/png', 'video/mp4'].includes(type) ||
        !Number.isInteger(size) ||
        size <= 0 ||
        size > 134217728
      )
        return send(400);
      if (session) return send(409);
      const media = Buffer.alloc(size);
      let offset = 0;
      req.on('data', (chunk) => {
        chunk.copy(media, offset);
        offset += chunk.length;
      });
      req.on('end', () => {
        if (session) return send(409);
        if (
          offset !== size ||
          !(type === 'video/mp4'
            ? media.toString('ascii', 4, 8) === 'ftyp'
            : type === 'image/png'
              ? media.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
              : media[0] === 255 && media[1] === 216)
        )
          return send(400);
        session = { tv, id: id(), media, type, last: Date.now() };
        send(200, url + '/' + session.id + '/');
      });
      return;
    }
    session = { tv, id: id(), last: Date.now() };
    return send(200, url + '/' + session.id + '/');
  }
  if (!session || req.headers['x-id'] !== session.id) return send(410);
  if (p === '/stop') {
    session = null;
    return send(200);
  }
  if (p !== '/frame') return send(404);
  const s = session,
    chunks = [];
  let size = 0;
  req.on('data', (b) => {
    size += b.length;
    if (size < 1500000) chunks.push(b);
  });
  req.on('end', () => {
    if (size >= 1500000 || s !== session) return send(400);
    let buf = Buffer.concat(chunks);
    if (buf[0] !== 255 || buf[1] !== 216) return send(400);
    s.frame = buf;
    s.last = Date.now();
    send(204);
  });
}
setInterval(() => {
  if (session && Date.now() - session.last > (session.media ? 1800000 : 15000)) session = null;
}, 3000).unref();
for (const a of ['127.0.0.1', ip].filter(Boolean))
  http
    .createServer(handle)
    .on('error', (e) => {
      console.error(e.message);
      process.exit(1);
    })
    .listen(port, a, () => console.log(a === '127.0.0.1' ? 'Mac  ' + local : 'Telefon  ' + url));
