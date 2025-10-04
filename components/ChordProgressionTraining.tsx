import React, { useState, useEffect, useCallback } from 'react';
import { playNote, playProgression } from '../utils/audio';
import { COMMON_PROGRESSIONS, MAJOR_SCALE_DEGREES, getChordNotes, noteToFrequency, ALL_NOTES } from '../utils/musicTheory';
import { romanToChord } from '../utils/transposer';
import { TrainingWrapper, ScoreDisplay, FeedbackDisplay, PlayButton, AnswerButton, NextButton } from './TrainingUI';
import { TrainingModuleProps } from './EarTraining';

const ChordProgressionTraining: React.FC<TrainingModuleProps> = ({ volume, onSessionEnd, moduleInfo }) => {
  const [currentQuestion, setCurrentQuestion] = useState<{ key: string; progression: string[]; chords: string[][] } | null>(null);
  const [userSelection, setUserSelection] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ message: string; type: 'correct' | 'incorrect' } | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);

  const generateQuestion = useCallback(() => {
    const key = ALL_NOTES[Math.floor(Math.random() * 5)] + '4'; // C4-E4
    const progression = COMMON_PROGRESSIONS[Math.floor(Math.random() * COMMON_PROGRESSIONS.length)];
    const chords = progression.map(degree => {
        const { root, type } = MAJOR_SCALE_DEGREES[degree];
        const rootNoteIndex = (ALL_NOTES.indexOf(key.slice(0, -1)) + root) % 12;
        const rootNoteName = ALL_NOTES[rootNoteIndex] + '4';
        return getChordNotes(rootNoteName, type);
    });
    
    setCurrentQuestion({ key, progression, chords });
    setUserSelection([]);
    setIsAnswered(false);
    setFeedback(null);
  }, []);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);
  
  useEffect(() => {
    // Save session data on unmount
    return () => {
      if (attempts > 0) {
        onSessionEnd({
          moduleId: moduleInfo.id,
          moduleName: moduleInfo.title,
          score,
          attempts,
        });
      }
    };
  }, [onSessionEnd, moduleInfo, score, attempts]);
  
  const handlePlay = async (type: 'root' | 'progression') => {
    if (!currentQuestion || isPlaying) return;
    setIsPlaying(true);
    if (type === 'root') {
      await playNote(currentQuestion.key, 0.5, volume);
    } else {
      await playProgression(currentQuestion.chords, 0.8, 0.1, volume);
    }
    setIsPlaying(false);
  };

  const handleSubmit = () => {
    if (!currentQuestion || isAnswered || userSelection.length !== currentQuestion.progression.length) return;

    const isCorrect = userSelection.every((val, idx) => val === currentQuestion.progression[idx]);
    const keyWithoutOctave = currentQuestion.key.slice(0, -1);
    const correctChords = currentQuestion.progression.map(roman => romanToChord(roman, keyWithoutOctave)).join(' - ');
    const correctAnswerText = `${correctChords} (${currentQuestion.progression.join(' - ')}) 입니다.`;
      
    if (isCorrect) {
      setFeedback({ message: `정답! ${correctAnswerText}`, type: 'correct' });
      setScore(s => s + 1);
    } else {
      setFeedback({ message: `오답입니다. 정답은 ${correctAnswerText}`, type: 'incorrect' });
    }
    setAttempts(a => a + 1);
    setIsAnswered(true);
  };

  const handleNumeralClick = (numeral: string) => {
    if (userSelection.length < (currentQuestion?.progression.length || 0)) {
      setUserSelection(prev => [...prev, numeral]);
    }
  };

  return (
    <TrainingWrapper>
      <h2 className="text-3xl font-bold text-white mb-2">코드 진행 식별</h2>
      <p className="text-slate-400 mb-6">루트음을 듣고, 그 다음 진행을 들으세요. 로마 숫자를 사용해 식별하세요.</p>
      
      <ScoreDisplay score={score} attempts={attempts} />
      
      <div className="my-6 flex flex-col items-center">
        <div className="flex gap-4">
          <PlayButton onClick={() => handlePlay('root')} isPlaying={isPlaying}>루트음 재생</PlayButton>
          <PlayButton onClick={() => handlePlay('progression')} isPlaying={isPlaying}>진행 재생</PlayButton>
        </div>
        <FeedbackDisplay feedback={feedback} />
      </div>
      
      <div className="bg-slate-800/50 p-4 rounded-lg min-h-[5rem] mb-6 border border-slate-700 text-center">
        <p className="text-2xl font-mono text-white tracking-widest">{userSelection.join(' - ')}</p>
      </div>

      {isAnswered ? (
        <NextButton onClick={generateQuestion} />
      ) : (
        <>
          <div className="grid grid-cols-4 md:grid-cols-7 gap-3 mb-4">
            {Object.keys(MAJOR_SCALE_DEGREES).map(numeral => (
              <AnswerButton key={numeral} onClick={() => handleNumeralClick(numeral)} disabled={isAnswered}>
                {numeral}
              </AnswerButton>
            ))}
          </div>
          <div className="flex justify-center gap-4">
            <button onClick={() => setUserSelection([])} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-6 rounded-lg transition-colors">지우기</button>
            <button onClick={handleSubmit} className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-6 rounded-lg transition-colors disabled:bg-slate-700" disabled={userSelection.length !== (currentQuestion?.progression.length || 0)}>제출</button>
          </div>
        </>
      )}
    </TrainingWrapper>
  );
};

export default ChordProgressionTraining;
