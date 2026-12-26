import React from 'react';
import {
  RotateCcw,
  Smartphone,
  Languages,
  Landmark,
  Monitor,
  Download,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface TopAppBarProps {
  onReset?: () => void;
  showReset?: boolean;
  onOpenDownload?: () => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({ onReset, showReset = true, onOpenDownload }) => {
  const { language, setLanguage, isPhoneFrame, setIsPhoneFrame, t } = useApp();

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="flex items-center justify-between px-4 h-14">
        {/* Brand / Logo with Nepal Flag Colors */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#DC143C] to-[#003893] flex items-center justify-center text-white shadow-sm shadow-red-900/10">
            <Landmark className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              {t('appName')}
            </h1>
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-none">
              {t('appSubtitle')}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          {/* Download / APK Button */}
          {onOpenDownload && (
            <button
              onClick={onOpenDownload}
              className="h-9 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
              title="Download App / APK"
            >
              <Download className="w-3.5 h-3.5" />
              <span>APK</span>
            </button>
          )}

          {/* Quick Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'ne' : 'en')}
            className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors active:scale-95"
            title="Toggle Language / भाषा परिवर्तन"
          >
            <Languages className="w-3.5 h-3.5 text-[#DC143C]" />
            <span>{language === 'en' ? 'नेपाली' : 'English'}</span>
          </button>

          {/* Desktop Frame Switcher Toggle */}
          <button
            onClick={() => setIsPhoneFrame(!isPhoneFrame)}
            className="w-9 h-9 hidden sm:flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-400 transition-colors active:scale-95"
            title={isPhoneFrame ? 'Expand to Full Width' : 'Simulate Android Mobile Frame'}
          >
            {isPhoneFrame ? (
              <Monitor className="w-4 h-4" />
            ) : (
              <Smartphone className="w-4 h-4 text-[#003893] dark:text-blue-400" />
            )}
          </button>

          {/* Reset Button */}
          {showReset && onReset && (
            <button
              onClick={onReset}
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-600 dark:text-slate-400 hover:text-[#DC143C] dark:hover:text-red-400 transition-colors active:scale-95"
              title={t('clearValues')}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
