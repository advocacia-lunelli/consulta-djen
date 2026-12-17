/* Service worker do Lunelli Office: abre o app mesmo com internet ruim. Rede primeiro (sempre pega a versão nova); cache só como reserva.
   Só guarda arquivos do próprio site; nunca guarda as chamadas ao DJEN, Firebase, Google ou IA. */
const C = "lunelli-v3";
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(["./", "icon-192.png"])).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then(m => m || caches.match("./"))));
});
// alertas no celular: o robô de alertas envia pelo Firebase Cloud Messaging só dados ({ title, body, url, tag }) e este trecho mostra o aviso,
// mesmo com o app fechado
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { data: { body: e.data ? e.data.text() : "" } }; }
  const n = d.notification || {}, x = d.data || d;
  e.waitUntil(self.registration.showNotification(x.title || n.title || "Lunelli Office", { body: x.body || n.body || "", icon: "icon-192.png", badge: "icon-192.png", tag: x.tag || undefined, renotify: !!x.tag, data: { url: x.url || "./#alertas" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => { for (const c of cs) { if ("focus" in c) { c.navigate && c.navigate(url).catch(() => {}); return c.focus(); } } return self.clients.openWindow(url); }));
});
