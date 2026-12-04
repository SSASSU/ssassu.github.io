// ─────────────────────────────────────────────────────────────
//  글 없이 거는 사진 ("사진"에 한 장씩 걸리고, 누르면 크게 보입니다)
//  사진은 tools/prepare_photo.py 로 변환하면 붙여 넣을 줄을 출력해 줍니다.
//  full(고화질), place, story, tags, camera 는 없어도 됩니다.
//  camera(촬영 정보)는 크게 볼 때 사진 아래 오른쪽에 장비 한 줄, 설정 한 줄로 나옵니다 (목록에는 안 나옴).
//  { filename: "photo1.webp", full: "photo1-full.webp", title: "제목", place: "장소", date: "2026-12-04", story: "이야기",
//    camera: "SONY ILCE-7M3 · FE 135mm F1.8 GM · 135mm · f/5.6 · 1/640s · ISO 100" },
// ─────────────────────────────────────────────────────────────

// 사진 저장 위치
//  · USE_CDN: false  사진을 저장소 assets/images/ 에 두고 GitHub Pages 로 내보냅니다.
//  · USE_CDN: true   사진을 Cloudflare R2 에 두고 CDN_BASE_URL 주소로 내보냅니다 (고화질 사진에 권장).
//                    도구들이 사진을 r2/ 에 저장하고 R2 에 올립니다. 설정 방법은 GUIDE.md 의 "Cloudflare R2".
//  R2 에는 assets/images/ 아래 구조 그대로 올라갑니다:
//    CDN_BASE_URL: "https://img.ssassu.com/"  →  https://img.ssassu.com/gallery/photo1.webp
const GALLERY_CONFIG = {
  USE_CDN: true,
  CDN_BASE_URL: "https://img.ssassu.com/",
  LOCAL_BASE_URL: "assets/images/gallery/",
};

const GALLERY_DATA = [
  { filename: "dsc09186.webp", full: "dsc09186-full.webp", title: "", place: "남한산성", date: "2022-09-23", story: "",
    camera: "SONY ILCE-7M3 · FE 135mm F1.8 GM · 135mm · f/7.1 · 1.3s · ISO 125" },
  { filename: "dsc00977-1.webp", full: "dsc00977-1-full.webp", title: "", place: "", date: "2019-08-24", story: "",
    camera: "SONY ILCE-7M3 · FE 135mm F1.8 GM · 135mm · f/1.8 · 1/20s · ISO 800" },
  { filename: "dsc02494-1.webp", full: "dsc02494-1-full.webp", title: "", place: "", date: "2020-05-03", story: "",
    camera: "SONY ILCE-7M3 · FE 135mm F1.8 GM · 135mm · f/5.6 · 1/640s · ISO 100" },
];
