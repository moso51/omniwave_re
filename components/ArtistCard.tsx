import React from 'react';
import type { Artist } from '../types';
import { StarRating } from './StarRating';

interface ArtistCardProps {
  artist: Artist;
  onClick: () => void;
}

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);

const ArtistCard: React.FC<ArtistCardProps> = ({ artist, onClick }) => {
  const genderMap = {
    male: { label: '남성', color: 'bg-blue-900/50 text-blue-300' },
    female: { label: '여성', color: 'bg-pink-900/50 text-pink-300' },
    group: { label: '그룹', color: 'bg-purple-900/50 text-purple-300' },
  };

  return (
    <button
      onClick={onClick}
      className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 w-full flex flex-col items-center text-center transition-all duration-300 hover:border-cyan-400/50 hover:shadow-lg hover:shadow-cyan-500/10 hover:-translate-y-1"
    >
      <div className="w-24 h-24 rounded-full bg-slate-700 mb-4 flex items-center justify-center overflow-hidden border-2 border-slate-600">
        {artist.photo ? (
          <img src={artist.photo} alt={artist.name} className="w-full h-full object-cover" />
        ) : (
          <UserIcon />
        )}
      </div>
      <h3 className="text-lg font-bold text-white">{artist.name}</h3>
      <div className="my-2">
        <StarRating rating={artist.rating} onRatingChange={() => {}} readOnly={true} />
      </div>
      <span className={`text-xs font-medium px-2 py-1 rounded ${genderMap[artist.gender].color}`}>
        {genderMap[artist.gender].label}
      </span>
    </button>
  );
};

export default ArtistCard;