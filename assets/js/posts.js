// ─────────────────────────────────────────────────────────────
//  글 목록 (기술 · 사진 · 일기)
//  tools/new_post.py 가 맨 위에 추가합니다. 손으로 적어도 됩니다. 최신 글이 위로.
//  slug 는 posts/ 안의 파일명(.html 제외)과 같아야 합니다.
//  공작은 works.js, 글 없이 거는 사진 한 장은 gallery.js 에 적습니다.
// ─────────────────────────────────────────────────────────────

// 전시관(글 종류). 메뉴와 전시실 탭이 이 순서를 따릅니다.
const ROOMS = {
  works: { label: "공작", room: "공작관", en: "Making", intro: "손으로 만든 것들과 그 과정." },
  photo: { label: "사진", room: "사진관", en: "Photography", intro: "사진으로 담은 순간들." },
  tech:  { label: "기술", room: "기술관", en: "Engineering", intro: "배우고, 부딪히고, 해결한 기록." },
  diary: { label: "일기", room: "일기관", en: "Journal", intro: "하루의 온도를 남겨 둔 페이지." },
};

const POSTS = [
  {
    slug: "test-post",
    type: "tech",                        // tech | photo | diary
    title: "테스트 게시글",
    date: "2026-12-04",
    tags: ["테스트"],
    excerpt: "블로그 게시 기능을 확인하기 위한 테스트 글입니다.",
  },
  {
    slug: "light-and-shadow",
    type: "photo",
    title: "빛과 그림자, 도시의 고요",
    date: "2026-06-16",
    tags: ["도시", "빛"],
    excerpt: "일상의 작은 틈새에서 발견한 대비와, 바쁜 도심 속 잠깐의 멈춤.",
    cover: "assets/images/gallery/light-and-shadow.webp", // 선택: 전시실에 걸릴 대표 이미지
    location: "",                        // 선택 (사진 글): 촬영 장소
    camera: "",                          // 선택 (사진 글): 카메라/렌즈
  },
  {
    slug: "welcome",
    type: "diary",
    title: "블로그를 시작하며",
    date: "2026-06-12",
    tags: ["일상", "공지"],
    excerpt: "GitHub Pages로 만든 첫 블로그입니다. 어떻게 만들었고 앞으로 무엇을 쓸지 간단히 적어봅니다.",
    weather: "",                         // 선택 (일기 글): 날씨
    mood: "",                            // 선택 (일기 글): 기분
  },
  {
    slug: "github-pages-guide",
    type: "tech",
    title: "GitHub Pages로 블로그 배포하기",
    date: "2026-06-11",
    tags: ["GitHub", "튜토리얼"],
    excerpt: "username.github.io 저장소를 만들고 정적 사이트를 배포하는 방법을 단계별로 정리했습니다.",
  },
  {
    slug: "k8s-calico-network-policy",
    type: "tech",
    title: "Calico에서 Global Network Policy 설정",
    date: "2023-03-03",
    tags: ["Kubernetes", "Calico"],
    excerpt: "K8s 서비스에 대한 특정 IP접속 제한",
  },
];
