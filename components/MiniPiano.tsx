import React, { useState, useRef, useEffect, useCallback } from 'react';
import { playNote } from '../utils/audio';

interface MiniPianoProps {
  onClose: () => void;
}

// C4 to C5
const PIANO_KEYS = [
    // White keys
    { note: 'C4', type: 'white', label: 'C' },
    { note: 'D4', type: 'white', label: 'D' },
    { note: 'E4', type: 'white', label: 'E' },
    { note: 'F4', type: 'white', label: 'F' },
    { note: 'G4', type: 'white', label: 'G' },
    { note: 'A4', type: 'white', label: 'A' },
    { note: 'B4', type: 'white', label: 'B' },
    { note: 'C5', type: 'white', label: 'C' },
    // Black keys
    { note: 'C#4', type: 'black', left: '1.75rem' },
    { note: 'D#4', type: 'black', left: '4.25rem' },
    { note: 'F#4', type: 'black', left: '9.25rem' },
    { note: 'G#4', type: 'black', left: '11.75rem' },
    { note: 'A#4', type: 'black', left: '14.25rem' },
];

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);

const VolumeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon></svg>;

const MiniPiano: React.FC<MiniPianoProps> = ({ onClose }) => {
  const pianoRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartOffset = useRef({ x: 0, y: 0 });
  const [volume, setVolume] = useState(0.5);

  useEffect(() => {
    // Set initial position to be centered horizontally and near the bottom
    const pianoElement = pianoRef.current;
    if (pianoElement) {
        const initialX = (window.innerWidth - pianoElement.offsetWidth) / 2;
        const initialY = window.innerHeight - pianoElement.offsetHeight - 16; // 16px (bottom-4)
        setPosition({ x: initialX, y: initialY });
    }
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only handle left-click
    setIsDragging(true);
    dragStartOffset.current = {
        x: e.clientX - position.x,
        y: e.clientY - position.y,
    };
    e.preventDefault();
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    setPosition({
        x: e.clientX - dragStartOffset.current.x,
        y: e.clientY - dragStartOffset.current.y,
    });
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleKeyClick = (note: string) => {
    playNote(note, 0.4, volume);
  };

  const whiteKeys = PIANO_KEYS.filter(k => k.type === 'white');
  const blackKeys = PIANO_KEYS.filter(k => k.type === 'black');
  
  return (
    <div
      ref={pianoRef}
      className="fixed top-0 left-0 bg-slate-900/80 backdrop-blur-md border border-slate-600 rounded-xl shadow-2xl shadow-cyan-500/10 p-4 z-50 animate-fade-in-fast"
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
        opacity: position.x === 0 && position.y === 0 ? 0 : 1, // Prevent flicker at initial (0,0) position
      }}
    >
      <div
        className="flex justify-between items-center mb-4 px-2 cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
      >
        <h3 className="text-lg font-bold text-white select-none">미니 피아노</h3>
        <button 
          onMouseDown={(e) => e.stopPropagation()}
          onClick={onClose} 
          className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
        >
            <CloseIcon />
        </button>
      </div>

      <div className="flex items-center gap-2 px-2 mb-4">
        <VolumeIcon />
        <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      <div className="relative flex h-36">
        {whiteKeys.map(({ note, label }) => (
          <button
            key={note}
            onMouseDown={(e) => e.stopPropagation()} // Prevent dragging from keys
            onClick={() => handleKeyClick(note)}
            className="w-10 h-full border-2 border-slate-900 bg-gray-100 rounded-b-md active:bg-gray-300 transition-colors flex items-end justify-center pb-2 text-slate-800 font-semibold"
            aria-label={note}
          >
            {label}
          </button>
        ))}
        {blackKeys.map(({ note, left }) => (
          <button
            key={note}
            onMouseDown={(e) => e.stopPropagation()} // Prevent dragging from keys
            onClick={() => handleKeyClick(note)}
            className="absolute top-0 w-6 h-24 border-2 border-slate-900 bg-slate-800 rounded-b-md active:bg-slate-600 transition-colors z-10"
            style={{ left }}
            aria-label={note}
          ></button>
        ))}
      </div>
    </div>
  );
};
export default MiniPiano;