import React from 'react';
import type { Library } from './types';

const MusicNoteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
);

const KeyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
);

const EarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 6a3.5 3.5 0 0 0-7 0"/></svg>
);

const CalendarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
);

const MicIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
);

const LibraryIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg>
);

const FileTextIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>
);

const BookIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v15H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
);

const BarChartIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>
);

const MetronomeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 6-8.5 8.5a5 5 0 1 0 7 7L19 12l-7-6zM12 6l7 6"/><path d="m15 3-4 4"/></svg>
);


export const LIBRARIES: Library[] = [
  {
    id: 'chord-analyzer',
    title: '코드 진행 분석',
    description: '곡의 코드 진행을 자동으로 분석하고 패턴을 한눈에 살펴보세요.',
    icon: <MusicNoteIcon />,
    color: 'from-sky-500 to-indigo-500',
    category: '음악',
  },
  {
    id: 'key-transposer',
    title: '키 변환',
    description: '코드와 로마 숫자를 원하는 조로 즉시 변환해 연습 범위를 넓혀보세요.',
    icon: <KeyIcon />,
    color: 'from-violet-500 to-purple-500',
    category: '음악',
  },
  {
    id: 'ear-training',
    title: '청음 훈련',
    description: '인터벌과 코드, 진행, 베이스 라인을 맞히며 귀를 단련하세요.',
    icon: <EarIcon />,
    color: 'from-cyan-500 to-blue-500',
    category: '음악',
  },
  {
    id: 'practice-tracker',
    title: '연습 기록',
    description: '연습 블록을 만들고 드래그해 하루 일정을 구성하고 진행 상황을 추적하세요.',
    icon: <CalendarIcon />,
    color: 'from-emerald-500 to-green-500',
    category: '음악',
  },
  {
    id: 'metronome',
    title: '메트로놈',
    description: '템포와 박자, 세분화를 섬세하게 설정할 수 있는 메트로놈입니다.',
    icon: <MetronomeIcon />,
    color: 'from-red-500 to-orange-500',
    category: '음악',
  },
  {
    id: 'artist-notes',
    title: '아티스트 노트',
    description: '좋아하는 아티스트의 정보와 대표곡, 감상을 한 곳에 정리하세요.',
    icon: <MicIcon />,
    color: 'from-rose-500 to-pink-500',
    category: '음악',
  },
  {
    id: 'song-hub',
    title: '곡 관리 허브',
    description: '조사하고 분석한 모든 곡을 모아 관리하고 추가 의견과 평점을 남겨보세요.',
    icon: <LibraryIcon />,
    color: 'from-amber-500 to-orange-500',
    category: '음악',
  },
  {
    id: 'memos',
    title: '메모',
    description: '마크다운을 지원하는 간편하지만 강력한 음악 메모장입니다.',
    icon: <FileTextIcon />,
    color: 'from-slate-500 to-gray-500',
    category: '생산성',
  },
  {
    id: 'music-wiki',
    title: '나만의 음악 위키',
    description: '음악 이론과 연주 팁을 위키 형태로 정리하고 AI 초안으로 빠르게 확장하세요.',
    icon: <BookIcon />,
    color: 'from-blue-500 to-teal-500',
    category: '생산성',
  },
  {
    id: 'practice-dashboard',
    title: '연습 대시보드',
    description: '연습 로그와 청음 훈련 기록을 시각화하여 성장 흐름을 확인하세요.',
    icon: <BarChartIcon />,
    color: 'from-yellow-500 to-orange-500',
    category: '생산성',
  },
];
