# ottpick 협업 규칙

## 1. 브랜치 규칙
- 완성본: `main`
- 이름 규칙: `태그/작업-내용` (영어 소문자, 띄어쓰기 대신 `-`)

| 태그 | 언제 | 예시 |
| --- | --- | --- |
| feat | 기능 제작 | feat/main-banner |
| fix | 디버깅 | fix/list-image-size |
| style | 코드 정리 | style/detail-font |
| docs | 문서 수정 | docs/readme |
| chore | 이미지 추가 | chore/add-posters |

## 2. 커밋 메시지 규칙
- `태그: 작업 내용` (브랜치와 같은 태그)
- 예: `feat: 메인 배너 추가`

## 3. 업로드 규칙
- 코드 작업한 날은 하루 1회 이상 내 브랜치에 Commit + Push 한다
- 미완성 작업은 커밋 메시지 끝에 `(작업 중)`을 붙인다
- Push 후 단톡에 한 줄로 남긴다
- main 브랜치에는 직접 Commit, Push 하지 않는다

## 4. Pull Request 규칙
- 작업 하나가 끝나면 PR을 올린다
- 제목은 커밋 메시지 형식, 내용은 한두 줄 + 화면 캡처
- 같은 그룹 팀원 1명이 확인 후 Approve 한다
  - 화면이 깨지지 않았는지
  - 담당 외 파일이나 common.css를 수정하지 않았는지
- Approve 후 PR 올린 본인이 Merge 하고 브랜치를 삭제한다
- Merge 후 단톡에 알리고, 팀원 전체가 main을 Pull 한다

## 5. 충돌·오류 규칙
- 충돌이나 오류가 발생하면 팀원에게 즉시 상황을 전달한다
- 합의 없이 하지 않는다: Force push, Reset/Discard, Resolve Using Mine/Theirs, 폴더 지우고 다시 Clone, 남의 브랜치 수정·삭제

## 6. 작업 순서

| 순서 | 할 일 | 누가 | 언제 |
| --- | --- | --- | --- |
| 1 | main Pull | 본인 | 작업 시작 전 |
| 2 | 최신 main에서 브랜치 만들기 | 본인 | 새 작업을 시작할 때 |
| 3 | 담당 파일 작업 후 Commit | 본인 | 작업 중 |
| 4 | 내 브랜치 Push, 단톡에 한 줄 | 본인 | 코드 작업한 날 1회 이상 |
| 5 | PR 올리기 | 본인 | 작업 하나가 끝났을 때 |
| 6 | 리뷰 후 Approve | 같은 그룹 팀원 1명 | PR이 올라오면 |
| 7 | Merge, 브랜치 삭제 | 본인 | Approve 후 |
| 8 | main Pull | 팀원 전체 | Merge 알림을 받으면 |

## 7. 유의 사항
- 작업 전 지금 어느 브랜치에 있는지 확인한다 (main에서 작업 금지)
- 브랜치는 main에 있는 상태에서 만든다
- Commit 전 Staged 목록에 담당 외 파일이 없는지 확인한다
- 브랜치를 옮기기 전에 먼저 Commit 한다
- 파일·폴더 이름은 영어 소문자로, 띄어쓰기 대신 `-`를 쓴다
- pages/ 안 HTML의 경로는 `../css/...`, `../images/...`로 쓴다
- common.css와 공통 header, footer는 단톡 합의 후 별도 PR로 수정한다

## 8. 커밋하지 않는 파일
- `.gitignore`에 등록한다: `Thumbs.db`, `desktop.ini`, `.vscode/`
