const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  dialog = $('dialog'),
  c = $('#content');
const icons = {
  moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
  mic: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',
  timer: 'M12 4a9 9 0 1 0 .1 0M12 8v5l4 2M10 1h4',
  arrow: 'M5 15l7-7 7 7',
  settings: 'M3 7h5m4 0h9M3 17h11m4 0h3M8 4h4v6H8zM14 14h4v6h-4z',
  screen: 'M2 18V4h20v14H2m6 3h8',
  remote: 'M7 2h10v20H7zM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0M10 17h4',
  apps: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  keyboard: 'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M7 14h10',
  phone: 'M6 2h12v20H6zM11 19h2',
  refresh: 'M20 10a8 8 0 1 0 0 5M20 4v6h-6',
  home: 'M3 11l9-8 9 8v10h-6v-7H9v7H3z',
  back: 'M9 4l-6 6 6 6M4 10h11a5 5 0 0 1 0 10h-3',
  power: 'M12 2v10M6 5a9 9 0 1 0 12 0',
  menu: 'M3 6h18M3 12h18M3 18h18',
  source: 'M10 4h11v16H10M2 12h13m-5-5 5 5-5 5',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
  play: 'M6 3l14 9-14 9z',
  pause: 'M8 4v16M16 4v16',
  rew: 'M12 5l-9 7 9 7zM21 5l-9 7 9 7z',
  ff: 'M3 5l9 7-9 7zM12 5l9 7-9 7z',
  send: 'M4 12h16m-7-7 7 7-7 7'
};
all('[data-icon]').forEach((b) =>
  b.insertAdjacentHTML(
    'afterbegin',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      icons[b.dataset.icon] +
      '"/></svg>'
  )
);
const pocket = !/^https?:$/.test(location.protocol);
const prefsStore = (() => {
  try {
    localStorage.setItem('salon.probe','1');
    localStorage.removeItem('salon.probe');
    return localStorage;
  } catch {
    return { getItem(key) { return this[key]; } };
  }
})();
let ip = prefsStore.getItem('tv') || '192.168.1.12',
  ws,
  ready = false,
  timer,
  toastTimer,
  info,
  share,
  hold,
  repeat,
  last = 0;
const defaults = [
  ['YouTube', '9Ur5IzDKqV.TizenYouTube'],
  ['Netflix', 'RN1MCdNq8t.Netflix'],
  ['Disney+', 'MCmYXNxgcu.DisneyPlus'],
  ['Prime Video', 'evKhCgZelL.AmazonIgnitionLauncher2'],
  ['Spotify', 'rJeHak5zRg.Spotify'],
  ['MUBI', 'dChOJK7EJA.mubi']
].map(([name, appId]) => ({ name, appId }));
let apps = [];
function toast(t) {
  clearTimeout(toastTimer);
  $('#toast').textContent = t;
  toastTimer = setTimeout(() => ($('#toast').textContent = ''), 3100);
}
function popup(title, html) {
  $('#title').textContent = title;
  c.innerHTML = html;
  dialog.showModal();
}
$('#close').onclick = () => dialog.close();
function tab(v) {
  document.body.dataset.view = v;
  all('nav button').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
  window.scrollTo(0, 0);
}
all('nav button').forEach((b) => (b.onclick = () => tab(b.dataset.view)));
tab('pad');
function state(txt, on = false) {
  ready = on;
  document.body.classList.toggle('online', on);
  $('#status').textContent = txt;
  $('#link').textContent = on ? 'Bağlı' : ws ? 'Bekliyor…' : 'Bağlan';
  toast(txt);
}
function stop(t) {
  cancelHold();
  cancelSleep();
  if (mediaId) stopMedia();
  if (share) end();
  const old = ws;
  ws = null;
  clearTimeout(timer);
  old?.close();
  apps = [];
  draw();
  state(t);
}
function send(params, method = 'ms.remote.control') {
  if (!ready || ws?.readyState !== 1) {
    toast('Önce TV’ye bağlan');
    return false;
  }
  try {
    ws.send(JSON.stringify({ method, params }));
    return true;
  } catch {
    stop('Bağlantı koptu');
    return false;
  }
}
function emit(event, data) {
  return send({ event, to: 'host', data }, 'ms.channel.emit');
}
function refresh() {
  emit('ed.installedApp.get', '');
}
let searching = false;
async function findTV() {
  if (pocket || searching) return null;
  searching = true;
  try {
    const r = await fetch('/discover', { signal: AbortSignal.timeout(7500), cache: 'no-store' });
    const list = (await r.json()).addresses;
    if (
      list.length === 1 &&
      /^192\.168\.1\.\d{1,3}$/.test(list[0]) &&
      Number(list[0].split('.')[3]) < 255
    )
      return list[0];
  } catch {
  } finally {
    searching = false;
  }
  return null;
}
function connect(retry = true) {
  if (ws) return stop('Bağlantı kapatıldı');
  const name = matchMedia('(pointer:coarse)').matches ? 'Salon Mobil' : 'Salon Mac';
  try {
    let s = (ws = new WebSocket(
      'ws://' +
        ip +
        ':8001/api/v2/channels/samsung.remote.control?name=' +
        encodeURIComponent(btoa(name))
    ));
    state('TV’ye bağlanılıyor');
    timer = setTimeout(() => {
      if (ws === s) s.close();
    }, 8500);
    s.onopen = () => {
      if (ws === s) {
        clearTimeout(timer);
        timer = setTimeout(() => stop('TV izin süresi doldu'), 45000);
        state('TV’de “' + name + '” isteğine izin ver');
      }
    };
    s.onerror = s.onclose = async () => {
      if (ws !== s) return;
      const oldIP = ip,
        discover = !pocket && retry === true && !ready;
      stop(discover ? 'TV aranıyor…' : 'TV bağlantısı kesildi. Tekrar bağlan.');
      if (!discover) return;
      const address = await findTV();
      if (ws || oldIP !== ip) return;
      if (address && address !== oldIP) {
        ip = prefsStore.tv = address;
        connect(false);
      } else state('TV bulunamadı. Ağ iznini ve TV adresini kontrol et.');
    };
    s.onmessage = (e) => {
      if (ws !== s) return;
      try {
        let m = JSON.parse(e.data);
        if (m.event === 'ms.channel.connect') {
          clearTimeout(timer);
          state('TV bağlı · ' + ip, true);
          refresh();
        }
        if (['ms.channel.unauthorized', 'ms.channel.timeOut'].includes(m.event))
          stop('TV izin vermedi veya süre doldu');
        if (m.event === 'ms.error') toast('TV bu komutu kabul etmedi');
        if (m.event === 'ed.installedApp.get') {
          let d = m.data;
          for (let i = 0; i < 4 && !Array.isArray(d); i++)
            d = typeof d === 'string' ? JSON.parse(d) : d?.data;
          if (Array.isArray(d)) {
            apps = d
              .filter((a) => a?.appId && typeof (a.name || a.appName) === 'string')
              .map((a) => ({ ...a, name: a.name || a.appName }));
            draw();
          }
        }
      } catch {
        toast('TV yanıtı okunamadı');
      }
    };
  } catch {
    stop('Tarayıcı bağlantıya izin vermedi');
  }
}
$('#link').onclick = () => connect();
$('#refresh').onclick = refresh;
function launch(a, url = '') {
  if (
    emit('ed.apps.launch', {
      appId: a.appId,
      action_type: Number(a.appType) === 2 ? 'DEEP_LINK' : 'NATIVE_LAUNCH',
      metaTag: url
    })
  )
    toast(a.name + ' için açma isteği gönderildi');
}
function tile(a, label, cls) {
  let b = document.createElement('button');
  b.textContent = label;
  b.className = 'tile ' + cls;
  b.onclick = () => {
    dialog.close();
    launch(a);
  };
  return b;
}
function draw() {
  const g = $('#grid');
  g.replaceChildren();
  defaults.forEach((a, i) =>
    g.append(
      tile(
        apps.find((x) => x.name.toLowerCase().startsWith(a.name.toLowerCase().split(' ')[0])) || a,
        ['YouTube', 'NETFLIX', 'Disney+', 'prime video', 'Spotify', 'MUBI'][i],
        ['youtube', 'netflix', 'disney', 'prime', 'spotify', 'mubi'][i]
      )
    )
  );
}
draw();
$('#all').onclick = () => {
  popup(
    'Uygulamalar',
    apps.length ? '' : '<p>TV henüz bir liste göndermedi. Bağlanıp yenile düğmesine dokun.</p>'
  );
  apps.forEach((a) => c.append(tile(a, a.name, '')));
};
function key(k) {
  if (!k || Date.now() - last < 85) return;
  if (k === 'POWER' && (!ready || !confirm('TV’ye güç komutu gönderilsin mi?'))) return;
  if (
    send({ Cmd: 'Click', DataOfCmd: 'KEY_' + k, Option: 'false', TypeOfRemote: 'SendRemoteKey' })
  ) {
    last = Date.now();
    let b = $('[data-k="' + k + '"]');
    if (b) {
      b.classList.add('flash');
      setTimeout(() => b.classList.remove('flash'), 130);
    }
  }
}
function cancelHold() {
  clearTimeout(hold);
  clearInterval(repeat);
}
const continuous = ['VOLUP', 'VOLDOWN', 'CHUP', 'CHDOWN', 'LEFT', 'RIGHT', 'UP', 'DOWN'];
function bind(b) {
  let k = b.dataset.k;
  if (!continuous.includes(k)) {
    b.onclick = () => key(k);
    return;
  }
  b.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    cancelHold();
    b.setPointerCapture(e.pointerId);
    key(k);
    if (ready) hold = setTimeout(() => (repeat = setInterval(() => key(k), 185)), 420);
  };
  b.onclick = (e) => {
    if (e.detail === 0) key(k);
  };
  b.onlostpointercapture = cancelHold;
  b.oncontextmenu = (e) => e.preventDefault();
}
all('[data-k]').forEach(bind);
for (let e of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(e, cancelHold);
const dial = $('#dial');
let point;
$('#mode').onclick = (e) => {
  e.target.textContent = dial.classList.toggle('touch') ? 'Yön tuşları' : 'Kaydırma';
};
dial.onpointerdown = (e) => {
  if (!dial.classList.contains('touch')) return;
  point = [e.clientX, e.clientY];
  dial.setPointerCapture(e.pointerId);
};
dial.onpointercancel = () => (point = null);
dial.onpointerup = (e) => {
  if (!point) return;
  let x = e.clientX - point[0],
    y = e.clientY - point[1];
  point = null;
  key(
    Math.max(Math.abs(x), Math.abs(y)) < 20
      ? 'ENTER'
      : Math.abs(x) > Math.abs(y)
        ? x > 0
          ? 'RIGHT'
          : 'LEFT'
        : y > 0
          ? 'DOWN'
          : 'UP'
  );
};
$('#numbers').onclick = () => {
  popup(
    'Kanal seç',
    '<div class="tiles">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 'PRECH', 0, 'ENTER']
        .map(
          (k) =>
            '<button data-k="' + k + '">' + ({ PRECH: 'Önceki', ENTER: 'OK' }[k] || k) + '</button>'
        )
        .join('') +
      '</div>'
  );
  all('#content button').forEach(bind);
};
const map = {
  ArrowUp: 'UP',
  ArrowDown: 'DOWN',
  ArrowLeft: 'LEFT',
  ArrowRight: 'RIGHT',
  Enter: 'ENTER',
  Escape: 'RETURN',
  Backspace: 'RETURN',
  Home: 'HOME',
  m: 'MUTE',
  h: 'HOME',
  PageUp: 'CHUP',
  PageDown: 'CHDOWN',
  '+': 'VOLUP',
  '=': 'VOLUP',
  '-': 'VOLDOWN',
  ' ': 'PLAY',
  p: 'PAUSE'
};
let shortcuts = prefsStore.keysOn !== '0';
document.addEventListener('keydown', (e) => {
  if (
    !ready ||
    !shortcuts ||
    dialog.open ||
    document.hidden ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.isComposing ||
    e.target.matches('input,textarea,[contenteditable]')
  )
    return;
  if (
    e.target.matches('button:focus-visible') &&
    ['Enter', ' '].includes(e.key) &&
    !e.target.dataset.k &&
    e.target.id !== 'link'
  )
    return;
  let k = map[e.key] || (/^[0-9]$/.test(e.key) ? e.key : null);
  if (k) {
    e.preventDefault();
    if (!e.repeat || continuous.includes(k)) key(k);
  }
});
$('#keys').onclick = () => {
  popup(
    'Klavye kısayolları',
    '<p><kbd>← ↑ → ↓</kbd> Gezin &nbsp; <kbd>Enter</kbd> Seç<br><kbd>Esc</kbd> Geri &nbsp; <kbd>H</kbd> Ana ekran<br><kbd>+ −</kbd> Ses &nbsp; <kbd>M</kbd> Sessiz<br><kbd>0–9</kbd> Kanal &nbsp; <kbd>Page Up / Down</kbd> Kanal değiştir<br><kbd>Boşluk</kbd> Oynat &nbsp; <kbd>P</kbd> Duraklat</p><p>Yalnızca bu sayfa odaktayken çalışır. Yazı alanları hariçtir.</p><button>' +
      (shortcuts ? 'Kısayolları kapat' : 'Kısayolları aç') +
      '</button>'
  );
  c.querySelector('button').onclick = () => {
    shortcuts = !shortcuts;
    prefsStore.keysOn = shortcuts ? '1' : '0';
    dialog.close();
  };
};
$('form').onsubmit = (e) => {
  e.preventDefault();
  let text = $('#words').value;
  if (!text) return;
  let data = btoa(String.fromCharCode(...new TextEncoder().encode(text)));
  if (send({ Cmd: data, DataOfCmd: 'base64', TypeOfRemote: 'SendInputString' })) {
    toast('Metin komutu gönderildi');
    $('#words').select();
  }
};
$('#settings').onclick = () => {
  popup(
    'TV bağlantısı',
    '<p>Samsung UE49K6500 · Aynı Wi-Fi ağına bağlan. TV’de cihaz iznini onayla.</p><label>TV IP adresi<input id="ip" inputmode="decimal"></label><button>Kaydet ve bağlan</button><button id="findTV">TV’yi otomatik bul</button><output id="found"></output>'
  );
  $('#ip').value = ip;
  $('#findTV').hidden = pocket;
  $('#findTV').onclick = async () => {
    const output = $('#found'),
      input = $('#ip');
    output.textContent = 'UE49K6500 aranıyor…';
    const found = await findTV();
    if (found) input.value = found;
    output.textContent = found
      ? 'TV bulundu. Kaydet ve bağlan.'
      : 'Tek bir eşleşme bulunamadı. TV adresini elle girebilirsin.';
  };
  c.querySelector('button').onclick = () => {
    let v = $('#ip').value.trim();
    if (
      !/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(v) ||
      !/^\d{1,3}(\.\d{1,3}){3}$/.test(v) ||
      v.split('.').some((a) => +a > 255 || String(+a) !== a)
    )
      return alert('Geçerli bir yerel IP adresi gir.');
    stop('');
    ip = prefsStore.tv = v;
    dialog.close();
    connect();
  };
};

const post = (p, body, id = '') =>
  fetch('/' + p, {
    method: 'POST',
    headers: { 'x-salon': info.key, 'x-id': id, 'x-tv': ip },
    body,
    keepalive: p === 'stop'
  });
function end() {
  const s = share;
  if (!s) return;
  share = null;
  s.stream.getTracks().forEach((t) => t.stop());
  if (s.id) post('stop', null, s.id).catch(() => {});
  $('#share').lastChild.textContent = 'Ekranı yansıt';
  $('#share').style.color = '';
  toast('Paylaşım durdu');
}
async function start() {
  if (mediaId) return toast('Önce medya paylaşımını durdur');
  if (share || !ready) return toast('Önce TV’ye bağlan');
  dialog.close();
  let stream;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: 8 },
      audio: false
    });
    const s = (share = { stream });
    let v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.srcObject = stream;
    stream.getVideoTracks()[0].onended = end;
    await v.play();
    const r = await post('start');
    if (!r.ok) throw Error();
    const url = await r.text();
    if (share !== s) return;
    s.id = url.split('/')[3];
    $('#share').lastChild.textContent = 'Paylaşımı durdur';
    $('#share').style.color = '#ffaaaa';
    const canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d');
    async function frame() {
      if (share !== s) return;
      try {
        let scale = Math.min(1, 1280 / v.videoWidth, 720 / v.videoHeight);
        canvas.width = Math.round(v.videoWidth * scale);
        canvas.height = Math.round(v.videoHeight * scale);
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.67));
        if (share !== s) return;
        if (!(await post('frame', blob, s.id)).ok) throw Error();
        if (!s.sent) {
          s.sent = true;
          launch(
            apps.find((a) => /web browser|tarayıcı/i.test(a.name)) || {
              appId: 'org.tizen.browser',
              name: 'Web Browser'
            },
            url
          );
        }
        setTimeout(frame, 130);
      } catch {
        if (share === s) end();
      }
    }
    frame();
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    end();
    toast('Paylaşım başlatılamadı. Tarayıcı iznini ve TV IP’sini kontrol et.');
  }
}
$('#share').onclick = () => {
  if (share) return end();
  if (!ready) return toast('Önce TV’ye bağlan');
  popup(
    'Mac ekranı · Deneysel',
    '<p>TV tarayıcısında ses olmadan, düşük kare hızında gösterilir. Yalnızca güvendiğin ev ağında kullan. Yerel HTTP trafiği şifrelenmez. Gizli bilgiler içermeyen bir pencere seç. Durdurmak için tarayıcının paylaşım çubuğunu kullan.</p><button>Pencere seç</button>'
  );
  c.querySelector('button').onclick = start;
};
$('#phone').onclick = () => {
  popup(
    'Telefonda aç',
    '<p>Aynı Wi-Fi ağına bağlan ve kamerayla QR kodu okut.</p><img src="/qr" alt="Kumanda QR kodu"><p></p>'
  );
  c.lastChild.textContent = info.url;
};
$('#phone').hidden = $('#share').hidden = true;
if (location.hostname === '127.0.0.1' && location.port === '8731')
  fetch('/info')
    .then((r) => r.json())
    .then((i) => {
      if (i.url) {
        info = i;
        $('#library').hidden = false;
        $('#phone').hidden = false;
        $('#share').hidden = !navigator.mediaDevices?.getDisplayMedia;
      }
    })
    .catch(() => {});
window.addEventListener('pagehide', () => {
  cancelHold();
  end();
  stop('Bağlantı kapatıldı');
});

$('#salontv').onclick = () => {
  const salon = apps.find((a) => a.name === 'Salon' || a.appId === 'SalonTV024.Salon');
  if (ready && !salon && apps.length)
    return toast('Salon TV listesinde görünmüyor. Kurulumdan sonra listeyi yenile.');
  launch(salon || { appId: 'SalonTV024.Salon', name: 'Salon' });
};

// Remote actions require a connected socket. Never carry timers across TV sessions.
let sleepUntil = 0,
  sleepTick,
  mediaId = '',
  recognition,
  sceneBusy = false;
function cancelSleep() {
  clearInterval(sleepTick);
  sleepUntil = 0;
  $('#sleep').classList.remove('armed');
  $('#sleep').lastChild.textContent = 'Uyku';
}
function connected() {
  if (ready) return true;
  toast('Önce TV’ye bağlan');
  return false;
}
$('#sleep').onclick = () => {
  popup(
    'Uyku zamanlayıcısı',
    '<p>Bu sekme açık, cihaz uyanık ve TV bağlı kalmalı. Bağlantı koparsa sayaç iptal edilir.</p><div class="row"><button>15 dk</button><button>30 dk</button><button>60 dk</button></div><button id="cancelTimer">Sayacı iptal et</button>'
  );
  $('#cancelTimer').disabled = !sleepUntil;
  $('#cancelTimer').onclick = () => {
    cancelSleep();
    dialog.close();
    toast('Sayaç iptal edildi');
  };
  all('#content .row button').forEach(
    (b) =>
      (b.onclick = () => {
        const min = parseInt(b.textContent);
        dialog.close();
        if (!connected() || !confirm(min + ' dakika sonra TV kapatılsın mı?')) return;
        cancelSleep();
        sleepUntil = Date.now() + min * 60000;
        $('#sleep').classList.add('armed');
        function update() {
          const left = sleepUntil - Date.now();
          if (left <= 0) {
            cancelSleep();
            if (left >= -30000 && ready)
              send({
                Cmd: 'Click',
                DataOfCmd: 'KEY_POWEROFF',
                Option: 'false',
                TypeOfRemote: 'SendRemoteKey'
              });
            else toast('Geciken kapatma iptal edildi');
          } else $('#sleep').lastChild.textContent = Math.ceil(left / 60000) + ' dk';
        }
        update();
        sleepTick = setInterval(update, 1000);
      })
  );
};
async function sceneRun(movie) {
  if (sceneBusy || !connected()) return;
  sceneBusy = true;
  const socket = ws;
  try {
    const count = movie ? Math.min(5, Number(prefsStore.movieDown || '0')) : 5;
    for (let i = 0; i < count && ready && ws === socket; i++) {
      key('VOLDOWN');
      await new Promise((r) => setTimeout(r, 210));
    }
    if (!ready || ws !== socket) return;
    if (movie) launch(defaults.find((a) => a.appId === prefsStore.movieApp) || defaults[1]);
    else toast('Gece modu · Ses azaltma komutları gönderildi');
  } finally {
    sceneBusy = false;
  }
}
$('#scenes').onclick = () => {
  popup(
    'İzleme modları',
    '<button id="night">Gece · Sesi 5 kademe azalt</button><label for="film">Sinema uygulaması</label><select id="film"></select><label for="steps">Açılışta sesi azalt</label><select id="steps"><option value="0">Değiştirme</option><option value="3">3 kademe</option><option value="5">5 kademe</option></select><button class="primary" id="movie">Sinema modunu başlat</button>'
  );
  defaults.forEach((a) => $('#film').add(new Option(a.name, a.appId)));
  $('#film').value = prefsStore.movieApp || defaults[1].appId;
  $('#steps').value = prefsStore.movieDown || '0';
  $('#night').onclick = () => {
    dialog.close();
    sceneRun(false);
  };
  $('#movie').onclick = () => {
    prefsStore.movieApp = $('#film').value;
    prefsStore.movieDown = $('#steps').value;
    dialog.close();
    sceneRun(true);
  };
};
function spoken(text) {
  const phrase = text.toLocaleLowerCase('tr-TR').replace(/[.!?]/g, '').trim();
  const keys = {
    'sesi aç': 'VOLUP',
    'ses aç': 'VOLUP',
    'sesi kıs': 'VOLDOWN',
    'ses kıs': 'VOLDOWN',
    sessiz: 'MUTE',
    duraklat: 'PAUSE',
    oynat: 'PLAY',
    'sonraki kanal': 'CHUP',
    'önceki kanal': 'CHDOWN',
    geri: 'RETURN',
    'ana ekran': 'HOME',
    yukarı: 'UP',
    aşağı: 'DOWN',
    sağ: 'RIGHT',
    sol: 'LEFT',
    tamam: 'ENTER'
  };
  const app = defaults.find(
    (a) => a.name.toLowerCase() === phrase.replace(/ aç$/, '').replace('disney plus', 'disney+')
  );
  if (!(Object.hasOwn(keys, phrase) || app || ['gece modu', 'sinema modu'].includes(phrase)))
    return ($('#feedback').textContent = 'Komut tanınmadı. Yeniden dene.');
  dialog.close();
  if (!connected()) return;
  if (app) launch(app);
  else if (keys[phrase]) key(keys[phrase]);
  else sceneRun(phrase === 'sinema modu');
}
dialog.addEventListener('close', () => {
  recognition?.abort();
  recognition = null;
});
$('#voice').onclick = () => {
  popup(
    'Türkçe komut',
    '<p>“Netflix aç”, “sesi kıs”, “sonraki kanal”, “duraklat”, “geri” veya “gece modu” diyebilirsin.</p><input id="phrase" aria-label="Komut" placeholder="Komut yaz veya dikte et"><output id="feedback"></output><button id="listen" class="primary">Dinle</button><button id="apply">Komutu uygula</button><p>Tarayıcı sesi tanıma hizmetine iletebilir. Mikrofon kullanılamıyorsa telefon klavyesindeki dikte tuşunu kullan.</p>'
  );
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  $('#listen').hidden = !SR || !window.isSecureContext;
  $('#apply').onclick = () => spoken($('#phrase').value);
  $('#phrase').onkeydown = (e) => {
    if (e.key === 'Enter') spoken(e.target.value);
  };
  $('#listen').onclick = () => {
    if (recognition) return;
    const r = (recognition = new SR());
    r.lang = 'tr-TR';
    r.continuous = false;
    const out = $('#feedback');
    out.textContent = 'Dinleniyor…';
    r.onerror = () => {
      out.textContent = 'Ses alınamadı. Klavye diktesini deneyebilirsin.';
    };
    r.onend = () => {
      if (r === recognition) recognition = null;
    };
    r.onresult = (e) => {
      if (r !== recognition || !dialog.open || !$('#phrase')) return;
      $('#phrase').value = e.results[0][0].transcript;
      spoken($('#phrase').value);
    };
    try {
      r.start();
    } catch {
      recognition = null;
      out.textContent = 'Mikrofon açılamadı.';
    }
  };
};
$('#mouse').onclick = () => {
  popup(
    'Fare kontrolü',
    '<div id="cursor"><span>Fareyi burada hareket ettir</span></div><p>Sol tık seçer, sağ tık geri döner. Tekerlek yukarı ve aşağı gider. İmleç desteği uygulamaya bağlıdır.</p><button id="fallback">Yön moduna geç</button>'
  );
  const pad = $('#cursor');
  let x = 0,
    y = 0,
    then = 0,
    arrows = false;
  $('#fallback').onclick = () => {
    arrows = !arrows;
    x = y = 0;
    $('#fallback').textContent = arrows ? 'İmleç moduna geç' : 'Yön moduna geç';
    pad.firstChild.textContent = arrows ? 'Hareketle menüde gezin' : 'Fareyi burada hareket ettir';
  };
  pad.onmouseenter = () => {
    x = y = 0;
  };
  pad.onmousemove = (e) => {
    if (!ready) return;
    x += e.movementX;
    y += e.movementY;
    if (performance.now() - then < (arrows ? 175 : 45)) return;
    if (arrows) {
      if (Math.max(Math.abs(x), Math.abs(y)) < 30) return;
      key(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'RIGHT' : 'LEFT') : y > 0 ? 'DOWN' : 'UP');
    } else
      send({
        Cmd: 'Move',
        Position: { x: Math.round(x * 2), y: Math.round(y * 2), Time: '0' },
        TypeOfRemote: 'ProcessMouseDevice'
      });
    then = performance.now();
    x = y = 0;
  };
  pad.onclick = () =>
    arrows ? key('ENTER') : send({ Cmd: 'LeftClick', TypeOfRemote: 'ProcessMouseDevice' });
  pad.oncontextmenu = (e) => {
    e.preventDefault();
    key('RETURN');
  };
  pad.onwheel = (e) => {
    e.preventDefault();
    key(e.deltaY > 0 ? 'DOWN' : 'UP');
  };
};
function stopMedia() {
  const id = mediaId;
  mediaId = '';
  if (id) post('stop', null, id).catch(() => {});
  $('#library').lastChild.textContent = 'Mac’ten medya';
}
$('#library').onclick = () => {
  if (mediaId) {
    stopMedia();
    return toast('Medya paylaşımı durdu');
  }
  if (share) return toast('Önce ekran paylaşımını durdur');
  if (!connected()) return;
  popup(
    'Mac’ten medya',
    '<p>Fotoğraf veya MP4 seç. En fazla 128 MB. Dosya aynı ağdaki TV için Mac belleğinde 30 dakika tutulur. Paylaşımı buradan durdurabilirsin.</p><input id="file" type="file" accept="image/jpeg,image/png,video/mp4"><output id="feedback"></output><button class="primary" id="playFile">TV’de aç</button>'
  );
  $('#playFile').onclick = async () => {
    const file = $('#file').files[0],
      out = $('#feedback'),
      button = $('#playFile');
    if (
      !file ||
      !['image/jpeg', 'image/png', 'video/mp4'].includes(file.type) ||
      file.size > 134217728 ||
      !file.size
    )
      return (out.textContent = 'JPG, PNG veya MP4 seç. Üst sınır 128 MB.');
    button.disabled = true;
    out.textContent = 'Medya hazırlanıyor…';
    const target = ws;
    try {
      const r = await post('media', file);
      if (!r.ok) throw Error();
      const url = await r.text(),
        id = url.split('/')[3];
      if (!ready || ws !== target || !dialog.open || !button.isConnected) {
        await post('stop', null, id);
        return;
      }
      mediaId = id;
      dialog.close();
      $('#library').lastChild.textContent = 'Medyayı durdur';
      launch(
        apps.find((a) => /web browser|tarayıcı/i.test(a.name)) || {
          appId: 'org.tizen.browser',
          name: 'Web Browser'
        },
        url
      );
      setTimeout(() => {
        if (mediaId === id) stopMedia();
      }, 1800000);
    } catch {
      out.textContent = 'Paylaşım açılamadı.';
      button.disabled = false;
    }
  };
};

const version = '1.5.0';
let offline = false,
  installPrompt,
  release,
  firstFrame = 0;
requestAnimationFrame(() =>
  requestAnimationFrame(() => {
    firstFrame = Math.round(performance.now());
  })
);
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
});
if (!pocket && window.isSecureContext && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      offline = true;
      $('#install').lastChild.textContent = 'Çevrimdışı hazır';
    })
    .catch(() => {
      offline = false;
    });
}
if (pocket) $('#install').lastChild.textContent = 'Cep sürümü · Yerel';
$('#install').onclick = () => {
  if (pocket) return popup('Cep sürümü', '<p>Bu dosya Mac olmadan çalışır. TV ile aynı Wi-Fi ağına bağlan. IP değişirse bağlantı ayarlarından güncelle. Apple Music internet gerektirir.</p>');
  const phoneHome = location.hostname === '127.0.0.1' && location.port === '8732';
  const download = !phoneHome
    ? '<a class="download" download href="/Salon-Cep.html">Tek dosya indir · Salon Cep</a><p>Dosyayı JavaScript destekli bir tarayıcıda aç. Önizleme çalışmazsa aşağıdaki paketi kullan.</p><a class="download" download href="/Salon-Telefon.zip">PWA paketini indir</a>'
    : '';
  const instructions = offline
    ? 'Bu cihazda arayüz saklandı. iPhone’da Safari → Paylaş → Ana Ekrana Ekle, Android’de Chrome → Ana ekrana ekle. Kurulumdan sonra simgeyi bir kez aç ve “Çevrimdışı hazır” yazısını kontrol et.'
    : 'Tek dosyayı kaydedip yerel olarak açabilirsin. Ana ekran kurulumu için PWA paketini aç, telefonda Python 3 ile phone.py dosyasını çalıştır ve aynı telefonda http://127.0.0.1:8732/ adresini aç. Alternatif olarak güvenilen yerel HTTPS kullan.';
  popup(
    'Çevrimdışı kumanda',
    '<p>' +
      instructions +
      '</p>' +
      (installPrompt ? '<button id="addHome" class="primary">Ana ekrana ekle</button>' : '') +
      download +
      '<p>TV ile aynı Wi-Fi ağında kal. Çevrimdışı açılış için Mac gerekmez. Ağda TV arama için yerel yardımcı çalışmalı. iPhone’da yerel ağ izni veya tarayıcı kısıtları bağlantıyı etkileyebilir.</p>'
  );
  if (installPrompt)
    $('#addHome').onclick = async () => {
      const prompt = installPrompt;
      installPrompt = null;
      dialog.close();
      await prompt.prompt();
    };
};
async function updateStatus() {
  if (location.origin !== 'http://127.0.0.1:8731') return;
  try {
    const r = await fetch('/updates', { cache: 'no-store' });
    release = await r.json();
    if (release.newer) $('#updates').lastChild.textContent = 'Yeni sürüm · ' + release.latest;
  } catch {
    release = { unavailable: true };
  }
}
function statusText() {
  if (location.origin !== 'http://127.0.0.1:8731') return 'Özel GitHub deposunu Mac denetler.';
  if (!release) return 'GitHub denetleniyor…';
  if (release.unavailable) return 'GitHub erişilemedi. Mac’te Git oturumunu kontrol et.';
  return release.newer
    ? 'Yeni sürüm ' +
        release.latest +
        ' · Mac’te git pull --ff-only ile güncelle. TV için TV-Kur.command çalıştır.'
    : 'GitHub’daki son etiket · ' + release.latest;
}
$('#updates').onclick = () => {
  const heap = performance.memory?.usedJSHeapSize;
  popup(
    'Salon · ' + version,
    '<p id="release"></p><p>İlk çizim tahmini · ' +
      firstFrame +
      ' ms<br>JS belleği · ' +
      (heap ? (heap / 1048576).toFixed(1) + ' MB' : 'Bu tarayıcı bildirmiyor') +
      '<br>Çevrimdışı önbellek · ' +
      (offline ? 'Hazır' : 'Hazır değil') +
      '</p><p>TV’de otomatik açılışı denemek için Sistem → Uzman Ayarları → Son Uygulamayı Otomatik Çalıştır seçeneğini aç. Salon açıkken TV’yi kapat. Destek modele göre değişir.</p>'
  );
  if (location.origin === 'http://127.0.0.1:8731') {
    const block = document.createElement('p');
    c.append(block);
    fetch('/performance')
      .then((r) => r.json())
      .then((m) => {
        block.textContent =
          'Sunucu açılışı ' +
          m.readyMs +
          ' ms · Bellek ' +
          m.rss +
          ' MB · CPU ' +
          (m.cpu === null ? '—' : '%' + m.cpu) +
          ' · Paylaşım ' +
          (m.sharing ? 'açık' : 'kapalı');
      })
      .catch(() => {});
  }
  const line = $('#release');
  line.textContent = statusText();
  updateStatus().then(() => (line.textContent = statusText()));
};
setTimeout(updateStatus, 2000);
if (location.origin === 'http://127.0.0.1:8731')
  setInterval(() => {
    if (!document.hidden) updateStatus();
  }, 21600000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateStatus();
});

function appleLink(value) {
  try {
    const url = new URL(value);
    if (url.origin === 'https://music.apple.com' && !url.username && !url.password)
      return url.href;
  } catch {}
  return '';
}
$('#music').onclick = () => {
  popup('Apple Music',
    '<p>Müzik bu cihazda veya bağlı ses çıkışında çalar. TV’ye aktarılmaz.</p>' +
    '<input id="song" type="search" placeholder="Şarkı, sanatçı veya albüm" aria-label="Apple Music’te ara">' +
    '<a class="download" target="_blank" rel="noopener noreferrer" id="appleListen" href="https://music.apple.com/tr/">Apple Music’i aç ↗</a>' +
    '<label>Favori liste veya albüm<input id="playlist" type="url" placeholder="https://music.apple.com/…"></label>' +
    '<button id="saveMusic">Kaydet</button><output id="musicStatus"></output>' +
    '<a id="favoriteMusic" class="download" target="_blank" rel="noopener noreferrer" hidden>Favorimi aç ↗</a>');
  const input = $('#song'), link = $('#appleListen'), list = $('#playlist'), fav = $('#favoriteMusic');
  input.oninput = () => {
    const term = input.value.trim();
    link.href = 'https://music.apple.com/tr/' + (term ? 'search?term=' + encodeURIComponent(term) : '');
    link.textContent = term ? 'Apple Music’te ara ↗' : 'Apple Music’i aç ↗';
  };
  input.onkeydown = e => { if (e.key === 'Enter') link.click(); };
  function showFavorite() {
    list.value = appleLink(prefsStore.music);
    fav.hidden = !list.value;
    if (list.value) fav.href = list.value;
    else fav.removeAttribute('href');
  }
  showFavorite();
  $('#saveMusic').onclick = () => {
    const value = list.value.trim(), out = $('#musicStatus');
    if (value && !appleLink(value)) {
      out.textContent = 'music.apple.com paylaşım bağlantısı gir.';
      return;
    }
    prefsStore.music = appleLink(value);
    showFavorite();
    out.textContent = value ? 'Favori kaydedildi.' : 'Favori kaldırıldı.';
  };
};
