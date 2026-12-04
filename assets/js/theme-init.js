// <head> 에서 화면을 그리기 전에 실행: 전시실 스타일과 밝기를 먼저 정해 깜빡임을 막는다.
(function () {
  // ── 사이트 스타일 ─────────────────────────────────────
  //   "cinema"   Cinema      — 어두운 영화 톤, 화면 가득 밤바다, 큰 세리프 제목 (기본)
  //   "salon"    Warm Salon  — 따뜻한 벽, 원목 액자, 세리프
  //   "cube"     White Cube  — 현대미술관의 흰 벽, 얇은 검은 액자
  //   "luminous" Luminous    — 큰 글자, 높은 대비, Luminous Blue
  var STYLE = "cinema";
  var STYLES = ["cinema", "salon", "cube", "luminous"];

  // 미리보기: 주소에 ?style=salon 을 붙이면 이 브라우저에서만 바뀐다 (?style=reset 으로 원래대로)
  try {
    var asked = new URLSearchParams(location.search).get("style");
    if (asked === "reset") localStorage.removeItem("style-preview");
    else if (STYLES.indexOf(asked) !== -1) localStorage.setItem("style-preview", asked);
    var preview = localStorage.getItem("style-preview");
    if (STYLES.indexOf(preview) !== -1) STYLE = preview;
  } catch (e) {}

  var root = document.documentElement;
  root.setAttribute("data-style", STYLE);

  // 분류 화면(?room=)이면 첫 화면 띠를 처음부터 낮게 그린다 (home.js 가 그린 뒤 줄어들며 밀리지 않게)
  var room = /[?&]room=([^&#]*)/.exec(location.search);
  if (room && room[1] && room[1] !== "all") root.setAttribute("data-room", "");

  // 밝기: 시네마는 처음엔 늘 어둡게, 다른 스타일은 기기 설정을 따른다. 고른 값은 스타일마다 따로 기억한다.
  var key = STYLE === "cinema" ? "theme-cinema" : "theme";
  root.setAttribute("data-theme-key", key);
  var saved = null;
  try { saved = localStorage.getItem(key); } catch (e) {}
  root.setAttribute(
    "data-theme",
    saved ||
      (STYLE === "cinema" ? "dark"
        : window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );
})();
