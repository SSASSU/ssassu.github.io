"""새 공작 추가: 사진 변환 + works/<slug>.html 생성 + assets/js/works.js 등록.

사용법: python tools/new_work.py 작품.json   (사진 경로는 json 파일 기준)
{
  "slug": "my-work", "title": "제목", "date": "2026-12-04", "category": "목공",
  "summary": "한 줄 소개", "cover": "대표.jpg",
  "materials": ["재료"], "tools": ["도구"],
  "steps": [{"title": "1단계", "text": "설명", "photo": "과정.jpg"}],
  "final": ["완성.jpg"]
}
materials, tools, steps, final 과 단계별 photo 는 없어도 된다.
"""
import datetime
import json
import sys
from html import escape
from pathlib import Path

from page import ROOT, check_slug, page, with_entry, write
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

    for name, f in photos.items():  # 원본 파일 이름도 남기지 않는다
        convert(src.parent / f, ROOT / "assets/images/works" / slug, name)

    def photo(name, cls, cap):
        url = f"../assets/images/works/{slug}/{name}.webp"
        return f'<a class="{cls}" href="{url}" data-lightbox data-caption="{escape(cap)}"><img src="{url}" alt="{escape(cap)}" loading="lazy" /></a>'

    def spec(label, items):
        return f"<div><h2>{label}</h2><ul>" + "".join(f"<li>{escape(i)}</li>" for i in items) + "</ul></div>" if items else ""

    specs = spec("재료", w.get("materials")) + spec("도구", w.get("tools"))
    body = ""
    for i, s in enumerate(steps, 1):
        body += f"        <h3>{escape(s['title'])}</h3>\n        <p>{escape(s.get('text', ''))}</p>\n"
        if s.get("photo"):
            body += "        " + photo(f"step-{i}", "step-photo", s["title"]) + "\n"
    done = "".join(photo(f"final-{i}", "gallery-item", f"{title} 완성 {i}") for i in range(1, len(finals) + 1))
    main_html = f"""    <article class="article">
      <header class="article__header container">
        <div class="article__meta"><span class="post-card__cat">{escape(w["category"])}</span><span>{w["date"].replace("-", ".")}</span></div>
        <h1 class="article__title">{escape(title)}</h1>
        <p class="article__subtitle">{escape(w["summary"])}</p>
      </header>
      <div class="container">
        {photo("cover", "work-cover", title)}
        {f'<div class="specs">{specs}</div>' if specs else ""}
        {f'<div class="prose"><h2>만드는 과정</h2>{chr(10)}{body}        </div>' if body else ""}
        {f'<div class="work-final"><h2>완성</h2><div class="masonry">{done}</div></div>' if done else ""}
      </div>
      <footer class="article__footer container"><a class="back-link" href="../works.html">← 공작 목록으로</a></footer>
    </article>"""
    write(out, page(title, w["summary"], main_html))
    write(index, js)
    print(f"추가됨: works/{out.name}")


if __name__ == "__main__":
    main()
