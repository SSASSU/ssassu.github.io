// Blog post index.
// Add a new entry here whenever you create a new file in /posts/.
// Newest first. `slug` must match the HTML filename in /posts/ (without .html).
const POSTS = [
  {
    slug: "test-post",
    title: "테스트 게시글",
    date: "2026-12-04",
    tags: ["테스트"],
    excerpt: "블로그 게시 기능을 확인하기 위한 테스트 글입니다.",
  },
  {
    slug: "k8s-calico-network-policy",
    title: "Calico에서 Global Network Policy 설정",
    date: "2023-03-03",
    tags: ["Kubernetes", "Calico"],
    excerpt: "K8s 서비스에 대한 특정 IP접속 제한",
  },
  {
    slug: "welcome",
    title: "블로그를 시작하며",
    date: "2026-06-12",
    tags: ["일상", "공지"],
    excerpt: "GitHub Pages로 만든 첫 블로그입니다. 어떻게 만들었고 앞으로 무엇을 쓸지 간단히 적어봅니다.",
  },
  {
    slug: "github-pages-guide",
    title: "GitHub Pages로 블로그 배포하기",
    date: "2026-06-11",
    tags: ["개발", "튜토리얼"],
    excerpt: "username.github.io 저장소를 만들고 정적 사이트를 배포하는 방법을 단계별로 정리했습니다.",
  },
];
