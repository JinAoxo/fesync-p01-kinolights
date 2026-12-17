# Coding Convention

FE::SYNC 1차 프로젝트의 HTML/CSS 작성 및 네이밍 규칙입니다.

## 1. HTML Coding Convention

| 구분          | 작성 규칙                                   | 예시                           |
| ------------- | ------------------------------------------- | ------------------------------ |
| 문서 구조     | HTML5 표준 문서 구조 준수                   | `<!DOCTYPE html>`              |
| 태그 및 속성  | 영문 소문자 사용                            | `<div class="">`               |
| 들여쓰기      | Tab 사용, 표시 간격 2칸                     | Tab Size: 2                    |
| 속성값        | 큰따옴표 사용                               | `class="container"`            |
| 클래스명      | 영문 소문자 및 하이픈 사용                  | `product-list`                 |
| ID명          | 영문 소문자 및 하이픈 사용, 최소한으로 사용 | `product-detail`               |
| 시맨틱 태그   | 콘텐츠의 의미와 역할에 맞게 사용            | `header`, `nav`, `main`        |
| 빈 요소       | 닫는 슬래시 미포함 (팀 포맷 규칙)           | `<br>`, `<img>`, `<input>`     |
| 인라인 스타일 | 미사용                                      | `style="color: red"`           |
| 표현용 속성   | CSS로 대체 가능한 표현용 속성 미사용        | `border="1"`, `align="center"` |
| 줄바꿈        | 디자인 목적의 `<br>` 미사용                 | CSS로 여백 및 배치 처리        |
| 웹 접근성     | 요소별 접근성 및 의미 구조 고려             | `alt`, `label`, `scope`        |
| 주석          | 주요 영역 및 필요한 설명에 작성             | `<!-- 상품 목록 -->`           |

> `img`의 `width`, `height`처럼 표준에서 허용되며 레이아웃 안정성에 도움이 되는 속성은 예외로 합니다.

## 2. CSS Coding Convention

### 2-1. 선택자 사용 규칙

| 구분          | 작성 규칙                                                                   | 예시                     |
| ------------- | --------------------------------------------------------------------------- | ------------------------ |
| 전체 선택자   | 초기화 및 공통 설정 목적으로 제한                                           | `* { margin: 0; }`       |
| 태그 선택자   | 공통 초기화를 제외하고 전역 영향 최소화, 가급적 기준 클래스 하위 1뎁스 이내 | `.menu > li`             |
| 클래스 선택자 | 반복 요소 또는 특정 요소·영역 식별에 사용                                   | `.btn`, `.product-list`  |
| ID 선택자     | 최소한으로 사용하며 스타일링 목적의 사용 지양                               | `#user-id`               |
| 선택자 깊이   | 기준점으로부터 3뎁스 이상 사용 지양                                         | `.menu > li > a`         |
| 결합 선택자   | `>`, `+`, `~` 앞뒤 공백 없이 작성 권장 (필수 아님)                          | `li+li`                  |
| 그룹 선택자   | 동일한 스타일 적용 시 활용                                                  | `header, footer`         |
| 속성 선택자   | 특정 속성이나 속성값 기준으로 선택                                          | `input[type="text"]`     |
| 가상 클래스   | 요소의 상태 및 구조에 따라 활용                                             | `:hover`, `:nth-child()` |
| 가상 요소     | 장식 및 보조 표현에 활용                                                    | `::before`, `::after`    |

#### 선택자 깊이 기준

```text
.menu  →  ul    →  li    →  a
기준점     1뎁스    2뎁스    3뎁스
```

```css
/* 권장: 기준점 하위 2뎁스 이내 */
.menu > li > a {
	color: #333;
}

/* 지양: 기준점 하위 3뎁스 이상 */
.menu > ul > li > a {
	color: #333;
}
```

### 2-2. 코드 작성 규칙

| 구분          | 작성 규칙                                           | 예시                               |
| ------------- | --------------------------------------------------- | ---------------------------------- |
| 들여쓰기      | Tab 사용, 표시 간격 2칸                             | Tab Size: 2                        |
| 네이밍        | 영문 소문자 및 하이픈 사용                          | `.main-menu`                       |
| 중괄호        | 선택자와 여는 중괄호 사이 공백 1칸                  | `.menu {`                          |
| 속성값        | 콜론 뒤 공백 1칸                                    | `width: 100px;`                    |
| 세미콜론      | 마지막 속성에도 세미콜론 작성                       | `color: red;`                      |
| 그룹 선택자   | 쉼표를 기준으로 줄바꿈                              | `header,` 다음 줄 `footer`         |
| 단위          | 길이 속성의 값이 0인 경우 단위 생략                 | `margin: 0;`                       |
| 소수점        | 필요한 경우 사용 허용                               | `margin: 17.5px;`                  |
| 중복 선언     | 동일한 스타일은 공통 스타일로 통합                  | `header, footer`                   |
| 단축 속성     | 불필요한 속성 초기화가 발생하지 않는 경우 활용      | `margin: 10px 0;`                  |
| 인라인 스타일 | 미사용                                              | HTML의 `style` 속성                |
| `!important`  | 원칙적으로 미사용, 불가피한 경우 팀 내 공유 후 사용 | `display: none !important;`        |
| 주석          | 주요 레이아웃 및 컴포넌트 단위로 작성               | `/* Header */`                     |
| 미사용 코드   | 불필요한 코드 및 테스트용 코드 제거                 | 미사용 선택자, 주석 처리된 코드 등 |

### 2-3. CSS 속성 작성 순서 (notion 참조)

- 전체 레이아웃에 영향을 주는 속성부터 세부 디자인 및 효과 순으로 작성합니다.
- 표에 없는 속성은 관련 속성 그룹에 포함합니다.
- 관련 속성은 연속하여 작성하고, 큰 속성 그룹 사이에는 빈 줄을 사용합니다.

| 순서 | 구분                  | 관련 속성                                                                                                                                                                                           |
| ---- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01   | 레이아웃 및 배치      | `display`, `position`, `top`, `right`, `bottom`, `left`, `inset`, `z-index`, `float`, `clear`, `vertical-align`                                                                                     |
| 02   | 내부 레이아웃 및 정렬 | `flex`, `flex-direction`, `flex-wrap`, `grid`, `grid-template`, `align-items`, `justify-content`, `gap`, `order`                                                                                    |
| 03   | 크기 및 박스 모델     | `box-sizing`, `width`, `min-width`, `max-width`, `height`, `min-height`, `max-height`, `aspect-ratio`                                                                                               |
| 04   | 여백                  | `margin`, `padding` 및 방향별 속성                                                                                                                                                                  |
| 05   | 영역 및 콘텐츠 제어   | `overflow`, `overflow-x`, `overflow-y`, `object-fit`, `object-position`, `resize`                                                                                                                   |
| 06   | 배경                  | `background`, `background-color`, `background-image`, `background-repeat`, `background-position`, `background-size`, `background-attachment`                                                        |
| 07   | 테두리                | `border`, `border-width`, `border-style`, `border-color`, `border-radius`, `outline`                                                                                                                |
| 08   | 폰트                  | `font`, `font-family`, `font-size`, `font-weight`, `font-style`, `line-height`                                                                                                                      |
| 09   | 텍스트 및 콘텐츠 표현 | `text-align`, `text-decoration`, `text-indent`, `text-transform`, `text-overflow`, `letter-spacing`, `word-spacing`, `white-space`, `word-break`, `overflow-wrap`, `color`, `list-style`, `content` |
| 10   | 시각적 효과           | `visibility`, `opacity`, `box-shadow`, `text-shadow`, `filter`, `clip-path`                                                                                                                         |
| 11   | 사용자 인터랙션       | `cursor`, `pointer-events`, `user-select`, `touch-action`, `scroll-behavior`                                                                                                                        |
| 12   | 변형 및 애니메이션    | `transform`, `transform-origin`, `transition`, `animation` 및 관련 속성                                                                                                                             |

```css
.product-item {
	display: inline-block;
	position: relative;
	vertical-align: top;
	box-sizing: border-box;
	width: 200px;
	height: 100px;
	margin: 10px;
	padding: 15px;
	overflow: hidden;

	background-color: #fff;
	border: 1px solid #ddd;
	border-radius: 5px;

	font-size: 16px;
	font-weight: bold;
	line-height: 1.5;
	text-align: center;
	color: #333;

	opacity: 0.8;
	cursor: pointer;
	transition: opacity 0.3s;
}
```

## 3. Naming Convention

- 파일 및 디렉토리명은 영문 소문자를 기본으로 하며, 여러 단어는 하이픈(`-`)으로 구분합니다.
- 공백 및 한글 파일명은 사용하지 않습니다.
- 파일의 역할과 용도를 파악할 수 있는 이름을 사용합니다.
- 기존 공통 파일명, `_include/`, 대문자 문서명은 프로젝트 구조에 따른 예외입니다.

| 구분       | 예시                          |
| ---------- | ----------------------------- |
| HTML       | `contents-form.html`          |
| CSS        | `contents-form.css`           |
| 디렉토리   | `pages/`, `_include/`         |
| 로고       | `logo.svg`                    |
| 아이콘     | `icon-search.svg`             |
| 포스터     | `img-poster-movie-title.webp` |
| 배너       | `img-banner-main-01.webp`     |
| OTT 플랫폼 | `icon-platform-netflix.svg`   |

> 이미지 파일명 예시는 권장 형식이며, 저장 위치 및 분류 기준은 `STRUCTURE.md`를 따릅니다.

### 3-1. 공통 클래스 네이밍

- 자주 사용하는 UI 요소는 공통 접두어(Prefix)를 사용하여 명칭을 통일합니다.
- 클래스명은 `접두어-역할` 또는 `접두어-용도` 형식으로 작성합니다.
- 아래 목록은 필수 생성 대상이 아닌 클래스 네이밍 기준입니다.

| 구분      | 명칭    | 접두어    | 작성 예시                       |
| --------- | ------- | --------- | ------------------------------- |
| 버튼      | Button  | `btn-`    | `.btn-primary`, `.btn-search`   |
| 아이콘    | Icon    | `icon-`   | `.icon-search`, `.icon-close`   |
| 이미지    | Image   | `img-`    | `.img-poster`, `.img-logo`      |
| 제목      | Title   | `title-`  | `.title-main`, `.title-section` |
| 텍스트    | Text    | `text-`   | `.text-desc`, `.text-error`     |
| 목록      | List    | `list-`   | `.list-movie`, `.list-ranking`  |
| 카드      | Card    | `card-`   | `.card-movie`, `.card-ranking`  |
| 배너      | Banner  | `banner-` | `.banner-main`, `.banner-event` |
| 입력 필드 | Input   | `input-`  | `.input-search`, `.input-text`  |
| 폼        | Form    | `form-`   | `.form-login`, `.form-search`   |
| 테이블    | Table   | `table-`  | `.table-list`, `.table-detail`  |
| 배지      | Badge   | `badge-`  | `.badge-new`, `.badge-rank`     |
| 탭        | Tab     | `tab-`    | `.tab-menu`, `.tab-content`     |
| 모달      | Modal   | `modal-`  | `.modal-alert`, `.modal-detail` |
| 그룹      | Group   | `group-`  | `.group-btn`, `.group-input`    |
| 래퍼      | Wrapper | `wrap-`   | `.wrap-content`, `.wrap-search` |
| 영역      | Area    | `area-`   | `.area-search`, `.area-filter`  |
| 박스      | Box     | `box-`    | `.box-info`, `.box-filter`      |

> ※ `.btn`, `.card` 등 접두어 자체를 기본 클래스로 사용할 수 있습니다.
> ※ `header`, `footer`, `sidebar`, `container` 등 역할이 명확한 레이아웃 클래스는 접두어를 강제하지 않습니다.
