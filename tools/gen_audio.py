#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_audio.py — 为《码上懂 AI》批量生成旁白音频(Edge TTS,免费无 key)

用法:
  python tools/gen_audio.py ep01        # 生成单集
  python tools/gen_audio.py all         # 生成全部已实现剧集
  python tools/gen_audio.py ep01 --list # 只列出旁白文本,不合成

产物:
  audio/epNN/bKK.mp3        每个 beat 一段
  audio/epNN/manifest.json  各 beat 时长(供播放器显示总时长/进度)

依赖:pip install edge-tts
说明:episode JS 中的旁白文本必须用单引号字符串(text: '……'),
     文本内不要出现英文单引号。
"""
import asyncio
import io
import json
import re
import sys
from pathlib import Path

try:
    import edge_tts
except ImportError:
    print("请先安装 edge-tts:pip install edge-tts")
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
EP_DIR = ROOT / "js" / "episodes"
AUDIO_DIR = ROOT / "audio"

VOICES = {
    "yunxi": "zh-CN-YunxiNeural",    # 主讲·宝豆(男,轻快)
    "xiaoxiao": "zh-CN-XiaoxiaoNeural",  # 对话·同学(女,亲和)
}
DEFAULT_VOICE = "yunxi"
RATE = "+8%"          # 语速略快,课堂感
CONCURRENCY = 4

TEXT_RE = re.compile(r"\{\s*text\s*:\s*'((?:[^'\\]|\\.)*)'")


def parse_beats(js_path: Path):
    """从 episode JS 提取 [{text, voice}] 列表。

    书写约定:beat 对象必须以 text 为第一个键(本仓库所有剧集如此),
    这样能和 V.label(...) 等含 text 键的组件参数区分开。
    """
    src = js_path.read_text(encoding="utf-8")
    beats = []
    for m in TEXT_RE.finditer(src):
        text = m.group(1).replace("\\'", "'")
        # voice 若有,紧跟在 text 之后
        tail = src[m.end():m.end() + 120]
        vm = re.match(r"\s*,\s*voice\s*:\s*'(\w+)'", tail)
        beats.append({"text": text, "voice": vm.group(1) if vm else DEFAULT_VOICE})
    return beats


async def synth_one(text: str, voice_key: str, out_path: Path):
    """合成一段 MP3,返回时长(ms,由 WordBoundary 事件估算)。"""
    comm = edge_tts.Communicate(text, VOICES.get(voice_key, VOICES[DEFAULT_VOICE]), rate=RATE)
    buf = io.BytesIO()
    last_end_ticks = 0
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            buf.write(chunk["data"])
        elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
            last_end_ticks = max(last_end_ticks, chunk["offset"] + chunk["duration"])
    out_path.write_bytes(buf.getvalue())
    ms = last_end_ticks / 10000 + 350  # 100ns → ms,补尾部余量
    return int(max(1200, ms))


async def gen_episode(ep_id: str, list_only: bool = False):
    js = EP_DIR / f"{ep_id}.js"
    if not js.exists():
        print(f"[skip] {ep_id}: 未找到 {js.name}")
        return False
    beats = parse_beats(js)
    if not beats:
        print(f"[skip] {ep_id}: 未解析到旁白")
        return False
    print(f"[{ep_id}] {len(beats)} 段旁白")
    for i, b in enumerate(beats, 1):
        print(f"  b{i:02d} [{b['voice']}] {b['text'][:38]}{'…' if len(b['text']) > 38 else ''}")
    if list_only:
        return True

    out_dir = AUDIO_DIR / ep_id
    out_dir.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(CONCURRENCY)
    durations = [0] * len(beats)

    async def worker(idx, beat):
        async with sem:
            for attempt in range(3):
                try:
                    ms = await synth_one(beat["text"], beat["voice"], out_dir / f"b{idx + 1:02d}.mp3")
                    durations[idx] = ms
                    return
                except Exception as e:
                    if attempt == 2:
                        raise
                    print(f"  重试 b{idx + 1:02d}: {e}")
                    await asyncio.sleep(2)

    await asyncio.gather(*(worker(i, b) for i, b in enumerate(beats)))
    manifest = {
        "voice": "edge-tts",
        "generatedAt": __import__("time").strftime("%Y-%m-%d %H:%M:%S"),
        "beats": [{"ms": d} for d in durations],
    }
    (out_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    total = sum(durations) / 1000
    size = sum(f.stat().st_size for f in out_dir.glob("b*.mp3")) / 1024
    print(f"[{ep_id}] 完成:总长≈{total:.0f}s,共 {size:.0f} KB")
    return True


async def main():
    args = [a for a in sys.argv[1:]]
    list_only = "--list" in args
    args = [a for a in args if not a.startswith("--")]
    if not args:
        print(__doc__)
        return
    targets = (
        sorted(p.stem for p in EP_DIR.glob("ep*.js")) if args[0] == "all" else args
    )
    failed = []
    for t in targets:
        try:
            ok = await gen_episode(t, list_only)
            if not ok:
                failed.append(t)
        except Exception as e:
            failed.append(t)
            print(f"[{t}] 失败:{e}")
    if failed:
        print("失败:", ", ".join(failed))
        sys.exit(1)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    asyncio.run(main())
