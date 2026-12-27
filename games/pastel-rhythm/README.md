# 🎵 파스텔 리듬 (`pastel-rhythm`) 새 곡 추가 가이드

이 문서는 `games/pastel-rhythm/` 게임에 새로운 곡과 채보를 추가하는 방법을 정리한 가이드입니다.  
파스텔 리듬은 외부 음원 파일 없이 **Web Audio API 내장 신스 반주 + 노트 키음(멜로디 직접 연주)** 전용 구조로 동작합니다.

---

## 📋 전체 흐름 (3단계)

1. **곡 파일 생성**: `games/pastel-rhythm/songs/` 폴더에 새 곡 `.js` 파일을 만듭니다.
2. **`songs/index.js`에 등록**: 새로 만든 곡 객체를 `import`한 뒤 `SONGS` 배열에 추가합니다.
3. **브라우저에서 확인**: 로컬 서버(`python3 scripts/server.py`)를 실행한 상태에서 브라우저를 새로고침(`F5`)하여 곡 목록, 반주·키음 조화, 채보를 테스트합니다.

---

## 🛠️ 새 곡 제작·추가 표준 작업 방식

새 곡을 추가할 때는 일관된 음질과 연주감을 유지하기 위해 아래 규칙과 5단계 작업 순서를 따릅니다.

### 1. 제작 원칙 (고정 규칙)
- 외부 MP3/WAV 음원 없이 **Web Audio 내장 신스 반주 + 노트 키음(메인 멜로디 직접 연주)** 방식으로만 제작합니다.
- 1곡당 파일 1개(`songs/{곡id}.js`)로 완결하며, 등록은 `songs/index.js`의 `SONGS` 배열에만 추가합니다.

### 2. 작업 순서 (5단계 워크플로우)
1. **① 곡 기획**: 제목, 분위기/장르, BPM, 길이(권장 45~65초), 난이도(`쉬움`/`보통`/`어려움`, Lv.1~8), 메인 키음 악기(`bell`/`epiano`), 카드 색상(`accentColor`)을 결정합니다.
2. **② 코드 진행 & 메인 멜로디 작성**: 마디별 코드 진행(`PROGRESSION`)과 메인 멜로디(`MELODY_EVENTS`)를 박(`beat`) 단위로 구성합니다. (초반 2~4박은 인트로 워밍업, 마지막 1~2마디는 여운 확보)
3. **③ 4키 채보 설계 & 키음 분리**: `NOTES`를 멜로디 음높이 흐름(낮은 음→왼쪽 레인 `0/1`, 높은 음→오른쪽 레인 `2/3`)에 맞춰 배치하고, `attachKeySounds()`로 멜로디를 각 노트의 `sound`에 자동 연결한 뒤, `buildSynthEvents()`에서 해당 멜로디를 빼고 반주(코드 패드·베이스·드럼)만 남깁니다.
4. **④ 곡 등록**: `songs/index.js`에 새 곡을 `import`하고 `SONGS` 배열에 추가합니다.
5. **⑤ 자동 검증 & 실플레이 청음**:
   - **구문 검사**:
     ```bash
     node --check games/pastel-rhythm/songs/{곡id}.js && node --check games/pastel-rhythm/songs/index.js
     ```
   - **데이터 체크**: 모든 노트 키음 누락 0건, 동일 레인 롱노트 겹침 0건, 반주 내 메인 멜로디 중복 0건을 확인합니다.
   - **실플레이**: 일반 브라우저(Chrome/Safari)에서 `http://localhost:3000/` 새로고침 후 반주·키음 밸런스와 손맛을 확인합니다.

### 3. 빠른 요청 템플릿 (AI에게 새 곡 추가 요청 시)
```text
파스텔 리듬에 새 곡 추가해줘 — 분위기: 경쾌한 시티팝, BPM: 124, 난이도: 보통 Lv.4, 악기: 일렉피아노 위주
```

---

## 1단계: 곡 파일 작성하기

새 곡 파일(예: `games/pastel-rhythm/songs/pastel-drop.js`)을 만들고 곡 메타 정보, 반주(`synthData.events`), 채보 및 키음(`notes`)을 정의합니다.

### 곡 파일 예제

```javascript
// 파스텔 드롭 - 내장 신스 반주 + 키음 연주 예제

const BPM = 120;
const DURATION_SEC = 16;

// 배경 반주 이벤트 (드럼, 베이스, 코드 패드)
const SYNTH_EVENTS = [
  { beat: 0, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 },
  { beat: 0, duration: 0.08, note: null, instrument: 'hat', gain: 0.14 },
  { beat: 0, duration: 2.0, note: 'C4', instrument: 'epiano', gain: 0.12 },
  { beat: 0, duration: 2.0, note: 'E4', instrument: 'epiano', gain: 0.12 },
  { beat: 0, duration: 2.0, note: 'G4', instrument: 'epiano', gain: 0.12 },
  { beat: 0, duration: 1.5, note: 'C2', instrument: 'bass', gain: 0.28 },
  { beat: 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.28 },
];

// 플레이어가 직접 치며 멜로디를 연주하는 채보 노트
const NOTES = [
  {
    beat: 2,
    lane: 1,
    sound: { note: 'E5', instrument: 'bell', durationBeat: 0.5, gain: 0.34 },
  },
  {
    beat: 2.5,
    lane: 2,
    sound: { note: 'G5', instrument: 'bell', durationBeat: 0.5, gain: 0.34 },
  },
  {
    beat: 3,
    lane: 3,
    length: 1.0,
    sound: { note: 'C6', instrument: 'bell', durationBeat: 1.0, gain: 0.36 },
  },
];

export const pastelDrop = {
  id: 'pastel-drop',
  title: '파스텔 드롭',
  subtitle: 'Pastel Drop',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#8ce0c5',
  synthData: {
    events: SYNTH_EVENTS,
  },
  notes: NOTES,
};
```

### 곡 객체 주요 속성

| 속성 | 필수 여부 | 설명 |
| :--- | :--- | :--- |
| `id` | 필수 | 곡 고유 식별자 (영문 소문자·하이픈 권장, 중복 금지). `localStorage` 기록 키에 사용되므로 배포 후 변경 금지 |
| `title` | 필수 | 로비 및 플레이 화면 상단에 표시될 곡 제목 |
| `subtitle` | 선택 | 곡 제목 옆에 작게 표시되는 부제 (없으면 생략 가능) |
| `artist` | 선택 | 작곡가/아티스트 메타 정보 |
| `bpm` | 필수 | 곡의 템포. 박(`beat`) 및 길이(`duration`, `length`, `durationBeat`)를 초 단위로 환산할 때 사용 |
| `difficulty` | 필수 | 난이도 텍스트 (예: `'쉬움'`, `'보통'`, `'어려움'`) |
| `level` | 선택 | 숫자 레벨 (예: `2` → 로비 배지에 `쉬움 Lv.2` 형태로 표시) |
| `durationSec` | 필수 | 곡의 총 길이(초). 마지막 노트 이후 결과 화면 전환 시점 계산에 사용 |
| `accentColor` | 선택 | 로비 곡 카드의 왼쪽 포인트 색상(HEX 코드) |
| `synthData` | 필수 | `{ events: [...] }` 형태의 내장 신스 반주 이벤트 목록 |
| `notes` | 필수 | 4키 채보 및 키음 정보 배열 |

### `synthData.events` 반주 이벤트 속성

| 필드 | 설명 |
| :--- | :--- |
| `beat` | 소리가 시작되는 박자 (`0`부터 시작, 소수점 가능: `0.5`는 8분음표, `0.25`는 16분음표) |
| `duration` | 소리가 유지되는 길이(박 단위). 생략 시 기본 `0.5`박입니다. |
| `note` | 음이름 문자열 (`'C4'`, `'F#5'`, `'Bb3'` 등 `#`/`b`와 옥타브 조합). 드럼 악기는 `null`로 둡니다. |
| `instrument` | 사용할 내장 악기 이름 (아래 지원 악기 6종 중 선택) |
| `gain` | 음량 (`0.0` ~ `1.0`, 생략 시 기본 `0.25`). 코드 패드 화음은 `0.08`~`0.15` 정도가 적당합니다. |

### `notes` 채보 및 키음(`sound`) 속성

각 노트는 4개 레인(`0`: D, `1`: F, `2`: J, `3`: K)과 단타/롱노트를 지원합니다.

| 필드 | 필수 여부 | 설명 |
| :--- | :--- | :--- |
| `beat` | 필수 | 노트가 판정선에 도달하는 박자 (`0`부터 시작) |
| `lane` | 필수 | 레인 번호 (`0`: D, `1`: F, `2`: J, `3`: K) |
| `length` | 선택 | 생략하거나 `0`이면 단타, `0`보다 큰 숫자면 해당 박 수만큼 누르는 **롱노트** |
| `sound` | 권장 | 타격 시 연주할 키음 객체 `{ note, instrument, durationBeat, gain }`. 생략 시 기본 레인 타격음 재생 |

#### `sound` 키음 객체 세부 필드

| 필드 | 설명 |
| :--- | :--- |
| `note` | 연주할 음이름 (예: `'E5'`, `'C6'`). 올바른 음이름이면 해당 음정으로 직접 연주됩니다. |
| `instrument` | `'bell'`(오르골/벨) 또는 `'epiano'`(일렉트릭 피아노). 다른 값이나 생략 시 `'epiano'`로 재생됩니다. |
| `durationBeat` | 키음이 울리는 길이(박 단위). 생략 시 기본 `0.6`박(내부 최소 `0.28`초 보장)으로 재생됩니다. |
| `gain` | 키음 음량 (생략 시 기본 `0.34`). 판정(`PERFECT` 1.0배 / `GREAT` 0.88배 / `GOOD` 0.72배)에 따라 세기가 조절됩니다. |

### 지원 악기 6종

| 악기 이름 (`instrument`) | 음색 특징 | `note` 필요 여부 | 사용 가능 위치 |
| :--- | :--- | :--- | :--- |
| `epiano` | 부드럽고 따뜻한 일렉트릭 피아노 | 필요 | 반주(`synthData.events`), 키음(`notes[].sound`) |
| `bell` | 맑고 영롱한 오르골/벨 | 필요 | 반주(`synthData.events`), 키음(`notes[].sound`) |
| `bass` | 묵직하고 둥근 로우패스 베이스 | 필요 | 반주(`synthData.events`) |
| `kick` | 단단한 저음 킥 드럼 | 불필요 (`null`) | 반주(`synthData.events`) |
| `snare` | 경쾌한 스네어 드럼 | 불필요 (`null`) | 반주(`synthData.events`) |
| `hat` | 가볍고 짧은 하이햇 심벌 | 불필요 (`null`) | 반주(`synthData.events`) |

---

## 2단계: `songs/index.js`에 곡 등록하기

`games/pastel-rhythm/songs/index.js` 파일에서 새 곡을 `import`한 뒤 `SONGS` 배열에 추가하면 로비 목록에 즉시 표시됩니다.

```javascript
// 리듬게임 수록곡 목록 및 조회 유틸리티

import { pastelBreeze } from './pastel-breeze.js';
import { pastelDrop } from './pastel-drop.js';

export const SONGS = [pastelBreeze, pastelDrop];

export function getSongById(id) {
  return SONGS.find((song) => song.id === id) || SONGS[0];
}
```

---

## 3단계: 브라우저에서 확인하기

1. 프로젝트 루트에서 로컬 개발 서버를 실행합니다.
   ```bash
   python3 scripts/server.py
   ```
2. 브라우저에서 오락실을 열고 **파스텔 리듬**을 실행합니다.
3. 로비 목록에 새 곡이 표시되는지 확인한 뒤 플레이하여 아래 항목을 점검합니다.
   - 반주(`synthData.events`)와 키음(`notes[].sound`)의 음량 균형
   - 노트를 쳤을 때 멜로디가 자연스럽게 이어지는지 여부
   - 롱노트 길이와 동시타 간격의 조작감
4. 곡 파일을 수정한 뒤에는 브라우저를 새로고침(`F5`)하면 빌드 없이 바로 반영됩니다.

---

## 💡 반주와 메인 멜로디 키음 분리 팁

### 1. 노트로 치는 음은 반주(`synthData.events`)에서 빼기
반주에도 메인 멜로디를 그대로 넣어 두면, 플레이어가 노트를 칠 때 반주 음과 키음이 동시에 겹쳐 소리가 탁해지거나 노트를 놓쳐도 멜로디가 그대로 나옵니다.  
기본 수록곡 [pastel-breeze.js](./songs/pastel-breeze.js)의 `attachKeySounds()` / `buildSynthEvents()` 패턴을 참고해 아래처럼 분리하면 연주감이 훨씬 살아납니다.

- **`MELODY_EVENTS`**: 곡 전체의 주선율 이벤트를 먼저 작성합니다.
- **`attachKeySounds(NOTES, MELODY_EVENTS)`**: 각 채보 노트의 `beat`와 일치하는 멜로디 이벤트를 찾아 노트의 `sound`로 매핑하고, 사용된 멜로디 인덱스를 `usedMelodyIndices`에 기록합니다.
- **`buildSynthEvents(usedMelodyIndices)`**: `usedMelodyIndices`에 포함되지 않은 장식음만 남기고, 코드 패드(`epiano`)·베이스(`bass`)·드럼(`kick`, `snare`, `hat`) 반주를 생성해 `synthData.events`에 담습니다.

### 2. 동시타 노트 화음 배정
같은 박자에 2개 이상의 노트를 동시에 배치할 때 멜로디 이벤트가 1개뿐이라면, 나머지 노트에는 해당 마디 코드의 구성음(5음·3음·7음 등)을 보조 키음(`epiano`)으로 배정하면 두 손으로 화음을 짚는 풍성한 연주감을 줄 수 있습니다.

### 3. 채보 안정성 및 시작 여유
- **같은 레인 롱노트 겹침 금지**: 롱노트가 유지되는 동안(`beat` ~ `beat + length`) 같은 `lane`에 다른 노트를 두면 입력이 불가능합니다. 다음 노트와의 사이에 최소 `0.5`박 이상 간격을 두세요.
- **초반 리드인 여유**: 게임 시작 시 `1.8초`의 카운트다운이 있지만, 첫 노트를 `beat: 0` 대신 `beat: 2` 또는 `beat: 4` 이후에 두면 반주 박자를 들은 뒤 안정적으로 진입할 수 있습니다.
- **여운 시간 확보**: `durationSec`는 마지막 멜로디/반주 여운이 끝나는 시점에 맞춰 넉넉히 설정해야 결과 화면으로 넘어가기 전에 소리가 끊기지 않습니다.

### 4. 난이도와 레벨 표기 기준

| `difficulty` | 권장 `level` | 추천 채보 구성 |
| :--- | :--- | :--- |
| `'쉬움'` | `1` ~ `2` | 4분음표 위주 단타, 롱노트 소량, 동시타 최소화 |
| `'보통'` | `3` ~ `5` | 8분음표 연결, 롱노트 + 반대편 단타, 2키 동시타 |
| `'어려움'` | `6` ~ `8` | 빠른 8분/16분음표 패턴, 잦은 동시타 및 교차 롱노트 |
