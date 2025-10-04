import React, { useState } from 'react';
import type { Library, SongAnalysis } from '../types';
import { analyzeProgression } from '../utils/chordAnalyzer';
import AddSongModal from './AddSongModal';
import AnalysisTab from './AnalysisTab';
import ProgressionListTab from './ProgressionListTab';

interface ChordAnalyzerProps {
  library: Library;
  songAnalyses: SongAnalysis[];
  setSongAnalyses: React.Dispatch<React.SetStateAction<SongAnalysis[]>>;
}

const TEST_SONGS_DATA = [
  {
    title: "팝 대표곡",
    artist: "더 차트",
    genre: "팝",
    bpm: "120",
    key: "C",
    progression: "CM7 G7 Am7 F",
  },
  {
    title: "재즈의 밤",
    artist: "더 스탠다드",
    genre: "재즈",
    bpm: "90",
    key: "Cm",
    progression: "Dm7b5 G7 Cm7 AbM7",
  },
  {
    title: "록 리프",
    artist: "더 거라지 밴드",
    genre: "록",
    bpm: "140",
    key: "G",
    progression: "G C D C",
  },
  {
    title: "이별 발라드",
    artist: "어쿠스틱 듀오",
    genre: "발라드",
    bpm: "75",
    key: "Am",
    progression: "Am F C G",
  },
  {
    title: "또 다른 팝 히트곡",
    artist: "더 차트",
    genre: "팝",
    bpm: "125",
    key: "C",
    progression: "Am F C G",
  },
];

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);

const ChordAnalyzer: React.FC<ChordAnalyzerProps> = ({ library, songAnalyses, setSongAnalyses }) => {
  const [activeTab, setActiveTab] = useState<'progression' | 'analysis'>('progression');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSaveSong = (songData: Omit<SongAnalysis, 'id' | 'analyzedChords'>) => {
    const analyzedChords = analyzeProgression(songData.progression, songData.key);
    const newSong: SongAnalysis = {
      ...songData,
      id: Date.now().toString(),
      analyzedChords,
    };
    setSongAnalyses(prev => [...prev, newSong]);
    setIsModalOpen(false);
  };
  
  const handleDeleteSong = (songId: string) => {
    if (window.confirm('이 곡 분석을 정말 삭제하시겠습니까?')) {
        setSongAnalyses(prev => prev.filter(s => s.id !== songId));
    }
  };
  
  const handleAddTestData = () => {
    const existingTitles = new Set(songAnalyses.map(s => s.title));
    const newSongs = TEST_SONGS_DATA
      .filter(song => !existingTitles.has(song.title)) // Prevent adding duplicates
      .map(songData => {
        const analyzedChords = analyzeProgression(songData.progression, songData.key);
        return {
          ...songData,
          id: `${Date.now()}-${songData.title}`,
          analyzedChords,
        };
      });

    if (newSongs.length > 0) {
      setSongAnalyses(prev => [...prev, ...newSongs]);
    } else {
      alert("테스트 데이터가 이미 모두 추가되었습니다.");
    }
  };


  return (
    <>
      <div className="flex justify-between items-center mb-6">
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
            onClick={handleAddTestData}
            className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors text-sm"
            title="빠른 테스트를 위해 여러 샘플 곡을 추가합니다."
          >
            테스트 데이터 추가
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            <PlusIcon />
            새 곡 추가
          </button>
        </div>
      </div>

      <div className="border-b border-slate-700 mb-6">
        <nav className="flex space-x-6">
          <button 
            onClick={() => setActiveTab('progression')}
            className={`py-3 px-1 text-lg font-medium transition-colors ${activeTab === 'progression' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-white'}`}
          >
            코드 진행
          </button>
          <button 
            onClick={() => setActiveTab('analysis')}
            className={`py-3 px-1 text-lg font-medium transition-colors ${activeTab === 'analysis' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-white'}`}
          >
            분석
          </button>
        </nav>
      </div>
      
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-8 min-h-[500px] flex flex-col">
        {activeTab === 'progression' && <ProgressionListTab songs={songAnalyses} onDelete={handleDeleteSong} />}
        {activeTab === 'analysis' && <AnalysisTab songs={songAnalyses} />}
      </div>

      <AddSongModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveSong}
      />
    </>
  );
};

export default ChordAnalyzer;