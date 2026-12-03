#!/usr/bin/env python3
"""开发用静态服务器:所有响应带 Cache-Control: no-store,避免 webview 缓存旧 JS。

用法:python tools/serve.py [port]   # 默认 8642
"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class NoStoreHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass  # 静默,减少走查噪音


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8642
    root = Path(__file__).resolve().parent.parent
    handler = partial(NoStoreHandler, directory=str(root))
    srv = ThreadingHTTPServer(("127.0.0.1", port), handler)
    print(f"serving {root} at http://127.0.0.1:{port}/ (no-store)")
    srv.serve_forever()


if __name__ == "__main__":
    main()
