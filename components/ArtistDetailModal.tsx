import React from 'react';
import type { Artist } from '../types';
import { StarRating } from './StarRating';

interface ArtistDetailModalProps {
  artist: Artist;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);
const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);
const StarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
);


const ArtistDetailModal: React.FC<ArtistDetailModalProps> = ({ artist, onClose, onEdit, onDelete }) => {
  const genderMap = {
    male: { label: '남성', color: 'bg-blue-900/50 text-blue-300' },
    female: { label: '여성', color: 'bg-pink-900/50 text-pink-300' },
    group: { label: '그룹', color: 'bg-purple-900/50 text-purple-300' },
  };
  
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in-fast" onClick={onClose}>
      <div className="bg-slate-900/80 border border-slate-700 rounded-xl w-full max-w-4xl m-4 text-white shadow-2xl shadow-cyan-500/10 max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-700">
          <h2 className="text-3xl font-bold">{artist.name}</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"><CloseIcon /></button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left Column */}
            <div className="md:col-span-1 space-y-6">
              <div className="w-full aspect-square rounded-lg bg-slate-800 flex items-center justify-center overflow-hidden border-2 border-slate-700">
                {artist.photo ? (
                  <img src={artist.photo} alt={artist.name} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon />
                )}
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-slate-400 mb-2">성별 / 타입</h4>
                  <span className={`text-sm font-medium px-2.5 py-1 rounded ${genderMap[artist.gender].color}`}>
                    {genderMap[artist.gender].label}
                  </span>
                </div>
                 <div>
                  <h4 className="text-sm font-semibold text-slate-400 mb-2">나의 선호도</h4>
                  <StarRating rating={artist.rating} onRatingChange={() => {}} readOnly />
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="md:col-span-2 space-y-8">
              <div>
                <h3 className="text-xl font-bold text-cyan-300 border-b-2 border-cyan-500/30 pb-2 mb-4">설명</h3>
                {artist.description ? (
                  <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{artist.description}</p>
                ) : (
                  <p className="text-slate-500 italic">설명이 없습니다.</p>
                )}
              </div>

              <div>
                <h3 className="text-xl font-bold text-cyan-300 border-b-2 border-cyan-500/30 pb-2 mb-4">곡</h3>
                {artist.songs.length > 0 ? (
                  <ul className="space-y-3">
                    {artist.songs.map(song => (
                      <li key={song.id} className="flex items-center justify-between bg-slate-800/70 p-3 rounded-md border border-slate-700">
                        <span className="text-slate-200">{song.title}</span>
                        {song.isRepresentative && (
                          <div className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-900/50 px-2.5 py-1 rounded-full">
                            <StarIcon />
                            <span>대표곡</span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-500 italic">이 아티스트에 추가된 곡이 없습니다.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 p-6 border-t border-slate-700 bg-slate-900/50">
          <button
            type="button"
            onClick={onEdit}
            className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors"
          >
            수정
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArtistDetailModal;