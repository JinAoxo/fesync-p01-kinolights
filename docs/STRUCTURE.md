# 프로젝트 구조 (Project Structure)

FE::SYNC 1차 프로젝트의 디렉토리 구성 및 파일 관리 기준입니다.

## 1. 디렉토리 구조

```text
fesync-p01-kinolights/
├── .vscode/                 # 개인 개발 환경 (Git 제외)
│   └── settings.json
├── assets/                  # 전체 공통 리소스
│   ├── css/
│   │   ├── style.css        # 전체 공통 CSS 연결
│   │   ├── reset.css
│   │   └── common.css
│   ├── images/
│   │   ├── common/          # 전체 공통 이미지
│   │   ├── user/            # 사용자 전용 이미지
│   │   └── admin/           # 관리자 전용 이미지
│   └── fonts/
├── user/                    # 사용자 화면
│   ├── _include/            # 공통 HTML 원본
│   │   ├── header.html
│   │   └── footer.html
│   ├── css/
│   │   ├── style.css
│   │   ├── variables.css
│   │   ├── common.css
│   │   ├── components.css
│   │   ├── main.css
│   │   ├── ranking.css
│   │   ├── explore.css
│   │   ├── detail.css
│   │   └── collection.css
│   ├── pages/
│   │   ├── ranking.html
│   │   ├── explore.html
│   │   ├── detail.html
│   │   └── collection.html
│   └── index.html
├── admin/                   # 관리자 화면
│   ├── _include/            # 공통 HTML 원본
│   │   ├── header.html
│   │   └── sidebar.html
│   ├── css/
│   │   ├── style.css
│   │   ├── variables.css
│   │   ├── common.css
│   │   ├── components.css
│   │   ├── dashboard.css
│   │   └── contents.css
│   ├── pages/
│   │   ├── contents.html
│   │   └── contents-form.html
│   └── index.html
├── templates/               # 전체 페이지 작업용 HTML 템플릿
│   ├── user.html
│   └── admin.html
├── docs/
│   ├── SETUP.md
│   ├── STRUCTURE.md
│   ├── CONVENTION.md
│   └── DESIGN.md
├── .gitignore
├── CONTRIBUTING.md
├── README.md
├── index.html               # 프로젝트 진입 페이지
└── style-guide.html         # 공통 UI 확인 페이지
```

> 세부 페이지명 및 공통 HTML 구성은 사이트맵과 레이아웃 확정 후 조정합니다. 문서 위치는 제안 구조이며 기존 문서는 팀 협의 후 이동합니다.

## 2. 공통 HTML 및 CSS 관리

| 파일 및 경로            | 역할                                                     |
| ----------------------- | -------------------------------------------------------- |
| 영역별 `_include/`      | 헤더, 푸터, 사이드바 등 공통 HTML 원본                   |
| `templates/`            | 공통 영역과 기본 문서 구조를 포함한 페이지 작업용 템플릿 |
| `assets/css/reset.css`  | 브라우저 기본 스타일 초기화                              |
| `assets/css/common.css` | 전체 공통 폰트, 접근성 및 유틸리티                       |
| 영역별 `variables.css`  | 테마별 CSS 변수                                          |
| 영역별 `common.css`     | 공통 레이아웃 및 스타일                                  |
| 영역별 `components.css` | 버튼, 카드, 입력폼 등 공통 UI                            |
| `style.css`             | CSS 통합 연결 전용                                       |
| 페이지별 CSS            | 개별 페이지 전용 스타일                                  |

사용자(Dark Theme)와 관리자(Light Theme)의 스타일은 각 영역에서 독립적으로 관리합니다.

### 공통 HTML 사용

- `_include/`는 공통 HTML 원본 관리용이며, 자동 include 기능은 사용하지 않습니다.
- 공통 HTML을 템플릿 및 개별 페이지에 복사하여 사용합니다. 수정 시 관련 페이지에도 반영합니다.
- 공통 영역의 스타일은 각 영역의 `css/common.css`에서 관리합니다.

### CSS 통합 연결

`assets/css/style.css`

```css
@charset "utf-8";

@import url("reset.css");
@import url("common.css");
```

`user/css/style.css`, `admin/css/style.css` (동일한 연결 구조)

```css
@charset "utf-8";

/* 전체 공통 스타일 */
@import url("../../assets/css/style.css");

/* 영역별 공통 스타일 */
@import url("variables.css");
@import url("common.css");
@import url("components.css");
```

HTML에서는 영역별 `style.css`와 필요한 페이지별 CSS만 연결합니다.

```html
<!-- user/pages/ranking.html -->
<link rel="stylesheet" href="../css/style.css" />
<link rel="stylesheet" href="../css/ranking.css" />
```

## 3. 리소스 관리

```text
assets/images/
├── common/
│   ├── logo.svg
│   └── poster/
├── user/
│   └── banner/
└── admin/
    └── icons/
```

- `common/`: 공통 로고, 작품 포스터, OTT 플랫폼 로고 등 양쪽에서 사용하는 이미지
- `user/`: 사용자 전용 배너 및 이미지
- `admin/`: 관리자 전용 아이콘 및 이미지
- 하위 폴더와 파일명은 배치 예시이며, 이미지 수량과 용도에 따라 추가합니다.
- 이미지 파일명은 [CONVENTION.md](./CONVENTION.md)의 네이밍 규칙을 따릅니다.
- 동일한 리소스는 중복 저장하지 않고, 폰트는 `assets/fonts/`에서 관리합니다.
- 리소스 사용 권한 및 출처를 확인하고 불필요한 임시 파일은 업로드하지 않습니다.
- 파일명과 경로의 대소문자를 일치시키고 상대 경로를 사용합니다. HTML의 이미지 경로는 해당 HTML 위치를, CSS의 `@import`, `url()`은 해당 CSS 파일 위치를 기준으로 합니다.

```html
<!-- user/pages/ranking.html 이미지 연결 예시 -->
<img src="../../assets/images/common/logo.svg" alt="키노라이츠" />
```

## 4. 작업 및 관리 기준

| 작업 범위                  | 담당            |
| -------------------------- | --------------- |
| 공통 HTML, CSS 및 UI       | A그룹           |
| 디렉토리 구조 및 개발 환경 | B그룹           |
| HTML 템플릿                | A·B그룹 협의    |
| 개별 HTML 및 페이지별 CSS  | 페이지별 담당자 |
| 공통 리소스                | 팀 전체         |

- 개별 페이지는 공통 템플릿을 복사하고 저장 위치에 맞게 상대 경로를 조정합니다.
- 공통 파일 수정 및 구조 변경은 담당 그룹과 협의하고 관련 파일과 문서를 함께 수정합니다.

> 현재 프로젝트에서는 SCSS, JavaScript, Node.js 및 빌드 도구를 사용하지 않습니다. 빈 디렉토리는 Git에서 추적되지 않습니다.
