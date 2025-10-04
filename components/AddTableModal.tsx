import React, { useState } from 'react';

const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;

interface AddTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateTable: (dimensions: { rows: number; cols: number }) => void;
}

const AddTableModal: React.FC<AddTableModalProps> = ({ isOpen, onClose, onCreateTable }) => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateTable({ rows, cols });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in-fast" onClick={onClose}>
      <div className="bg-slate-900/80 border border-slate-700 rounded-xl w-full max-w-sm m-4 text-white shadow-2xl shadow-cyan-500/10" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold">표 삽입</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"><CloseIcon /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="table-rows" className="block text-sm font-medium text-slate-300 mb-1">행</label>
              <input 
                id="table-rows" 
                type="number" 
                value={rows} 
                onChange={(e) => setRows(Math.max(1, parseInt(e.target.value, 10)))} 
                min="1" 
                required 
                className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" 
              />
            </div>
            <div>
              <label htmlFor="table-cols" className="block text-sm font-medium text-slate-300 mb-1">열</label>
              <input 
                id="table-cols" 
                type="number" 
                value={cols} 
                onChange={(e) => setCols(Math.max(1, parseInt(e.target.value, 10)))} 
                min="1" 
                required 
                className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" 
              />
            </div>
          </div>
          <div className="flex justify-end gap-4 p-6 border-t border-slate-700 bg-slate-900/50">
            <button type="button" onClick={onClose} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors">취소</button>
            <button type="submit" className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors">표 생성</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTableModal;