
import React, { useState, useEffect, useCallback } from 'react';
import type { Library, Artist, PracticeBlock, PlanItem, SongAnalysis, ManagedSong, Memo, WikiPage, PracticeLogItem, EarTrainingSession } from './types';
import { LIBRARIES } from './constants';
import HomeScreen from './components/HomeScreen';
import WaveBackground from './components/WaveBackground';
import IntroScreen from './components/IntroScreen';
import ArtistNotes from './components/ArtistNotes';
import PracticeTracker from './components/PracticeTracker';
import ChordAnalyzer from './components/ChordAnalyzer';
import EarTraining from './components/EarTraining';
import SongHub from './components/SongHub';
import KeyTransposer from './components/KeyTransposer';
import Memos from './components/Memos';
import MusicWiki from './components/MusicWiki';
import Header from './components/Header';
import SettingsModal from './components/SettingsModal';
import PracticeDashboard from './components/PracticeDashboard';
import Metronome from './components/Metronome';
import { usePersistentState } from './hooks/usePersistentState';


const App: React.FC = () => {
  const [selectedLibrary, setSelectedLibrary] = useState<Library | null>(null);
  const [isTransitioningHome, setIsTransitioningHome] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isIntroVisible, setIsIntroVisible] = useState(true);
  const [hasIntroCompleted, setHasIntroCompleted] = useState(false);
  const handleIntroFinish = useCallback(() => {
    setIsIntroVisible(false);
    setHasIntroCompleted(true);
  }, []);

  // Persistent state
  const [apiKey, setApiKey] = usePersistentState<string>('omniwave-gemini-api-key', () => '');
  const [geminiModel, setGeminiModel] = usePersistentState<string>('omniwave-gemini-model', () => 'gemini-2.5-flash');
  const [theme, setTheme] = usePersistentState<string>('omniwave-theme', () => 'wave');

  const [artists, setArtists] = usePersistentState<Artist[]>('omniwave-artists', () => []);
  const [practiceBlocks, setPracticeBlocks] = usePersistentState<PracticeBlock[]>('omniwave-practice-blocks', () => []);
  const [dailyPlan, setDailyPlan] = usePersistentState<PlanItem[]>('omniwave-daily-plan', () => []);
  const [songAnalyses, setSongAnalyses] = usePersistentState<SongAnalysis[]>('omniwave-song-analyses', () => []);
  const [managedSongs, setManagedSongs] = usePersistentState<ManagedSong[]>('omniwave-managed-songs', () => []);
  const [memos, setMemos] = usePersistentState<Memo[]>('omniwave-memos', () => []);
  const [wikiPages, setWikiPages] = usePersistentState<WikiPage[]>('omniwave-wiki-pages', () => []);
  const [practiceLog, setPracticeLog] = usePersistentState<PracticeLogItem[]>('omniwave-practice-log', () => []);
  const [earTrainingHistory, setEarTrainingHistory] = usePersistentState<EarTrainingSession[]>('omniwave-ear-training-history', () => []);

  // Sync Chord Analyzer with Song Hub
  useEffect(() => {
    // A one-way sync: if a song is analyzed, it should appear in the hub.
    setManagedSongs(prevManagedSongs => {
      const existingAnalysisIds = new Set(prevManagedSongs.map(s => s.analysisId).filter(Boolean));
      
      const newSongsFromAnalysis = songAnalyses
        .filter(analysis => !existingAnalysisIds.has(analysis.id))
        .map(analysis => ({
          id: `${Date.now()}-${analysis.title}`, // Create a unique ID for the managed song
          title: analysis.title,
          genre: analysis.genre,
          lyrics: '', // Default empty lyrics
          rating: 0,  // Default zero rating
          thoughts: '', // Default empty thoughts
          analysisId: analysis.id,
        }));

      if (newSongsFromAnalysis.length > 0) {
        return [...prevManagedSongs, ...newSongsFromAnalysis];
      }
      
      return prevManagedSongs; // No changes needed, return the original array
    });
  }, [songAnalyses]);

  // Scroll to top when library view changes
  useEffect(() => {
    if (selectedLibrary && !isInitialLoad) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedLibrary, isInitialLoad]);

  const handleSelectLibrary = (library: Library) => {
    if (isInitialLoad) {
      setIsInitialLoad(false);
    }
    setSelectedLibrary(library);
    if (isTransitioningHome) {
        setIsTransitioningHome(false);
    }
  };

  const handleGoHome = () => {
    if (isTransitioningHome) return; // Prevent multiple clicks
    setIsTransitioningHome(true);
    // The fade-out animation is 300ms. We set state after that.
    setTimeout(() => {
      setSelectedLibrary(null);
      setIsTransitioningHome(false);
    }, 300);
  };

  const renderLibrary = () => {
    if (!selectedLibrary) return null;

    switch (selectedLibrary.id) {
      case 'artist-notes':
        return <ArtistNotes 
          library={selectedLibrary} 
          artists={artists}
          setArtists={setArtists}
          apiKey={apiKey}
          geminiModel={geminiModel}
        />;
      case 'practice-tracker':
        return <PracticeTracker
          library={selectedLibrary}
          practiceBlocks={practiceBlocks}
          setPracticeBlocks={setPracticeBlocks}
          dailyPlan={dailyPlan}
          setDailyPlan={setDailyPlan}
          apiKey={apiKey}
          geminiModel={geminiModel}
          setPracticeLog={setPracticeLog}
        />;
      case 'chord-analyzer':
        return <ChordAnalyzer
          library={selectedLibrary}
          songAnalyses={songAnalyses}
          setSongAnalyses={setSongAnalyses}
        />;
      case 'ear-training':
        return <EarTraining
          library={selectedLibrary}
          setEarTrainingHistory={setEarTrainingHistory}
        />;
      case 'song-hub':
        return <SongHub
          library={selectedLibrary}
          managedSongs={managedSongs}
          setManagedSongs={setManagedSongs}
          songAnalyses={songAnalyses}
        />;
       case 'key-transposer':
        return <KeyTransposer library={selectedLibrary} />;
       case 'metronome':
        return <Metronome library={selectedLibrary} />;
       case 'memos':
        return <Memos
          library={selectedLibrary}
          memos={memos}
          setMemos={setMemos}
        />;
      case 'music-wiki':
        return <MusicWiki
          library={selectedLibrary}
          wikiPages={wikiPages}
          setWikiPages={setWikiPages}
          apiKey={apiKey}
          geminiModel={geminiModel}
        />;
      case 'practice-dashboard':
        return <PracticeDashboard
          library={selectedLibrary}
          practiceLog={practiceLog}
          earTrainingHistory={earTrainingHistory}
        />;
      default:
        return (
          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-8">
            <div className="flex items-center gap-4 mb-4">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${selectedLibrary.color} flex items-center justify-center`}>
                {selectedLibrary.icon}
              </div>
              <p>{selectedLibrary.title} 라이브러리를 선택하시면 이 영역에서 바로 살펴볼 수 있어요.</p>
            </div>
            <p className="text-slate-300 text-lg">{selectedLibrary.description}</p>
            <div className="mt-8 text-center text-slate-400">
              <p>{selectedLibrary.title} 라이브러리를 선택하시면 이 영역에서 바로 살펴볼 수 있어요.</p>
            </div>
          </div>
        );
    }
  };

  const appClassName = `min-h-screen bg-[#0A1024] text-gray-100 font-sans antialiased relative ui-refined ${
    theme === 'dark' ? 'theme-dark' : ''
  }`;

  return (
    <div className={appClassName}>
      {theme === 'wave' && <WaveBackground />}

      {isIntroVisible && (
        <IntroScreen onFinish={handleIntroFinish} />
      )}
      {hasIntroCompleted && (
        <div className="intro-app-shell">
          <Header onSettingsClick={() => setIsSettingsOpen(true)} />
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            apiKey={apiKey}
            setApiKey={setApiKey}
            geminiModel={geminiModel}
            setGeminiModel={setGeminiModel}
            theme={theme}
            setTheme={setTheme}
          />
          
          <main className="relative z-10 flex flex-col items-center justify-start min-h-screen p-4 pt-24">
            {/* Home Screen Wrapper - always in DOM, visibility controlled by classes */}
            <div className={`w-full
              ${selectedLibrary && !isTransitioningHome ? 'hidden' : ''}
              ${isTransitioningHome || !selectedLibrary ? 'animate-fade-in' : ''}
            `}>
                <HomeScreen onSelectLibrary={handleSelectLibrary} libraries={LIBRARIES} isInitialLoad={isInitialLoad} />
            </div>

            {/* Library 살펴보기 Wrapper - conditionally rendered and absolutely positioned for transitions */}
            {selectedLibrary && (
              <div 
                className={`fixed inset-0 overflow-y-auto overscroll-contain p-4 pt-24 flex flex-col items-center
                  ${isTransitioningHome ? 'animate-fade-out' : 'animate-fade-in'}
                `}
                style={{ pointerEvents: isTransitioningHome ? 'none' : 'auto' }}
              >
                <div 
                  className={`w-full ${['artist-notes', 'practice-tracker', 'chord-analyzer', 'ear-training', 'song-hub', 'key-transposer', 'memos', 'music-wiki', 'practice-dashboard', 'metronome'].includes(selectedLibrary.id) ? 'max-w-7xl' : 'max-w-4xl'} mx-auto`}
                  style={{ pointerEvents: 'auto' }}
                >
                  <button
                    onClick={handleGoHome}
                    className="mb-8 flex items-center gap-2 text-cyan-300 hover:text-cyan-100 transition-colors duration-300"
                    type="button"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m15 18-6-6 6-6"/></svg>
                    라이브러리 목록으로
                  </button>
                  
                  {renderLibrary()}
                </div>
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
};

export default App;








































