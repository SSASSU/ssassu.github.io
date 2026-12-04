#!/usr/bin/env python3
"""첫 화면 배경(배너)에 GIF 넣기.

    python3 tools/hero_gif.py 배너.gif            # 보통 그림·영상 같은 GIF
    python3 tools/hero_gif.py 배너.gif --pixel    # 도트 그림: 정수 배로만 키워 또렷하게
    python3 tools/hero_gif.py 배너.gif --raw      # 어둡게 누르지 않고 원래 색 그대로

GIF 는 무겁고(수 MB~수십 MB) 멈출 수도 없어서, 같은 움직임의 mp4(H.264)로 바꿔 넣는다.
보통 GIF 의 1/5~1/20 크기가 되고, 화면 밖이거나 멈춤 버튼을 누르면 멈춘다.

만드는 파일
    assets/video/hero.mp4             소리 없는 반복 영상
    assets/images/hero-poster.webp    첫 장면. 영상이 오기 전, 그리고 '동작 줄이기'를 켠 사람에게 보인다
그리고 assets/js/site.js 의 SITE.heroVideo, heroImage, heroPixel, heroDim 을 채우고 heroVideoPortrait 는 비운다.

· 프레임마다 다른 GIF 시간 간격을 그대로 지킨다 (0.02초 이하는 브라우저처럼 0.1초로).
· 투명한 부분은 사이트 바탕색(#0b0e0f)으로 채운다.
· ffmpeg 가 필요하다 (맥: brew install ffmpeg, 윈도: winget install ffmpeg). Pillow 도 (pip install pillow).
"""
import argparse
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageSequence

ROOT = Path(__file__).resolve().parent.parent
VIDEO = ROOT / "assets/video/hero.mp4"
POSTER = ROOT / "assets/images/hero-poster.webp"
SITE_JS = ROOT / "assets/js/site.js"
BG = (0x0B, 0x0E, 0x0F)  # 시네마 어두운 바탕
MAX_W, MAX_H = 1920, 1080


def frames(gif):
    """GIF 의 장면들을 (RGB 그림, 보여 줄 초) 로. 투명한 곳은 바탕색으로."""
    out = []
    with Image.open(gif) as im:
        for f in ImageSequence.Iterator(im):
            ms = f.info.get("duration", 100) or 100
            if ms <= 20:
                ms = 100  # 브라우저도 이렇게 보여 준다
            rgba = f.convert("RGBA")
            flat = Image.new("RGB", rgba.size, BG)
            flat.paste(rgba, mask=rgba.split()[3])
            out.append((flat, ms / 1000))
    return out


def target_size(w, h, pixel):
    """영상 크기. 도트 그림은 정수 배로 키우고, 그 밖에는 너무 크면 줄인다. 가로·세로는 짝수로."""
    if pixel:
        k = max(1, min(MAX_W // w, MAX_H // h) or 1)
        w, h = w * k, h * k
    else:
        k = min(1, MAX_W / w, MAX_H / h)
        w, h = round(w * k), round(h * k)
    return w - w % 2, h - h % 2


def set_site(key, value):
    js = SITE_JS.read_text(encoding="utf-8")
    lit = f'"{value}"' if isinstance(value, str) else ("true" if value else "false")
    js, n = re.subn(rf"(\n    {key}: )[^,\n]+,", lambda m: f"{m.group(1)}{lit},", js, count=1)
    if not n:
        sys.exit(f"site.js 에서 SITE.{key} 를 찾지 못했습니다")
    SITE_JS.write_text(js, encoding="utf-8")


def main():
    ap = argparse.ArgumentParser(description="첫 화면 배경에 GIF 넣기 (mp4 로 바꿔서)")
    ap.add_argument("gif", type=Path)
    ap.add_argument("--pixel", action="store_true", help="도트 그림: 정수 배로만 키우고 또렷하게 보이게")
    ap.add_argument("--raw", action="store_true", help="배경을 어둡게 누르지 않는다 (원래 색 그대로)")
    args = ap.parse_args()

    if not args.gif.is_file():
        sys.exit(f"파일이 없습니다: {args.gif}")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        sys.exit("ffmpeg 가 필요합니다 (맥: brew install ffmpeg)")

    seq = frames(args.gif)
    w0, h0 = seq[0][0].size
    w, h = target_size(w0, h0, args.pixel)
    total = sum(d for _, d in seq)
    print(f"GIF {w0}×{h0}, {len(seq)}장, {total:.1f}초 → 영상 {w}×{h}")

    resample = Image.NEAREST if args.pixel else Image.LANCZOS
    VIDEO.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        lines = ["ffconcat version 1.0"]
        for i, (img, dur) in enumerate(seq):
            name = f"f{i:05d}.png"
            img.resize((w, h), resample).save(tmp / name)
            lines += [f"file '{name}'", f"duration {dur:.3f}"]
        lines.append(f"file 'f{len(seq) - 1:05d}.png'")  # 마지막 장면 시간을 지키려면 한 번 더
        (tmp / "list.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
        cmd = [ffmpeg, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt"),
               "-fps_mode", "vfr", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "slow",
               "-crf", "18" if args.pixel else "22", "-tune", "animation" if args.pixel else "film",
               "-movflags", "+faststart", "-an", str(VIDEO)]
        subprocess.run(cmd, check=True)

    seq[0][0].resize((w, h), resample).save(POSTER, "WEBP", quality=86, method=6)

    set_site("heroVideo", "assets/video/hero.mp4")
    set_site("heroImage", "assets/images/hero-poster.webp")
    set_site("heroVideoPortrait", "")  # 예전 영상의 세로용이 남지 않게
    set_site("heroPixel", args.pixel)
    set_site("heroDim", not args.raw)

    gif_kb, mp4_kb = args.gif.stat().st_size / 1024, VIDEO.stat().st_size / 1024
    print(f"영상  {VIDEO.relative_to(ROOT)}  {mp4_kb:,.0f}KB  (GIF {gif_kb:,.0f}KB)")
    print(f"첫 장면 {POSTER.relative_to(ROOT)}  {POSTER.stat().st_size / 1024:,.0f}KB")
    if mp4_kb > 10 * 1024:
        print("※ 영상이 10MB 를 넘습니다. 첫 화면이 늦게 뜰 수 있어요. GIF 를 짧게 하거나 크기를 줄여 보세요.")
    print("site.js 의 SITE.heroVideo / heroImage / heroPixel / heroDim 을 채웠습니다. 되돌리려면 heroVideo·heroImage 를 비우세요.")


if __name__ == "__main__":
    main()
