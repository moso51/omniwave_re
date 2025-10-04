import React, { useState, useEffect, useCallback } from 'react';
import type { EarTrainingSession } from '../types';
import { playInterval } from '../utils/audio';
import { INTERVALS, getRandomNote } from '../utils/musicTheory';
import { TrainingWrapper, ScoreDisplay, FeedbackDisplay, PlayButton, AnswerButton, NextButton } from './TrainingUI';
import { TrainingModuleProps } from './EarTraining';

const INTERVAL_NAMES_EN = Object.keys(INTERVALS);

const IntervalTraining: React.FC<TrainingModuleProps> = ({ volume, onSessionEnd, moduleInfo }) => {
  const [currentQuestion, setCurrentQuestion] = useState<{ note1: string; note2: string; intervalName: string; } | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; type: 'correct' | 'incorrect' } | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);

  const generateQuestion = useCallback(() => {
    const note1 = getRandomNote('A3', 'C5');
    const intervalName = INTERVAL_NAMES_EN[Math.floor(Math.random() * INTERVAL_NAMES_EN.length)];
    const semitones = INTERVALS[intervalName];
    
    // This is a simplified way to get the second note; a full music theory library would be more robust.
    // For this app, we can just calculate the frequency directly in the audio utility.
    const note2 = 'placeholder'; // The audio function will calculate the frequency on the fly.

    setCurrentQuestion({ note1, note2, intervalName });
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

  const handlePlay = async () => {
    if (!currentQuestion || isPlaying) return;
    setIsPlaying(true);
    await playInterval(currentQuestion.note1, INTERVALS[currentQuestion.intervalName], 0.5, volume);
    setIsPlaying(false);
  };

  const handleAnswer = (answer: string) => {
    if (!currentQuestion || isAnswered) return;

    if (answer === currentQuestion.intervalName) {
      setFeedback({ message: `정답! ${currentQuestion.intervalName}입니다.`, type: 'correct' });
      setScore(s => s + 1);
    } else {
      setFeedback({ message: `오답입니다. 정답은 ${currentQuestion.intervalName}입니다.`, type: 'incorrect' });
    }
    setAttempts(a => a + 1);
    setIsAnswered(true);
  };

  return (
    <TrainingWrapper>
      <h2 className="text-3xl font-bold text-white mb-2">음정 훈련</h2>
      <p className="text-slate-400 mb-6">두 음을 듣고 그 사이의 음정을 맞추세요.</p>
      
      <ScoreDisplay score={score} attempts={attempts} />
      
      <div className="my-8 flex flex-col items-center">
        <PlayButton onClick={handlePlay} isPlaying={isPlaying}>
          음정 재생
        </PlayButton>
        <FeedbackDisplay feedback={feedback} />
      </div>

      {isAnswered ? (
        <NextButton onClick={generateQuestion} />
      ) : (
        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
          {INTERVAL_NAMES_EN.map(name => (
            <AnswerButton key={name} onClick={() => handleAnswer(name)} disabled={isAnswered}>
              {name}
            </AnswerButton>
          ))}
        </div>
      )}
    </TrainingWrapper>
  );
};

export default IntervalTraining;
