import React, { useState } from 'react';
import {
  History,
  Trash2,
  Share2,
  Search,
  ArrowRight,
  Calculator,
  ArrowRightLeft,
  Wallet,
  AlertTriangle,
  Download,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HistoryRecord } from '../types';
import { RATE_UNIT_LABELS, UNIT_DEFINITIONS } from '../utils/conversions';
import { formatNPR, formatNumber, formatRecordDate, formatSouthAsianNumber } from '../utils/formatters';

export const HistoryScreen: React.FC = () => {
  const {
    history,
    removeHistoryRecord,
    clearHistory,
    language,
    precision,
    openResultModal,
    transferToValuation,
    showToast,
    t,
  } = useApp();

  const [filterType, setFilterType] = useState<'all' | 'converter' | 'valuation' | 'budget'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const filteredHistory = history.filter((rec) => {
    if (filterType !== 'all' && rec.type !== filterType) return false;
    if (!searchTerm.trim()) return true;

    const term = searchTerm.toLowerCase();
    const titleMatch = rec.title?.toLowerCase().includes(term);
    const notesMatch = rec.notes?.toLowerCase().includes(term);
    const unitMatch = rec.inputUnit?.toLowerCase().includes(term);
    return Boolean(titleMatch || notesMatch || unitMatch);
  });

  const handleOpenRecord = (rec: HistoryRecord) => {
    let areaText = '';
    if (rec.inputArea && rec.inputUnit && typeof rec.inputUnit === 'string' && UNIT_DEFINITIONS[rec.inputUnit as keyof typeof UNIT_DEFINITIONS]) {
      const u = UNIT_DEFINITIONS[rec.inputUnit as keyof typeof UNIT_DEFINITIONS];
      areaText = `${rec.inputArea} ${language === 'ne' ? u.nameNe : u.nameEn}`;
    } else if (rec.compoundHillInput) {
      areaText = `${rec.compoundHillInput.ropani}R - ${rec.compoundHillInput.aana}A - ${rec.compoundHillInput.paisa}P - ${rec.compoundHillInput.daam}D`;
    } else if (rec.compoundTeraiInput) {
      areaText = `${rec.compoundTeraiInput.bigha}B - ${rec.compoundTeraiInput.kattha}K - ${rec.compoundTeraiInput.dhur}D - ${rec.compoundTeraiInput.kanwa ?? 0}Kw (B-K-D-K)`;
    } else {
      areaText = `${formatNumber(rec.totalSqft || 0, 2, language)} sq ft`;
    }

    const rateText = rec.rate && rec.rateUnit ? `NPR ${formatSouthAsianNumber(rec.rate)} ${RATE_UNIT_LABELS[rec.rateUnit]?.shortEn}` : undefined;
    const totalValText = rec.totalValue ? formatNPR(rec.totalValue, language).formatted : undefined;
    const purchasableText = rec.purchasableSqft ? `${formatNumber(rec.purchasableSqft, 2, language)} sq ft` : undefined;

    openResultModal({
      title: rec.title || 'Saved Calculation',
      type: rec.type,
      areaEnteredText: areaText,
      totalSqft: rec.totalSqft || 0,
      rateText,
      totalValueText: totalValText,
      purchasableText,
      rawRecord: rec,
    });
  };

  const handleExportText = () => {
    if (history.length === 0) return;

    const lines = [
      `🇳🇵 NEPAL LAND CONVERTER & VALUATION - HISTORY EXPORT`,
      `Exported at: ${new Date().toLocaleString()}`,
      `Total Saved Records: ${history.length}`,
      `----------------------------------------------------`,
      ...history.map((rec, idx) => {
        const date = new Date(rec.timestamp).toLocaleDateString();
        const typeStr = rec.type.toUpperCase();
        const valStr = rec.totalValue ? ` | Value: ${formatNPR(rec.totalValue, 'en').formatted}` : '';
        const rateStr = rec.rate && rec.rateUnit ? ` | Rate: NPR ${formatSouthAsianNumber(rec.rate)} ${RATE_UNIT_LABELS[rec.rateUnit]?.shortEn}` : '';
        return `${idx + 1}. [${date}] [${typeStr}] ${rec.title || 'Record'} | Area: ${rec.totalSqft || 0} sq ft${rateStr}${valStr}`;
      }),
      `----------------------------------------------------`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nepal_land_calculations_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported summary file', 'success');
  };

  return (
    <div className="pb-24 pt-3 px-4 max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
            <History className="w-5 h-5 text-[#DC143C]" />
            <span>{t('historyTitle')}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('historySubtitle')}
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleExportText}
              className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1 transition-colors"
              title="Export text summary"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              onClick={() => setConfirmClearOpen(true)}
              className="h-8 px-2.5 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1 transition-colors"
              title={t('clearHistory')}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('clearValues')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Search & Filters */}
      {history.length > 0 && (
        <div className="space-y-2">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search title, location or unit..."
              className="w-full h-10 pl-9 pr-3 text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DC143C]"
            />
          </div>

          {/* Segmented Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {[
              { id: 'all', label: t('allFilter') },
              { id: 'valuation', label: t('valuationsFilter') },
              { id: 'converter', label: t('conversionsFilter') },
              { id: 'budget', label: t('budgetsFilter') },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id as any)}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all shrink-0 ${
                  filterType === f.id
                    ? 'bg-[#DC143C] text-white shadow-xs font-semibold'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* History Items List */}
      {filteredHistory.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-400">
            <History className="w-6 h-6 stroke-[1.8]" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {t('noHistory')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            {t('noHistorySub')}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredHistory.map((rec) => {
            const isValuation = rec.type === 'valuation';
            const isBudget = rec.type === 'budget';

            return (
              <div
                key={rec.id}
                onClick={() => handleOpenRecord(rec)}
                className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-[#DC143C]/50 transition-all cursor-pointer group relative"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    {/* Category Icon */}
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isValuation
                          ? 'bg-red-500/10 text-[#DC143C] dark:text-red-400'
                          : isBudget
                          ? 'bg-blue-500/10 text-[#003893] dark:text-blue-400'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {isValuation ? (
                        <Calculator className="w-4 h-4" />
                      ) : isBudget ? (
                        <Wallet className="w-4 h-4" />
                      ) : (
                        <ArrowRightLeft className="w-4 h-4" />
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#DC143C] transition-colors leading-tight">
                        {rec.title || 'Calculation Record'}
                      </h4>
                      <div className="text-[10px] text-slate-400">
                        {formatRecordDate(rec.timestamp, language)}
                      </div>
                    </div>
                  </div>

                  {/* Delete individual button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeHistoryRecord(rec.id);
                    }}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                    title={t('deleteRecord')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Data Fields */}
                <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700/50 flex flex-wrap items-center justify-between text-xs gap-2">
                  {rec.totalValue ? (
                    <div>
                      <span className="text-[10px] text-slate-500 font-medium block">Total Value</span>
                      <span className="font-mono font-bold text-[#DC143C] dark:text-red-400">
                        {formatNPR(rec.totalValue, language).formatted}
                      </span>
                    </div>
                  ) : rec.budget ? (
                    <div>
                      <span className="text-[10px] text-slate-500 font-medium block">Budget</span>
                      <span className="font-mono font-bold text-[#003893] dark:text-blue-400">
                        {formatNPR(rec.budget, language).formatted}
                      </span>
                    </div>
                  ) : null}

                  {rec.rate && rec.rateUnit && (
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 font-medium block">Rate</span>
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        NPR {formatSouthAsianNumber(rec.rate)} {RATE_UNIT_LABELS[rec.rateUnit]?.shortEn}
                      </span>
                    </div>
                  )}

                  {rec.totalSqft && (
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 font-medium block">Area</span>
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {formatNumber(rec.totalSqft, 2, language)} sq ft
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal for Clear All */}
      {confirmClearOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/50 text-[#DC143C] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white text-center">
              {t('clearHistory')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center leading-relaxed">
              {t('confirmClear')}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setConfirmClearOpen(false)}
                className="h-10 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearHistory();
                  setConfirmClearOpen(false);
                }}
                className="h-10 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
