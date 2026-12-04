// ─────────────────────────────────────────────────────────────
//  글 목록 (기술 · 사진 · 일기)
//  tools/new_post.py 가 맨 위에 추가합니다. 손으로 적어도 됩니다. 최신 글이 위로.
//  slug 는 posts/ 안의 파일명(.html 제외)과 같아야 합니다.
//  작업은 works.js, 글 없이 거는 사진 한 장은 gallery.js 에 적습니다.
//
//  { slug: "my-post", type: "tech", title: "제목", date: "2026-12-04", tags: ["태그"], excerpt: "한 줄 소개" },
//    사진 글: cover: "assets/images/gallery/사진.webp", location: "장소", camera: "카메라"
//    일기:    weather: "맑음", mood: "차분함"
// ─────────────────────────────────────────────────────────────

// 분류(글 종류). 메뉴와 첫 화면 탭이 이 순서를 따릅니다.
const ROOMS = {
  works: { label: "작업", en: "Builds", intro: "만든 것, 그리고 만든 과정." },
  photo: { label: "사진", en: "Light", intro: "찍은 것들." },
  tech:  { label: "기술", en: "Logs", intro: "부딪히고 해결한 것의 기록." },
  diary: { label: "일기", en: "Days", intro: "그날그날 남긴 것." },
};

const POSTS = [
];
