import React, { useEffect, useState } from 'react';
import { Wifi, BatteryMedium, Signal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toDevanagariDigits } from '../utils/formatters';

interface AndroidFrameProps {
  children: React.ReactNode;
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({ children }) => {
  const { isPhoneFrame, language } = useApp();
  const [currentTime, setCurrentTime] = useState<string>('09:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${hours}:${minutes}`;
      setCurrentTime(language === 'ne' ? toDevanagariDigits(timeStr) : timeStr);
    };

    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, [language]);

  if (!isPhoneFrame) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col items-center">
        <div className="w-full max-w-2xl min-h-screen flex flex-col bg-white dark:bg-slate-900 shadow-xl border-x border-slate-200/80 dark:border-slate-800 relative">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-200 dark:bg-slate-950 flex flex-col items-center justify-center p-0 sm:py-8 sm:px-4 transition-colors">
      {/* Smartphone Chassis */}
      <div className="w-full sm:max-w-[430px] h-screen sm:h-[915px] sm:max-h-[95vh] bg-white dark:bg-slate-900 sm:rounded-[44px] shadow-2xl sm:ring-12 sm:ring-slate-800 dark:sm:ring-slate-800/80 flex flex-col overflow-hidden relative border border-slate-300 dark:border-slate-800">
        {/* Android Status Bar */}
        <div className="w-full h-8 px-6 pt-1.5 flex items-center justify-between bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold select-none z-50 shrink-0 border-b border-transparent">
          {/* Clock */}
          <span className="font-mono text-[11px] tracking-tight">{currentTime}</span>

          {/* Front Camera Notch (Punch hole) */}
          <div className="w-4 h-4 rounded-full bg-slate-950 dark:bg-black ring-2 ring-slate-800/20 dark:ring-slate-700/50 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-950/60 dark:bg-blue-900/60" />
          </div>

          {/* System Icons: 5G, Wi-Fi, Battery */}
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <Signal className="w-3.5 h-3.5 text-[#003893] dark:text-blue-400 stroke-[2.2]" />
            <Wifi className="w-3.5 h-3.5 stroke-[2.2]" />
            <div className="flex items-center gap-0.5">
              <span className="text-[10px] font-mono">98%</span>
              <BatteryMedium className="w-4 h-4 text-[#DC143C] stroke-[2.2]" />
            </div>
          </div>
        </div>

        {/* App Scrollable Content */}
        <div className="flex-1 flex flex-col overflow-y-auto relative bg-slate-50/50 dark:bg-slate-900/50">
          {children}
        </div>

        {/* Android Bottom Gesture Pill Bar */}
        <div className="w-full h-4 bg-white dark:bg-slate-900 flex items-center justify-center shrink-0 z-50">
          <div className="w-32 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
        </div>
      </div>
    </div>
  );
};
