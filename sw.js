/* Verse2Brain – einfacher Offline-Cache für statisches Hosting (GitHub Pages). */
'use strict';
const ROOT = self.registration.scope;
const urlFor = path => new URL(path, ROOT).href;
const PREFIX = `verse2brain:${ROOT}:`;
const SHELL = PREFIX + 'shell-slim-3';
// Die vorhandenen Medien-/Bibel-Caches der großen PWA weiterverwenden.
const DATA = PREFIX + 'data-v2';
const MEDIA = PREFIX + 'media-v2';
const CHECKS = PREFIX + 'checks-slim-1';
const CORE = ['index.html', 'styles.css', 'skript.js'].map(urlFor);
const BIBLES = ['slt2000.json', 'BHS.json', 'NA28.json'].map(urlFor);
const ICONS = ['favicon.ico', 'favicon-32x32.png', 'favicon-16x16.png',
  'apple-touch-icon.png', 'site.webmanifest'].map(name => urlFor('favicon/' + name));
const DAY = 24 * 60 * 60 * 1000;
const HOUR = DAY / 24;
const pending = new Map();
const offline = () => new Response(null, {status: 503});
const isHTML = res => /text\/html/i.test(res.headers.get('content-type') || '');
const complete = res => res.status === 200 && !isHTML(res) && !res.headers.has('content-range');
const match = async (name, key) => {
  try { return await (await caches.open(name)).match(key); } catch (_) { return undefined; }
};
async function put(name, key, res) {
  try { await (await caches.open(name)).put(key, res); return true; } catch (_) { return false; }
}
async function checked(url, status = 200) {
  await put(CHECKS, url, new Response(null, {status, headers: {'x-v2b-checked': String(Date.now())}}));
}
async function freshCheck(url, ttl) {
  const res = await match(CHECKS, url);
  return res && Date.now() - Number(res.headers.get('x-v2b-checked')) < ttl ? res : null;
}

self.addEventListener('install', event => event.waitUntil((async () => {
  // Ein unvollständiger App-Shell-Download darf die alte Version nicht ersetzen.
  const cache = await caches.open(SHELL);
  await cache.addAll(CORE.map(url => new Request(url, {cache: 'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(PREFIX + 'shell-') && key !== SHELL || key === PREFIX + 'metadata-v2') {
      await caches.delete(key);
    }
  }
  // Nur den nicht mehr benötigten Katalog entfernen, Bibeln und Medien behalten.
  try { await (await caches.open(DATA)).delete(urlFor('offline-index.json')); } catch (_) {}
  await self.clients.claim();
})()));

// App-Code online auf Aktualität prüfen; bei schlechter Verbindung lokal starten.
async function shell(url) {
  const saved = await match(SHELL, url);
  const controller = new AbortController();
  const timer = saved ? setTimeout(() => controller.abort(), 3500) : null;
  try {
    const res = await fetch(url, {cache: 'no-cache', signal: controller.signal});
    if (res.status === 200 && (url === CORE[0] || !isHTML(res))) {
      await put(SHELL, url, res.clone());
      return res;
    }
    return saved || res;
  } catch (_) { return saved || offline(); }
  finally { clearTimeout(timer); }
}

// Vollständigen GET ohne Range anfordern. Safari lädt Audio sonst oft nur
// in kleinen Teilstücken, die nicht für eine spätere Offline-Wiedergabe reichen.
// Gleichzeitige Abrufe derselben Datei teilen einen einzigen Download.
async function download(url, name, saved) {
  if (!pending.has(url)) {
    const job = (async () => {
      const headers = new Headers();
      if (saved?.headers.get('etag')) headers.set('If-None-Match', saved.headers.get('etag'));
      if (saved?.headers.get('last-modified')) headers.set('If-Modified-Since', saved.headers.get('last-modified'));
      try {
        const res = await fetch(url, {headers, cache: name === MEDIA && !saved ? 'no-store' : 'no-cache'});
        if (res.status === 304 && saved) { await checked(url); return saved; }
        if (complete(res)) {
          if (await put(name, url, res.clone())) await checked(url);
          return res;
        }
        // Medien-404 nie merken: neue Uploads beim nächsten Zugriff entdecken.
        // Fehlende Bibel-/Icon-Dateien weiterhin kurz merken. Gute Dateien behalten.
        if (!saved && (res.status === 404 || res.status === 410 || isHTML(res))) {
          if (name !== MEDIA) await checked(url, 404);
          return new Response(null, {status: 404});
        }
        return saved || res;
      } catch (_) { return saved || offline(); }
    })();
    pending.set(url, job);
    job.finally(() => pending.delete(url));
  }
  return (await pending.get(url)).clone();
}
async function refresh(url, name, saved) {
  if (!await freshCheck(url, DAY)) await download(url, name, saved);
}
async function resource(event, url, name) {
  const saved = await match(name, url);
  if (saved) {
    // Sofort aus dem Cache antworten; höchstens einmal pro Tag revalidieren.
    event.waitUntil(refresh(url, name, saved).catch(() => {}));
    return saved;
  }
  if (name !== MEDIA && (await freshCheck(url, HOUR))?.status === 404) {
    return new Response(null, {status: 404});
  }
  return download(url, name);
}

// Der bestehende Code sucht Medien mit HEAD. Auch diese Prüfungen müssen
// offline aus dem Cache beantwortet werden, sonst erscheinen die Player nicht.
async function mediaHead(event, url) {
  const saved = await match(MEDIA, url);
  if (saved) {
    event.waitUntil(refresh(url, MEDIA, saved).catch(() => {}));
    return new Response(null, {headers: saved.headers});
  }
  // Alte negative Cache-Einträge bewusst ignorieren; auch den HTTP-Cache
  // für diese Existenzprüfung nicht verwenden. Vorhandene Medien bleiben lokal.
  try {
    const res = await fetch(url, {method: 'HEAD', cache: 'no-store'});
    if (res.status === 404 || res.status === 410 || isHTML(res)) {
      return new Response(null, {status: 404});
    }
    return res;
  } catch (_) { return offline(); }
}

// Single-range-Anfragen (einschließlich bytes=0-1 und Suffix-Ranges) aus
// vollständigen Dateien bedienen. Das ist für iOS/Safari und Spulen wichtig.
async function rangeResponse(res, range) {
  if (!range || res.status !== 200) return res;
  const blob = await res.blob();
  const size = blob.size;
  const m = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  const headers = new Headers(res.headers);
  headers.delete('content-encoding');
  headers.delete('transfer-encoding');
  headers.set('accept-ranges', 'bytes');
  let start, end;
  if (m && (m[1] || m[2])) {
    start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) {
    headers.set('content-range', `bytes */${size}`);
    headers.set('content-length', '0');
    return new Response(null, {status: 416, headers});
  }
  headers.set('content-range', `bytes ${start}-${end}/${size}`);
  headers.set('content-length', String(end - start + 1));
  return new Response(blob.slice(start, end + 1), {status: 206, headers});
}

self.addEventListener('fetch', event => {
  const req = event.request, url = req.url;
  if (!url.startsWith(ROOT) || !['GET', 'HEAD'].includes(req.method)) return;
  const path = new URL(url).pathname;
  const media = path.startsWith(new URL('media/', ROOT).pathname);
  const data = BIBLES.includes(url) || path.startsWith(new URL('favicon/', ROOT).pathname);
  if (req.method === 'GET' && (CORE.includes(url) || req.mode === 'navigate' &&
      [new URL(ROOT).pathname, new URL(CORE[0]).pathname].includes(path))) {
    event.respondWith(shell(req.mode === 'navigate' ? CORE[0] : url));
  } else if (media && req.method === 'HEAD') {
    event.respondWith(mediaHead(event, url));
  } else if (req.method === 'GET' && (media || data)) {
    event.respondWith((async () => {
      const res = await resource(event, url, media ? MEDIA : DATA);
      // Falls der vollständige GET nicht möglich war, normales Streaming zulassen.
      if (media && res.status !== 200 && res.status !== 404 && req.headers.has('range')) {
        try { return await fetch(req); } catch (_) { return res; }
      }
      return media ? rangeResponse(res, req.headers.get('range')) : res;
    })().catch(offline));
  }
});

// Beim Start und Wiederverbinden Bibeltexte und App-Symbole automatisch
// vorbereiten. Medien werden nur bei tatsächlichem Zugriff gespeichert.
self.addEventListener('message', event => {
  if (event.data !== 'V2B_PREPARE') return;
  event.waitUntil((async () => {
    for (const url of [...BIBLES, ...ICONS]) {
      const saved = await match(DATA, url);
      if (saved) await refresh(url, DATA, saved);
      else if ((await freshCheck(url, HOUR))?.status !== 404) await download(url, DATA);
    }
  })());
});
