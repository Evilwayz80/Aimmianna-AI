/* Aimmianna 3D service worker — network-first for the app shell, cache-first for
   images/models, never caches /api/ or third-party (Gemini, Spotify, YouTube).
   2.4.22 — the iPhone crash fix: model chunk files (.part) live in their own
   PERSISTENT cache ("aimmianna-models"), keyed by full URL (the ?v= query is
   part of the key), and NEVER in the version cache. The version cache is
   deleted on every deploy, so chunks in it meant the first load of a new
   version had a cold cache and had to swallow ~200 MB of models at once —
   iOS killed Safari for memory. Now a new version re-downloads only the
   models whose ?v= changed; the rest stay warm. No file over ~5 MB ever
   goes into the version cache either.
   2.4.24 — models are Draco-compressed; the Draco decoder (vendor/draco/)
   is precached with the shell so the first model load never waits on it. */
const VERSION = "aimmianna-3d-v2.4.90b";
const MODELS_CACHE = "aimmianna-models";
const MAX_VERSION_CACHE_BYTES = 5 * 1024 * 1024;
const SHELL = [
  "./", "index.html", "styles.css", "app.js", "companion-memory.js", "master-release.js", "master-release-config.js", "world3d.js", "outfits3d.js", "cards.js", "game-updates.js", "live.js", "assets/cards/m_bunny.webp", "assets/cards/m_mew.webp", "assets/cards/m_pip.webp", "assets/cards/m_coral.webp", "assets/cards/m_ember.webp", "assets/cards/m_lune.webp", "assets/cards/m_raven.webp", "assets/models/outfit3d-mask.png", "assets/models/autumn-mask.png", "assets/models/summer-mask.png", "assets/models/tony-mask.png", "assets/models/face-mask.png", "assets/models/faceskin-mask.png", "draw.js", "draw.css", "backup.js", "studio.js", "media-accounts.js", "vendor/three.module.min.js",
  "SAYINGS.json", "manifest.webmanifest", "assets/figure/aimmianna_human_fullbody.png", "assets/portraits/portrait-masks.png", "assets/portraits/portrait-arms.png", // 2.4.86: her portrait outfit painting masks
  "assets/models/topshape-overlay.png", // 2.4.88: top silhouettes — necklines, sleeves, hems per outfit
  "avatarLife.js", // 2.4.58: idle-life + wander math for the 3D avatar
  "life-sim.js", "life-rules.js", "life-figures.js", "life-lessons.js", "life-stories.js", "life-projects.js",
  "life-signals.js", "life-signal-camera.js", "life-signal-sessions.js",
  "vendor/loaders/DRACOLoader.js",
  "vendor/draco/draco_decoder.js", "vendor/draco/draco_decoder.wasm", "vendor/draco/draco_wasm_wrapper.js",
  "vendor/jsqr.js", "vendor/qrcode-generator.js" // 2.4.51: QR scan/generate, precached so the panel works cold
  , "tools.js", // 2.4.60: Tools & Skills module
  "project-files.js" // 2.4.74: read other-project code/zips from Our Files
  , "linux-bridge.py" // 2.4.60: Linux Bridge script, downloadable from Tools & Skills
];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
// 2.4.38: skipWaiting once the new shell is cached, so a close + reopen
// actually activates the new version instead of leaving the old worker
// in "waiting" until every client closes (home-screen apps can hold the
// old worker for days). The in-app updater already posts skipWaiting
// when Tony taps Update; this covers the plain close/reopen path.
self.addEventListener("activate", (e) => {
  // Old version caches go; the models cache stays — it is persistent by
  // design (its name never starts with "aimmianna-3d-").
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("aimmianna-3d-") && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", (e) => { if (e.data === "skipWaiting") self.skipWaiting(); });
function cacheableInVersion(res) {
  if (!res.ok) return false;
  const len = Number(res.headers.get("content-length") || 0);
  return !len || len <= MAX_VERSION_CACHE_BYTES; // unknown length: allow (small shell files); known big files: never
}
/* 2.4.73 — Share to Aimmianna (Android Web Share Target).
   Tony's Samsung picker browses INTO a zip like a folder instead of
   sending it whole, so she now appears in the Android share sheet:
   Share -> Aimmianna sends the file here as a multipart POST. The
   file is stored WHOLE in the same Our Files IndexedDB store the
   picker uses ("aimmianna-files-v1"), with the same 50 MB limit and
   a plain-words refusal over it. A small receipt in a separate
   share database tells the app what landed, so it can open Our
   Files and confirm plainly. Shared text/links ride in the receipt
   and become a note. Guests never see Our Files: the app mirrors
   the device role into the share database, and a guest device's
   share is refused here before anything is stored. This works from
   the installed app on Android; iPhone Safari offers no share
   target, and the app says so plainly. */
const SHARE_FILES_DB = "aimmianna-files-v1";
const SHARE_DB = "aimmianna-share-v1";
const SHARE_MAX_BYTES = 50 * 1024 * 1024;
function shareId() {
  try { if (self.crypto && self.crypto.randomUUID) return self.crypto.randomUUID(); } catch (e) {}
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}
function shareDbOpen(name, stores) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const store of stores) {
        if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("share-idb-open"));
  });
}
function shareIdbRequest(dbName, stores, store, mode, run) {
  return shareDbOpen(dbName, stores).then((db) => new Promise((resolve, reject) => {
    const req = run(db.transaction(store, mode).objectStore(store));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("share-idb"));
  }));
}
function shareFileType(name, type) {
  const m = String(name || "").toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = m ? m[1] : "";
  if (ext === "zip") return "application/zip";
  if (ext === "json") return "application/json";
  if (["java", "kt", "xml", "py", "js", "html", "css", "gradle", "sh", "properties", "yml", "yaml"].indexOf(ext) !== -1) return "text/plain";
  return type || "";
}
async function handleShareTarget(request) {
  const receipt = {
    id: shareId(), at: Date.now(), status: "ok",
    saved: [], refused: [], title: "", text: "", url: ""
  };
  try {
    const roleRec = await shareIdbRequest(SHARE_DB, ["receipts", "meta"], "meta", "readonly", (s) => s.get("role")).catch(() => null);
    const form = await request.formData();
    receipt.title = String(form.get("title") || "").slice(0, 300);
    receipt.text = String(form.get("text") || "").slice(0, 2000);
    receipt.url = String(form.get("url") || "").slice(0, 2000);
    const files = form.getAll("files").filter((f) => f && typeof f === "object" && typeof f.size === "number" && f.name);
    if (roleRec && roleRec.role === "guest") {
      receipt.status = "guest";
      receipt.saved = [];
      receipt.refused = files.map((f) => ({ name: f.name || "file", size: f.size || 0, reason: "guest" }));
      receipt.title = ""; receipt.text = ""; receipt.url = "";
    } else {
      for (const file of files) {
        if (file.size > SHARE_MAX_BYTES) {
          receipt.refused.push({ name: file.name || "file", size: file.size || 0, reason: "too-big" });
          continue;
        }
        const meta = {
          id: shareId(), name: file.name || "file",
          type: shareFileType(file.name, file.type), size: file.size || 0,
          at: Date.now(), cloud: false, thumb: null
        };
        try {
          await shareIdbRequest(SHARE_FILES_DB, ["files"], "files", "readwrite", (s) => s.put({ ...meta, blob: file }));
          receipt.saved.push(meta);
        } catch (e) {
          receipt.refused.push({ name: meta.name, size: meta.size, reason: "storage" });
        }
      }
    }
  } catch (e) {
    receipt.status = "error";
  }
  try {
    await shareIdbRequest(SHARE_DB, ["receipts", "meta"], "receipts", "readwrite", (s) => s.put(receipt));
  } catch (e) { /* the file itself is already in Our Files; only the confirmation receipt is lost */ }
  const landing = new URL("./index.html?shared=" + encodeURIComponent(receipt.id), self.registration.scope);
  return Response.redirect(landing.href, 303);
}
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const reqUrl = new URL(req.url);
  if (req.method === "POST" && reqUrl.origin === location.origin && reqUrl.pathname.endsWith("/share-target")) {
    e.respondWith(handleShareTarget(req));
    return;
  }
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.indexOf("/api/") !== -1 || url.pathname.endsWith("version.json")) return;
  // Model chunks: their own persistent cache, keyed by full URL (?v= included).
  if (url.pathname.includes(".part")) {
    e.respondWith(caches.open(MODELS_CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()).catch(() => {}); return res; }))));
    return;
  }
  const isAsset = /\/assets\/|\/vendor\//.test(url.pathname);
  if (isAsset) {
    e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (cacheableInVersion(res)) c.put(req, res.clone()).catch(() => {}); return res; }))));
    return;
  }
  e.respondWith(caches.open(VERSION).then((c) => fetch(req).then((res) => {
    if (cacheableInVersion(res)) c.put(req, res.clone()).catch(() => {});
    return res;
  }).catch(async () => await c.match(req) || (req.mode === "navigate" ? await c.match("index.html") : null) || Response.error())));
});
