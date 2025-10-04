import { noteToFrequency, getIntervalFrequency } from './musicTheory';

let audioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

// Sample-based playback setup (Piano F sample)
const SAMPLE_URL = '/SE/Piano_F.mp3';
const SAMPLE_BASE_NOTE = 'F4';
const SAMPLE_BASE_FREQ = noteToFrequency(SAMPLE_BASE_NOTE)!; // 349.23 Hz

let sampleBuffer: AudioBuffer | null = null;
let sampleLoadPromise: Promise<void> | null = null;

export type AudioEngine = 'auto' | 'piano' | 'synth';
let currentEngine: AudioEngine = 'auto';
export const setAudioEngine = (engine: AudioEngine) => { currentEngine = engine; };
export const getAudioEngine = (): AudioEngine => currentEngine;

const tryFetchBuffer = async (url: string, context: AudioContext): Promise<AudioBuffer | null> => {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const arrayBuf = await res.arrayBuffer();
    return await context.decodeAudioData(arrayBuf);
  } catch {
    return null;
  }
};

const loadSampleIfNeeded = async (): Promise<void> => {
  if (sampleBuffer) return;
  if (!sampleLoadPromise) {
    sampleLoadPromise = (async () => {
      try {
        const context = getAudioContext();
        // Try absolute and relative paths for dev/build compatibility
        sampleBuffer = await tryFetchBuffer(SAMPLE_URL, context)
          || await tryFetchBuffer('SE/Piano_F.mp3', context)
          || await tryFetchBuffer('/public/SE/Piano_F.mp3', context);
      } catch (e) {
        console.warn('Failed to load piano sample, falling back to oscillator.', e);
        sampleBuffer = null;
      }
    })();
  }
  await sampleLoadPromise;
};

const playFrequencies = async (frequencies: number[], duration: number, delay: number = 0, volume: number = 0.5) => {
  // Prevent Web Audio API error with values that are effectively zero.
  if (volume < 0.001) {
    return;
  }

  const context = getAudioContext();
  // Attempt to resume audio context on user gesture
  try { if (context.state === 'suspended') { await context.resume(); } } catch {}

  const startTime = context.currentTime + delay;
  const stopTime = startTime + duration;

  const mainGain = context.createGain();
  mainGain.gain.setValueAtTime(0.0001, startTime);
  mainGain.gain.exponentialRampToValueAtTime(volume, startTime + 0.05);
  mainGain.gain.exponentialRampToValueAtTime(0.0001, stopTime);
  mainGain.connect(context.destination);

  await loadSampleIfNeeded();

  const wantSample = currentEngine === 'piano' || (currentEngine === 'auto' && sampleBuffer);

  if (wantSample && sampleBuffer) {
    // Use sample-based playback with playbackRate pitch shifting
    frequencies.forEach(freq => {
      const src = context.createBufferSource();
      src.buffer = sampleBuffer!;
      const playbackRate = freq / SAMPLE_BASE_FREQ;
      // clamp to reasonable range to avoid extreme artifacts
      src.playbackRate.setValueAtTime(Math.max(0.25, Math.min(4.0, playbackRate)), startTime);
      src.connect(mainGain);
      try {
        src.start(startTime);
        src.stop(stopTime);
      } catch (_) {
        // ignore if scheduling errors occur
      }
    });
    return;
  }

  // Fallback or explicitly requested synth: triangle oscillator synthesis
  frequencies.forEach(freq => {
    const oscillator = context.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(freq, startTime);
    oscillator.connect(mainGain);
    oscillator.start(startTime);
    oscillator.stop(stopTime);
  });
};

export const playNote = (note: string, duration = 0.5, volume = 0.5): Promise<void> => {
  return new Promise(async resolve => {
    const freq = noteToFrequency(note);
    if (freq) {
      await playFrequencies([freq], duration, 0, volume);
    }
    setTimeout(resolve, (duration + 0.1) * 1000);
  });
};

export const playInterval = (note1: string, semitones: number, duration = 0.5, volume = 0.5): Promise<void> => {
  return new Promise(async resolve => {
    const freq1 = noteToFrequency(note1);
    if (!freq1) {
      resolve();
      return;
    }
    const freq2 = getIntervalFrequency(freq1, semitones);
    await playFrequencies([freq1], duration, 0, volume);
    await playFrequencies([freq2], duration, duration + 0.2, volume);
    setTimeout(resolve, (duration * 2 + 0.3) * 1000);
  });
};

export const playChord = (notes: string[], duration = 1, volume = 0.5): Promise<void> => {
  return new Promise(async resolve => {
    const frequencies = notes.map(noteToFrequency).filter((f): f is number => f !== null);
    if (frequencies.length > 0) {
      await playFrequencies(frequencies, duration, 0, volume);
    }
    setTimeout(resolve, (duration + 0.1) * 1000);
  });
};

export const playProgression = async (progression: string[][], durationPerChord = 0.8, delay = 0.1, volume = 0.5): Promise<void> => {
    for (const chord of progression) {
        await playChord(chord, durationPerChord, volume);
        await new Promise(resolve => setTimeout(resolve, delay * 1000));
    }
};
