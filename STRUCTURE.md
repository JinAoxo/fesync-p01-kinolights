# FE::SYNC-p01-Kinolights 폴더 구조

모든 팀원이 같은 구조에서 작업하고, 경로 오류와 파일명 충돌을 줄이기 위한 기준이다.

## 1. 폴더 구조

```
ottpick
┣ css
┃ ┣ common.css        // 공통 스타일 (header, footer, font, color)
┃ ┣ main.css          // 메인
┃ ┣ list.css          // 콘텐츠 목록
┃ ┣ detail.css        // 작품 상세
┃ ┗ mypage.css        // 마이페이지
┣ images
┃ ┣ common            // 로고, 아이콘
┃ ┣ posters           // 작품 포스터
┃ ┗ ott               // OTT 로고
┣ pages
┃ ┣ list.html         // 콘텐츠 목록
┃ ┣ detail.html       // 작품 상세
┃ ┗ mypage.html       // 마이페이지
┣ index.html          // 메인 페이지
┣ .gitignore          // 커밋하지 않을 파일 목록
┣ README.md           // 프로젝트 소개
┣ CONTRIBUTING.md     // 협업 규칙
┗ STRUCTURE.md        // 폴더 구조 (이 문서)
```

- 메인 페이지 `index.html`은 최상위에, 나머지 페이지는 `pages/`에 둔다
- 페이지가 추가되면 `pages/`에 HTML을, `css/`에 같은 이름의 CSS를 만든다
- 폴더를 새로 만들거나 구조를 바꿀 때는 단톡 합의 후 이 문서를 같이 고친다

## 2. 파일별 역할

### 2-1. HTML

| 파일 | 페이지 | 연결 CSS |
| --- | --- | --- |
| index.html | 메인 | common.css, main.css |
| pages/list.html | 콘텐츠 목록 | common.css, list.css |
| pages/detail.html | 작품 상세 | common.css, detail.css |
| pages/mypage.html | 마이페이지 | common.css, mypage.css |

### 2-2. CSS

| 파일 | 역할 | 관리 |
| --- | --- | --- |
| common.css | 기본 스타일 초기화, 색상·폰트 변수, header, footer 등 모든 페이지 공통 스타일 | A그룹 |
| 페이지별 CSS | 그 페이지에서만 쓰는 스타일 | 페이지 담당자 |

- 모든 HTML은 `common.css`를 먼저, 페이지 CSS를 나중에 연결한다
- 색상과 폰트는 `common.css`에 정한 값을 쓰고, 페이지 CSS에서 새로 만들지 않는다
- 여러 페이지에서 쓰는 스타일이 생기면 단톡 합의 후 `common.css`로 옮긴다

### 2-3. 이미지

| 폴더 | 넣는 파일 | 예시 |
| --- | --- | --- |
| images/common | 로고, 아이콘 | logo.svg, icon-search.svg |
| images/posters | 작품 포스터 | poster-movie-title.jpg |
| images/ott | OTT 로고 | netflix.svg, tving.svg |

## 3. 이름 규칙

- 파일·폴더 이름은 영어 소문자로, 띄어쓰기 대신 `-`를 쓴다
- 한글, 띄어쓰기, `_` 같은 특수문자는 쓰지 않는다
- 페이지의 HTML과 CSS는 같은 이름으로 만든다 (`detail.html` ↔ `detail.css`)
- 문서 파일만 대문자로 쓴다 (`README.md`, `CONTRIBUTING.md`, `STRUCTURE.md`)

| 구분 | 좋은 예 | 나쁜 예 |
| --- | --- | --- |
| HTML | detail.html | Detail.html |
| CSS | detail.css | detail_style.css |
| 이미지 | poster-parasite.jpg | 기생충 포스터.jpg |
| 폴더 | posters | Posters, 포스터 |

## 4. 경로 규칙

- 항상 상대 경로를 쓰고, `/Users/...` 같은 내 컴퓨터 경로는 쓰지 않는다
- 파일 위치에 따라 경로 앞부분이 달라진다

| 파일 위치 | CSS 연결 | 이미지 연결 |
| --- | --- | --- |
| index.html (최상위) | `css/common.css` | `images/posters/...` |
| pages/ 안 HTML | `../css/common.css` | `../images/posters/...` |
| css/ 안 CSS | - | `../images/common/...` |

- 메인에서 다른 페이지로 갈 때는 `pages/detail.html`, pages/ 안에서 메인으로 갈 때는 `../index.html`로 쓴다
- 파일 이름이나 위치를 바꾸면 그 파일을 연결한 경로를 전부 확인한다

## 5. 파일 관리 규칙

- 내가 담당한 페이지의 HTML, CSS만 수정한다
- `common.css`와 공통 header, footer는 단톡 합의 후 별도 PR로 수정한다
- 같은 이미지를 여러 폴더에 중복으로 넣지 않는다
- 이미지는 저작권과 이용 조건을 확인하고, 너무 큰 파일은 줄여서 넣는다
- Merge 후 페이지 이동, 이미지, CSS가 정상 작동하는지 확인한다

Git 사용 규칙은 [CONTRIBUTING.md](./CONTRIBUTING.md)를 확인
