import React, { useState } from 'react';

interface AiWikiDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (data: { topic: string; content: string }) => void;
  apiKey: string;
  geminiModel: string;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);

const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3L9.5 8.5L4 11L9.5 13.5L12 19L14.5 13.5L20 11L14.5 8.5L12 3z"/><path d="M5 3v4h4"/><path d="M15 17v4h4"/>
  </svg>
);

const SpinnerIcon = () => (
    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const AiWikiDraftModal: React.FC<AiWikiDraftModalProps> = ({ isOpen, onClose, onGenerate, apiKey, geminiModel }) => {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleClose = () => {
    setTopic('');
    setError(null);
    setIsLoading(false);
    onClose();
  }

  if (!isOpen) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('주제를 입력해주세요.');
      return;
    }
    if (!apiKey) {
      setError('AI 기능을 사용하려면 설정에서 Gemini API 키를 먼저 입력해주세요.');
      return;
    }
    setIsLoading(true);
    setError(null);
    
    try {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: apiKey });
      
      const response = await ai.models.generateContent({
        model: geminiModel,
        contents: `음악 용어 '${topic}'에 대한 위키 페이지 초안을 HTML 형식으로 작성해 주세요. h2, h3, p, blockquote, ul/li 목록 등을 사용하여 구조화된 내용을 만들어주세요.`,
        config: {
            systemInstruction: "You are an AI assistant that helps write educational content for a personal music wiki. The output must be valid, well-structured HTML content, using tags like <h2>, <h3>, <p>, <blockquote>, and <ul>. Do NOT wrap the output in ```html ... ``` markdown.",
        }
      });

      let content = response.text.trim();
      // Clean up potential markdown code block fences that the model might still add
      content = content.replace(/^```(html)?\s*/, '').replace(/\s*```$/, '').trim();
      
      onGenerate({ topic, content });
      handleClose();

    } catch (err) {
      console.error("AI 초안 생성 실패:", err);
      setError('AI 초안 생성에 실패했습니다. API 키와 모델 이름이 유효한지 확인하거나 잠시 후 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in-fast" onClick={handleClose}>
      <div className="bg-slate-900/80 border border-slate-700 rounded-xl w-full max-w-lg m-4 text-white shadow-2xl shadow-cyan-500/10" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold">AI로 위키 초안 작성</h2>
          <button onClick={handleClose} className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"><CloseIcon /></button>
        </div>
        <form onSubmit={handleGenerate}>
          <div className="p-6 space-y-4">
            <div>
              <label htmlFor="ai-topic" className="block text-sm font-medium text-slate-300 mb-2">어떤 주제에 대해 작성할까요?</label>
              <input 
                id="ai-topic"
                type="text"
                value={topic} 
                onChange={(e) => setTopic(e.target.value)} 
                className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" 
                placeholder="예: 도리안 스케일, 세컨더리 도미넌트..." 
              />
            </div>
            {error && <p className="text-sm text-rose-400">{error}</p>}
          </div>
          <div className="flex justify-end gap-4 p-6 border-t border-slate-700 bg-slate-900/50">
            <button type="button" onClick={handleClose} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors">취소</button>
            <button 
              type="submit" 
              disabled={isLoading}
              className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-wait"
            >
              {isLoading ? <SpinnerIcon/> : <SparklesIcon/>}
              {isLoading ? '생성 중...' : '초안 생성'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AiWikiDraftModal;