import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppTab, HistoryRecord, LandUnit, Language, RateUnit } from '../types';
import { triggerHaptic } from '../utils/haptics';
import { TRANSLATIONS } from './translations';

export interface ResultModalPayload {
  title: string;
  type: 'converter' | 'valuation' | 'budget';
  areaEnteredText: string;
  totalSqft: number;
  rateText?: string;
  totalValueText?: string;
  purchasableText?: string;
  rawRecord?: Omit<HistoryRecord, 'id' | 'timestamp'>;
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  precision: number;
  setPrecision: (p: number) => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (t: 'light' | 'dark' | 'system') => void;
  isDark: boolean;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  isPhoneFrame: boolean;
  setIsPhoneFrame: (val: boolean) => void;
  hapticsEnabled: boolean;
  setHapticsEnabled: (val: boolean) => void;
  history: HistoryRecord[];
  addHistoryRecord: (record: Omit<HistoryRecord, 'id' | 'timestamp'>) => void;
  removeHistoryRecord: (id: string) => void;
  clearHistory: () => void;
  t: (key: keyof typeof TRANSLATIONS.en) => string;
  toastMessage: string | null;
  showToast: (msg: string, type?: 'success' | 'info') => void;
  // Pre-fill state between screens
  prefilledValuation: { area: number; unit: LandUnit } | null;
  setPrefilledValuation: (data: { area: number; unit: LandUnit } | null) => void;
  transferToValuation: (area: number, unit: LandUnit) => void;
  // Results popup
  resultModal: ResultModalPayload | null;
  openResultModal: (payload: ResultModalPayload) => void;
  closeResultModal: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  LANG: 'nepal_land_lang',
  PRECISION: 'nepal_land_precision',
  THEME: 'nepal_land_theme',
  FRAME: 'nepal_land_phone_frame',
  HAPTICS: 'nepal_land_haptics',
  HISTORY: 'nepal_land_history_v1',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem(STORAGE_KEYS.LANG) as Language) || 'en';
  });

  const [precision, setPrecisionState] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRECISION);
    return saved ? parseInt(saved, 10) : 4;
  });

  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>(() => {
    return (localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark' | 'system') || 'system';
  });

  const [isPhoneFrame, setIsPhoneFrameState] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FRAME);
    // Default to true on larger screens to showcase the beautiful Material 3 Android frame, but responsive
    return saved !== null ? saved === 'true' : false;
  });

  const [hapticsEnabled, setHapticsEnabledState] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HAPTICS);
    return saved !== null ? saved === 'true' : true;
  });

  const [activeTab, setActiveTabState] = useState<AppTab>('converter');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [prefilledValuation, setPrefilledValuation] = useState<{ area: number; unit: LandUnit } | null>(null);
  const [resultModal, setResultModal] = useState<ResultModalPayload | null>(null);

  const [history, setHistory] = useState<HistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    // Seed initial demo history record so user immediately sees how it functions
    return [
      {
        id: 'seed-1',
        timestamp: Date.now() - 3600000 * 2,
        type: 'valuation',
        title: 'Bhaisepati Kathmandu Residential Plot',
        inputArea: 4,
        inputUnit: 'aana',
        rate: 4500000,
        rateUnit: 'per_aana',
        totalValue: 18000000,
        totalSqft: 1369,
      },
      {
        id: 'seed-2',
        timestamp: Date.now() - 86400000,
        type: 'converter',
        title: 'Bharatpur Chitwan Agriculture Land',
        inputArea: 2,
        inputUnit: 'kattha',
        totalSqft: 7290,
      },
    ];
  });

  // Calculate isDark
  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemIsDark(e.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  const isDark = theme === 'dark' || (theme === 'system' && systemIsDark);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
    triggerHaptic('light', hapticsEnabled);
  };

  const setPrecision = (p: number) => {
    setPrecisionState(p);
    localStorage.setItem(STORAGE_KEYS.PRECISION, p.toString());
    triggerHaptic('light', hapticsEnabled);
  };

  const setTheme = (tMode: 'light' | 'dark' | 'system') => {
    setThemeState(tMode);
    localStorage.setItem(STORAGE_KEYS.THEME, tMode);
    triggerHaptic('light', hapticsEnabled);
  };

  const setIsPhoneFrame = (val: boolean) => {
    setIsPhoneFrameState(val);
    localStorage.setItem(STORAGE_KEYS.FRAME, String(val));
    triggerHaptic('light', hapticsEnabled);
  };

  const setHapticsEnabled = (val: boolean) => {
    setHapticsEnabledState(val);
    localStorage.setItem(STORAGE_KEYS.HAPTICS, String(val));
  };

  const setActiveTab = (tab: AppTab) => {
    setActiveTabState(tab);
    triggerHaptic('light', hapticsEnabled);
  };

  const showToast = (msg: string, type: 'success' | 'info' = 'success') => {
    setToastMessage(msg);
    triggerHaptic(type === 'success' ? 'success' : 'light', hapticsEnabled);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2800);
  };

  const addHistoryRecord = (record: Omit<HistoryRecord, 'id' | 'timestamp'>) => {
    const newRecord: HistoryRecord = {
      ...record,
      id: 'rec-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      timestamp: Date.now(),
    };
    const updated = [newRecord, ...history];
    setHistory(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated.slice(0, 100)));
    } catch {
      // ignore storage quota
    }
    showToast(t('savedSuccess'), 'success');
  };

  const removeHistoryRecord = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    triggerHaptic('medium', hapticsEnabled);
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
    } catch {
      // ignore
    }
    triggerHaptic('warning', hapticsEnabled);
    showToast(language === 'ne' ? 'इतिहास सफा गरियो' : 'History cleared', 'info');
  };

  const transferToValuation = (area: number, unit: LandUnit) => {
    setPrefilledValuation({ area, unit });
    setActiveTab('valuation');
    triggerHaptic('light', hapticsEnabled);
  };

  const openResultModal = (payload: ResultModalPayload) => {
    setResultModal(payload);
    triggerHaptic('medium', hapticsEnabled);
  };

  const closeResultModal = () => {
    setResultModal(null);
  };

  const t = (key: keyof typeof TRANSLATIONS.en): string => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || String(key);
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        precision,
        setPrecision,
        theme,
        setTheme,
        isDark,
        activeTab,
        setActiveTab,
        isPhoneFrame,
        setIsPhoneFrame,
        hapticsEnabled,
        setHapticsEnabled,
        history,
        addHistoryRecord,
        removeHistoryRecord,
        clearHistory,
        t,
        toastMessage,
        showToast,
        prefilledValuation,
        setPrefilledValuation,
        transferToValuation,
        resultModal,
        openResultModal,
        closeResultModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
};
