// ─────────────────────────────────────────────────────────────
//  글 없이 거는 사진 ("사진"에 한 장씩 걸리고, 누르면 크게 보입니다)
//  사진은 tools/prepare_photo.py 로 변환하면 assets/images/gallery/ 에 들어가고,
//  붙여 넣을 줄도 출력해 줍니다. place, story, tags 는 없어도 됩니다.
//  { filename: "photo1.webp", title: "제목", place: "장소", date: "2026-12-04", story: "이야기" },
// ─────────────────────────────────────────────────────────────

// 이미지 저장 위치. 사진이 많아지면 USE_CDN 을 true 로 바꾸고 CDN_BASE_URL 을 적습니다.
// CDN 에는 assets/images/ 아래 폴더 구조를 그대로 올리면 됩니다 (gallery/, works/ …).
// 예: CDN_BASE_URL: "https://cdn.example.com/"  →  https://cdn.example.com/gallery/photo1.webp
const GALLERY_CONFIG = {
  USE_CDN: false,
  CDN_BASE_URL: "",
  LOCAL_BASE_URL: "assets/images/gallery/",
};

const GALLERY_DATA = [
];
