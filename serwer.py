#!/usr/bin/env python3
"""Lokalny serwer do testów: jak `python -m http.server`, ale obsługuje Range,
bez którego przeglądarka nie umie przewijać mp3 i mp4. Uruchom: python serwer.py  ->  http://localhost:8000"""
import http.server, io, os, re

class H(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        m = re.match(r'bytes=(\d+)-(\d*)$', self.headers.get('Range', ''))
        path = self.translate_path(self.path)
        if not m or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        a, b = int(m[1]), min(int(m[2] or size - 1), size - 1)
        if a > b:
            self.send_error(416)
            return None
        with open(path, 'rb') as f:
            f.seek(a)
            data = f.read(b - a + 1)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {a}-{b}/{size}')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        return io.BytesIO(data)

os.chdir(os.path.dirname(os.path.abspath(__file__)))
print('http://localhost:8000')
http.server.ThreadingHTTPServer(('127.0.0.1', 8000), H).serve_forever()
