import type { ReactNode } from 'react';

export interface Library {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  color: string;
  category: '음악' | '생산성';
}

export interface Song {
  id: string;
  title: string;
  isRepresentative: boolean;
}

export interface Artist {
  id: string;
  name: string;
  photo?: string; // base64 string
  gender: 'male' | 'female' | 'group';
  description: string;
  songs: Song[];
  rating: number; // 0-5
}

export type PracticeType = '테크닉' | '리듬' | '청음 훈련' | '음악 이론' | '즉흥 연주';

export interface PracticeBlock {
  id: string;
  name: string;
  type: PracticeType;
  duration: number; // in minutes
}

export interface PlanItem extends PracticeBlock {
  planItemId: string; // Unique ID for this instance in the plan
}

// For Chord Analyzer
export interface Chord {
  original: string;
  roman: string;
  degree: number;
}

export interface SongAnalysis {
  id: string;
  title: string;
  artist: string;
  genre: string;
  bpm: string;
  key: string;
  progression: string;
  analyzedChords: Chord[];
}

// For Song Hub
export interface ManagedSong {
  id: string;
  title: string;
  genre: string;
  lyrics: string;
  rating: number;
  thoughts: string;
  analysisId?: string; // Links to a SongAnalysis
}

// For Memos
export interface Memo {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// For Music Wiki
export interface WikiPage {
  id: string;
  title: string;
  content: string; // HTML string
  createdAt: string;
  updatedAt: string;
}

// For Practice Dashboard
export interface PracticeLogItem {
  date: string; // ISO string
  block: PracticeBlock;
}

export type EarTrainingDifficulty = '초급' | '중급' | '고급';
export type EarTrainingModuleId = 'interval' | 'minor-major' | 'progression' | 'bass';

export interface EarTrainingSession {
  id: string;
  date: string; // ISO string
  moduleId: EarTrainingModuleId;
  moduleName: string; // 예: '인터벌 훈련'
  score: number;
  attempts: number;
  difficulty?: EarTrainingDifficulty;
}
