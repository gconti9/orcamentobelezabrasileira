/* Service worker do Gerador de Propostas: deixa o app funcionando offline.
   Não guarda NENHUM dado de cliente: só os arquivos do app (HTML, CSS, JS, fontes, ícones). */
const VERSION = 'propostas-v2';
// Os arquivos têm hash no nome: dá para ignorar o cabeçalho Vary ao procurar no cache.
const MATCH = { ignoreVary: true };
const SCOPE = '/';
const CORE = [SCOPE, `${SCOPE}manifest.webmanifest`, `${SCOPE}icon-192.png`, `${SCOPE}icon-512.png`, '/favicon.svg'];

// Descobre os arquivos que a página usa (CSS, JS, fontes, chunks) e guarda todos.
async function collect(url, seen, cache) {
  if (seen.has(url)) return;
  seen.add(url);
  let res;
  try {
    res = await fetch(url, { cache: 'no-cache' });
  } catch {
    return;
  }
  if (!res.ok) return;
  await cache.put(url, res.clone());
  const type = res.headers.get('content-type') || '';
  if (!/html|css|javascript/.test(type)) return;
  const text = await res.text();
  const base = new URL(url, self.location.origin);
  const refs = new Set();
  for (const m of text.matchAll(/(?:href|src)="(\/_astro\/[^"]+)"/g)) refs.add(m[1]);
  for (const m of text.matchAll(/url\(\s*["']?([^"')]+\.(?:woff2?|svg|png|webp|avif))["']?\s*\)/g)) refs.add(new URL(m[1], base).pathname);
  for (const m of text.matchAll(/["'](\.{1,2}\/[^"']+\.js)["']/g)) refs.add(new URL(m[1], base).pathname);
  for (const m of text.matchAll(/["'](\/_astro\/[^"']+\.(?:js|css))["']/g)) refs.add(m[1]);
  await Promise.all([...refs].map((r) => collect(r, seen, cache)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      const seen = new Set();
      await Promise.all(CORE.map((u) => collect(u, seen, cache)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('propostas-') && k !== VERSION).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Página do app: tenta a rede (pega atualizações) e cai no cache se estiver offline.
  if (req.mode === 'navigate' && url.pathname.startsWith(SCOPE)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(VERSION);
        try {
          const fresh = await fetch(req);
          if (fresh.ok) cache.put(SCOPE, fresh.clone());
          return fresh;
        } catch {
          return (await cache.match(SCOPE, MATCH)) || Response.error();
        }
      })(),
    );
    return;
  }

  // Arquivos do app: cache primeiro (são imutáveis, com hash no nome); guarda o que ainda não tinha.
  if (url.pathname.startsWith('/_astro/') || url.pathname.startsWith(SCOPE) || url.pathname === '/favicon.svg') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(VERSION);
        const hit = await cache.match(req, MATCH);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      })(),
    );
  }
});
