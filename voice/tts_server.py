"""Local VieNeu-TTS voice server for the painter character.

Usage: python tts_server.py <port> <cache_dir> <default_voice>
GET /health                                   -> "ok" once the model is loaded
GET /tts?text=...&voice=...&prio=N&ttl=S      -> audio/wav (cached on disk by voice + text)

One worker generates lines in priority order (gift thanks before prepared lines),
skips jobs whose requester gave up (ttl), and merges duplicate requests.
Only listens on 127.0.0.1. The Node server starts and proxies it.
"""
import hashlib
import heapq
import itertools
import os
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4174
CACHE = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).parent / "cache"
DEFAULT_VOICE = sys.argv[3] if len(sys.argv) > 3 else "Trúc Ly"
CACHE.mkdir(parents=True, exist_ok=True)

print(f"[voice] Đang tải VieNeu-TTS (giọng mặc định: {DEFAULT_VOICE})…", flush=True)
from vieneu import Vieneu  # noqa: E402  (slow import, after the log line)

tts = Vieneu()
VOICES = {name for _, name in tts.list_preset_voices()}
print(f"[voice] Sẵn sàng tại http://127.0.0.1:{PORT}", flush=True)

cond = threading.Condition()
heap = []                      # (-prio, seq, key)
jobs = {}                      # key -> {"text", "voice", "event", "deadline", "error"}
seq = itertools.count()


def cache_path(text, voice):
    return CACHE / (hashlib.sha1(f"{voice}|{text}".encode("utf-8")).hexdigest()[:20] + ".wav")


def worker():
    while True:
        with cond:
            while not heap:
                cond.wait()
            _, _, key = heapq.heappop(heap)
            job = jobs.get(key)
        if job is None or job["event"].is_set():
            continue  # merged duplicate or already finished
        path = cache_path(job["text"], job["voice"])
        if not path.exists() and time.time() > job["deadline"]:
            job["error"] = "expired"
        elif not path.exists():
            try:
                started = time.time()
                audio = tts.infer(text=job["text"], voice=job["voice"])
                tmp = path.with_suffix(".tmp.wav")
                tts.save(audio, tmp)
                os.replace(tmp, path)
                print(f"[voice] {job['voice']}: “{job['text']}” ({len(audio) / tts.sample_rate:.1f}s, tạo {time.time() - started:.1f}s)", flush=True)
            except Exception as error:  # report, never crash the worker
                job["error"] = str(error)
                print(f"[voice] Lỗi tạo giọng: {error}", flush=True)
        with cond:
            jobs.pop(key, None)
        job["event"].set()


threading.Thread(target=worker, daemon=True).start()


def synth(text, voice, prio, ttl):
    path = cache_path(text, voice)
    if path.exists():
        return path, None
    key = f"{voice}|{text}"
    with cond:
        job = jobs.get(key)
        if job is None:
            job = {"text": text, "voice": voice, "event": threading.Event(), "deadline": time.time() + ttl, "error": None}
            jobs[key] = job
        else:
            job["deadline"] = max(job["deadline"], time.time() + ttl)
        heapq.heappush(heap, (-prio, next(seq), key))  # a higher-priority request re-queues the same job
        cond.notify()
    job["event"].wait(ttl + 30)
    if path.exists():
        return path, None
    return None, job["error"] or "timeout"


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, code, body=b"", kind="text/plain; charset=utf-8"):
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        url = urlparse(self.path)
        if url.path == "/health":
            return self.reply(200, b"ok")
        if url.path != "/tts":
            return self.reply(404, b"not found")
        query = parse_qs(url.query)
        text = (query.get("text") or [""])[0].strip()[:200]
        voice = (query.get("voice") or [DEFAULT_VOICE])[0]
        if voice not in VOICES:
            voice = DEFAULT_VOICE
        try:
            prio = int((query.get("prio") or ["1"])[0])
            ttl = max(2.0, min(120.0, float((query.get("ttl") or ["60"])[0])))
        except ValueError:
            prio, ttl = 1, 60.0
        if not text:
            return self.reply(400, b"missing text")
        path, error = synth(text, voice, prio, ttl)
        if path is None:
            return self.reply(504 if error in ("expired", "timeout") else 500, str(error).encode("utf-8"))
        self.reply(200, path.read_bytes(), "audio/wav")


ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
