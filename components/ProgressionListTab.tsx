import React, { useState } from 'react';
import type { SongAnalysis } from '../types';

interface ProgressionListTabProps {
  songs: SongAnalysis[];
  onDelete: (songId: string) => void;
}

const TrashIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
);

const ChevronDownIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
);

const ProgressionListTab: React.FC<ProgressionListTabProps> = ({ songs, onDelete }) => {
  const [expandedSongId, setExpandedSongId] = useState<string | null>(null);

  const handleToggleExpand = (songId: string) => {
    setExpandedSongId(prevId => (prevId === songId ? null : songId));
  };

  if (songs.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-slate-500">
            <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
        </svg>
        <h3 className="text-xl font-semibold">분석된 곡 없음</h3>
        <p className="mt-2">"새 곡 추가"를 클릭하여 코드 진행을 추가하고 분석을 시작하세요.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {songs.map(song => {
        const isExpanded = expandedSongId === song.id;
        return (
            <div key={song.id} className="bg-slate-800/60 border border-slate-700 rounded-lg overflow-hidden transition-all duration-300">
                <div className="p-4 cursor-pointer hover:bg-slate-700/50" onClick={() => handleToggleExpand(song.id)}>
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold text-white">{song.title}</h3>
                            {song.genre && <span className="mt-1 inline-block text-xs font-medium text-purple-300 bg-purple-900/50 px-2 py-1 rounded">{song.genre}</span>}
                        </div>
                        <ChevronDownIcon className={`text-slate-400 transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                    </div>
                    <div className="mt-3 bg-slate-900/70 p-3 rounded-md">
                        <p className="font-mono text-white font-medium text-md truncate">
                            {song.analyzedChords.map(c => c.roman).join(' → ')}
                        </p>
                    </div>
                </div>

                {isExpanded && (
                    <div className="px-4 pb-4 animate-fade-in-fast">
                        <div className="border-t border-slate-700 pt-3 space-y-3">
                            <p className="text-sm text-slate-400"><span className="font-semibold text-slate-300">아티스트:</span> {song.artist || 'N/A'} • <span className="font-semibold text-slate-300">키:</span> {song.key}</p>
                            <div className="bg-slate-900/70 p-3 rounded-md">
                                <p className="text-xs text-cyan-300 font-semibold mb-1">원본 진행</p>
                                <p className="font-mono text-slate-300">{song.progression}</p>
                            </div>
                            <div className="flex justify-end pt-2">
                                <button 
                                    onClick={() => onDelete(song.id)} 
                                    className="flex items-center text-sm bg-rose-600/20 text-rose-300 hover:bg-rose-600/40 font-semibold py-1.5 px-3 rounded-lg transition-colors"
                                >
                                    <TrashIcon /> 삭제
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )
      })}
    </div>
  );
};

export default ProgressionListTab;