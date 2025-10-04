import React, { useState } from 'react';
import type { Artist, Library } from '../types';
import AddArtistModal from './AddArtistModal';
import ArtistCard from './ArtistCard';
import ArtistDetailModal from './ArtistDetailModal';

interface ArtistNotesProps {
  library: Library;
  artists: Artist[];
  setArtists: React.Dispatch<React.SetStateAction<Artist[]>>;
  apiKey: string;
  geminiModel: string;
}

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);

const ArtistNotes: React.FC<ArtistNotesProps> = ({ library, artists, setArtists, apiKey, geminiModel }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingArtist, set살펴보기ingArtist] = useState<Artist | null>(null);
  const [editingArtist, setEditingArtist] = useState<Artist | null>(null);

  const handleSaveArtist = (artistToSave: Artist) => {
    setArtists(prevArtists => {
      const isEditing = prevArtists.some(a => a.id === artistToSave.id);
      if (isEditing) {
        return prevArtists.map(a => (a.id === artistToSave.id ? artistToSave : a));
      } else {
        return [...prevArtists, artistToSave];
      }
    });
    setIsAddModalOpen(false);
    setEditingArtist(null);
    set살펴보기ingArtist(artistToSave); // Show detail view after saving
  };

  const handleStartEdit = (artist: Artist) => {
    set살펴보기ingArtist(null); // Close detail view
    setEditingArtist(artist);
    setIsAddModalOpen(true); // Open the same modal for editing
  };

  const handleDeleteArtist = (artistId: string) => {
    if (window.confirm('이 아티스트를 정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
        setArtists(prevArtists => prevArtists.filter(a => a.id !== artistId));
        set살펴보기ingArtist(null); // Close detail view
    }
  };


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
        <button
          onClick={() => { setEditingArtist(null); setIsAddModalOpen(true); }}
          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300"
        >
          <PlusIcon />
          새 아티스트 추가
        </button>
      </div>

      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-8 min-h-[500px] flex flex-col">
        {artists.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center">
             <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-slate-500"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
            <h3 className="text-xl font-semibold">아직 아티스트가 없습니다</h3>
            <p className="mt-2">"새 아티스트 추가"를 클릭하여 나만의 아티스트 사전을 만들어보세요.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {artists.map((artist) => (
              <ArtistCard 
                key={artist.id} 
                artist={artist} 
                onClick={() => set살펴보기ingArtist(artist)}
              />
            ))}
          </div>
        )}
      </div>

      {isAddModalOpen && (
        <AddArtistModal 
          isOpen={isAddModalOpen} 
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingArtist(null);
          }} 
          onSaveArtist={handleSaveArtist} 
          artistToEdit={editingArtist}
          apiKey={apiKey}
          geminiModel={geminiModel}
        />
      )}

      {viewingArtist && !isAddModalOpen && (
        <ArtistDetailModal
          artist={viewingArtist}
          onClose={() => set살펴보기ingArtist(null)}
          onEdit={() => handleStartEdit(viewingArtist)}
          onDelete={() => handleDeleteArtist(viewingArtist.id)}
        />
      )}
    </>
  );
};

export default ArtistNotes;