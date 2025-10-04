import React, { useState, useEffect } from 'react';
import type { PracticeBlock, PracticeType } from '../types';

interface AddPracticeBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (block: PracticeBlock) => void;
  blockToEdit?: PracticeBlock | null;
}

const PRACTICE_TYPES: PracticeType[] = ['테크닉', '리듬', '청음 훈련', '음악 이론', '즉흥 연주'];

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);

const AddPracticeBlockModal: React.FC<AddPracticeBlockModalProps> = ({ isOpen, onClose, onSave, blockToEdit }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<PracticeType>('테크닉');
  const [duration, setDuration] = useState(15);

  useEffect(() => {
    if (blockToEdit) {
      setName(blockToEdit.name);
      setType(blockToEdit.type);
      setDuration(blockToEdit.duration);
    } else {
      setName('');
      setType('테크닉');
      setDuration(15);
    }
  }, [blockToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || duration <= 0) {
      alert('연습 이름과 시간을 입력해 주세요.');
      return;
    }
    onSave({
      id: blockToEdit ? blockToEdit.id : Date.now().toString(),
      name,
      type,
      duration,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in-fast" onClick={onClose}>
      <div className="bg-slate-900/80 border border-slate-700 rounded-xl w-full max-w-lg m-4 text-white shadow-2xl shadow-cyan-500/10" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold">{blockToEdit ? '연습 블록 수정' : '새 연습 블록'}</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"><CloseIcon /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <div>
              <label htmlFor="block-name" className="block text-sm font-medium text-slate-300 mb-1">연습 이름</label>
              <input id="block-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" placeholder="예: 스케일 워밍업" />
            </div>
            <div>
              <label htmlFor="block-type" className="block text-sm font-medium text-slate-300 mb-1">연습 종류</label>
              <select id="block-type" value={type} onChange={(e) => setType(e.target.value as PracticeType)} className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                {PRACTICE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="block-duration" className="block text-sm font-medium text-slate-300 mb-1">시간 (분)</label>
              <input id="block-duration" type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} min="1" required className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
          </div>
          <div className="flex justify-end gap-4 p-6 border-t border-slate-700 bg-slate-900/50">
            <button type="button" onClick={onClose} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors">취소</button>
            <button type="submit" className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors">{blockToEdit ? '변경 사항 저장' : '블록 저장'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPracticeBlockModal;
