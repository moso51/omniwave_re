import React, { useState, useRef, ChangeEvent, useEffect } from 'react';
import type { Artist, Song } from '../types';
import { StarRating } from './StarRating';

interface AddArtistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveArtist: (artist: Artist) => void;
  artistToEdit?: Artist | null;
  apiKey: string;
  geminiModel: string;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);
const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);
const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
);
const MagicWandIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3v4" /><path d="M19 17v4" /><path d="M3 5h4" /><path d="M17 19h4" /><path d="M9 15L3 21" /><path d="M15 3l6 6" /><path d="M21 3l-6 6" /><path d="M3 9l6-6" /><path d="M21 15l-6-6" />
    </svg>
);
const SpinnerIcon = () => (
    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);


const AddArtistModal: React.FC<AddArtistModalProps> = ({ isOpen, onClose, onSaveArtist, artistToEdit, apiKey, geminiModel }) => {
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [gender, setGender] = useState<'male' | 'female' | 'group'>('male');
  const [description, setDescription] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [rating, setRating] = useState(0);
  const [currentSong, setCurrentSong] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (artistToEdit) {
      setName(artistToEdit.name);
      setPhoto(artistToEdit.photo);
      setGender(artistToEdit.gender);
      setDescription(artistToEdit.description);
      setSongs(artistToEdit.songs);
      setRating(artistToEdit.rating);
    } else {
      setName('');
      setPhoto(undefined);
      setGender('male');
      setDescription('');
      setSongs([]);
      setRating(0);
      setCurrentSong('');
    }
  }, [artistToEdit, isOpen]);

  if (!isOpen) return null;

  const handlePhotoClick = () => fileInputRef.current?.click();

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => setPhoto(event.target?.result as string);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleAddSong = () => {
    if (currentSong.trim()) {
      setSongs(prevSongs => [...prevSongs, { id: Date.now().toString(), title: currentSong, isRepresentative: false }]);
      setCurrentSong('');
    }
  };

  const handleToggleRepresentative = (songId: string) => {
    const representativeCount = songs.filter(s => s.isRepresentative).length;
    const targetSong = songs.find(s => s.id === songId);
    if (!targetSong) return;

    if (!targetSong.isRepresentative && representativeCount >= 3) {
      alert('대표곡은 최대 3개까지 선택할 수 있습니다.');
      return;
    }
    
    setSongs(songs.map(song => song.id === songId ? { ...song, isRepresentative: !song.isRepresentative } : song));
  };

  const handleRemoveSong = (songId: string) => {
    setSongs(prevSongs => prevSongs.filter(song => song.id !== songId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('아티스트 이름은 필수 항목입니다.');
      return;
    }
    const newArtist: Artist = {
      id: artistToEdit ? artistToEdit.id : Date.now().toString(), name, photo, gender, description, songs, rating
    };
    onSaveArtist(newArtist);
  };

  const handleAiFetch = async () => {
    if (!name.trim()) {
      alert('AI로 정보를 가져오려면 아티스트 이름을 입력해야 합니다.');
      return;
    }
    if (!apiKey) {
      alert('AI 기능을 사용하려면 설정에서 Gemini API 키를 먼저 입력해주세요.');
      return;
    }
    setIsAiLoading(true);

    try {
      const { GoogleGenAI, Type } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: apiKey });
      
      const response = await ai.models.generateContent({
        model: geminiModel,
        contents: `아티스트 '${name}'에 대한 정보를 찾아주세요. 성별/타입 ('male', 'female', 'group' 중 하나), 음악 스타일에 대한 간략한 설명, 그리고 대표곡 3개를 알려주세요.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    gender: {
                        type: Type.STRING,
                        description: "아티스트의 성별 또는 타입. 'male', 'female', 'group' 중 하나여야 합니다.",
                        enum: ['male', 'female', 'group'],
                    },
                    description: {
                        type: Type.STRING,
                        description: "아티스트의 음악 스타일과 역사에 대한 간략한 요약입니다."
                    },
                    songs: {
                        type: Type.ARRAY,
                        description: "대표곡 3개의 제목 목록입니다.",
                        items: { type: Type.STRING }
                    }
                },
                required: ["gender", "description", "songs"]
            }
        }
      });

      const resultText = response.text.trim();
      const result = JSON.parse(resultText);

      if (result.gender && result.description && Array.isArray(result.songs)) {
        setGender(result.gender as 'male' | 'female' | 'group');
        setDescription(result.description);
        setSongs(result.songs.map((title: string, index: number) => ({
            id: `${Date.now()}-${index}`,
            title: title,
            isRepresentative: false
        })));
      } else {
          throw new Error("AI로부터 받은 데이터 형식이 올바르지 않습니다.");
      }

    } catch (error) {
      console.error("AI 정보 가져오기 실패:", error);
      alert('AI로부터 아티스트 정보를 가져오는 데 실패했습니다. API 키와 모델 이름이 유효한지 확인하거나 나중에 다시 시도해주세요.');
    } finally {
      setIsAiLoading(false);
    }
  };


  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in-fast" onClick={onClose}>
      <div className="bg-slate-900/80 border border-slate-700 rounded-xl w-full max-w-2xl m-4 text-white shadow-2xl shadow-cyan-500/10 max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold">{artistToEdit ? '아티스트 수정' : '새 아티스트 추가'}</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"><CloseIcon /></button>
        </div>
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="overflow-y-auto p-6 space-y-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-slate-800 flex-shrink-0 flex items-center justify-center overflow-hidden border-2 border-slate-600 cursor-pointer hover:border-cyan-400 transition-colors" onClick={handlePhotoClick}>
                {photo ? <img src={photo} alt="Artist" className="w-full h-full object-cover" /> : <UserIcon />}
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" />
              </div>
              <div className="flex-grow space-y-2">
                <label htmlFor="artist-name" className="block text-sm font-medium text-slate-300">아티스트 이름</label>
                <div className="flex gap-2">
                  <input id="artist-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                  <button
                    type="button"
                    onClick={handleAiFetch}
                    disabled={isAiLoading || !name.trim()}
                    className="flex-shrink-0 flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-md transition-colors disabled:bg-slate-800 disabled:cursor-not-allowed"
                    title="AI로 아티스트 정보 자동 완성"
                  >
                    {isAiLoading ? <SpinnerIcon /> : <MagicWandIcon />}
                    <span className="hidden sm:inline">{isAiLoading ? '가져오는 중...' : 'AI'}</span>
                  </button>
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">성별 / 타입</label>
              <div className="flex gap-2">
                <button type="button" onClick={() => setGender('male')} className={`px-4 py-2 rounded-md text-sm capitalize transition-colors ${gender === 'male' ? 'bg-cyan-500 text-white font-semibold' : 'bg-slate-800 hover:bg-slate-700'}`}>남성</button>
                <button type="button" onClick={() => setGender('female')} className={`px-4 py-2 rounded-md text-sm capitalize transition-colors ${gender === 'female' ? 'bg-cyan-500 text-white font-semibold' : 'bg-slate-800 hover:bg-slate-700'}`}>여성</button>
                <button type="button" onClick={() => setGender('group')} className={`px-4 py-2 rounded-md text-sm capitalize transition-colors ${gender === 'group' ? 'bg-cyan-500 text-white font-semibold' : 'bg-slate-800 hover:bg-slate-700'}`}>그룹</button>
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-300">설명</label>
              <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300">곡</label>
              <div className="flex gap-2 mt-1">
                <input type="text" value={currentSong} onChange={(e) => setCurrentSong(e.target.value)} placeholder="곡 제목 입력" className="flex-grow bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddSong())}/>
                <button type="button" onClick={handleAddSong} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-md transition-colors">추가</button>
              </div>
              <ul className="mt-2 space-y-2 max-h-32 overflow-y-auto p-1">
                {songs.map(song => (
                  <li key={song.id} className="flex items-center justify-between bg-slate-800 p-2 rounded-md">
                    <span className="text-sm">{song.title}</span>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center text-xs text-slate-400 cursor-pointer"><input type="checkbox" checked={song.isRepresentative} onChange={() => handleToggleRepresentative(song.id)} className="mr-1.5 h-4 w-4 rounded bg-slate-700 border-slate-500 text-cyan-500 focus:ring-cyan-500"/> 대표곡</label>
                      <button type="button" onClick={() => handleRemoveSong(song.id)} className="text-slate-500 hover:text-red-500"><TrashIcon /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">나의 선호도</label>
              <StarRating rating={rating} onRatingChange={setRating} />
            </div>
          </div>
          <div className="flex justify-end gap-4 p-6 border-t border-slate-700 bg-slate-900/50">
            <button type="button" onClick={onClose} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors">취소</button>
            <button type="submit" className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors">{artistToEdit ? '변경사항 저장' : '아티스트 저장'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddArtistModal;