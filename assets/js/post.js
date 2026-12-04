// ─────────────────────────────────────────────────────────────
//  글 페이지: posts.js 의 정보로 머리말을 그리고, 글 종류별 기능을 켠다.
//    tech  → 읽는 시간, 목차, 코드 복사 버튼
//    photo → 넓은 전시 레이아웃 (사진 크게 보기는 site.js)
//    diary → 날짜 표지, 날씨·기분
//    works → 작업: 분류, 한 줄 소개, 재료·도구 라벨
// ─────────────────────────────────────────────────────────────
(function () {
  const { esc, url, image, formatDate, parseDate, WEEKDAYS, rooms, collection } = window.Site;

  const article = document.querySelector("[data-post]");
  if (!article) return;

  const slug = decodeURIComponent(location.pathname.split("/").pop().replace(/\.html$/, ""));
  const here = location.pathname.replace(/\/+$/, "");
  const meta = collection().find((p) => p.href && new URL(p.href).pathname === here);
  const type = (meta && meta.type) || article.dataset.type || "tech";
  const room = rooms()[type] || { label: type, en: "" };

  // 헤더 메뉴가 현재 분류를 표시할 수 있게 먼저 정해 둔다.
  document.body.dataset.type = type;

  // gallery.js 에서 이미지 CDN(R2)을 켰는데 본문에 assets/images/ 주소가 남아 있으면 CDN 주소로 바꾼다.
  // (도구로 만든 글은 처음부터 CDN 주소가 들어가므로 손으로 쓴 글을 위한 것)
  const local = url("assets/images/");
  if (image("assets/images/gallery/") !== url("assets/images/gallery/")) {
    const toCdn = (src) => {
      const abs = new URL(src, location.href).href;
      return abs.startsWith(local) ? image(abs.slice(window.Site.root.length)) : src;
    };
    article.querySelectorAll("img").forEach((img) => {
      if (img.dataset.full) img.dataset.full = toCdn(img.dataset.full);
      const srcset = img.getAttribute("srcset");
      if (srcset) img.srcset = srcset.split(",").map((c) => c.trim().replace(/^\S+/, toCdn)).join(", ");
      if (img.src.startsWith(local)) img.src = toCdn(img.src);
    });
  }

  // ── 머리말 ────────────────────────────────────────────
  function readingMinutes() {
    const text = article.textContent.replace(/\s+/g, "");
    return Math.max(1, Math.round(text.length / 500)); // 한국어 기준 분당 약 500자
  }

  function headerHTML() {
    if (!meta) {
      return `
        <p class="post-room">${esc(room.label)} · 템플릿 미리보기</p>
        <h1 class="post-title">${esc(document.title.split("·")[0].trim())}</h1>
        <p class="post-notice">이 글은 아직 <code>assets/js/posts.js</code>에 등록되지 않았습니다.
        파일명(<code>${esc(slug)}</code>)과 같은 slug로 항목을 추가하면 제목·날짜·태그가 여기에 표시됩니다.</p>`;
    }

    const roomLink = `<a class="post-room" href="${esc(url("index.html?room=" + type))}"><span aria-hidden="true">~/</span>${esc((room.en || type).toLowerCase())}<span class="post-room-ko">${esc(room.label)}</span></a>`;
    const tags = (meta.tags || []).length
      ? `<ul class="post-tags">${meta.tags
          .map((t) => `<li><a href="${esc(url("index.html?tag=" + encodeURIComponent(t)))}">#${esc(t)}</a></li>`)
          .join("")}</ul>`
      : "";

    if (type === "diary") {
      const d = parseDate(meta.date);
      const extras = [
        meta.weather && `<span><b>날씨</b> ${esc(meta.weather)}</span>`,
        meta.mood && `<span><b>기분</b> ${esc(meta.mood)}</span>`,
      ].filter(Boolean).join("");
      return `
        ${roomLink}
        <div class="diary-date" aria-label="${esc(formatDate(meta.date))} ${WEEKDAYS[d.getDay()]}">
          <span class="diary-day">${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}</span>
          <span class="diary-month">${d.getFullYear()}<br />${WEEKDAYS[d.getDay()]}</span>
        </div>
        <h1 class="post-title">${esc(meta.title)}</h1>
        ${extras ? `<p class="diary-extras">${extras}</p>` : ""}
        ${tags}`;
    }

    if (type === "works") {
      return `
        ${roomLink}
        <h1 class="post-title">${esc(meta.title)}</h1>
        <p class="post-meta">${meta.category ? `${esc(meta.category)} · ` : ""}<time datetime="${esc(meta.date)}">${esc(formatDate(meta.date))}</time></p>
        ${meta.excerpt ? `<p class="post-lede">${esc(meta.excerpt)}</p>` : ""}`;
    }

    if (type === "photo") {
      const extras = [meta.location, meta.camera].filter(Boolean).map(esc).join(" · ");
      return `
        ${roomLink}
        <h1 class="post-title">${esc(meta.title)}</h1>
        <p class="post-meta"><time datetime="${esc(meta.date)}">${esc(formatDate(meta.date))}</time>${extras ? ` · ${extras}` : ""}</p>
        ${meta.excerpt ? `<p class="post-lede">${esc(meta.excerpt)}</p>` : ""}
        ${tags}`;
    }

    return `
      ${roomLink}
      <h1 class="post-title">${esc(meta.title)}</h1>
      <p class="post-meta"><time datetime="${esc(meta.date)}">${esc(formatDate(meta.date))}</time> · ${readingMinutes()}분 분량</p>
      ${tags}`;
  }

  function renderHeader() {
    const header = document.querySelector("[data-post-header]");
    if (header) header.innerHTML = headerHTML();
    if (meta) document.title = `${meta.title} · ${window.Site.config.title}`;
  }

  // ── 기술: 목차 + 코드 복사 ───────────────────────────
  function slugify(text, used) {
    let base = text.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
    let id = base;
    let n = 2;
    while (used.has(id) || document.getElementById(id)) id = `${base}-${n++}`;
    used.add(id);
    return id;
  }

  function buildToc() {
    const target = document.querySelector("[data-post-toc]");
    const headings = [...article.querySelectorAll("h2, h3")];
    if (!target || headings.length < 2) {
      if (target) target.remove();
      return;
    }
    const used = new Set();
    const items = headings.map((h) => {
      if (!h.id) h.id = slugify(h.textContent, used);
      return `<li class="toc-${h.tagName.toLowerCase()}"><a href="#${esc(h.id)}">${esc(h.textContent)}</a></li>`;
    }).join("");
    target.innerHTML = `<p class="toc-title">목차</p><ol>${items}</ol>`;

    // 지금 읽는 위치 표시
    const links = new Map([...target.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.removeAttribute("aria-current"));
        const a = links.get(entry.target.id);
        if (a) a.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "0px 0px -70% 0px" });
    headings.forEach((h) => observer.observe(h));
  }

  function addCopyButtons() {
    article.querySelectorAll("pre").forEach((pre) => {
      const code = pre.querySelector("code") || pre;
      const wrap = document.createElement("div");
      wrap.className = "code-block";
      const lang = (code.className.match(/language-([\w-]+)/) || [])[1];
      pre.replaceWith(wrap);
      wrap.appendChild(pre);
      // 긴 줄은 옆으로 스크롤되므로 키보드로도 닿게 한다
      pre.tabIndex = 0;
      if (lang) {
        const tag = document.createElement("span");
        tag.className = "code-lang";
        tag.textContent = lang;
        wrap.appendChild(tag);
      }
      if (!navigator.clipboard) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy";
      btn.textContent = "복사";
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          btn.textContent = "복사됨";
        } catch {
          btn.textContent = "실패";
        }
        setTimeout(() => (btn.textContent = "복사"), 1600);
      });
      wrap.appendChild(btn);
    });
  }

  // ── 같은 분류의 이전 / 다음 글 ─────────────────────
  function renderPager() {
    const target = document.querySelector("[data-post-pager]");
    if (!target || !meta) return;
    const list = collection().filter((p) => p.type === type && p.href);
    const i = list.indexOf(meta);
    const newer = list[i - 1];
    const older = list[i + 1];
    const link = (p, label, cls) => p
      ? `<a class="pager-link ${cls}" href="${esc(p.href)}"><span>${label}</span><strong>${esc(p.title)}</strong></a>`
      : `<span class="pager-link ${cls} is-empty"></span>`;
    target.innerHTML = `
      ${link(older, "이전 글", "pager-prev")}
      <a class="pager-home" href="${esc(url("index.html?room=" + type))}">${esc(room.label)} 전체 보기</a>
      ${link(newer, "다음 글", "pager-next")}`;
  }

  renderHeader();
  document.addEventListener("DOMContentLoaded", () => {
    if (type === "tech") {
      buildToc();
      addCopyButtons();
    } else {
      const toc = document.querySelector("[data-post-toc]");
      if (toc) toc.remove();
    }
    renderPager();
  });
})();
