// 목록 그리기: 페이지에 있는 자리(data-list)를 찾아 채운다.
(function () {
  const empty = (text) => `<p class="empty">${text}</p>`;
  const photoUrl = (p) =>
    esc((GALLERY_CONFIG.USE_CDN && GALLERY_CONFIG.CDN_BASE_URL ? GALLERY_CONFIG.CDN_BASE_URL : GALLERY_CONFIG.LOCAL_BASE_URL) + p.filename);
  const caption = (p) => esc([p.title, p.place, p.story].filter(Boolean).join(" — "));
  const photoLink = (p, cls, inner) =>
    `<a class="${cls}" href="${photoUrl(p)}" data-lightbox data-caption="${caption(p)}"><img src="${photoUrl(p)}" alt="${esc(p.title || "사진")}" loading="lazy">${inner}</a>`;
  const workUrl = (w) => `works/${esc(w.slug)}.html`;
  const workImg = (w) => `<img src="assets/images/works/${esc(w.slug)}/cover.webp" alt="" loading="lazy">`;
  const postCard = (p) => `
    <a class="post-card" href="posts/${esc(p.slug)}.html">
      <div class="post-card__meta">${p.tags[0] ? `<span class="post-card__cat">${esc(p.tags[0])}</span>` : ""}<span>${fmtDate(p.date)}</span></div>
      <h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p>
    </a>`;
  const NO_WORKS = empty("첫 작품을 준비하고 있습니다."), NO_PHOTOS = empty("첫 사진을 준비하고 있습니다.");

  const lists = {
    "home-works": () => byDate(WORKS).slice(0, 4).map((w) => `<a href="${workUrl(w)}">${workImg(w)}<span class="thumbs__label">${esc(w.title)}</span></a>`).join("") || NO_WORKS,
    "home-photos": () => byDate(GALLERY_DATA).slice(0, 4).map((p) => photoLink(p, "", "")).join("") || NO_PHOTOS,
    "home-posts": () => byDate(POSTS).slice(0, 4).map(postCard).join("") || empty("아직 글이 없습니다."),
    works: () => byDate(WORKS).map((w) => `
      <a class="work-card" href="${workUrl(w)}">
        <div class="work-card__img">${workImg(w)}</div>
        <div class="post-card__meta"><span class="post-card__cat">${esc(w.category)}</span><span>${fmtDate(w.date)}</span></div>
        <h3>${esc(w.title)}</h3><p>${esc(w.summary)}</p>
      </a>`).join("") || NO_WORKS,
    photos: () => byDate(GALLERY_DATA).map((p) => photoLink(p, "gallery-item",
      `<div class="gallery-item__cap"><strong>${esc(p.title)}</strong><span>${[esc(p.place), fmtDate(p.date)].filter(Boolean).join(" · ")}</span></div>`)).join("") || NO_PHOTOS,
  };
  document.querySelectorAll("[data-list]").forEach((el) => {
    const draw = lists[el.dataset.list];
    if (!draw) return;
    el.innerHTML = draw();
    if (el.querySelector(".empty")) el.className = "";
  });

  const filter = document.querySelector("[data-filter]"), postList = document.querySelector("[data-posts]");
  if (filter && postList) {
    let active = "전체";
    const tags = ["전체", ...[...new Set(POSTS.flatMap((p) => p.tags))].sort()];
    const draw = () => {
      filter.innerHTML = tags.map((t, i) => `<button type="button" class="btn${t === active ? " btn--accent" : ""}" aria-pressed="${t === active}" data-i="${i}">${esc(t)}</button>`).join("");
      postList.innerHTML = byDate(POSTS).filter((p) => active === "전체" || p.tags.includes(active)).map(postCard).join("") || empty("아직 글이 없습니다.");
    };
    filter.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) { active = tags[b.dataset.i]; draw(); filter.querySelector(`[data-i="${b.dataset.i}"]`).focus(); }
    });
    draw();
  }
})();
