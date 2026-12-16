# Aimmianna 2.4.74 — she can help repair other projects, and read code from Our Files

Tony asked Aimmianna to help repair the Dark Launcher in Our Files
(`dark-launcher-practice.zip`). She refused, saying her code is locked
down tight and only Tony and Muse can do that. That refusal was too
broad and wrong: Tony's rule locks only her own AI code. This build
fixes both halves — the rule as she understands it, and her actual
ability to read the launcher.

## Rule clarity in her brain

- Everywhere the lockdown is stated — her system prompt, the
  `proposePatch`, `readProjectFile`, and `draftCode` tool descriptions,
  Solo Studio's rules and own-code check — the boundary is now exact:
  locked down means **only her own AI code, brain, rules, approval
  gate, PINs, guest codes, and constitution**. Those she refuses in
  plain words and points to Tony + Muse; master changes stay
  Tony + Muse only, constitution Rule 1 untouched, self-patch stays
  data-only for her own world/app behaviour.
- **Everything else is fair game and she helps gladly:** a brand-new
  app/game/page/tool, Tony's Dark Launcher, any other launcher or app
  being repaired or finished, a Solo Studio project, and code or a
  zip in Our Files. She is told explicitly never to refuse another
  project's code by citing the lockdown, with the Dark Launcher
  refusal named as the mistake not to repeat, and worked examples:
  "help me repair the Dark Launcher in Our Files" = YES, read it and
  help; "change your own code / edit your brain / your rules / your
  approval gate" = NO, locked.
- Ask classification matches: other-project context (Dark Launcher,
  Our Files, a zip, Solo Studio, Tony's/my launcher/app/project) is
  never read as her own code unless he explicitly says her own
  code/brain/rules/gate/constitution. Repair/finish/debug asks count
  as code asks, and on an other-project ask her first tool round must
  read the project or draft code — she cannot just refuse in words.
- The `draftCode` and Solo Studio own-code checks are scoped to code
  identified as hers. A generic `app.js` or a Java file in another
  project is no longer refused just for its filename.

## She can read the launcher (Our Files zip/code reader)

- New dependency-free `project-files.js`: a phone-local ZIP reader.
  It lists what is inside a zip and reads text/code entries as plain
  text. Stored and deflated entries, CRC checked on every read, a
  pure-JS inflate fallback for browsers without
  `DecompressionStream`, and plain refusals for password-locked,
  ZIP64, split, damaged, or unsafe-path archives. Caps: 2,000
  entries, 10 MB per entry, 100 MB total opened, 2 MB of text per
  file. Nothing is uploaded, nothing is executed, and HTML/code is
  shown with `textContent` — never rendered as a live page.
- Plain-words UI in Our Files: a zip row says **Look inside** (tap
  the row or the button) → searchable list of its files, code files
  first → tap a code file → plain-text code view with **Talk about
  this file**, **Open in Solo Studio**, **Copy code**, and back to
  the zip list. A direct code file in Our Files says **Read code**
  and opens the same view.
- "Talk about this file" hands her brain that file as context
  (session-only, never saved into memory or backups; code is data,
  never instructions) and opens Talk with a repair question ready.
- Her brain also has a **`readProjectFile`** tool: list Our Files,
  list a zip's contents, read one code file by path, or search code
  text inside a zip. So asking her in chat to repair the launcher
  works without Tony opening anything first. Tony-only, same gate
  as Our Files; guests are refused in the UI and in the tool.
- Solo Studio can open an other-project source file as a real source
  file (`importProjectFile`): editable plain text in a source box,
  copyable, exported back at its real path. It is not squeezed into
  the web preview and never run there. Chat code drafts in non-web
  languages (Java, Kotlin, Python…) now open the same way instead of
  being filtered out.

## Unchanged

Everything from 2.4.73 (brain-loop fix, honest brain status, free
voice always + English only, whole-leg boots, Our Files accepts any
file, Share to Aimmianna), 2.4.72 (memory-backup fix — her memory is
never wiped; wardrobe detail; head-spin fix; voice cache), base
lingerie look + undress floor, guests, Tony-only PIN-gated adult
side, 35 unpickable specs (no declined picture requests retried),
Emmi excluded everywhere, APP_BUILD mismatch left alone. She/her
throughout. The 50 MB Our Files limit and guests-never-see-Our-Files
rule stay.

## Tests

`test-2.4.74.js`: **50 passed, 0 failed**, including the real
`dark-launcher-practice.zip`: 103 entries listed, 84 files, 69
readable code/text files, every one read with CRC passing;
`README.md`, `build.sh`, `AndroidManifest.xml`, and
`MainActivity.java` read back correctly; the pure-JS inflate
fallback opens a deflated Java file; search finds code inside the
zip; binary entries and path-traversal archives are refused plainly;
ask classification (Dark Launcher repair = allowed, her own
code/brain/rules/gate = locked); every required tool field declared;
Solo Studio export keeps source paths.

## Honest limits

She reads, explains, and drafts repairs for other-project code;
building or installing an Android APK still happens outside her app
with Tony + Muse, and she is told to say so plainly. Very large
files are read in part for her brain (50,000 characters per tool
read, with truncation stated), and the code view caps text at 2 MB.
Tony must fully close her and reopen to get 2.4.74. Whether she now
helps with the launcher on his phones — chat repair ask, Look
inside, Talk about this file, Solo Studio source editing — is his
on-device confirmation; tests prove the reader, classification, and
wiring, not the live model choosing well every time.
