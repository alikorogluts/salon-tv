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
const events = [true,true,false,false,true,true,false,false,false,false,true,true,true];
assert.deepEqual(events.map(tick).reduce((ids,x,i) => x ? ids.concat(i) : ids, []), [11]);
[false,false,false,false,'other',true,true].forEach(s => assert.equal(tick(s), false));
console.log('Launcher assets, syntax and wake detection passed.');

const { deviceState } = require('../acilis.cjs');
const address = '192.168.1.12:26101';
assert.equal(deviceState(address + '  device  UE49K6500\r\n', address), true);
assert.equal(deviceState(address + '  device  Other', address), 'other');
assert.equal(deviceState(address + '  offline  UE49K6500', address), false);
assert.equal(deviceState('', address), false);
