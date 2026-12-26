import React, { useState } from 'react';
import {
  Wallet,
  BookmarkCheck,
  Share2,
  Copy,
  Layers,
  Sparkles,
  Check,
  TrendingDown,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RateUnit } from '../types';
import {
  calculatePurchasableLand,
  RATE_UNIT_LABELS,
} from '../utils/conversions';
import {
  formatNPR,
  formatNumber,
  formatSouthAsianNumber,
} from '../utils/formatters';

export const BudgetScreen: React.FC = () => {
  const { language, precision, addHistoryRecord, openResultModal, showToast, t } = useApp();

  const [budget, setBudget] = useState<string>('5000000'); // 50 Lakhs
  const [rate, setRate] = useState<string>('2500000'); // 25 Lakhs per Aana
  const [rateUnit, setRateUnit] = useState<RateUnit>('per_aana');
  const [title, setTitle] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const numBudget = parseFloat(budget) || 0;
  const numRate = parseFloat(rate) || 0;

  // Purchasable land calculation
  const { purchasableSqft, conversions } = React.useMemo(() => {
    return calculatePurchasableLand(numBudget, numRate, rateUnit);
  }, [numBudget, numRate, rateUnit]);

  // Formatted budget description
  const budgetFormatted = React.useMemo(() => {
    return formatNPR(numBudget, language, true);
  }, [numBudget, language]);

  const purchasableSummaryText = React.useMemo(() => {
    return `${conversions.hillCompound.ropani}R - ${conversions.hillCompound.aana}A - ${conversions.hillCompound.paisa}P - ${formatNumber(conversions.hillCompound.daam, 1, language)}D | B-K-D-K: ${conversions.teraiCompound.bigha}-${conversions.teraiCompound.kattha}-${conversions.teraiCompound.dhur}-${formatNumber(conversions.teraiCompound.kanwa, 1, language)}`;
  }, [conversions, language]);

  const handleSave = () => {
    if (numBudget <= 0 || numRate <= 0) {
      showToast('Please enter valid budget and rate', 'info');
      return;
    }

    const defaultTitle = `Budget ${formatSouthAsianNumber(numBudget)} @ ${formatSouthAsianNumber(numRate)} ${RATE_UNIT_LABELS[rateUnit]?.shortEn}`;

    addHistoryRecord({
      type: 'budget',
      title: title.trim() || defaultTitle,
      budget: numBudget,
      rate: numRate,
      rateUnit,
      purchasableSqft,
      totalSqft: purchasableSqft,
    });
  };

  const handleOpenResults = () => {
    const rateLabel = language === 'ne' ? RATE_UNIT_LABELS[rateUnit].shortNe : RATE_UNIT_LABELS[rateUnit].shortEn;

    openResultModal({
      title: 'Budget Purchase Analysis',
      type: 'budget',
      areaEnteredText: `Budget: ${budgetFormatted.formatted}`,
      totalSqft: purchasableSqft,
      rateText: `NPR ${formatSouthAsianNumber(numRate)} ${rateLabel}`,
      purchasableText: purchasableSummaryText,
      rawRecord: {
        type: 'budget',
        title: title.trim() || `Budget Plan: ${budgetFormatted.formatted}`,
        budget: numBudget,
        rate: numRate,
        rateUnit,
        purchasableSqft,
        totalSqft: purchasableSqft,
      },
    });
  };

  const handleCopy = async () => {
    const text = [
      `🇳🇵 NEPAL LAND BUDGET ESTIMATION`,
      `Total Budget: ${budgetFormatted.formatted} (${budgetFormatted.inWords})`,
      `Rate: NPR ${formatSouthAsianNumber(numRate)} ${RATE_UNIT_LABELS[rateUnit].shortEn}`,
      `Total Purchasable Area: ${formatNumber(purchasableSqft, precision, language)} sq ft`,
      ``,
      `--- HILL SYSTEM ---`,
      `• Compound: ${conversions.hillCompound.ropani} Ropani, ${conversions.hillCompound.aana} Aana, ${conversions.hillCompound.paisa} Paisa, ${formatNumber(conversions.hillCompound.daam, 2, language)} Daam`,
      `• Ropani: ${formatNumber(conversions.ropani, precision, language)}`,
      `• Aana: ${formatNumber(conversions.aana, precision, language)}`,
      `• Paisa: ${formatNumber(conversions.paisa, precision, language)}`,
      ``,
      `--- TERAI SYSTEM ---`,
      `• Compound: ${conversions.teraiCompound.bigha} Bigha, ${conversions.teraiCompound.kattha} Kattha, ${formatNumber(conversions.teraiCompound.dhur, 2, language)} Dhur`,
      `• Bigha: ${formatNumber(conversions.bigha, precision, language)}`,
      `• Kattha: ${formatNumber(conversions.kattha, precision, language)}`,
      `• Dhur: ${formatNumber(conversions.dhur, precision, language)}`,
      ``,
      `--- METRIC & INTERNATIONAL ---`,
      `• Square Feet: ${formatNumber(conversions.sqft, precision, language)}`,
      `• Square Meter: ${formatNumber(conversions.sqm, precision, language)}`,
      `• Acre: ${formatNumber(conversions.acre, precision, language)}`,
      `• Hectare: ${formatNumber(conversions.hectare, precision, language)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast(t('copiedToast'), 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed', 'info');
    }
  };

  return (
    <div className="pb-24 pt-3 px-4 max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
          <Wallet className="w-5 h-5 text-[#003893] dark:text-blue-400" />
          <span>{t('budgetTitle')}</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t('budgetSubtitle')}
        </p>
      </div>

      {/* HERO RESULT CARD (HOW MUCH LAND CAN I BUY) */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#003893] via-[#09419c] to-[#DC143C] text-white shadow-xl shadow-blue-950/20 relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between text-white/80">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {t('purchasableLandLabel')}
            </span>
            <span className="text-xs font-semibold bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full">
              {budgetFormatted.denomination || 'NPR'}
            </span>
          </div>

          {/* Primary Result Headline */}
          <div className="space-y-1">
            <div className="text-xl sm:text-2xl font-black font-mono tracking-tight drop-shadow-sm">
              {conversions.hillCompound.ropani} {language === 'ne' ? 'रोपनी' : 'Ropani'},{' '}
              {conversions.hillCompound.aana} {language === 'ne' ? 'आना' : 'Aana'},{' '}
              {conversions.hillCompound.paisa} {language === 'ne' ? 'पैसा' : 'Paisa'}
            </div>
            <div className="text-sm font-bold text-white/95 font-mono">
              Terai (B-K-D-K): {conversions.teraiCompound.bigha} {language === 'ne' ? 'बिघा' : 'Bigha'},{' '}
              {conversions.teraiCompound.kattha} {language === 'ne' ? 'कट्ठा' : 'Kattha'},{' '}
              {conversions.teraiCompound.dhur} {language === 'ne' ? 'धुर' : 'Dhur'},{' '}
              {formatNumber(conversions.teraiCompound.kanwa, 1, language)} {language === 'ne' ? 'कनवा' : 'Kanwa'}
            </div>
          </div>

          {/* Footnote */}
          <div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs text-white/85 font-mono">
            <span>{formatNumber(purchasableSqft, 2, language)} sq ft</span>
            <span>{formatNumber(conversions.sqm, 2, language)} sq m</span>
          </div>
        </div>

        {/* Decorative backdrop */}
        <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* INPUT FORM CARD */}
      <div className="bg-white dark:bg-slate-800/90 rounded-3xl p-5 shadow-sm border border-slate-200/80 dark:border-slate-700/80 space-y-4">
        {/* Optional Title */}
        <div>
          <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">
            Search Plan Name (Optional)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Dream Home budget Kathmandu, Farm purchase..."
            className="w-full h-10 px-3.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#003893]"
          />
        </div>

        {/* 1. Total Budget Input */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>{t('totalBudgetLabel')}</span>
            <span className="text-[11px] text-[#DC143C] dark:text-red-400 font-bold font-mono">
              {budgetFormatted.formatted}
            </span>
          </label>
          <input
            type="number"
            min="0"
            step="any"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. 5000000"
            className="w-full h-12 px-4 text-xl font-bold font-mono rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#003893]"
          />

          {/* Budget Presets */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase mr-1">
              Presets:
            </span>
            {[
              { label: '25 Lakh', val: '2500000' },
              { label: '50 Lakh', val: '5000000' },
              { label: '1 Crore', val: '10000000' },
              { label: '2.5 Crore', val: '25000000' },
              { label: '5 Crore', val: '50000000' },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => setBudget(p.val)}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Expected Rate per Unit Input */}
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700/60">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-7 space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                {t('ratePerUnitLabel')}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="e.g. 2500000"
                className="w-full h-12 px-4 text-xl font-bold font-mono rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#003893]"
              />
            </div>

            <div className="sm:col-span-5 space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                {t('rateUnitLabel')}
              </label>
              <select
                value={rateUnit}
                onChange={(e) => setRateUnit(e.target.value as RateUnit)}
                className="w-full h-12 px-3 text-sm font-semibold rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#003893] cursor-pointer"
              >
                <option value="per_aana">{RATE_UNIT_LABELS.per_aana[language]}</option>
                <option value="per_ropani">{RATE_UNIT_LABELS.per_ropani[language]}</option>
                <option value="per_paisa">{RATE_UNIT_LABELS.per_paisa[language]}</option>
                <option value="per_kattha">{RATE_UNIT_LABELS.per_kattha[language]}</option>
                <option value="per_bigha">{RATE_UNIT_LABELS.per_bigha[language]}</option>
                <option value="per_dhur">{RATE_UNIT_LABELS.per_dhur[language]}</option>
                <option value="per_sqft">{RATE_UNIT_LABELS.per_sqft[language]}</option>
                <option value="per_sqm">{RATE_UNIT_LABELS.per_sqm[language]}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 grid grid-cols-2 gap-2">
          <button
            onClick={handleSave}
            className="h-12 rounded-2xl bg-gradient-to-r from-[#003893] to-[#072c72] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-950/20 active:scale-95 transition-transform"
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>{t('saveToHistory')}</span>
          </button>

          <button
            onClick={handleOpenResults}
            className="h-12 rounded-2xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-colors"
          >
            <Share2 className="w-4 h-4 text-[#DC143C]" />
            <span>{t('shareResults')}</span>
          </button>
        </div>
      </div>

      {/* DETAILED PURCHASABLE LAND GRID */}
      <div className="space-y-3 pt-1">
        <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
          <span>Purchasable Area Breakdown</span>
          <button
            onClick={handleCopy}
            className="text-[11px] text-[#003893] dark:text-blue-400 font-semibold hover:underline flex items-center gap-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Breakdown'}</span>
          </button>
        </h3>

        <div className="grid grid-cols-2 gap-2.5">
          {/* Hill Units */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#003893] dark:text-blue-400 block">
              {t('hillUnits')}
            </span>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Ropani:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatNumber(conversions.ropani, precision, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Aana:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatNumber(conversions.aana, precision, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Paisa:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatNumber(conversions.paisa, precision, language)}
                </span>
              </div>
            </div>
          </div>

          {/* Terai Units */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#DC143C] dark:text-red-400 block">
              {t('teraiUnits')}
            </span>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Bigha:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatNumber(conversions.bigha, precision, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kattha:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatNumber(conversions.kattha, precision, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Dhur:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatNumber(conversions.dhur, precision, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kanwa:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatNumber(conversions.kanwa, precision, language)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* International Equivalents */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
            {t('internationalUnits')}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <div className="text-[10px] text-slate-500">Sq Feet</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white">
                {formatNumber(conversions.sqft, precision, language)}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <div className="text-[10px] text-slate-500">Sq Meter</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white">
                {formatNumber(conversions.sqm, precision, language)}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <div className="text-[10px] text-slate-500">Acre</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white">
                {formatNumber(conversions.acre, precision, language)}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50">
              <div className="text-[10px] text-slate-500">Hectare</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white">
                {formatNumber(conversions.hectare, precision, language)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
