// ─────────────────────────────────────────────────────────────
//  글 페이지: posts.js 의 정보로 머리말을 그리고, 글 종류별 기능을 켠다.
//    tech  → 읽는 시간, 목차, 코드 복사 버튼
//    photo → 넓은 전시 레이아웃, 사진 크게 보기
//    diary → 날짜 표지, 날씨·기분
// ─────────────────────────────────────────────────────────────
(function () {
  const { esc, url, image, formatDate, parseDate, WEEKDAYS, rooms, posts } = window.Site;

  const article = document.querySelector("[data-post]");
  if (!article) return;

  const slug = decodeURIComponent(location.pathname.split("/").pop().replace(/\.html$/, ""));
  const meta = posts().find((p) => p.slug === slug);
  const type = (meta && meta.type) || article.dataset.type || "tech";
  const room = rooms()[type] || { label: type, room: type, en: "" };

  // 헤더 메뉴가 현재 전시관을 표시할 수 있게 먼저 정해 둔다.
  document.body.dataset.type = type;

  // 이미지 CDN 을 설정했다면 본문의 assets/images/ 사진을 CDN 주소로 바꾼다.
  if (window.Site.config.imageCdn) {
    const local = url("assets/images/");
    article.querySelectorAll("img").forEach((img) => {
      if (img.src.startsWith(local)) img.src = image(img.src.slice(window.Site.root.length));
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
        <p class="post-room">${esc(room.room)} · 템플릿 미리보기</p>
        <h1 class="post-title">${esc(document.title.split("·")[0].trim())}</h1>
        <p class="post-notice">이 글은 아직 <code>assets/js/posts.js</code>에 등록되지 않았습니다.
        파일명(<code>${esc(slug)}</code>)과 같은 slug로 항목을 추가하면 제목·날짜·태그가 여기에 표시됩니다.</p>`;
    }

    const roomLink = `<a class="post-room" href="${esc(url("index.html?room=" + type))}">${esc(room.room)}<span aria-hidden="true"> — </span>${esc(room.en)}</a>`;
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
          <span class="diary-day">${d.getDate()}</span>
          <span class="diary-month">${d.getFullYear()}. ${String(d.getMonth() + 1).padStart(2, "0")}<br />${WEEKDAYS[d.getDay()]}</span>
        </div>
        <h1 class="post-title">${esc(meta.title)}</h1>
        ${extras ? `<p class="diary-extras">${extras}</p>` : ""}
        ${tags}`;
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

  // ── 사진: 크게 보기 ──────────────────────────────────
  function enableLightbox() {
    const images = [...article.querySelectorAll("figure img")];
    if (!images.length || typeof HTMLDialogElement === "undefined") return;

    const dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.innerHTML = `
      <figure class="lightbox-figure">
        <img alt="" />
        <figcaption></figcaption>
      </figure>
      <button class="lightbox-close" type="button" aria-label="닫기">닫기</button>`;
    document.body.appendChild(dialog);
    const big = dialog.querySelector("img");
    const caption = dialog.querySelector("figcaption");

    images.forEach((img) => {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", (img.alt || "사진") + " 크게 보기");
      const open = () => {
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        const fc = img.closest("figure").querySelector("figcaption");
        caption.textContent = fc ? fc.textContent.trim() : "";
        dialog.showModal();
      };
      img.addEventListener("click", open);
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
    dialog.addEventListener("click", () => dialog.close());
  }

  // ── 같은 전시관의 이전 / 다음 글 ─────────────────────
  function renderPager() {
    const target = document.querySelector("[data-post-pager]");
    if (!target || !meta) return;
    const list = posts().filter((p) => p.type === type).sort((a, b) => parseDate(b.date) - parseDate(a.date));
    const i = list.findIndex((p) => p.slug === slug);
    const newer = list[i - 1];
    const older = list[i + 1];
    const link = (p, label, cls) => p
      ? `<a class="pager-link ${cls}" href="${esc(url("posts/" + p.slug + ".html"))}"><span>${label}</span><strong>${esc(p.title)}</strong></a>`
      : `<span class="pager-link ${cls} is-empty"></span>`;
    target.innerHTML = `
      ${link(older, "이전 작품", "pager-prev")}
      <a class="pager-home" href="${esc(url("index.html?room=" + type))}">${esc(room.room)} 전체 보기</a>
      ${link(newer, "다음 작품", "pager-next")}`;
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
    if (type === "photo") enableLightbox();
    renderPager();
  });
})();
