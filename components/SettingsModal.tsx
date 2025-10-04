import React, { useState, useEffect, ChangeEvent } from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  geminiModel: string;
  setGeminiModel: (model: string) => void;
  theme: string;
  setTheme: (theme: string) => void;
}

type ModelOption = 'gemini-2.5-flash' | 'gemini-2.5-pro' | 'custom';
type ThemeOption = 'wave' | 'simple' | 'dark';

const DATA_KEYS = [
  'omniwave-artists',
  'omniwave-practice-blocks',
  'omniwave-daily-plan',
  'omniwave-song-analyses',
  'omniwave-managed-songs',
  'omniwave-memos',
  'omniwave-wiki-pages',
  'omniwave-practice-log',
  'omniwave-ear-training-history',
];

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, apiKey, setApiKey, geminiModel, setGeminiModel, theme, setTheme }) => {
  const [keyInput, setKeyInput] = useState(apiKey);
  const [saveMessage, setSaveMessage] = useState('');
  
  const [selectedModel, setSelectedModel] = useState<ModelOption>('gemini-2.5-flash');
  const [customModelInput, setCustomModelInput] = useState('');
  const [selectedTheme, setSelectedTheme] = useState<ThemeOption>('wave');


  useEffect(() => {
      setKeyInput(apiKey);
      
      if (geminiModel === 'gemini-2.5-flash') {
        setSelectedModel('gemini-2.5-flash');
        setCustomModelInput('');
      } else if (geminiModel === 'gemini-2.5-pro') {
        setSelectedModel('gemini-2.5-pro');
        setCustomModelInput('');
      } else {
        setSelectedModel('custom');
        setCustomModelInput(geminiModel);
      }
      
      setSelectedTheme(theme as ThemeOption);

  }, [apiKey, geminiModel, theme, isOpen]);

  if (!isOpen) return null;

  const handleSaveSettings = () => {
    setApiKey(keyInput);
    
    if (selectedModel === 'custom') {
      if(customModelInput.trim()) {
        setGeminiModel(customModelInput.trim());
      } else {
        // If custom is selected but input is empty, default to flash
        setGeminiModel('gemini-2.5-flash');
      }
    } else {
      setGeminiModel(selectedModel);
    }

    setTheme(selectedTheme);

    setSaveMessage('설정이 저장되었습니다!');
    setTimeout(() => setSaveMessage(''), 2000);
  };

  const handleExportData = () => {
    try {
      const backupData: Record<string, any> = {};
      DATA_KEYS.forEach(key => {
        const data = localStorage.getItem(key);
        if (data) {
          backupData[key] = JSON.parse(data);
        }
      });

      const jsonString = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const date = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `omniwave_backup_${date}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      alert('데이터가 성공적으로 내보내졌습니다.');
    } catch (error) {
      console.error("Failed to export data", error);
      alert('데이터 내보내기에 실패했습니다.');
    }
  };

  const handleImportData = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!window.confirm('데이터를 가져오면 현재 앱의 모든 데이터가 덮어쓰여집니다. 계속하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
        event.target.value = ''; // Reset file input
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') throw new Error("File could not be read");
            
            const importedData = JSON.parse(text);
            
            // Basic validation
            const importedKeys = Object.keys(importedData);
            const hasValidKeys = importedKeys.some(key => DATA_KEYS.includes(key));
            if (!hasValidKeys) {
                throw new Error("유효한 OmniWave 백업 파일이 아닙니다.");
            }

            // Clear existing data and import new data
            DATA_KEYS.forEach(key => localStorage.removeItem(key));
            
            for (const key in importedData) {
                if (Object.prototype.hasOwnProperty.call(importedData, key) && DATA_KEYS.includes(key)) {
                    localStorage.setItem(key, JSON.stringify(importedData[key]));
                }
            }
            alert('데이터를 성공적으로 가져왔습니다. 앱을 새로고침합니다.');
            window.location.reload();

        } catch (error) {
            console.error("Failed to import data", error);
            alert(`데이터 가져오기에 실패했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
        } finally {
             event.target.value = ''; // Reset file input
        }
    };
    reader.readAsText(file);
  };


  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in-fast"
      onClick={onClose}
    >
      <div 
        className="bg-slate-900/80 border border-slate-700 rounded-xl p-8 w-full max-w-lg m-4 text-white shadow-2xl shadow-cyan-500/10 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">설정</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        
        <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-3 text-cyan-300">AI 설정</h3>
              <div className="space-y-4">
                <div>
                    <label htmlFor="api-key-input" className="block text-sm font-medium text-slate-400 mb-2">
                        Gemini API 키
                    </label>
                    <input
                        id="api-key-input"
                        type="password"
                        value={keyInput}
                        onChange={(e) => setKeyInput(e.target.value)}
                        placeholder="API 키를 여기에 붙여넣으세요"
                        className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Gemini 모델</label>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-md">
                      <input type="radio" id="model-flash" name="gemini-model" value="gemini-2.5-flash" checked={selectedModel === 'gemini-2.5-flash'} onChange={() => setSelectedModel('gemini-2.5-flash')} className="h-4 w-4 bg-slate-700 border-slate-500 text-cyan-500 focus:ring-cyan-500"/>
                      <label htmlFor="model-flash" className="flex-grow">Gemini 2.5 Flash <span className="text-xs text-slate-500">- 빠르고 효율적</span></label>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-md">
                      <input type="radio" id="model-pro" name="gemini-model" value="gemini-2.5-pro" checked={selectedModel === 'gemini-2.5-pro'} onChange={() => setSelectedModel('gemini-2.5-pro')} className="h-4 w-4 bg-slate-700 border-slate-500 text-cyan-500 focus:ring-cyan-500"/>
                      <label htmlFor="model-pro" className="flex-grow">Gemini 2.5 Pro <span className="text-xs text-slate-500">- 고성능</span></label>
                    </div>
                     <div className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-md">
                      <input type="radio" id="model-custom" name="gemini-model" value="custom" checked={selectedModel === 'custom'} onChange={() => setSelectedModel('custom')} className="h-4 w-4 bg-slate-700 border-slate-500 text-cyan-500 focus:ring-cyan-500"/>
                      <label htmlFor="model-custom" className="flex-grow">Custom</label>
                    </div>
                     {selectedModel === 'custom' && (
                        <div className="pl-6 animate-fade-in-fast">
                            <input
                                type="text"
                                value={customModelInput}
                                onChange={(e) => setCustomModelInput(e.target.value)}
                                placeholder="모델 호출명을 입력하세요"
                                className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            />
                        </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3 text-cyan-300">테마 설정</h3>
              <div className="space-y-2">
                  <div className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-md">
                    <input type="radio" id="theme-wave" name="theme-select" value="wave" checked={selectedTheme === 'wave'} onChange={() => setSelectedTheme('wave')} className="h-4 w-4 bg-slate-700 border-slate-500 text-cyan-500 focus:ring-cyan-500"/>
                    <label htmlFor="theme-wave" className="flex-grow">Wave <span className="text-xs text-slate-500">- 움직이는 배경</span></label>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-md">
                    <input type="radio" id="theme-simple" name="theme-select" value="simple" checked={selectedTheme === 'simple'} onChange={() => setSelectedTheme('simple')} className="h-4 w-4 bg-slate-700 border-slate-500 text-cyan-500 focus:ring-cyan-500"/>
                    <label htmlFor="theme-simple" className="flex-grow">심플 블랙 <span className="text-xs text-slate-500">- 단색 배경</span></label>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-md">
                    <input type="radio" id="theme-dark" name="theme-select" value="dark" checked={selectedTheme === 'dark'} onChange={() => setSelectedTheme('dark')} className="h-4 w-4 bg-slate-700 border-slate-500 text-cyan-500 focus:ring-cyan-500"/>
                    <label htmlFor="theme-dark" className="flex-grow">모던 다크 <span className="text-xs text-slate-500">- 전문적인 느낌의 UI</span></label>
                  </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3 text-cyan-300">데이터 관리</h3>
              <div className="bg-slate-800/50 p-4 rounded-lg space-y-4">
                  <div>
                    <button
                      onClick={handleExportData}
                      className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                      데이터 내보내기
                    </button>
                    <p className="text-xs text-slate-400 mt-2 text-center">
                      현재 모든 앱 데이터를 JSON 파일로 백업합니다.
                    </p>
                  </div>
                  <div>
                    <label
                      htmlFor="import-file-input"
                      className="w-full block text-center bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors cursor-pointer"
                    >
                      데이터 가져오기
                    </label>
                    <input
                      id="import-file-input"
                      type="file"
                      accept=".json"
                      onChange={handleImportData}
                      className="hidden"
                    />
                    <p className="text-xs text-slate-400 mt-2 text-center">
                      백업 파일에서 데이터를 복원합니다. <span className="font-semibold text-rose-400">(현재 데이터는 덮어쓰여집니다)</span>
                    </p>
                  </div>
              </div>
            </div>
        </div>

         <div className="flex justify-end items-center gap-4 mt-8 pt-6 border-t border-slate-700">
            {saveMessage && <p className="text-sm text-green-400 animate-fade-in-fast">{saveMessage}</p>}
            <button
                onClick={handleSaveSettings}
                className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
                설정 저장
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;