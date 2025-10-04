export const ALL_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const A4 = 440.0;
const A4_INDEX = ALL_NOTES.indexOf('A');

export const noteToFrequency = (note: string): number | null => {
    const match = note.match(/^([A-G]#?)([0-9])$/);
    if (!match) return null;

    const noteName = match[1];
    const octave = parseInt(match[2], 10);
    
    let noteIndex = ALL_NOTES.indexOf(noteName);
    if (noteIndex === -1) return null;

    const semitonesFromA4 = (noteIndex - A4_INDEX) + (octave - 4) * 12;
    return A4 * Math.pow(2, semitonesFromA4 / 12);
};

export const getIntervalFrequency = (baseFreq: number, semitones: number): number => {
    return baseFreq * Math.pow(2, semitones / 12);
};

export const INTERVALS: Record<string, number> = {
    'Minor 2nd': 1,
    'Major 2nd': 2,
    'Minor 3rd': 3,
    'Major 3rd': 4,
    'Perfect 4th': 5,
    'Tritone': 6,
    'Perfect 5th': 7,
    'Minor 6th': 8,
    'Major 6th': 9,
    'Minor 7th': 10,
    'Major 7th': 11,
    'Octave': 12,
};

// FIX: Renamed 7th chord keys to avoid collision with interval names.
export const CHORD_TYPES: Record<string, number[]> = {
    'Major': [0, 4, 7],
    'Minor': [0, 3, 7],
    'Diminished': [0, 3, 6],
    'Augmented': [0, 4, 8],
    'Major 7th Chord': [0, 4, 7, 11],
    'Minor 7th Chord': [0, 3, 7, 10],
    'Dominant 7th': [0, 4, 7, 10],
};

// FIX: Removed duplicate keys and added new keys for 7th chords.
export const TERM_TRANSLATIONS: Record<string, string> = {
    'Minor 2nd': '단2도',
    'Major 2nd': '장2도',
    'Minor 3rd': '단3도',
    'Major 3rd': '장3도',
    'Perfect 4th': '완전4도',
    'Tritone': '트라이톤',
    'Perfect 5th': '완전5도',
    'Minor 6th': '단6도',
    'Major 6th': '장6도',
    'Minor 7th': '단7도',
    'Major 7th': '장7도',
    'Octave': '옥타브',
    'Major': '장조',
    'Minor': '단조',
    'Diminished': '감화음',
    'Augmented': '증화음',
    'Major 7th Chord': '메이저 7th',
    'Minor 7th Chord': '마이너 7th',
    'Dominant 7th': '도미넌트 7th',
};


export const getChordNotes = (rootNote: string, chordType: string): string[] => {
    const rootMatch = rootNote.match(/^([A-G]#?)([0-9])$/);
    if (!rootMatch) return [];

    const rootName = rootMatch[1];
    const octave = parseInt(rootMatch[2], 10);
    const rootIndex = ALL_NOTES.indexOf(rootName);
    
    const intervals = CHORD_TYPES[chordType];
    if (!intervals) return [];

    return intervals.map(interval => {
        const noteIndex = rootIndex + interval;
        const noteOctave = octave + Math.floor(noteIndex / 12);
        const noteName = ALL_NOTES[noteIndex % 12];
        return `${noteName}${noteOctave}`;
    });
};

export const getRandomNote = (minNote = 'C4', maxNote = 'C6'): string => {
    const minNoteIndex = ALL_NOTES.indexOf(minNote.slice(0, -1)) + parseInt(minNote.slice(-1), 10) * 12;
    const maxNoteIndex = ALL_NOTES.indexOf(maxNote.slice(0, -1)) + parseInt(maxNote.slice(-1), 10) * 12;
    const randomIndex = Math.floor(Math.random() * (maxNoteIndex - minNoteIndex + 1)) + minNoteIndex;
    
    const octave = Math.floor(randomIndex / 12);
    const noteName = ALL_NOTES[randomIndex % 12];
    return `${noteName}${octave}`;
};

export const COMMON_PROGRESSIONS: string[][] = [
    ['I', 'V', 'vi', 'IV'],
    ['I', 'IV', 'V', 'I'],
    ['vi', 'IV', 'I', 'V'],
    ['ii', 'V', 'I', 'I'],
    ['I', 'vi', 'IV', 'V'],
];

export const MAJOR_SCALE_DEGREES: Record<string, { root: number, type: string }> = {
    'I': { root: 0, type: 'Major' },
    'ii': { root: 2, type: 'Minor' },
    'iii': { root: 4, type: 'Minor' },
    'IV': { root: 5, type: 'Major' },
    'V': { root: 7, type: 'Major' },
    'vi': { root: 9, type: 'Minor' },
    'vii°': { root: 11, type: 'Diminished' },
};