# 🏛️ 웹 오락실 플랫폼 아키텍처 문서 (Architecture)

## 1. 개요 (Overview)

본 플랫폼은 번들러나 빌드 과정에 대한 복잡성을 제거하고, 브라우저 표준 **Native ES Module (`import()`)**과 초경량 로컬 개발 서버(`scripts/server.py`)를 통해 실시간으로 동작하도록 설계되었습니다.

---

## 2. 아키텍처 다이어그램

```
┌─────────────────────────────────────────────────────────────┐
│                    Arcade Lounge UI                         │
│       (index.html / play.html / js/main.js / css/style.css) │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                Native ES Game Registry Engine               │
│                     (js/registry.js)                        │
│                                                             │
│ 1. First screen: fetch games/manifest.json + catalog.json   │
│ 2. On entering: import('./games/' + id + '/index.js')       │
└──────────────┬──────────────────────────────┬───────────────┘
               │                              │
               ▼                              ▼
┌─────────────────────────────┐┌─────────────────────────────┐┌─────────────────────────────┐
│   [Game Module 1]           ││   [Game Module 2]           ││   [Game Module 3]           │
│   games/minesweeper/        ││   games/dodge-poop/         ││   games/ladder-climb/       │
│   - meta                    ││   - meta                    ││   - meta                    │
│   - mount / unmount         ││   - mount / unmount         ││   - mount / unmount         │
└─────────────────────────────┘└─────────────────────────────┘└─────────────────────────────┘
```

---

## 3. 핵심 컴포넌트

### (1) Main Lounge Shell
- **파일**: `index.html`, `play.html`, `js/main.js`, `css/style.css`
- **역할**: 9:16 모바일 비율의 오락실 라운지 메인 화면 렌더링, 게임 카탈로그 그리드 구성, 게임 플레이 모달 관리.

### (2) Native Game Registry Engine
- **파일**: `js/registry.js`
- **작동 원리**:
  1. 첫 화면에서는 `games/manifest.json`(게임 ID 목록)과 `games/catalog.json`(제목·설명 등 `meta` 정보)만 불러와 목록을 그립니다.
  2. 브라우저 내장 동적 임포트 `import('./games/' + id + '/index.js')`를 사용자가 게임에 들어갈 때 호출하여 그 게임의 코드만 받습니다. 받은 게임은 메모리에 두고 다시 들어갈 때 재사용합니다.
  3. `catalog.json`에 없는 게임은 게임 코드를 직접 받아 `meta`를 읽으므로 목록에서 빠지지 않습니다.

### (3) Local Dev Server (`scripts/server.py`)
- **실행**: `npm run dev` 또는 `npm start`
- **역할**: 파이썬 내장 `http.server` 모듈로 외부 패키지 설치 0개로 `index.html`과 `games/` 디렉터리를 브라우저에 다이렉트 서빙합니다.
- **매니페스트 자동 갱신**: 서버가 시작되거나 목록을 요청받을 때 `games/` 아래에서 `index.js`가 있는 폴더를 찾아 `games/manifest.json`을 갱신하고, 각 `index.js`의 `meta`를 읽어 `games/catalog.json`을 갱신합니다. GitHub에서는 `.github/workflows/sync-manifest.yml`이 `scripts/sync-manifest.js`로 같은 작업을 합니다.
- **포트**: 기본 3000번 포트를 사용하며, 사용 중이면 다음 번호로 넘어갑니다.
- **장점**: 빌드 과정 없이 `games/` 소스를 수정하고 브라우저 새로고침(F5)만으로 실시간 반영됩니다.

### (4) Game Module Specification
- **위치**: `games/[game-id]/index.js`
- **규약**:
  - `export const meta`: 타이틀, 아이콘, 카테고리, 저자 등 메타 정보. 게임을 실행하지 않고 글자로 읽으므로 한 줄에 한 항목씩, 값은 따옴표로 감싼 글자나 `true`/`false`로 적습니다.
  - `export class Game`: `mount(container)` 및 `unmount()` 생명주기 메서드 구현.
  - `meta.responsive: true` (선택): 게임이 화면 크기에 스스로 맞춘다면 지정합니다. 지정하면 무대 없이 컨테이너에 직접 `mount`됩니다. 생략하면 무대 안에 `mount`되어 태블릿과 전체화면(큰 화면, 휴대폰 세로)에서 확대됩니다.
- **게임 무대(`.game-stage`)**: `responsive`가 아닌 게임은 항상 무대 안에 `mount`됩니다. 태블릿 조건(`(pointer: coarse) and (min-width: 600px) and (min-height: 600px)`)이거나, 전체화면이면서 `(min-width: 600px) and (min-height: 600px)`일 때만 무대를 켜서(`is-active`) 390px 폭에 올린 뒤 `transform: scale`로 확대합니다. 휴대폰 세로 전체화면(`(max-width: 599px) and (orientation: portrait)`)에서도 무대를 켜고 `is-fill` 클래스를 붙입니다. 이때는 390px로 고정하지 않고, 게임의 높이가 넘치지 않는 가장 큰 확대율 `s`를 찾아 무대 폭을 `사용 가능한 폭 / s`(300px 이상)로 다시 배치하며, 게임 루트를 무대 높이만큼 늘려 남는 높이를 요소 사이에 고르게 나눕니다. 그 밖에는 컨테이너 안쪽을 채우기만 하므로 휴대폰과 PC의 화면은 그대로입니다. DOM을 옮기지 않으므로 전환해도 게임 진행 상태가 유지됩니다.
- **전체화면**: 라운지 헤더와 게임 창의 버튼(`.fullscreen-btn`)이 `document.documentElement`를 전체화면으로 전환하며(webkit 접두어 대체 지원), `fullscreenchange`에서 `html.is-fullscreen` 클래스, 두 버튼의 라벨, 무대를 갱신합니다. 게임을 열고 닫아도 전체화면은 유지되고, 버튼이나 ESC로만 해제합니다. `(min-width: 600px) and (min-height: 600px)`인 전체화면에서는 9:16 틀을 풀고 라운지를 태블릿과 같은 모습(여러 열 카탈로그)으로 표시합니다. 휴대폰 세로 전체화면에서는 틀과 게임 창의 여백·테두리를 없애 화면 끝까지 채웁니다.

---

## 4. 게임 생명주기 (Lifecycle)

1. **Mounting**: 사용자가 카드를 클릭 시 `new GameClass()` 인스턴스를 생성하고 모달 내부 컨테이너 DOM을 `mount(container)`에 주입합니다.
2. **Unmounting**: 모달을 닫을 때 `unmount()`를 호출하여 실행 중이던 타이머, 인터벌, 이벤트 리스너를 정돈하고 DOM을 비웁니다.
