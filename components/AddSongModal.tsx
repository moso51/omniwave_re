import React, { useState } from 'react';
import type { SongAnalysis } from '../types';
import { KEYS } from '../utils/chordAnalyzer';

interface AddSongModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (songData: Omit<SongAnalysis, 'id' | 'analyzedChords'>) => void;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);

const AddSongModal: React.FC<AddSongModalProps> = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState('');
  const [bpm, setBpm] = useState('');
  const [key, setKey] = useState('C');
  const [progression, setProgression] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !key.trim() || !progression.trim()) {
        alert('곡 제목, 키, 코드 진행은 필수 항목입니다.');
        return;
    }
    onSave({ title, artist, genre, bpm, key, progression });
    // Reset form for next time
    setTitle('');
    setArtist('');
    setGenre('');
    setBpm('');
    setKey('C');
    setProgression('');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in-fast" onClick={onClose}>
      <div className="bg-slate-900/80 border border-slate-700 rounded-xl w-full max-w-2xl m-4 text-white shadow-2xl shadow-cyan-500/10" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold">새 곡 추가</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"><CloseIcon /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="song-title" className="block text-sm font-medium text-slate-300 mb-1">곡 제목</label>
                <input id="song-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              </div>
              <div>
                <label htmlFor="song-artist" className="block text-sm font-medium text-slate-300 mb-1">아티스트</label>
                <input id="song-artist" type="text" value={artist} onChange={(e) => setArtist(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               <div>
                <label htmlFor="song-genre" className="block text-sm font-medium text-slate-300 mb-1">장르</label>
                <input id="song-genre" type="text" value={genre} onChange={(e) => setGenre(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              </div>
              <div>
                <label htmlFor="song-bpm" className="block text-sm font-medium text-slate-300 mb-1">BPM</label>
                <input id="song-bpm" type="text" value={bpm} onChange={(e) => setBpm(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              </div>
              <div>
                <label htmlFor="song-key" className="block text-sm font-medium text-slate-300 mb-1">키</label>
                <select id="song-key" value={key} onChange={(e) => setKey(e.target.value)} required className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                    {KEYS.map(k => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="song-progression" className="block text-sm font-medium text-slate-300 mb-1">코드 진행</label>
              <textarea id="song-progression" value={progression} onChange={(e) => setProgression(e.target.value)} rows={4} required className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" placeholder="코드를 띄어쓰기로 구분하여 입력하세요 (예: Dm7 G7 CM7 Am7)"></textarea>
            </div>
          </div>
          <div className="flex justify-end gap-4 p-6 border-t border-slate-700 bg-slate-900/50">
            <button type="button" onClick={onClose} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors">취소</button>
            <button type="submit" className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors">분석 및 저장</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSongModal;