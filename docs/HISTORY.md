# 📜 프로젝트 작업 히스토리 (Project History)

본 문서는 `web-arcade` 프로젝트의 초기 단일 게임 작성 단계부터 100% No-Build 순수 웹 오락실 플랫폼으로 개편되기까지의 전체 작업 및 결정을 기록한 히스토리 문서입니다.

---

## 📅 작업 기록 (2026년 8월 15일)

### 1. 바이브 코딩(Vibe Coding) 협업 개발 가이드라인 수록 ⭐ (New)
- **내용**: 
  - 개발자의 요청에 추가로 필요한 내용이나 의문이 있다면 추측하지 않고 **반드시 개발자에게 먼저 물어보고 의사를 확인**.
  - 독단적인 판단을 지양하고 **최대한 개발자의 원래 설계 의도와 요청 방향에 맞춰** 개발 진행.
  - 사전 명시적 승인 없는 자동 제출(Commit & Push) 금지 원칙 명시.
- **관련 파일**: [`README.md`](file:///Users/jeong-yuyeong/Documents/web-arcade/README.md), [`docs/DEVELOPMENT_GUIDE.md`](file:///Users/jeong-yuyeong/Documents/web-arcade/docs/DEVELOPMENT_GUIDE.md)

---

### 2. 🧱 테트리스(Tetris) 게임 개발 및 완성
- **특징**: 7가지 테트로미노, 회전, 소프트/하드드롭, **하단 그림자(Ghost Piece)**, **다음 블록 미리보기(NEXT)**, **화면 터치 제스처 조작(탭:회전, 스와이프:이동/드롭)** 구현.
- **관련 파일**: [`games/tetris/index.js`](file:///Users/jeong-yuyeong/Documents/web-arcade/games/tetris/index.js), [`games/tetris/style.css`](file:///Users/jeong-yuyeong/Documents/web-arcade/games/tetris/style.css), [`games/manifest.json`](file:///Users/jeong-yuyeong/Documents/web-arcade/games/manifest.json), [`game.html`](file:///Users/jeong-yuyeong/Documents/web-arcade/game.html)

---

### 3. 📱 9:16 모바일 세로 프레임 레이아웃 개편
- **내용**: PC 접속 시 모바일 프레임 중앙 정렬, 모바일 접속 시 100% 터치 세로 비율 최적화.

---

### 4. 프로젝트 성격 전환 & npm 의존성 100% 제거 (No-Build)
- **내용**:
  - `package.json`, `node_modules` 전면 제거 및 순수 브라우저 Native ES Modules (`import()`) 전환.
  - 로컬 더블클릭 단일 파일 `game.html` 구축.

---

### 5. 문서 100% 한글화 & 가이드 정비
- **[README.md](file:///Users/jeong-yuyeong/Documents/samplgame/web-arcade/README.md)**: No-Build 프로젝트 소개 및 게임 추가 방법 가이드.
- **[DEVELOPMENT_GUIDE.md](file:///Users/jeong-yuyeong/Documents/samplgame/web-arcade/docs/DEVELOPMENT_GUIDE.md)**: 기여자를 위한 4단계 게임 개발 및 `manifest.json` 등록 가이드.
- **[ARCHITECTURE.md](file:///Users/jeong-yuyeong/Documents/samplgame/web-arcade/docs/ARCHITECTURE.md)** & **[PRD.md](file:///Users/jeong-yuyeong/Documents/samplgame/web-arcade/docs/PRD.md)**: 아키텍처 및 요구사항 정의서.

---

### 6. 최상위 루트 디렉터리 명칭 변경
- **변경 전**: `/Users/jeong-yuyeong/Documents/samplgame/minesweeper`
- **변경 후**: `/Users/jeong-yuyeong/Documents/samplgame/web-arcade`

---

### 7. 똥 피하기 (Avoid Poop) 게임 탑재 및 전 플랫폼 동기화
- **배경**: 모바일 및 PC 지원, 졸라맨 캐릭터 애니메이션(달리기, 피격 쓰러짐, 승리 댄스), 똥 낙하 및 바닥 스플래시 파티클, 황금 코인 50개 목표 시스템을 갖춘 신규 아케이드 게임 요청.
- **조치 사항**:
  - `games/dodge-poop/index.js` 및 `style.css` 신규 개발.
  - `games/manifest.json`, `js/registry.js`, `game.html`, `README.md` 전 파일 카탈로그 100% 동기화.
  - Web Audio API 기반 효과음(코인 챠링, 스플래시, 피격음, 승리 팡파레) 자체 합성 내장.

---

### 8. ⭐️ Single Source of Truth 아키텍처 및 자동 동기화 번들러 구축
- **배경**: `games/` 원본 코드와 `game.html` 단일 파일 간의 수동 코드 복사로 인한 코드 불일치(PC 조작 미반영 등) 문제 해결 요청.
- **조치 사항**:
  - **Single Source of Truth 확립**: 모든 게임의 유일한 원본을 `games/` 디렉터리로 단일화.
  - **자동 번들러(`scripts/build.js`) 구현**: Node.js 내장 모듈만으로 외부 의존성 없이 `games/`의 CSS와 JS를 수집하여 더블클릭 실행용 `game.html`을 1초 만에 자동 생성(`npm run build`).
  - **문서화 완료**: `README.md`, `docs/DEVELOPMENT_GUIDE.md`, `docs/ARCHITECTURE.md`에 개발 및 빌드 워크플로우 명시.

---

### 9. 🚀 제로 의존성 로컬 개발 서버(`npm run dev`) 구축 및 game.html 제거
- **배경**: 매번 게임 코드를 수정할 때마다 `game.html`을 다시 빌드해야 하는 개발 피로도 및 비용 절감 요청.
- **조치 사항**:
  - **경량 로컬 서버(`scripts/server.js`) 구축**: Node.js 내장 `http` 모듈로 외부 패키지 설치 없이 즉시 실행 가능한 정적 파일 서버 구현 (`npm run dev`).
  - **`index.html` 기반 실시간 핫 서빙**: `games/` 폴더 내 소스 코드를 수정 후 브라우저 새로고침(F5)만으로 빌드 없이 즉시 반영되는 쾌적한 개발 환경 완성.
  - **동적 모듈 로더 연동**: `js/registry.js`가 `games/manifest.json`을 읽어 신규 게임 모듈을 자동 인식하도록 최적화.
  - **`game.html` 및 빌더 제거**: 중복된 대용량 단일 배포 파일과 빌드 스크립트를 제거하고, 더블클릭 바로가기용 `play.html` 제공으로 프로젝트 구조를 극도로 단순화.

---

### 10. 🎰 핀볼(Pinball Classic) 게임 개발 및 물리/사운드/레이아웃 개선
- **배경**: 우하단 스프링 발사, 점수/마이너스 장애물, 또로또롱 사운드와 신나는 노래, 모바일 지원, 정중앙 아웃홀 및 튀지 않는 미끄러짐 물리를 갖춘 핀볼 게임 요구사항 반영.
- **조치 사항**:
  - **스프링 물리 발사기**: 우하단 스프링(Plunger) 조작 및 상단 곡선 유도 아치를 이용한 부드러운 상단 필드 진입 구현.
  - **다채로운 장애물 & 점수**: ⭐ 스타 범퍼(+5점), 🟢 라운드 범퍼(+1점/+2점), 🔺 슬링샷 반사벽(+3점), 🎯 타겟 스위치(+1점), ☠️ 마이너스 트랩 해골 범퍼(-2점) 및 백 단위가 아닌 1단위 점수 체계 적용.
  - **8-Bit 아케이드 BGM & 사운드**: Web Audio API 기반 "또로또롱" 아르페지오 Chime 효과음과 110ms 쾌속 템포 칩튠 배경음악 탑재.
  - **모바일 & PC 완벽 지원**: 방향키(`A`/`D`/`Left`/`Right`/`Space`) 및 모바일 3버튼 터치 컨트롤 패드 구현.
  - **화면 정중앙(`X=180`) 아웃홀 & 슬라이딩 물리**: 좌우 완벽 대칭 플리퍼와 정중앙 아웃홀 배치, 방향키 미입력 시 공이 튀지 않고 경사면을 따라 미끄러지는 물리 엔진 탑재.
- **관련 파일**: [`games/pinball/index.js`](file:///c:/Users/xojhj/Desktop/게임/web-arcade--main/web-arcade--main/games/pinball/index.js), [`games/pinball/style.css`](file:///c:/Users/xojhj/Desktop/게임/web-arcade--main/web-arcade--main/games/pinball/style.css), [`games/manifest.json`](file:///c:/Users/xojhj/Desktop/게임/web-arcade--main/web-arcade--main/games/manifest.json), [`js/registry.js`](file:///c:/Users/xojhj/Desktop/게임/web-arcade--main/web-arcade--main/js/registry.js)

---

## 📅 작업 기록 (2026년 12월 25일)

### 11. 🧩 매치 3(Match 3) 게임 추가
- **배경**: 기존 7개 게임과 겹치지 않는 퍼즐 게임 요청. 무한 점수 도전 방식, 아이템, 콤보 보너스, 배경음악 요소를 함께 넣기로 함.
- **조치 사항**:
  - `games/match-3/` 신규 개발 (7×8 판, 보석 6종).
  - 시간 게이지가 0이 되면 끝나는 무한 점수 도전 방식 적용. 에너지(1000점마다)로 망치·셔플·시간 충전 아이템 획득.
  - 4개 연결은 줄 폭탄, L·T·십자 연결은 폭탄, 5개 연결은 무지개 보석 생성.
  - 터치 드래그, 두 번 탭, 키보드 조작 지원. 최고 점수 저장, 효과음, 8비트 배경음악 탑재.
  - `js/registry.js` 기본 목록, `README.md`, `docs/PRD.md`에 매치 3 추가 (총 8개).
- **관련 파일**: [`games/match-3/index.js`](../games/match-3/index.js), [`games/match-3/style.css`](../games/match-3/style.css), [`games/match-3/logic/board.js`](../games/match-3/logic/board.js), [`games/match-3/utils/sound.js`](../games/match-3/utils/sound.js), [`games/manifest.json`](../games/manifest.json), [`js/registry.js`](../js/registry.js)

---

### 12. 📱 아이패드(태블릿) 전체 화면 지원
- **배경**: 아이패드 등 태블릿에서 휴대폰 틀(9:16) 안에만 표시되어 화면을 꽉 채우지 못하는 문제 해결 요청.
- **조치 사항**:
  - 태블릿 조건(`(pointer: coarse) and (min-width: 600px) and (min-height: 600px)`)에서 휴대폰 틀 없이 화면 전체를 사용하도록 변경. 카탈로그는 여러 열로 표시.
  - 기존 게임은 390px 폭의 무대(`.game-stage`)에 올린 뒤 `transform: scale`로 확대. 게임 메타에 `responsive: true`를 넣으면 무대 없이 컨테이너에 직접 `mount`.
  - 매치 3은 `responsive: true`로 화면 크기에 스스로 맞춤. 휴대폰과 PC 화면은 그대로 유지.
  - `README.md`, `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT_GUIDE.md`에 태블릿 지원 및 확대 시 좌표 환산 안내 추가.
- **관련 파일**: [`css/style.css`](../css/style.css), [`js/main.js`](../js/main.js), [`games/match-3/index.js`](../games/match-3/index.js), [`docs/DEVELOPMENT_GUIDE.md`](DEVELOPMENT_GUIDE.md)

---

### 13. 🔍 전체 게임 화면 크기·판정 점검
- **배경**: 2048의 배경 칸과 숫자 타일 크기가 맞지 않는다는 지적을 받아, 전체 게임의 화면 크기와 판정을 조사하고 수정 요청.
- **조치 사항**:
  - **2048**: 숫자 타일을 배경과 같은 CSS 그리드로 배치해 칸과 타일 크기가 어긋나지 않도록 수정.
  - **지뢰찾기**: 칸 크기를 CSS로 계산해 휴대폰 화면에서 넘치지 않게 수정. 길게 누르기 깃발이 중복으로 생기지 않도록 수정.
  - **스네이크**: 판이 4px 잘리던 문제 수정. 캔버스 해상도를 높여 선명하게 표시.
  - **테트리스**: 재시작 직후 화면이 갱신되지 않던 문제 수정. 캔버스 해상도를 높여 선명하게 표시.
  - **똥 피하기**: 화면 비율을 3:4로 맞추고 머리·우산 판정 수정. 캔버스 해상도를 높여 선명하게 표시.
  - **사다리 탈출**: 머리·점프 판정과 도착 발판 위치 수정. 캔버스 해상도를 높여 선명하게 표시.
  - **핀볼**: 플리퍼 관통 문제, 공이 사라져 게임이 끝나지 않던 문제, 발사 때 순간이동 문제 수정. 발사 통로에 눈에 보이는 한 방향 문 추가. 캔버스 해상도를 높여 선명하게 표시.
  - 창보다 높은 게임의 위쪽이 잘리지 않도록 수정.
- **관련 파일**: [`games/merge-2048/index.js`](../games/merge-2048/index.js), [`games/merge-2048/style.css`](../games/merge-2048/style.css), [`games/minesweeper/index.js`](../games/minesweeper/index.js), [`games/minesweeper/style.css`](../games/minesweeper/style.css), [`games/snake/index.js`](../games/snake/index.js), [`games/snake/style.css`](../games/snake/style.css), [`games/tetris/index.js`](../games/tetris/index.js), [`games/tetris/style.css`](../games/tetris/style.css), [`games/dodge-poop/index.js`](../games/dodge-poop/index.js), [`games/dodge-poop/style.css`](../games/dodge-poop/style.css), [`games/ladder-climb/index.js`](../games/ladder-climb/index.js), [`games/ladder-climb/style.css`](../games/ladder-climb/style.css), [`games/pinball/index.js`](../games/pinball/index.js)

---

### 14. 🍉 과일 합치기(Fruit Merge) 게임 추가
- **배경**: 기존 8개 게임과 겹치지 않는 새 게임 요청. 네온 우주 분위기의 무한 도전 방식으로 만들기로 함.
- **조치 사항**:
  - `games/fruit-merge/` 신규 개발. 같은 과일끼리 닿으면 한 단계 커지는 11단계(체리~수박) 물리 퍼즐.
  - 시간제한 없는 무한 점수 도전. 과일이 위쪽 선을 넘은 채 2초 머물면 게임 종료.
  - 콤보 배수, 흔들기 아이템(시작 1개, 1000점마다 1개, 최대 3개). 중간 저장과 이어하기 지원.
  - `js/registry.js` 기본 목록에 추가 (총 9개).
- **관련 파일**: [`games/fruit-merge/index.js`](../games/fruit-merge/index.js), [`games/fruit-merge/style.css`](../games/fruit-merge/style.css), [`games/fruit-merge/logic/world.js`](../games/fruit-merge/logic/world.js), [`games/fruit-merge/utils/sound.js`](../games/fruit-merge/utils/sound.js), [`js/registry.js`](../js/registry.js)

---

### 15. 🍉 과일 합치기 난이도 완화
- **배경**: 난이도가 어렵다는 의견에 따라 과일을 한 단계 줄이기로 함.
- **조치 사항**:
  - 귤과 색이 비슷한 감을 빼서 11단계를 10단계(체리~수박)로 변경.
  - 단계만 줄이면 버티는 난이도가 그대로여서, 과일 크기도 조금씩 줄임. 자동 플레이 기준으로 약 40% 더 오래 진행됨.
- **관련 파일**: [`games/fruit-merge/index.js`](../games/fruit-merge/index.js), [`games/fruit-merge/logic/world.js`](../games/fruit-merge/logic/world.js), [`games/fruit-merge/utils/sound.js`](../games/fruit-merge/utils/sound.js)

---

### 16. 🖥️ 게임 창 전체화면 버튼 추가
- **배경**: 웹 브라우저에서 플레이할 때 전체화면을 쓸 수 있게 해 달라는 요청.
- **조치 사항**:
  - 게임 창 닫기 버튼 왼쪽에 전체화면 버튼 추가. 지원하지 않는 브라우저(아이폰 등)에서는 숨김.
  - 큰 화면의 전체화면에서는 9:16 틀을 풀고 게임 무대를 켜서 확대. 전환해도 게임은 다시 시작되지 않음.
  - 게임 창을 닫으면 전체화면도 해제. 전체화면 중 ESC는 전체화면만 해제.
  - KBO 야구는 스스로 화면을 채우므로 `responsive: true` 지정.
- **관련 파일**: [`index.html`](../index.html), [`js/main.js`](../js/main.js), [`css/style.css`](../css/style.css), [`games/baseball/index.js`](../games/baseball/index.js)

---

### 17. 🖥️ 라운지부터 전체화면 지원
- **배경**: 게임을 열기 전 라운지에서부터 전체화면을 쓸 수 있게 해 달라는 요청.
- **조치 사항**:
  - 라운지 헤더 오른쪽에 전체화면 버튼 추가. 두 버튼의 스타일과 동작을 공통으로 정리.
  - 게임 창을 닫아도 전체화면을 해제하지 않도록 변경 (16번의 해제 동작을 대체). 버튼이나 ESC로 해제.
  - 큰 화면의 전체화면에서는 카탈로그를 태블릿처럼 여러 열로 표시.
- **관련 파일**: [`index.html`](../index.html), [`js/main.js`](../js/main.js), [`css/style.css`](../css/style.css)

---

### 18. 📱 휴대폰 전체화면에서 게임 화면 채우기
- **배경**: 휴대폰에서 전체화면으로 바꾸면 게임이 가운데에만 놓여 위아래가 크게 빈다는 의견.
- **조치 사항**:
  - 휴대폰 세로 전체화면에서는 9:16 틀과 게임 창의 여백·테두리를 없앰.
  - 게임 무대를 켜고, 화면에 들어가는 가장 큰 배율로 확대한 뒤 남는 높이를 요소 사이에 고르게 나눔.
  - 과일 합치기도 같은 조건에서 남는 높이를 영역 사이에 고르게 나눔.
  - 야구는 자체 창 크기 규칙이 있어 같은 조건을 따로 추가해 화면 끝까지 채움.
  - 휴대폰 가로 방향, 태블릿, PC 화면은 그대로임.
- **관련 파일**: [`js/main.js`](../js/main.js), [`css/style.css`](../css/style.css), [`games/fruit-merge/style.css`](../games/fruit-merge/style.css), [`games/baseball/style.css`](../games/baseball/style.css)

---

### 19. ⚡ 게임 코드를 들어갈 때 받기
- **배경**: 첫 화면이 모든 게임의 코드를 차례로 받은 뒤에야 목록을 보여 주어, 느린 인터넷에서는 1분 가까이 비어 있었음. 게임에 들어갈 때 받자는 의견.
- **조치 사항**:
  - 게임의 `meta`만 모은 `games/catalog.json`을 추가하고 첫 화면은 이 파일로 목록을 그림. 개발 서버와 GitHub Actions가 자동으로 갱신.
  - 게임 코드는 들어갈 때 받고, 받는 동안 안내를 표시. 받지 못하면 다시 시도 버튼을 표시.
  - 요청마다 0.3초 늦는 조건에서 목록이 뜨는 시간이 13.7초에서 1.3초로 줄어듦.
- **관련 파일**: [`js/registry.js`](../js/registry.js), [`js/main.js`](../js/main.js), [`css/style.css`](../css/style.css), [`scripts/server.py`](../scripts/server.py), [`scripts/catalog.js`](../scripts/catalog.js), [`games/catalog.json`](../games/catalog.json)
