#!/usr/bin/env python3
"""Minimal local CORS proxy for SeedCheck diagnostics (localhost only).

Usage:
  python3 proxy/local_proxy.py
  # then set proxy URL in the UI to http://127.0.0.1:8787

Only forwards HTTPS GET to api.clarivate.com and api.elsevier.com.
Does not log request bodies or API key values.
"""

from __future__ import annotations

import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlparse
from urllib.request import Request, urlopen

ALLOWED_HOSTS = {"api.clarivate.com", "api.elsevier.com"}
FORWARD_HEADERS = {
    "accept",
    "x-apikey",
    "x-els-apikey",
    "x-els-insttoken",
}
HOST, PORT = "127.0.0.1", 8787


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:  # quieter; no secrets
        sys_stderr = __import__("sys").stderr
        print(f"[proxy] {self.command} {self.path.split('?', 1)[0]}", file=sys_stderr)

    def _cors(self) -> None:
        origin = self.headers.get("Origin", "*")
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header(
            "Access-Control-Allow-Headers",
            "Accept, X-ApiKey, X-ELS-APIKey, X-ELS-Insttoken, Content-Type",
        )
        self.send_header("Vary", "Origin")

    def _json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self._cors()
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        qs = parse_qs(urlparse(self.path).query)
        raw = (qs.get("url") or [None])[0]
        if not raw:
            return self._json(400, {"error": "Missing url query parameter"})

        parsed = urlparse(raw)
        if parsed.scheme != "https" or parsed.hostname not in ALLOWED_HOSTS:
            return self._json(403, {"error": "Host not allowed"})

        headers = {}
        for key, value in self.headers.items():
            if key.lower() in FORWARD_HEADERS:
                headers[key] = value
        headers.setdefault("Accept", "application/json")

        try:
            req = Request(raw, headers=headers, method="GET")
            with urlopen(req, timeout=30) as resp:  # noqa: S310 — host allowlisted
                data = resp.read()
                self.send_response(resp.status)
                ctype = resp.headers.get("Content-Type", "application/json")
                self.send_header("Content-Type", ctype)
                self._cors()
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
        except HTTPError as err:
            data = err.read()
            self.send_response(err.code)
            self.send_header("Content-Type", err.headers.get("Content-Type", "application/json"))
            self._cors()
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except URLError as err:
            self._json(502, {"error": str(err.reason)})


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"SeedCheck local proxy on http://{HOST}:{PORT}")
    server.serve_forever()
