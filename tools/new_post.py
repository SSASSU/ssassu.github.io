"""새 글 추가: posts/<slug>.html 생성 + assets/js/posts.js 맨 위에 등록.

사용법:
  python tools/new_post.py --slug my-post --title "제목" --tags "개발,메모" \\
      --excerpt "한 줄 요약" --body 본문.html [--type tech|photo|diary] [--date 2026-12-04]

  글 종류(--type, 기본 tech):
    tech   기술 — 목차, 코드 복사, 강조 상자
    photo  사진 — 액자 전시. --cover assets/images/gallery/대표.webp, --location, --camera
             (사진은 먼저 tools/prepare_photo.py 로 변환하고, 출력된 '글 본문' 코드를 본문에 붙여 넣는다)
    diary  일기 — 날짜 표지. --weather, --mood

본문 파일에는 <p>, <h2>, <pre>, <figure> 같은 본문 HTML만 적는다.
쓸 수 있는 요소의 예시는 templates/ 폴더에 있다.
"""
import argparse
import datetime
from pathlib import Path

from page import ROOT, check_slug, local_image, post_page, with_entry, write

EXTRAS = {
    "photo": ("cover", "location", "camera"),
    "diary": ("weather", "mood"),
}


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for name in ("slug", "title", "tags", "excerpt", "body"):
        p.add_argument("--" + name, required=True)
    p.add_argument("--type", default="tech", choices=("tech", "photo", "diary"))
    p.add_argument("--date", default=datetime.date.today().isoformat())
    for name in ("cover", "location", "camera", "weather", "mood"):
        p.add_argument("--" + name, default="")
    a = p.parse_args()
    check_slug(a.slug)
    datetime.date.fromisoformat(a.date)
    out, index = ROOT / "posts" / f"{a.slug}.html", ROOT / "assets/js/posts.js"
    if out.exists():
        p.error(f"이미 있는 글입니다: {out.name}")
    if a.cover and not local_image(a.cover).is_file():
        p.error(f"표지 사진이 없습니다: {a.cover} (tools/prepare_photo.py 로 먼저 변환하세요)")
    tags = [t.strip() for t in a.tags.split(",") if t.strip()]
    body = Path(a.body).read_text(encoding="utf-8").rstrip()
    body = "\n".join("        " + line if line.strip() else "" for line in body.splitlines())

    fields = {"slug": a.slug, "type": a.type, "title": a.title, "date": a.date, "tags": tags, "excerpt": a.excerpt}
    fields.update({k: getattr(a, k) for k in EXTRAS.get(a.type, ()) if getattr(a, k)})
    js = with_entry(index, "const POSTS = [\n", fields)
    write(out, post_page(a.type, a.title, a.excerpt, body))
    write(index, js)
    print(f"추가됨: posts/{out.name}  ({a.type})")
    print("미리보기: python -m http.server 8000  →  http://localhost:8000/posts/" + out.name)


if __name__ == "__main__":
    main()
