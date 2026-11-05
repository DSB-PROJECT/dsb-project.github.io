/* DSB PROJECT 3.0 · service worker
 * Halaman selalu diambil dari internet lebih dulu (versi terbaru langsung dipakai);
 * bila sinyal hilang, dipakai salinan terakhir. Berkas bernama-acak di assets/ disimpan.
 * Data usaha TIDAK pernah disimpan di sini: semua lewat Supabase. */
const SIMPAN = "dsb-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== SIMPAN) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  if (url.origin !== self.location.origin) return; // Supabase, font, dll. tidak disentuh
  if (url.pathname.endsWith("/versi.json")) return; // pemeriksa versi selalu langsung
  if (r.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const segar = await fetch(r, { cache: "no-store" });
        (await caches.open(SIMPAN)).put("./", segar.clone());
        return segar;
      } catch {
        return (await caches.match("./")) || Response.error();
      }
    })());
    return;
  }
  if (url.pathname.includes("/assets/")) {
    e.respondWith((async () => {
      const ada = await caches.match(r);
      if (ada) return ada;
      const segar = await fetch(r);
      if (segar.ok) (await caches.open(SIMPAN)).put(r, segar.clone());
      return segar;
    })());
  }
});
