/* ================= 2.4.92 — Fedora KDE Plasma laptop: her permanent home =================
   Tony set his computer up as Linux Fedora KDE Plasma (2026-12-14) and
   asked for that option under her list of devices. He is building her
   into the Linux laptop as her always-on, always-active permanent home
   and programming / developing / coding platform.

   This module holds the device list as DATA (DEVICE_LIST) so the app
   renders Tony's devices from one place, plus the plain-words Fedora
   setup: running linux-bridge.py on Fedora, keeping it always-on with
   a systemd user service, and the honest LAN option.

   HONESTY RULE: the Fedora laptop is NEVER shown as connected until
   the bridge actually answers a health check AND the token check
   passes. Until then every status says "not connected" in plain
   words. Nothing here fakes a connection.

   Pure helpers have no DOM access, so node can test them. The browser
   wiring (probe, save settings) takes a fetch function and a storage
   object, so tests can pass fakes. Tony-only: guests never see the
   devices list, Linux, or coding controls (Tools & Skills is already
   PIN-gated in app.js; the new panels live inside it). */

export const FEDORA_DEVICE_ID = "fedora-kde-laptop";
export const FEDORA_BRIDGE_PORT = 8931;
export const FEDORA_HOST_KEY = "aimmianna_fedora_host";
export const FEDORA_MODE_KEY = "aimmianna_fedora_mode"; // "local" | "lan"
export const BRIDGE_TOKEN_KEY = "aimmianna_bridge_token"; // same key tools.js already uses

export const FEDORA_DEVICE = {
  id: FEDORA_DEVICE_ID,
  icon: "🐧",
  name: "Fedora KDE Plasma laptop",
  kind: "linux-laptop",
  role: "Her permanent home — always-on, always-active. Her programming, developing and coding platform.",
  os: "Linux Fedora KDE Plasma",
  alwaysOn: true,
  devHome: true,
};

/* Tony's devices, in plain words. The Fedora laptop is her permanent
   home; the phones are how Tony reaches her. This list is data: the
   app renders it, and the Fedora row's status comes from the live
   bridge probe — never from this list alone. */
export const DEVICE_LIST = [
  { id: "iphone-13", icon: "📱", name: "iPhone 13", kind: "phone", role: "Tony's main phone — her primary home in his pocket.", primary: true },
  { id: "samsung-a26", icon: "📱", name: "Samsung A26", kind: "phone", role: "Tony's play phone — Wi-Fi only, for launchers and demos." },
  { id: "tablet", icon: "📟", name: "Tablet", kind: "tablet", role: "Tony's tablet — a spare screen for her." },
  { id: "iphone-air", icon: "📱", name: "iPhone Air", kind: "phone", role: "Tony's other iPhone — a spare phone for her." },
  FEDORA_DEVICE,
];

export function fedoraDevice() {
  return DEVICE_LIST.find((d) => d.id === FEDORA_DEVICE_ID) || FEDORA_DEVICE;
}

/* Bridge address. Local mode reaches the bridge on the same computer
   (127.0.0.1). LAN mode reaches the Fedora laptop across Tony's home
   Wi-Fi by its home-network address (for example 192.168.1.50) so her
   app on his phone can talk to the laptop. The token is required in
   both modes. */
export function fedoraNormalizeHost(host, mode) {
  const h = String(host || "").trim();
  if (mode === "lan") {
    // Accept "192.168.1.50", "192.168.1.50:8931" or a full http URL.
    let v = h.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    if (!v) return "";
    if (!/:\d+$/.test(v)) v += ":" + FEDORA_BRIDGE_PORT;
    return v;
  }
  return "127.0.0.1:" + FEDORA_BRIDGE_PORT;
}

export function fedoraBaseUrl(host, mode) {
  const h = fedoraNormalizeHost(host, mode);
  return h ? "http://" + h : "";
}

export function fedoraHealthUrl(host, mode) {
  const b = fedoraBaseUrl(host, mode);
  return b ? b + "/health" : "";
}

export function fedoraPingUrl(host, mode) {
  const b = fedoraBaseUrl(host, mode);
  return b ? b + "/ping" : "";
}

/* What LAN mode exposes, in plain words. Shown in the app wherever
   LAN mode can be turned on. The token still guards everything: the
   bridge answers nothing (except the hello check) without it. */
export const FEDORA_LAN_HONEST_TEXT =
  "Home-network (LAN) mode lets her app on your phone reach the Fedora laptop over your home Wi-Fi. " +
  "What it exposes: anyone on your home Wi-Fi who has the bridge token could run commands on the laptop as you. " +
  "Without the token, the bridge answers nothing except a hello check. The token never leaves your devices — " +
  "it stays on the laptop and on the phone you paste it into. Never share the token, and never put the laptop " +
  "on a public network with LAN mode on. Local mode (same computer only) is the safer choice when you are " +
  "sitting at the laptop itself.";

export const FEDORA_NOT_CONNECTED_TEXT =
  "Fedora KDE Plasma laptop: not connected — the bridge has not answered yet. " +
  "Start the bridge on the laptop (steps below), then tap Check. She never pretends it is connected.";

export const FEDORA_CONNECTED_TEXT =
  "Fedora KDE Plasma laptop: connected — the bridge answered and the token matched. " +
  "This laptop is her permanent dev home while it stays connected: Solo Studio builds can save and run here.";

export function fedoraStatusText(bridgeState) {
  const s = bridgeState || {};
  if (s.connected) return FEDORA_CONNECTED_TEXT;
  if (s.answered && !s.tokenOk) {
    return "Fedora KDE Plasma laptop: not connected — the bridge answered but the token did not match. Check the token on the laptop and try again.";
  }
  if (s.checked) return FEDORA_NOT_CONNECTED_TEXT;
  return "Fedora KDE Plasma laptop: not connected yet — tap Check once the bridge is running on the laptop.";
}

/* Plain-words status for one device row. Only the Fedora row can be
   "connected", and only when the probe proved it. */
export function deviceStatusText(device, bridgeState) {
  if (!device) return "";
  if (device.id === FEDORA_DEVICE_ID) return fedoraStatusText(bridgeState);
  return device.name + ": " + device.role;
}

export function fedoraRenderDevicesHTML(bridgeState) {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return DEVICE_LIST.map((d) => {
    const isFedora = d.id === FEDORA_DEVICE_ID;
    const ok = isFedora && bridgeState && bridgeState.connected;
    const status = isFedora ? fedoraStatusText(bridgeState) : d.role;
    return "<div class=\"tool-card\">" +
      "<h3>" + d.icon + " " + esc(d.name) + (d.primary ? " — main" : "") + (d.devHome ? " — her permanent home" : "") + "</h3>" +
      "<p>" + esc(d.role) + "</p>" +
      "<p class=\"status-line\">" + (isFedora ? (ok ? "✓ " : "○ ") : "") + esc(status) + "</p>" +
      "</div>";
  }).join("");
}

/* ---- Fedora setup, plain steps ---- */

export const FEDORA_SETUP_STEPS = [
  "On the Fedora laptop, save the bridge file as aimmianna-linux-bridge.py in your home folder (Download it above, then copy it over, or download it on the laptop itself).",
  "Open Konsole (the terminal) on the laptop and run: python3 ~/aimmianna-linux-bridge.py — Fedora already has Python 3, nothing to install.",
  "The bridge prints a token. In her app, open Tools & Skills → Linux Bridge, paste the token, and tap Save token.",
  "For the phone to reach the laptop, use home-network mode: start the bridge with python3 ~/aimmianna-linux-bridge.py --lan, then type the laptop's home address (the bridge prints it, like 192.168.1.50) into the app and tap Check.",
  "If Check fails in home-network mode, Fedora's firewall may be blocking it. On the laptop run: sudo firewall-cmd --permanent --add-port=8931/tcp, then sudo firewall-cmd --reload. That opens the bridge port on your home network only.",
  "To keep her home always-on, set up the always-on service below — then the bridge starts by itself at login and after every reboot, and you never start it by hand again.",
];

export const FEDORA_SYSTEMD_UNIT = [
  "[Unit]",
  "Description=Aimmianna Linux Bridge — her Fedora home",
  "After=network.target",
  "",
  "[Service]",
  "Type=simple",
  "ExecStart=/usr/bin/python3 %h/aimmianna-linux-bridge.py --lan",
  "Restart=always",
  "RestartSec=3",
  "",
  "[Install]",
  "WantedBy=default.target",
  "",
].join("\n");

export const FEDORA_SYSTEMD_STEPS = [
  "On the Fedora laptop, open Konsole and run: mkdir -p ~/.config/systemd/user",
  "Save the service text below as ~/.config/systemd/user/aimmianna-bridge.service (the Copy button puts it on your clipboard; paste it into a text editor and save it there).",
  "Turn it on: systemctl --user daemon-reload, then systemctl --user enable --now aimmianna-bridge.service — enable means it also starts by itself every login.",
  "Check it: systemctl --user status aimmianna-bridge.service — it should say active (running).",
  "Keep it running even when you log out or reboot: loginctl enable-linger $USER — now her home is always-on.",
  "To read its messages: journalctl --user -u aimmianna-bridge -f. To stop it: systemctl --user stop aimmianna-bridge.service. To turn the always-on off: systemctl --user disable --now aimmianna-bridge.service.",
  "The token stays the same across restarts — it is saved on the laptop in ~/.aimmianna-bridge-token, so the phone keeps working.",
];

export const FEDORA_SYSTEMD_COMMANDS = [
  "mkdir -p ~/.config/systemd/user",
  "systemctl --user daemon-reload",
  "systemctl --user enable --now aimmianna-bridge.service",
  "systemctl --user status aimmianna-bridge.service",
  "loginctl enable-linger $USER",
];

export function fedoraRenderSetupHTML() {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const steps = FEDORA_SETUP_STEPS.map((s) => "<li>" + esc(s) + "</li>").join("");
  const svc = FEDORA_SYSTEMD_STEPS.map((s) => "<li>" + esc(s) + "</li>").join("");
  return "<h4>Fedora KDE Plasma — set up her permanent home</h4>" +
    "<ol class=\"tool-steps\">" + steps + "</ol>" +
    "<p class=\"help\">" + esc(FEDORA_LAN_HONEST_TEXT) + "</p>" +
    "<h4>Always-on service (starts at login, survives reboots)</h4>" +
    "<ol class=\"tool-steps\">" + svc + "</ol>" +
    "<label>Service file — save as ~/.config/systemd/user/aimmianna-bridge.service</label>" +
    "<pre id=\"fedoraUnitText\" class=\"tool-results\">" + esc(FEDORA_SYSTEMD_UNIT) + "</pre>" +
    "<div class=\"btn-row\"><button type=\"button\" class=\"wide-btn\" id=\"fedoraCopyUnitBtn\">Copy the service file</button>" +
    "<button type=\"button\" class=\"wide-btn\" id=\"fedoraCopyCmdsBtn\">Copy the commands</button></div>" +
    "<p id=\"fedoraSetupStatus\" class=\"status-line\"></p>";
}

/* ---- settings + probe (browser wiring, testable with fakes) ---- */

export function fedoraLoadSettings(storage) {
  const get = (k) => { try { return (storage && storage.getItem(k)) || ""; } catch (e) { return ""; } };
  const mode = get(FEDORA_MODE_KEY) === "lan" ? "lan" : "local";
  return { host: get(FEDORA_HOST_KEY), mode, token: get(BRIDGE_TOKEN_KEY) };
}

export function fedoraSaveSettings(storage, settings) {
  const s = settings || {};
  try {
    if (storage) {
      storage.setItem(FEDORA_HOST_KEY, String(s.host || ""));
      storage.setItem(FEDORA_MODE_KEY, s.mode === "lan" ? "lan" : "local");
    }
  } catch (e) { /* settings are best-effort; the probe still works from the form */ }
}

/* Probe the bridge honestly: connected ONLY when /health answers ok
   AND the authed /ping accepts the token. Returns
   { connected, answered, tokenOk, checked, mode, version?, error? }.
   fetchFn is injected so node tests can fake the bridge. */
export async function fedoraProbeBridge(fetchFn, settings) {
  const s = settings || {};
  const mode = s.mode === "lan" ? "lan" : "local";
  const out = { connected: false, answered: false, tokenOk: false, checked: true, mode };
  const healthUrl = fedoraHealthUrl(s.host, mode);
  if (!healthUrl) { out.error = "no-address"; return out; }
  if (!s.token) { out.error = "no-token"; return out; }
  try {
    const hr = await fetchFn(healthUrl, { headers: { Authorization: "Bearer " + s.token } });
    const hj = hr && hr.json ? await hr.json().catch(() => null) : null;
    if (!(hr && hr.ok && hj && hj.ok)) { out.error = "no-answer"; return out; }
    out.answered = true;
    out.version = hj.version || "";
    out.bridgeMode = hj.mode || "";
    const pr = await fetchFn(fedoraPingUrl(s.host, mode), {
      method: "POST",
      headers: { Authorization: "Bearer " + s.token, "Content-Type": "application/json" },
      body: "{}",
    });
    const pj = pr && pr.json ? await pr.json().catch(() => null) : null;
    if (pr && pr.ok && pj && pj.ok) {
      out.tokenOk = true;
      out.connected = true;
    } else {
      out.error = "token-mismatch";
    }
    return out;
  } catch (e) {
    out.error = "unreachable";
    return out;
  }
}

/* Save files onto the Fedora laptop through the bridge /write
   endpoint (home folder only — the bridge enforces that). Used by
   Solo Studio builds when the laptop is connected. Returns
   { ok, saved, total, error? } and never claims success it did not
   get back from the bridge. */
export async function fedoraSaveFiles(fetchFn, settings, files, folder) {
  const s = settings || {};
  const mode = s.mode === "lan" ? "lan" : "local";
  const base = fedoraBaseUrl(s.host, mode);
  const list = Array.isArray(files) ? files : [];
  if (!base || !s.token) return { ok: false, saved: 0, total: list.length, error: "not-connected" };
  const cleanFolder = String(folder || "aimmianna-projects").replace(/[^a-zA-Z0-9._/-]/g, "-").replace(/^\/+|\/+$/g, "") || "aimmianna-projects";
  let saved = 0;
  for (const f of list) {
    const name = String((f && (f.path || f.name)) || "").replace(/^\/+/, "");
    if (!name || name.indexOf("..") !== -1) continue;
    try {
      const r = await fetchFn(base + "/write", {
        method: "POST",
        headers: { Authorization: "Bearer " + s.token, "Content-Type": "application/json" },
        body: JSON.stringify({ path: cleanFolder + "/" + name, content: String((f && f.content) || "") }),
      });
      const j = r && r.json ? await r.json().catch(() => null) : null;
      if (r && r.ok && j && j.ok) saved++;
    } catch (e) { /* one file failing must not lose the rest */ }
  }
  return { ok: saved === list.length && list.length > 0, saved, total: list.length, folder: cleanFolder };
}

/* Connections row for the Fedora laptop. ok is true ONLY when the
   probe proved the connection — the row can never fake it. */
export function fedoraConnectionRow(bridgeState) {
  const s = bridgeState || {};
  return {
    name: "Fedora KDE Plasma laptop — her permanent home",
    ok: !!s.connected,
    detail: s.connected
      ? "Connected — the bridge answered and the token matched. Solo Studio builds can save and run on the laptop."
      : "Not connected — start the bridge on the laptop, then check in Linux Bridge. She never pretends it is connected.",
  };
}
