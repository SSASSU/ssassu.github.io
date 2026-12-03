"""새 글 추가: posts/<slug>.html 생성 + assets/js/posts.js 맨 위에 등록.

사용법:
  python tools/new_post.py --slug my-post --title "제목" --tags "개발,메모" \
      --excerpt "한 줄 요약" --body 본문.html [--date 2026-12-04]
본문 파일에는 <p>, <h2>, <pre> 같은 본문 HTML만 적는다.
"""
import argparse
import datetime
from pathlib import Path

from page import ROOT, article, check_slug, page, with_entry, write


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for name in ("slug", "title", "tags", "excerpt", "body"):
        p.add_argument("--" + name, required=True)
    p.add_argument("--date", default=datetime.date.today().isoformat())
    a = p.parse_args()
    check_slug(a.slug)
    datetime.date.fromisoformat(a.date)
    out, index = ROOT / "posts" / f"{a.slug}.html", ROOT / "assets/js/posts.js"
    if out.exists():
        p.error(f"이미 있는 글입니다: {out.name}")
    tags = [t.strip() for t in a.tags.split(",") if t.strip()]
    body = Path(a.body).read_text(encoding="utf-8").rstrip()
    js = with_entry(index, "const POSTS = [\n", {"slug": a.slug, "title": a.title, "date": a.date, "tags": tags, "excerpt": a.excerpt})
    write(out, page(a.title, a.excerpt, article(a.title, a.date, tags, body)))
    write(index, js)
    print(f"추가됨: posts/{out.name}")


if __name__ == "__main__":
    main()
