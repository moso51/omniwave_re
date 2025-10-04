import React, { useState, useEffect } from 'react';
import type { ManagedSong } from '../types';
import { StarRating } from './StarRating';

interface AddManagedSongModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (songData: Omit<ManagedSong, 'id'>, id?: string) => void;
  onDelete: (songId: string) => void;
  songToEdit?: ManagedSong | null;
}

const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>;

const AddManagedSongModal: React.FC<AddManagedSongModalProps> = ({ isOpen, onClose, onSave, onDelete, songToEdit }) => {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [thoughts, setThoughts] = useState('');
  const [rating, setRating] = useState(0);
  
  const resetForm = () => {
    setTitle('');
    setGenre('');
    setLyrics('');
    setThoughts('');
    setRating(0);
  };

  useEffect(() => {
    if (songToEdit) {
      setTitle(songToEdit.title);
      setGenre(songToEdit.genre);
      setLyrics(songToEdit.lyrics);
      setThoughts(songToEdit.thoughts || '');
      setRating(songToEdit.rating);
    } else {
      resetForm();
    }
  }, [songToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('곡 제목은 필수 항목입니다.');
      return;
    }
    onSave({ title, genre, lyrics, rating, thoughts }, songToEdit?.id);
  };
  
  const handleDelete = () => {
    if (songToEdit) {
      onDelete(songToEdit.id);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in-fast" onClick={onClose}>
      <div className="bg-slate-900/80 border border-slate-700 rounded-xl w-full max-w-2xl m-4 text-white shadow-2xl shadow-cyan-500/10 max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold">{songToEdit ? '곡 정보 수정' : '새 곡 추가'}</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"><CloseIcon /></button>
        </div>
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="overflow-y-auto p-6 space-y-4">
            <div>
              <label htmlFor="song-title" className="block text-sm font-medium text-slate-300 mb-1">곡 제목</label>
              <input id="song-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
             <div>
              <label htmlFor="song-genre" className="block text-sm font-medium text-slate-300 mb-1">장르</label>
              <input id="song-genre" type="text" value={genre} onChange={(e) => setGenre(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
            <div>
              <label htmlFor="song-lyrics" className="block text-sm font-medium text-slate-300 mb-1">가사</label>
              <textarea id="song-lyrics" value={lyrics} onChange={(e) => setLyrics(e.target.value)} rows={6} className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"></textarea>
            </div>
            <div>
              <label htmlFor="song-thoughts" className="block text-sm font-medium text-slate-300 mb-1">개인적인 생각</label>
              <textarea 
                id="song-thoughts" 
                value={thoughts} 
                onChange={(e) => setThoughts(e.target.value)} 
                rows={4} 
                className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="이 곡에 대한 감상, 분석, 메모 등을 자유롭게 기록하세요..."
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">나의 선호도</label>
              <StarRating rating={rating} onRatingChange={setRating} />
            </div>
          </div>
          <div className="flex justify-between items-center gap-4 p-6 border-t border-slate-700 bg-slate-900/50">
            <div>
              {songToEdit && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex items-center gap-2 bg-rose-600/20 text-rose-300 hover:bg-rose-600/40 font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  <TrashIcon />
                  삭제
                </button>
              )}
            </div>
            <div className="flex justify-end gap-4">
              <button type="button" onClick={onClose} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors">취소</button>
              <button type="submit" className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors">{songToEdit ? '변경사항 저장' : '곡 저장'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddManagedSongModal;