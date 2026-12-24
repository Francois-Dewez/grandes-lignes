// Hors ligne : tout le jeu. Réseau d'abord, copie locale en secours (ou si le réseau traîne plus de 3 s).
// Le nom du cache est propre à ce jeu : d'autres jeux partagent la même adresse github.io.
const C = "grandes-lignes-1", F = ["./", "index.html", "style.css", "labs.js", "app.js", "contenu/1-ospf.js", "contenu/2-securite.js", "contenu/3-acl-nat.js", "contenu/4-gestion-dhcp.js", "contenu/5-wifi-lexique.js", "manifest.webmanifest", "icon.png", "icon-192.png", "fonts/barlow-500.woff2", "fonts/barlow-700.woff2", "fonts/barlow-condensed-700.woff2"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(F))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("grandes-lignes") && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const local = () => caches.open(C).then((c) => c.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? c.match("index.html") : undefined)));
  const net = fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return r; });
  const lent = new Promise((ok) => setTimeout(ok, 3000)).then(local).then((r) => r || net);
  e.respondWith(Promise.race([net, lent]).catch(() => local().then((r) => r || Response.error())));
  e.waitUntil(net.catch(() => {}));
});
