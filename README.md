# My Blog — 글을 전시하는 블로그

GitHub Pages로 운영하는 정적 블로그입니다. 미술관처럼 글 한 편을 작품 한 점으로 벽에 걸고,
글 종류마다 전시관이 따로 있습니다. 빌드 도구 없이 순수 HTML/CSS/JS로 동작합니다.

| 전시관 | 글 종류 | 템플릿의 특징 |
|---|---|---|
| **기술관** | `tech` | 읽는 시간, 자동 목차, 코드 복사 버튼, 강조 상자(callout), 표 |
| **사진관** | `photo` | 넓은 전시 레이아웃, 사진마다 액자와 작품 라벨, 여러 장 나란히, 크게 보기 |
| **일기관** | `diary` | 큰 날짜 표지, 날씨·기분, 종이 질감과 세리프 글꼴 |

메인 전시실에서는 전시관(카테고리) 탭, 검색창(`/` 키, `#태그` 검색), 해시태그 목록으로 작품을 찾을 수 있습니다.
검색 상태는 주소(`?room=photo&tag=도시&q=빛`)에 남으므로 링크로 공유할 수 있습니다.

## 새 글 쓰는 법

1. **템플릿 복사**: `templates/` 에서 글 종류에 맞는 파일을 골라 `posts/글주소.html` 로 복사합니다.
   - `templates/tech.html`, `templates/photo.html`, `templates/diary.html`
   - 템플릿에는 쓸 수 있는 모든 요소의 예시와 안내 주석이 들어 있습니다.
2. **본문 쓰기**: `<title>`, `description`, 그리고 `article-body` 안의 본문만 바꿉니다.
3. **목록에 등록**: `assets/js/posts.js` 의 `POSTS` 맨 위에 한 항목을 추가합니다.
   `slug` 는 파일명(확장자 제외)과 같아야 합니다. 제목, 날짜, 태그는 여기서 읽어 자동으로 표시됩니다.

   ```js
   {
     slug: "seoul-winter",
     type: "photo",                 // tech | photo | diary
     title: "서울의 겨울",
     date: "2026-12-03",
     tags: ["도시", "겨울"],
     excerpt: "전시실 작품 라벨에 들어갈 한 줄 소개",
     cover: "assets/images/photos/seoul-winter.webp", // 선택: 전시실에 걸릴 대표 이미지
     location: "서울", camera: "",  // 선택 (사진 글)
     // weather: "맑음", mood: "평온" // 선택 (일기 글)
   },
   ```

4. **사진이 있다면** 올리기 전에 위치 정보를 지우고 웹용으로 변환합니다.

   ```bash
   python3 tools/prepare_photo.py ~/Pictures/원본.jpg
   ```

   GPS, 카메라 정보 같은 메타데이터를 지우고 `assets/images/photos/` 에 WebP로 저장합니다.
   본문과 표지에 붙여 넣을 코드도 출력해 줍니다. Pillow가 필요합니다.
5. **RSS와 사이트맵 갱신** (Node.js가 있다면):

   ```bash
   node tools/build.mjs
   ```

   `feed.xml`, `sitemap.xml`, `robots.txt` 를 다시 만들고, 파일 누락이나 날짜 형식 오류도 확인해 줍니다.
6. 커밋하고 푸시하면 1~2분 뒤 사이트에 반영됩니다.

## 로컬에서 미리보기

```bash
python3 -m http.server 8000
```

그다음 브라우저에서 `http://localhost:8000` 을 엽니다.

## 꾸미기

| 바꿀 것 | 위치 |
|---|---|
| 사이트 이름, 한 줄 소개, 이미지 CDN | `assets/js/site.js` 맨 위 `SITE` |
| 디자인 스타일 | `assets/js/theme-init.js` 의 `STYLE` |
| 전시관(글 종류) 이름 | `assets/js/posts.js` 의 `ROOMS` |
| 색, 여백, 글꼴 | `assets/css/style.css` 의 디자인 토큰 |
| 소개 페이지, 연락처 | `about.html` |

### 디자인 스타일 3종

같은 구조 위에 스타일 3종이 들어 있고, 기본값은 평가에서 가장 높은 점수를 받은 **Warm Salon**입니다.
주소 뒤에 `?style=cube` 처럼 붙이면 내 브라우저에서만 미리 볼 수 있습니다. 원래대로 돌리려면 `?style=reset` 을 붙입니다.

| 스타일 | 느낌 | 평가 점수 |
|---|---|---|
| `salon` **Warm Salon** (기본) | 따뜻한 벽, 원목 액자와 매트, 세리프 제목, 어두운 전시실의 조명 | **53** / 60 |
| `luminous` Luminous | 2027 트렌드: 아주 큰 굵은 글자, 높은 대비, Luminous Blue 포인트, 액자 없음 | 45 / 60 |
| `cube` White Cube | 현대미술관의 흰 벽, 얇은 검은 액자, 산세리프 | 44 / 60 |

평가 기준은 미술관 컨셉 적합도, 가독성·접근성, 글 종류별 표현력, 2026~27 트렌드 부합도, 오래 봐도 질리지 않는지,
다크 모드 완성도이며 기준마다 10점입니다. 세 스타일 모두 본문·보조·강조 글자의 명암 대비가
밝은 모드와 어두운 모드 모두 WCAG AA(4.5:1) 이상입니다.

## 구조

```
.
├── index.html                메인 전시실 (전시관 탭, 검색, 해시태그)
├── about.html                안내
├── 404.html                  없는 주소
├── gallery.html              예전 주소 → 사진관으로 이동
├── posts/                    글 한 편 = HTML 파일 하나
├── templates/                새 글용 템플릿 (tech / photo / diary)
├── assets/
│   ├── css/style.css         디자인 토큰(스타일 3종 × 밝은/어두운) + 전체 스타일
│   ├── js/
│   │   ├── theme-init.js     스타일·밝기를 화면에 그리기 전에 적용
│   │   ├── posts.js          전시 목록(글 정보)과 전시관 정의
│   │   ├── site.js           헤더/푸터, 테마 전환, 공통 도우미
│   │   ├── home.js           전시실 렌더링, 검색, 필터
│   │   └── post.js           글 머리말, 목차, 코드 복사, 사진 크게 보기, 이전/다음 작품
│   ├── fonts/                Pretendard Variable, Noto Serif KR (OFL, 글자 범위별 분할)
│   └── images/               표지, 사진, 파비콘
├── tools/
│   ├── prepare_photo.py      사진 메타데이터 제거 + WebP 변환
│   └── build.mjs             feed.xml, sitemap.xml, robots.txt 생성
├── feed.xml · sitemap.xml · robots.txt
└── .nojekyll
```

## 보안 메모

- 모든 페이지에 **Content-Security-Policy** 가 걸려 있어 이 사이트의 파일 말고는 스크립트가 실행되지 않습니다.
  인라인 스크립트도 없습니다. 외부 서비스(댓글, 통계)를 붙이려면 해당 주소를 CSP에 추가해야 합니다.
- 화면에 넣는 텍스트는 모두 이스케이프(`Site.esc`)를 거칩니다. 새 기능을 만들 때도 같은 함수를 쓰세요.
- 폰트는 사이트에 직접 포함해서 방문자 정보가 외부 폰트 서버로 가지 않습니다.
- 저장소와 커밋 히스토리는 **전부 공개**입니다. 비밀번호, API 키, 개인정보는 커밋하지 마세요.
  파일을 지워도 히스토리에는 남습니다.

---

## 재정비 요구사항

블로그를 다시 살리기 위한 작업 목록입니다. 체크박스로 진행 상황을 관리합니다.

> 마지막 업데이트: 2026-12-03

### 0. 결정 사항

| 항목 | 결정 | 이유 |
|---|---|---|
| 호스팅 | **GitHub Pages 유지** (EC2 사용 안 함) | 정적 사이트라 서버가 필요 없음. EC2는 OS 패치·SSH·방화벽·TLS 갱신·비용을 직접 떠안아 공격 면적만 늘어남 |
| 도메인 | 보유 중인 개인 도메인을 Pages에 **커스텀 도메인으로 연결** | 무료, HTTPS 자동 발급·갱신 |
| 빌드 도구 | 없음 (순수 HTML/CSS/JS). RSS·사이트맵만 선택형 스크립트로 생성 | 바로 글을 쓸 수 있게 단순하게 유지 |
| 디자인 | 미술관 갤러리 컨셉, 기본 스타일 **Warm Salon** | 시안 3종을 렌더링하고 평가해 선정 (위 "디자인 스타일 3종") |
| EC2를 다시 검토할 조건 | 로그인·DB·API 등 서버 쪽 기능이 필요해질 때 | 그때도 블로그는 Pages에 두고, 서버는 서브도메인(예: `api.`)으로 분리 |

### 1. 저장소 정리 (보안)

- [x] `docs/.pdca-status.json`, `docs/.bkit-memory.json` 삭제 (로컬 경로와 작업 도구의 세션 기록이 공개되어 있었음)
- [x] 깨진 `blog/` 서브모듈 제거
- [x] 다른 웹사이트를 캡처한 시안 이미지(`docs/photo1.png`, `docs/photo2.png`) 제거
  - 다른 작가의 작품과 PC 작업표시줄이 찍혀 있어 저작권·개인정보 위험이 있었음. 직접 만든 예시 이미지로 대체
  - 예전 커밋 히스토리에는 아직 남아 있음
- [ ] 커밋 작성자 정보에 노출된 개인 이메일 정리
  - [ ] GitHub Settings → Emails → "Keep my email addresses private" 켜기
  - [ ] 로컬 git `user.email`을 `<id>+<username>@users.noreply.github.com` 형식으로 변경
  - [ ] (선택) 기존 히스토리 재작성 후 `main` force-push. 위 시안 이미지도 이때 히스토리에서 함께 지울 수 있음
- [ ] 마지막 커밋 작성자 `Bot`의 정체 확인 → 모르는 앱이나 토큰이면 권한 회수
- [ ] 임시 문구 교체: 사이트 이름 `My Blog`(`assets/js/site.js`), `about.html`의 GitHub 링크 `your-username`

### 2. 커스텀 도메인 연결

필요한 정보 (미정):

- [ ] 도메인 이름: `__________`
- [ ] 연결 방식: 서브도메인(`blog.` 등, **권장**) / 루트 도메인
- [ ] DNS 관리처: 가비아 / Cloudflare / Route 53 / 기타

작업:

- [ ] 저장소 루트에 `CNAME` 파일 추가 (도메인 한 줄)
- [ ] DNS 레코드 추가
  - 서브도메인: `CNAME` → `ssassu.github.io`
  - 루트 도메인: `A` 레코드 4개 → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
    (IPv6를 원하면 `AAAA` → `2606:50c0:8000::153` ~ `2606:50c0:8003::153`)
- [ ] Settings → Pages → Custom domain 입력
- [ ] **Enforce HTTPS** 켜기
- [ ] GitHub 계정 Settings → Pages에서 **도메인 소유 인증(verified domain)**: 도메인 탈취 방지
- [ ] `node tools/build.mjs` 다시 실행 (CNAME을 읽어 RSS·사이트맵 주소를 새 도메인으로 바꿈)

### 3. 계정 보안

- [ ] GitHub 2단계 인증(2FA) 켜기 (패스키 또는 OTP 앱)
- [ ] Settings → Applications / Developer settings → Tokens에서 불필요한 앱·토큰 정리

### 4. 사진

- [x] 사진 메타데이터(GPS 위치 등) 제거 도구: `tools/prepare_photo.py`
- [x] 이미지 최적화: WebP 변환, 긴 변 2000px
- [x] 사진 폴더 정리: `docs/` → `assets/images/photos/`
- [x] 이미지 CDN 연동 준비: `assets/js/site.js` 의 `imageCdn` 에 주소만 넣으면 됨
- [ ] 예시 이미지(`light-and-shadow.webp`, `quiet-city.webp`)를 실제 사진으로 교체

### 5. 디자인과 기능

- [x] 메인을 미술관 갤러리 형식으로 (액자, 매트, 작품 라벨, 조명, 작품 번호)
- [x] 글 종류별 템플릿: 기술 / 사진 / 일기
- [x] 카테고리(전시관) 탭, 검색, 해시태그 필터
- [x] 다크 모드 (OS 설정을 따르고, 직접 바꾸면 기억)
- [x] 웹폰트 직접 포함 (Pretendard Variable, Noto Serif KR)
- [x] RSS 피드, 사이트맵, robots.txt
- [x] CSP 적용, 인라인 스크립트 제거, 출력 이스케이프
- [x] 404 페이지, 예전 `gallery.html` 주소 연결

### 6. 나중에 검토할 기능

- [ ] 글을 Markdown으로 작성
- [ ] 댓글 (giscus / utterances). CSP에 해당 주소 추가 필요
- [ ] 방문자 통계 (GoatCounter 등 개인정보 친화적인 서비스). CSP에 해당 주소 추가 필요
- [ ] 글 공유용 미리보기 이미지(Open Graph)

### 개발 원칙

- 저장소와 히스토리는 **전부 공개**. 비밀번호·API 키·개인 사진·개인정보는 커밋하지 않는다.
- 화면에 넣는 텍스트는 `Site.esc` 로 이스케이프한다. 댓글이나 외부 API처럼 남이 쓴 내용은 특히 그렇다.
- 외부 스크립트는 신뢰할 수 있는 서비스만, CSP에 주소를 명시해서 쓴다.
- Pages 한도: 저장소 약 1GB 권장, 트래픽 월 약 100GB(소프트 한도). 사진이 많아지면 CDN으로 분리한다.
