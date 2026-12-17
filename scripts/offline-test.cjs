const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const scope = 'http://127.0.0.1:18731/';
const methods = {},
  store = new Map();
const cache = {
  async addAll(items) {
    for (const request of items) {
      const r = await fetch(request.url);
      assert.equal(r.status, 200, request.url);
      store.set(request.url, await r.text());
    }
  },
  match(req) {
    return store.get(req.url);
  }
};
const worker = {
  self: {
    registration: { scope },
    clients: { claim() {} },
    addEventListener(name, fn) {
      methods[name] = fn;
    }
  },
  URL,
  Request: class {
    constructor(path) {
      this.url = new URL(path, scope).href;
    }
  },
  caches: { open: async () => cache, keys: async () => [] },
  fetch() {
    throw Error('Network unavailable');
  }
};
(async () => {
  vm.runInNewContext(fs.readFileSync('sw.js', 'utf8'), worker);
  for (const name of ['install', 'activate'])
    await new Promise((resolve, reject) =>
      methods[name]({ waitUntil: (p) => p.then(resolve, reject) })
    );
  for (const path of [
    '',
    'app.js',
    'ui.css',
    'manifest.webmanifest',
    'icon-192.png',
    'icon-512.png',
    'gece.jpg',
    'logo.svg',
    'info',
    'discover',
    'updates',
    'secret/frame'
  ]) {
    let result;
    methods.fetch({
      request: { url: scope + path, method: 'GET' },
      respondWith: (p) => {
        result = p;
      }
    });
    if (['info', 'discover', 'updates', 'secret/frame'].includes(path))
      assert.equal(result, undefined);
    else assert.ok(await result, path);
  }
  console.log('Offline shell and private route exclusion passed.');
})();

const elements = {};
const ctx = {
  URL, prefsStore: {}, popup() {},
  $: id => elements[id] ??= { removeAttribute(key) { delete this[key]; } }
};
const code = fs.readFileSync('app.js', 'utf8');
vm.runInNewContext(code.slice(code.indexOf('function appleLink')), ctx);
elements['#music'].onclick();
elements['#song'].value = 'Şarkı & 1';
elements['#song'].oninput();
assert.equal(new URL(elements['#appleListen'].href).searchParams.get('term'), 'Şarkı & 1');
for (const url of ['http://music.apple.com', 'https://music.apple.com.fake.example', 'javascript:alert(0)'])
  assert.equal(ctx.appleLink(url), '');
elements['#playlist'].value = 'https://music.apple.com/tr/playlist/abc';
elements['#saveMusic'].onclick();
assert.equal(elements['#favoriteMusic'].href, elements['#playlist'].value);
console.log('Apple Music search, origin and favorite passed.');
