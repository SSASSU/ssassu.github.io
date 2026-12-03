// ─────────────────────────────────────────────────────────────
//  공통 동작: 헤더/푸터, 테마 전환, 경로·이미지·날짜 도우미
//  사이트 이름과 이미지 CDN 은 여기서 바꿉니다.
// ─────────────────────────────────────────────────────────────
(function () {
  const SITE = {
    title: "My Blog",
    tagline: "기술과 사진, 그리고 일상을 전시합니다.",
    // 사진을 CDN(Cloudflare R2, S3 등)으로 옮기면 주소를 넣으세요. 예: "https://cdn.example.com/"
    // 비워 두면 저장소의 assets/images/ 를 그대로 씁니다.
    imageCdn: "",
  };

  // 이 스크립트(assets/js/site.js)의 위치로 사이트 루트를 계산한다.
  // 덕분에 /, /posts/, /templates/ 어디서 불러도, 커스텀 도메인에서도 링크가 맞는다.
  const ROOT = new URL("../../", document.currentScript.src).href;

  function url(path) {
    return ROOT + String(path || "").replace(/^\/+/, "");
  }

  // 저장소 안 이미지 경로(assets/images/...)를 실제 주소로 바꾼다.
  function image(path) {
    if (!path) return "";
    if (/^(https?:)?\/\//.test(path) || path.startsWith("data:")) return path;
    const clean = path.replace(/^\/+/, "");
    if (SITE.imageCdn && clean.startsWith("assets/images/")) {
      return SITE.imageCdn.replace(/\/?$/, "/") + clean.slice("assets/images/".length);
    }
    return url(clean);
  }

  // 화면에 넣는 모든 텍스트는 이걸 거친다 (XSS 방지).
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);
  }

  function parseDate(iso) {
    const [y, m, d] = String(iso).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function formatDate(iso) {
    const d = parseDate(iso);
    return `${d.getFullYear()}. ${String(d.getMonth() + 1).padStart(2, "0")}. ${String(d.getDate()).padStart(2, "0")}`;
  }

  const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

  function rooms() {
    return typeof ROOMS !== "undefined" ? ROOMS : {};
  }

  function posts() {
    return typeof POSTS !== "undefined" ? POSTS : [];
  }

  // ── 테마 ──────────────────────────────────────────────
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    document.querySelectorAll(".theme-toggle").forEach(syncToggle);
  }

  function syncToggle(btn) {
    const dark = currentTheme() === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "밝은 전시실로 전환" : "어두운 전시실로 전환");
    btn.querySelector(".theme-toggle-label").textContent = dark ? "Light" : "Dark";
  }

  // ── 헤더 / 푸터 ───────────────────────────────────────
  function activeKey() {
    const path = location.pathname;
    if (/\/about\.html$/.test(path)) return "about";
    const room = new URLSearchParams(location.search).get("room");
    if (room) return room;
    const type = document.body.dataset.type;
    if (type) return type;
    return "all";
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
            <a href="${esc(url("index.html"))}"${active === "all" ? ' aria-current="page"' : ""}>전시</a>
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
          <span class="site-footer-note">${esc(SITE.tagline)}</span>
        </div>
      </footer>`;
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
    posts,
    renderHeader,
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
  });
})();
