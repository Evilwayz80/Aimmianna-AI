#!/usr/bin/env python3
"""Aimmianna Linux Bridge v1.0 — the small helper that lets Aimmianna
work on your Linux box (Fedora or Zorin).

WHAT IT DOES
  Once this is running on your Linux computer, Aimmianna (in her app)
  can ask it to run a command, run tests, and read/write project files
  on that computer — so she can build, test and look after apps there
  instead of only writing code for you to run by hand.

HOW TO USE IT
  1. Copy this file onto your Linux box.
  2. Open a terminal in that folder and run:
       python3 aimmianna-linux-bridge.py
  3. It prints a token. Paste that token into Aimmianna's
     Tools & Skills -> Linux Bridge, tap Save token, then Check.
  4. Leave this terminal running while you want her connected.
     Stop it with Ctrl+C.

SAFETY, PLAINLY
  - It only listens on this computer itself (127.0.0.1) — never the
    internet. Nobody outside this computer can reach it.
  - It needs the secret token to answer anything except a hello check.
    Anyone on this computer with the token can run commands as you,
    so keep the token private, like a password.
  - /write and /read only touch files inside your home folder.
  - Python 3, standard library only — nothing to install.

ENDPOINTS (all JSON, token in the Authorization header)
  GET  /health          -> {"ok": true, ...}  (no token needed)
  POST /run   {cmd, cwd, timeout} -> {ok, code, out, err}
  POST /write {path, content}     -> {ok, path}
  POST /read  {path}              -> {ok, content}
"""

import json
import os
import secrets
import subprocess
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HOST = "127.0.0.1"
PORT = 8931
VERSION = "1.0"
TOKEN_FILE = Path.home() / ".aimmianna-bridge-token"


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
            self._json(200, {"ok": True, "bridge": "aimmianna-bridge", "version": VERSION})
        else:
            self._json(404, {"ok": False, "error": "unknown path"})

    def do_POST(self):
        if not self._authed():
            self._json(401, {"ok": False, "error": "bad token"})
            return
        body = self._body()
        if self.path == "/run":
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


if __name__ == "__main__":
    print("Aimmianna Linux Bridge " + VERSION + " — listening only on 127.0.0.1:" + str(PORT))
    print("That means this computer only, never the internet.")
    print("Token: " + TOKEN + ("  (new — saved to ~/.aimmianna-bridge-token)" if TOKEN_NEW else ""))
    print("Paste that token into Aimmianna's Tools & Skills -> Linux Bridge,")
    print("then tap Save token and Check if it's running.")
    print("Stop me with Ctrl+C. Keep the token private — anyone on this")
    print("computer with it can run commands as you.")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
