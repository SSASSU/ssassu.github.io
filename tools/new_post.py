"""새 글 추가: posts/<slug>.html 생성 + assets/js/posts.js 맨 위에 등록.

사용법:
  python tools/new_post.py --slug my-post --title "제목" --tags "개발,메모" \
      --excerpt "한 줄 요약" --body 본문.html [--date 2026-12-04]
본문 파일에는 <article> 안에 들어갈 HTML(<p>, <h2>, <pre> 등)만 적는다.
"""
import argparse
import datetime
import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = """<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{title} · SSASSU</title>
  <meta name="description" content="{excerpt}" />
  <link rel="stylesheet" href="../assets/css/style.css" />
  <script>
    document.documentElement.setAttribute(
      "data-theme",
      localStorage.getItem("theme") || "light"
    );
  </script>
</head>
<body>
  <div data-site-header></div>

  <main>
    <div class="container">
      <a class="back-link" href="../index.html">← 글 목록으로</a>

      <article>
        <header class="article-header">
          <h1>{title}</h1>
          <div class="article-meta">{date} · {tags}</div>
        </header>

        <div class="article-body">
{body}
        </div>
      </article>
    </div>
  </main>

  <div data-site-footer></div>

  <script src="../assets/js/site.js"></script>
</body>
</html>
"""


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for name in ("slug", "title", "tags", "excerpt", "body"):
        p.add_argument("--" + name, required=True)
    p.add_argument("--date", default=datetime.date.today().isoformat())
    a = p.parse_args()

    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a.slug):
        p.error("slug는 영어 소문자, 숫자, 하이픈만 쓸 수 있습니다")
    datetime.date.fromisoformat(a.date)
    page, index = ROOT / "posts" / f"{a.slug}.html", ROOT / "assets" / "js" / "posts.js"
    if page.exists():
        p.error(f"이미 있는 글입니다: {page.name}")
    js, marker = index.read_text(encoding="utf-8"), "const POSTS = [\n"
    if marker not in js:
        p.error("posts.js에서 글 목록을 찾지 못했습니다")

    body = Path(a.body).read_text(encoding="utf-8").rstrip()
    tags = [t.strip() for t in a.tags.split(",") if t.strip()]
    q = lambda v: json.dumps(v, ensure_ascii=False)
    entry = (f"  {{\n    slug: {q(a.slug)},\n    title: {q(a.title)},\n    date: {q(a.date)},\n"
             f"    tags: {q(tags)},\n    excerpt: {q(a.excerpt)},\n  }},\n")
    with open(page, "w", encoding="utf-8", newline="\n") as f:
        f.write(PAGE.format(title=escape(a.title), excerpt=escape(a.excerpt), date=a.date.replace("-", "."),
                            tags=escape(", ".join(tags)), body=body))
    with open(index, "w", encoding="utf-8", newline="\n") as f:
        f.write(js.replace(marker, marker + entry, 1))
    print(f"추가됨: posts/{page.name}")


if __name__ == "__main__":
    main()
