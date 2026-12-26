import React, { useEffect, useState } from 'react';
import {
  Calculator,
  BookmarkCheck,
  Share2,
  Copy,
  TrendingUp,
  Receipt,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LandUnit, RateUnit } from '../types';
import {
  calculateLandValue,
  getSqftPerRateUnit,
  RATE_UNIT_LABELS,
  sqftToAllUnits,
  toSquareFeet,
  UNIT_DEFINITIONS,
} from '../utils/conversions';
import { formatNPR, formatNumber, formatSouthAsianNumber } from '../utils/formatters';

export const ValuationScreen: React.FC = () => {
  const {
    language,
    precision,
    prefilledValuation,
    setPrefilledValuation,
    addHistoryRecord,
    openResultModal,
    showToast,
    t,
  } = useApp();

  // Inputs
  const [area, setArea] = useState<string>('2');
  const [areaUnit, setAreaUnit] = useState<LandUnit>('kattha');
  const [rate, setRate] = useState<string>('3000000'); // 30 Lakhs
  const [rateUnit, setRateUnit] = useState<RateUnit>('per_kattha');
  const [title, setTitle] = useState<string>('');

  // Handle prefill from Converter screen
  useEffect(() => {
    if (prefilledValuation) {
      setArea(prefilledValuation.area.toString());
      setAreaUnit(prefilledValuation.unit);
      // set corresponding rate unit if matching
      if (prefilledValuation.unit === 'kattha') setRateUnit('per_kattha');
      else if (prefilledValuation.unit === 'aana') setRateUnit('per_aana');
      else if (prefilledValuation.unit === 'ropani') setRateUnit('per_ropani');
      else if (prefilledValuation.unit === 'bigha') setRateUnit('per_bigha');
      else if (prefilledValuation.unit === 'dhur') setRateUnit('per_dhur');
      else if (prefilledValuation.unit === 'sqft') setRateUnit('per_sqft');
      else if (prefilledValuation.unit === 'sqm') setRateUnit('per_sqm');

      // Clear after applying
      setPrefilledValuation(null);
    }
  }, [prefilledValuation, setPrefilledValuation]);

  const numArea = parseFloat(area) || 0;
  const numRate = parseFloat(rate) || 0;

  // Calculation
  const totalValue = React.useMemo(() => {
    return calculateLandValue(numArea, areaUnit, numRate, rateUnit);
  }, [numArea, areaUnit, numRate, rateUnit]);

  const totalSqft = React.useMemo(() => {
    return toSquareFeet(numArea, areaUnit);
  }, [numArea, areaUnit]);

  // NPR formatted
  const nprFormatted = React.useMemo(() => {
    return formatNPR(totalValue, language, true);
  }, [totalValue, language]);

  // Effective rates per other units
  const effectiveRates = React.useMemo(() => {
    if (totalSqft <= 0 || totalValue <= 0) return [];
    const costPerSqft = totalValue / totalSqft;

    return [
      { unit: 'Aana', labelNe: 'आना', cost: costPerSqft * 342.25 },
      { unit: 'Ropani', labelNe: 'रोपनी', cost: costPerSqft * 5476 },
      { unit: 'Kattha', labelNe: 'कट्ठा', cost: costPerSqft * 3645 },
      { unit: 'Bigha', labelNe: 'बिघा', cost: costPerSqft * 72900 },
      { unit: 'Dhur', labelNe: 'धुर', cost: costPerSqft * 182.25 },
      { unit: 'Sq Feet', labelNe: 'वर्ग फिट', cost: costPerSqft },
      { unit: 'Sq Meter', labelNe: 'वर्ग मिटर', cost: costPerSqft * 10.7639 },
    ];
  }, [totalValue, totalSqft]);

  const handleSaveCalculation = () => {
    if (totalValue <= 0) {
      showToast('Please enter valid area and rate', 'info');
      return;
    }

    const defaultTitle = `${numArea} ${UNIT_DEFINITIONS[areaUnit]?.nameEn || areaUnit} @ ${formatSouthAsianNumber(numRate)} ${RATE_UNIT_LABELS[rateUnit]?.shortEn}`;

    addHistoryRecord({
      type: 'valuation',
      title: title.trim() || defaultTitle,
      inputArea: numArea,
      inputUnit: areaUnit,
      rate: numRate,
      rateUnit,
      totalValue,
      totalSqft,
    });
  };

  const handleOpenSlip = () => {
    const areaMeta = UNIT_DEFINITIONS[areaUnit];
    const areaName = language === 'ne' ? areaMeta.nameNe : areaMeta.nameEn;
    const rateMeta = RATE_UNIT_LABELS[rateUnit];
    const rateName = language === 'ne' ? rateMeta.shortNe : rateMeta.shortEn;

    openResultModal({
      title: 'Property Valuation Slip',
      type: 'valuation',
      areaEnteredText: `${numArea} ${areaName}`,
      totalSqft,
      rateText: `NPR ${formatSouthAsianNumber(numRate)} ${rateName}`,
      totalValueText: nprFormatted.formatted,
      rawRecord: {
        type: 'valuation',
        title: title.trim() || `Valuation: ${numArea} ${areaName}`,
        inputArea: numArea,
        inputUnit: areaUnit,
        rate: numRate,
        rateUnit,
        totalValue,
        totalSqft,
      },
    });
  };

  const handleReset = () => {
    setArea('1');
    setAreaUnit('aana');
    setRate('2500000');
    setRateUnit('per_aana');
    setTitle('');
  };

  // Quick rate multipliers (+5 Lakhs, +10 Lakhs, +25 Lakhs, +1 Crore)
  const adjustRate = (delta: number) => {
    const current = parseFloat(rate) || 0;
    const next = Math.max(0, current + delta);
    setRate(next.toString());
  };

  return (
    <div className="pb-24 pt-3 px-4 max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
          <Calculator className="w-5 h-5 text-[#DC143C]" />
          <span>{t('valuationTitle')}</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t('valuationSubtitle')}
        </p>
      </div>

      {/* RESULT HERO CARD (TOTAL LAND VALUE) */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#DC143C] via-[#c91236] to-[#003893] text-white shadow-xl shadow-red-950/20 relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="flex items-center justify-between text-white/80">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {t('totalValueLabel')}
            </span>
            <span className="text-xs font-medium bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full">
              {numArea} {UNIT_DEFINITIONS[areaUnit]?.nameEn}
            </span>
          </div>

          <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight drop-shadow-sm">
            {nprFormatted.formatted}
          </div>

          {/* In Words */}
          <div className="pt-1 border-t border-white/20 flex flex-col gap-0.5">
            <span className="text-[10px] text-white/70 uppercase font-semibold">
              {t('inWordsLabel')}
            </span>
            <p className="text-xs font-semibold text-white/95 italic">
              {nprFormatted.inWords}
            </p>
          </div>
        </div>

        {/* Soft background decorative glow */}
        <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* INPUT FORM CARD */}
      <div className="bg-white dark:bg-slate-800/90 rounded-3xl p-5 shadow-sm border border-slate-200/80 dark:border-slate-700/80 space-y-4">
        {/* Optional Title / Plot Location */}
        <div>
          <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">
            Plot Note / Location (Optional)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Kathmandu plot, Pokhara highway land..."
            className="w-full h-10 px-3.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DC143C]"
          />
        </div>

        {/* 1. Land Area & Unit */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-7 space-y-1">
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              {t('landAreaLabel')}
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. 2"
              className="w-full h-12 px-4 text-xl font-bold font-mono rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DC143C]"
            />
          </div>

          <div className="sm:col-span-5 space-y-1">
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              {t('areaUnitLabel')}
            </label>
            <select
              value={areaUnit}
              onChange={(e) => setAreaUnit(e.target.value as LandUnit)}
              className="w-full h-12 px-3 text-sm font-semibold rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DC143C] cursor-pointer"
            >
              <optgroup label={t('hillUnits')}>
                <option value="ropani">Ropani (रोपनी)</option>
                <option value="aana">Aana (आना)</option>
                <option value="paisa">Paisa (पैसा)</option>
                <option value="daam">Daam (दाम)</option>
              </optgroup>
              <optgroup label={t('teraiUnits')}>
                <option value="bigha">Bigha (बिघा)</option>
                <option value="kattha">Kattha (कट्ठा)</option>
                <option value="dhur">Dhur (धुर)</option>
                <option value="kanwa">Kanwa (कनवा)</option>
              </optgroup>
              <optgroup label={t('internationalUnits')}>
                <option value="sqft">Square Feet (sq ft)</option>
                <option value="sqm">Square Meter (sq m)</option>
                <option value="sqyd">Square Yard (sq yd)</option>
                <option value="acre">Acre (एकर)</option>
                <option value="hectare">Hectare (हेक्टर)</option>
              </optgroup>
            </select>
          </div>
        </div>

        {/* 2. Land Rate & Rate Unit */}
        <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-700/60">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-7 space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>{t('landRateLabel')}</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {formatNPR(numRate, language, false).denomination}
                </span>
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="e.g. 3000000"
                className="w-full h-12 px-4 text-xl font-bold font-mono rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DC143C]"
              />
            </div>

            <div className="sm:col-span-5 space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                {t('rateUnitLabel')}
              </label>
              <select
                value={rateUnit}
                onChange={(e) => setRateUnit(e.target.value as RateUnit)}
                className="w-full h-12 px-3 text-sm font-semibold rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DC143C] cursor-pointer"
              >
                <option value="per_ropani">{RATE_UNIT_LABELS.per_ropani[language]}</option>
                <option value="per_aana">{RATE_UNIT_LABELS.per_aana[language]}</option>
                <option value="per_paisa">{RATE_UNIT_LABELS.per_paisa[language]}</option>
                <option value="per_bigha">{RATE_UNIT_LABELS.per_bigha[language]}</option>
                <option value="per_kattha">{RATE_UNIT_LABELS.per_kattha[language]}</option>
                <option value="per_dhur">{RATE_UNIT_LABELS.per_dhur[language]}</option>
                <option value="per_sqft">{RATE_UNIT_LABELS.per_sqft[language]}</option>
                <option value="per_sqm">{RATE_UNIT_LABELS.per_sqm[language]}</option>
              </select>
            </div>
          </div>

          {/* Quick Increment buttons for Rate (+5L, +10L, +25L, +1Cr) */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase mr-1">
              Quick Add:
            </span>
            <button
              onClick={() => adjustRate(500000)}
              className="px-2 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            >
              +5 Lakh
            </button>
            <button
              onClick={() => adjustRate(1000000)}
              className="px-2 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            >
              +10 Lakh
            </button>
            <button
              onClick={() => adjustRate(2500000)}
              className="px-2 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            >
              +25 Lakh
            </button>
            <button
              onClick={() => adjustRate(10000000)}
              className="px-2 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            >
              +1 Crore
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 grid grid-cols-2 gap-2">
          <button
            onClick={handleSaveCalculation}
            className="h-12 rounded-2xl bg-gradient-to-r from-[#DC143C] to-[#b01030] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-red-950/20 active:scale-95 transition-transform"
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>{t('saveToHistory')}</span>
          </button>

          <button
            onClick={handleOpenSlip}
            className="h-12 rounded-2xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-colors"
          >
            <Receipt className="w-4 h-4 text-[#003893] dark:text-blue-400" />
            <span>{t('viewReceipt')}</span>
          </button>
        </div>
      </div>

      {/* EFFECTIVE RATE COMPARISON */}
      {effectiveRates.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#DC143C]" />
              <span>{t('effectiveRates')}</span>
            </span>
            <span className="text-[10px] text-slate-500">Auto Normalized</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-700/50 text-xs">
            {effectiveRates.map((item) => (
              <div
                key={item.unit}
                className="px-4 py-2 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-700/30"
              >
                <div className="text-slate-600 dark:text-slate-400">
                  Per <span className="font-semibold text-slate-900 dark:text-white">{item.unit}</span>
                  {language === 'ne' && ` (${item.labelNe})`}
                </div>
                <div className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatNPR(item.cost, language, true).formatted}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
