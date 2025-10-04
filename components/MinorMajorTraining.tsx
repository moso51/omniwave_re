import React, { useState, useEffect, useCallback } from 'react';
import type { EarTrainingDifficulty } from '../types';
import { playChord } from '../utils/audio';
import { CHORD_TYPES, getRandomNote, getChordNotes } from '../utils/musicTheory';
import { TrainingWrapper, ScoreDisplay, FeedbackDisplay, PlayButton, AnswerButton, NextButton, DifficultyTabs } from './TrainingUI';
import { TrainingModuleProps } from './EarTraining';

type Difficulty = EarTrainingDifficulty;

const DIFFICULTY_LEVELS_EN: Record<Difficulty, string[]> = {
  '초급': ['Major', 'Minor'],
  '중급': ['Major', 'Minor', 'Diminished', 'Augmented'],
  '고급': ['Major 7th Chord', 'Dominant 7th', 'Minor 7th Chord', 'Diminished', 'Augmented'],
};

const MinorMajorTraining: React.FC<TrainingModuleProps> = ({ volume, onSessionEnd, moduleInfo }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('초급');
  const [currentQuestion, setCurrentQuestion] = useState<{ root: string; chordType: string; } | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; type: 'correct' | 'incorrect' } | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);

  const generateQuestion = useCallback(() => {
    const possibleChords = DIFFICULTY_LEVELS_EN[difficulty];
    const chordType = possibleChords[Math.floor(Math.random() * possibleChords.length)];
    const root = getRandomNote('A3', 'C5');

    setCurrentQuestion({ root, chordType });
    setIsAnswered(false);
    setFeedback(null);
  }, [difficulty]);

  useEffect(() => {
    generateQuestion();
    setScore(0);
    setAttempts(0);
  }, [difficulty, generateQuestion]);

  useEffect(() => {
    // Save session data on unmount
    return () => {
      if (attempts > 0) {
        onSessionEnd({
          moduleId: moduleInfo.id,
          moduleName: moduleInfo.title,
          score,
          attempts,
          difficulty,
        });
      }
    };
  }, [onSessionEnd, moduleInfo, score, attempts, difficulty]);

  const handlePlay = async () => {
    if (!currentQuestion || isPlaying) return;
    setIsPlaying(true);
    const notes = getChordNotes(currentQuestion.root, currentQuestion.chordType);
    await playChord(notes, 1, volume);
    setIsPlaying(false);
  };

  const handleAnswer = (answer: string) => {
    if (!currentQuestion || isAnswered) return;

    const rootName = currentQuestion.root.slice(0, -1);
    const correctAnswerText = `${rootName} ${currentQuestion.chordType}입니다.`;

    if (answer === currentQuestion.chordType) {
      setFeedback({ message: `정답! ${correctAnswerText}`, type: 'correct' });
      setScore(s => s + 1);
    } else {
      setFeedback({ message: `오답입니다. 정답은 ${correctAnswerText}`, type: 'incorrect' });
    }
    setAttempts(a => a + 1);
    setIsAnswered(true);
  };

  return (
    <TrainingWrapper>
      <h2 className="text-3xl font-bold text-white mb-2">코드 성질 훈련</h2>
      <p className="text-slate-400 mb-4">코드를 듣고 성질을 맞추세요.</p>
      
      <DifficultyTabs
        levels={['초급', '중급', '고급']}
        activeLevel={difficulty}
        onSelectLevel={(level) => setDifficulty(level as Difficulty)}
      />
      
      <ScoreDisplay score={score} attempts={attempts} />
      
      <div className="my-8 flex flex-col items-center">
        <PlayButton onClick={handlePlay} isPlaying={isPlaying}>
          코드 재생
        </PlayButton>
        <FeedbackDisplay feedback={feedback} />
      </div>

      {isAnswered ? (
        <NextButton onClick={generateQuestion} />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {DIFFICULTY_LEVELS_EN[difficulty].map(name => (
            <AnswerButton key={name} onClick={() => handleAnswer(name)} disabled={isAnswered}>
              {name}
            </AnswerButton>
          ))}
        </div>
      )}
    </TrainingWrapper>
  );
};

export default MinorMajorTraining;
