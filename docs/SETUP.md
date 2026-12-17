# 개발 환경 설정 (Development Setup)

FE::SYNC 1차 프로젝트의 공통 개발 환경 설정 안내입니다.

## 1. 권장 개발 도구

- Visual Studio Code
- Git / Sourcetree

## 2. 공통 설정 적용

1. VS Code에서 프로젝트 최상위 폴더를 엽니다.
2. 프로젝트 최상위에 `.vscode` 폴더를 생성합니다.
3. `.vscode/settings.json` 파일을 생성합니다.
4. 아래 코드를 복사하여 저장합니다. 기존 설정이 있다면 필요한 항목을 병합합니다.

```jsonc
{
	// 코딩 컨벤션 기본 설정
	"editor.tabSize": 2,
	"editor.insertSpaces": false,
	"editor.detectIndentation": false,
	"editor.formatOnSave": true,
	"editor.defaultFormatter": "esbenp.prettier-vscode",

	// JSONC 파일 저장 시 자동 포맷팅 제외
	"[jsonc]": {
		"editor.formatOnSave": false
	},

	// Prettier 설정
	"prettier.tabWidth": 2,
	"prettier.useTabs": true,
	"prettier.trailingComma": "none",
	"prettier.semi": true,
	"prettier.singleQuote": false,
	"prettier.printWidth": 120,
	"prettier.bracketSpacing": true,
	"prettier.endOfLine": "lf",

	// 파일 공통 설정
	"files.encoding": "utf8",
	"files.eol": "\n",
	"files.insertFinalNewline": true,
	"files.trimTrailingWhitespace": true,

	// Live Server 설정
	"liveServer.settings.root": "/",
	"liveServer.settings.port": 3774

	// 개인 설정 (필요한 경우 주석 해제 후 본인 환경에 맞게 변경)
	// "liveServer.settings.host": "127.0.0.1" // 외부 기기 접속 시 본인 내부 IP로 변경 (Windows: ipconfig, macOS: 시스템 설정 > 네트워크)
}
```

## 3. 적용 확인

- HTML/CSS 파일을 저장하여 Prettier 포맷팅이 적용되는지 확인합니다.
- HTML 파일을 우클릭하고 Open with Live Server를 선택하여 실행합니다.
- 포트 충돌 시 개인 설정에서 포트를 변경할 수 있습니다.
