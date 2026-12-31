"""
scripts/server.py

[Zero-Dependency Local Dev Server with Auto Game Discovery & Manifest Sync]
파이썬 내장 http.server 모듈을 사용하여 외부 패키지 설치(pip install) 0개로
index.html과 games/ 모듈들을 브라우저에 실시간 서빙합니다.
"""

import os
import re
import sys
import json
import socket
from http.server import HTTPServer, ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, unquote

# Windows 콘솔 유니코드/이모지 출력 인코딩 오류 방지
if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..'))

MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.woff2': 'font/woff2'
}

DEFAULT_PORT = int(os.environ.get('PORT', 3000))

# 게임 index.js의 `export const meta` 읽기 규칙 (scripts/catalog.js와 같은 규칙이므로 고칠 때 함께 맞춤)
META_BLOCK = re.compile(r'^export const meta = \{\n(.*?)\n\};', re.MULTILINE | re.DOTALL)
META_FIELD = re.compile(
    r'''^[ \t]*(\w+)[ \t]*:[ \t]*(?:'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|(true|false))''',
    re.MULTILINE
)

def get_discovered_games():
    games_dir = os.path.join(ROOT_DIR, 'games')
    if not os.path.exists(games_dir):
        return []

    game_ids = []
    try:
        for entry in os.listdir(games_dir):
            entry_path = os.path.join(games_dir, entry)
            if os.path.isdir(entry_path):
                if os.path.exists(os.path.join(entry_path, 'index.js')):
                    game_ids.append(entry)
    except Exception as e:
        print(f"⚠️ games 디렉터리 스캔 중 오류 발생: {e}")
        return []

    game_ids.sort()

    try:
        manifest_path = os.path.join(games_dir, 'manifest.json')
        current_content = ""
        if os.path.exists(manifest_path):
            with open(manifest_path, 'r', encoding='utf-8') as f:
                current_content = f.read()

        new_content = json.dumps(game_ids, indent=2) + '\n'
        if current_content != new_content:
            with open(manifest_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print("🔄 [Auto Sync] games/manifest.json이 최신 게임 목록으로 자동 갱신되었습니다.")
    except Exception as e:
        print(f"⚠️ manifest.json 동기화 실패: {e}")

    return game_ids

def read_game_meta(games_dir, game_id):
    """게임 코드를 실행하지 않고 글자로만 읽는다. 읽지 못하면 None (라운지가 게임을 직접 받아 확인함)"""
    with open(os.path.join(games_dir, game_id, 'index.js'), 'r', encoding='utf-8') as f:
        block = META_BLOCK.search(f.read())
    if not block:
        return None

    meta = {}
    for key, single, double, flag in META_FIELD.findall(block.group(1)):
        meta[key] = flag == 'true' if flag else re.sub(r'\\(.)', r'\1', single or double)
    return meta if meta.get('id') == game_id and meta.get('title') else None

def get_game_catalog(game_ids):
    """라운지가 그릴 게임 정보를 모으고, 정적 호스팅용 games/catalog.json을 갱신한다"""
    games_dir = os.path.join(ROOT_DIR, 'games')
    catalog = []
    for game_id in game_ids:
        try:
            meta = read_game_meta(games_dir, game_id)
            if meta:
                catalog.append(meta)
        except Exception as e:
            print(f"⚠️ {game_id} 게임 정보 읽기 실패: {e}")

    try:
        catalog_path = os.path.join(games_dir, 'catalog.json')
        current_content = ""
        if os.path.exists(catalog_path):
            with open(catalog_path, 'r', encoding='utf-8') as f:
                current_content = f.read()

        new_content = json.dumps(catalog, indent=2, ensure_ascii=False) + '\n'
        if current_content != new_content:
            with open(catalog_path, 'w', encoding='utf-8', newline='\n') as f:
                f.write(new_content)
            print("🔄 [Auto Sync] games/catalog.json이 최신 게임 정보로 자동 갱신되었습니다.")
    except Exception as e:
        print(f"⚠️ catalog.json 동기화 실패: {e}")

    return catalog

class ArcadeHTTPRequestHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def do_GET(self):
        parsed_url = urlparse(self.path)
        req_path = unquote(parsed_url.path)

        if req_path in ('/api/games', '/games/manifest.json', '/games/catalog.json'):
            result = get_discovered_games()
            if req_path == '/games/catalog.json':
                result = get_game_catalog(result)
            response_data = json.dumps(result, indent=2, ensure_ascii=False).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
            self.send_header('Content-Length', str(len(response_data)))
            self.end_headers()
            self.wfile.write(response_data)
            return

        if req_path == '/':
            req_path = '/index.html'

        safe_path = os.path.normpath(req_path.lstrip('/'))
        file_path = os.path.join(ROOT_DIR, safe_path)
        
        real_root = os.path.realpath(ROOT_DIR)
        real_file = os.path.realpath(file_path)

        # 보안 검사: 숨김 파일/폴더('.'으로 시작, '..' 포함)와 루트 밖 접근 차단
        has_hidden = any(part.startswith('.') for part in re.split(r'[/\\]', req_path))
        is_inside = real_file == real_root or real_file.startswith(real_root + os.sep)

        if has_hidden or not is_inside:
            self.send_response(403)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.end_headers()
            self.wfile.write(b'403 Forbidden')
            return

        if not os.path.exists(real_file) or not os.path.isfile(real_file):
            self.send_response(404)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.end_headers()
            self.wfile.write(f"404 Not Found: {req_path}".encode('utf-8'))
            return

        _, ext = os.path.splitext(real_file.lower())
        content_type = MIME_TYPES.get(ext, 'application/octet-stream')

        try:
            with open(real_file, 'rb') as f:
                file_data = f.read()
            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
            self.send_header('Content-Length', str(len(file_data)))
            self.end_headers()
            self.wfile.write(file_data)
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.end_headers()
            self.wfile.write(f"500 Internal Server Error: {e}".encode('utf-8'))

def start_server(port):
    try:
        server = ThreadingHTTPServer(('localhost', port), ArcadeHTTPRequestHandler)
        detected = get_discovered_games()
        get_game_catalog(detected)
        print(f"""
==========================================================
🕹️  [Web Arcade Dev Server (Python)] 실행 완료!
----------------------------------------------------------
👉 로컬 주소: http://localhost:{port}
👉 탐색된 게임 목록 ({len(detected)}개): {', '.join(detected)}
----------------------------------------------------------
💡 games/ 폴더에 새 게임 폴더(index.js)만 추가하면
    GitHub Pages용 manifest.json도 알아서 자동 갱신됩니다!
==========================================================
""")
        sys.stdout.flush()
        server.serve_forever()
    except OSError as e:
        # 포트 사용 중 오류 번호: macOS 48, Linux 98, Windows 10048
        if e.errno in (48, 98, 10048):
            print(f"⚠️  Port {port} is in use. Trying port {port + 1}...")
            start_server(port + 1)
        else:
            print(f"Server error: {e}")
    except KeyboardInterrupt:
        print("\n👋 서버를 종료합니다.")
        sys.exit(0)

if __name__ == '__main__':
    start_server(DEFAULT_PORT)
