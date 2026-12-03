"""글/공작 페이지가 함께 쓰는 틀. (new_post.py, new_work.py 가 사용)"""
import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "SSASSU"

CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https:; "
       "font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")

DATA_SCRIPTS = ("posts", "works", "gallery")


def head(title, desc, root="../", extra=""):
    full = SITE if title == SITE else f"{title} · {SITE}"
    return f'''<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Content-Security-Policy" content="{CSP}" />
  <meta name="referrer" content="strict-origin-when-cross-origin" />
  <title>{escape(full)}</title>
  <meta name="description" content="{escape(desc)}" />{extra}
  <link rel="icon" href="{root}assets/images/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="{root}assets/fonts/fonts.css" />
  <link rel="stylesheet" href="{root}assets/css/style.css" />
  <script src="{root}assets/js/theme-init.js"></script>
</head>
<body>
  <a class="skip-link" href="#main">본문으로 건너뛰기</a>
  <div data-site-header></div>
'''


def foot(root="../", scripts=("site",)):
    tags = "\n".join(f'  <script src="{root}assets/js/{s}.js"></script>' for s in scripts)
    return f'''
  <div data-site-footer></div>

{tags}
</body>
</html>
'''


def post_page(type_, title, desc, body, root="../", extra=""):
    """글(tech/photo/diary)과 공작(works) 페이지 전체 HTML.
    제목·날짜·태그 머리말은 assets/js/post.js 가 목록 파일에서 읽어 그린다."""
    toc = '\n      <nav class="toc" data-post-toc aria-label="목차"></nav>' if type_ == "tech" else ""
    layout_open, layout_close = ('<div class="post-layout">', "</div>") if type_ == "tech" else ("", "")
    paper_open, paper_close = ('<div class="diary-paper">', "</div>") if type_ == "diary" else ("", "")
    return head(title, desc, root, extra) + f'''
  <main id="main">
    <article class="post post--{type_}" data-post data-type="{type_}">
      <header class="post-header" data-post-header></header>
      {layout_open}{toc}
      {paper_open}<div class="post-body article-body">
{body.rstrip()}
      </div>{paper_close}
      {layout_close}
      <nav class="pager" data-post-pager aria-label="같은 전시관의 다른 작품"></nav>
    </article>
  </main>
''' + foot(root, (*DATA_SCRIPTS, "site", "post"))


def figure(src, alt, width, height, caption_title="", caption="", cls="", eager=False):
    """사진 한 장 = 액자 하나. 누르면 크게 보기(site.js)."""
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    cap = ""
    if caption_title or caption:
        strong = f"<strong>{escape(caption_title)}</strong>" if caption_title else ""
        cap = f"\n          <figcaption>{strong}{escape(caption)}</figcaption>"
    klass = f' class="{cls}"' if cls else ""
    return (f'        <figure{klass}>\n'
            f'          <img src="{src}" width="{width}" height="{height}" alt="{escape(alt)}" {load} decoding="async" />'
            f'{cap}\n        </figure>')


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
