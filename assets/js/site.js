// 모든 페이지 공통: 머리말/꼬리말, 테마 전환, 사진 크게 보기.
const ROOT = document.body.dataset.root || "";
// 제목 등에 <, & 가 있어도 글자 그대로 보이게 한다.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmtDate = (iso) => esc(iso).replace(/-/g, ".");
const byDate = (list) => [...list].sort((a, b) => b.date.localeCompare(a.date));

(function () {
  const path = location.pathname;
  const link = (href, label, on) =>
    `<a href="${ROOT}${href}"${on ? ' class="is-active" aria-current="page"' : ""}>${label}</a>`;

  document.querySelector("[data-site-header]").outerHTML = `
    <header class="site-header">
      <div class="container site-header__inner">
        <a class="brand" href="${ROOT}index.html">SSASSU</a>
        <nav class="nav">
          ${link("works.html", "공작", /\/works(\.html|\/)/.test(path))}
          ${link("gallery.html", "사진", /\/gallery/.test(path))}
          ${link("writing.html", "글", /\/(writing|posts\/)/.test(path))}
          ${link("about.html", "소개", /\/about/.test(path))}
          <button class="theme-toggle" type="button" aria-label="테마 전환">
            <svg class="icon-moon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            <svg class="icon-sun" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
          </button>
        </nav>
      </div>
    </header>`;
  document.querySelector("[data-site-footer]").outerHTML = `
    <footer class="site-footer">
      <div class="container site-footer__inner">
        <span>© ${new Date().getFullYear()} SSASSU</span>
        <a href="https://github.com/SSASSU" target="_blank" rel="noopener">GitHub</a>
      </div>
    </footer>`;

  document.querySelector(".theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  // 사진 크게 보기: data-lightbox 가 있는 링크를 누르면 열린다.
  let box, items = [], current = 0, opener;
  function build() {
    box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "사진 크게 보기");
    box.innerHTML =
      '<button class="lightbox__btn lightbox__close" aria-label="닫기">&times;</button>' +
      '<button class="lightbox__btn lightbox__prev" aria-label="이전 사진">&#8249;</button>' +
      '<img alt=""><button class="lightbox__btn lightbox__next" aria-label="다음 사진">&#8250;</button>' +
      '<div class="lightbox__cap"></div>';
    document.body.appendChild(box);
    box.querySelector(".lightbox__close").addEventListener("click", close);
    box.querySelector(".lightbox__prev").addEventListener("click", () => show(current - 1));
    box.querySelector(".lightbox__next").addEventListener("click", () => show(current + 1));
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
  }
  function show(i) {
    current = (i + items.length) % items.length;
    const el = items[current], img = box.querySelector("img");
    img.src = el.href;
    img.alt = el.dataset.caption || "";
    box.querySelector(".lightbox__cap").textContent = el.dataset.caption || "";
  }
  function close() {
    box.classList.remove("is-open");
    document.body.style.overflow = "";
    if (opener) opener.focus();
  }
  document.addEventListener("click", (e) => {
    const el = e.target.closest("a[data-lightbox]");
    if (!el || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (!box) build();
    items = [...document.querySelectorAll("a[data-lightbox]")];
    opener = el;
    show(items.indexOf(el));
    box.classList.add("is-open");
    document.body.style.overflow = "hidden";
    box.querySelector(".lightbox__close").focus();
  });
  document.addEventListener("keydown", (e) => {
    if (!box || !box.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });
})();
