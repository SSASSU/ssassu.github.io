"""사진을 블로그용으로 변환: 회전 보정, 긴 변 1600px, WebP, 메타데이터(GPS 포함) 제거.

사용법: python tools/prepare_photo.py 원본.jpg [다른사진.png ...]
결과:   assets/images/gallery/<파일명>.webp
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

OUT = Path(__file__).resolve().parent.parent / "assets" / "images" / "gallery"


def convert(src, out=OUT, name=None):
    img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    img.thumbnail((1600, 1600))
    clean = Image.new("RGB", img.size)
    clean.paste(img)  # 픽셀만 옮겨서 메타데이터를 남기지 않는다
    out.mkdir(parents=True, exist_ok=True)
    dst = out / ((name or Path(src).stem) + ".webp")
    clean.save(dst, "WEBP", quality=82)
    print(f"{dst.name}: {clean.size[0]}x{clean.size[1]}, {dst.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for f in sys.argv[1:]:
        convert(f)
