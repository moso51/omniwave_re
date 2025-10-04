import React, { useMemo } from 'react';
import type { Library, PracticeLogItem, EarTrainingSession, PracticeType } from '../types';

interface PracticeDashboardProps {
  library: Library;
  practiceLog: PracticeLogItem[];
  earTrainingHistory: EarTrainingSession[];
}

const TYPE_STYLES: Record<PracticeType, { colorClass: string; hexColor: string; label: string }> = {
  '테크닉': { colorClass: 'bg-sky-500', hexColor: '#0ea5e9', label: '테크닉' },
  '리듬': { colorClass: 'bg-violet-500', hexColor: '#8b5cf6', label: '리듬' },
  '청음 훈련': { colorClass: 'bg-cyan-500', hexColor: '#06b6d4', label: '청음 훈련' },
  '음악 이론': { colorClass: 'bg-amber-500', hexColor: '#f59e0b', label: '음악 이론' },
  '즉흥 연주': { colorClass: 'bg-rose-500', hexColor: '#f43f5e', label: '즉흥 연주' },
};

const FireIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M17.66 11.23c-.22-.32-.4-.68-.51-1.08-.11-.39-.15-.8-.15-1.22 0-1.23.36-2.28 1.08-3.15.72-.87 1.08-1.92 1.08-3.15C19.16 1.2 18 .84 16.5.84c-1.03 0-1.93.3-2.7.9-.77.6-1.25 1.42-1.42 2.45-.11.71-.11 1.48.01 2.31.12.82.36 1.57.72 2.24.35.67.63 1.3.84 1.87.21.57.31 1.08.31 1.53 0 .58-.15 1.12-.44 1.63-.3.51-.71.93-1.23 1.27-.52.34-1.12.51-1.8.51-.68 0-1.28-.17-1.8-.51-.52-.34-.93-.76-1.23-1.27-.3-.51-.44-1.05-.44-1.63 0-.45.1-.96.31-1.53.21-.57.49-1.2.84-1.87.36-.67.6-1.42.72-2.24.12-.83.12-1.6.01-2.31-.17-1.03-.64-1.85-1.42-2.45-.77-.6-1.67-.9-2.7-.9-1.5 0-2.66.36-3.48 1.08-.82.72-1.23 1.77-1.23 3.15 0 1.23.36 2.28 1.08 3.15.72.87 1.08 1.92 1.08 3.15 0 .42-.04.83-.15 1.22-.11.4-.29.76-.51 1.08-.22.32-.49.56-.81.72-.32.16-.7.24-1.14.24.83 2.15 2.53 3.22 5.1 3.22 2.57 0 4.27-1.07 5.1-3.22-.44 0-.82-.08-1.14-.24-.32-.16-.59-.4-.81-.72zM12 22.16c-1.13 0-2.1-.21-2.9-.63.93.94 2.14 1.41 3.63 1.41 1.5 0 2.7-.47 3.63-1.41-.8.42-1.77.63-2.9.63h-1.46z"/>
    </svg>
);

const DataCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`bg-slate-900/50 border border-slate-700 rounded-xl p-6 flex flex-col ${className}`}>
    <h3 className="text-xl font-bold text-white mb-4">{title}</h3>
    <div className="flex-1 flex flex-col justify-center">
        {children}
    </div>
  </div>
);

const PracticeDashboard: React.FC<PracticeDashboardProps> = ({ library, practiceLog, earTrainingHistory }) => {
  const weeklyPracticeData = useMemo(() => {
    const days = Array(7).fill(0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    practiceLog.forEach(log => {
      const logDate = new Date(log.date);
      logDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays < 7) {
        days[6 - diffDays] += log.block.duration;
      }
    });
    return days;
  }, [practiceLog]);

  const totalPracticeTime = useMemo(() => practiceLog.reduce((sum, log) => sum + log.block.duration, 0), [practiceLog]);

  const practiceFocusData = useMemo(() => {
    const focus: Record<PracticeType, number> = { '테크닉': 0, '리듬': 0, '청음 훈련': 0, '음악 이론': 0, '즉흥 연주': 0 };
    practiceLog.forEach(log => {
      focus[log.block.type] += log.block.duration;
    });
    if (totalPracticeTime === 0) return [];
    return (Object.entries(focus) as [PracticeType, number][])
      .filter(([, duration]) => duration > 0)
      .map(([type, duration]) => ({ type, duration, percentage: (duration / totalPracticeTime) * 100 }))
      .sort((a, b) => b.duration - a.duration);
  }, [practiceLog, totalPracticeTime]);

  const earTrainingStats = useMemo(() => {
    const stats: Record<string, { score: number, attempts: number, moduleName: string }> = {};
    earTrainingHistory.forEach(session => {
      if (!stats[session.moduleId]) {
        stats[session.moduleId] = { score: 0, attempts: 0, moduleName: session.moduleName };
      }
      stats[session.moduleId].score += session.score;
      stats[session.moduleId].attempts += session.attempts;
    });
    return Object.values(stats)
        .map(s => ({ ...s, accuracy: s.attempts > 0 ? (s.score / s.attempts) * 100 : 0 }))
        .sort((a,b) => b.attempts - a.attempts);
  }, [earTrainingHistory]);

  const recentActivity = useMemo(() => {
    const practiceActivities = practiceLog.map(log => ({
      date: new Date(log.date),
      type: 'practice' as const,
      text: `${log.block.name} (${log.block.duration}분)`,
      practiceType: log.block.type,
    }));
    const earActivities = earTrainingHistory.map(session => ({
      date: new Date(session.date),
      type: 'ear-training' as const,
      text: `${session.moduleName}: ${session.score}/${session.attempts}점`,
    }));
    return [...practiceActivities, ...earActivities].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5);
  }, [practiceLog, earTrainingHistory]);
  
  const practiceStreak = useMemo(() => {
    if (practiceLog.length === 0) return 0;
    const formatDate = (date: Date) => date.toISOString().split('T')[0];
    const practiceDates = new Set(practiceLog.map(log => formatDate(new Date(log.date))));
    
    let streak = 0;
    const today = new Date();
    const todayStr = formatDate(today);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = formatDate(yesterday);
    
    if (!practiceDates.has(todayStr) && !practiceDates.has(yesterdayStr)) {
        return 0; // Streak is broken
    }
    
    let currentDate = new Date();
    if (!practiceDates.has(todayStr)) {
        currentDate.setDate(currentDate.getDate() - 1);
    }
    
    while(practiceDates.has(formatDate(currentDate))) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
    }
    return streak;
  }, [practiceLog]);

  const conicGradient = useMemo(() => {
    if (practiceFocusData.length === 0) return 'none';
    let gradientParts: string[] = [];
    let currentPercentage = 0;
    practiceFocusData.forEach(({ type, percentage }) => {
        const hexColor = TYPE_STYLES[type].hexColor;
        gradientParts.push(`${hexColor} ${currentPercentage}% ${currentPercentage + percentage}%`);
        currentPercentage += percentage;
    });
    if (currentPercentage < 100) {
      gradientParts.push(`#334155 ${currentPercentage}% 100%`);
    }
    return `conic-gradient(${gradientParts.join(', ')})`;
  }, [practiceFocusData]);
  
  const maxWeeklyMinutes = Math.max(...weeklyPracticeData, 30);
  const dayLabels = ['6일 전', '5일 전', '4일 전', '3일 전', '그제', '어제', '오늘'];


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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DataCard title="주간 연습 시간" className="lg:col-span-2">
          {practiceLog.length > 0 ? (
            <div className="flex justify-between items-end h-48 space-x-2">
              {weeklyPracticeData.map((minutes, i) => (
                <div key={i} className="flex-1 h-full flex flex-col items-center justify-end group">
                  <div className="relative w-full h-full flex items-end justify-center">
                    <div className="absolute -top-5 text-sm font-bold text-white mb-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">{minutes > 0 ? `${minutes}m` : ''}</div>
                    <div
                      className="w-3/4 bg-gradient-to-t from-cyan-600 to-blue-600 rounded-t-md transition-all duration-300 ease-out group-hover:from-yellow-400 group-hover:to-orange-400 group-hover:shadow-lg group-hover:shadow-yellow-500/20 transform group-hover:scale-y-105 origin-bottom"
                      style={{ height: `${(minutes / maxWeeklyMinutes) * 100}%` }}
                      title={`${minutes} 분`}
                    ></div>
                  </div>
                  <div className="text-xs text-slate-400 mt-2">{dayLabels[i]}</div>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-400 text-center">연습 기록 데이터가 없습니다.</p>}
        </DataCard>

        <DataCard title="연속 연습일">
            <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="relative">
                    <FireIcon className={`w-24 h-24 transition-colors ${practiceStreak > 0 ? 'text-amber-400' : 'text-slate-600'}`} />
                    {practiceStreak > 0 && <div className="absolute inset-0 bg-amber-400 rounded-full blur-2xl opacity-30 -z-10"></div>}
                </div>
                <p className="text-7xl font-bold text-white mt-2">{practiceStreak}</p>
                <p className="text-slate-300 font-semibold mt-1">{practiceStreak > 0 ? '일 연속 연습 중!' : '오늘부터 시작해보세요!'}</p>
            </div>
        </DataCard>

        <DataCard title="연습 비중">
           {practiceFocusData.length > 0 ? (
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 h-full">
               <div className="relative w-40 h-40 flex-shrink-0">
                 <div 
                    className="w-full h-full rounded-full"
                    style={{ background: conicGradient }}
                    role="img"
                    aria-label="연습 비중 파이 차트"
                 ></div>
                 <div className="absolute inset-4 bg-slate-900 rounded-full flex flex-col items-center justify-center text-center">
                     <span className="text-xs text-slate-400">총 시간</span>
                     <span className="text-2xl font-bold text-white leading-none">{Math.floor(totalPracticeTime / 60)}<span className="text-lg font-medium">h</span> {totalPracticeTime % 60}<span className="text-lg font-medium">m</span></span>
                 </div>
               </div>
               <div className="flex-1 space-y-2 w-full">
                  {practiceFocusData.map(({ type, percentage }) => (
                    <div key={type} className="flex items-center gap-2 text-sm">
                        <span className={`w-3 h-3 rounded-sm ${TYPE_STYLES[type].colorClass}`}></span>
                        <span className="text-slate-300">{TYPE_STYLES[type].label}</span>
                        <span className="ml-auto font-mono text-slate-400">{percentage.toFixed(0)}%</span>
                    </div>
                  ))}
               </div>
            </div>
          ) : <p className="text-slate-400 text-center">연습 기록 데이터가 없습니다.</p>}
        </DataCard>

        <DataCard title="청음 훈련 Accuracy">
          {earTrainingHistory.length > 0 ? (
            <div className="space-y-4">
              {earTrainingStats.map(stat => (
                <div key={stat.moduleName}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-slate-300">{stat.moduleName}</span>
                    <span className="font-mono text-cyan-300">{stat.accuracy.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-3">
                    <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-3 rounded-full transition-all duration-500" style={{ width: `${stat.accuracy}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-400 text-center">청음 훈련 기록이 없습니다.</p>}
        </DataCard>
        
        <DataCard title="최근 활동">
           {recentActivity.length > 0 ? (
            <div className="relative pl-5">
                <div className="absolute left-2.5 top-1 bottom-1 w-0.5 bg-slate-700 rounded"></div>
                <ul className="space-y-4">
                  {recentActivity.map((activity, i) => (
                    <li key={i} className="flex items-start gap-4 relative">
                        <div className={`absolute -left-5 top-0.5 w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs ring-4 ring-slate-900/80 ${activity.type === 'practice' ? TYPE_STYLES[activity.practiceType!].colorClass : 'bg-green-500'}`}>
                            {activity.type === 'practice' ? '💪' : '👂'}
                        </div>
                      <div className="flex-1 truncate">
                        <p className="text-slate-200 truncate">{activity.text}</p>
                        <p className="text-xs text-slate-500">{activity.date.toLocaleDateString()} {activity.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      </div>
                    </li>
                  ))}
                </ul>
            </div>
          ) : <p className="text-slate-400 text-center">최근 활동이 없습니다.</p>}
        </DataCard>
      </div>
    </>
  );
};

export default PracticeDashboard;