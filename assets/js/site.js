// ─────────────────────────────────────────────────────────────
//  모든 페이지 공통: 머리말/꼬리말, 테마 전환, 사진 크게 보기,
//  경로·이미지·날짜 도우미, 그리고 전시 목록(글 + 작업 + 사진) 합치기.
//  사이트 이름과 문구는 여기서 바꿉니다.
// ─────────────────────────────────────────────────────────────
(function () {
  const SITE = {
    title: "SSASSU",
    eyebrow: "Light & Logs", // 첫 화면 큰 제목 (2026-12-05 초안, 사용자가 나중에 바꿀 예정)
    headline: "빛을 찍고, 로그를 남깁니다",
    tagline: "손으로 만든 것과 사진으로 담은 순간을 남깁니다.",
    github: "https://github.com/SSASSU",
    // 로고와 퍼스나콘: 파일은 assets/images/brand/. 비워 두면 S 마크만 나온다.
    //   ○○Dark 는 어두운 바탕용 그림. 밝은 바탕용과 짝으로 두면 바탕에 맞춰 바꿔 끼운다 (첫 화면 위 머리말은 늘 어두운 쪽).
    logo: "assets/images/brand/ssassu-mark-light.svg", // 머리말 왼쪽 마크 (쥐)
    logoDark: "assets/images/brand/ssassu-mark-dark.svg",
    logoColor: true, // 짝 없이 한 장만 쓸 때 false 면 한 가지 색 로고로 보고 그림 모양대로 글자색을 칠한다
    logoText: false, // 로고 그림 안에 이름 글자가 들어 있으면 true (옆의 이름 글자를 숨긴다)
    avatar: "", // 이름 옆 작은 그림: 꼬리말 이름 옆, 글 끝 서명 (비우면 안 나옴)
    avatarDark: "",
    profile: "assets/images/brand/ssassu-personacon-light.svg", // 퍼스나콘: 소개 페이지 맨 위 (비우면 avatar)
    profileDark: "assets/images/brand/ssassu-personacon-dark.svg",
    avatarPixel: false, // 도트로 찍은 작은 그림이면 true: 정수 배로만 키워 또렷하게
    sea: true, // 첫 화면 뒤 움직이는 바다 (false 면 끔, 페이지 하나만 끄려면 <body data-no-horizon>)
    // 시네마 스타일 첫 화면 배경. heroVideo·heroImage 를 비워 두면 밤바다를 화면에서 바로 그린다 (영상 파일 없이).
    //   R2 주소(https://img.ssassu.com/...)나 저장소 안 경로를 적는다. 무거운 영상은 R2 에 둔다 (GUIDE.md '첫 화면').
    heroVideo: "https://img.ssassu.com/hero/wave-1.mp4", // 소리 없는 짧은 반복 영상 (mp4)
    heroVideoPortrait: "https://img.ssassu.com/hero/wave-1-portrait.mp4", // 휴대폰처럼 세로로 긴 화면용: 같은 영상의 가운데를 3:4 로 자른 것 (비우면 heroVideo)
    heroImage: "https://img.ssassu.com/hero/wave-1.webp", // 영상의 첫 장면 (영상이 오기 전, '동작 줄이기'·데이터 절약 모드일 때). 영상 없이 사진 한 장만 써도 된다
    //   GIF 배너는 tools/hero_gif.py 로 영상으로 바꿔 넣는다 (위 세 줄과 아래 두 줄을 알아서 채움)
    heroPixel: false, // 도트 그림이면 true: 키워도 번지지 않고 또렷하게
    heroDim: true, // true: 제목이 잘 읽히게 배경을 어둡게 누른다. false: 원래 색 그대로 (위·아래 그늘만)
    smoothScroll: true, // 마우스 휠 스크롤을 미끄러지듯 부드럽게 (Lenis, false 면 끔)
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
  // gallery.js 의 GALLERY_CONFIG 에서 CDN 을 켜면 사진(gallery/, works/)이 CDN 에서 나간다.
  // 도구가 R2 에 올리는 것도 이 두 폴더뿐이라, 로고(brand/)와 첫 화면 그림(hero-poster)은 저장소에서 나간다.
  const CDN_DIRS = ["assets/images/gallery/", "assets/images/works/"];
  function image(path) {
    if (!path) return "";
    if (/^(https?:)?\/\//.test(path) || path.startsWith("data:")) return path;
    const clean = path.replace(/^\/+/, "");
    const cfg = galleryConfig();
    if (cfg.USE_CDN && cfg.CDN_BASE_URL && CDN_DIRS.some((dir) => clean.startsWith(dir))) {
      return cfg.CDN_BASE_URL.replace(/\/?$/, "/") + clean.slice("assets/images/".length);
    }
    return url(clean);
  }

  // 촬영 정보(prepare_photo.py 가 만든 "바디 · 렌즈 · 135mm · f/5.6 · 1/640s · ISO 100")를
  // 장비 한 줄, 설정 한 줄로 나눈다. 크게 보기에서만 오른쪽 정렬로 쓴다 (목록 썸네일에는 내지 않는다).
  const EXIF_SETTING = /^(\d+(\.\d+)?mm|f\/[\d.]+|\d+(\/\d+)?(\.\d+)?s|ISO \d+)$/;
  function exifHtml(camera) {
    const parts = String(camera || "").split("·").map((s) => s.trim()).filter(Boolean);
    const gear = parts.filter((s) => !EXIF_SETTING.test(s));
    const settings = parts.filter((s) => EXIF_SETTING.test(s));
    return [gear, settings]
      .filter((line) => line.length)
      .map((line) => `<span>${line.map(esc).join(" · ")}</span>`)
      .join("");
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
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

  function rooms() {
    return typeof ROOMS !== "undefined" ? ROOMS : {};
  }

  // ── 전시 목록: 세 목록을 같은 모양으로 맞춘다 ─────────────
  //   posts.js   POSTS         글 (tech | photo | diary)  → posts/<slug>.html
  //   works.js   WORKS         작업 (works)               → works/<slug>.html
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
        full: g.full ? base + g.full : "", // 고화질 (prepare_photo.py 가 만든 -full.webp)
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
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem(root.getAttribute("data-theme-key") || "theme", theme); } catch (e) {}
    document.querySelectorAll(".theme-toggle").forEach(syncToggle);
    syncThemeColor();
  }

  // 휴대폰 브라우저 주소창 색을 지금 바탕색에 맞춘다 (<meta name="theme-color">)
  function syncThemeColor() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && document.body) meta.setAttribute("content", getComputedStyle(document.body).backgroundColor);
  }

  function syncToggle(btn) {
    const dark = currentTheme() === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "밝은 화면으로 전환" : "어두운 화면으로 전환");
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

    const toggle = '<button class="theme-toggle" type="button"><span class="theme-toggle-dot" aria-hidden="true"></span><span class="theme-toggle-label">Dark</span></button>';

    // 전체 메뉴 (시네마 스타일): 번호 · 한글 이름 · 영어 이름(Light & Logs 의 말) · 글 수
    const all = collection();
    const counted = typeof POSTS !== "undefined";
    const count = (key) => (counted ? `<span class="menu-count">${String(all.filter((p) => key === "all" || p.type === key).length).padStart(2, "0")}</span>` : "");
    let no = 0;
    const item = (href, en, ko, on, key) =>
      `<li><a href="${esc(href)}"${on ? ' aria-current="page"' : ""}><span class="menu-no">${String(++no).padStart(2, "0")}</span><span class="menu-ko">${esc(ko)}</span><span class="menu-en" lang="en">${esc(en)}</span>${key ? count(key) : ""}</a></li>`;
    const menuItems = [
      item(url("index.html"), "All", "전체", active === "all" && isHomePage(), "all"),
      ...Object.entries(rooms()).map(([key, r]) => item(url("index.html?room=" + key), r.en || r.label, r.label, active === key, key)),
      item(url("about.html"), "About", "소개", active === "about"),
    ].join("");

    header.outerHTML = `
      <header class="site-header">
        <div class="site-header-inner">
          <a class="site-title${SITE.logo ? " has-logo" : ""}" href="${esc(url("index.html"))}">${markHTML()}<span class="site-name">${esc(SITE.title)}</span></a>
          <nav class="site-nav" aria-label="주 메뉴">
            ${roomLinks}
            <a href="${esc(url("about.html"))}"${active === "about" ? ' aria-current="page"' : ""}>소개</a>
            ${toggle}
          </nav>
          <div class="site-actions">
            <a class="site-cta" href="${esc(url("about.html"))}"><span class="site-cta-dot" aria-hidden="true"></span>소개</a>
            <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu"><span class="menu-toggle-label" lang="en">Menu</span><span class="menu-toggle-icon" aria-hidden="true"></span></button>
          </div>
        </div>
      </header>
      <div class="menu-panel" id="site-menu" hidden>
        <nav class="menu-nav" aria-label="전체 메뉴"><ol class="menu-list">${menuItems}</ol></nav>
        <div class="menu-foot">
          ${toggle}
          <a href="${esc(url("feed.xml"))}">RSS</a>
          ${SITE.github ? `<a href="${esc(SITE.github)}" rel="noopener">GitHub</a>` : ""}
        </div>
      </div>`;

    document.querySelectorAll(".theme-toggle").forEach((btn) => {
      syncToggle(btn);
      btn.addEventListener("click", () => setTheme(currentTheme() === "dark" ? "light" : "dark"));
    });

    const menuBtn = document.querySelector(".menu-toggle");
    const panel = document.getElementById("site-menu");
    menuBtn.addEventListener("click", () => setMenu(!menuOpen));
    panel.addEventListener("click", (e) => {
      if (e.target.closest(".menu-nav a")) setMenu(false); // 첫 화면 안에서 분류만 바뀌어도 메뉴는 닫는다
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuOpen) setMenu(false);
    });
  }

  function isHomePage() {
    return /\/(index\.html)?$/.test(location.pathname);
  }

  // ── 전체 메뉴 열고 닫기 ────────────────────────────────
  //   열려 있는 동안 뒤의 본문은 누를 수도, 초점이 갈 수도 없다(inert). Esc 로 닫는다.
  let menuOpen = false;
  function setMenu(open) {
    const panel = document.getElementById("site-menu");
    const btn = document.querySelector(".menu-toggle");
    if (!panel || !btn || open === menuOpen) return;
    menuOpen = open;
    const root = document.documentElement;
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".menu-toggle-label").textContent = open ? "Close" : "Menu";
    root.classList.toggle("is-menu-open", open);
    root.classList.toggle("is-locked", open);
    document.querySelectorAll("main, .site-footer, .skip-link").forEach((el) => (el.inert = open));
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) {
      requestAnimationFrame(() => panel.classList.add("is-open"));
      const first = panel.querySelector('.menu-nav a[aria-current="page"]') || panel.querySelector(".menu-nav a");
      first.focus();
    } else {
      panel.classList.remove("is-open");
      btn.focus({ preventScroll: true });
    }
  }

  // ── 머리말 뒤 바다 ─────────────────────────────────────
  //   index.html 의 <div class="horizon horizon--home" data-horizon> 에는 큰 바다를,
  //   다른 페이지에는 <main> 맨 위에 낮은 바다를 그린다. <body data-no-horizon> 이면 그리지 않는다.
  //   움직임은 전부 CSS(style.css 의 '머리말 뒤 바다'), 여기서는 요소만 넣는다.
  const SEA_LAYERS = ["far", "mid", "near", "front"];
  const SEA_PAUSED = "sea-paused";

  function renderHorizon() {
    const header = document.querySelector(".site-header");
    const main = document.querySelector("main");
    let band = document.querySelector("[data-horizon]");
    const cinema = document.documentElement.getAttribute("data-style") === "cinema";
    // index.html 의 띠는 시네마 배치(horizon--cine)를 처음부터 달고 온다: 스크립트를 기다리지 않고 제자리에 그려지게
    if (band && !cinema) band.classList.remove("horizon--cine");
    if (!header || !main || !SITE.sea || document.body.hasAttribute("data-no-horizon")) {
      if (band) band.classList.add("is-plain"); // 첫 화면 제목은 바다 없이 원래 자리에
      if (band) band.classList.remove("horizon--cine");
      return;
    }
    if (cinema) {
      // 시네마: 첫 화면만 화면 가득 밤바다, 다른 페이지는 바다 없이
      if (band) renderCine(band, header);
      return;
    }

    if (!band) {
      band = document.createElement("div");
      band.className = "horizon";
      main.prepend(band);
    }
    const home = band.classList.contains("horizon--home");

    const sea = document.createElement("div");
    sea.className = "sea";
    sea.setAttribute("aria-hidden", "true");
    sea.innerHTML =
      '<div class="sea-stars"></div><div class="sea-cloud"></div><div class="sea-cloud sea-cloud--2"></div><div class="sea-orb"></div>' +
      SEA_LAYERS.map((n) => `<div class="sea-wave sea-wave--${n}"></div>`).join("") +
      '<div class="sea-glints"></div><div class="sea-wave sea-wave--foam"></div><div class="sea-wave sea-wave--shore"></div>';

    // 물에 비친 빛: 수평선 근처는 짧고 촘촘하게, 앞쪽은 길고 드문드문 (매번 같은 배치)
    const glints = sea.querySelector(".sea-glints");
    let seed = 20271204;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const count = home ? 22 : 12;
    for (let i = 0; i < count; i++) {
      const depth = (i + rand()) / count;
      const g = document.createElement("i");
      g.style.setProperty("--gy", (Math.pow(depth, 1.15) * 100).toFixed(1) + "%");
      g.style.setProperty("--gx", (50 + (rand() - 0.5) * (35 + 60 * depth)).toFixed(1) + "%");
      g.style.setProperty("--gw", (6 + (home ? 34 : 20) * depth * (0.5 + rand())).toFixed(0) + "px");
      g.style.setProperty("--gt", (2.6 + rand() * 2.4).toFixed(2) + "s");
      g.style.setProperty("--gd", (-rand() * 5).toFixed(2) + "s");
      g.style.setProperty("--go", (0.55 + 0.4 * (1 - depth) * rand() + 0.2).toFixed(2));
      glints.appendChild(g);
    }
    band.prepend(sea);

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "sea-toggle";
    const setPaused = (paused) => {
      sea.classList.toggle("is-paused", paused);
      const label = paused ? "파도 다시 움직이기" : "파도 멈추기";
      toggle.setAttribute("aria-label", label);
      toggle.title = label;
    };
    let stored = null;
    try { stored = localStorage.getItem(SEA_PAUSED); } catch (e) {}
    setPaused(stored === "1");
    toggle.addEventListener("click", () => {
      const paused = !sea.classList.contains("is-paused");
      setPaused(paused);
      try { localStorage.setItem(SEA_PAUSED, paused ? "1" : "0"); } catch (e) {}
    });
    sea.after(toggle);

    // 메뉴 높이만큼 바다를 끌어올리고(모바일은 메뉴가 두 줄), 하늘 위에 있는 동안 메뉴 바탕을 지운다
    const root = document.documentElement;
    const far = sea.querySelector(".sea-wave--far");
    const sync = () => {
      root.style.setProperty("--header-h", header.offsetHeight + "px");
      header.classList.toggle("is-over-sea", far.getBoundingClientRect().top > header.offsetHeight - 2);
    };
    let queued = false;
    const later = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; sync(); });
    };
    sync();
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    if ("ResizeObserver" in window) new ResizeObserver(later).observe(header);

    // 화면 밖에서는 파도를 멈춰 배터리를 아낀다
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => sea.classList.toggle("is-idle", !entry.isIntersecting)).observe(band);
    }
  }

  // ── 시네마 첫 화면 ─────────────────────────────────────
  //   화면 가득 어두운 장면 + 필름 입자 + 가운데 큰 제목 (레퍼런스: 영화사 홈페이지)
  //   배경은 SITE.heroVideo → SITE.heroImage → 밤바다(assets/js/hero-sea.js, WebGL) 순서로 고른다.
  function renderCine(band, header) {
    band.classList.add("horizon--cine");
    const stage = document.createElement("div");
    stage.className = "cine";
    stage.setAttribute("aria-hidden", "true");
    stage.innerHTML = '<div class="cine-shade"></div><div class="cine-grain"></div><div class="cine-fade"></div>';
    band.prepend(stage);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ctl = null, paused = false, visible = true;
    // 분류 화면(?room=)은 첫 화면 영상을 걷고 얇은 머리줄만 둔다 (style.css). 그동안 영상은 받지도 틀지도 않는다
    const inRoom = () => document.documentElement.hasAttribute("data-room");
    const update = () => {
      const idle = paused || !visible || document.hidden || inRoom();
      stage.classList.toggle("is-idle", idle); // 필름 입자도 함께 멈춘다
      if (!ctl) return;
      if (idle || still) ctl.pause(); // '동작 줄이기'면 움직이지 않는다
      else ctl.play();
    };

    const look = `${SITE.heroPixel ? " cine-media--pixel" : ""}${SITE.heroDim === false ? " cine-media--raw" : ""}`;
    // 데이터 절약 모드(Save-Data)면 무거운 영상을 받지 않는다
    const lite = !!(navigator.connection && navigator.connection.saveData);
    // '동작 줄이기'나 데이터 절약이면 영상 대신 첫 장면(heroImage)을 멈춘 그림으로
    if (SITE.heroVideo && !((still || lite) && SITE.heroImage)) {
      const v = document.createElement("video");
      v.className = "cine-media" + look;
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.preload = "auto";
      if (SITE.heroImage) {
        v.poster = image(SITE.heroImage);
        // 첫 장면 그림이 오면 바로 보여 준다 (영상은 투명하게 기다리므로 그림이 먼저 떠야 화면이 비지 않는다)
        const first = new Image();
        first.fetchPriority = "high";
        first.onload = () => v.classList.add("is-ready");
        first.src = v.poster;
      }
      // 세로로 긴 화면은 가운데만 잘라 둔 영상으로: 보이는 부분은 같고 받는 양은 절반쯤
      const tall = SITE.heroVideoPortrait && matchMedia("(max-aspect-ratio: 3/4)").matches;
      const src = image(tall ? SITE.heroVideoPortrait : SITE.heroVideo); // R2 주소는 그대로, 저장소 경로는 사이트 주소로
      // 무거운 영상은 글꼴·사진을 다 받은 뒤에 받기 시작한다 (그동안은 첫 장면 그림)
      let begun = false;
      const begin = () => {
        if (begun || inRoom()) return; // 분류 화면에서 전체로 돌아오면 그때 받는다 (아래 MutationObserver)
        begun = true;
        v.src = src;
        if (ctl) update();
      };
      new MutationObserver(() => { if (document.readyState === "complete") begin(); update(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["data-room"] });
      if (document.readyState === "complete") begin();
      else addEventListener("load", begin, { once: true });
      v.addEventListener("loadeddata", () => v.classList.add("is-ready"));
      stage.prepend(v);
      ctl = { play: () => v.play().catch(() => {}), pause: () => v.pause() };
    } else if (SITE.heroImage) {
      const img = new Image();
      img.className = "cine-media cine-media--still" + look;
      img.alt = "";
      img.decoding = "async";
      img.onload = () => img.classList.add("is-ready");
      img.src = image(SITE.heroImage);
      stage.prepend(img);
      ctl = { play: () => stage.classList.remove("is-paused"), pause: () => stage.classList.add("is-paused") };
    } else {
      const script = document.createElement("script");
      script.src = url("assets/js/hero-sea.js");
      script.onload = () => {
        ctl = window.HeroSea ? window.HeroSea.mount(stage, { still }) : null;
        update();
      };
      document.head.appendChild(script);
    }

    // 멈춤 버튼 (움직이는 배경일 때만)
    if (!still) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "sea-toggle cine-toggle";
      const setPaused = (p) => {
        paused = p;
        toggle.classList.toggle("is-paused", p);
        const label = p ? "배경 다시 움직이기" : "배경 멈추기";
        toggle.setAttribute("aria-label", label);
        toggle.title = label;
        update();
      };
      let stored = null;
      try { stored = localStorage.getItem(SEA_PAUSED); } catch (e) {}
      setPaused(stored === "1");
      toggle.addEventListener("click", () => {
        setPaused(!paused);
        try { localStorage.setItem(SEA_PAUSED, paused ? "1" : "0"); } catch (e) {}
      });
      band.append(toggle);
    }

    // 화면 밖이거나 탭이 숨으면 멈춘다
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(band);
    }
    document.addEventListener("visibilitychange", update);

    // 첫 화면 위에 있는 동안 머리말은 투명하게
    const root = document.documentElement;
    const sync = () => {
      root.style.setProperty("--header-h", header.offsetHeight + "px");
      header.classList.toggle("is-over-hero", !inRoom() && band.getBoundingClientRect().bottom > header.offsetHeight + 1);
    };
    let queued = false;
    const later = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; sync(); });
    };
    sync();
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    if ("ResizeObserver" in window) new ResizeObserver(later).observe(header);
    new MutationObserver(later).observe(root, { attributes: true, attributeFilter: ["data-room"] }); // 분류 화면 ↔ 전체
  }

  // ── 부드러운 스크롤 (Lenis) ───────────────────────────
  //   마우스 휠로 내릴 때 뚝뚝 끊기지 않고 미끄러지듯 움직인다. 2027 트렌드 자료에서 수상작 홈페이지의 66% 가 쓰는 방식.
  //   · 휴대폰·태블릿(손가락 스크롤)은 원래 스크롤 그대로라 아예 불러오지 않는다.
  //   · 기기에서 '동작 줄이기'를 켰으면 쓰지 않는다.
  //   · 코드 블록·표처럼 안에서 스크롤되는 곳과 사진 크게 보기 안에서는 원래 스크롤.
  //   · 목차·본문 건너뛰기 같은 페이지 안 링크는 브라우저 기본 동작(부드럽게 이동 + 초점 이동)을 그대로 쓴다.
  //   라이브러리는 assets/js/vendor/lenis.min.js (외부 서버에서 불러오지 않음).
  let lenis = null;

  function smoothScroll() {
    if (!SITE.smoothScroll || lenis) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const script = document.createElement("script");
    script.src = url("assets/js/vendor/lenis.min.js");
    script.onload = () => {
      if (typeof window.Lenis !== "function") return;
      lenis = new window.Lenis({
        lerp: 0.1,               // 클수록 빨리 멈춘다 (0.05 아주 미끄러움 ~ 0.2 거의 그대로)
        wheelMultiplier: 1,
        smoothWheel: true,
        allowNestedScroll: true, // 안쪽 스크롤 영역은 그 영역이 먼저 스크롤
        anchors: false,
        autoRaf: true,
        stopInertiaOnNavigate: true,
      });
      if (isOpen() || menuOpen) lenis.stop();
    };
    document.head.appendChild(script);
  }

  // ── 로고·퍼스나콘 ─────────────────────────────────────
  //   그림 한 장, 또는 밝은 바탕용·어두운 바탕용 한 쌍(<span class="brand-pair">). 쌍이면 CSS 가 바탕에 맞는 쪽만 보여 준다.
  //   한 가지 색 로고 한 장은 그림 모양대로 글자색을 칠한다(mask). 그 안의 투명한 <img> 가 원래 비율대로 자리를 잡는다.
  //   그림 파일이 없으면 빼고, 짝이 남으면 그 짝을 어느 바탕에서나 보이게, 다 빠지면 로고는 S 마크로 돌아간다.
  function brandImg(light, dark, cls, alt) {
    if (!light) return "";
    const img = (src, side) => `<img class="${cls}${side}" src="${esc(image(src))}" alt="${esc(alt || "")}" decoding="async" />`;
    return dark ? `<span class="brand-pair">${img(light, " is-for-light")}${img(dark, " is-for-dark")}</span>` : img(light, "");
  }

  function watchBrand(img, ok, empty) {
    const bad = () => {
      const pair = img.closest(".brand-pair");
      img.remove();
      if (!pair) return empty();
      const rest = pair.querySelectorAll("img");
      rest.forEach((r) => r.classList.remove("is-for-light", "is-for-dark"));
      if (!rest.length) {
        pair.remove();
        empty();
      }
    };
    if (img.complete) (img.naturalWidth ? ok : bad)();
    else {
      img.addEventListener("load", ok, { once: true });
      img.addEventListener("error", bad, { once: true });
    }
  }

  function markHTML() {
    if (!SITE.logo) return '<span class="site-mark" aria-hidden="true"></span>';
    const mono = !SITE.logoDark && !SITE.logoColor;
    return `<span class="site-logo${mono ? " site-logo--mono" : ""}" aria-hidden="true">${brandImg(SITE.logo, mono ? "" : SITE.logoDark, "site-logo-img")}</span>`;
  }

  function fitLogo() {
    const box = document.querySelector(".site-logo");
    if (!box) return;
    const title = box.closest(".site-title");
    title.classList.toggle("is-wordmark", !!SITE.logoText);
    const imgs = [...box.querySelectorAll("img")];
    if (box.classList.contains("site-logo--mono")) box.style.setProperty("--logo", `url(${JSON.stringify(imgs[0].src)})`);
    imgs.forEach((img) =>
      watchBrand(img, () => box.classList.add("is-ready"), () => {
        if (box.querySelector("img")) return;
        box.outerHTML = '<span class="site-mark" aria-hidden="true"></span>';
        title.classList.remove("has-logo", "is-wordmark");
      })
    );
  }

  // 퍼스나콘. 보여 줄 높이는 CSS 의 --persona-h, 실제 크기는 그림이 오면 sizePersona 가 맞춘다.
  function persona(cls, light, dark, alt) {
    return brandImg(light || SITE.avatar, light ? dark : SITE.avatarDark, `persona${SITE.avatarPixel ? " persona--pixel" : ""} ${cls}`, alt);
  }

  function sizePersona(img) {
    const holder = img.closest("[data-persona], .post-sign");
    const fit = () => {
      const nw = img.naturalWidth, nh = img.naturalHeight;
      if (!nw || !nh) return img.classList.add("is-ready"); // 크기 정보가 없는 SVG 는 CSS 높이 그대로
      const target = parseFloat(getComputedStyle(img).getPropertyValue("--persona-h")) || 20;
      // 도트 그림: 목표 높이보다 작으면 정수 배로만 키워 칸이 고르게. 크면 그냥 줄인다.
      const k = SITE.avatarPixel && nh <= target ? Math.max(1, Math.round(target / nh)) : target / nh;
      img.style.setProperty("height", `${Math.round(nh * k)}px`);
      img.style.setProperty("width", `${Math.round(nw * k)}px`);
      img.classList.toggle("is-shrunk", k < 1);
      img.classList.add("is-ready");
    };
    watchBrand(img, fit, () => holder && holder.remove());
  }

  function renderPersonas() {
    // 소개 페이지의 큰 그림 자리 (<div data-persona hidden>): SITE.profile, 없으면 퍼스나콘
    document.querySelectorAll("[data-persona]").forEach((slot) => {
      const html = SITE.profile
        ? persona("persona--large", SITE.profile, SITE.profileDark, `${SITE.title} 퍼스나콘`)
        : persona("persona--large", "", "", `${SITE.title} 퍼스나콘`);
      if (!html) return slot.remove();
      slot.innerHTML = html;
      slot.hidden = false;
    });
    // 글 끝 서명: 퍼스나콘 + 이름 (다른 글 보기 바로 위)
    const pager = document.querySelector("[data-post] [data-post-pager]");
    if (SITE.avatar && pager) {
      pager.insertAdjacentHTML("beforebegin", `<p class="post-sign">${persona("persona--sign")}<span>${esc(SITE.title)}</span></p>`);
    }
    document.querySelectorAll("img.persona").forEach(sizePersona);
  }

  function renderFooter() {
    const footer = document.querySelector("[data-site-footer]");
    if (!footer) return;
    footer.outerHTML = `
      <footer class="site-footer">
        <div class="site-footer-inner">
          <span class="site-footer-sign">© ${new Date().getFullYear()} ${persona("persona--footer")}${esc(SITE.title)}</span>
          <span class="site-footer-links">
            <a href="${esc(url("feed.xml"))}">RSS</a>
            ${SITE.github ? `<a href="${esc(SITE.github)}" rel="noopener">GitHub</a>` : ""}
          </span>
        </div>
      </footer>`;
  }

  // ── 사진 크게 보기 ─────────────────────────────────────
  //   · <a href="사진" data-lightbox data-caption="설명"> 링크 (첫 화면의 사진 한 장)
  //   · 사진 글/작업 글 본문의 <figure> 안 사진
  //   같은 페이지의 사진끼리 ← → 로 넘겨 볼 수 있다.
  //   data-full 에 고화질 주소가 있으면 화면용 사진을 먼저 보여 주고, 고화질이 오면 바꿔 끼운다.
  //   사진을 누르거나 Z 키를 누르면 실제 크기로 확대되고, 끌어서 둘러본다.
  let box, stage, items = [], current = 0, opener, zoomed = false, drag = null, loadToken = 0;

  function absolute(src) {
    return src ? new URL(src, location.href).href : "";
  }

  function lightboxItems() {
    const links = [...document.querySelectorAll("a[data-lightbox]")].map((a) => ({
      el: a, src: a.href, full: absolute(a.dataset.full), alt: a.dataset.alt || "", caption: a.dataset.caption || "",
      exif: a.dataset.exif || "",
    }));
    const figures = [...document.querySelectorAll("[data-post] figure img")].map((img) => {
      const fc = img.closest("figure").querySelector("figcaption");
      return {
        el: img, src: img.currentSrc || img.src, full: absolute(img.dataset.full), alt: img.alt,
        caption: fc ? fc.textContent.replace(/\s+/g, " ").trim() : "",
      };
    });
    return [...links, ...figures];
  }

  function buildLightbox() {
    box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "사진 크게 보기");
    box.setAttribute("data-lenis-prevent", ""); // 확대한 사진은 원래 스크롤로 둘러본다
    box.hidden = true;
    box.innerHTML = `
      <figure class="lightbox-figure"><div class="lightbox-stage"><img alt="" /></div><p class="lightbox-exif" hidden></p><figcaption></figcaption></figure>
      <button class="lightbox-btn lightbox-zoom" type="button" hidden>확대</button>
      <button class="lightbox-btn lightbox-close" type="button" aria-label="닫기">닫기</button>
      <button class="lightbox-btn lightbox-prev" type="button" aria-label="이전 사진">‹</button>
      <button class="lightbox-btn lightbox-next" type="button" aria-label="다음 사진">›</button>`;
    document.body.appendChild(box);
    stage = box.querySelector(".lightbox-stage");
    const img = stage.querySelector("img");
    box.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    box.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
    box.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));
    box.querySelector(".lightbox-zoom").addEventListener("click", () => setZoom(!zoomed));
    box.addEventListener("click", (e) => {
      if (e.target === box || e.target.classList.contains("lightbox-figure")) closeLightbox();
    });
    img.addEventListener("load", () => {
      syncZoomButton();
      fitExif();
    });
    window.addEventListener("resize", () => isOpen() && fitExif());

    // 누르면 확대, 확대한 상태에서는 끌어서 둘러보고 한 번 누르면 원래대로
    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false };
      if (zoomed) stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      if (zoomed) {
        stage.scrollLeft = drag.left - dx;
        stage.scrollTop = drag.top - dy;
      }
    });
    stage.addEventListener("pointerup", (e) => {
      const d = drag;
      drag = null;
      if (!d || d.moved) return;
      if (zoomed) setZoom(false);
      else if (e.target === img) setZoom(true, e);
    });
    stage.addEventListener("pointercancel", () => (drag = null));
  }

  // 촬영 정보를 사진 폭에 맞춰서, 오른쪽 끝이 사진 오른쪽 끝과 같게 한다
  function fitExif() {
    const exif = box.querySelector(".lightbox-exif");
    if (exif.hidden) return;
    const w = stage.querySelector("img").getBoundingClientRect().width;
    exif.style.width = w > 0 ? `${Math.round(w)}px` : "";
  }

  function canZoom() {
    const img = stage.querySelector("img");
    if (!img.naturalWidth) return false;
    if (zoomed) return true;
    return img.naturalWidth > img.clientWidth * 1.15 || img.naturalHeight > img.clientHeight * 1.15;
  }

  function syncZoomButton() {
    const btn = box.querySelector(".lightbox-zoom");
    btn.hidden = !canZoom();
    btn.textContent = zoomed ? "맞춤" : "확대";
    btn.setAttribute("aria-pressed", String(zoomed));
    stage.classList.toggle("can-zoom", !btn.hidden);
  }

  // 확대할 때 누른 곳이 화면 가운데에 오도록
  function setZoom(on, at) {
    if (on === zoomed || (on && !canZoom())) return;
    const img = stage.querySelector("img");
    const r = img.getBoundingClientRect();
    const fx = at ? (at.clientX - r.left) / r.width : 0.5;
    const fy = at ? (at.clientY - r.top) / r.height : 0.5;
    zoomed = on;
    box.classList.toggle("is-zoomed", on);
    if (on) focusPoint(fx, fy);
    syncZoomButton();
  }

  function focusPoint(fx, fy) {
    const img = stage.querySelector("img");
    stage.scrollLeft = img.offsetLeft + img.offsetWidth * fx - stage.clientWidth / 2;
    stage.scrollTop = img.offsetTop + img.offsetHeight * fy - stage.clientHeight / 2;
  }

  function show(i) {
    current = (i + items.length) % items.length;
    const it = items[current];
    const img = stage.querySelector("img");
    if (zoomed) setZoom(false);
    img.src = it.src;
    img.alt = it.alt || it.caption;
    box.querySelector("figcaption").textContent = it.caption;
    const exif = box.querySelector(".lightbox-exif");
    exif.innerHTML = exifHtml(it.exif);
    exif.hidden = !it.exif;
    box.classList.toggle("has-exif", Boolean(it.exif));
    fitExif();
    const many = items.length > 1;
    box.querySelector(".lightbox-prev").hidden = !many;
    box.querySelector(".lightbox-next").hidden = !many;
    syncZoomButton();

    // 고화질은 뒤에서 받아 두었다가 바꿔 끼운다 (그사이 다른 사진으로 넘어가면 버린다)
    const token = ++loadToken;
    box.classList.remove("is-loading");
    if (!it.full || it.full === it.src) return;
    box.classList.add("is-loading");
    const hi = new Image();
    hi.decoding = "async";
    hi.onload = () => {
      if (token !== loadToken) return;
      box.classList.remove("is-loading");
      // 확대 중이면 보던 위치를 지킨다
      const keep = zoomed && {
        fx: (stage.scrollLeft + stage.clientWidth / 2 - img.offsetLeft) / img.offsetWidth,
        fy: (stage.scrollTop + stage.clientHeight / 2 - img.offsetTop) / img.offsetHeight,
      };
      img.src = it.full;
      if (keep) img.decode().catch(() => {}).then(() => focusPoint(keep.fx, keep.fy));
    };
    hi.onerror = () => token === loadToken && box.classList.remove("is-loading");
    hi.src = it.full;
  }

  function openLightbox(el) {
    if (!box) buildLightbox();
    items = lightboxItems();
    const i = items.findIndex((it) => it.el === el);
    if (i < 0) return;
    opener = el;
    box.hidden = false;
    show(i);
    document.documentElement.classList.add("is-locked");
    if (lenis) lenis.stop();
    box.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    if (!box || box.hidden) return;
    if (zoomed) setZoom(false);
    loadToken++;
    box.classList.remove("is-loading");
    box.hidden = true;
    document.documentElement.classList.remove("is-locked");
    if (lenis) lenis.start();
    if (opener) opener.focus({ preventScroll: true });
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
      if (e.key === "Escape") zoomed ? setZoom(false) : closeLightbox();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "z" || e.key === "Z") setZoom(!zoomed);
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
    exifHtml,
    parseDate,
    formatDate,
    WEEKDAYS,
    rooms,
    collection,
  };

  document.addEventListener("DOMContentLoaded", () => {
    syncThemeColor();
    renderHeader();
    fitLogo();
    renderHorizon();
    renderFooter();
    renderPersonas();
    prepareFigures();
    smoothScroll();
  });
})();
