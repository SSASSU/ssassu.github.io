// ─────────────────────────────────────────────────────────────
//  메인 전시실: 글을 "작품"처럼 벽에 걸고, 작품 라벨을 붙인다.
//  주소로 상태를 표현한다 (공유·뒤로가기 가능):
//    ?room=works|photo|tech|diary   분류
//    ?tag=태그                 해시태그
//    ?q=검색어                 제목·소개·태그 검색 ("#태그"도 가능)
// ─────────────────────────────────────────────────────────────
(function () {
  const { esc, url, image, formatDate, parseDate, rooms, collection } = window.Site;

  const el = {
    wall: document.getElementById("wall"),
    rooms: document.getElementById("rooms"),
    tags: document.getElementById("tags"),
    search: document.getElementById("search"),
    summary: document.getElementById("result-summary"),
    title: document.getElementById("exhibit-title"),
    intro: document.getElementById("exhibit-intro"),
    eyebrow: document.getElementById("exhibit-eyebrow"),
  };

  const ROOM_KEYS = Object.keys(rooms());

  // ── 상태 (주소창과 동기화) ─────────────────────────────
  function readState() {
    const p = new URLSearchParams(location.search);
    const room = p.get("room");
    return {
      room: ROOM_KEYS.includes(room) ? room : "all",
      tag: (p.get("tag") || "").trim(),
      q: (p.get("q") || "").trim(),
    };
  }

  function stateUrl(s) {
    const p = new URLSearchParams();
    if (s.room && s.room !== "all") p.set("room", s.room);
    if (s.tag) p.set("tag", s.tag);
    if (s.q) p.set("q", s.q);
    const qs = p.toString();
    return url("index.html") + (qs ? "?" + qs : "");
  }

  let state = readState();

  function go(next, { replace = false } = {}) {
    state = { ...state, ...next };
    const href = stateUrl(state);
    if (href !== location.href) history[replace ? "replaceState" : "pushState"](null, "", href);
    render();
  }

  // ── 데이터 ─────────────────────────────────────────────
  // 글 + 작업 + 사진 한 장을 날짜순으로 (site.js 의 collection)
  const ALL = collection();

  function inRoom(p, room) {
    return room === "all" || p.type === room;
  }

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFC");
  }

  // 검색어를 띄어쓰기로 나눠 모두 포함하는 글만 남긴다. "#태그"는 태그에서만 찾는다.
  function matchesQuery(p, q) {
    if (!q) return true;
    const tags = (p.tags || []).map(norm);
    const text = norm([p.title, p.excerpt, p.location, (rooms()[p.type] || {}).label, ...(p.tags || [])].join(" "));
    return norm(q).split(/\s+/).filter(Boolean).every((term) =>
      term.startsWith("#") ? tags.some((t) => t.startsWith(term.slice(1))) : text.includes(term)
    );
  }

  function filtered() {
    return ALL.filter((p) =>
      inRoom(p, state.room) &&
      (!state.tag || (p.tags || []).includes(state.tag)) &&
      matchesQuery(p, state.q)
    );
  }

  // ── 작품 ───────────────────────────────────────────────
  // 표지 이미지가 없는 글은 글 종류에 맞는 "캔버스"를 그린다.
  function artwork(p) {
    if (p.cover) {
      return `<img class="art art--image" src="${esc(image(p.cover))}" alt="${esc(p.coverAlt || p.title)}" loading="lazy" decoding="async" />`;
    }
    if (p.type === "diary") {
      const d = parseDate(p.date);
      return `
        <div class="art art--diary" aria-hidden="true">
          <span class="art-diary-day">${d.getDate()}</span>
          <span class="art-diary-month">${esc(d.toLocaleString("en", { month: "long" }))} ${d.getFullYear()}</span>
          <span class="art-diary-text">${esc(p.excerpt)}</span>
        </div>`;
    }
    if (p.type === "photo") {
      return `<div class="art art--empty" aria-hidden="true"><span>${esc(p.title)}</span></div>`;
    }
    const tags = (p.tags || []).map((t) => `"${esc(t)}"`).join(", ");
    return `
      <div class="art art--tech" aria-hidden="true">
        <span class="art-code-line"><i>const</i> note = {</span>
        <span class="art-code-line art-code-indent">title: <b>"${esc(p.title)}"</b>,</span>
        <span class="art-code-line art-code-indent">tags: [${tags}],</span>
        <span class="art-code-line">};</span>
        <span class="art-code-cursor"></span>
      </div>`;
  }

  function card(p, index, list) {
    const room = rooms()[p.type] || { label: p.type };
    // 작품 번호는 전체 소장품 기준으로 고정 (가장 오래된 글이 No. 01)
    const number = String(ALL.length - ALL.indexOf(p)).padStart(2, "0");
    const featured = index === 0 && list.length > 2 ? " work--featured" : "";
    const tags = (p.tags || []).map((t) => "#" + esc(t)).join(" ");
    // 페이지가 있으면 페이지로, 사진 한 장이면 크게 보기로
    const open = p.href
      ? `href="${esc(p.href)}"`
      : `href="${esc(image(p.cover))}" data-lightbox${p.full ? ` data-full="${esc(image(p.full))}"` : ""} data-alt="${esc(p.title)}" data-caption="${esc([p.title, p.location, p.excerpt].filter(Boolean).join(" — "))}"${p.camera ? ` data-exif="${esc(p.camera)}"` : ""}`;
    const meta = p.kind === "work" && p.category ? `${esc(room.label)} · ${esc(p.category)}` : esc(room.label);
    // 촬영 정보(data-exif)는 목록에는 내지 않고 크게 볼 때만 보인다
    return `
      <li class="work work--${esc(p.type)}${featured}">
        <a class="work-link" ${open}>
          <div class="frame"><div class="mat">${artwork(p)}</div></div>
          <div class="label">
            <span class="label-no">No. ${number}</span>
            <h2 class="label-title">${esc(p.title)}</h2>
            <p class="label-meta">${meta} <span aria-hidden="true">—</span> <time datetime="${esc(p.date)}">${esc(formatDate(p.date))}</time></p>
            <p class="label-desc">${esc(p.excerpt)}</p>
            ${tags ? `<p class="label-tags">${tags}</p>` : ""}
          </div>
        </a>
      </li>`;
  }

  // ── 화면 조각 ──────────────────────────────────────────
  function renderRooms() {
    const count = (key) => ALL.filter((p) => inRoom(p, key)).length;
    const items = [["all", { label: "전체" }], ...Object.entries(rooms())]
      .map(([key, r]) => {
        const href = stateUrl({ room: key, tag: "", q: "" });
        const current = key === state.room ? ' aria-current="page"' : "";
        return `<li><a href="${esc(href)}" data-room="${esc(key)}"${current}>${esc(r.label)}<sup>${count(key)}</sup></a></li>`;
      })
      .join("");
    el.rooms.innerHTML = `<ul>${items}</ul>`;
  }

  // 지금 고른 분류에 있는 해시태그를 많이 쓴 순으로
  function renderTags() {
    const counts = new Map();
    ALL.filter((p) => inRoom(p, state.room)).forEach((p) =>
      (p.tags || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1))
    );
    const tags = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"));
    if (!tags.length) {
      el.tags.innerHTML = "";
      return;
    }
    el.tags.innerHTML = tags
      .map(([t, n]) => {
        const active = t === state.tag;
        const href = stateUrl({ ...state, tag: active ? "" : t });
        return `<li><a href="${esc(href)}" data-tag="${esc(t)}"${active ? ' aria-current="true"' : ""}>#${esc(t)}<span>${n}</span></a></li>`;
      })
      .join("");
  }

  function renderHeading() {
    const cfg = window.Site.config;
    const band = document.querySelector("[data-horizon]");
    if (band) band.classList.toggle("is-room", state.room !== "all");
    document.documentElement.toggleAttribute("data-room", state.room !== "all"); // theme-init.js 가 먼저 단 값을 바로잡는다
    if (state.room === "all") {
      el.eyebrow.textContent = cfg.eyebrow;
      el.title.textContent = cfg.headline;
      el.intro.textContent = cfg.tagline;
    } else {
      const r = rooms()[state.room];
      el.eyebrow.textContent = r.en;
      el.title.textContent = r.label;
      el.intro.textContent = r.intro || "";
    }
  }

  function renderSummary(list) {
    const parts = [];
    if (state.tag) parts.push(`<b>#${esc(state.tag)}</b>`);
    if (state.q) parts.push(`<b>“${esc(state.q)}”</b>`);
    if (!parts.length) {
      el.summary.innerHTML = "";
      el.summary.hidden = true;
      return;
    }
    el.summary.hidden = false;
    el.summary.innerHTML = `${parts.join(" · ")} — 작품 ${list.length}점 <button type="button" class="summary-clear" data-clear>필터 지우기</button>`;
  }

  function render() {
    const list = filtered();
    renderRooms();
    renderTags();
    renderHeading();
    renderSummary(list);
    if (document.activeElement !== el.search) el.search.value = state.q;

    const where = [state.room !== "all" && rooms()[state.room].label, state.tag && "#" + state.tag]
      .filter(Boolean).join(" ");
    document.title = (where ? where + " · " : "") + window.Site.config.title;

    el.wall.innerHTML = list.length
      ? list.map((p, i) => card(p, i, list)).join("")
      : `<li class="wall-empty">${state.q || state.tag ? "찾는 작품이 없습니다. 다른 검색어나 태그를 골라 보세요." : "아직 걸린 작품이 없습니다."}</li>`;
    fitFeatured();

    syncNav();
  }

  // 첫 작품을 두 칸으로 크게 걸지 정한다. 마지막 줄 빈칸이 더 적게 남는 쪽으로
  //   (세 칸에 세 점: 크게 걸면 아래 한 점만 덩그러니 → 한 줄에 셋. 일곱 점: 크게 걸면 3·3·2, 아니면 3·3·1)
  function fitFeatured() {
    const items = el.wall.querySelectorAll(":scope > .work");
    if (items.length < 3) return;
    const cols = getComputedStyle(el.wall).gridTemplateColumns.split(" ").filter(Boolean).length;
    const gaps = (n) => (cols - (n % cols)) % cols; // 마지막 줄에 남는 빈칸 수
    items[0].classList.toggle("work--featured", cols < 2 || gaps(items.length + 1) <= gaps(items.length));
  }
  let fitQueued = false;
  addEventListener("resize", () => {
    if (fitQueued) return;
    fitQueued = true;
    requestAnimationFrame(() => { fitQueued = false; fitFeatured(); });
  });

  // ── 헤더 메뉴 표시 ─────────────────────────────────────
  const HOME_PATHS = [new URL(url("")).pathname, new URL(url("index.html")).pathname];
  function isHome(href) {
    return HOME_PATHS.includes(new URL(href, location.href).pathname);
  }

  function syncNav() {
    document.querySelectorAll(".site-nav a, .menu-nav a").forEach((a) => {
      if (!isHome(a.href)) return;
      const r = new URL(a.href).searchParams.get("room") || "all";
      if (r === state.room) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  // ── 이벤트 ─────────────────────────────────────────────
  document.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;

    if (e.target.closest("[data-clear]")) {
      go({ tag: "", q: "" });
      el.search.value = "";
      return;
    }

    const a = e.target.closest("a[data-room], a[data-tag], .site-nav a, .menu-nav a");
    if (!a || !isHome(a.href)) return;
    e.preventDefault();
    if (a.dataset.tag !== undefined) {
      go({ tag: a.dataset.tag === state.tag ? "" : a.dataset.tag });
      return;
    }
    const room = new URL(a.href).searchParams.get("room") || "all";
    go({ room, tag: "", q: "" });
    if (a.dataset.room === undefined) {
      window.scrollTo({ top: 0 }); // 머리말·메뉴에서 고르면 첫 화면부터
    } else {
      // 분류 탭을 누르면 탭과 목록이 보이는 자리에 그대로
      const exhibit = document.querySelector(".exhibit");
      if (exhibit && exhibit.getBoundingClientRect().top < 0) exhibit.scrollIntoView({ block: "start" });
    }
  });

  // 입력하는 대로 걸러낸다 (주소는 replace 로 조용히 갱신)
  let typing;
  el.search.addEventListener("input", () => {
    clearTimeout(typing);
    typing = setTimeout(() => go({ q: el.search.value.trim() }, { replace: true }), 120);
  });

  el.search.closest("form").addEventListener("submit", (e) => {
    e.preventDefault();
    go({ q: el.search.value.trim() }, { replace: true });
  });

  // "/" 키로 검색창 열기
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.target.closest("input, textarea, [contenteditable]")) return;
    e.preventDefault();
    el.search.focus();
  });

  window.addEventListener("popstate", () => {
    state = readState();
    render();
  });

  document.addEventListener("DOMContentLoaded", render);
})();
