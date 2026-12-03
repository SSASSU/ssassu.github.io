// 사진 목록과 저장 위치.
// 사진이 많아지면 USE_CDN 을 true 로 바꾸고 CDN_BASE_URL 을 적는다.
const GALLERY_CONFIG = {
  USE_CDN: false,
  CDN_BASE_URL: "",
  LOCAL_BASE_URL: "assets/images/gallery/",
};

// 사진을 추가할 때 아래 형식으로 한 줄씩 적는다. place, story 는 없어도 된다.
// { filename: "photo1.webp", title: "제목", place: "장소", date: "2026-12-04", story: "이야기" },
const GALLERY_DATA = [
];
