// Shared site behavior: theme toggle + header/footer injection.
// The initial theme is set inline in <head> to avoid a flash of wrong theme.

(function () {
  const SITE_TITLE = "My Blog";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    const btn = document.querySelector(".theme-toggle");
    if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  // Figure out path prefix so links work from both / and /posts/.
  const inSubdir = location.pathname.includes("/posts/");
  const root = inSubdir ? "../" : "";

  function injectChrome() {
    const header = document.querySelector("[data-site-header]");
    if (header) {
      header.outerHTML = `
        <header class="site-header">
          <div class="container">
            <a class="site-title" href="${root}index.html">${SITE_TITLE}</a>
            <nav class="site-nav">
              <a href="${root}index.html">글</a>
              <a href="${root}gallery.html">갤러리</a>
              <a href="${root}about.html">소개</a>
              <button class="theme-toggle" aria-label="테마 전환" type="button">🌙</button>
            </nav>
          </div>
        </header>`;
    }

    const footer = document.querySelector("[data-site-footer]");
    if (footer) {
      footer.outerHTML = `
        <footer class="site-footer">
          <div class="container">
            © ${new Date().getFullYear()} ${SITE_TITLE}. Built with GitHub Pages.
          </div>
        </footer>`;
    }

    const btn = document.querySelector(".theme-toggle");
    if (btn) {
      btn.textContent = currentTheme() === "dark" ? "☀️" : "🌙";
      btn.addEventListener("click", function () {
        applyTheme(currentTheme() === "dark" ? "light" : "dark");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", injectChrome);
})();
