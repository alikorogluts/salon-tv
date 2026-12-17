const fs = require('node:fs');
const assert = require('node:assert/strict');
const { transition } = require('../acilis.cjs');
const html = fs.readFileSync('tv/index.html', 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new (require('node:vm').Script)(code);
for (const name of ['config.xml', 'gece.jpg', 'icon.png']) {
  assert.ok(fs.statSync('tv/' + name).size > 0);
}
const tick = transition();
const events = [true, true, false, false, true, true, false, false, false, false, true, true, true];
assert.deepEqual(
  events.map(tick).reduce((ids, x, i) => (x ? ids.concat(i) : ids), []),
  [11]
);
[false, false, false, false, 'other', true, true].forEach((s) => assert.equal(tick(s), false));
console.log('Launcher assets, syntax and wake detection passed.');

const { deviceState, launchConfirmed } = require('../acilis.cjs');
assert.equal(launchConfirmed('app_id[SalonTV024.Salon] launched'), true);
assert.equal(launchConfirmed('app_id[SalonTV024.Salon] launch start\r\napp_id[SalonTV024.Salon] resumed\r\n'), true);
assert.equal(launchConfirmed('app_id[SalonTV024.Salon] launch start'), false);
assert.equal(launchConfirmed('app_id[other] resumed'), false);
const address = '192.168.1.12:26101';
assert.equal(deviceState(address + '  device  UE49K6500\r\n', address), true);
assert.equal(deviceState(address + '  device  Other', address), 'other');
assert.equal(deviceState(address + '  offline  UE49K6500', address), false);
assert.equal(deviceState('', address), false);

// Exercise the physical remote sequence with a minimal TV document.
const elements = {};
const pixels = [];
const makeElement = () => ({
  style: {},
  children: [],
  setAttribute() {},
  appendChild(child) {
    this.children.push(child);
  },
  getContext() {
    return {
      fillRect(...args) {
        pixels.push(args);
      }
    };
  }
});
const document = {
  getElementById(id) {
    return (elements[id] ||= makeElement());
  },
  createElement: makeElement,
  addEventListener() {}
};
const remote = require('./remote-qr.cjs')();
assert.equal(remote.rows.length, 33);
require('node:vm').runInNewContext(code, {
  window: { salonRemote: remote },
  document,
  innerWidth: 1920,
  innerHeight: 1080,
  setTimeout() {},
  setInterval(fn, ms) {
    if (ms === 15000) document.tick = fn;
  },
  Date: class extends Date {
    static now() {
      return document.now || 1;
    }
  }
});
const key = (keyCode) => document.onkeydown({ keyCode, preventDefault() {} });
[38, 39, 39, 39, 13].forEach(key);
assert.equal(elements.pair.style.display, 'block');
assert.equal(elements.pairUrl.textContent, remote.url);
assert.equal(pixels.length, 1 + remote.rows.join('').split('1').length - 1);
key(39);
assert.equal(elements.pairUrl.textContent, 'https://music.apple.com/tr/');
assert.equal(remote.music.rows.length, 33);
assert.notDeepEqual(remote.music.rows, remote.rows);
key(37);
assert.equal(elements.pairUrl.textContent, remote.url);
key(10009);
assert.equal(elements.pair.style.display, 'none');
console.log('QR navigation, drawing and Back passed.');
key(39);
key(13);
assert.equal(elements.prefs.style.display, 'block');
key(37);
assert.equal(elements.fire.style.display, 'none'); // simulated document lacks video playback
key(39);
key(40);
key(13);
assert.equal(elements.weather.style.display, 'none');
for (let i = 0; i < 5; i++) key(40);
key(13);
key(10009);
assert.notEqual(elements.name.textContent, 'Netflix');
console.log('Personalization and hiding passed.');
document.now = 301000;
document.tick();
assert.equal(elements.idle.style.display, 'block');
const previous = elements.name.textContent;
key(39);
assert.equal(elements.idle.style.display, 'none');
assert.equal(elements.name.textContent, previous);
document.hidden = true;
document.now += 400000;
document.tick();
assert.equal(elements.idle.style.display, 'none');
console.log('Idle timer, wake consumption and hidden document passed.');
