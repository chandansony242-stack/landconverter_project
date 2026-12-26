import React from 'react';
import {
  ArrowLeftRight,
  Calculator,
  Wallet,
  History,
  Settings,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppTab } from '../types';

export const BottomNavBar: React.FC = () => {
  const { activeTab, setActiveTab, t } = useApp();

  const tabs: { id: AppTab; label: string; icon: React.ElementType }[] = [
    { id: 'converter', label: t('tabConverter'), icon: ArrowLeftRight },
    { id: 'valuation', label: t('tabValuation'), icon: Calculator },
    { id: 'budget', label: t('tabBudget'), icon: Wallet },
    { id: 'history', label: t('tabHistory'), icon: History },
    { id: 'settings', label: t('tabSettings'), icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-md mx-auto grid grid-cols-5 items-center h-16 px-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center min-h-[48px] py-1 select-none transition-transform active:scale-95 group"
            >
              <div
                className={`flex items-center justify-center w-12 h-7 rounded-full transition-all duration-200 ${
                  isActive
                    ? 'bg-[#DC143C]/12 dark:bg-[#DC143C]/25 text-[#DC143C] dark:text-red-400'
                    : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              </div>
              <span
                className={`text-[10px] tracking-tight mt-0.5 font-medium transition-colors ${
                  isActive
                    ? 'text-[#DC143C] dark:text-red-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
