import React, { useState, useMemo } from 'react';
import type { SongAnalysis } from '../types';

interface AnalysisTabProps {
  songs: SongAnalysis[];
}

const calculateStats = (songs: SongAnalysis[]) => {
  const keyCounts: Record<string, number> = {};
  const startChordCounts: Record<string, number> = {};
  const transitions: Record<string, Record<string, number>> = {};
  let totalTransitions = 0;

  songs.forEach(song => {
    // Key Preference
    keyCounts[song.key] = (keyCounts[song.key] || 0) + 1;

    if (song.analyzedChords.length > 0) {
      // Starting Chord
      const startChord = song.analyzedChords[0].roman;
      if (startChord !== '?') {
        startChordCounts[startChord] = (startChordCounts[startChord] || 0) + 1;
      }
    }
    
    // Transitions
    for (let i = 0; i < song.analyzedChords.length - 1; i++) {
        const from = song.analyzedChords[i].roman;
        const to = song.analyzedChords[i+1].roman;
        if (from === '?' || to === '?') continue;

        if (!transitions[from]) transitions[from] = {};
        transitions[from][to] = (transitions[from][to] || 0) + 1;
        totalTransitions++;
    }
  });

  return { keyCounts, startChordCounts, transitions, totalTransitions };
};

const DataCard: React.FC<{title: string; children: React.ReactNode}> = ({ title, children }) => (
    <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4">
        <h3 className="text-lg font-bold text-cyan-300 mb-3">{title}</h3>
        {children}
    </div>
);

const Bar: React.FC<{label: string; value: number; maxValue: number}> = ({ label, value, maxValue }) => (
    <div className="flex items-center gap-2 text-sm">
        <div className="w-16 text-right font-mono text-slate-300">{label}</div>
        <div className="flex-1 bg-slate-700 rounded-full h-4">
            <div 
                className="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full h-4 text-right pr-2 text-white text-xs flex items-center justify-end"
                style={{ width: `${(value / maxValue) * 100}%` }}
            >
                {value}
            </div>
        </div>
    </div>
);

const AnalysisTab: React.FC<AnalysisTabProps> = ({ songs }) => {
  const [selectedChord, setSelectedChord] = useState<string | null>(null);

  const { keyCounts, startChordCounts, transitions } = useMemo(() => calculateStats(songs), [songs]);

  if (songs.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-slate-500"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20V16"/></svg>
        <h3 className="text-xl font-semibold">데이터 대기 중</h3>
        <p className="mt-2">"코드 진행" 탭에서 곡을 추가하여 분석 결과를 확인하세요.</p>
      </div>
    );
  }

  const sortedKeys = Object.entries(keyCounts).sort(([,a], [,b]) => b - a);
  const sortedStartChords = Object.entries(startChordCounts).sort(([,a], [,b]) => b - a);
  const allTransitionChords = Object.keys(transitions).sort();

  const selectedTransitions = selectedChord ? Object.entries(transitions[selectedChord] || {}).sort(([,a],[,b]) => b-a) : [];
  const totalForSelected = selectedTransitions.reduce((sum, [,count]) => sum + count, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <DataCard title="선호하는 키">
        <div className="space-y-2">
            {sortedKeys.length > 0 ? sortedKeys.map(([key, count]) => (
                <Bar key={key} label={key} value={count} maxValue={sortedKeys[0][1]} />
            )) : <p className="text-slate-500 text-sm">아직 키 데이터가 없습니다.</p>}
        </div>
      </DataCard>

      <DataCard title="자주 사용하는 시작 코드">
        <div className="space-y-2">
            {sortedStartChords.length > 0 ? sortedStartChords.map(([chord, count]) => (
                <Bar key={chord} label={chord} value={count} maxValue={sortedStartChords[0][1]} />
            )) : <p className="text-slate-500 text-sm">아직 시작 코드 데이터가 없습니다.</p>}
        </div>
      </DataCard>

      <div className="lg:col-span-2">
        <DataCard title="코드 진행 탐색기">
            <div className="flex flex-col md:flex-row gap-6">
                <div className="md:w-1/3">
                    <label htmlFor="chord-select" className="block text-sm font-medium text-slate-300 mb-1">다음에 오는 코드를 보려면 코드를 선택하세요:</label>
                    <select 
                        id="chord-select" 
                        value={selectedChord || ''} 
                        onChange={(e) => setSelectedChord(e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                        <option value="">-- 코드 선택 --</option>
                        {allTransitionChords.map(chord => <option key={chord} value={chord}>{chord}</option>)}
                    </select>
                </div>
                <div className="flex-1 mt-2 md:mt-0 min-h-[150px]">
                    {selectedChord && totalForSelected > 0 && (
                         <div className="flex items-center h-full">
                            <div className="font-mono text-xl bg-cyan-800 text-white p-4 rounded-lg">{selectedChord}</div>
                            <div className="w-16 h-0.5 bg-slate-600 mx-2"></div>
                            <div className="flex-1 space-y-2">
                                {selectedTransitions.map(([nextChord, count]) => {
                                    const probability = (count / totalForSelected * 100);
                                    return (
                                        <div key={nextChord} className="flex items-center gap-2 animate-fade-in-fast">
                                            <div className="relative flex-1 h-8 bg-slate-700 rounded-r-md">
                                                <div 
                                                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-slate-600 to-slate-500 rounded-r-md" 
                                                    style={{ width: `${probability}%`}}
                                                ></div>
                                                <div className="absolute inset-0 flex items-center justify-between px-3">
                                                    <span className="font-mono text-lg text-white">{nextChord}</span>
                                                    <span className="text-sm font-semibold text-cyan-200">{probability.toFixed(1)}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                    {!selectedChord && <p className="text-slate-500 text-center pt-10">탐색을 시작하려면 코드를 선택하세요.</p>}
                     {selectedChord && totalForSelected === 0 && <p className="text-slate-500 text-center pt-10">이 코드에 대한 진행 데이터가 없습니다.</p>}
                </div>
            </div>
        </DataCard>
      </div>
    </div>
  );
};

export default AnalysisTab;