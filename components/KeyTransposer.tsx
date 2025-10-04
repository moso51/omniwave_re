import React, { useState } from 'react';
import type { Library } from '../types';
import { KEYS } from '../utils/chordAnalyzer';
import { transposeProgression, transposeToAllKeys } from '../utils/transposer';

interface KeyTransposerProps {
    library: Library;
}

const KeyTransposer: React.FC<KeyTransposerProps> = ({ library }) => {
    const [progressionInput, setProgressionInput] = useState('C G Am F');
    const [fromKey, setFromKey] = useState('C');
    const [toKey, setToKey] = useState('G');
    const [singleResult, setSingleResult] = useState('');
    const [twelveKeyResult, setTwelveKeyResult] = useState<{ key: string; progression: string }[] | null>(null);
    const [error, setError] = useState('');

    const handleTranspose = () => {
        if (!progressionInput.trim() || !fromKey || !toKey) {
            setError('모든 필드를 입력해주세요.');
            return;
        }
        try {
            const result = transposeProgression(progressionInput, fromKey, toKey);
            setSingleResult(result);
            setTwelveKeyResult(null); // Clear the other result
            setError('');
        } catch (e: any) {
            setError(e.message);
            setSingleResult('');
        }
    };

    const handleTransposeAll = () => {
        if (!progressionInput.trim() || !fromKey) {
            setError('코드 진행과 원래 키를 입력해주세요.');
            return;
        }
        try {
            const result = transposeToAllKeys(progressionInput, fromKey);
            setTwelveKeyResult(result);
            setSingleResult(''); // Clear the other result
            setError('');
        } catch (e: any) {
            setError(e.message);
            setTwelveKeyResult(null);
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
            </div>

            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    {/* Inputs */}
                    <div className="md:col-span-3">
                        <label htmlFor="progression-input" className="block text-sm font-medium text-slate-300 mb-2">코드 진행 또는 로마 숫자</label>
                        <textarea
                            id="progression-input"
                            value={progressionInput}
                            onChange={(e) => setProgressionInput(e.target.value)}
                            rows={3}
                            className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            placeholder="예: C G Am F 또는 I V vi IV"
                        />
                    </div>
                    <div>
                        <label htmlFor="from-key" className="block text-sm font-medium text-slate-300 mb-2">원래 키</label>
                        <select
                            id="from-key"
                            value={fromKey}
                            onChange={(e) => setFromKey(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        >
                            {KEYS.map(k => <option key={k} value={k}>{k}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="to-key" className="block text-sm font-medium text-slate-300 mb-2">바꿀 키</label>
                        <select
                            id="to-key"
                            value={toKey}
                            onChange={(e) => setToKey(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        >
                            {KEYS.map(k => <option key={k} value={k}>{k}</option>)}
                        </select>
                    </div>
                     <div className="flex gap-3 h-10">
                        <button
                            onClick={handleTranspose}
                            className="w-full bg-cyan-500 hover:bg-cyan-400 text-white font-bold rounded-lg transition-colors"
                        >
                            이조하기
                        </button>
                         <button
                            onClick={handleTransposeAll}
                            className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold rounded-lg transition-colors"
                        >
                            12키로 보기
                        </button>
                    </div>
                </div>
                
                {/* Error Display */}
                {error && <p className="mt-4 text-center text-rose-400 bg-rose-900/50 p-3 rounded-md">{error}</p>}

                {/* Results */}
                <div className="mt-8">
                    {singleResult && (
                         <div className="animate-fade-in">
                            <h3 className="text-xl font-bold text-white mb-3">결과</h3>
                            <div className="bg-slate-800/60 p-6 rounded-lg border border-slate-700">
                                <p className="font-mono text-2xl text-cyan-300 tracking-wider">{singleResult}</p>
                            </div>
                        </div>
                    )}
                    {twelveKeyResult && (
                        <div className="animate-fade-in">
                            <h3 className="text-xl font-bold text-white mb-3">12키 연습</h3>
                            <div className="bg-slate-800/60 rounded-lg border border-slate-700 max-h-[400px] overflow-y-auto">
                                <table className="w-full text-left">
                                    <thead className="sticky top-0 bg-slate-900/80 backdrop-blur-sm">
                                        <tr>
                                            <th className="p-3 font-semibold text-cyan-300">키</th>
                                            <th className="p-3 font-semibold text-cyan-300">코드 진행</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {twelveKeyResult.map(({ key, progression }) => (
                                            <tr key={key} className="border-t border-slate-700">
                                                <td className="p-3 w-24 font-mono font-bold">{key}</td>
                                                <td className="p-3 font-mono text-slate-300">{progression}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default KeyTransposer;
