// ─────────────────────────────────────────────────────────────
//  모든 페이지 공통: 머리말/꼬리말, 테마 전환, 사진 크게 보기,
//  경로·이미지·날짜 도우미, 그리고 전시 목록(글 + 공작 + 사진) 합치기.
//  사이트 이름과 문구는 여기서 바꿉니다.
// ─────────────────────────────────────────────────────────────
(function () {
  const SITE = {
    title: "SSASSU",
    eyebrow: "Making & Photography",
    headline: "만들고, 찍고, 기록합니다",
    tagline: "손으로 만든 것과 사진으로 담은 순간을 남깁니다.",
    github: "https://github.com/SSASSU",
  };

  // 이 스크립트(assets/js/site.js)의 위치로 사이트 루트를 계산한다.
  // 그래서 /, /posts/, /works/, /templates/ 어디서 불러도, 커스텀 도메인에서도 링크가 맞는다.
  const ROOT = new URL("../../", document.currentScript.src).href;

  function url(path) {
    return ROOT + String(path || "").replace(/^\/+/, "");
  }

  function galleryConfig() {
    return typeof GALLERY_CONFIG !== "undefined" ? GALLERY_CONFIG : {};
  }

  // 저장소 안 이미지 경로(assets/images/...)를 실제 주소로 바꾼다.
  // gallery.js 의 GALLERY_CONFIG 에서 CDN 을 켜면 모든 이미지가 CDN 에서 나간다.
  function image(path) {
    if (!path) return "";
    if (/^(https?:)?\/\//.test(path) || path.startsWith("data:")) return path;
    const clean = path.replace(/^\/+/, "");
    const cfg = galleryConfig();
    if (cfg.USE_CDN && cfg.CDN_BASE_URL && clean.startsWith("assets/images/")) {
      return cfg.CDN_BASE_URL.replace(/\/?$/, "/") + clean.slice("assets/images/".length);
    }
    return url(clean);
  }

  // 화면에 넣는 모든 텍스트는 이걸 거친다 (제목에 <, & 가 있어도 글자 그대로, XSS 방지).
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);
  }

  function parseDate(iso) {
    const [y, m, d] = String(iso).split("-").map(Number);
    return new Date(y || 1970, (m || 1) - 1, d || 1);
  }

  function formatDate(iso) {
    const d = parseDate(iso);
    return `${d.getFullYear()}. ${String(d.getMonth() + 1).padStart(2, "0")}. ${String(d.getDate()).padStart(2, "0")}`;
  }

  const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

  function rooms() {
    return typeof ROOMS !== "undefined" ? ROOMS : {};
  }

  // ── 전시 목록: 세 목록을 같은 모양으로 맞춘다 ─────────────
  //   posts.js   POSTS         글 (tech | photo | diary)  → posts/<slug>.html
  //   works.js   WORKS         공작 (works)               → works/<slug>.html
  //   gallery.js GALLERY_DATA  사진 한 장 (photo)          → 누르면 크게 보기
  let cache;
  function collection() {
    if (cache) return cache;
    const list = [];
    (typeof POSTS !== "undefined" ? POSTS : []).forEach((p) =>
      list.push({ ...p, kind: "post", type: p.type || "tech", tags: p.tags || [], href: url(`posts/${p.slug}.html`) })
    );
    (typeof WORKS !== "undefined" ? WORKS : []).forEach((w) =>
      list.push({
        ...w,
        kind: "work",
        type: "works",
        tags: w.tags || (w.category ? [w.category] : []),
        excerpt: w.summary || "",
        cover: w.cover || `assets/images/works/${w.slug}/cover.webp`,
        href: url(`works/${w.slug}.html`),
      })
    );
    const base = galleryConfig().LOCAL_BASE_URL || "assets/images/gallery/";
    (typeof GALLERY_DATA !== "undefined" ? GALLERY_DATA : []).forEach((g) =>
      list.push({
        ...g,
        kind: "photo",
        type: "photo",
        slug: "photo-" + String(g.filename || "").replace(/\.\w+$/, ""),
        title: g.title || "무제",
        tags: g.tags || [],
        excerpt: g.story || "",
        location: g.place || "",
        cover: base + g.filename,
        href: null, // 페이지 없이 크게 보기로 연다
      })
    );
    cache = list.sort((a, b) => parseDate(b.date) - parseDate(a.date));
    return cache;
  }

  // ── 테마 ──────────────────────────────────────────────
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("theme", theme); } catch (e) {}
    document.querySelectorAll(".theme-toggle").forEach(syncToggle);
  }

  function syncToggle(btn) {
    const dark = currentTheme() === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "밝은 전시실로 전환" : "어두운 전시실로 전환");
    btn.querySelector(".theme-toggle-label").textContent = dark ? "Light" : "Dark";
  }

  // ── 머리말 / 꼬리말 ───────────────────────────────────
  function activeKey() {
    if (/\/about\.html$/.test(location.pathname)) return "about";
    const room = new URLSearchParams(location.search).get("room");
    return room || document.body.dataset.type || "all";
  }

  function renderHeader() {
    const header = document.querySelector("[data-site-header]");
    if (!header) return;
    const active = activeKey();
    const roomLinks = Object.entries(rooms())
      .map(([key, r]) =>
        `<a href="${esc(url("index.html?room=" + key))}"${active === key ? ' aria-current="page"' : ""}>${esc(r.label)}</a>`
      )
      .join("");

    header.outerHTML = `
      <header class="site-header">
        <div class="site-header-inner">
          <a class="site-title" href="${esc(url("index.html"))}">${esc(SITE.title)}</a>
          <nav class="site-nav" aria-label="주 메뉴">
            ${roomLinks}
            <a href="${esc(url("about.html"))}"${active === "about" ? ' aria-current="page"' : ""}>소개</a>
            <button class="theme-toggle" type="button"><span class="theme-toggle-dot" aria-hidden="true"></span><span class="theme-toggle-label">Dark</span></button>
          </nav>
        </div>
      </header>`;

    document.querySelectorAll(".theme-toggle").forEach((btn) => {
      syncToggle(btn);
      btn.addEventListener("click", () => setTheme(currentTheme() === "dark" ? "light" : "dark"));
    });
  }

  function renderFooter() {
    const footer = document.querySelector("[data-site-footer]");
    if (!footer) return;
    footer.outerHTML = `
      <footer class="site-footer">
        <div class="site-footer-inner">
          <span>© ${new Date().getFullYear()} ${esc(SITE.title)}</span>
          <span class="site-footer-links">
            <a href="${esc(url("feed.xml"))}">RSS</a>
            ${SITE.github ? `<a href="${esc(SITE.github)}" rel="noopener">GitHub</a>` : ""}
          </span>
        </div>
      </footer>`;
  }

  // ── 사진 크게 보기 ─────────────────────────────────────
  //   · <a href="사진" data-lightbox data-caption="설명"> 링크 (전시실의 사진 한 장)
  //   · 사진 글/공작 글 본문의 <figure> 안 사진
  //   같은 페이지의 사진끼리 ← → 로 넘겨 볼 수 있다.
  let box, items = [], current = 0, opener;

  function lightboxItems() {
    const links = [...document.querySelectorAll("a[data-lightbox]")].map((a) => ({
      el: a, src: a.href, alt: a.dataset.alt || "", caption: a.dataset.caption || "",
    }));
    const figures = [...document.querySelectorAll("[data-post] figure img")].map((img) => {
      const fc = img.closest("figure").querySelector("figcaption");
      return { el: img, src: img.currentSrc || img.src, alt: img.alt, caption: fc ? fc.textContent.replace(/\s+/g, " ").trim() : "" };
    });
    return [...links, ...figures];
  }

  function buildLightbox() {
    box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "사진 크게 보기");
    box.hidden = true;
    box.innerHTML = `
      <figure class="lightbox-figure"><img alt="" /><figcaption></figcaption></figure>
      <button class="lightbox-btn lightbox-close" type="button" aria-label="닫기">닫기</button>
      <button class="lightbox-btn lightbox-prev" type="button" aria-label="이전 사진">‹</button>
      <button class="lightbox-btn lightbox-next" type="button" aria-label="다음 사진">›</button>`;
    document.body.appendChild(box);
    box.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    box.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
    box.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));
    box.addEventListener("click", (e) => {
      if (e.target === box || e.target.classList.contains("lightbox-figure")) closeLightbox();
    });
  }

  function show(i) {
    current = (i + items.length) % items.length;
    const it = items[current];
    const img = box.querySelector("img");
    img.src = it.src;
    img.alt = it.alt || it.caption;
    box.querySelector("figcaption").textContent = it.caption;
    const many = items.length > 1;
    box.querySelector(".lightbox-prev").hidden = !many;
    box.querySelector(".lightbox-next").hidden = !many;
  }

  function openLightbox(el) {
    if (!box) buildLightbox();
    items = lightboxItems();
    const i = items.findIndex((it) => it.el === el);
    if (i < 0) return;
    opener = el;
    show(i);
    box.hidden = false;
    document.documentElement.classList.add("is-locked");
    box.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    if (!box || box.hidden) return;
    box.hidden = true;
    document.documentElement.classList.remove("is-locked");
    if (opener) opener.focus();
  }

  function isOpen() {
    return box && !box.hidden;
  }

  document.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const link = e.target.closest("a[data-lightbox]");
    const fig = !link && e.target.closest("[data-post] figure img");
    const el = link || fig;
    if (!el) return;
    e.preventDefault();
    openLightbox(el);
  });

  document.addEventListener("keydown", (e) => {
    if (isOpen()) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "Tab") {
        // 창 안에서만 초점이 돈다
        const btns = [...box.querySelectorAll("button:not([hidden])")];
        const i = btns.indexOf(document.activeElement);
        e.preventDefault();
        btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus();
      }
      return;
    }
    // 본문 사진은 키보드로도 연다
    const fig = e.target.closest && e.target.closest("[data-post] figure img");
    if (fig && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      openLightbox(fig);
    }
  });

  function prepareFigures() {
    document.querySelectorAll("[data-post] figure img").forEach((img) => {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", (img.alt || "사진") + " 크게 보기");
    });
  }

  // 다른 스크립트(home.js, post.js)가 쓰는 도우미
  window.Site = {
    config: SITE,
    root: ROOT,
    url,
    image,
    esc,
    parseDate,
    formatDate,
    WEEKDAYS,
    rooms,
    collection,
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
    prepareFigures();
  });
})();
