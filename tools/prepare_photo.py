#!/usr/bin/env python3
"""사진을 블로그용으로 변환: 회전 보정, 긴 변 1600px, WebP, 메타데이터(GPS 포함) 제거.

사용법: python tools/prepare_photo.py 원본.jpg [다른사진.png ...] [--max 1600] [--quality 82]
결과:   assets/images/gallery/<파일명>.webp
        "사진"에 한 장으로 걸 때 gallery.js 에 붙여 넣을 줄과,
        글 본문·표지에 쓸 코드도 함께 출력합니다.
필요한 것: Pillow (pip install Pillow)
"""
import argparse
import datetime
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow가 필요합니다: pip install Pillow")

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images" / "gallery"


def convert(src, out=OUT, name=None, max_side=1600, quality=82):
    """사진 한 장을 변환해 저장하고 (저장 경로, (가로, 세로))를 돌려준다."""
    img = ImageOps.exif_transpose(Image.open(src))  # 휴대폰 회전 정보를 픽셀에 반영
    transparent = img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info)
    img = img.convert("RGBA" if transparent else "RGB")
    img.thumbnail((max_side, max_side), Image.LANCZOS)
    clean = Image.new(img.mode, img.size)
    clean.paste(img)  # 픽셀만 옮겨서 메타데이터를 남기지 않는다
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    stem = (name or Path(src).stem).lower().replace(" ", "-")
    dst = out / (stem + ".webp")
    clean.save(dst, "WEBP", quality=quality, method=6)
    print(f"{dst.name}: {clean.size[0]}x{clean.size[1]}, {dst.stat().st_size // 1024} KB")
    return dst, clean.size


def has_metadata(path):
    with Image.open(path) as im:
        return bool(im.info.get("exif") or im.info.get("xmp") or len(im.getexif()))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("files", nargs="+", type=Path)
    p.add_argument("--max", type=int, default=1600, help="긴 변 최대 픽셀 (기본 1600)")
    p.add_argument("--quality", type=int, default=82, help="WebP 품질 0-100 (기본 82)")
    a = p.parse_args()

    today = datetime.date.today().isoformat()
    for src in a.files:
        if not src.is_file():
            print(f"건너뜀 (파일 없음): {src}")
            continue
        dst, (w, h) = convert(src, max_side=a.max, quality=a.quality)
        if has_metadata(dst):
            sys.exit(f"메타데이터가 남았습니다: {dst} — 올리지 마세요")
        rel = dst.relative_to(ROOT).as_posix()
        print("    메타데이터 없음 (위치 정보 제거됨)")
        print(f'    사진 한 장으로 걸기 (gallery.js):  {{ filename: "{dst.name}", title: "제목", place: "", date: "{today}", story: "" }},')
        print(f'    글 본문:  <figure><img src="../{rel}" width="{w}" height="{h}" alt="사진 설명" loading="lazy" decoding="async" /></figure>')
        print(f'    글 표지 (posts.js):  cover: "{rel}",')


if __name__ == "__main__":
    main()
