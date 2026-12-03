# My Blog

GitHub Pages로 운영하는 정적 블로그입니다. 빌드 도구 없이 순수 HTML/CSS/JS로 동작합니다.

## 구조

```
.
├── index.html              # 글 목록 (태그 필터 + 다크모드)
├── about.html              # 소개 페이지
├── posts/                  # 글 한 편 = HTML 파일 하나
│   ├── welcome.html
│   └── github-pages-guide.html
└── assets/
    ├── css/style.css       # 전체 스타일 (라이트/다크 테마 변수)
    └── js/
        ├── posts.js        # 글 목록 메타데이터
        └── site.js         # 헤더/푸터 주입 + 테마 토글
```

## 새 글 쓰는 법

1. `posts/` 안의 기존 글 파일을 복사해 새 파일을 만든다 (예: `posts/my-post.html`).
2. 제목·날짜·본문을 수정한다.
3. `assets/js/posts.js` 맨 위 배열에 항목을 한 줄 추가한다. `slug`는 파일명(확장자 제외)과 같아야 한다.
4. 커밋 & 푸시한다.

## 배포 (GitHub Pages)

1. GitHub에서 `본인아이디.github.io` 저장소를 만든다.
2. 이 폴더 내용을 저장소 루트에 올린다:
   ```bash
   git init
   git add .
   git commit -m "첫 블로그 배포"
   git branch -M main
   git remote add origin https://github.com/본인아이디/본인아이디.github.io.git
   git push -u origin main
   ```
3. 저장소 **Settings → Pages** 에서 소스가 `main` 브랜치인지 확인한다.
4. 1~2분 후 `https://본인아이디.github.io` 접속.

## 로컬에서 미리보기

```bash
python3 -m http.server 8000
# http://localhost:8000 접속
```

## 커스터마이즈

- 사이트 이름: `assets/js/site.js`의 `SITE_TITLE`
- 색상/테마: `assets/css/style.css` 상단의 CSS 변수
- 소개/연락처: `about.html`

## 재정비 요구사항

블로그를 다시 살리기 위한 작업 목록입니다. 체크박스로 진행 상황을 관리합니다.

> 마지막 업데이트: 2026-12-03

### 0. 결정 사항

| 항목 | 결정 | 이유 |
|---|---|---|
| 호스팅 | **GitHub Pages 유지** (EC2 사용 안 함) | 정적 사이트라 서버가 필요 없음. EC2는 OS 패치·SSH·방화벽·TLS 갱신·비용을 직접 떠안아 공격 면적만 늘어남 |
| 도메인 | 보유 중인 개인 도메인을 Pages에 **커스텀 도메인으로 연결** | 무료, HTTPS 자동 발급·갱신 |
| 빌드 도구 | 당분간 없음 (순수 HTML/CSS/JS 유지) | 필요해지면 별도 검토 |
| EC2를 다시 검토할 조건 | 로그인·DB·API 등 서버 쪽 기능이 필요해질 때 | 그때도 블로그는 Pages에 두고, 서버는 서브도메인(예: `api.`)으로 분리 |

---

### 1. 저장소 정리 (보안)

- [ ] `docs/.pdca-status.json`, `docs/.bkit-memory.json` 삭제
  - 로컬 경로(`/home/...`)와 작업 도구의 세션 기록이 공개되어 있음
- [ ] 깨진 `blog/` 서브모듈 제거
  - `.gitmodules` 없이 출처를 알 수 없는 커밋을 가리키는 상태
- [ ] 커밋 작성자 정보에 노출된 개인 이메일 정리
  - [ ] GitHub Settings → Emails → "Keep my email addresses private" 켜기
  - [ ] 로컬 git `user.email`을 `<id>+<username>@users.noreply.github.com` 형식으로 변경
  - [ ] (선택) 기존 히스토리 재작성 후 `main` force-push — 커밋이 적은 지금이 가장 쉬움
- [ ] 마지막 커밋 작성자 `Bot`의 정체 확인 → 모르는 앱/토큰이면 권한 회수
- [ ] 임시 문구 교체: 사이트 이름 `My Blog`, `about.html`의 `you@example.com` / `your-username`, README의 `본인아이디`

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
    (IPv6 원하면 `AAAA` → `2606:50c0:8000::153` ~ `2606:50c0:8003::153`)
- [ ] Settings → Pages → Custom domain 입력
- [ ] **Enforce HTTPS** 켜기
- [ ] GitHub 계정 Settings → Pages에서 **도메인 소유 인증(verified domain)** — 도메인 탈취 방지
- [ ] 사이트 내 절대 링크·설명을 새 도메인 기준으로 정리

### 3. 계정 보안

- [ ] GitHub 2단계 인증(2FA) 켜기 (패스키 또는 OTP 앱)
- [ ] Settings → Applications / Developer settings → Tokens에서 불필요한 앱·토큰 정리

### 4. 갤러리

- [ ] `docs/photo1.png`, `docs/photo2.png` 시안 이미지를 실제 사진으로 교체
- [ ] 사진 업로드 전 **EXIF 메타데이터(특히 GPS 위치) 제거** — 제거 스크립트 마련
- [ ] 이미지 최적화 (WebP 변환, 적절한 해상도로 리사이즈)
- [ ] 사진 폴더를 `docs/` → `assets/images/gallery/` 등 의미 있는 경로로 이동
- [ ] (나중에) 사진 용량이 커지면 Cloudflare R2 / S3+CloudFront로 분리 — `assets/js/gallery.js`의 `GALLERY_CONFIG` 사용

### 5. 개발 원칙 (앞으로 지킬 것)

- 저장소와 히스토리는 **전부 공개**. 비밀번호·API 키·개인 사진·개인정보는 커밋하지 않는다 (지워도 히스토리에 남음).
- 현재 `innerHTML`로 목록을 그린다. 지금은 직접 쓴 데이터만 쓰므로 안전하지만,
  **댓글·외부 API 등 남이 쓴 내용을 넣을 땐 반드시 이스케이프**를 먼저 추가한다.
- 외부 스크립트(댓글, 통계 등)를 붙일 땐 신뢰할 수 있는 서비스만 쓰고, 필요하면 CSP를 도입한다
  (그 전에 HTML의 인라인 스크립트를 파일로 분리).
- Pages 한도: 저장소 ~1GB 권장, 트래픽 월 ~100GB(소프트 한도).

### 6. 나중에 검토할 기능

- [ ] 글을 Markdown으로 작성
- [ ] RSS 피드
- [ ] 검색
- [ ] 댓글 (giscus / utterances)
- [ ] 방문자 통계 (GoatCounter 등 개인정보 친화적인 서비스)
