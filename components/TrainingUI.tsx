import React from 'react';

// Wrapper
export const TrainingWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex flex-col items-center justify-start h-full text-slate-400 text-center animate-fade-in-fast">
    {children}
  </div>
);

// Score Display
export const ScoreDisplay: React.FC<{ score: number, attempts: number }> = ({ score, attempts }) => (
  <div className="bg-slate-800/50 border border-slate-700 rounded-lg px-6 py-2">
    <p className="text-lg font-semibold">
      <span className="text-cyan-300">점수: {score}</span>
      <span className="text-slate-500 mx-2">/</span>
      <span className="text-white">시도: {attempts}</span>
    </p>
  </div>
);

// Feedback Display
export const FeedbackDisplay: React.FC<{ feedback: { message: string, type: 'correct' | 'incorrect' } | null }> = ({ feedback }) => {
  if (!feedback) return <div className="h-6 mt-4" />;
  const color = feedback.type === 'correct' ? 'text-green-400' : 'text-rose-400';
  return (
    <div className="h-6 mt-4">
      <p className={`font-bold text-lg animate-fade-in-fast ${color}`}>{feedback.message}</p>
    </div>
  );
};

// Play Button
const VolumeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon></svg>;
export const PlayButton: React.FC<{ children: React.ReactNode; onClick: () => void; isPlaying: boolean }> = ({ children, onClick, isPlaying }) => (
  <button
    onClick={onClick}
    disabled={isPlaying}
    className="flex items-center gap-3 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 disabled:bg-slate-600 disabled:cursor-wait text-xl shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-500/30 transform hover:-translate-y-0.5"
  >
    <VolumeIcon />
    {children}
  </button>
);

// Answer Button
export const AnswerButton: React.FC<{ children: React.ReactNode; onClick: () => void; disabled: boolean }> = ({ children, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed"
  >
    {children}
  </button>
);

// Next Button
export const NextButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
    <div className="w-full flex justify-center mt-6">
      <button
        onClick={onClick}
        className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-10 rounded-lg transition-colors text-lg"
      >
        다음 문제
      </button>
    </div>
);

// Difficulty Tabs
export const DifficultyTabs: React.FC<{ levels: string[]; activeLevel: string; onSelectLevel: (level: string) => void; }> = ({ levels, activeLevel, onSelectLevel }) => (
  <div className="flex justify-center bg-slate-800/60 p-1 rounded-lg border border-slate-700 mb-6">
    {levels.map(level => (
      <button
        key={level}
        onClick={() => onSelectLevel(level)}
        className={`px-6 py-2 rounded-md text-sm font-bold capitalize transition-all duration-300 ${activeLevel === level ? 'bg-cyan-500 text-white shadow' : 'text-slate-300 hover:bg-slate-700/50'}`}
      >
        {level}
      </button>
    ))}
  </div>
);