"""
Web server for the sorting visualizer. Standard library only.

    python3 backend/server.py            # http://localhost:8000
    python3 backend/server.py --port 9000

GET  /            serves the front end (the ../frontend folder)
POST /api/sort    body: {"numbers": [5, 3, 8]} or {"numbers": "5, 3, 8"}
                  returns the sorted list and every recorded step for
                  bubble, quick, and merge sort
"""

from __future__ import annotations

import argparse
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from sorting import ALGORITHMS, MAX_NUMBERS, parse_numbers, sort_all

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
MAX_BODY_BYTES = 64 * 1024


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(FRONTEND_DIR), **kwargs)

    def end_headers(self) -> None:
        # Always serve fresh files so edits show up on reload.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self) -> None:
        if self.path == "/api/info":
            self.send_json(200, {"max_numbers": MAX_NUMBERS, "algorithms": list(ALGORITHMS)})
        else:
            super().do_GET()

    def do_POST(self) -> None:
        if self.path != "/api/sort":
            self.send_json(404, {"error": "Not found."})
            return

        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_BODY_BYTES:
            self.send_json(413, {"error": "Request is too large."})
            return

        try:
            body = json.loads(self.rfile.read(length) or b"{}")
            if not isinstance(body, dict):
                raise ValueError('Send JSON like {"numbers": [5, 3, 8]}.')
            numbers = parse_numbers(body.get("numbers"))
        except json.JSONDecodeError:
            self.send_json(400, {"error": "Request body isn't valid JSON."})
            return
        except ValueError as err:
            self.send_json(400, {"error": str(err)})
            return

        self.send_json(200, {"input": numbers, "results": sort_all(numbers)})

    def send_json(self, status: int, payload: dict) -> None:
        data = json.dumps(payload, separators=(",", ":")).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def main() -> None:
    parser = argparse.ArgumentParser(description="Sorting visualizer server")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()

    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    except OSError:
        raise SystemExit(f"Port {args.port} is busy. Try: python3 backend/server.py --port {args.port + 1}")

    print(f"Sorting visualizer running at http://localhost:{args.port}  (Ctrl+C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
