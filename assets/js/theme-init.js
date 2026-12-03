// <head> 에서 화면을 그리기 전에 실행: 전시실 스타일과 밝기를 먼저 정해 깜빡임을 막는다.
(function () {
  // ── 사이트 스타일 ─────────────────────────────────────
  //   "salon"    Warm Salon  — 따뜻한 벽, 원목 액자, 세리프 (기본)
  //   "cube"     White Cube  — 현대미술관의 흰 벽, 얇은 검은 액자
  //   "luminous" Luminous    — 큰 글자, 높은 대비, Luminous Blue
  var STYLE = "salon";
  var STYLES = ["salon", "cube", "luminous"];

  // 미리보기: 주소에 ?style=cube 를 붙이면 이 브라우저에서만 바뀐다 (?style=reset 으로 원래대로)
  try {
    var asked = new URLSearchParams(location.search).get("style");
    if (asked === "reset") localStorage.removeItem("style-preview");
    else if (STYLES.indexOf(asked) !== -1) localStorage.setItem("style-preview", asked);
    var preview = localStorage.getItem("style-preview");
    if (STYLES.indexOf(preview) !== -1) STYLE = preview;
  } catch (e) {}

  var root = document.documentElement;
  root.setAttribute("data-style", STYLE);
  root.setAttribute(
    "data-theme",
    localStorage.getItem("theme") ||
      (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );
})();
