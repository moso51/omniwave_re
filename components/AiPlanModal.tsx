import React, { useState } from 'react';
import type { PracticeBlock } from '../types';

// Define the type for the generated plan items
type GeneratedPlanItem = Omit<PracticeBlock, 'id'>;

interface AiPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (plan: GeneratedPlanItem[]) => void;
  apiKey: string;
  geminiModel: string;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);

const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3L9.5 8.5L4 11L9.5 13.5L12 19L14.5 13.5L20 11L14.5 8.5L12 3z"/><path d="M5 3v4h4"/><path d="M15 17v4h4"/>
  </svg>
);

const SpinnerIcon = () => (
    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const AiPlanModal: React.FC<AiPlanModalProps> = ({ isOpen, onClose, onGenerate, apiKey, geminiModel }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  if (!isOpen) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError('연습 목표를 입력해 주세요.');
      return;
    }
    if (!apiKey) {
      setError('AI 기능을 사용하려면 설정에서 Gemini API 키를 입력해 주세요.');
      return;
    }
    setIsLoading(true);
    setError(null);
    
    try {
      const { GoogleGenAI, Type } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: apiKey });
      
      const response = await ai.models.generateContent({
        model: geminiModel,
        contents: `Create a music practice plan based on this goal: "${prompt}". The plan should be a series of specific practice blocks.`,
        config: {
            systemInstruction: "You are a helpful music practice planner. Respond in Korean. Each plan item must be a JSON object with 'name' (string), 'type' (string, one of '테크닉', '리듬', '청음 훈련', '음악 이론', '즉흥 연주'), and 'duration' (number, minutes).",
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: {
                      type: Type.STRING,
                      description: '연습 블록의 이름'
                    },
                    type: {
                      type: Type.STRING,
                      description: "연습 종류",
                      enum: ['테크닉', '리듬', '청음 훈련', '음악 이론', '즉흥 연주']
                    },
                    duration: {
                      type: Type.NUMBER,
                      description: '연습 시간(분)'
                    }
                  },
                  required: ["name", "type", "duration"]
                }
            }
        }
      });

      const resultText = response.text.trim();
      const plan = JSON.parse(resultText);

      if (Array.isArray(plan)) {
        const isValidPlan = plan.every(item => 
            typeof item.name === 'string' &&
            ['테크닉', '리듬', '청음 훈련', '음악 이론', '즉흥 연주'].includes(item.type) &&
            typeof item.duration === 'number'
        );
        if (isValidPlan) {
          onGenerate(plan);
          onClose();
        } else {
            throw new Error("AI로 받은 작성 결과의 형식이 올바르지 않습니다.");
        }
      } else {
          throw new Error("AI 응답이 배열 형식이 아닙니다.");
      }

    } catch (err) {
      console.error("AI 계획 생성 실패:", err);
      setError('AI 계획 생성에 실패했습니다. API 키와 모델 이름을 확인한 뒤 다시 시도해 주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in-fast" onClick={onClose}>
      <div className="bg-slate-900/80 border border-slate-700 rounded-xl w-full max-w-lg m-4 text-white shadow-2xl shadow-cyan-500/10" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold">AI 연습 계획 생성</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"><CloseIcon /></button>
        </div>
        <form onSubmit={handleGenerate}>
          <div className="p-6 space-y-4">
            <div>
              <label htmlFor="ai-prompt" className="block text-sm font-medium text-slate-300 mb-2">연습 목표를 알려주세요</label>
              <textarea 
                id="ai-prompt"
                value={prompt} 
                onChange={(e) => setPrompt(e.target.value)} 
                rows={4}
                className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" 
                placeholder="예: 30분 동안 블루스 기타 솔로 감을 키우고 싶어요" 
              />
            </div>
            {error && <p className="text-sm text-rose-400">{error}</p>}
          </div>
          <div className="flex justify-end gap-4 p-6 border-t border-slate-700 bg-slate-900/50">
            <button type="button" onClick={onClose} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors">취소</button>
            <button 
              type="submit" 
              disabled={isLoading}
              className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-wait"
            >
              {isLoading ? <SpinnerIcon/> : <SparklesIcon/>}
              {isLoading ? '생성 중...' : '계획 생성'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AiPlanModal;
