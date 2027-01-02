// MIDI 압축 이벤트·노트 배열을 리듬게임 런타임 형식으로 복원하는 유틸리티

const SHARP_NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const DEFAULT_INSTRUMENT = 'epiano';

// MIDI 번호(0~127)를 표준 음정 문자열(예: 60 -> 'C4')로 변환
function midiToNoteName(midiNum) {
  if (typeof midiNum !== 'number' || midiNum < 0 || midiNum > 127) {
    return null;
  }
  const pitchClass = midiNum % 12;
  const octave = Math.floor(midiNum / 12) - 1;
  return `${SHARP_NOTE_NAMES[pitchClass]}${octave}`;
}

function resolveInstrument(instTable, instIdx) {
  if (Array.isArray(instTable) && instTable[instIdx]) {
    return instTable[instIdx];
  }
  return DEFAULT_INSTRUMENT;
}

export function unpackMidiSongData(rawEvents, rawNotes, instTable) {
  const safeEvents = Array.isArray(rawEvents) ? rawEvents : [];
  const safeNotes = Array.isArray(rawNotes) ? rawNotes : [];

  const events = safeEvents.map((entry) => {
    const [timeSec, durSec, midiNum, instIdx, gainInt, isChartMelody] = entry;
    const note = midiNum === null || typeof midiNum !== 'number' || midiNum < 0
      ? null
      : midiToNoteName(midiNum);
    return {
      timeSec,
      durationSec: durSec,
      note,
      instrument: resolveInstrument(instTable, instIdx),
      gain: gainInt / 1000,
      isChartMelody: Boolean(isChartMelody),
    };
  });

  const notes = safeNotes.map((entry) => {
    const [timeSec, lane, rawLengthSec, midiNum, instIdx, durSec, gainInt] = entry;
    const lengthSec = rawLengthSec > 0 ? rawLengthSec : 0;
    const note = midiNum === null || typeof midiNum !== 'number' || midiNum < 0
      ? null
      : midiToNoteName(midiNum);
    return {
      timeSec,
      lane,
      lengthSec,
      sound: {
        note,
        instrument: resolveInstrument(instTable, instIdx),
        durationSec: durSec,
        gain: gainInt / 1000,
      },
    };
  });

  return { events, notes };
}
