// --- CONSTANTS ---
const NOTES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const KEY_SIGNATURES: Record<string, 'sharps' | 'flats'> = {
    'C': 'sharps', 'G': 'sharps', 'D': 'sharps', 'A': 'sharps', 'E': 'sharps', 'B': 'sharps', 'F#': 'sharps', 'C#': 'sharps',
    'F': 'flats', 'Bb': 'flats', 'Eb': 'flats', 'Ab': 'flats', 'Db': 'flats', 'Gb': 'flats', 'Cb': 'flats',
    'Am': 'sharps', 'Em': 'sharps', 'Bm': 'sharps', 'F#m': 'sharps', 'C#m': 'sharps', 'G#m': 'sharps', 'D#m': 'sharps', 'A#m': 'sharps',
    'Dm': 'flats', 'Gm': 'flats', 'Cm': 'flats', 'Fm': 'flats', 'Bbm': 'flats', 'Ebm': 'flats', 'Abm': 'flats',
};
const MAJOR_SCALE_INTERVALS = { 'I': 0, 'II': 2, 'III': 4, 'IV': 5, 'V': 7, 'VI': 9, 'VII': 11 };
const ROMAN_REGEX = /^(b|#)?(I|II|III|IV|V|VI|VII|i|ii|iii|iv|v|vi|vii)(°|o|dim|ø|\+)?(.*)$/;
const CIRCLE_OF_FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];

// --- CORE UTILITIES ---

const noteToValue = (note: string): number => {
    const sanitizedNote = note.replace(/m$/, ''); // Remove 'm' for minor keys
    const sharpIndex = NOTES_SHARP.indexOf(sanitizedNote);
    if (sharpIndex !== -1) return sharpIndex;
    const flatIndex = NOTES_FLAT.indexOf(sanitizedNote);
    if (flatIndex !== -1) return flatIndex;
    throw new Error(`Invalid note: ${note}`);
};

const valueToNote = (value: number, useSharps: boolean): string => {
    const index = (value + 12) % 12;
    return useSharps ? NOTES_SHARP[index] : NOTES_FLAT[index];
};

const parseChord = (chordStr: string): { root: string, quality: string, bass?: string } => {
    const parts = chordStr.split('/');
    const mainChord = parts[0];
    const bass = parts[1];
    
    const match = mainChord.match(/^([A-G][#b]?)(.*)/);
    if (!match) throw new Error(`Invalid chord format: ${chordStr}`);
    
    return { root: match[1], quality: match[2], bass };
};

const romanToScaleDegree = (roman: string): { degree: number, quality: string } => {
    const romanUpper = roman.toUpperCase();
    for (const [name, interval] of Object.entries(MAJOR_SCALE_INTERVALS)) {
        if (romanUpper === name) {
            return {
                degree: interval,
                quality: roman === romanUpper ? '' : 'm' // Major for uppercase, minor for lowercase
            };
        }
    }
    throw new Error(`Invalid Roman numeral root: ${roman}`);
};

// --- TRANSPOSITION LOGIC ---

const transposeNote = (note: string, interval: number, targetKey: string): string => {
    const useSharps = KEY_SIGNATURES[targetKey] === 'sharps';
    const value = noteToValue(note);
    return valueToNote(value + interval, useSharps);
};

const transposeSingleChord = (chordStr: string, interval: number, targetKey: string): string => {
    const { root, quality, bass } = parseChord(chordStr);
    const newRoot = transposeNote(root, interval, targetKey);
    const newBass = bass ? transposeNote(bass, interval, targetKey) : undefined;
    
    return `${newRoot}${quality}${newBass ? `/${newBass}` : ''}`;
};

// FIX: Export `romanToChord` to make it accessible to other modules.
export const romanToChord = (romanStr: string, key: string): string => {
    const match = romanStr.match(ROMAN_REGEX);
    if (!match) return romanStr; // Return as is if not a valid roman numeral

    const [, alteration, numeral, diminished, qualitySuffix] = match;
    
    const isMinorKey = key.endsWith('m');
    const keyRootValue = noteToValue(key);
    const useSharps = KEY_SIGNATURES[key] === 'sharps';

    const intervals = isMinorKey ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
    
    const romanMap: { [key: string]: number } = {'I':0, 'II':1, 'III':2, 'IV':3, 'V':4, 'VI':5, 'VII':6};
    const degreeIndex = romanMap[numeral.toUpperCase()];

    let noteValue = keyRootValue + intervals[degreeIndex];

    if (alteration === 'b') noteValue--;
    if (alteration === '#') noteValue++;

    const chordRoot = valueToNote(noteValue, useSharps);

    const isUpperCase = numeral[0] === numeral[0].toUpperCase();
    let quality = isUpperCase ? '' : 'm';

    // Basic diatonic qualities for major keys
    if (!isMinorKey) {
        if (['I', 'IV'].includes(numeral)) quality = 'maj7';
        if (['ii', 'iii', 'vi'].includes(numeral)) quality = 'm7';
        if (numeral === 'V') quality = '7';
        if (numeral === 'vii') quality = 'm7b5';
    }
    // More precise quality from numeral
    if(diminished === '°' || diminished === 'o' || diminished === 'dim') quality = 'dim';
    if(diminished === 'ø') quality = 'm7b5';
    if(diminished === '+') quality = 'aug';


    return `${chordRoot}${quality}${qualitySuffix}`;
};


const isRomanNumeral = (input: string): boolean => {
    return ROMAN_REGEX.test(input);
}

// --- PUBLIC API ---

export const transposeProgression = (progression: string, fromKey: string, toKey: string): string => {
    const chords = progression.trim().split(/\s+/);
    if (chords.length === 0) return '';
    
    if (isRomanNumeral(chords[0])) {
        // Handle Roman Numeral Input
        return chords.map(roman => romanToChord(roman, toKey)).join(' ');
    } else {
        // Handle Chord Name Input
        const interval = noteToValue(toKey) - noteToValue(fromKey);
        return chords.map(chord => transposeSingleChord(chord, interval, toKey)).join(' ');
    }
};

export const transposeToAllKeys = (progression: string, fromKey: string): { key: string, progression: string }[] => {
    return CIRCLE_OF_FIFTHS.map(targetKey => {
        return {
            key: targetKey,
            progression: transposeProgression(progression, fromKey, targetKey),
        };
    });
};