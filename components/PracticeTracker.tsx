import React, { useState, useEffect, useCallback } from 'react';
import type { Library, PracticeBlock, PlanItem, PracticeType, PracticeLogItem } from '../types';
import AddPracticeBlockModal from './AddPracticeBlockModal';
import AiPlanModal from './AiPlanModal';

interface PracticeTrackerProps {
  library: Library;
  practiceBlocks: PracticeBlock[];
  setPracticeBlocks: React.Dispatch<React.SetStateAction<PracticeBlock[]>>;
  dailyPlan: PlanItem[];
  setDailyPlan: React.Dispatch<React.SetStateAction<PlanItem[]>>;
  apiKey: string;
  geminiModel: string;
  setPracticeLog: React.Dispatch<React.SetStateAction<PracticeLogItem[]>>;
}

const TYPE_COLORS: Record<PracticeType, string> = {
  '테크닉': 'border-sky-500',
  '리듬': 'border-violet-500',
  '청음 훈련': 'border-cyan-500',
  '음악 이론': 'border-amber-500',
  '즉흥 연주': 'border-rose-500',
};

// --- Sub-components ---

const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const SparklesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3L9.5 8.5L4 11L9.5 13.5L12 19L14.5 13.5L20 11L14.5 8.5L12 3z"/><path d="M5 3v4h4"/><path d="M15 17v4h4"/></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
const EditIcon = () => <svg width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
const TrashIcon = () => <svg width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>;
const PlayIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>;
const PauseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"></path></svg>;
const NextIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"></path></svg>;


const DraggableBlock: React.FC<{ block: PracticeBlock; onEdit: () => void; onDelete: () => void }> = ({ block, onEdit, onDelete }) => (
  <div
    draggable
    onDragStart={(e) => e.dataTransfer.setData('blockId', block.id)}
    className="bg-slate-800 p-3 rounded-lg border-l-4 cursor-grab active:cursor-grabbing flex justify-between items-center transition-shadow hover:shadow-lg"
    style={{ borderColor: TYPE_COLORS[block.type].split('-')[1] === 'sky' ? '#0ea5e9' : TYPE_COLORS[block.type].split('-')[1] === 'violet' ? '#8b5cf6' : TYPE_COLORS[block.type].split('-')[1] === 'cyan' ? '#06b6d4' : TYPE_COLORS[block.type].split('-')[1] === 'amber' ? '#f59e0b' : '#f43f5e' }}
  >
    <div>
      <p className="font-semibold text-white">{block.name}</p>
      <p className="text-sm text-slate-400">{block.type} - {block.duration} 분</p>
    </div>
    <div className="flex-shrink-0 flex gap-2 text-slate-500">
        <button onClick={onEdit} className="hover:text-cyan-400 transition-colors"><EditIcon /></button>
        <button onClick={onDelete} className="hover:text-rose-500 transition-colors"><TrashIcon /></button>
    </div>
  </div>
);

// --- Main Component ---

const PracticeTracker: React.FC<PracticeTrackerProps> = ({ library, practiceBlocks, setPracticeBlocks, dailyPlan, setDailyPlan, apiKey, geminiModel, setPracticeLog }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [blockToEdit, setBlockToEdit] = useState<PracticeBlock | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  
  // Timer State
  const [activePlanIndex, setActivePlanIndex] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const activePlanItem = activePlanIndex !== null ? dailyPlan[activePlanIndex] : null;

  const handleNextItem = useCallback(() => {
    // Log the completed item if there was an active one
    if (activePlanItem) {
        setPracticeLog(prevLog => [...prevLog, {
            date: new Date().toISOString(),
            block: activePlanItem,
        }]);
    }
    
    const nextIndex = (activePlanIndex ?? -1) + 1;
    if (nextIndex < dailyPlan.length) {
      setActivePlanIndex(nextIndex);
      setTimeLeft(dailyPlan[nextIndex].duration * 60);
      setIsTimerRunning(true);
    } else {
      // End of session
      setActivePlanIndex(null);
      setTimeLeft(0);
      setIsTimerRunning(false);
    }
  }, [activePlanIndex, dailyPlan, activePlanItem, setPracticeLog]);

  useEffect(() => {
    if (!isTimerRunning || activePlanIndex === null) return;
  
    if (timeLeft <= 0) {
      handleNextItem();
      return;
    }
  
    const timerId = setInterval(() => {
      setTimeLeft(t => t - 1);
    }, 1000);
  
    return () => clearInterval(timerId);
  }, [isTimerRunning, timeLeft, activePlanIndex, handleNextItem]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTotalDuration = (minutes: number) => {
    if (minutes === 0) return '0 분';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    const hStr = h > 0 ? `${h} 시간` : '';
    const mStr = m > 0 ? `${m} 분` : '';
    return `${hStr} ${mStr}`.trim();
  };

  const handleSaveBlock = (block: PracticeBlock) => {
    setPracticeBlocks(prevBlocks => {
      const isEditing = prevBlocks.some(b => b.id === block.id);
      if (isEditing) {
        // Also update any instance of this block in the daily plan
        setDailyPlan(prevPlan => prevPlan.map(item => item.id === block.id ? { ...item, ...block } : item));
        return prevBlocks.map(b => b.id === block.id ? block : b);
      } else {
        return [...prevBlocks, block];
      }
    });
    setBlockToEdit(null);
  };

  const handleAiGeneratePlan = (generatedItems: Omit<PracticeBlock, 'id'>[]) => {
    if (dailyPlan.length > 0) {
        if (!window.confirm('AI로 연습 계획을 생성하면 기존 일정이 모두 교체됩니다. 계속 진행할까요?')) {
            return;
        }
    }

    const newBlocks: PracticeBlock[] = [];
    const currentBlocks = [...practiceBlocks];

    const newPlan = generatedItems.map((item, index) => {
        let existingBlock = currentBlocks.find(b => b.name.toLowerCase() === item.name.toLowerCase() && b.type === item.type);
        
        if (!existingBlock) {
            const newBlock: PracticeBlock = {
                ...item,
                id: `${Date.now()}-ai-${index}`
            };
            newBlocks.push(newBlock);
            currentBlocks.push(newBlock); // Add to the temporary list to avoid duplicates in the same generation
            existingBlock = newBlock;
        }

        return {
            ...existingBlock,
            duration: item.duration, // Use duration from AI
            planItemId: `${Date.now()}-plan-${index}`
        };
    });

    if (newBlocks.length > 0) {
        setPracticeBlocks(prev => [...prev, ...newBlocks]);
    }
    
    setDailyPlan(newPlan);

    // Reset timer
    setIsTimerRunning(false);
    setActivePlanIndex(null);
    setTimeLeft(0);
  };
  
  const handleEdit = (block: PracticeBlock) => {
    setBlockToEdit(block);
    setIsModalOpen(true);
  };

  const handleDelete = useCallback((blockId: string) => {
    if (window.confirm('연습 블록을 삭제할까요? 라이브러리와 오늘 일정에서 모두 제거됩니다.')) {
      setPracticeBlocks(prev => prev.filter(block => block.id !== blockId));
      setDailyPlan(prev => prev.filter(planItem => planItem.id !== blockId));
    }
  }, [setPracticeBlocks, setDailyPlan]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const blockId = e.dataTransfer.getData('blockId');
    const block = practiceBlocks.find(b => b.id === blockId);
    if (block) {
      setDailyPlan(prev => [...prev, { ...block, planItemId: Date.now().toString() }]);
    }
    e.currentTarget.classList.remove('border-cyan-500', 'bg-slate-800/80');
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.add('border-cyan-500', 'bg-slate-800/80');
  };
    
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove('border-cyan-500', 'bg-slate-800/80');
  };

  const handleStartSession = () => {
    if (dailyPlan.length > 0) {
      setActivePlanIndex(0);
      setTimeLeft(dailyPlan[0].duration * 60);
      setIsTimerRunning(true);
    }
  };
  
  const handlePauseToggle = () => setIsTimerRunning(prev => !prev);
  
  const removePlanItem = (planItemId: string) => {
    setDailyPlan(prev => prev.filter(p => p.planItemId !== planItemId));
  };

  const handleClearPlan = () => {
    if (window.confirm('정말 오늘의 일정을 모두 초기화할까요?')) {
        setDailyPlan([]);
        setIsTimerRunning(false);
        setActivePlanIndex(null);
        setTimeLeft(0);
    }
  };

  const totalPlanDuration = dailyPlan.reduce((total, item) => total + item.duration, 0);
  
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
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Block Library */}
        <div className="lg:col-span-1 bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white">연습 블록</h2>
            <div className="flex items-center gap-2">
                <button 
                    onClick={() => setIsAiModalOpen(true)} 
                    className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-3 rounded-lg transition-colors text-sm"
                    title="AI로 연습 계획 자동 생성"
                >
                    <SparklesIcon />AI 계획
                </button>
                <button 
                    onClick={() => { setBlockToEdit(null); setIsModalOpen(true); }} 
                    className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm"
                >
                    <PlusIcon />새 블록
                </button>
            </div>
          </div>
          <div className="space-y-3 overflow-y-auto max-h-[60vh] pr-2">
            {practiceBlocks.length > 0 ? practiceBlocks.map(block => (
              <DraggableBlock key={block.id} block={block} onEdit={() => handleEdit(block)} onDelete={() => handleDelete(block.id)} />
            )) : <p className="text-slate-400 text-center py-8">새 연습 블록을 만들어 왼쪽 목록에 추가해 보세요.</p>}
          </div>
        </div>

        {/* Daily Plan & Timer */}
        <div className="lg:col-span-2 space-y-6">
          <div 
            onDrop={handleDrop} 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className="bg-slate-900/50 backdrop-blur-xl border-2 border-dashed border-slate-700 rounded-xl p-6 min-h-[300px] transition-colors"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">오늘의 연습 계획</h2>
              {dailyPlan.length > 0 && (
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                        <ClockIcon />
                        <span>총 연습 시간: {formatTotalDuration(totalPlanDuration)}</span>
                    </div>
                    <button 
                        onClick={handleClearPlan} 
                        className="text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-900/50 px-2 py-1 rounded transition-colors"
                    >
                        계획 초기화
                    </button>
                </div>
              )}
            </div>
            <div className="space-y-3">
              {dailyPlan.length > 0 ? dailyPlan.map((item, index) => (
                <div key={item.planItemId} className={`p-3 rounded-lg flex justify-between items-center ${activePlanIndex === index ? 'bg-cyan-900/50 ring-2 ring-cyan-500' : 'bg-slate-800'}`}>
                  <div>
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="text-sm text-slate-400">{item.type} - {item.duration} 분</p>
                  </div>
                  <button onClick={() => removePlanItem(item.planItemId)} className="text-slate-500 hover:text-rose-500 transition-colors"><TrashIcon/></button>
                </div>
              )) : <p className="text-slate-500 text-center pt-10">왼쪽에서 블록을 드래그해 오늘 일정을 구성해 보세요.</p>}
            </div>
          </div>
          
          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-xl p-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">{activePlanItem ? `현재 연습: ${activePlanItem.name}` : "준비가 되시면 일정을 채워 보세요!"}</h3>
              <p className="text-slate-300">{activePlanItem ? `${activePlanItem.type} - ${activePlanItem.duration}분` : `계획 ${dailyPlan.length}개 등록`}</p>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-5xl font-mono font-bold text-cyan-300">{formatTime(timeLeft)}</p>
              {activePlanIndex === null ? (
                <button onClick={handleStartSession} disabled={dailyPlan.length === 0} className="bg-green-600 hover:bg-green-500 text-white p-4 rounded-full disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"><PlayIcon /></button>
              ) : (
                <>
                  <button onClick={handlePauseToggle} className="bg-amber-500 hover:bg-amber-400 text-white p-4 rounded-full transition-colors">
                    {isTimerRunning ? <PauseIcon /> : <PlayIcon />}
                  </button>
                  <button onClick={handleNextItem} className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-full transition-colors"><NextIcon /></button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <AddPracticeBlockModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveBlock}
        blockToEdit={blockToEdit}
      />
      <AiPlanModal 
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onGenerate={handleAiGeneratePlan}
        apiKey={apiKey}
        geminiModel={geminiModel}
      />
    </>
  );
};

export default PracticeTracker;
