// test-2.4.85.js — harness checks for the 2.4.85 fixes.
// Run: node test-2.4.85.js
const fs = require("fs");
const read = (f) => fs.readFileSync(f, "utf8");
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) { pass++; } else { fail++; console.log("FAIL:", name); } };

const css = read("styles.css"), html = read("index.html"), app = read("app.js"),
  w3 = read("world3d.js"), st = read("studio.js"), sw = read("sw.js"),
  vj = JSON.parse(read("version.json"));

// ---- version ----
ok(app.includes('const VERSION = "Aimmianna 3D v2.4.85"'), "app version 2.4.85");
ok(sw.includes("aimmianna-3d-v2.4.85b"), "sw cache 2.4.85b");
ok(vj.webVersion === "2.4.85" && vj.webBuild === 330, "version.json 2.4.85/330");

// ---- fix 1: reverse typing ----
ok(css.includes(".sheet.open { transform: none; }"), "open sheet has no transform");
ok(/body\.chat-first #sheet \{[^}]*transform: none;/.test(css), "chat-first sheet has no transform");
ok(css.includes(":where(input, textarea, select)"), "input direction guard exists");
ok(/:where\(input, textarea, select\) \{ direction: ltr;/.test(css), "guard pins ltr");
ok(!/direction:\s*rtl/.test(css), "no rtl anywhere");
ok(!/scaleX\(-1\)/.test(css), "no mirrored scaleX");
ok(html.includes('id="chatInput"') && /<input[^>]*id="chatInput"[^>]*dir="ltr"/.test(html), "chatInput dir=ltr");
ok(app.includes('document.addEventListener("focusin"'), "caret guard listener present");
ok(app.includes("setSelectionRange(n, n)"), "caret guard moves caret to end");

// ---- fix 2: furniture ----
for (const pose of ["sit", "bath", "lie", "crossleg"])
  ok(new RegExp("\\b" + pose + ": \\{").test(w3), "POSE_BONES has " + pose);
ok(w3.includes("HER_LEG_SIT") && w3.includes("angle: 1.42"), "sit thigh bend present");
ok(w3.includes('p.rotation.order = "YXZ"'), "lie pivot rotation order");
ok(w3.includes("pose.heading"), "lie/sit heading used");
ok(w3.includes("her.pos.y = s && s.y != null ? s.y"), "arrival applies spot y");
ok(w3.includes('couch:          { room: "living",   x: -3.44, z: 0.27, pose: "sit", y: 0.18, heading: 2.96 }'), "couch spot measured");
ok(w3.includes('salon_chair:    { room: "salon",    x: 23.2,  z: -2.45, pose: "sit", y: 0.27, heading: 0 }'), "salon chair spot sits");
ok(w3.includes('tub:            { room: "bathroom", x: 11.3,  z: -3.25, pose: "bath", y: 0.12, heading: Math.PI / 2 }'), "tub spot reclines along tub");
ok(w3.includes('bed:            { room: "bedroom",  x: -12.35, z: -2.2, pose: "lie", y: 0.66 }'), "bed spot on covers");
ok(w3.includes('hammock:        { room: "yard",     x: 7.8,   z: 6.85, pose: "lie", y: 0.5, heading: Math.PI / 2 }'), "hammock spot along ropes");
ok(w3.includes("23.2, 1.05, -2.78, salonChairG"), "salon chair back behind her");
ok(w3.includes("tonySalonChair"), "Tony salon chair exists");
ok(w3.includes("nailStool"), "nail stool exists");
ok(w3.includes("g.position.set(0, 0.08, 0.02)"), "skateboard wheels touch ground");
ok(w3.includes("fig.group.position.y += skate.boards[rider] ? 0.103 : 0.005"), "rider stands on deck");
ok(w3.includes('salon_chair:   { x: 24.15, z: -2.45, y: 0.13, heading: 0, pose: "sit" }'), "Tony salon join measured");
ok(w3.includes('hammock:       { x: 7.8, z: 7.18, y: 0.5, heading: Math.PI / 2, pose: "lie" }'), "Tony hammock join measured");

// ---- fix 3: developer workflow ----
for (const fn of ["makePlan", "buildStep", "testFix", "finishBuild", "devLoop", "devShift", "shareBuild"])
  ok(st.includes("function " + fn) || st.includes("async function " + fn), "studio has " + fn);
ok(st.includes("devShift(name, want) { return devShift(name, want); }"), "devShift exported");
ok(st.includes('"finished"') && st.includes('finished: "Finished — play it"'), "finished stage exists");
ok(st.includes("Finished build v"), "finished-build wording");
ok(!st.includes("It lands as a Draft"), "draft wording gone from build ask");
ok(st.includes("OWN_CODE.test(askText)"), "plan keeps own-code lock");
ok(app.includes("studio.devShift(project, project)"), "job shift runs real dev work");
ok(!app.includes("draft packaged"), "job report no longer says draft packaged");
ok(!app.includes("Draft only — nothing goes live"), "job report no longer draft-only");
ok(app.includes("finished build"), "job report finished-build wording");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
