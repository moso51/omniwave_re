import React, { useState, useEffect, useRef } from 'react';
import type { Library, WikiPage } from '../types';
import AiWikiDraftModal from './AiWikiDraftModal';
import AddTableModal from './AddTableModal';


// ICONS
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>;
const BookIconSvg = () => <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-slate-500"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v15H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>;
const EditIcon = () => <svg width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;

const BoldIcon = () => <svg width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path></svg>;
const ItalicIcon = () => <svg width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="4" x2="10" y2="4"></line><line x1="14" y1="20" x2="5" y2="20"></line><line x1="15" y1="4" x2="9" y2="20"></line></svg>;
const ImageIcon = () => <svg width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>;
const TableIcon = () => <svg width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line><line x1="12" y1="3" x2="12" y2="21"></line></svg>;
const QuoteIcon = () => <svg width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 2v6h3v1c0 2.25 4 5 7 5Z"/><path d="M14 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2h-4c-1.25 0-2 .75-2 2v6h3v1c0 2.25 4 5 7 5Z"/></svg>;
const SparklesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3L9.5 8.5L4 11L9.5 13.5L12 19L14.5 13.5L20 11L14.5 8.5L12 3z"/></svg>;


interface MusicWikiProps {
  library: Library;
  wikiPages: WikiPage[];
  setWikiPages: React.Dispatch<React.SetStateAction<WikiPage[]>>;
  apiKey: string;
  geminiModel: string;
}

const MusicWiki: React.FC<MusicWikiProps> = ({ library, wikiPages, setWikiPages, apiKey, geminiModel }) => {
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');
  
  const editorRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sorted = [...wikiPages].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    if (!selectedPageId && sorted.length > 0) {
      setSelectedPageId(sorted[0].id);
    }
    if (wikiPages.length === 0) {
      setSelectedPageId(null);
    }
  }, [wikiPages, selectedPageId]);

  const sortedPages = [...wikiPages].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  const selectedPage = sortedPages.find(page => page.id === selectedPageId);

  useEffect(() => {
    if (selectedPage) {
      setEditingTitle(selectedPage.title);
      setEditingContent(selectedPage.content);
    }
    setIsEditing(false); // Switch to view mode when page changes
  }, [selectedPage]);

  const handleNewPage = () => {
    const now = new Date().toISOString();
    const newPage: WikiPage = {
      id: Date.now().toString(),
      title: "새 페이지",
      content: "",
      createdAt: now,
      updatedAt: now,
    };
    setWikiPages(prev => [newPage, ...prev]);
    setSelectedPageId(newPage.id);
    setIsEditing(true); // Automatically enter edit mode for new pages
  };
  
  const handleDeletePage = (id: string) => {
    if (window.confirm("이 페이지를 정말 삭제하시겠습니까?")) {
      setWikiPages(prev => prev.filter(page => page.id !== id));
      if (selectedPageId === id) setSelectedPageId(null);
    }
  };

  const handleSave = () => {
    if (selectedPage) {
      const finalContent = editorRef.current?.innerHTML || editingContent;
      setWikiPages(prev =>
        prev.map(page =>
          page.id === selectedPage.id
            ? { ...page, title: editingTitle, content: finalContent, updatedAt: new Date().toISOString() }
            : page
        )
      );
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (selectedPage) {
      setEditingTitle(selectedPage.title);
      setEditingContent(selectedPage.content);
    }
    setIsEditing(false);
  };

  const handleFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    if (editorRef.current) {
        setEditingContent(editorRef.current.innerHTML);
    }
  };

  const handleImageInsert = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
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
      let tableHTML = '<table><thead><tr>';
      for (let j = 0; j < cols; j++) tableHTML += '<th>헤더</th>';
      tableHTML += '</tr></thead><tbody>';
      for (let i = 1; i < rows; i++) {
        tableHTML += '<tr>';
        for (let j = 0; j < cols; j++) tableHTML += '<td>내용</td>';
        tableHTML += '</tr>';
      }
      tableHTML += '</tbody></table><p><br></p>';
      handleFormat('insertHTML', tableHTML);
    }
    setIsTableModalOpen(false);
  };
  
  const handleAiDraft = ({ topic, content }: { topic: string; content: string }) => {
    if(editorRef.current){
        editorRef.current.innerHTML = content;
    }
    setEditingContent(content);
    if (editingTitle === "새 페이지" || editingTitle === "") {
        setEditingTitle(topic);
    }
  };

  const PageContent = () => (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
        {isEditing ? (
            /* EDIT MODE */
            <div className="flex-1 flex flex-col animate-fade-in-fast h-full overflow-hidden">
                <div className="p-4 border-b border-slate-700">
                    <input ref={titleInputRef} type="text" value={editingTitle} onChange={(e) => setEditingTitle(e.target.value)} className="w-full bg-transparent text-3xl font-bold text-white focus:outline-none" placeholder="페이지 제목"/>
                </div>
                {/* Toolbar */}
                <div className="p-2 border-b border-slate-700 bg-slate-800/50 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                        <button onClick={() => handleFormat('formatBlock', '<h2>')} className="p-2 rounded hover:bg-slate-700 text-slate-300 text-sm font-bold">H2</button>
                        <button onClick={() => handleFormat('formatBlock', '<h3>')} className="p-2 rounded hover:bg-slate-700 text-slate-300 text-sm font-bold">H3</button>
                        <div className="w-px h-5 bg-slate-600 mx-1"></div>
                        <button onClick={() => handleFormat('bold')} className="p-2 rounded hover:bg-slate-700 text-slate-300"><BoldIcon/></button>
                        <button onClick={() => handleFormat('italic')} className="p-2 rounded hover:bg-slate-700 text-slate-300"><ItalicIcon/></button>
                        <button onClick={() => handleFormat('formatBlock', '<blockquote>')} className="p-2 rounded hover:bg-slate-700 text-slate-300"><QuoteIcon/></button>
                        <div className="w-px h-5 bg-slate-600 mx-1"></div>
                        <button onClick={() => imageInputRef.current?.click()} className="p-2 rounded hover:bg-slate-700 text-slate-300"><ImageIcon/></button>
                        <button onClick={() => setIsTableModalOpen(true)} className="p-2 rounded hover:bg-slate-700 text-slate-300"><TableIcon/></button>
                        <input type="file" ref={imageInputRef} onChange={handleImageInsert} className="hidden" accept="image/*" />
                    </div>
                     {!editingContent && (
                        <button onClick={() => setIsAiModalOpen(true)} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-1.5 px-3 rounded-lg transition-colors text-sm"><SparklesIcon /> AI로 초안 생성</button>
                     )}
                </div>
                <div className="flex-1 overflow-y-auto">
                    <div
                        ref={editorRef}
                        contentEditable
                        suppressContentEditableWarning={true}
                        onBlur={(e) => setEditingContent(e.currentTarget.innerHTML)}
                        dangerouslySetInnerHTML={{ __html: editingContent }}
                        className="wiki-content w-full h-full p-6 outline-none"
                    />
                </div>
            </div>
        ) : (
             /* VIEW MODE */
            <div className="flex-1 flex flex-col animate-fade-in-fast h-full overflow-hidden">
                <div className="p-6 border-b border-slate-700">
                     <h1 className="text-4xl font-bold text-white">{selectedPage?.title}</h1>
                </div>
                 <div className="flex-1 overflow-y-auto">
                    <div
                        dangerouslySetInnerHTML={{ __html: selectedPage?.content || '' }}
                        className="wiki-content w-full h-full p-6"
                    />
                </div>
            </div>
        )}
    </div>
  );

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
        {selectedPage && !isEditing && (
            <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors"><EditIcon /> 수정</button>
        )}
      </div>

      <div className="flex h-[calc(100vh-250px)] bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl overflow-hidden">
        {/* Sidebar */}
        <div className="w-1/3 max-w-xs border-r border-slate-700 flex flex-col">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center">
            <h2 className="text-xl font-bold text-white">페이지</h2>
            <button onClick={handleNewPage} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-1.5 px-3 rounded-lg transition-colors text-sm"><PlusIcon /> 새 페이지</button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {sortedPages.map(page => (
              <button key={page.id} onClick={() => setSelectedPageId(page.id)} className={`w-full text-left p-3 truncate transition-colors border-b border-slate-800 ${selectedPageId === page.id ? 'bg-cyan-900/50' : 'hover:bg-slate-800/50'}`}>
                <span className="font-semibold text-white">{page.title || '제목 없음'}</span>
                <p className="text-xs text-slate-400 mt-1">{new Date(page.updatedAt).toLocaleDateString()}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col relative">
          {selectedPage ? (
            <PageContent />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center p-8">
              <BookIconSvg />
              <h3 className="text-xl font-semibold">페이지를 선택하거나 새로 만드세요</h3>
              <p className="mt-2">왼쪽 목록에서 페이지를 선택하거나 '새 페이지'를 클릭하여 나만의 위키를 만들어보세요.</p>
            </div>
          )}
          {isEditing && (
            <div className="p-4 bg-slate-900/80 border-t border-slate-700 flex justify-between items-center">
                <button onClick={() => handleDeletePage(selectedPage!.id)} className="flex items-center gap-2 text-rose-400 hover:text-rose-300 font-bold py-2 px-4 rounded-lg transition-colors"><TrashIcon/> 삭제</button>
                <div className="flex gap-4">
                    <button onClick={handleCancel} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors">취소</button>
                    <button onClick={handleSave} className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors">저장</button>
                </div>
            </div>
          )}
        </div>
      </div>

      <AiWikiDraftModal 
        isOpen={isAiModalOpen} 
        onClose={() => setIsAiModalOpen(false)} 
        onGenerate={handleAiDraft} 
        apiKey={apiKey}
        geminiModel={geminiModel}
      />
      <AddTableModal
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
        onCreateTable={handleInsertTable}
      />
    </>
  );
};

export default MusicWiki;