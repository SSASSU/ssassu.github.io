// ─────────────────────────────────────────────────────────────
//  전시 목록 (글 목록)
//  새 글을 쓰면 여기 맨 위에 한 항목을 추가하세요. 최신 글이 위로.
//  slug 는 posts/ 안의 파일명(.html 제외)과 같아야 합니다.
// ─────────────────────────────────────────────────────────────

// 전시관(글 종류). 새 종류를 만들려면 여기에 추가하고 CSS에 스타일을 더하면 됩니다.
const ROOMS = {
  tech:  { label: "기술", room: "기술관", en: "Engineering" },
  photo: { label: "사진", room: "사진관", en: "Photography" },
  diary: { label: "일기", room: "일기관", en: "Journal" },
};

const POSTS = [
  {
    slug: "light-and-shadow",
    type: "photo",                       // tech | photo | diary
    title: "빛과 그림자, 도시의 고요",
    date: "2026-06-16",
    tags: ["도시", "빛"],
    excerpt: "일상의 작은 틈새에서 발견한 대비와, 바쁜 도심 속 잠깐의 멈춤.",
    cover: "assets/images/photos/light-and-shadow.webp", // 사진 글: 전시실에 걸릴 대표 이미지
    location: "",                        // 선택: 촬영 장소
    camera: "",                          // 선택: 카메라/렌즈
  },
  {
    slug: "welcome",
    type: "diary",
    title: "블로그를 시작하며",
    date: "2026-06-12",
    tags: ["일상", "공지"],
    excerpt: "GitHub Pages로 만든 첫 블로그입니다. 어떻게 만들었고 앞으로 무엇을 쓸지 간단히 적어봅니다.",
    weather: "",                         // 선택: 일기 글의 날씨
    mood: "",                            // 선택: 일기 글의 기분
  },
  {
    slug: "github-pages-guide",
    type: "tech",
    title: "GitHub Pages로 블로그 배포하기",
    date: "2026-06-11",
    tags: ["GitHub", "튜토리얼"],
    excerpt: "username.github.io 저장소를 만들고 정적 사이트를 배포하는 방법을 단계별로 정리했습니다.",
  },
];
