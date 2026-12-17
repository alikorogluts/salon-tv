const dgram = require('node:dgram');
const { promisify } = require('node:util');
const run = promisify(require('node:child_process').execFile);
const fs = require('node:fs');
const path = require('node:path');
const { version } = require('./package.json');
const gitURL = 'https://github.com/alikorogluts/salon-tv.git';
const renderer = 'urn:schemas-upnp-org:device:MediaRenderer:1';
const request = Buffer.from(
  [
    'M-SEARCH * HTTP/1.1',
    'HOST: 239.255.255.250:1900',
    'MAN: "ssdp:discover"',
    'MX: 1',
    'ST: ' + renderer,
    '',
    ''
  ].join('\r\n')
);
function validReply(packet, source, local) {
  return (
    source !== local &&
    source.split('.').slice(0, 3).join('.') === local.split('.').slice(0, 3).join('.') &&
    /^HTTP\/1\.1 200/i.test(packet) &&
    /\nst:\s*urn:schemas-upnp-org:device:MediaRenderer:1\s*$/im.test(packet)
  );
}
async function identify(address) {
  try {
    const r = await fetch('http://' + address + ':8001/api/v2/', {
      redirect: 'error',
      signal: AbortSignal.timeout(1800)
    });
    if (!r.ok) return false;
    const chunks = [];
    let size = 0;
    for await (const chunk of r.body) {
      size += chunk.length;
      if (size > 65536) return false;
      chunks.push(chunk);
    }
    const tv = JSON.parse(Buffer.concat(chunks)).device;
    return [tv.modelName, tv.model, tv.description].some((v) => /49K6500/i.test(v));
  } catch {
    return false;
  }
}
let previous,
  elapsed = 0;
function discover(local) {
  if (!local) return Promise.resolve([]);
  if (previous && Date.now() - elapsed < 15000) return previous;
  elapsed = Date.now();
  previous = new Promise((resolve) => {
    const socket = dgram.createSocket('udp4'),
      pending = new Map();
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try {
        socket.close();
      } catch {}
      Promise.all([...pending.values()]).then((found) => resolve(found.filter(Boolean)));
    }
    const timer = setTimeout(finish, 1850);
    socket.on('error', finish);
    socket.on('message', (message, peer) => {
      const ip = peer.address;
      if (pending.size >= 8 || pending.has(ip) || !validReply(message.toString(), ip, local))
        return;
      pending.set(
        ip,
        identify(ip).then((ok) => (ok ? ip : null))
      );
    });
    socket.bind(0, local, () => {
      try {
        socket.setMulticastInterface(local);
        socket.setMulticastTTL(1);
        socket.send(request, 1900, '239.255.255.250');
      } catch {
        finish();
      }
    });
  });
  return previous;
}
function compare(a, b) {
  const left = a.split('.').map(Number),
    right = b.split('.').map(Number);
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}
function latest(result) {
  return [...result.matchAll(/refs\/tags\/v(\d+\.\d+\.\d+)$/gm)]
    .map((m) => m[1])
    .sort(compare)
    .pop();
}
let update,
  checked = 0;
function checkUpdate() {
  if (update && Date.now() - checked < 6 * 3600000) return update;
  checked = Date.now();
  update = run('git', ['ls-remote', '--tags', '--refs', gitURL, 'v*'], {
    timeout: 25000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' }
  })
    .then(({ stdout }) => {
      const tag = latest(stdout);
      if (!tag) throw Error();
      return { version, latest: tag, newer: compare(tag, version) > 0, checked };
    })
    .catch(() => {
      checked = Date.now() - 6 * 3600000 + 60000;
      return { version, unavailable: true };
    });
  return update;
}
module.exports = { discover, latest, compare, validReply, checkUpdate };
