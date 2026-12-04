"""글/작업 페이지가 함께 쓰는 틀. (new_post.py, new_work.py 가 사용)"""
import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "SSASSU"

CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https:; media-src 'self' https://img.ssassu.com; "
       "font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")

DATA_SCRIPTS = ("posts", "works", "gallery")

# ── 사진 저장 위치 ───────────────────────────────────────
#  gallery.js 의 GALLERY_CONFIG 에서 CDN(Cloudflare R2)을 켜면
#    변환한 사진은 r2/ (git 에 올라가지 않는 로컬 사본)에 저장하고 R2 에 올리며,
#    글에는 R2 주소를 적는다.
#  꺼져 있으면 지금까지처럼 assets/images/ 에 저장하고 git 으로 올린다.
#  어느 쪽이든 사진의 "키"는 assets/images/ 아래 경로와 같다 (gallery/x.webp, works/slug/cover.webp).
IMAGES = ROOT / "assets" / "images"
STAGING = ROOT / "r2"


def cdn_base():
    """CDN(R2) 주소. 꺼져 있으면 빈 문자열."""
    js = (ROOT / "assets/js/gallery.js").read_text(encoding="utf-8")
    block = re.search(r"const GALLERY_CONFIG\s*=\s*\{(.*?)\};", js, re.S)
    cfg = re.sub(r"^\s*//.*$", "", block.group(1), flags=re.M) if block else ""  # 주석 줄의 예시는 무시
    on = re.search(r"USE_CDN:\s*(true|false)", cfg)
    base = re.search(r'CDN_BASE_URL:\s*"([^"]*)"', cfg)
    if on and on.group(1) == "true" and base and base.group(1).strip():
        return base.group(1).strip().rstrip("/") + "/"
    return ""


def image_root():
    """변환한 사진을 저장할 폴더."""
    return STAGING if cdn_base() else IMAGES


def image_url(key, root="../"):
    """사진 키(gallery/x.webp)를 글에 적을 주소로."""
    base = cdn_base()
    return base + key if base else f"{root}assets/images/{key}"


def local_image(logical):
    """목록 파일에 적는 경로(assets/images/...)의 실제 파일 위치."""
    prefix = "assets/images/"
    return image_root() / logical[len(prefix):] if logical.startswith(prefix) else ROOT / logical


def site_url():
    """사이트 주소 (CNAME 의 도메인, 없으면 github.io). 링크 공유 미리보기에 쓴다."""
    cname = ROOT / "CNAME"
    host = cname.read_text(encoding="utf-8").strip() if cname.exists() else "ssassu.github.io"
    return "https://" + re.sub(r"^https?://", "", host).rstrip("/") + "/"


def share_meta(title, desc, kind="article", path=""):
    """링크 공유 미리보기 (카카오톡·슬랙·X 등): 제목·설명과 로고 배지 그림."""
    rows = [
        ('property="og:type"', kind), ('property="og:site_name"', SITE),
        ('property="og:title"', title), ('property="og:description"', desc),
        ('property="og:image"', site_url() + "assets/images/og.png"),
        ('property="og:image:width"', "1200"), ('property="og:image:height"', "630"),
        ('property="og:image:alt"', "SSASSU 로고: 번개 꼬리 쥐가 든 육각 배지"),
        ('name="twitter:card"', "summary_large_image"),
    ]
    if path:  # 대표 주소: 검색 엔진과 링크 미리보기가 같은 글을 한 주소로 모은다
        rows.append(('property="og:url"', site_url() + path))
    out = "".join(f'\n  <meta {k} content="{escape(v)}" />' for k, v in rows)
    if path:
        out += f'\n  <link rel="canonical" href="{escape(site_url() + path)}" />'
    return out


def head(title, desc, root="../", extra="", path=""):
    full = SITE if title == SITE else f"{title} · {SITE}"
    extra = share_meta(full, desc, path=path) + extra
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
  <link rel="apple-touch-icon" href="{root}assets/images/apple-touch-icon.png" />
  <meta name="theme-color" content="#0b0e0f" />
  <link rel="preload" href="{root}assets/fonts/instrument-serif/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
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


def post_page(type_, title, desc, body, root="../", extra="", path=""):
    """글(tech/photo/diary)과 작업(works) 페이지 전체 HTML.
    제목·날짜·태그 머리말은 assets/js/post.js 가 목록 파일에서 읽어 그린다."""
    toc = '\n      <nav class="toc" data-post-toc aria-label="목차"></nav>' if type_ == "tech" else ""
    layout_open, layout_close = ('<div class="post-layout">', "</div>") if type_ == "tech" else ("", "")
    paper_open, paper_close = ('<div class="diary-paper">', "</div>") if type_ == "diary" else ("", "")
    html = head(title, desc, root, extra, path) + f'''
  <main id="main">
    <article class="post post--{type_}" data-post data-type="{type_}">
      <header class="post-header" data-post-header></header>
      {layout_open}{toc}
      {paper_open}<div class="post-body article-body">
{body.rstrip()}
      </div>{paper_close}
      {layout_close}
      <nav class="pager" data-post-pager aria-label="같은 분류의 다른 글"></nav>
    </article>
  </main>
''' + foot(root, (*DATA_SCRIPTS, "site", "post"))
    # 목차·레이아웃이 없는 글 종류에서 남는 빈 줄(공백만 있는 줄)을 지운다
    return "\n".join(line if keep else line.rstrip() for line, keep in _lines(html))


def _lines(html):
    """(줄, <pre> 안인지) 를 차례로 돌려준다. <pre> 안의 줄은 공백까지 그대로 둬야 코드가 안 깨진다."""
    inside = False
    for line in html.split("\n"):
        yield line, inside
        low = line.lower()
        opened, closed = low.rfind("<pre"), low.rfind("</pre>")
        if opened > closed:
            inside = True
        elif closed > opened:
            inside = False


def indent(body, prefix="        "):
    """본문 HTML 을 들여 쓴다. <pre> 안의 줄은 건드리지 않는다."""
    return "\n".join(line if keep else (prefix + line if line.strip() else "") for line, keep in _lines(body))


SIZES = {
    "": "(min-width: 1000px) 940px, 100vw",
    "wide": "(min-width: 1320px) 1240px, 100vw",
    "grid": "(min-width: 1000px) 470px, 100vw",
}


def figure(src, alt, width, height, caption_title="", caption="", cls="", eager=False,
           full="", full_width=0, layout=None):
    """사진 한 장 = 액자 하나. 누르면 크게 보기(site.js).
    full 이 있으면 레티나 화면에서는 고화질을 쓰고(srcset), 크게 볼 때도 고화질을 띄운다(data-full)."""
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    src, full = escape(src), escape(full)
    hi = ""
    if full and full_width:
        sizes = SIZES.get(layout if layout is not None else cls, SIZES[""])
        hi = (f' srcset="{src} {width}w, {full} {full_width}w" sizes="{sizes}"'
              f' data-full="{full}"')
    cap = ""
    if caption_title or caption:
        strong = f"<strong>{escape(caption_title)}</strong>" if caption_title else ""
        cap = f"\n          <figcaption>{strong}{escape(caption)}</figcaption>"
    klass = f' class="{cls}"' if cls else ""
    return (f'        <figure{klass}>\n'
            f'          <img src="{src}"{hi} width="{width}" height="{height}" alt="{escape(alt)}" {load} decoding="async" />'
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
