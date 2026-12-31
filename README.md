# 🕹️ 웹 오락실 (Web Arcade Lounge)

> **"빌드 없이 실시간 개발! 바이브 코딩으로 개발자의 의도에 맞춰 함께 완성하는 순수 웹 오락실 플랫폼"**

`web-arcade`는 브라우저 표준 Native ES Module 기반의 순수 웹 오락실 플랫폼입니다. 모든 게임은 `games/` 폴더에 위치하며, 게임 폴더에 `index.js`를 만들면 개발 서버가 `games/manifest.json`을 자동으로 갱신해 카탈로그에 게재됩니다.

---

## 💡 바이브 코딩(Vibe Coding) 협업 원칙

1. **적극적인 소통 & 의사 확인**: 개발자의 요청 중 추가로 확인이나 구체화가 필요한 부분이 있다면 추측하여 독단적으로 개발하지 않고, **반드시 개발자에게 먼저 물어보고 의사를 확인**합니다.
2. **개발자 의도 최우선 존중**: 임의의 변경을 지양하고 **최대한 개발자(사용자)의 설계 의도와 요청 방향에 맞춰** 개발을 구현합니다.
3. **사전 승인 없는 자동 제출(Commit/Push) 금지**: 개발자의 명시적 요청 및 확인 없이 제멋대로 git commit 및 push를 수행하지 않습니다.
4. **Single Source of Truth 준수**: 모든 게임 코드는 오직 `games/{게임명}/` 폴더에서만 관리합니다.

---

## 🌟 주요 특징

- **⚡ 빌드 없는 실시간 개발 (`npm run dev`)**: 파이썬 내장 `http.server` 기반 서버(`scripts/server.py`)로 외부 패키지 설치 0개! `games/` 폴더의 코드를 수정하고 브라우저 새로고침(F5)만 누르면 즉시 반영됩니다.
- **🔌 간편한 확장 구조**: `games/` 하위 폴더에 새 게임 코드(`index.js`, `style.css`)를 만들기만 하면 개발 서버가 자동으로 감지해 로드합니다. `manifest.json`을 직접 수정할 필요는 없습니다.
- **📱 9:16 모바일 비율 최적화**: 스마트폰 세로 해상도 및 모바일 터치/제스처 조작(드래그, 스와이프, 탭)을 완벽 지원합니다. 태블릿(아이패드 등)에서는 휴대폰 틀 없이 화면 전체를 쓰며, 카탈로그는 여러 열로 표시됩니다.
- **🖥️ 전체화면**: 라운지 헤더나 게임 창의 전체화면 버튼으로 브라우저 화면을 꽉 채웁니다. 게임을 열고 닫아도 전체화면이 유지되며, PC 등 큰 화면에서는 카탈로그가 여러 열로 표시되고 게임도 함께 확대됩니다. ESC 또는 버튼으로 해제합니다. (아이폰처럼 지원하지 않는 브라우저에서는 버튼이 숨겨집니다)
- **💣 다채로운 미니 게임**: 지뢰찾기(`minesweeper`), 스네이크(`snake`), 테트리스(`tetris`), 똥피하기(`dodge-poop`), 사다리 탈출(`ladder-climb`), 핀볼(`pinball`), 2048 머지(`merge-2048`), 매치 3(`match-3`), 과일 합치기(`fruit-merge`) 포함.

---

## 🚀 실행 및 개발 방법 (Running & Development)

### 💻 1. 원클릭 실행 (배치 / 쉘스크립트)
* **Mac / Linux**: 터미널에서 `./start.sh` 실행 (브라우저 자동 오픈)
* **Windows**: `start.bat` 더블클릭 실행 (브라우저 자동 오픈)
* **명령어 직접 실행**: `npm run dev` 또는 `npm start` (Node.js와 파이썬이 모두 필요하며, 내부적으로 `scripts/server.py`를 `python`으로, 없으면 `python3`로 실행합니다)
* **포트 참고**: 3000번 포트가 사용 중이면 서버가 다음 번호(3001 등)로 넘어갑니다. `start.sh`/`start.bat`은 항상 `http://localhost:3000`을 열므로, 이 경우 터미널에 표시된 주소로 직접 접속해야 합니다.

* **종료 방법**: 터미널 창에서 `Ctrl + C`를 누르거나 터미널 창을 닫으면 종료됩니다.

### 🌐 2. 웹 배포 (GitHub Pages / Live Server)
* **GitHub Pages**: 저장소 배포 시 웹 브라우저에서 URL로 바로 접속 가능
* **VS Code Live Server**: `index.html` 우클릭 후 `Open with Live Server`

---

## ➕ 새로운 게임 추가하는 방법 (For Contributors)

### 1단계: 게임 폴더 생성 & `index.js` 작성
`games/` 디렉터리 아래에 폴더를 만들고 `index.js` 및 `style.css`를 작성합니다. (예: `games/flappy-bird/index.js`)

### 2단계: 브라우저 새로고침(F5) ➔ 자동 등록 완료! 🚀
개발 서버(`scripts/server.py`)가 `games/` 디렉터리를 **실시간으로 자동 감지(Auto Discovery)**하므로, `manifest.json`이나 다른 설정 파일을 일절 수정할 필요 없이 즉시 카탈로그에 등록됩니다!

```bash
npm run dev
```

---

## 📂 프로젝트 구조

```text
web-arcade/
├── index.html                # 9:16 모바일 최적화 오락실 메인 (ES Module 로더)
├── play.html                 # 🚀 로컬 서버(http://localhost:3000) 바로가기
├── package.json              # 실행 스크립트 정의
├── start.sh                  # Mac / Linux 원클릭 실행 스크립트
├── start.bat                 # Windows 원클릭 실행 스크립트
├── scripts/
│   ├── server.py             # 제로 의존성 로컬 개발 서버 (파이썬, 기준 서버)
│   ├── server.js             # 이전 Node.js 버전 서버 (`node scripts/server.js`로 실행 가능)
│   ├── catalog.js            # 게임의 meta를 읽어 catalog.json을 만드는 코드 (Node.js 공용)
│   └── sync-manifest.js      # GitHub Actions용 manifest.json·catalog.json 동기화 스크립트
├── css/
│   └── style.css             # 메인 아케이드 공통 테마 CSS
├── js/
│   ├── main.js               # 오락실 메인 애플리케이션 및 모달 제어
│   └── registry.js           # No-Build 동적 모듈 로더 (게임 코드는 들어갈 때 받음)
├── games/                    # ⭐️ 모든 게임 소스 (Single Source of Truth)
│   ├── manifest.json         # 등록된 게임 리스트 (자동 갱신)
│   ├── catalog.json          # 첫 화면에 쓰는 게임 제목·설명 등의 정보 (자동 갱신)
│   ├── dodge-poop/           # 똥피하기
│   ├── fruit-merge/          # 과일 합치기
│   ├── ladder-climb/         # 사다리 탈출
│   ├── match-3/              # 매치 3
│   ├── merge-2048/           # 2048 머지
│   ├── minesweeper/          # 지뢰찾기
│   ├── pinball/              # 핀볼
│   ├── snake/                # 스네이크
│   └── tetris/               # 테트리스
└── docs/                     # 프로젝트 문서 모음
    ├── ARCHITECTURE.md       # 순수 ES 모듈 아키텍처
    ├── DEVELOPMENT_GUIDE.md  # 바이브 코딩 원칙 및 개발자 가이드
    ├── HISTORY.md            # 이력 관리
    └── PRD.md                # 제품 요구사항 정의서
```
