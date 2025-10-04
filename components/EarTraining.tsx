import React, { useState, useCallback } from 'react';
import type { Library, EarTrainingSession, EarTrainingModuleId, EarTrainingDifficulty } from '../types';
import IntervalTraining from './IntervalTraining';
import MinorMajorTraining from './MinorMajorTraining';
import ChordProgressionTraining from './ChordProgressionTraining';
import BassNoteTraining from './BassNoteTraining';
import MiniPiano from './MiniPiano';
import { setAudioEngine, type AudioEngine } from '../utils/audio';

// Icons for the training modules
const IntervalIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M17 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M7 15.5s1.5-1 4-1 5 .5 5 .5"/></svg>;
const ChordIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>;
const ProgressionIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-2.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5H18"/><path d="M10 10.5V10a2 2 0 1 0-4 0v4a2 2 0 1 0 4 0v-.5"/><path d="m14 14-.84.84a2 2 0 0 1-2.82 0l-.84-.84"/><path d="M6.5 10H8"/><path d="M2 13h2.5a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5H2"/></svg>;
const BassIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 18.5a1.5 1.5 0 0 1-3 0 1.5 1.5 0 0 1 3 0Z"/><path d="M14 17V5"/><path d="m14 5-2.5 3.5"/><path d="m14 5 3-1.5"/><path d="M14 8h-2.5"/></svg>;
const PianoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><path d="M3 12h18" /><path d="M12 3v18" /><path d="M8 12v9" /><path d="M16 3v9" /></svg>;
const VolumeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon></svg>;

export interface TrainingModuleProps {
  volume: number;
  onSessionEnd: (data: Omit<EarTrainingSession, 'id' | 'date'>) => void;
  moduleInfo: { id: EarTrainingModuleId; title: string };
}

interface TrainingModule {
  id: EarTrainingModuleId;
  title: string;
  description: string;
  icon: React.ReactNode;
  component: React.ComponentType<TrainingModuleProps>;
}

const trainingModules: TrainingModule[] = [
  {
    id: 'interval',
    title: '음정 훈련',
    description: '두 음을 순서대로 듣고 음정을 맞추는 훈련입니다.',
    icon: <IntervalIcon />,
    component: IntervalTraining,
  },
  {
    id: 'minor-major',
    title: '코드 성질 훈련',
    description: '코드를 듣고 성질(장조, 단조, 감화음 등)을 맞추는 훈련입니다.',
    icon: <ChordIcon />,
    component: MinorMajorTraining,
  },
  {
    id: 'progression',
    title: '코드 진행 식별',
    description: '코드 진행을 듣고 로마 숫자로 식별하는 훈련입니다.',
    icon: <ProgressionIcon />,
    component: ChordProgressionTraining,
  },
  {
    id: 'bass',
    title: '베이스음 식별',
    description: '코드를 듣고 연주되는 베이스음을 맞추는 훈련입니다.',
    icon: <BassIcon />,
    component: BassNoteTraining,
  },
];

interface EarTrainingProps {
  library: Library;
  setEarTrainingHistory: React.Dispatch<React.SetStateAction<EarTrainingSession[]>>;
}

const EarTraining: React.FC<EarTrainingProps> = ({ library, setEarTrainingHistory }) => {
  const [activeModule, setActiveModule] = useState<TrainingModule | null>(null);
  const [isPianoVisible, setIsPianoVisible] = useState(false);
  const [exerciseVolume, setExerciseVolume] = useState(0.7);
  const [engine, setEngine] = useState<AudioEngine>(() => {
    try { return (localStorage.getItem('omniwave-ear-engine') as AudioEngine) || 'auto'; } catch { return 'auto'; }
  });

  React.useEffect(() => {
    try {
      setAudioEngine(engine);
      localStorage.setItem('omniwave-ear-engine', engine);
    } catch {}
  }, [engine]);

  const handleSessionEnd = useCallback((sessionData: Omit<EarTrainingSession, 'id' | 'date'>) => {
    setEarTrainingHistory(prev => [...prev, {
      ...sessionData,
      id: Date.now().toString(),
      date: new Date().toISOString(),
    }]);
  }, [setEarTrainingHistory]);

  const renderContent = () => {
    if (activeModule) {
      const ActiveComponent = activeModule.component;
      return (
        <div>
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => setActiveModule(null)}
              className="flex items-center gap-2 text-cyan-300 hover:text-cyan-100 transition-colors duration-300"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m15 18-6-6 6-6"/></svg>
              청음 훈련 메뉴로 돌아가기
            </button>
            <div className="flex items-center gap-2 w-48">
              <VolumeIcon />
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={exerciseVolume}
                onChange={(e) => setExerciseVolume(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                aria-label="훈련 볼륨 조절"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 mb-3">
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-300">사운드</label>
              <select
                value={engine}
                onChange={(e) => setEngine(e.target.value as AudioEngine)}
                className="bg-slate-800 border border-slate-600 rounded-md px-2 py-1 text-sm text-slate-200"
              >
                <option value="auto">자동</option>
                <option value="piano">피아노</option>
                <option value="synth">기존</option>
              </select>
            </div>
          </div>
          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-8 min-h-[500px]">
            <ActiveComponent
              volume={exerciseVolume}
              onSessionEnd={handleSessionEnd}
              moduleInfo={{ id: activeModule.id, title: activeModule.title }}
            />
          </div>
        </div>
      );
    }

    return (
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-8 min-h-[500px]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trainingModules.map((module) => (
            <button
              key={module.id}
              onClick={() => setActiveModule(module)}
              className="group bg-slate-800/50 p-6 rounded-lg text-left border border-slate-700 hover:border-cyan-400/50 hover:shadow-lg hover:shadow-cyan-500/10 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-slate-700/50 rounded-lg flex items-center justify-center text-cyan-400 group-hover:bg-cyan-900/50 transition-colors">
                  {module.icon}
                </div>
                <h3 className="text-xl font-bold text-white">{module.title}</h3>
              </div>
              <p className="text-slate-400 text-sm">{module.description}</p>
            </button>
          ))}
        </div>
      </div>
    );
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
      </div>
      
      {renderContent()}

      <button
        onClick={() => setIsPianoVisible(true)}
        className="fixed bottom-8 right-8 bg-amber-500 hover:bg-amber-400 text-white rounded-full p-4 shadow-lg transform transition-all hover:scale-110 z-40"
        aria-label="미니 피아노 열기"
        hidden={isPianoVisible || !activeModule}
      >
        <PianoIcon />
      </button>

      {isPianoVisible && <MiniPiano onClose={() => setIsPianoVisible(false)} />}
    </>
  );
};

export default EarTraining;
