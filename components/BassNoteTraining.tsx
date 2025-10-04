import React, { useState, useEffect, useCallback } from 'react';
import { playChord } from '../utils/audio';
import { getChordNotes, getRandomNote, ALL_NOTES } from '../utils/musicTheory';
import { TrainingWrapper, ScoreDisplay, FeedbackDisplay, PlayButton, AnswerButton, NextButton } from './TrainingUI';
import { TrainingModuleProps } from './EarTraining';

const BassNoteTraining: React.FC<TrainingModuleProps> = ({ volume, onSessionEnd, moduleInfo }) => {
  const [currentQuestion, setCurrentQuestion] = useState<{ notes: string[]; bassNote: string; root: string; chordType: string; } | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; type: 'correct' | 'incorrect' } | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [answerOptions, setAnswerOptions] = useState<string[]>([]);

  const generateQuestion = useCallback(() => {
    const root = getRandomNote('A3', 'C5');
    const chordType = Math.random() > 0.5 ? 'Major' : 'Minor';
    const chordNotes = getChordNotes(root, chordType); // e.g., ['C4', 'E4', 'G4']
    
    // Create an inversion
    const inversion = Math.floor(Math.random() * chordNotes.length); // 0, 1, or 2 for triads
    const bassNote = chordNotes[inversion];
    const upperNotes = chordNotes.filter((_, i) => i !== inversion);
    
    // Prepare notes for playback, putting bass note in a lower octave
    const bassNoteName = bassNote.slice(0, -1);
    const bassNoteOctave = parseInt(bassNote.slice(-1), 10);
    const playbackNotes = [
        bassNoteName + (bassNoteOctave - 1), // One octave lower
        ...upperNotes
    ];
    
    setCurrentQuestion({ notes: playbackNotes, bassNote: bassNoteName, root, chordType });
    setAnswerOptions(chordNotes.map(n => n.slice(0, -1)).sort());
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
    await playChord(currentQuestion.notes, 1, volume);
    setIsPlaying(false);
  };

  const handleAnswer = (answer: string) => {
    if (!currentQuestion || isAnswered) return;

    const rootName = currentQuestion.root.slice(0, -1);
    const correctAnswerText = `${rootName} ${currentQuestion.chordType} 코드였고, 베이스음은 ${currentQuestion.bassNote}입니다.`;

    if (answer === currentQuestion.bassNote) {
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
      <h2 className="text-3xl font-bold text-white mb-2">베이스음 식별</h2>
      <p className="text-slate-400 mb-6">코드를 듣고 가장 낮은 음(베이스음)을 맞추세요.</p>
      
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
        <div className="flex justify-center gap-4">
          {answerOptions.map(name => (
            <AnswerButton key={name} onClick={() => handleAnswer(name)} disabled={isAnswered}>
              {name}
            </AnswerButton>
          ))}
        </div>
      )}
    </TrainingWrapper>
  );
};

export default BassNoteTraining;
