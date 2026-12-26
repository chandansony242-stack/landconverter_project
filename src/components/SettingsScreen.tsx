import React from 'react';
import {
  Moon,
  Sun,
  Laptop,
  Languages,
  Hash,
  Vibrate,
  BookOpen,
  Smartphone,
  ShieldCheck,
  Award,
  Layers,
  ChevronRight,
  Download,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toDevanagariDigits } from '../utils/formatters';

interface SettingsScreenProps {
  onOpenDownload?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onOpenDownload }) => {
  const {
    language,
    setLanguage,
    precision,
    setPrecision,
    theme,
    setTheme,
    isPhoneFrame,
    setIsPhoneFrame,
    hapticsEnabled,
    setHapticsEnabled,
    t,
  } = useApp();

  return (
    <div className="pb-24 pt-3 px-4 max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
          {t('settingsTitle')}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t('settingsSubtitle')}
        </p>
      </div>

      {/* 🚀 DOWNLOAD APP & APK CARD */}
      {onOpenDownload && (
        <div className="p-4 rounded-3xl bg-gradient-to-r from-[#DC143C] via-[#b91032] to-[#003893] text-white shadow-md flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Download className="w-4 h-4" />
              <span>{language === 'ne' ? 'एप तथा APK डाउनलोड गर्नुहोस्' : 'Download App & APK'}</span>
            </h3>
            <p className="text-[11px] text-white/85">
              {language === 'ne' ? 'सिधै फोनमा इन्स्टल वा GitHub Actions मार्फत APK बनाउनुहोस्' : 'Install on Android or build APK via GitHub Actions'}
            </p>
          </div>
          <button
            onClick={onOpenDownload}
            className="px-3.5 py-2 rounded-xl bg-white text-[#DC143C] hover:bg-slate-100 font-bold text-xs shadow-xs active:scale-95 transition-all shrink-0"
          >
            {language === 'ne' ? 'डाउनलोड' : 'Get APK'}
          </button>
        </div>
      )}

      {/* 1. Language Setting */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-red-500/10 text-[#DC143C] flex items-center justify-center">
            <Languages className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              {t('language')} / Language
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Select primary interface language
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => setLanguage('en')}
            className={`h-11 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              language === 'en'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-xs'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <span>English (EN)</span>
          </button>
          <button
            onClick={() => setLanguage('ne')}
            className={`h-11 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              language === 'ne'
                ? 'bg-[#DC143C] text-white border-transparent shadow-xs'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <span>नेपाली (NP)</span>
          </button>
        </div>
      </div>

      {/* 2. Theme Setting (Dark / Light / System) */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-[#003893] dark:text-blue-400 flex items-center justify-center">
            <Sun className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              {t('appearance')}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t('themeMode')} selection
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            onClick={() => setTheme('light')}
            className={`h-11 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              theme === 'light'
                ? 'bg-[#DC143C] text-white border-transparent shadow-xs'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>{t('lightMode')}</span>
          </button>

          <button
            onClick={() => setTheme('dark')}
            className={`h-11 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              theme === 'dark'
                ? 'bg-[#DC143C] text-white border-transparent shadow-xs'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{t('darkMode')}</span>
          </button>

          <button
            onClick={() => setTheme('system')}
            className={`h-11 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              theme === 'system'
                ? 'bg-[#DC143C] text-white border-transparent shadow-xs'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>Auto</span>
          </button>
        </div>
      </div>

      {/* 3. Decimal Precision (2 to 8 decimals) */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Hash className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {t('precision')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('precisionDesc')}
              </p>
            </div>
          </div>
          <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
            {language === 'ne' ? toDevanagariDigits(precision) : precision} Decimals
          </span>
        </div>

        <div className="flex items-center gap-2 pt-1">
          {[2, 3, 4, 6, 8].map((val) => (
            <button
              key={val}
              onClick={() => setPrecision(val)}
              className={`flex-1 h-10 rounded-xl font-mono text-xs font-bold transition-all ${
                precision === val
                  ? 'bg-[#003893] text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {language === 'ne' ? toDevanagariDigits(val) : val}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Controls: Mobile Frame Preview & Haptics */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-xs divide-y divide-slate-100 dark:divide-slate-700/60">
        {/* Mobile Chassis Preview Toggle */}
        <div className="pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                {t('frameMode')}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('frameModeDesc')}
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={isPhoneFrame}
            onChange={(e) => setIsPhoneFrame(e.target.checked)}
            className="w-5 h-5 accent-[#DC143C] cursor-pointer rounded"
          />
        </div>

        {/* Haptics */}
        <div className="pt-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Vibrate className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                {t('haptics')}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('hapticsDesc')}
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={hapticsEnabled}
            onChange={(e) => setHapticsEnabled(e.target.checked)}
            className="w-5 h-5 accent-[#DC143C] cursor-pointer rounded"
          />
        </div>
      </div>

      {/* 5. OFFICIAL NEPAL GOVERNMENT LAND MEASUREMENT STANDARDS */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#DC143C]/10 text-[#DC143C] flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              {t('referenceSection')}
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {t('officialDisclaimer')}
            </p>
          </div>
        </div>

        {/* Hill System Table */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-[#003893] dark:text-blue-400 uppercase tracking-wider flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Hill Nepal Standards (पहाडी भेग)</span>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden text-xs divide-y divide-slate-100 dark:divide-slate-700/60">
            <div className="px-3 py-2 flex justify-between bg-slate-50 dark:bg-slate-800/80">
              <span className="font-semibold">१ रोपनी (1 Ropani)</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">१६ आना = ५,४७६ sq ft</span>
            </div>
            <div className="px-3 py-2 flex justify-between">
              <span className="font-semibold">१ आना (1 Aana)</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">४ पैसा = ३४२.२५ sq ft</span>
            </div>
            <div className="px-3 py-2 flex justify-between bg-slate-50 dark:bg-slate-800/80">
              <span className="font-semibold">१ पैसा (1 Paisa)</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">४ दाम = ८५.५६२५ sq ft</span>
            </div>
            <div className="px-3 py-2 flex justify-between">
              <span className="font-semibold">१ दाम (1 Daam)</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">२१.३९०६२५ sq ft (१.९८६ sq m)</span>
            </div>
          </div>
        </div>

        {/* Terai System Table */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-[#DC143C] dark:text-red-400 uppercase tracking-wider flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Terai Nepal Standards (तराई भेग)</span>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden text-xs divide-y divide-slate-100 dark:divide-slate-700/60">
            <div className="px-3 py-2 flex justify-between bg-slate-50 dark:bg-slate-800/80">
              <span className="font-semibold">१ बिघा (1 Bigha)</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">२० कट्ठा = ७२,९०० sq ft</span>
            </div>
            <div className="px-3 py-2 flex justify-between">
              <span className="font-semibold">१ कट्ठा (1 Kattha)</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">२० धुर = ३,६४५ sq ft</span>
            </div>
            <div className="px-3 py-2 flex justify-between bg-slate-50 dark:bg-slate-800/80">
              <span className="font-semibold">१ धुर (1 Dhur)</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">४ कनवा = १८२.२५ sq ft (१६.९३ sq m)</span>
            </div>
            <div className="px-3 py-2 flex justify-between">
              <span className="font-semibold">१ कनवा (1 Kanwa)</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">४५.५६२५ sq ft (४.२३३ sq m)</span>
            </div>
          </div>
        </div>

        {/* International Metric & Imperial */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            <span>International Equivalents</span>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden text-xs divide-y divide-slate-100 dark:divide-slate-700/60">
            <div className="px-3 py-2 flex justify-between bg-slate-50 dark:bg-slate-800/80">
              <span className="font-semibold">1 Acre</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">४३,५६० sq ft = ७.९५५ Ropani</span>
            </div>
            <div className="px-3 py-2 flex justify-between">
              <span className="font-semibold">1 Hectare</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">१०७,६३९ sq ft = १९.६५६ Ropani</span>
            </div>
            <div className="px-3 py-2 flex justify-between bg-slate-50 dark:bg-slate-800/80">
              <span className="font-semibold">1 Square Meter</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">१०.७६३९ sq ft</span>
            </div>
          </div>
        </div>
      </div>

      {/* Offline Badge */}
      <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/60 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span className="font-medium">{t('offlineBadge')}</span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">v1.2.0 • Android M3</span>
      </div>
    </div>
  );
};
