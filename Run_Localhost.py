"""Legacy local server (Python). Prefer `npm run dev` (Node, port 8080)."""
import http.server, os, socketserver

IP = "localhost"
PORT = 8080

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?")[0]
        if path in ("", "/"):
            self.path = "/index.html"
        elif not os.path.splitext(path)[1] and os.path.isfile("." + path + ".html"):
            self.path = path + ".html"
        return super().do_GET()

    def send_error(self, code, message=None, explain=None):
        if code == 404:
            self.path = "/404.html"
            return super().do_GET()
        return super().send_error(code, message, explain)

if __name__ == "__main__":
    with socketserver.TCPServer((IP, PORT), Handler) as srv:
        print(f"http://{IP}:{PORT}")
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
