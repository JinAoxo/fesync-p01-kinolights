# FE::SYNC-p01-Kinolights 협업 규칙

Git을 처음 쓰는 팀원도 같은 방식으로 작업하고, 충돌과 작업물 손실을 줄이기 위한 규칙이다.

## 1. 브랜치 규칙

- 완성본: `main` (검토와 통합이 끝난 코드만 둔다)
- 작업 브랜치: 작업 하나마다 하나씩 만든다
- 이름 규칙: `태그/작업-내용` (영어 소문자, 띄어쓰기 대신 `-`)

| 태그 | 언제 | 예시 |
| --- | --- | --- |
| feat | 기능 제작 | feat/main-banner |
| fix | 디버깅 | fix/list-image-size |
| style | CSS 수정 | style/detail-font |
| docs | 문서 수정 | docs/readme |
| chore | 이미지 추가 | chore/add-posters |
| remove | 파일·코드 삭제 | remove/unused-images |

## 2. 커밋 메시지 규칙

- `태그: 작업 내용` (브랜치와 같은 태그, 소문자)
- 예: `feat: 메인 배너 추가`, `fix: 포스터 이미지 경로 수정`, `docs: STRUCTURE.md 작성`
- 하나의 커밋에는 관련된 작업만 담고, 관련 없는 작업은 커밋을 나눈다
- `수정`, `작업 완료`처럼 무엇을 했는지 알 수 없는 메시지는 쓰지 않는다

## 3. 업로드 규칙

- 코드 작업한 날은 하루 1회 이상 내 브랜치에 Commit + Push 한다
- Push 전 내 화면이 브라우저에서 정상 작동하는지 확인한다
- 미완성 작업은 커밋 메시지 끝에 `(작업 중)`을 붙인다
- Push 후 GitHub에 반영됐는지 확인하고, 단톡에 한 줄로 남긴다
- main 브랜치에는 직접 Commit, Push 하지 않는다
- 비밀번호, 토큰 같은 민감 정보는 올리지 않는다

## 4. Pull Request 규칙

- 작업 하나가 끝나면 PR을 올린다 (`base: main` ← `compare: 내 브랜치`)
- 제목은 커밋 메시지 형식, 내용은 한두 줄 + 화면 캡처
  - 미완료 작업이나 확인이 필요한 부분이 있으면 같이 적는다
- 같은 그룹 팀원 1명이 확인 후 Approve 한다
  - 화면이 깨지지 않았는지
  - 담당 외 파일이나 common.css를 수정하지 않았는지
  - HTML, CSS, 이미지 경로가 맞는지
- 수정 요청을 받으면 같은 브랜치에 Commit + Push 한다 (PR에 자동 반영)
- Approve 후 Merge 담당자가 main에 Merge 하고 브랜치를 삭제한다
  - Merge 담당자: (미정)
  - PR 올린 본인은 Merge 하지 않는다
- Merge 후 담당자가 웹페이지가 정상 작동하는지 확인하고 단톡에 알린다
- 알림을 받으면 팀원 전체가 main을 Pull 한다

## 5. 충돌·오류 규칙

- 충돌이나 오류가 발생하면 혼자 해결하려 하지 말고 팀원에게 즉시 상황을 전달한다
- 해결이 어려우면 B그룹 또는 PM에게 도움을 요청한다
- 합의 없이 하지 않는다: Force push, Reset/Discard, Resolve Using Mine/Theirs, 폴더 지우고 다시 Clone, 남의 브랜치 수정·삭제
- 이미 Push한 커밋을 취소할 때는 Reset 대신 Revert를 쓴다
- PR에 `This branch has conflicts`가 뜨면 팀원과 공유한 뒤, 내 브랜치에 최신 main을 Merge 해서 해결한다

**단톡에 공유할 내용**

- 작업 중인 브랜치명
- 오류가 난 시점과 그 전에 한 작업
- 오류 메시지와 화면 캡처
- 충돌이 난 파일명
- 지금까지 시도한 방법

## 6. 작업 순서

| 순서 | 할 일 | 누가 | 언제 |
| --- | --- | --- | --- |
| 1 | main Pull | 본인 | 작업 시작 전 |
| 2 | 최신 main에서 브랜치 만들기 | 본인 | 새 작업을 시작할 때 |
| 3 | 담당 파일 작업 후 Commit | 본인 | 작업 중 |
| 4 | 내 브랜치 Push, 단톡에 한 줄 | 본인 | 코드 작업한 날 1회 이상 |
| 5 | PR 올리기 | 본인 | 작업 하나가 끝났을 때 |
| 6 | 리뷰 후 Approve | 같은 그룹 팀원 1명 | PR이 올라오면 |
| 7 | Merge, 브랜치 삭제, 단톡 알림 | Merge 담당자 | Approve 후 |
| 8 | main Pull | 팀원 전체 | Merge 알림을 받으면 |

**처음 한 번만 하는 설정**

1. 팀 저장소에 Collaborator로 초대받고 수락한다
2. Sourcetree에서 **신규 → URL에서 복제**로 저장소를 Clone 한다
3. 터미널에서 커밋 작성자 정보를 GitHub 계정과 맞춘다

```bash
git config --global user.name "이름"
git config --global user.email "GitHub에 등록한 메일"
```

## 7. 유의 사항

- 작업 전 지금 어느 브랜치에 있는지 확인한다 (main에서 작업 금지)
- 브랜치는 main에 있는 상태에서 만든다
- Commit 전 Staged 목록에 담당 외 파일이 없는지 확인한다
- 브랜치를 옮기기 전에 먼저 Commit 한다
- 파일·폴더 이름은 영어 소문자로, 띄어쓰기 대신 `-`를 쓴다
- pages/ 안 HTML의 경로는 `../css/...`, `../images/...`로 쓴다
- common.css와 공통 header, footer는 단톡 합의 후 별도 PR로 수정한다

## 8. 커밋하지 않는 파일

- `.gitignore`에 등록한다: `Thumbs.db`, `desktop.ini`, `.vscode/`, `.DS_Store`
- 이미 커밋된 파일은 `.gitignore`에 추가해도 계속 추적되니, 처음부터 올리지 않도록 주의한다

## 부록. 자주 쓰는 Git 기능

| 기능 | 설명 |
| --- | --- |
| Clone | 원격 저장소를 내 컴퓨터에 복제 |
| Fetch | 원격 저장소의 최신 정보만 확인 |
| Pull | 원격 저장소의 변경 사항을 현재 브랜치에 반영 |
| Branch | 독립된 작업 공간 만들기 |
| Checkout | 작업할 브랜치로 이동 (Sourcetree에서 더블클릭) |
| Stage | 커밋할 파일 고르기 |
| Commit | 변경 사항을 내 컴퓨터에 기록 |
| Push | 내 커밋을 GitHub에 올리기 |
| Merge | 두 브랜치의 변경 사항 합치기 |
| Pull Request | GitHub에서 검토와 병합 요청 |
| Revert | 커밋을 남긴 채 변경 사항을 취소하는 새 커밋 만들기 |
| Reset | 브랜치를 이전 커밋으로 되돌리기 (합의 없이 사용 금지) |

