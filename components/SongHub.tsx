import React, { useState, useMemo } from 'react';
import type { Library, ManagedSong, SongAnalysis } from '../types';
import { StarRating } from './StarRating';
import AddManagedSongModal from './AddManagedSongModal';

interface SongHubProps {
  library: Library;
  managedSongs: ManagedSong[];
  setManagedSongs: React.Dispatch<React.SetStateAction<ManagedSong[]>>;
  songAnalyses: SongAnalysis[];
}

const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const CheckCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;

const SongCard: React.FC<{ song: ManagedSong; onClick: () => void }> = ({ song, onClick }) => (
  <button
    onClick={onClick}
    className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 w-full text-left transition-all duration-300 hover:border-cyan-400/50 hover:shadow-lg hover:shadow-cyan-500/10 hover:-translate-y-1"
  >
    <div className="flex justify-between items-start">
      <div>
        <h3 className="text-lg font-bold text-white">{song.title}</h3>
        <p className="text-sm text-slate-400">{song.genre || '장르 미정'}</p>
      </div>
      {song.analysisId && (
        <span className="flex items-center gap-1.5 text-xs font-medium text-green-300 bg-green-900/50 px-2.5 py-1 rounded-full">
          <CheckCircleIcon />
          분석 완료
        </span>
      )}
    </div>
    <div className="mt-3 pt-3 border-t border-slate-700/50">
      <StarRating rating={song.rating} onRatingChange={() => {}} readOnly />
    </div>
  </button>
);

const SongHub: React.FC<SongHubProps> = ({ library, managedSongs, setManagedSongs, songAnalyses }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [songToEdit, setSongToEdit] = useState<ManagedSong | null>(null);
  const [showAnalyzedOnly, setShowAnalyzedOnly] = useState(false);

  const handleSaveSong = (songData: Omit<ManagedSong, 'id'>, id?: string) => {
    const analysisLink = songAnalyses.find(a => a.title.toLowerCase() === songData.title.toLowerCase());
    
    if (id) { // Editing existing song
      setManagedSongs(prev => prev.map(s => s.id === id ? { ...songData, id, analysisId: analysisLink?.id } : s));
    } else { // Adding new song
      const newSong: ManagedSong = {
        ...songData,
        id: Date.now().toString(),
        analysisId: analysisLink?.id,
      };
      setManagedSongs(prev => [...prev, newSong]);
    }
    setIsModalOpen(false);
    setSongToEdit(null);
  };

  const handleEditSong = (song: ManagedSong) => {
    setSongToEdit(song);
    setIsModalOpen(true);
  };
  
  const handleDeleteSong = (songId: string) => {
    if (window.confirm('이 곡을 정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
        setManagedSongs(prev => prev.filter(s => s.id !== songId));
    }
  }

  const filteredSongs = useMemo(() => {
    if (!showAnalyzedOnly) return managedSongs;
    return managedSongs.filter(song => !!song.analysisId);
  }, [managedSongs, showAnalyzedOnly]);
  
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
         <div className="flex items-center gap-3">
            <button
                onClick={() => setShowAnalyzedOnly(!showAnalyzedOnly)}
                className={`flex items-center gap-2 font-bold py-2 px-4 rounded-lg transition-colors text-sm ${showAnalyzedOnly ? 'bg-cyan-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-200'}`}
            >
                <CheckCircleIcon />
                분석 완료된 곡만 보기
            </button>
            <button
                onClick={() => { setSongToEdit(null); setIsModalOpen(true); }}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
                <PlusIcon />
                새 곡 추가
            </button>
        </div>
      </div>
      
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-8 min-h-[500px] flex flex-col">
        {filteredSongs.length === 0 ? (
           <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center">
             <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-slate-500"><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg>
            <h3 className="text-xl font-semibold">{showAnalyzedOnly ? "분석 완료된 곡이 없습니다." : "아직 추가된 곡이 없습니다."}</h3>
            <p className="mt-2">"새 곡 추가"를 클릭하여 나만의 곡 라이브러리를 만들어보세요.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredSongs.map((song) => (
                <SongCard key={song.id} song={song} onClick={() => handleEditSong(song)} />
            ))}
          </div>
        )}
      </div>

      <AddManagedSongModal 
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSongToEdit(null); }}
        onSave={handleSaveSong}
        onDelete={handleDeleteSong}
        songToEdit={songToEdit}
      />
    </>
  );
};

export default SongHub;