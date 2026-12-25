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
│ 1. fetch('./games/manifest.json') ──> ["minesweeper", ...]  │
│ 2. Dynamic import('./games/' + id + '/index.js')            │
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
  1. `fetch('./games/manifest.json')`을 통해 게재된 게임 ID 목록을 불러옵니다.
  2. 브라우저 내장 동적 임포트 `import('./games/' + id + '/index.js')`를 호출하여 각 게임 모듈의 `meta` 정보와 `Game` 클래스를 메모리에 등록합니다.

### (3) Local Dev Server (`scripts/server.py`)
- **실행**: `npm run dev` 또는 `npm start`
- **역할**: 파이썬 내장 `http.server` 모듈로 외부 패키지 설치 0개로 `index.html`과 `games/` 디렉터리를 브라우저에 다이렉트 서빙합니다.
- **매니페스트 자동 갱신**: 서버가 시작되거나 목록을 요청받을 때 `games/` 아래에서 `index.js`가 있는 폴더를 찾아 `games/manifest.json`을 갱신합니다. GitHub에서는 `.github/workflows/sync-manifest.yml`이 `scripts/sync-manifest.js`로 같은 작업을 합니다.
- **포트**: 기본 3000번 포트를 사용하며, 사용 중이면 다음 번호로 넘어갑니다.
- **장점**: 빌드 과정 없이 `games/` 소스를 수정하고 브라우저 새로고침(F5)만으로 실시간 반영됩니다.

### (4) Game Module Specification
- **위치**: `games/[game-id]/index.js`
- **규약**:
  - `export const meta`: 타이틀, 아이콘, 카테고리, 저자 등 메타 정보.
  - `export class Game`: `mount(container)` 및 `unmount()` 생명주기 메서드 구현.
  - `meta.responsive: true` (선택): 게임이 화면 크기에 스스로 맞춘다면 지정합니다. 지정하면 무대 없이 컨테이너에 직접 `mount`됩니다. 생략하면 태블릿에서 무대 방식으로 표시됩니다.
- **태블릿 무대(`.game-stage`)**: 태블릿 조건(`(pointer: coarse) and (min-width: 600px) and (min-height: 600px)`)에서는 게임을 390px 폭의 무대에 올린 뒤 `transform: scale`로 확대합니다. 휴대폰과 PC의 화면은 그대로입니다.

---

## 4. 게임 생명주기 (Lifecycle)

1. **Mounting**: 사용자가 카드를 클릭 시 `new GameClass()` 인스턴스를 생성하고 모달 내부 컨테이너 DOM을 `mount(container)`에 주입합니다.
2. **Unmounting**: 모달을 닫을 때 `unmount()`를 호출하여 실행 중이던 타이머, 인터벌, 이벤트 리스너를 정돈하고 DOM을 비웁니다.
