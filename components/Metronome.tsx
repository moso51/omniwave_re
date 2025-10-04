
import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Library } from '../types';

interface MetronomeProps {
  library: Library;
}

// --- Sub-components ---

const BeatIndicator: React.FC<{ beatsPerMeasure: number; currentBeat: number }> = ({ beatsPerMeasure, currentBeat }) => {
  const beats = Array.from({ length: beatsPerMeasure }, (_, i) => i + 1);
  return (
    <div className="flex justify-center items-center gap-4 my-8 h-10">
      {beats.map(beat => (
        <div
          key={beat}
          className={`w-6 h-6 rounded-full transition-all duration-100 ease-in-out
            ${currentBeat === beat 
              ? (beat === 1 ? 'bg-cyan-400 scale-125 shadow-lg shadow-cyan-500/50' : 'bg-slate-300 scale-110') 
              : 'bg-slate-700'}`}
        />
      ))}
    </div>
  );
};

// FIX: Corrected syntax error in viewBox attribute.
const VolumeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon></svg>;
const PlayIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>;
const PauseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"></path></svg>;

// --- Main Component ---

const Metronome: React.FC<MetronomeProps> = ({ library }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [bpm, setBpm] = useState(120);
    const [beatsPerMeasure, setBeatsPerMeasure] = useState(4);
    const [subdivision, setSubdivision] = useState(1);
    const [currentBeat, setCurrentBeat] = useState(0);
    const [volume, setVolume] = useState(0.5);

    const audioContextRef = useRef<AudioContext | null>(null);
    const schedulerRef = useRef<number | null>(null);
    const nextNoteTimeRef = useRef<number>(0);
    const currentBeatInMeasureRef = useRef<number>(0);
    const subdivisionIndexRef = useRef<number>(0); // 0..subdivision-1 within a beat

    const lookahead = 25.0; // ms
    const scheduleAheadTime = 0.1; // s

    const playTick = useCallback((time: number, freq: number, gainValue: number) => {
        if (!audioContextRef.current || gainValue < 0.001) return;
        
        const context = audioContextRef.current;
        const osc = context.createOscillator();
        const gain = context.createGain();

        osc.connect(gain);
        gain.connect(context.destination);

        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(gainValue, time + 0.01);
        gain.gain.linearRampToValueAtTime(0, time + 0.05);

        osc.start(time);
        osc.stop(time + 0.05);
    }, []);

    const scheduler = useCallback(() => {
        const context = audioContextRef.current;
        if (!context) return;
        
        while (true) {
            const secondsPerBeat = 60.0 / bpm;
            const timePerSubdivision = secondsPerBeat / Math.max(1, subdivision);
            const dynamicAhead = Math.max(scheduleAheadTime, secondsPerBeat); // ensure we schedule at least one full beat ahead
            if (nextNoteTimeRef.current >= context.currentTime + dynamicAhead) break;

            const isMainBeat = subdivisionIndexRef.current % Math.max(1, subdivision) === 0;
            const scheduleTime = nextNoteTimeRef.current;

            if (isMainBeat) {
                const isAccent = currentBeatInMeasureRef.current % beatsPerMeasure === 0;
                playTick(scheduleTime, isAccent ? 880 : 440, volume);

                const beatToShow = (currentBeatInMeasureRef.current % beatsPerMeasure) + 1;
                const timeoutDelay = (scheduleTime - context.currentTime) * 1000;
                if (timeoutDelay > 0) {
                    setTimeout(() => setCurrentBeat(beatToShow), timeoutDelay);
                }
            } else {
                playTick(scheduleTime, 330, volume * 0.7);
            }

            // Advance to next subdivision
            nextNoteTimeRef.current += timePerSubdivision;
            subdivisionIndexRef.current = (subdivisionIndexRef.current + 1) % Math.max(1, subdivision);

            // On wrap-around to main beat, advance the beat count
            if (subdivisionIndexRef.current === 0) {
                currentBeatInMeasureRef.current++;
            }
        }
    }, [bpm, beatsPerMeasure, subdivision, volume, playTick]);
    
    useEffect(() => {
        if (isPlaying) {
            if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume();
            }
            
            nextNoteTimeRef.current = audioContextRef.current!.currentTime + 0.1;
            currentBeatInMeasureRef.current = 0;
            subdivisionIndexRef.current = 0;
            
            schedulerRef.current = window.setInterval(scheduler, lookahead);
        } else {
            if (schedulerRef.current) {
                clearInterval(schedulerRef.current);
                schedulerRef.current = null;
            }
            setCurrentBeat(0);
        }
        
        return () => {
            if (schedulerRef.current) {
                clearInterval(schedulerRef.current);
            }
        };
    }, [isPlaying, scheduler]);

    const handleStartStop = () => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        if (audioContextRef.current.state === 'suspended') {
            audioContextRef.current.resume();
        }
        setIsPlaying(!isPlaying);
    };

    const subdivisionOptions = [
        { value: 1, label: '4분' },
        { value: 2, label: '8분' },
        { value: 3, label: '셋잇단' },
        { value: 4, label: '16분' },
    ];
    
    return (
        <>
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${library.color} flex items-center justify-center`}>
                        {library.icon}
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-white">{library.title}</h1>
                        <p className="text-slate-300 text-lg mt-1">{library.description}</p>
                    </div>
                </div>
            </div>

            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-8 max-w-2xl mx-auto flex flex-col items-center">
                <div className="text-center">
                    <span className="text-8xl font-bold font-mono text-white tracking-tighter">{bpm}</span>
                    <span className="text-2xl font-semibold text-slate-400 ml-2">BPM</span>
                </div>

                <BeatIndicator beatsPerMeasure={beatsPerMeasure} currentBeat={currentBeat} />

                <div className="w-full space-y-6">
                    <div>
                        <input
                            type="range"
                            min="40"
                            max="240"
                            value={bpm}
                            onChange={e => setBpm(Number(e.target.value))}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-xs text-slate-400 mt-1">
                            <span>40</span>
                            <span>240</span>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="text-sm font-medium text-slate-300">박자</label>
                            <div className="flex gap-2 mt-1">
                                {[2, 3, 4, 6].map(beats => (
                                <button
                                    key={beats}
                                    onClick={() => setBeatsPerMeasure(beats)}
                                    className={`flex-1 py-2 rounded-md text-sm font-semibold transition-colors ${beatsPerMeasure === beats ? 'bg-cyan-500 text-white' : 'bg-slate-800 hover:bg-slate-700'}`}
                                >
                                    {beats}/4
                                </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-slate-300">세부 분할</label>
                            <div className="flex gap-2 mt-1">
                                {subdivisionOptions.map(opt => (
                                <button
                                    key={opt.value}
                                    onClick={() => setSubdivision(opt.value)}
                                    className={`flex-1 py-2 rounded-md text-sm font-semibold transition-colors ${subdivision === opt.value ? 'bg-cyan-500 text-white' : 'bg-slate-800 hover:bg-slate-700'}`}
                                >
                                    {opt.label}
                                </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-300">볼륨</label>
                        <div className="flex items-center gap-2 mt-1">
                            <VolumeIcon />
                            <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={volume}
                            onChange={e => setVolume(Number(e.target.value))}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                    </div>
                </div>
                
                <button
                    onClick={handleStartStop}
                    className={`mt-10 w-32 h-32 rounded-full flex items-center justify-center text-3xl font-bold transition-all duration-300
                    ${isPlaying 
                        ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-500/30' 
                        : 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-500/30'}`}
                >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                </button>
            </div>
        </>
    );
};

export default Metronome;
