"""새 작업 추가: 사진 변환 + works/<slug>.html 생성 + assets/js/works.js 등록.

사용법: python tools/new_work.py 작품.json   (사진 경로는 json 파일 기준)
{
  "slug": "my-work", "title": "제목", "date": "2026-12-04", "category": "목공",
  "summary": "한 줄 소개", "cover": "대표.jpg",
  "materials": ["재료"], "tools": ["도구"],
  "steps": [{"title": "1단계", "text": "설명", "photo": "과정.jpg"}],
  "final": ["완성.jpg"]
}
materials, tools, steps, final 과 단계별 photo 는 없어도 된다.
사진은 위치 정보 등 메타데이터를 지우고 WebP로 바꿔 assets/images/works/<slug>/ 에 저장한다.
"""
import datetime
import json
import sys
from html import escape
from pathlib import Path

from page import ROOT, check_slug, figure, post_page, with_entry, write
from prepare_photo import convert


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1]).resolve()
    w = json.loads(src.read_text(encoding="utf-8"))
    missing = [k for k in ("slug", "title", "date", "category", "summary", "cover") if not w.get(k)]
    if missing:
        sys.exit("빠진 항목: " + ", ".join(missing))
    slug, title = w["slug"], w["title"]
    check_slug(slug)
    datetime.date.fromisoformat(w["date"])
    out, index = ROOT / "works" / f"{slug}.html", ROOT / "assets/js/works.js"
    if out.exists():
        sys.exit(f"이미 있는 작품입니다: {out.name}")
    steps, finals = w.get("steps", []), w.get("final", [])
    photos = {"cover": w["cover"]}
    photos.update({f"step-{i}": s["photo"] for i, s in enumerate(steps, 1) if s.get("photo")})
    photos.update({f"final-{i}": f for i, f in enumerate(finals, 1)})
    lost = [f for f in photos.values() if not (src.parent / f).is_file()]
    if lost:
        sys.exit("사진을 찾지 못했습니다: " + ", ".join(lost))
    js = with_entry(index, "const WORKS = [\n", {k: w[k] for k in ("slug", "title", "date", "category", "summary")})

    sizes = {}
    for name, f in photos.items():  # 원본 파일 이름도 남기지 않는다
        _, sizes[name] = convert(src.parent / f, ROOT / "assets/images/works" / slug, name)

    def photo(name, alt, cap_title="", cap="", cls="", eager=False):
        url = f"../assets/images/works/{slug}/{name}.webp"
        return figure(url, alt, *sizes[name], cap_title, cap, cls, eager)

    parts = [photo("cover", f"{title} 대표 사진", cls="wide", eager=True)]

    # 미술관 작품 라벨처럼: 재료 / 도구
    specs = [(label, w.get(key)) for label, key in (("재료", "materials"), ("도구", "tools")) if w.get(key)]
    if specs:
        rows = "".join(f"\n          <div><dt>{label}</dt><dd>{escape(', '.join(items))}</dd></div>" for label, items in specs)
        parts.append(f'        <dl class="work-specs">{rows}\n        </dl>')

    if steps:
        parts.append("        <h2>만드는 과정</h2>")
        for i, s in enumerate(steps, 1):
            parts.append(f"        <h3>{escape(s['title'])}</h3>")
            if s.get("text"):
                parts.append(f"        <p>{escape(s['text'])}</p>")
            if s.get("photo"):
                parts.append(photo(f"step-{i}", s["title"], s["title"]))

    if finals:
        parts.append("        <h2>완성</h2>")
        grid = "\n".join(photo(f"final-{i}", f"{title} 완성 {i}").replace("\n", "\n  ")
                         for i in range(1, len(finals) + 1))
        parts.append(f'        <div class="photo-grid">\n  {grid}\n        </div>')

    write(out, post_page("works", title, w["summary"], "\n\n".join(parts)))
    write(index, js)
    print(f"추가됨: works/{out.name}")
    print("미리보기: python -m http.server 8000  →  http://localhost:8000/works/" + out.name)


if __name__ == "__main__":
    main()
