"""Preview the language selector and two static pages on the local machine."""
from argparse import ArgumentParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


def pages():
    root = Path(__file__).resolve().parents[1] / "docs"
    allowed = {}
    for prefix in ("", "it/", "en/"):
        name = f"{prefix}index.html"
        path = (root / name).resolve(strict=True)
        if path != root / name:
            raise ValueError(f"Unexpected link: {name}")
        allowed["/" + prefix] = allowed["/" + name] = path.read_bytes()
    return allowed


class Pages(BaseHTTPRequestHandler):
    def do_GET(self):
        self.respond(include_body=True)

    def do_HEAD(self):
        self.respond(include_body=False)

    def respond(self, include_body):
        data = self.server.pages.get(urlsplit(self.path).path)
        if data is None:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if include_body:
            self.wfile.write(data)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), Pages) as server:
        server.pages = pages()
        print(f"http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
