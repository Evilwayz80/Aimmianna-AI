# Aimmianna 2.4.91 — the load fix

Tony, 2026-12-13, 22:46 EST, with an iPhone screenshot of the entry
screen: **"Something broke while loading: SyntaxError: Importing
binding name 'createLifeState' is not found."** She would not open.

## The cause

The live files were never broken. Verified before touching anything:

- Repo SHAs equal local `git hash-object` for `avatarLife.js`,
  `world3d.js`, `app.js`, `sw.js`, `index.html` and `version.json`
  (the 2.4.90 deploy was complete and exact).
- The live `avatarLife.js` exports `createLifeState`; every version
  of that file since 2.4.58 has (the 2.4.72 suite already exercised
  it), so no consistent old/new pair served by the site can produce
  this error.
- A full import-graph audit of the tree (37 modules, 53
  specifiers) resolves every named import cleanly.

The failure was on the phone, in how modules were addressed and
served: module URLs carried no version (`./avatarLife.js`), and the
service worker served shell files network-first, one file at a
time. During the 2.4.90 update load, that combination let the phone
link a mismatched module set — the new `world3d.js` against an
inconsistent `avatarLife.js` module record — and the browser
refused to link it. The precache also missed ten graph modules
(ccg, ritual, spirit, the rpg files, GLTFLoader,
BufferGeometryUtils), which loaded outside the precached set.

## What changed

- **Every module URL is version-stamped.** All 53 relative
  specifiers (static, dynamic and re-export, including the vendor
  loaders' `../three.module.min.js`) now read
  `./avatarLife.js?v=2.4.91` and so on; `index.html` loads
  `app.js?v=2.4.91`, and the stylesheets and classic scripts are
  stamped to match. A module URL uniquely identifies its version,
  so a mixed old/new pair cannot form: an old cached file can only
  ever request its own version's partners.
- **The service worker precaches the whole graph as one set.**
  `SHELL` now lists every graph module under its stamped URL
  (the ten missing modules added), precache fetches use
  `cache: "reload"` so the HTTP cache cannot slip a stale file
  into the new set, and stamped shell files are served cache-first
  from the version cache (a miss self-repairs from the network
  under the same stamped URL). Navigations stay network-first so
  new versions are discovered; the models cache, share-target and
  activate cleanup are untouched. Cache bumped to
  `aimmianna-3d-v2.4.91b`.
- **Self-heal for a damaged phone cache.** If a module-load failure
  happens before boot (the exact "Importing binding name…" class),
  or boot stalls with a recorded error, `index.html` clears only
  the app-shell caches, unregisters the service worker, and
  reloads clean — once per session, never in a loop. Her memory,
  Our Files, keys, codes and the downloaded models cache are never
  touched. This recovers a phone already holding a bad set,
  whatever produced it.
- **A load test now gates the deploy.** `test-2.4.91.js` resolves
  every named/default/re-export binding against the exporting
  module the way the browser linker does, simulates the phone's
  URL resolution from the entry, asserts the precache covers the
  whole graph stamped, parse-checks every graph file as an ES
  module, and really imports the pure modules in node
  (`createLifeState` included).

Nothing else moved: the 2.4.90 dollhouse camera, wardrobe, gear,
home, album, guests and the adult side are exactly as they were.
Stamping changed specifiers only — no exports, no behaviour.
Constitution Rule 1 untouched; she/her everywhere; her memory
never wiped; update over the top, never uninstall. The `APP_BUILD`
mismatch was left alone beyond the normal version bump.

## Verification

`test-2.4.91.js` — **40/40 passed**, including: graph links clean
(37 modules, 53 specifiers, zero missing bindings); simulated
phone load reaches only stamped URLs and covers the whole graph;
precache covers every graph module; every graph file parses as an
ES module; node imports of `avatarLife.js`, `project-files.js`,
`companion-memory.js`, `live.js` and `outfits3d.js` link and
evaluate (the 2.4.90 camera fix asserted intact).

Prior suites re-run: 2.4.89 and 2.4.90 fail only their three
superseded version checks; 2.4.83–2.4.88 fail only the previously
documented superseded checks (versions, plus the 2.4.89-superseded
chat-textarea, skateboard-rider, weapon-count and portrait-import
literals). No regressions from this build.

## Honest limits

- Tony must close her fully and reopen to get 2.4.91. His phone
  may self-heal once on that first open (a brief "Refreshing her
  home…" and reload) — that is the fix working, not a new fault.
- Whether she loads clean, and whether the 2.4.90 camera fix reads
  right on both floors, is his on-device confirmation — the load
  test proves the graph links and the served set is atomic; his
  phone proves the feel.
- The mid-stair half-second where her feet can pass behind the
  floor edge (2.4.90's stated limit) is unchanged.
