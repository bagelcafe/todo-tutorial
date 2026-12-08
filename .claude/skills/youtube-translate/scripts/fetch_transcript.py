#!/usr/bin/env python3
"""YouTube 링크에서 자막과 메타데이터를 가져와 읽기 좋은 텍스트로 정리한다.

사용법:
  fetch_transcript.py <youtube-url> <출력 폴더>
  fetch_transcript.py --vtt <자막.vtt>          # 로컬 VTT 파일만 정리해서 출력 (테스트용)

출력 폴더에 meta.json, transcript.txt를 만들고, 요약 JSON을 stdout에 한 줄로 출력한다.
영상 파일은 내려받지 않고 자막과 메타데이터만 가져온다.
"""

import html
import json
import os
import re
import shutil
import subprocess
import sys
import time

PARAGRAPH_SECONDS = 30  # 이 간격마다 문단을 나누고 시작 시각을 붙인다


def fail(message, code=1, **extra):
    print(json.dumps({"ok": False, "error": message, **extra}, ensure_ascii=False))
    sys.exit(code)


def to_seconds(stamp):
    h, m, s = stamp.replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def clock(seconds):
    seconds = int(seconds)
    h, rem = divmod(seconds, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def parse_vtt(path):
    """VTT를 (시작초, 문장) 목록으로 바꾼다. 자동 자막의 겹치는 줄은 제거한다."""
    with open(path, encoding="utf-8") as f:
        blocks = re.split(r"\n\s*\n", f.read().replace("\r\n", "\n"))
    lines, last = [], None
    for block in blocks:
        rows = block.strip().split("\n")
        timing = next((r for r in rows if "-->" in r), None)
        if not timing:
            continue
        start = to_seconds(timing.split("-->")[0].strip().split(" ")[0])
        for row in rows[rows.index(timing) + 1:]:
            text = html.unescape(re.sub(r"<[^>]+>", "", row)).strip()
            # 자동 자막은 이전 줄을 반복해서 보여 주므로 직전 줄과 같으면 건너뛴다
            if text and text != last:
                lines.append((start, text))
                last = text
    return lines


def to_paragraphs(lines):
    paragraphs, current, begin = [], [], None
    for start, text in lines:
        if begin is None:
            begin = start
        elif start - begin >= PARAGRAPH_SECONDS:
            paragraphs.append((begin, " ".join(current)))
            current, begin = [], start
        current.append(text)
    if current:
        paragraphs.append((begin, " ".join(current)))
    return paragraphs


def render(paragraphs):
    return "\n\n".join(f"[{clock(t)}] {text}" for t, text in paragraphs)


def run_ytdlp(args):
    return subprocess.run(["yt-dlp", "--no-playlist", *args], capture_output=True, text=True)


def get_info(url):
    """자막은 받지 않고 영상 정보(JSON)만 가져온다."""
    result = run_ytdlp(["--skip-download", "--dump-single-json", url])
    try:
        return json.loads(result.stdout), result.stderr
    except json.JSONDecodeError:
        return None, result.stderr


def choose_track(info):
    """받을 자막 하나를 (언어, 종류)로 고른다. 종류는 manual 또는 auto.

    YouTube가 기계 번역으로 만든 자막(자동 번역 트랙)은 요청 제한에 자주 걸리고 품질도 낮다.
    번역은 이 스킬이 직접 하므로, 사람이 만든 자막 → 자동 생성 원어 자막 순서로만 고른다.
    """
    manual = [k for k in (info.get("subtitles") or {}) if k != "live_chat"]
    auto = list((info.get("automatic_captions") or {}).keys())

    def match(candidates, pref):
        return next((c for c in candidates if c == pref or c.startswith(pref + "-")), None)

    for pref in ("ko", "en"):
        lang = match(manual, pref)
        if lang:
            return lang, "manual"
    if manual:
        return manual[0], "manual"
    orig = [k for k in auto if k.endswith("-orig")]
    if orig:
        return orig[0], "auto"
    spoken = info.get("language")
    if spoken and match(auto, spoken):
        return match(auto, spoken), "auto"
    return None, None


def download_subtitle(url, outdir, video_id, lang, kind):
    flag = "--write-subs" if kind == "manual" else "--write-auto-subs"
    args = [
        "--skip-download", flag, "--sub-langs", lang, "--sub-format", "vtt",
        "--sleep-subtitles", "2", "-o", os.path.join(outdir, "%(id)s.%(ext)s"), url,
    ]
    stderr = ""
    for attempt in range(3):  # 요청 제한(429)에 걸리면 잠시 기다렸다가 다시 시도
        result = run_ytdlp(args)
        stderr = result.stderr
        path = os.path.join(outdir, f"{video_id}.{lang}.vtt")
        if os.path.exists(path):
            return path, stderr
        if "429" not in stderr:
            break
        time.sleep(10 * (attempt + 1))
    return None, stderr


def main():
    if len(sys.argv) == 3 and sys.argv[1] == "--vtt":
        print(render(to_paragraphs(parse_vtt(sys.argv[2]))))
        return
    if len(sys.argv) != 3:
        fail("사용법: fetch_transcript.py <youtube-url> <출력 폴더>")
    url, outdir = sys.argv[1], sys.argv[2]
    if not shutil.which("yt-dlp"):
        fail(
            "yt-dlp가 설치되어 있지 않습니다.",
            code=2,
            install="python3 -m venv ~/.local/share/yt-dlp-venv && ~/.local/share/yt-dlp-venv/bin/pip install -U yt-dlp && ln -sf ~/.local/share/yt-dlp-venv/bin/yt-dlp ~/.local/bin/yt-dlp  (apt 버전은 오래돼서 YouTube 추출에 실패할 수 있음)",
        )
    os.makedirs(outdir, exist_ok=True)

    info, stderr = get_info(url)
    if not info:
        fail("영상 정보를 가져오지 못했습니다.", stderr=stderr.strip()[-600:])
    video_id = info["id"]

    lang, kind = choose_track(info)
    if not lang:
        fail("이 영상에는 가져올 수 있는 자막이 없습니다.", video_id=video_id, title=info.get("title"))
    path, stderr = download_subtitle(url, outdir, video_id, lang, kind)
    if not path:
        hint = "요청 제한(429)일 수 있으니 몇 분 뒤 다시 시도하세요." if "429" in stderr else ""
        fail("자막을 내려받지 못했습니다. " + hint, video_id=video_id, subtitle_language=lang,
             stderr=stderr.strip()[-600:])

    paragraphs = to_paragraphs(parse_vtt(path))
    transcript = render(paragraphs)
    with open(os.path.join(outdir, "transcript.txt"), "w", encoding="utf-8") as f:
        f.write(transcript)

    meta = {
        "id": video_id,
        "title": info.get("title"),
        "channel": info.get("channel") or info.get("uploader"),
        "upload_date": info.get("upload_date"),
        "duration_seconds": info.get("duration"),
        "webpage_url": info.get("webpage_url") or url,
        "subtitle_language": lang,
        "subtitle_kind": "사람이 만든 자막" if kind == "manual" else "자동 생성 자막",
        "description": (info.get("description") or "")[:1500],
    }
    with open(os.path.join(outdir, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print(json.dumps({
        "ok": True, **{k: v for k, v in meta.items() if k != "description"},
        "paragraphs": len(paragraphs), "characters": len(transcript),
        "transcript_path": os.path.join(outdir, "transcript.txt"),
        "meta_path": os.path.join(outdir, "meta.json"),
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
