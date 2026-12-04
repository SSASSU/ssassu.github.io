# 글쓰기 안내

미술관처럼 글 한 편을 작품 한 점으로 벽에 겁니다. 분류는 네 가지입니다.

| 분류 | 목록 파일 | 페이지 | 특징 |
|---|---|---|---|
| **작업** | `assets/js/works.js` | `works/<slug>.html` | 대표 사진, 재료·도구 라벨, 만드는 과정, 완성 사진 |
| **사진** | `assets/js/posts.js` (`type: "photo"`) 또는 `assets/js/gallery.js` | `posts/<slug>.html` 또는 페이지 없음 | 액자 전시, 사진 크게 보기(← → 로 넘기기). 사진 한 장은 글 없이도 걸 수 있음 |
| **기술** | `assets/js/posts.js` (`type: "tech"`) | `posts/<slug>.html` | 읽는 시간, 자동 목차, 코드 복사, 강조 상자, 표 |
| **일기** | `assets/js/posts.js` (`type: "diary"`) | `posts/<slug>.html` | 큰 날짜 표지, 날씨·기분, 종이 질감 |

첫 화면에서는 분류 탭, 검색(`/` 키, `#태그`), 해시태그 목록으로 작품을 찾습니다.
검색 상태는 주소(`?room=photo&tag=도시&q=빛`)에 남아서 링크로 공유할 수 있습니다.

## 가장 빠른 방법: 도구로 만들기

도구에는 Python과 Pillow가 필요합니다 (`pip install Pillow`).

**기술 · 일기 · 사진 글**: 본문 HTML만 파일로 쓰고 실행합니다.

```bash
python tools/new_post.py --type tech --slug my-post --title "제목" --tags "개발,메모" --excerpt "한 줄 요약" --body 본문.html
```

- `--type diary` 이면 `--weather "맑음" --mood "평온"` 을 붙일 수 있습니다.
- `--type photo` 이면 `--cover assets/images/gallery/사진.webp --location "서울" --camera "..."` 를 붙일 수 있습니다.
- 본문에 쓸 수 있는 요소(코드 블록, 강조 상자, 표, 사진 액자, 여러 장 나란히…)는 `templates/` 의 예시를 보세요.

**작업**: JSON 하나에 정보와 사진 경로를 적고 실행합니다. 사진 변환부터 페이지 생성, 목록 등록까지 한 번에 됩니다.

```bash
python tools/new_work.py 작품.json
```

JSON 형식은 `tools/new_work.py` 맨 위 설명에 있습니다.

**사진 한 장만 걸기**: 변환하면 `assets/js/gallery.js` 에 붙여 넣을 줄을 출력해 줍니다.

```bash
python tools/prepare_photo.py ~/Pictures/원본.jpg
```

모든 사진은 올리기 전에 이 도구를 거치세요. 위치(GPS) 같은 메타데이터를 지우고, 회전을 바로잡고, WebP로 바꿔 줍니다.
사진 글 본문에 넣을 `<figure>` 코드와 촬영 정보(카메라·렌즈·조리개·셔터·ISO) 한 줄도 출력합니다.

## 고화질 사진

사진마다 두 장을 만듭니다.

| 파일 | 크기 | 쓰이는 곳 |
|---|---|---|
| `이름.webp` | 긴 변 1600px | 첫 화면, 휴대폰, 일반 화면 |
| `이름-full.webp` | 긴 변 3840px (4K) | 레티나·고해상도 화면의 본문, 크게 보기 |

- 크게 보기에서는 화면용을 먼저 띄우고, 고화질이 다 받아지면 바꿔 끼웁니다 (위쪽에 가는 빛줄기가 지나가는 동안 받는 중).
- 크게 보기에서 사진을 누르거나 `Z` 키를 누르면 **실제 크기로 확대**되고, 끌어서 둘러볼 수 있습니다. 다시 누르거나 `Esc` 로 돌아옵니다.
- 원본 해상도 그대로 올리려면 `--full-max 0`, 고화질이 필요 없으면 `--no-full`.
- 원본이 1600px 보다 작으면 고화질은 만들지 않습니다.

고화질 사진은 금방 커지므로(한 장에 1~3MB) **Cloudflare R2** 에 두는 것을 권합니다.
GitHub Pages 는 사이트 전체 1GB 제한이 있고, 저장소에 넣은 사진은 지워도 기록에 남아 계속 무거워집니다.

## Cloudflare R2

R2 를 켜면 도구들이 사진을 `r2/` 폴더(git 에 올라가지 않는 로컬 사본)에 저장하고 R2 에 바로 올리며,
글에는 R2 주소(`https://img.ssassu.com/...`)를 적습니다. 저장소에는 HTML 과 목록만 올라갑니다.

t8_oracle 의 기술 짤과 같은 방식입니다 (같은 Cloudflare 계정, 같은 `ssassu.com` 영역, 같은 설정 이름).
블로그 사진은 짤과 섞이지 않게 **버킷과 토큰을 따로** 두는 것을 권합니다. 토큰이 새도 다른 쪽은 안전합니다.

1. **버킷 만들기**: Cloudflare 대시보드 → R2 → Create bucket (예: `ssassu-blog`, 위치는 t8 처럼 APAC).
2. **공개 주소 연결**: 버킷 → Settings → Public access → Custom Domains 에서 `img.ssassu.com` 연결.
   `ssassu.com` 은 이미 Cloudflare DNS 에 있어서 바로 연결되고, Cloudflare 캐시도 자동으로 붙습니다.
   (`r2.dev` 주소는 속도 제한이 있어 시험용으로만 쓰세요.)
3. **API 토큰**: **R2 화면**의 Manage R2 API Tokens → Create API token.
   권한은 *Object Read & Write*, 대상은 새 버킷만. Access Key ID 와 Secret Access Key 를 적어 둡니다.
   프로필의 일반 Cloudflare API 토큰(`cfut_…`)은 R2 키로 쓸 수 없습니다.
   계정 ID 는 t8 서버 `.env` 의 `R2_ACCOUNT_ID` 와 같습니다.
4. **설정 파일**: 저장소 맨 위에 `.r2.env` 를 만듭니다. 이 파일은 `.gitignore` 에 있어 커밋되지 않습니다.

   ```
   R2_ACCOUNT_ID=계정 ID
   R2_ACCESS_KEY_ID=Access Key ID
   R2_SECRET_ACCESS_KEY=Secret Access Key
   R2_BUCKET=ssassu-blog
   ```

5. **사이트 설정**: `assets/js/gallery.js` 에서

   ```js
   USE_CDN: true,
   CDN_BASE_URL: "https://img.ssassu.com/",
   ```

6. **연결 확인**: `python tools/r2.py --check` (따로 설치할 것 없음 — t8 처럼 S3 서명을 직접 합니다)

그다음부터는 `prepare_photo.py`, `new_work.py` 가 알아서 올립니다. 올리다 실패한 사진은 `python tools/r2.py` 로 다시 올리면
아직 없는 것만 올라갑니다. `node tools/build.mjs` 는 글에 쓰인 R2 사진이 실제로 올라가 있는지도 확인합니다.

- 같은 이름으로 사진을 바꿔 올리면 브라우저 캐시 때문에 최대 30일 동안 예전 사진이 보일 수 있습니다. 고친 사진은 새 이름으로 올리세요.
- R2 키와 토큰은 절대 커밋하지 마세요. 실수로 올렸다면 Cloudflare 에서 토큰을 바로 삭제하고 새로 만드세요.

## 직접 만들기

1. `templates/` 에서 종류에 맞는 파일(`tech`, `photo`, `diary`, `works`)을 `posts/` (작업은 `works/`) 로 복사합니다.
2. `<title>`, `description`, `article-body` 안의 본문만 바꿉니다.
3. 목록 파일 맨 위에 항목을 추가합니다. `slug` 는 파일명(확장자 제외)과 같아야 합니다.
   제목, 날짜, 태그는 목록 파일에서 읽어 자동으로 표시됩니다.

```js
// assets/js/posts.js
{ slug: "seoul-winter", type: "photo", title: "서울의 겨울", date: "2026-12-03",
  tags: ["도시", "겨울"], excerpt: "작품 라벨에 들어갈 한 줄 소개",
  cover: "assets/images/gallery/seoul-winter.webp", location: "서울" },
```

## 올리기 전에

```bash
node tools/build.mjs
```

`feed.xml`(RSS), `sitemap.xml`, `robots.txt` 를 다시 만들고, 파일 누락이나 날짜 형식 오류를 알려 줍니다 (Node.js 필요).
그다음 커밋하고 푸시하면 1~2분 뒤 https://blog.ssassu.com 에 반영됩니다.

## 꾸미기

| 바꿀 것 | 위치 |
|---|---|
| 사이트 이름, 첫 화면 문구, GitHub 주소 | `assets/js/site.js` 맨 위 `SITE` |
| 분류 이름·소개·순서 | `assets/js/posts.js` 의 `ROOMS` |
| 디자인 스타일 | `assets/js/theme-init.js` 의 `STYLE` |
| 사진 저장 위치 (저장소 / Cloudflare R2) | `assets/js/gallery.js` 의 `GALLERY_CONFIG` |
| 색, 여백, 글꼴 | `assets/css/style.css` 맨 위 디자인 토큰 |
| 로고, 퍼스나콘 | 파일은 `assets/images/brand/`, 경로는 `assets/js/site.js` 의 `SITE.logo`, `SITE.avatar`, `SITE.profile` (아래 '로고와 퍼스나콘') |
| 브라우저 탭 아이콘 | `assets/images/favicon.svg`, 아이폰 홈 화면용 `assets/images/apple-touch-icon.png` (180×180) |
| 첫 화면 배경 (밤바다 / 내 영상 / 내 사진 / GIF) | `assets/js/site.js` 의 `SITE.heroVideo`, `heroVideoPortrait`, `heroImage` (모두 비우면 밤바다). GIF 는 `tools/hero_gif.py` (아래 '첫 화면에 GIF 배너 넣기') |
| 첫 화면 바다 켜기/끄기 | `assets/js/site.js` 의 `SITE.sea` (페이지 하나만 끄려면 `<body data-no-horizon>`) |
| 부드러운 스크롤 켜기/끄기, 미끄러지는 정도 | `assets/js/site.js` 의 `SITE.smoothScroll`, `smoothScroll()` 안 `lerp` |
| 시네마 색·글꼴 | `assets/css/style.css` 의 '10. 시네마 스타일' 토큰 |
| 그림 바다 색 (다른 스타일의 새벽 / 달밤) | `assets/css/style.css` 의 '머리말 뒤 바다' 토큰 (`--sky-*`, `--sea-*`, `--orb*`) |

### 디자인 스타일

기본값은 **Cinema** 입니다 (아래 '첫 화면: 시네마' 참고).
주소 뒤에 `?style=salon` 처럼 붙이면 내 브라우저에서만 미리 볼 수 있고, `?style=reset` 으로 되돌립니다.

| 스타일 | 느낌 |
|---|---|
| `cinema` **Cinema** (기본) | 영화사 홈페이지처럼 어두운 톤. 화면 가득 밤바다, 큰 세리프 제목, 액자 없이 사진만 크게, 전체 화면 메뉴 |

이전 세 스타일도 그대로 쓸 수 있습니다. 아래 점수는 이 세 가지끼리 비교한 것입니다.

| 스타일 | 느낌 | 점수 |
|---|---|---|
| `salon` Warm Salon | 따뜻한 벽, 원목 액자와 매트, 세리프 제목. 어두운 모드는 남색 벽·금박 액자의 밤 전시실 | **53** / 60 |
| `luminous` Luminous | 2027 트렌드: 아주 큰 굵은 글자, 높은 대비, Luminous Blue, 액자 없음 | 45 / 60 |
| `cube` White Cube | 현대미술관의 흰 벽, 얇은 검은 액자, 산세리프 | 44 / 60 |

평가 기준(각 10점): 미술관 컨셉 적합도, 가독성·접근성, 글 종류별 표현력, 2026~27 트렌드 부합도,
오래 봐도 질리지 않는지, 다크 모드 완성도. 세 스타일 모두 글자 명암 대비가 밝은·어두운 모드 모두 WCAG AA(4.5:1) 이상입니다.

### 어두운 모드: 밤의 전시실

검은 단색 벽 대신 벽 색과 액자를 바꾼 후보 4개를 비교해 골랐습니다 (100점 만점).
모든 후보에 벽 질감, 천장 조명, 작품마다 따뜻한 스포트라이트를 같이 넣었습니다.

| 후보 | 분위기 30 | 사진이 돋보임 25 | 가독성 20 | 선호도·트렌드 15 | 밝은 모드와 어울림 10 | 합계 |
|---|---|---|---|---|---|---|
| 이전 (검정 단색) | 9 | 17.5 | 16 | 6 | 9 | 57.5 |
| 딥 틸 + 황동선 | 21 | 15 | 18 | 12 | 6 | 72 |
| **네이비 + 금박 액자** (채택) | **27** | **20** | **18** | **13.5** | 6 | **84.5** |
| 옥스블러드 + 금박 | 24 | 15 | 18 | 9 | 8 | 74 |
| 차콜 + 검정 액자 | 18 | 22.5 | 18 | 9 | 8 | 75.5 |

남색은 여러 나라 조사에서 가장 많이 좋아하는 색 계열이고, 금박 액자와 함께 고전 미술관의 밤 분위기를 냅니다.
글자 대비는 본문 15:1, 보조 글자 7.8:1 입니다. 색은 `assets/css/style.css` 의 `[data-theme="dark"]` 토큰에서 바꿉니다.

### 첫 화면: 시네마

첫 화면은 화면 가득 달빛이 부서지는 밤바다이고, 가운데에 큰 세리프 제목(`SITE.eyebrow`), 그 아래 한 줄(`SITE.headline`),
왼쪽 아래에는 영화 자막처럼 소개(`SITE.tagline`)가 놓입니다. 분류를 고르면 제목이 그 분류의 영어 이름으로 바뀝니다.

- 바다는 영상 파일이 아니라 화면에서 바로 그립니다(WebGL, `assets/js/hero-sea.js`, 약 9KB). 해상도를 낮춰 그리고 필름 입자를 얹어 영상처럼 보이게 했고, 초당 30장입니다. 느린 기기에서는 스스로 해상도를 더 낮춥니다.
- 화면 밖으로 스크롤하거나 탭을 숨기면 멈춥니다. 오른쪽 아래 버튼으로 멈추면 이 브라우저에 기억됩니다. '동작 줄이기'를 켠 사람에게는 멈춘 한 장면만 보입니다.
- 지금 첫 화면은 파도 영상입니다(`SITE.heroVideo`, R2 의 `hero/wave-1.mp4`). 장면은 아래로 갈수록 흐려지며 페이지 바탕과 이어집니다(`.cine-fade`, 어두운 바탕일 때).
- 영상을 바꾸려면 소리 없는 짧은 반복 영상(mp4, H.264)을 R2 의 `hero/` 에 **새 이름으로** 올리고 주소를 적습니다. R2 캐시가 30일이라 같은 이름으로 덮어쓰면 예전 영상이 보일 수 있습니다.
  ```bash
  mkdir -p r2/hero && cp 새영상.mp4 r2/hero/wave-2.mp4
  python tools/r2.py r2/hero/                       # r2/ 는 git 에 올라가지 않는다
  ```
  - `heroVideoPortrait`(선택): 휴대폰처럼 세로로 긴 화면(가로:세로 3:4 이하)에서 받는 영상. 같은 영상의 가운데를 3:4 로 잘라 두면 보이는 부분은 같고 받는 양은 절반쯤입니다.
    `ffmpeg -i wave-2.mp4 -vf "crop=ih*3/4:ih" -an -c:v libx264 -crf 22 -preset slow -movflags +faststart wave-2-portrait.mp4`
  - `heroImage`: 영상의 첫 장면(webp). 영상이 오기 전, 그리고 '동작 줄이기'나 데이터 절약 모드를 켠 사람에게는 이 그림만 보입니다.
  - 반복할 때 끝과 처음이 튀면 끝 1초를 처음 1초와 겹쳐(ffmpeg `xfade`) 이어 붙입니다. `wave-1` 이 그렇게 만든 것입니다.
- 영상 대신 사진 한 장만 쓰려면 `heroVideo` 를 비우고 `SITE.heroImage` 에만 적습니다(아주 천천히 다가가는 효과).
- 글꼴은 셋만 씁니다 (모두 SIL OFL, `assets/fonts/`): 로고·첫 화면 제목은 **Exo 2** 기울인 꼴(SSASSU 각인과 같은 글꼴), 한글은 **IBM Plex Sans KR**, 번호·날짜·경로는 **IBM Plex Mono**.
- 포인트 색은 로고 번개의 노랑(`--volt`) 하나입니다. 잡지·전시 말투(대문자 넓은 자간, "No. 01", 명조 일기장)는 쓰지 않습니다.
- 분류의 영어 이름은 첫 화면 제목 "Light & Logs"에 맞춰 사진 **Light**, 기술 **Logs**, 작업 **Builds**, 일기 **Days** 입니다 (`posts.js`의 `ROOMS`). 글 머리말은 `~/logs 기술`, 목록 번호는 `LOG.006`, 날짜는 `2026-12-04`.
- 분류 화면(`?room=`)은 첫 화면 영상·큰 제목 없이 머리말 아래 얇은 줄 하나만 둡니다. 영상도 받지 않습니다.
- 오른쪽 위 **Menu** 를 누르면 화면 가득 큰 메뉴가 열립니다. 밝기 전환, RSS, GitHub 도 여기 있습니다. Esc 로 닫고, 열려 있는 동안 뒤 화면에는 초점이 가지 않습니다.
- 시네마는 처음에 늘 어두운 화면으로 열리고, 메뉴에서 밝게 바꾸면 이 브라우저에 기억됩니다 (첫 화면 장면은 밝게 해도 어둡게 둡니다).

### 첫 화면에 GIF 배너 넣기

GIF 는 무겁고 멈출 수 없어서, 같은 움직임의 mp4 영상으로 바꿔 넣습니다(보통 GIF 의 1/5~1/20 크기).

```bash
python3 tools/hero_gif.py 배너.gif            # 보통 GIF
python3 tools/hero_gif.py 배너.gif --pixel    # 도트 그림: 정수 배로만 키워 또렷하게
python3 tools/hero_gif.py 배너.gif --raw      # 배경을 어둡게 누르지 않고 원래 색 그대로
```

- `assets/video/hero.mp4`(영상)와 `assets/images/hero-poster.webp`(첫 장면)를 만들고, `site.js` 의 `SITE.heroVideo`, `heroImage`, `heroPixel`, `heroDim` 을 알아서 채웁니다.
- 프레임마다 다른 GIF 시간 간격을 그대로 지키고, 투명한 곳은 사이트 바탕색으로 채웁니다.
- 오른쪽 아래 버튼으로 멈출 수 있고, 화면 밖이면 멈춥니다. '동작 줄이기'를 켠 사람에게는 첫 장면만 보입니다.
- 화면 크기에 맞춰 꽉 채우므로(가장자리가 조금 잘릴 수 있음) 가운데에 중요한 것을 두세요. 가운데에는 큰 제목이 얹힙니다.
- 밤바다로 되돌리려면 `heroVideo`, `heroImage` 를 비웁니다. ffmpeg 가 필요합니다(맥: `brew install ffmpeg`).

### 로고와 퍼스나콘

로고는 Claude Design 프로젝트 'SSASSU · Logo Revision'(번개 꼬리와 방사능 마크가 있는 쥐)의 좌표를 그대로 옮겨 SVG 로 다시 그린 것입니다.
워드마크 글자(Inter Italic 600)도 도형으로 바꿔서 글꼴 없이 어디서나 똑같이 보입니다. 파일은 `assets/images/brand/` 에 있습니다.

| 파일 | 쓰는 곳 |
|---|---|
| `ssassu-mark-light.svg` / `-dark.svg` | 쥐만 (투명 배경). 머리말 로고 |
| `ssassu-personacon-light.svg` / `-dark.svg` | W3 퍼스나콘 (정사각형, 쥐 + SSASSU). 소개 페이지 맨 위 |
| `assets/images/favicon.svg` | 브라우저 탭: 쥐가 왼쪽에서 고개를 내민 장면 |
| `assets/images/apple-touch-icon.png` | 아이폰 홈 화면 (퍼스나콘 어두운 판, 180×180) |

`-light` 는 밝은 바탕용(검은 쥐), `-dark` 는 어두운 바탕용(흰 쥐)입니다. 사이트가 바탕에 맞춰 알아서 바꿔 끼웁니다.
첫 화면 위 머리말과 전체 메뉴는 늘 어두운 쪽입니다. 쥐 그림은 몸통이 그림 높이 가운데 오도록 위에 여백을 두었습니다(글자 옆에 놓으면 몸통이 글줄 가운데 오게).

바꾸려면 `assets/js/site.js` 맨 위 `SITE` 의 경로를 고칩니다. 비우면 S 마크만 나옵니다.

```js
logo: "assets/images/brand/ssassu-mark-light.svg",     // 머리말 로고 (밝은 바탕용)
logoDark: "assets/images/brand/ssassu-mark-dark.svg",  // 어두운 바탕용 (없으면 비움)
logoColor: true,   // 짝 없이 한 장만 쓸 때 false 면 한 가지 색 로고로 보고 글자색으로 칠함
logoText: false,   // 로고 그림 안에 이름 글자가 있으면 true (옆의 이름 글자를 숨김)
profile: "...", profileDark: "...",   // 퍼스나콘: 소개 페이지 맨 위
avatar: "", avatarDark: "",           // 이름 옆 작은 그림 (꼬리말, 글 끝 서명). 지금은 비워 둠
avatarPixel: false, // 도트로 찍은 작은 그림이면 true (정수 배로만 키워 또렷하게)
```

- 크기는 `assets/css/style.css` '11. 로고·퍼스나콘' 에서 바꿉니다: 머리말 `--logo-h`, 꼬리말 `.persona--footer`, 서명 `.persona--sign`, 소개 `.persona--large` 의 `--persona-h`.
- 파일 이름이 틀리거나 파일이 없으면 그 그림만 빠집니다. 짝이 남으면 짝을 쓰고, 로고가 다 빠지면 S 마크로 돌아갑니다.

### 메뉴 뒤 바다 (다른 스타일)

Warm Salon / White Cube / Luminous 스타일에서는 메뉴 뒤에 CSS 로 그린 바다가 있습니다. 밝은 모드는 해 뜨는 새벽 바다, 어두운 모드는 별과 달이 뜬 밤바다이고,
페이지 바탕이 모래사장이 되어 파도가 밀려왔다 빠집니다. 첫 화면은 크게, 다른 페이지는 낮게 그립니다.

2027 웹 디자인 트렌드 자료를 보고 GIF/동영상 대신 CSS 로 그렸습니다.

- 트렌드 자료들은 자동 재생 동영상 배경과 무거운 3D 첫 화면을 피할 것으로 꼽습니다. 대신 조용하고 의미 있는 움직임, 브라우저 기본 기능(CSS)으로 만든 모션, 질감(grain), 큰 글자를 권합니다.
- GIF 는 같은 장면도 수 MB 이고, 256색이라 노을이 계단처럼 끊기며, 어두운 모드를 따라가지 못합니다.
- 이 바다는 약 7KB 이고, 화면 크기와 관계없이 선명합니다. 움직이는 동안 브라우저가 레이아웃이나 스타일을 다시 계산하지 않습니다(측정값 0회).
- 움직임이 계속되는 요소에는 멈춤 버튼을 둡니다(WCAG 2.2.2). 오른쪽 아래 버튼으로 멈추면 이 브라우저에 기억됩니다.
- 기기에서 '동작 줄이기'를 켠 사람에게는 멈춘 그림만 보이고, 화면 밖으로 스크롤하면 파도가 멈춥니다.
- 바다 위 글자도 대비 4.5:1 이상입니다.

### 부드러운 스크롤

마우스 휠로 내릴 때 뚝뚝 끊기지 않고 미끄러지듯 움직입니다. [Lenis](https://github.com/darkroomengineering/lenis) 1.3.30 (MIT)을 씁니다.
2027 트렌드 자료에서 가장 빠르게 늘어난 기술이고, 수상작 홈페이지의 66% 가 씁니다.

- 휴대폰·태블릿은 원래 손가락 스크롤이 이미 부드러워서, 라이브러리를 아예 불러오지 않습니다.
- 기기에서 '동작 줄이기'를 켠 사람도 불러오지 않습니다.
- 코드 블록처럼 안에서 스크롤되는 곳, 사진 크게 보기 안에서는 원래 스크롤입니다. 사진을 크게 보는 동안 뒤 페이지는 움직이지 않습니다.
- 목차·본문 건너뛰기 링크는 브라우저 기본 동작이라 키보드 초점도 제대로 옮겨 갑니다.
- 파일은 `assets/js/vendor/lenis.min.js` 에 두고 이 사이트에서 불러옵니다 (외부 서버 없음, 압축 시 약 6KB).
- 미끄러지는 정도는 `lerp` 값으로 바꿉니다: 0.05 아주 미끄러움 ~ 0.1 (지금) ~ 0.2 거의 원래대로.

## 보안 메모

- 모든 페이지에 Content-Security-Policy 가 걸려 있어 이 사이트의 파일 말고는 스크립트가 실행되지 않습니다.
  인라인 스크립트도 없습니다. 댓글·통계 같은 외부 서비스를 붙이려면 그 주소를 CSP에 추가해야 합니다
  (`tools/page.py` 의 `CSP` 와 각 HTML 파일).
- 화면에 넣는 텍스트는 모두 이스케이프(`Site.esc`)를 거칩니다. 새 기능을 만들 때도 같은 함수를 쓰세요.
- 폰트(Exo 2, IBM Plex Sans KR, IBM Plex Mono 등, OFL)는 사이트에 직접 포함되어 있어 외부 폰트 서버로 요청하지 않습니다.
- 저장소와 커밋 히스토리는 전부 공개입니다. 비밀번호, API 키, 개인정보는 커밋하지 마세요.
  R2 설정 파일 `.r2.env` 와 사진 사본 폴더 `r2/` 는 `.gitignore` 에 들어 있습니다.
- R2 의 사진은 `img-src https:` 로 허용되어 CSP 를 바꿀 필요가 없습니다. 영상은 `media-src` 에 이 사이트와 `https://img.ssassu.com` 만 허용되어 있습니다.
