import React from 'react';
import type { Library } from '../types';

interface LibraryCardProps {
  library: Library;
  onSelect: (library: Library) => void;
}

const LibraryCard: React.FC<LibraryCardProps> = ({ library, onSelect }) => {
  return (
    <div
      onClick={() => onSelect(library)}
      className={`relative cursor-pointer group w-full h-full p-6 flex flex-col justify-between rounded-2xl overflow-hidden
                  bg-slate-900/50 border border-slate-700
                  transition-all duration-500 ease-in-out
                  hover:border-cyan-400/50 hover:shadow-2xl hover:shadow-cyan-500/20 hover:-translate-y-2`}
      style={{ '--glow-color': 'rgba(0, 255, 255, 0.5)' } as React.CSSProperties}
    >
      <div
        className={`absolute -top-1/4 -right-1/4 w-1/2 h-1/2 bg-gradient-to-br ${library.color} rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500`}
      />

      <div>
        <div
          className={`w-12 h-12 rounded-lg bg-gradient-to-br ${library.color} flex items-center justify-center text-white mb-4
                          transition-transform duration-300 group-hover:scale-110`}
        >
          {library.icon}
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{library.title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{library.description}</p>
      </div>
      <div className="flex justify-between items-end mt-6">
        <span className="text-xs font-medium text-cyan-400 bg-cyan-900/50 px-2 py-1 rounded">
          {library.category}
        </span>
        <div className="flex items-center gap-1 text-slate-500 group-hover:text-white transition-colors duration-300">
          <span className="text-sm">살펴보기</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default LibraryCard;
