// Salon açıkken yerel ağda TV'nin kapalıdan açığa geçmesini bekle.
const http = require('node:http'),
  net = require('node:net');
const app = 'SalonTV024.Salon';
function transition() {
  let misses = 0,
    up = 0,
    armed = false;
  return (state) => {
    if (state === 'other') {
      up = misses = 0;
      armed = false;
      return false;
    }
    if (!state) {
      up = 0;
      if (++misses >= 4) armed = true;
      return false;
    }
    misses = 0;
    if (++up >= 2 && armed) {
      armed = false;
      return true;
    }
    return false;
  };
}
function power(ip) {
  return new Promise((resolve) => {
    const req = http.get({ host: ip, port: 8001, path: '/api/v2/', agent: false }, (r) => {
      let data = '';
      r.on('data', (d) => {
        data += d;
        if (data.length > 65536) req.destroy();
      });
      r.on('end', () => {
        try {
          const d = JSON.parse(data).device;
          if (!/49K6500/i.test([d.modelName, d.model, d.description].join(' ')))
            return resolve('other');
          resolve(!/^(off|standby)$/i.test(d.PowerState || 'on'));
        } catch {
          resolve(false);
        }
      });
    });
    req.setTimeout(2500, () => req.destroy());
    req.on('error', () => resolve(false));
  });
}
function launch(ip) {
  const name = encodeURIComponent(Buffer.from('Salon Mac').toString('base64'));
  const ws = new WebSocket(
    'ws://' + ip + ':8001/api/v2/channels/samsung.remote.control?name=' + name
  );
  let sent = false;
  const timer = setTimeout(() => ws.close(), 45000);
  ws.onmessage = (e) => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch {
      return;
    }
    if (m.event === 'ms.channel.connect' && !sent) {
      sent = true;
      ws.send(
        JSON.stringify({
          method: 'ms.channel.emit',
          params: {
            event: 'ed.apps.launch',
            to: 'host',
            data: { appId: app, action_type: 'NATIVE_LAUNCH', metaTag: '' }
          }
        })
      );
      console.log('Salon açma isteği iletildi.');
      setTimeout(() => ws.close(), 2500);
    } else if (['ms.error', 'ms.channel.unauthorized'].includes(m.event))
      console.log('TV komutu reddetti.');
  };
  ws.onerror = () => console.log('TV bağlantısı kurulamadı.');
  ws.onclose = () => clearTimeout(timer);
}
const run = require('node:util').promisify(require('node:child_process').execFile);
const sdb = require('node:path').join(require('node:os').homedir(), 'tizen-studio/tools/sdb');

async function bridge(...args) {
  const result = await run(sdb, args, { timeout: 8000 });
  return result.stdout;
}
function deviceState(list, address) {
  const row = list
    .split(/\r?\n/)
    .map((line) => line.trim().split(/\s+/))
    .find((parts) => parts[0] === address);
  if (!row || row[1] !== 'device') return false;
  return row[2] === 'UE49K6500' ? true : 'other';
}
async function attached(address, reconnect = false) {
  try {
    let state = deviceState(await bridge('devices'), address);
    if (!state && reconnect) {
      await bridge('connect', address);
      state = deviceState(await bridge('devices'), address);
    }
    return state;
  } catch {
    return false;
  }
}
function launchConfirmed(result) {
  const prefix = 'app_id[' + app + '] ';
  return result.split(/\r?\n/).some(line =>
    ['launched', 'resumed'].some(status => line.trim() === prefix + status)
  );
}
async function launchDevice(address) {
  if ((await attached(address)) !== true) throw Error('TV modeli doğrulanamadı.');
  const result = await bridge('-s', address, 'shell', '0', 'was_execute', app);
  if (!launchConfirmed(result)) throw Error('TV açılışı doğrulamadı.');
  console.log('TV Salon uygulamasını başlattı.');
}
async function watch(ip) {
  if (!net.isIPv4(ip) || !ip.startsWith('192.168.1.')) throw Error('TV adresi geçersiz');
  if (typeof WebSocket === 'undefined') throw Error('Node.js 22.4+ gerekiyor');
  const changed = transition();
  let address = ip + ':26101';
  let lastSearch = 0;
  const useBridge = process.argv.includes('--sdb') || (await attached(address)) === true;
  console.log('Açılış takibi', ip, useBridge ? 'SDB' : 'WebSocket');
  while (true) {
    let state = useBridge ? await attached(address, true) : await power(ip);
    if (state !== true && Date.now() - lastSearch > 60000) {
      lastSearch = Date.now();
      const local = Object.values(require('node:os').networkInterfaces())
        .flat()
        .find((x) => x.family === 'IPv4' && x.address.startsWith('192.168.1.'));
      const found = await require('./services.cjs').discover(local?.address);
      if (found.length === 1 && found[0] !== ip) {
        ip = found[0];
        address = ip + ':26101';
        state = useBridge ? await attached(address, true) : await power(ip);
      }
    }
    if (changed(state)) {
      if (useBridge) {
        try {
          await launchDevice(address);
        } catch (error) {
          console.error(error.message);
        }
      } else launch(ip);
    }
    await new Promise((done) => setTimeout(done, 5000));
  }
}
module.exports = { transition, power, watch, deviceState, attached, launchDevice, launchConfirmed };
if (require.main === module) watch(process.argv[2] || '192.168.1.12');
