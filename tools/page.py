"""글/공작 페이지가 함께 쓰는 틀."""
import json
import re
from html import escape
from pathlib import Path
from string import Template

ROOT = Path(__file__).resolve().parent.parent
PAGE = Template("""<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>$title</title>
  <meta name="description" content="$desc" />
  <link rel="stylesheet" href="${root}assets/css/main.css" />
  <script>
    (function () {
      var t;
      try { t = localStorage.getItem("theme"); } catch (e) {}
      if (!t) { t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
      document.documentElement.setAttribute("data-theme", t);
    })();
  </script>
</head>
<body data-root="$root">
  <div data-site-header></div>

  <main>
$main
  </main>

  <div data-site-footer></div>

  <script src="${root}assets/js/site.js"></script>
$scripts</body>
</html>
""")


def page(title, desc, main, root="../", scripts=()):
    tags = "".join(f'  <script src="{root}assets/js/{s}.js"></script>\n' for s in scripts)
    full = "SSASSU" if title == "SSASSU" else f"{title} · SSASSU"
    return PAGE.substitute(title=escape(full), desc=escape(desc), main=main, root=root, scripts=tags)


def article(title, date, tags, body):
    badge = f'<span class="post-card__cat">{escape(tags[0])}</span>' if tags else ""
    rest = "".join(f'<span class="tag">{escape(t)}</span>' for t in tags)
    return f"""    <article class="article">
      <header class="article__header container">
        <div class="article__meta">{badge}<span>{date.replace("-", ".")}</span></div>
        <h1 class="article__title">{escape(title)}</h1>
      </header>
      <hr class="article__divider" />
      <div class="container"><div class="prose">
{body}
      </div></div>
      <footer class="article__footer container">
        <div class="post-card__tags">{rest}</div>
        <p><a class="back-link" href="../writing.html">← 글 목록으로</a></p>
      </footer>
    </article>"""


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def check_slug(slug):
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug):
        raise SystemExit("slug는 영어 소문자, 숫자, 하이픈만 쓸 수 있습니다")


def with_entry(index, marker, fields):
    """목록 파일 맨 위에 항목을 넣은 새 내용을 돌려준다."""
    js = index.read_text(encoding="utf-8")
    if js.count(marker) != 1:
        raise SystemExit(f"{index.name}에서 목록을 찾지 못했습니다")
    body = "".join(f"    {k}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in fields.items())
    return js.replace(marker, marker + "  {\n" + body + "  },\n", 1)
