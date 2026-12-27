const CACHE_PREFIX = 'deutschflow-web:';
const CACHE_VERSION = CACHE_PREFIX + '0.28.0-public';
const SHELL = [
  'books-data.js', 'books.js',
  'index.html', 'deutschflow.webmanifest', 'web-icon.png', 'web-app.js',
  'styles.css', 'vocabulary.css', 'situation.css', 'vorkurs.css', 'football-commentary.css',
  'data.js', 'a2-data.js', 'advanced-data.js', 'vocabulary-extra-data.js', 'word-study-data.js',
  'situation-data.js', 'situation-extra-data.js', 'vorkurs-data.js', 'grammar-data.js', 'daily-extra-data.js', 'sentence-guide.js',
  'roleplay-data.js', 'roleplay-extra-data.js', 'speech-manifest.js', 'partner-speech-manifest.js',
  'roleplay-practice-manifest.js', 'football-commentary-data.js', 'football-commentary-manifest.js',
  'coach-data.js', 'coach.js', 'pronunciation-data.js', 'pronunciation-manifest.js', 'pronunciation.js', 'study-tools.js',
  'vocabulary.js', 'word-practice.js', 'situation.js', 'vorkurs.js', 'football-commentary.js', 'updates.js', 'app.js'
];

self.addEventListener('install', event => {
  const files = SHELL.map(path => new Request(new URL(path, self.registration.scope), {cache: 'reload'}));
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(files)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names
    .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_VERSION)
    .map(name => caches.delete(name))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const scope = self.registration.scope;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  if (request.mode === 'navigate') {
    const url = new URL(request.url);
    if (url.pathname === new URL(scope).pathname || url.pathname === new URL('index.html', scope).pathname) {
      event.respondWith(caches.open(CACHE_VERSION).then(async cache =>
        await cache.match(new URL('index.html', scope)) || fetch(request)
      ));
      return;
    }
  }
  if (new URL(request.url).pathname.endsWith('.mp3')) {
    event.respondWith(serveAudio(request));
    return;
  }
  event.respondWith(caches.open(CACHE_VERSION).then(async cache => await cache.match(request) || fetch(request)));
});

async function serveAudio(request) {
  const cache = await caches.open(CACHE_VERSION);
  let full = await cache.match(request.url);
  if (!full) {
    // Safari usually asks for the first two bytes. Cache the complete file and serve the requested range.
    full = await fetch(request.url, {credentials: 'same-origin'});
    if (full.status !== 200 || !full.headers.get('Content-Type')?.startsWith('audio/')) {
      return fetch(request);
    }
    try { await cache.put(request.url, full.clone()); } catch (_) { /* Continue playback if the cache is full. */ }
  }
  const range = request.headers.get('Range');
  return range ? sliceAudio(full, range) : full;
}

async function sliceAudio(response, range) {
  const bytes = await response.blob();
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
  const size = bytes.size;
  if (!match || (!match[1] && !match[2])) return invalidRange(size);
  const start = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0);
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start >= size || start > end) return invalidRange(size);
  const type = response.headers.get('Content-Type') || 'audio/mpeg';
  return new Response(bytes.slice(start, end + 1, type), {
    status: 206,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Content-Type': type
    }
  });
}

function invalidRange(size) {
  return new Response(null, {status: 416, headers: {'Content-Range': `bytes */${size}`}});
}
