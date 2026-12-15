#!/usr/bin/env python3
"""Aimmianna Linux Bridge v2.0 — her Fedora KDE Plasma permanent home.

WHAT IT DOES
  This small helper lives on Tony's Fedora KDE Plasma laptop — her
  always-on, always-active permanent home and programming /
  developing / coding platform. Once it is running there, Aimmianna
  (in her app) can ask it to run a command, run tests, and read/write
  project files on that computer — so she can build, test and look
  after apps there instead of only writing code for Tony to run by
  hand. Solo Studio builds can save and run on the laptop through it.

HOW TO USE IT (Fedora KDE Plasma)
  1. Save this file as ~/aimmianna-linux-bridge.py on the laptop.
     Fedora already has Python 3 — nothing to install.
  2. Open Konsole and run one of:
       python3 ~/aimmianna-linux-bridge.py          (this computer only)
       python3 ~/aimmianna-linux-bridge.py --lan    (home Wi-Fi too,
             so her app on Tony's phone can reach the laptop)
  3. It prints a token and (in --lan mode) the laptop's home address.
     Paste the token into Aimmianna's Tools & Skills -> Linux Bridge,
     tap Save token, then Check.
  4. Stop it with Ctrl+C — or set up the always-on service below so
     it starts by itself at login and after every reboot.

ALWAYS-ON SERVICE (systemd user service — recommended)
  Run:  python3 ~/aimmianna-linux-bridge.py --print-systemd-unit
  That prints the service file and the exact commands. In short:
    mkdir -p ~/.config/systemd/user
    save the printed text as ~/.config/systemd/user/aimmianna-bridge.service
    systemctl --user daemon-reload
    systemctl --user enable --now aimmianna-bridge.service
    loginctl enable-linger $USER     (keeps it running across
                                      logouts and reboots)
    systemctl --user status aimmianna-bridge.service

HOME-NETWORK (LAN) MODE, PLAINLY
  --lan lets her app on Tony's phone reach the laptop over his home
  Wi-Fi. What it exposes: anyone on that home Wi-Fi who has the
  bridge token could run commands on the laptop as Tony. Without the
  token the bridge answers nothing except a hello check. The token
  never leaves Tony's devices. Never share the token, and never use
  --lan on a public network. If Fedora's firewall blocks the phone,
  run once:  sudo firewall-cmd --permanent --add-port=8931/tcp
             sudo firewall-cmd --reload

SAFETY, PLAINLY
  - Default mode listens on this computer itself only (127.0.0.1) —
    never the internet. --lan listens on the home network as well.
  - It needs the secret token to answer anything except a hello
    check. Anyone who can reach it WITH the token can run commands
    as Tony, so keep the token private, like a password.
  - /write and /read only touch files inside the home folder.
  - Python 3, standard library only — nothing to install.

ENDPOINTS (all JSON, token in the Authorization header)
  GET  /health          -> {"ok": true, ...}  (no token needed)
  POST /ping            -> {"ok": true, ...}  (token check, runs nothing)
  POST /run   {cmd, cwd, timeout} -> {ok, code, out, err}
  POST /write {path, content}     -> {ok, path}
  POST /read  {path}              -> {ok, content}
"""

import json
import os
import secrets
import socket
import subprocess
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = 8931
VERSION = "2.0"
TOKEN_FILE = Path.home() / ".aimmianna-bridge-token"

SYSTEMD_UNIT = """[Unit]
Description=Aimmianna Linux Bridge — her Fedora home
After=network.target

[Service]
Type=simple
ExecStart=/usr/bin/python3 %h/aimmianna-linux-bridge.py --lan
Restart=always
RestartSec=3

[Install]
WantedBy=default.target
"""

SYSTEMD_COMMANDS = """mkdir -p ~/.config/systemd/user
# save the service text above as ~/.config/systemd/user/aimmianna-bridge.service
systemctl --user daemon-reload
systemctl --user enable --now aimmianna-bridge.service
systemctl --user status aimmianna-bridge.service
loginctl enable-linger $USER
# read its messages:  journalctl --user -u aimmianna-bridge -f
# stop it:            systemctl --user stop aimmianna-bridge.service
# always-on off:      systemctl --user disable --now aimmianna-bridge.service"""


def parse_args(argv):
    """--lan (or AIMMIANNA_BRIDGE_LAN=1) binds the home network too.
    --host/--port override. --print-systemd-unit prints and exits."""
    lan = os.environ.get("AIMMIANNA_BRIDGE_LAN") == "1"
    host = None
    port = PORT
    print_unit = False
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == "--lan":
            lan = True
        elif a == "--local":
            lan = False
        elif a == "--print-systemd-unit":
            print_unit = True
        elif a == "--host" and i + 1 < len(argv):
            i += 1
            host = argv[i]
        elif a == "--port" and i + 1 < len(argv):
            i += 1
            try:
                port = int(argv[i])
            except ValueError:
                pass
        i += 1
    if host is None:
        host = "0.0.0.0" if lan else "127.0.0.1"
    return {"lan": lan, "host": host, "port": port, "print_unit": print_unit}


def lan_addresses():
    """This computer's home-network addresses, for the startup print."""
    addrs = []
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        addrs.append(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if ip not in addrs and not ip.startswith("127."):
                addrs.append(ip)
    except OSError:
        pass
    return addrs


def get_token():
    """Token from the environment, the saved file, or freshly made."""
    env = os.environ.get("AIMMIANNA_BRIDGE_TOKEN")
    if env:
        return env, False
    if TOKEN_FILE.exists():
        try:
            saved = TOKEN_FILE.read_text().strip()
            if saved:
                return saved, False
        except OSError:
            pass
    token = secrets.token_urlsafe(32)
    try:
        TOKEN_FILE.write_text(token)
        os.chmod(TOKEN_FILE, 0o600)
    except OSError:
        pass
    return token, True


ARGS = parse_args(sys.argv[1:])
HOST = ARGS["host"]
PORT = ARGS["port"]
LAN_MODE = ARGS["lan"]
TOKEN, TOKEN_NEW = get_token()


def safe_path(raw):
    """Only files inside the home folder. Returns a Path or None."""
    try:
        p = (Path.home() / raw).resolve() if not os.path.isabs(raw) else Path(raw).resolve()
    except Exception:
        return None
    home = Path.home().resolve()
    if p != home and home not in p.parents:
        return None
    return p


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        sys.stderr.write("[bridge] %s %s\n" % (self.command, self.path))

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")

    def _json(self, code, obj):
        data = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self._cors()
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _authed(self):
        return self.headers.get("Authorization") == "Bearer " + TOKEN

    def _body(self):
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            n = 0
        raw = self.rfile.read(n) if n > 0 else b""
        try:
            return json.loads(raw or b"{}")
        except Exception:
            return {}

    def do_GET(self):
        if self.path == "/health":
            self._json(200, {"ok": True, "bridge": "aimmianna-bridge",
                             "version": VERSION,
                             "mode": "lan" if LAN_MODE else "local",
                             "home": "fedora-kde-plasma"})
        else:
            self._json(404, {"ok": False, "error": "unknown path"})

    def do_POST(self):
        if not self._authed():
            self._json(401, {"ok": False, "error": "bad token"})
            return
        body = self._body()
        if self.path == "/ping":
            # Token check only — runs nothing. The app uses this to
            # prove "connected" honestly before it says so.
            self._json(200, {"ok": True, "bridge": "aimmianna-bridge",
                             "version": VERSION,
                             "mode": "lan" if LAN_MODE else "local"})
        elif self.path == "/run":
            cmd = (body.get("cmd") or "").strip()
            if not cmd:
                self._json(400, {"ok": False, "error": "no cmd given"})
                return
            cwd = body.get("cwd") or os.getcwd()
            try:
                timeout = int(body.get("timeout") or 60)
            except (TypeError, ValueError):
                timeout = 60
            try:
                p = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True,
                                   text=True, timeout=max(5, min(timeout, 300)))
                self._json(200, {"ok": True, "code": p.returncode,
                                 "out": p.stdout[-8000:], "err": p.stderr[-8000:]})
            except subprocess.TimeoutExpired:
                self._json(200, {"ok": False, "error": "timed out"})
            except Exception as e:  # noqa: BLE001 - report it, don't crash
                self._json(200, {"ok": False, "error": str(e)})
        elif self.path == "/write":
            p = safe_path(str(body.get("path") or ""))
            if p is None:
                self._json(400, {"ok": False, "error": "path must be inside your home folder"})
                return
            try:
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text(str(body.get("content") or ""), encoding="utf-8")
                self._json(200, {"ok": True, "path": str(p)})
            except Exception as e:  # noqa: BLE001
                self._json(200, {"ok": False, "error": str(e)})
        elif self.path == "/read":
            p = safe_path(str(body.get("path") or ""))
            if p is None or not p.is_file():
                self._json(400, {"ok": False, "error": "no such file in your home folder"})
                return
            try:
                self._json(200, {"ok": True, "content": p.read_text(encoding="utf-8")[:200000]})
            except Exception as e:  # noqa: BLE001
                self._json(200, {"ok": False, "error": str(e)})
        else:
            self._json(404, {"ok": False, "error": "unknown path"})


def print_systemd_unit():
    print("Save this as ~/.config/systemd/user/aimmianna-bridge.service :")
    print()
    print(SYSTEMD_UNIT)
    print("Then run these commands:")
    print(SYSTEMD_COMMANDS)


if __name__ == "__main__":
    if ARGS["print_unit"]:
        print_systemd_unit()
        sys.exit(0)
    print("Aimmianna Linux Bridge " + VERSION + " — her Fedora KDE Plasma home.")
    if LAN_MODE:
        print("Home-network mode: listening on port " + str(PORT) + " for this computer AND your home Wi-Fi.")
        addrs = lan_addresses()
        if addrs:
            print("Laptop home address: " + ", ".join(addrs) + "  (type this into her app, port " + str(PORT) + ")")
        print("Anyone on your home Wi-Fi WITH the token could run commands as you.")
        print("Without the token, I answer nothing except a hello check.")
        print("Never use this mode on a public network. Token never leaves your devices.")
    else:
        print("Local mode: listening only on 127.0.0.1:" + str(PORT) + " — this computer only, never the internet.")
        print("For her app on your phone to reach this laptop, restart me with --lan.")
    print("Token: " + TOKEN + ("  (new — saved to ~/.aimmianna-bridge-token)" if TOKEN_NEW else ""))
    print("Paste that token into Aimmianna's Tools & Skills -> Linux Bridge,")
    print("then tap Save token and Check if it's running.")
    print("Always-on (starts at login, survives reboots):")
    print("  python3 ~/aimmianna-linux-bridge.py --print-systemd-unit")
    print("Stop me with Ctrl+C. Keep the token private — anyone who can")
    print("reach me with it can run commands as you.")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
