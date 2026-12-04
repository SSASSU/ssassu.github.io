#!/usr/bin/env python3
"""사진을 블로그용으로 변환: 회전 보정, 메타데이터(GPS 포함) 제거, WebP.

한 장마다 두 가지를 만듭니다.
  <이름>.webp       화면용   긴 변 1600px (--max)       목록, 본문에 기본으로 쓰임
  <이름>-full.webp  고화질   긴 변 3840px (--full-max)  레티나 화면과 "크게 보기"에서 쓰임
                    원본이 화면용보다 작으면 만들지 않습니다. --full-max 0 이면 원본 크기 그대로.

사용법: python tools/prepare_photo.py 원본.jpg [다른사진.png ...] [--max 1600] [--full-max 3840]
결과:   gallery.js 에서 CDN(R2)을 켰으면 r2/gallery/ 에 저장하고 R2 에 올립니다 (tools/r2.py).
        꺼져 있으면 assets/images/gallery/ 에 저장합니다.
        "사진"에 한 장으로 걸 때 gallery.js 에 붙여 넣을 줄과, 글 본문·표지에 쓸 코드를 출력합니다.
필요한 것: Pillow (pip install Pillow)
"""
import argparse
import datetime
import re
import sys
from collections import namedtuple
from pathlib import Path

try:
    from PIL import ExifTags, Image, ImageOps
except ImportError:
    sys.exit("Pillow가 필요합니다: pip install Pillow")

from page import cdn_base, figure, image_root, image_url

Photo = namedtuple("Photo", "path size full full_size")


def safe_name(name):
    """파일 이름을 주소에 쓰기 좋게: 소문자, 공백은 -, 글자·숫자·.-_ 만."""
    name = re.sub(r"[^\w.-]+", "-", name.strip().lower()).strip("-.")
    return name or "photo"


def _save(img, dst, quality):
    clean = Image.new(img.mode, img.size)
    clean.paste(img)  # 픽셀만 옮겨서 메타데이터를 남기지 않는다
    clean.save(dst, "WEBP", quality=quality, method=6)
    return clean.size


def convert(src, out=None, name=None, max_side=1600, quality=85, full_side=3840, full_quality=90):
    """사진 한 장을 화면용(+고화질)으로 변환해 저장하고 Photo 를 돌려준다.
    full_side=None 이면 고화질을 만들지 않고, 0 이면 원본 크기 그대로 만든다."""
    img = ImageOps.exif_transpose(Image.open(src))  # 휴대폰 회전 정보를 픽셀에 반영
    transparent = img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info)
    img = img.convert("RGBA" if transparent else "RGB")
    out = Path(out) if out else image_root() / "gallery"
    out.mkdir(parents=True, exist_ok=True)
    stem = safe_name(name or Path(src).stem)

    full = full_size = None
    if full_side is not None and max(img.size) > max_side:
        big = img.copy()
        if full_side:
            big.thumbnail((full_side, full_side), Image.LANCZOS)
        full = out / (stem + "-full.webp")
        full_size = _save(big, full, full_quality)

    small = img.copy()
    small.thumbnail((max_side, max_side), Image.LANCZOS)
    dst = out / (stem + ".webp")
    size = _save(small, dst, quality)

    note = f", 고화질 {full_size[0]}x{full_size[1]} {full.stat().st_size // 1024} KB" if full else ""
    print(f"{dst.name}: {size[0]}x{size[1]} {dst.stat().st_size // 1024} KB{note}")
    return Photo(dst, size, full, full_size)


def has_metadata(path):
    with Image.open(path) as im:
        return bool(im.info.get("exif") or im.info.get("xmp") or len(im.getexif()))


def camera_line(src):
    """원본의 촬영 정보(카메라·렌즈·설정)를 한 줄로. 위치 정보는 읽지 않는다."""
    try:
        with Image.open(src) as im:
            exif = im.getexif()
            info = {**exif, **exif.get_ifd(ExifTags.IFD.Exif)}
    except Exception:
        return ""
    tag = {v: k for k, v in ExifTags.TAGS.items()}
    get = lambda n: info.get(tag[n])
    make, model, lens = (str(get(n) or "").strip(" \x00") for n in ("Make", "Model", "LensModel"))
    body = model if make and model.lower().startswith(make.split()[0].lower()) else " ".join(filter(None, (make, model)))
    parts = [body, lens]
    if get("FocalLength"):
        parts.append(f"{float(get('FocalLength')):g}mm")
    if get("FNumber"):
        parts.append(f"f/{float(get('FNumber')):g}")
    t = get("ExposureTime")
    if t:
        t = float(t)
        parts.append(f"1/{round(1 / t)}s" if 0 < t < 1 else f"{t:g}s")
    if get("ISOSpeedRatings"):
        parts.append(f"ISO {get('ISOSpeedRatings')}")
    return " · ".join(p for p in parts if p)


def shot_date(src):
    """원본을 찍은 날(EXIF DateTimeOriginal)을 2019-08-24 형식으로. 없으면 빈 문자열."""
    try:
        with Image.open(src) as im:
            raw = im.getexif().get_ifd(ExifTags.IFD.Exif).get(36867) or im.getexif().get(306)
        return datetime.datetime.strptime(str(raw).strip("\x00 ")[:10], "%Y:%m:%d").date().isoformat()
    except Exception:
        return ""


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("files", nargs="+", type=Path)
    p.add_argument("--max", type=int, default=1600, help="화면용 긴 변 최대 픽셀 (기본 1600)")
    p.add_argument("--quality", type=int, default=85, help="화면용 WebP 품질 0-100 (기본 85)")
    p.add_argument("--full-max", type=int, default=3840, help="고화질 긴 변 최대 픽셀, 0 이면 원본 크기 (기본 3840)")
    p.add_argument("--full-quality", type=int, default=90, help="고화질 WebP 품질 (기본 90)")
    p.add_argument("--no-full", action="store_true", help="고화질을 만들지 않음")
    a = p.parse_args()

    today = datetime.date.today().isoformat()
    made = []
    for src in a.files:
        if not src.is_file():
            print(f"건너뜀 (파일 없음): {src}")
            continue
        ph = convert(src, max_side=a.max, quality=a.quality,
                     full_side=None if a.no_full else a.full_max, full_quality=a.full_quality)
        for f in filter(None, (ph.path, ph.full)):
            if has_metadata(f):
                sys.exit(f"메타데이터가 남았습니다: {f} — 올리지 마세요")
        made.append((src, ph))

    if not made:
        return
    if cdn_base():
        from r2 import upload
        print("\nR2 에 올리는 중…")
        upload([f for _, ph in made for f in (ph.path, ph.full) if f])

    for src, ph in made:
        key = f"gallery/{ph.path.name}"
        full_key = f"gallery/{ph.full.name}" if ph.full else ""
        w, h = ph.size
        print(f"\n{ph.path.name}  (메타데이터 없음, 위치 정보 제거됨)")
        cam = camera_line(src)
        if cam:
            print(f"    촬영 정보:  {cam}")
        full_field = f'full: "{ph.full.name}", ' if ph.full else ""
        cam_field = f',\n        camera: "{cam}"' if cam else ""
        print(f'    사진 한 장으로 걸기 (gallery.js):\n      {{ filename: "{ph.path.name}", {full_field}title: "제목", place: "", date: "{shot_date(src) or today}", story: ""{cam_field} }},')
        fig = figure(image_url(key), "사진 설명", w, h,
                     full=image_url(full_key) if full_key else "", full_width=ph.full_size[0] if ph.full else 0)
        print("    글 본문:\n" + fig)
        print(f'    글 표지 (posts.js):  cover: "assets/images/{key}",' + (f'  camera: "{cam}",' if cam else ""))


if __name__ == "__main__":
    main()
