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
