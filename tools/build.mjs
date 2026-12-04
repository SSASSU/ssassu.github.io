#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────
//  글(posts.js)·작업(works.js)·사진(gallery.js) 목록을 읽어
//  feed.xml(RSS), sitemap.xml, robots.txt 를 만들고 빠진 파일을 확인합니다.
//  새 글을 추가한 뒤 실행하세요:   node tools/build.mjs
//
//  사이트 주소는 CNAME 파일(커스텀 도메인)이 있으면 그걸, 없으면 아래 값을 씁니다.
// ─────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_URL = "https://ssassu.github.io/";

const cname = join(ROOT, "CNAME");
const SITE_URL = existsSync(cname)
  ? `https://${readFileSync(cname, "utf8").trim().replace(/^https?:\/\//, "").replace(/\/$/, "")}/`
  : DEFAULT_URL;

// posts.js 와 site.js 의 설정을 그대로 읽는다 (같은 값을 두 번 적지 않도록)
const ctx = {};
vm.createContext(ctx);
const load = (file, names) =>
  vm.runInContext(readFileSync(join(ROOT, file), "utf8") + "\n;" + names.map((n) => `this.${n} = ${n};`).join(" "), ctx, { filename: file });
load("assets/js/posts.js", ["POSTS", "ROOMS"]);
load("assets/js/works.js", ["WORKS"]);
load("assets/js/gallery.js", ["GALLERY_DATA", "GALLERY_CONFIG"]);
const siteJs = readFileSync(join(ROOT, "assets/js/site.js"), "utf8");
const TITLE = (siteJs.match(/title:\s*"([^"]*)"/) || [])[1] || "Blog";
const TAGLINE = (siteJs.match(/tagline:\s*"([^"]*)"/) || [])[1] || "";

const xml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

// 날짜는 한국 시간 정오로 (시간대 때문에 하루 밀리지 않게)
const rfc822 = (iso) => new Date(`${iso}T12:00:00+09:00`).toUTCString();

// 페이지가 있는 작품(글 + 작업)
const pages = [
  ...ctx.POSTS.map((p) => ({ ...p, type: p.type || "tech", path: `posts/${p.slug}.html` })),
  ...ctx.WORKS.map((w) => ({
    ...w, type: "works", tags: [w.category].filter(Boolean), excerpt: w.summary,
    cover: `assets/images/works/${w.slug}/cover.webp`, path: `works/${w.slug}.html`,
  })),
].sort((a, b) => (a.date < b.date ? 1 : -1));

const problems = [];
const dateOk = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "");
const seen = new Set();
for (const p of pages) {
  if (seen.has(p.path)) problems.push(`${p.path}: 같은 slug 가 두 번 있습니다`);
  seen.add(p.path);
  if (!existsSync(join(ROOT, p.path))) problems.push(`${p.path} 파일이 없습니다`);
  if (!ctx.ROOMS[p.type]) problems.push(`${p.slug}: 알 수 없는 type "${p.type}" (tech | photo | diary)`);
  if (!dateOk(p.date)) problems.push(`${p.slug}: 날짜 형식은 YYYY-MM-DD`);
  if (p.cover && !/^https?:/.test(p.cover) && !existsSync(join(ROOT, p.cover))) problems.push(`${p.slug}: 표지 ${p.cover} 가 없습니다`);
}
for (const g of ctx.GALLERY_DATA) {
  const file = join(ctx.GALLERY_CONFIG.LOCAL_BASE_URL || "assets/images/gallery/", g.filename || "");
  if (!g.filename || !existsSync(join(ROOT, file))) problems.push(`gallery.js: 사진 ${file} 이 없습니다`);
  if (!dateOk(g.date)) problems.push(`gallery.js: ${g.filename} 날짜 형식은 YYYY-MM-DD`);
}
const posts = pages;

const items = posts
  .map((p) => {
    const link = `${SITE_URL}${p.path}`;
    const cats = [ctx.ROOMS[p.type]?.label, ...(p.tags || [])].filter(Boolean).map((c) => `      <category>${xml(c)}</category>`).join("\n");
    return `    <item>
      <title>${xml(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <description>${xml(p.excerpt)}</description>
${cats}
    </item>`;
  })
  .join("\n");

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(TITLE)}</title>
    <link>${SITE_URL}</link>
    <description>${xml(TAGLINE)}</description>
    <language>ko</language>
    <atom:link href="${SITE_URL}feed.xml" rel="self" type="application/rss+xml" />
${posts[0] ? `    <lastBuildDate>${rfc822(posts[0].date)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

const urls = [
  { loc: SITE_URL, lastmod: posts[0]?.date },
  { loc: `${SITE_URL}about.html` },
  ...posts.map((p) => ({ loc: `${SITE_URL}${p.path}`, lastmod: p.date })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;

writeFileSync(join(ROOT, "feed.xml"), feed);
writeFileSync(join(ROOT, "sitemap.xml"), sitemap);
writeFileSync(join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /templates/\nDisallow: /tools/\n\nSitemap: ${SITE_URL}sitemap.xml\n`);

console.log(`사이트 주소: ${SITE_URL}`);
console.log(`글 ${ctx.POSTS.length}편, 작업 ${ctx.WORKS.length}점, 사진 ${ctx.GALLERY_DATA.length}장 → feed.xml, sitemap.xml, robots.txt 생성`);
if (problems.length) {
  console.log("\n확인이 필요한 항목:");
  problems.forEach((m) => console.log("  - " + m));
  process.exitCode = 1;
}
