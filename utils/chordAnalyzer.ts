import type { Chord } from '../types';

const ALL_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const ALL_NOTES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

const MAJOR_SCALE_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const MINOR_SCALE_INTERVALS = [0, 2, 3, 5, 7, 8, 10]; // Natural Minor

const MAJOR_KEY_QUALITIES = ['M7', 'm7', 'm7', 'M7', '7', 'm7', 'm7b5'];
const MINOR_KEY_QUALITIES = ['m7', 'm7b5', 'M7', 'm7', 'm7', 'M7', '7'];

const noteToValue = (note: string): number => {
    const sharpIndex = ALL_NOTES.indexOf(note);
    if (sharpIndex !== -1) return sharpIndex;
    const flatIndex = ALL_NOTES_FLAT.indexOf(note);
    if (flatIndex !== -1) return flatIndex;
    return -1;
};

const getScaleNotes = (key: string): string[] => {
    const isMinor = key.endsWith('m');
    const rootNote = isMinor ? key.slice(0, -1) : key;
    const rootValue = noteToValue(rootNote);
    const intervals = isMinor ? MINOR_SCALE_INTERVALS : MAJOR_SCALE_INTERVALS;

    const useFlats = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb'].includes(rootNote) || ['Dm', 'Gm', 'Cm', 'Fm'].includes(key);
    const noteArray = useFlats ? ALL_NOTES_FLAT : ALL_NOTES;

    return intervals.map(interval => noteArray[(rootValue + interval) % 12]);
};

// Very simplified chord parser
const parseChord = (chordStr: string): { root: string, quality: string } | null => {
    const match = chordStr.match(/^([A-G][#b]?)(.*)/);
    if (!match) return null;
    return { root: match[1], quality: match[2] || 'M' }; // Default to major if no quality
};

const getRomanNumeral = (degree: number, quality: string): string => {
    let roman = ROMAN_NUMERALS[degree];
    if (quality.includes('m') && !quality.includes('m7b5')) {
        roman = roman.toLowerCase();
    } else if (quality.includes('dim') || quality.includes('m7b5')) {
        roman = roman.toLowerCase() + '°';
    }
    // Alterations for secondary dominants etc. would go here. For now, it's diatonic.
    return roman;
};

export const analyzeProgression = (progression: string, key: string): Chord[] => {
    if (!progression.trim() || !key.trim()) return [];

    const scaleNotes = getScaleNotes(key);
    const chordStrings = progression.trim().split(/\s+/);
    const isMinorKey = key.endsWith('m');

    const qualities = isMinorKey ? MINOR_KEY_QUALITIES : MAJOR_KEY_QUALITIES;

    return chordStrings.map(chordStr => {
        const parsed = parseChord(chordStr);
        if (!parsed) return { original: chordStr, roman: '?', degree: -1 };

        const degreeIndex = scaleNotes.indexOf(parsed.root);
        if (degreeIndex === -1) {
            // Non-diatonic chord - needs more advanced logic
            return { original: chordStr, roman: '?', degree: -1 };
        }

        const degree = degreeIndex; // 0-indexed
        const diatonicQuality = qualities[degree];
        let roman = getRomanNumeral(degree, diatonicQuality);

        // Append the actual quality from the chord string (e.g., 7, M7, sus4)
        // This is a simplification. Real analysis is more complex.
        const qualitySuffix = parsed.quality === 'M' ? '' : parsed.quality;

        return {
            original: chordStr,
            roman: `${roman}${qualitySuffix}`,
            degree: degree + 1,
        };
    }).filter(c => c !== null) as Chord[];
};

export const KEYS = [
    ...ALL_NOTES.map(n => `${n}`),
    ...ALL_NOTES.map(n => `${n}m`)
];
