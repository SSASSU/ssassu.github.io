# 글쓰기 안내

미술관처럼 글 한 편을 작품 한 점으로 벽에 겁니다. 전시관은 네 곳입니다.

| 전시관 | 목록 파일 | 페이지 | 특징 |
|---|---|---|---|
| **공작관** | `assets/js/works.js` | `works/<slug>.html` | 대표 사진, 재료·도구 라벨, 만드는 과정, 완성 사진 |
| **사진관** | `assets/js/posts.js` (`type: "photo"`) 또는 `assets/js/gallery.js` | `posts/<slug>.html` 또는 페이지 없음 | 액자 전시, 사진 크게 보기(← → 로 넘기기). 사진 한 장은 글 없이도 걸 수 있음 |
| **기술관** | `assets/js/posts.js` (`type: "tech"`) | `posts/<slug>.html` | 읽는 시간, 자동 목차, 코드 복사, 강조 상자, 표 |
| **일기관** | `assets/js/posts.js` (`type: "diary"`) | `posts/<slug>.html` | 큰 날짜 표지, 날씨·기분, 종이 질감 |

메인 전시실에서는 전시관 탭, 검색(`/` 키, `#태그`), 해시태그 목록으로 작품을 찾습니다.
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

**공작**: JSON 하나에 정보와 사진 경로를 적고 실행합니다. 사진 변환부터 페이지 생성, 목록 등록까지 한 번에 됩니다.

```bash
python tools/new_work.py 작품.json
```

JSON 형식은 `tools/new_work.py` 맨 위 설명에 있습니다.

**사진 한 장만 걸기**: 변환하면 `assets/js/gallery.js` 에 붙여 넣을 줄을 출력해 줍니다.

```bash
python tools/prepare_photo.py ~/Pictures/원본.jpg
```

모든 사진은 올리기 전에 이 도구를 거치세요. 위치(GPS) 같은 메타데이터를 지우고, 회전을 바로잡고, WebP로 줄여 줍니다.

## 직접 만들기

1. `templates/` 에서 종류에 맞는 파일(`tech`, `photo`, `diary`, `works`)을 `posts/` (공작은 `works/`) 로 복사합니다.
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
| 전시관 이름·소개·순서 | `assets/js/posts.js` 의 `ROOMS` |
| 디자인 스타일 | `assets/js/theme-init.js` 의 `STYLE` |
| 이미지 CDN | `assets/js/gallery.js` 의 `GALLERY_CONFIG` |
| 색, 여백, 글꼴 | `assets/css/style.css` 맨 위 디자인 토큰 |

### 디자인 스타일 3종

기본값은 평가에서 가장 높은 점수를 받은 **Warm Salon** 입니다.
주소 뒤에 `?style=cube` 처럼 붙이면 내 브라우저에서만 미리 볼 수 있고, `?style=reset` 으로 되돌립니다.

| 스타일 | 느낌 | 점수 |
|---|---|---|
| `salon` **Warm Salon** (기본) | 따뜻한 벽, 원목 액자와 매트, 세리프 제목, 어두운 전시실의 조명 | **53** / 60 |
| `luminous` Luminous | 2027 트렌드: 아주 큰 굵은 글자, 높은 대비, Luminous Blue, 액자 없음 | 45 / 60 |
| `cube` White Cube | 현대미술관의 흰 벽, 얇은 검은 액자, 산세리프 | 44 / 60 |

평가 기준(각 10점): 미술관 컨셉 적합도, 가독성·접근성, 글 종류별 표현력, 2026~27 트렌드 부합도,
오래 봐도 질리지 않는지, 다크 모드 완성도. 세 스타일 모두 글자 명암 대비가 밝은·어두운 모드 모두 WCAG AA(4.5:1) 이상입니다.

## 보안 메모

- 모든 페이지에 Content-Security-Policy 가 걸려 있어 이 사이트의 파일 말고는 스크립트가 실행되지 않습니다.
  인라인 스크립트도 없습니다. 댓글·통계 같은 외부 서비스를 붙이려면 그 주소를 CSP에 추가해야 합니다
  (`tools/page.py` 의 `CSP` 와 각 HTML 파일).
- 화면에 넣는 텍스트는 모두 이스케이프(`Site.esc`)를 거칩니다. 새 기능을 만들 때도 같은 함수를 쓰세요.
- 폰트(Pretendard Variable, Noto Serif KR, OFL)는 사이트에 직접 포함되어 있어 외부 폰트 서버로 요청하지 않습니다.
- 저장소와 커밋 히스토리는 전부 공개입니다. 비밀번호, API 키, 개인정보는 커밋하지 마세요.
