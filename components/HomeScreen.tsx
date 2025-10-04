import React from 'react';
import type { Library } from '../types';
import LibraryCard from './LibraryCard';

interface HomeScreenProps {
  onSelectLibrary: (library: Library) => void;
  libraries: Library[];
  isInitialLoad: boolean;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onSelectLibrary, libraries, isInitialLoad }) => {
  return (
    <>
      <div
        className={`w-full max-w-6xl mx-auto px-4 text-center ${isInitialLoad ? 'animate-fade-in-slow' : ''}`}
        style={isInitialLoad ? { animationDelay: '200ms', opacity: 0 } : {}}
      >
        <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">
          OmniWave에 오신 것을 환영합니다
        </h2>
        <p className="mt-4 text-lg md:text-xl text-slate-300 max-w-3xl mx-auto">
          음악 영감을 실천으로 이어 줄 모든 도구를 한 공간에서 만나보세요.
        </p>
      </div>

      <div className="w-full max-w-7xl mx-auto mt-16 px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {libraries.map((lib, index) => (
            <div
              key={lib.id}
              className={isInitialLoad ? 'animate-fade-in-up' : ''}
              style={isInitialLoad ? { animationDelay: `${400 + index * 100}ms` } : {}}
            >
              <LibraryCard library={lib} onSelect={onSelectLibrary} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default HomeScreen;
