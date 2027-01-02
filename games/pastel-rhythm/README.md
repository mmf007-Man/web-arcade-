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

새 곡을 추가할 때는 일관된 음질과 연주감을 유지하기 위해 아래 규칙과 작업 순서를 따릅니다.

### 1. 제작 원칙 (고정 규칙)
- 외부 MP3/WAV 음원 없이 **Web Audio 내장 신스 반주 + 노트 키음(메인 멜로디 직접 연주)** 방식으로만 제작합니다.
- 1곡당 파일 1개(`songs/{곡id}.js`)로 완결하며, 등록은 `songs/index.js`의 `SONGS` 배열에만 추가합니다.
- 한 곡 안의 모든 노트 키음은 그 곡을 대표하는 주 멜로디 악기 1종(`KEY_INSTRUMENT`)으로 통일합니다. (배경 반주 `synthData.events`는 여러 악기 조합 가능)
- **교차 홀드 금지**: 롱노트가 유지되는 동안 다른 레인에 새 노트를 배치하지 않습니다. (같은 박자에 동시 시작·동시 종료하는 양손 롱노트만 허용)

### 2. 작업 순서 (5단계 워크플로우 + 선택 확장)
- **(선택) 오디오 엔진 악기 확장**: 장르 특색이나 웅장함을 살리기 위해 기존 12종에 없는 악기(예: 브라스, 일렉기타, 칩튠 등)가 필요하면, 곡을 만들기 전에 `utils/sound.js`에 새 신스 악기를 먼저 추가할 수 있습니다. (자세한 방법은 아래 [`오디오 엔진(utils/sound.js)에 새 악기 추가하기`](#-오디오-엔진utilssoundjs에-새-악기-추가하기) 참고)
1. **① 곡 기획**: 제목, 분위기/장르, BPM, 길이(권장 95~115초 (약 1분 35초 ~ 1분 55초, 1절 → 간주/솔로 → 2절 변주 → 파이널 코러스 → 엔딩 풀버전)), 난이도(`쉬움`/`보통`/`어려움`, Lv.1~8), 메인 키음 악기(`epiano`/`bell`/`pluck`/`lead`/`strings`/`violin`/`flute` 등), 카드 색상(`accentColor`)을 결정합니다.
2. **② 코드 진행 & 메인 멜로디 작성**: 마디별 코드 진행(`PROGRESSION`)과 메인 멜로디(`MELODY_EVENTS`)를 박(`beat`) 단위로 구성합니다. (초반 2~4박은 인트로 워밍업, 마지막 1~2마디는 여운 확보)
3. **③ 4키 채보 설계 & 키음 분리**: `NOTES`를 멜로디 음높이 흐름(낮은 음→왼쪽 레인 `0/1`, 높은 음→오른쪽 레인 `2/3`)에 맞춰 배치하고, `attachKeySounds()`로 멜로디를 각 노트의 `sound`에 자동 연결한 뒤, `buildSynthEvents()`에서 해당 멜로디를 빼고 반주(코드 패드·베이스·드럼)만 남깁니다.
4. **④ 곡 등록**: `songs/index.js`에 새 곡을 `import`하고 `SONGS` 배열에 추가합니다.
5. **⑤ 자동 검증 & 실플레이 청음**:
   - **구문 검사**:
     ```bash
     node --check games/pastel-rhythm/songs/{곡id}.js && node --check games/pastel-rhythm/songs/index.js
     ```
   - **데이터 체크**: 모든 노트 키음 누락 0건, 동일 레인 롱노트 겹침 0건, 교차 홀드 0건, 반주 내 메인 멜로디 중복 0건을 확인합니다.
   - **실플레이**: 일반 브라우저(Chrome/Safari)에서 `http://localhost:3000/` 새로고침 후 반주·키음 밸런스와 손맛을 확인합니다.

### 3. 빠른 요청 템플릿 (AI에게 새 곡 추가 요청 시)
```text
파스텔 리듬에 새 곡 추가해줘 — 분위기: 경쾌한 시티팝, BPM: 124, 난이도: 보통 Lv.4, 악기: 일렉피아노 위주
(새 악기 추가 포함) 파스텔 리듬에 새 곡 추가해줘 — 분위기: 웅장한 판타지 행진곡, BPM: 118, 난이도: 보통 Lv.5, 필요 시 utils/sound.js에 brass(금관) 악기 추가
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
| `instrument` | 사용할 내장 악기 이름 (아래 지원 악기 12종 중 선택) |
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
| `instrument` | 키음 지원 7종: `'epiano'`(일렉트릭 피아노), `'bell'`(오르골/벨), `'pluck'`(가야금/하프 플럭), `'lead'`(신스 리드), `'strings'`(스트링 패드), `'violin'`(솔로 바이올린), `'flute'`(플루트/피리). 다른 값이나 생략 시 `'epiano'`로 재생됩니다. |
| `durationBeat` | 키음이 울리는 길이(박 단위). 생략 시 기본 `0.6`박(내부 최소 `0.28`초 보장)으로 재생됩니다. |
| `gain` | 키음 음량 (생략 시 기본 `0.34`). 판정(`PERFECT` 1.0배 / `GREAT` 0.88배 / `GOOD` 0.72배)에 따라 세기가 조절됩니다. |

### 지원 악기 12종 (키음 지원 7종)

| 악기 이름 (`instrument`) | 음색 특징 | `note` 필요 여부 | 사용 가능 위치 |
| :--- | :--- | :--- | :--- |
| `epiano` | 부드럽고 따뜻한 일렉트릭 피아노 | 필요 | 반주(`synthData.events`), 키음(`notes[].sound`) |
| `bell` | 맑고 영롱한 오르골/벨 | 필요 | 반주(`synthData.events`), 키음(`notes[].sound`) |
| `pluck` | 가야금·하프·어쿠스틱 현을 튕기는 맑고 탄력 있는 플럭 | 필요 | 반주(`synthData.events`), 키음(`notes[].sound`) |
| `lead` | K-POP 및 게임 BGM용 세련되고 맑은 신스 리드 | 필요 | 반주(`synthData.events`), 키음(`notes[].sound`) |
| `strings` | 웅장한 오케스트라 스트링 패드 | 필요 | 반주(`synthData.events`), 키음(`notes[].sound`) |
| `violin` | 비브라토와 바디 공명이 살아있는 선명하고 서정적인 솔로 바이올린 | 필요 | 반주(`synthData.events`), 키음(`notes[].sound`) |
| `flute` | 은은한 숨결과 부드러운 비브라토가 느껴지는 맑은 플루트/피리 | 필요 | 반주(`synthData.events`), 키음(`notes[].sound`) |
| `bass` | 묵직하고 둥근 로우패스 베이스 | 필요 | 반주(`synthData.events`) |
| `drum` | 오케스트라 팀파니 및 국악 북 울림 타격음 | 선택 (`null` 시 기본 북, 음정 지정 시 팀파니) | 반주(`synthData.events`) |
| `kick` | 단단한 저음 킥 드럼 | 불필요 (`null`) | 반주(`synthData.events`) |
| `snare` | 경쾌한 스네어 드럼 | 불필요 (`null`) | 반주(`synthData.events`) |
| `hat` | 가볍고 짧은 하이햇 심벌 | 불필요 (`null`) | 반주(`synthData.events`) |

### 🎹 오디오 엔진(`utils/sound.js`)에 새 악기 추가하기

기존 12종 외에 브라스(`brass`), 일렉기타(`guitar`), 칩튠(`chiptune`) 등 장르에 맞는 신스 음색이 필요하면 `games/pastel-rhythm/utils/sound.js`의 `RhythmAudio` 클래스에 아래 **4곳**을 순서대로 반영합니다.

1. **합성 메서드 구현 (`RhythmAudio._play{악기명}`)**
   - 주파수·필터·디튠·엔벨로프 등 조절 상수는 `utils/sound.js` 상단에 `UPPER_SNAKE_CASE`로 모읍니다.
   - `RhythmAudio` 클래스 안에 `_play{악기명}(freq, startTime, durationSec, level, targetGain = this.musicGain)` 메서드를 작성합니다. (음정 없는 타악기는 `freq` 생략 가능, 노이즈 어택이 필요하면 `this.noiseBuffer` 활용)
   - 생성한 오실레이터·필터·게인 노드는 최종적으로 `targetGain`에 연결하고, `stop()` 시점을 엔벨로프 종료 이후로 잡아 클릭 노이즈를 방지합니다.

   ```javascript
   // 예: utils/sound.js 상단 상수 + RhythmAudio 메서드
   const BRASS_FILTER_START_FREQ = 650;
   const BRASS_FILTER_PEAK_FREQ = 2600;

   _playBrass(freq, startTime, durationSec, level, targetGain = this.musicGain) {
     const osc = this.ctx.createOscillator();
     const filter = this.ctx.createBiquadFilter();
     const env = this.ctx.createGain();
     // ... 오실레이터·필터·엔벨로프 설정 후 env.connect(targetGain)
   }
   ```

2. **반주 스케줄러 연결 (`_triggerInstrument`)**
   - `_triggerInstrument(event, startTime)`의 `if / else if` 분기에 `instrument === '{악기명}'` 조건을 추가해 반주(`synthData.events`)에서 재생되도록 연결합니다.
   - 음정이 필수인 악기는 `instrument === '{악기명}' && freq`로 검사합니다.

   ```javascript
   } else if (instrument === 'brass' && freq) {
     this._playBrass(freq, startTime, durationSec, gain);
   }
   ```

3. **키음 연주 연결 (`playHit`, 멜로디용 악기인 경우)**
   - 플레이어가 노트를 직접 칠 때(`notes[].sound`)도 사용할 악기라면, `playHit(judgementType, lane, keySound)` 내부의 `if (keyFreq)` 블록에 `keySound.instrument` 분기를 추가하고 마지막 인자로 `this.sfxGain`을 넘깁니다.

   ```javascript
   } else if (keySound.instrument === 'brass') {
     this._playBrass(keyFreq, now, durationSec, level, this.sfxGain);
   }
   ```

4. **문서 갱신 및 구문 검증**
   - 위 `지원 악기 12종` 표(및 `sound.instrument` 설명)에 새 악기 이름·음색 특징·`note` 필요 여부·사용 가능 위치를 추가합니다.
   - 아래 명령으로 문법 오류 여부를 확인한 뒤, 실제 곡에 적용해 반주·키음 음량 밸런스를 청음합니다.

   ```bash
   node --check games/pastel-rhythm/utils/sound.js
   ```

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
- **교차 홀드 금지**: 롱노트가 유지되는 동안(`beat` ~ `beat + length`) 다른 레인에 새 노트를 배치하지 않습니다. (같은 박자에 동시 시작·동시 종료하는 양손 롱노트만 허용)
- **초반 리드인 여유**: 게임 시작 시 `1.8초`의 카운트다운이 있지만, 첫 노트를 `beat: 0` 대신 `beat: 2` 또는 `beat: 4` 이후에 두면 반주 박자를 들은 뒤 안정적으로 진입할 수 있습니다.
- **여운 시간 확보**: `durationSec`는 마지막 멜로디/반주 여운이 끝나는 시점에 맞춰 넉넉히 설정해야 결과 화면으로 넘어가기 전에 소리가 끊기지 않습니다.

### 4. 난이도와 레벨 표기 기준

| `difficulty` | 권장 `level` | 추천 채보 구성 |
| :--- | :--- | :--- |
| `'쉬움'` | `1` ~ `2` | 4분음표 위주 단타, 롱노트 소량, 동시타 최소화 |
| `'보통'` | `3` ~ `5` | 8분음표 연결, 롱노트, 2키 동시타 |
| `'어려움'` | `6` ~ `8` | 빠른 8분/16분음표 패턴, 잦은 동시타 및 양손 동시 롱노트 |

---

## 📜 오디오 샘플 라이선스 및 출처

파스텔 리듬의 오디오 엔진(`utils/sound.js`)은 더욱 풍부하고 자연스러운 연주음을 제공하기 위해 실제 악기 사운드폰트 샘플을 사용하며, 오프라인 환경에서도 끊김 없이 플레이할 수 있도록 내장 신스 자동 폴백 구조를 지원합니다.

- **원본 사운드폰트**: [FluidR3_GM](https://member.keymusician.com/Member/FluidR3_GM/index.html) (Frank Wen, **MIT License**)
- **웹 배포 패키지**: [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) (Benjamin Gleitzman, **MIT / CC-BY 3.0**)
- **동작 및 오프라인 폴백**:
  - 곡 시작 전(`prepare(song)`) 해당 곡에서 실제로 사용하는 악기와 음정만 CDN(jsDelivr 기본, GitHub Pages 폴백)에서 선택적으로 불러와 디코딩하며, 한 번 불러온 샘플은 곡 전환·재실행 시 캐시에서 즉시 재사용합니다.
  - 펀치감과 즉각적인 응답이 중요한 드럼 3종(`kick`, `snare`, `hat`)은 Web Audio API 합성을 유지합니다.
  - 오프라인 상태이거나 네트워크 지연(최대 8초 타임아웃)·로드 실패가 발생해도 게임 진입이 막히지 않으며, 기존 Web Audio API 내장 신스로 자동 폴백되어 정상 연주할 수 있습니다.

---

## 🎼 명곡 MIDI 수록 출처 및 확장 오디오 옵션

### 1. 연주 사운드 모드 (`soundMode`) & 곡별 프로파일 (`audioProfile`)
- **연주 사운드 모드**: 로비 하단 `연주 사운드` 토글(`arcade_pastel_rhythm_sound_mode`)에서 선택할 수 있습니다.
  - **`full` (`완성곡 + 타격음`, 기본값)**: 곡 전체 선율·반주를 끊김 없이 재생하고, 노트 타격 시 장르별 타격음(`crisp`, `wood`, `soft`, `bell`, `8bit`, `edm`)을 얹습니다.
  - **`keysound` (`키음 직접 연주`)**: 플레이어가 노트를 칠 때 해당 노트의 멜로디 음정을 직접 연주합니다. (`isFullMixSynth: true`인 명곡 MIDI는 `isChartMelody` 마킹 이벤트만 반주에서 자동 제외됩니다.)
- **곡별 드럼 키트 (`audioProfile.drumKit`)**: `acoustic`, `edm909`, `trap808`, `rock`, `chiptune`, `orchestra` 6종을 곡 특성에 맞게 지정할 수 있습니다.
- **실제 MIDI 정밀 타이밍 포맷 (`songs/midi-utils.js`)**:
  - `unpackMidiSongData(rawEvents, rawNotes, instTable)`를 통해 초 단위(`timeSec`, `durationSec`, `lengthSec`)와 강약·동시발음 정규화가 반영된 명곡 MIDI 데이터를 경량 튜플 배열로 관리합니다.
  - `RhythmEngine`과 `RhythmAudio`는 기존 `beat`/`length`/`durationBeat` 포맷과 `timeSec`/`lengthSec`/`durationSec` 포맷을 모두 지원합니다.

### 2. 명곡 MIDI 출처 및 라이선스
`marmooo/classical-midi-db`를 통해 수집한 퍼블릭 도메인 및 CC-BY-4.0 악보 데이터를 변환해 수록했습니다.

- **Public Domain (Mutopia Project)**:
  - 에릭 사티 — *Gymnopédie No. 1* (`gymnopedie-no1`)
  - 베토벤 — *Für Elise* (`fur-elise`)
  - 스콧 조플린 — *The Entertainer* (`the-entertainer`)
  - 모차르트 — *Rondo Alla Turca* (`turkish-march`)
  - 그리그 — *In the Hall of the Mountain King* (`mountain-king`)
  - 쇼팽 — *Valse Op. 64, No. 1 (Minute Waltz)* (`minute-waltz`)
  - 바흐 — *Toccata and Fugue in D Minor BWV 565* (`toccata-fugue`)
  - 쇼팽 — *Étude Op. 10, No. 12 (Revolutionary)* (`revolutionary-etude`)
- **Public Domain (Classical Music Symposium)**:
  - 차이콥스키 — *Dance of the Sugar Plum Fairy* (`sugar-plum-fairy`)
  - 바그너 — *Ride of the Valkyrie* (`ride-of-valkyrie`)
- **CC-BY-4.0 (Mutopia Project)**:
  - 요한 파헬벨 — *Canon per 3 Violini e Basso (Canon in D)* (`canon-bloom`)
