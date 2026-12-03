#!/usr/bin/env python3
"""사진을 블로그에 올리기 전에 정리합니다.

  - 위치(GPS), 카메라 일련번호 등 메타데이터(EXIF/XMP)를 모두 지웁니다.
  - 휴대폰 사진의 회전 정보는 실제 픽셀에 반영한 뒤 지웁니다.
  - 긴 변을 최대 2000px로 줄이고 WebP로 저장합니다.

사용법:
  python3 tools/prepare_photo.py 원본.jpg [원본2.heic ...] [--max 2000] [--quality 82]

결과는 assets/images/photos/ 에 같은 이름의 .webp 로 저장됩니다.
필요한 것: Pillow  (pip install Pillow)
"""
import argparse
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow가 필요합니다: pip install Pillow")

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "images" / "photos"


def prepare(src: Path, max_side: int, quality: int) -> Path:
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)  # 회전 정보를 픽셀에 반영
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGB")
        im.thumbnail((max_side, max_side), Image.LANCZOS)

        # 픽셀만 새 이미지로 옮겨 메타데이터가 따라오지 않게 한다
        clean = Image.new(im.mode, im.size)
        clean.paste(im)

        OUT_DIR.mkdir(parents=True, exist_ok=True)
        dst = OUT_DIR / (src.stem.lower().replace(" ", "-") + ".webp")
        clean.save(dst, "WEBP", quality=quality, method=6)
        return dst


def main() -> None:
    parser = argparse.ArgumentParser(description="사진 메타데이터 제거 + WebP 변환")
    parser.add_argument("files", nargs="+", type=Path)
    parser.add_argument("--max", type=int, default=2000, help="긴 변 최대 픽셀 (기본 2000)")
    parser.add_argument("--quality", type=int, default=82, help="WebP 품질 0-100 (기본 82)")
    args = parser.parse_args()

    for src in args.files:
        if not src.is_file():
            print(f"건너뜀 (파일 없음): {src}")
            continue
        dst = prepare(src, args.max, args.quality)
        with Image.open(dst) as check:
            w, h = check.size
            leftover = bool(check.info.get("exif") or check.info.get("xmp"))
        kb_in, kb_out = src.stat().st_size // 1024, dst.stat().st_size // 1024
        status = "메타데이터 남음!" if leftover else "메타데이터 없음"
        rel = dst.relative_to(OUT_DIR.parent.parent.parent)
        print(f"{src.name} → {rel}  {w}x{h}  {kb_in}KB → {kb_out}KB  ({status})")
        print(f'    본문:  <img src="../{rel}" width="{w}" height="{h}" alt="사진 설명" loading="lazy" decoding="async" />')
        print(f'    표지:  cover: "{rel}",')


if __name__ == "__main__":
    main()
