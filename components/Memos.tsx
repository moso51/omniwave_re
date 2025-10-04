import React, { useState, useEffect, useRef } from 'react';
import type { Library, Memo } from '../types';
import AddTableModal from './AddTableModal';

// --- ICONS ---
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>;
const FileTextIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-slate-500"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16"x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>;
const BoldIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path></svg>;
const ItalicIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="4" x2="10" y2="4"></line><line x1="14" y1="20" x2="5" y2="20"></line><line x1="15" y1="4" x2="9" y2="20"></line></svg>;
const ImageIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>;
const TableIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line><line x1="12" y1="3" x2="12" y2="21"></line></svg>;


interface MemosProps {
  library: Library;
  memos: Memo[];
  setMemos: React.Dispatch<React.SetStateAction<Memo[]>>;
}

const Memos: React.FC<MemosProps> = ({ library, memos, setMemos }) => {
  const [selectedMemoId, setSelectedMemoId] = useState<string | null>(null);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  // Auto-select the first memo if none is selected
  useEffect(() => {
    const sorted = [...memos].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    if (!selectedMemoId && sorted.length > 0) {
      setSelectedMemoId(sorted[0].id);
    }
    if (memos.length === 0) {
      setSelectedMemoId(null);
    }
  }, [memos, selectedMemoId]);

  const sortedMemos = [...memos].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  const selectedMemo = sortedMemos.find(memo => memo.id === selectedMemoId);

  // Update editor content when switching memos
  useEffect(() => {
    if (editorRef.current && selectedMemo) {
      if (editorRef.current.innerHTML !== selectedMemo.content) {
        editorRef.current.innerHTML = selectedMemo.content;
      }
    }
  }, [selectedMemo]);
  
  const handleNewMemo = () => {
    const now = new Date().toISOString();
    const newMemo: Memo = {
      id: Date.now().toString(),
      title: "새 메모",
      content: "",
      createdAt: now,
      updatedAt: now,
    };
    setMemos(prev => [newMemo, ...prev]);
    setSelectedMemoId(newMemo.id);
  };

  const handleSelectMemo = (id: string) => {
    setSelectedMemoId(id);
  };

  const handleUpdateMemo = (id: string, updatedFields: Partial<Omit<Memo, 'id' | 'createdAt'>>) => {
    setMemos(prev =>
      prev.map(memo =>
        memo.id === id ? { ...memo, ...updatedFields, updatedAt: new Date().toISOString() } : memo
      )
    );
  };
  
  const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
    if (selectedMemo) {
      // FIX: When contentEditable is cleared, it can leave a <br> tag. Treat this as empty.
      let newContent = e.currentTarget.innerHTML;
      if (newContent === '<br>') {
        newContent = '';
      }
      handleUpdateMemo(selectedMemo.id, { content: newContent });
    }
  };

  const handleDeleteMemo = (id: string) => {
    if (window.confirm("이 메모를 정말 삭제하시겠습니까?")) {
      setMemos(prev => prev.filter(memo => memo.id !== id));
      if (selectedMemoId === id) {
          setSelectedMemoId(null);
      }
    }
  };
  
  const handleFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    if (editorRef.current) {
        handleContentChange({ currentTarget: editorRef.current } as React.FormEvent<HTMLDivElement>);
    }
  };

  const handleImageInsert = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      editorRef.current?.focus();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        handleFormat('insertImage', dataUrl);
      };
      reader.readAsDataURL(file);
    }
    if(e.target) e.target.value = '';
  };
  
  const handleInsertTable = ({ rows, cols }: { rows: number; cols: number }) => {
    if (rows > 0 && cols > 0 && editorRef.current) {
      editorRef.current.focus();
      let tableHTML = '<table><thead><tr>';
      for (let j = 0; j < cols; j++) {
        tableHTML += '<th>헤더</th>';
      }
      tableHTML += '</tr></thead><tbody>';
      for (let i = 1; i < rows; i++) {
        tableHTML += '<tr>';
        for (let j = 0; j < cols; j++) {
          tableHTML += '<td>내용</td>';
        }
        tableHTML += '</tr>';
      }
      tableHTML += '</tbody></table><p><br></p>';
      handleFormat('insertHTML', tableHTML);
    }
    setIsTableModalOpen(false);
  };

  return (
    <>
      <div className="flex justify-between items-start mb-8">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${library.color} flex items-center justify-center`}>{library.icon}</div>
          <div>
            <h1 className="text-4xl font-bold text-white">{library.title}</h1>
            <p className="text-slate-300 text-lg mt-1">{library.description}</p>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-200px)] bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl overflow-hidden">
        {/* Sidebar */}
        <div className="w-1/3 max-w-xs border-r border-slate-700 flex flex-col">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center">
            <h2 className="text-xl font-bold text-white">메모 목록</h2>
            <button onClick={handleNewMemo} className="flex items-center gap-2 bg-cyan-500/80 hover:bg-cyan-500 text-white font-semibold py-1.5 px-3 rounded-lg transition-colors text-sm"><PlusIcon /> 새 메모</button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {sortedMemos.map(memo => (
              <button key={memo.id} onClick={() => handleSelectMemo(memo.id)} className={`w-full text-left p-3 truncate transition-colors border-b border-slate-800 ${selectedMemoId === memo.id ? 'bg-cyan-900/50' : 'hover:bg-slate-800/50'}`}>
                <span className="font-semibold text-white">{memo.title || '제목 없음'}</span>
                <p className="text-xs text-slate-400 mt-1">{new Date(memo.updatedAt).toLocaleString()}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col">
          {selectedMemo ? (
            <div className="flex-1 flex flex-col animate-fade-in-fast h-full overflow-hidden">
              <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                <input type="text" value={selectedMemo.title} onChange={(e) => handleUpdateMemo(selectedMemo.id, { title: e.target.value })} className="w-full bg-transparent text-2xl font-bold text-white focus:outline-none" placeholder="제목"/>
                <button onClick={() => handleDeleteMemo(selectedMemo.id)} className="flex items-center text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-900/50 p-2 rounded-lg transition-colors"><TrashIcon /></button>
              </div>

              {/* Toolbar */}
              <div className="p-2 border-b border-slate-700 bg-slate-800/50 flex items-center gap-1">
                <button onClick={() => handleFormat('formatBlock', '<h1>')} className="p-2 rounded hover:bg-slate-700 text-slate-300 text-sm font-bold">H1</button>
                <button onClick={() => handleFormat('formatBlock', '<h2>')} className="p-2 rounded hover:bg-slate-700 text-slate-300 text-sm font-bold">H2</button>
                <button onClick={() => handleFormat('formatBlock', '<h3>')} className="p-2 rounded hover:bg-slate-700 text-slate-300 text-sm font-bold">H3</button>
                <div className="w-px h-5 bg-slate-600 mx-1"></div>
                <button onClick={() => handleFormat('bold')} className="p-2 rounded hover:bg-slate-700 text-slate-300"><BoldIcon/></button>
                <button onClick={() => handleFormat('italic')} className="p-2 rounded hover:bg-slate-700 text-slate-300"><ItalicIcon/></button>
                <div className="w-px h-5 bg-slate-600 mx-1"></div>
                <button onClick={() => imageInputRef.current?.click()} className="p-2 rounded hover:bg-slate-700 text-slate-300"><ImageIcon/></button>
                <button onClick={() => setIsTableModalOpen(true)} className="p-2 rounded hover:bg-slate-700 text-slate-300"><TableIcon/></button>
                <input type="file" ref={imageInputRef} onChange={handleImageInsert} className="hidden" accept="image/*" />
              </div>
              
              {/* FIX: Replaced div with non-standard 'placeholder' attribute with a wrapper that simulates placeholder behavior for a contentEditable div. */}
              <div className="relative flex-1">
                <div
                  ref={editorRef}
                  contentEditable
                  onInput={handleContentChange}
                  className="memo-editor w-full h-full p-6 overflow-y-auto outline-none"
                />
                {!selectedMemo.content && (
                  <div className="absolute top-6 left-6 text-slate-500 pointer-events-none">
                    내용을 입력하세요...
                  </div>
                )}
              </div>

              <div className="p-2 border-t border-slate-700 text-xs text-slate-500 text-right bg-slate-900/50">
                마지막 수정: {new Date(selectedMemo.updatedAt).toLocaleString()}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center">
              <FileTextIcon />
              <h3 className="text-xl font-semibold">메모를 선택하거나 새로 만드세요</h3>
              <p className="mt-2">왼쪽 목록에서 메모를 선택하거나 '새 메모'를 클릭하여 시작하세요.</p>
            </div>
          )}
        </div>
      </div>
      <AddTableModal 
        isOpen={isTableModalOpen} 
        onClose={() => setIsTableModalOpen(false)} 
        onCreateTable={handleInsertTable} 
      />
    </>
  );
};

export default Memos;