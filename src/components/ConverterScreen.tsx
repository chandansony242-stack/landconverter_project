import React, { useState } from 'react';
import {
  ArrowRightLeft,
  Copy,
  Share2,
  DollarSign,
  Layers,
  Sparkles,
  Check,
  CheckCircle2,
  Calculator,
  Grid3X3,
  Hash,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  HillCompound,
  LandUnit,
  TeraiCompound,
} from '../types';
import {
  hillCompoundToSqft,
  sqftToAllUnits,
  teraiCompoundToSqft,
  toSquareFeet,
  UNIT_DEFINITIONS,
} from '../utils/conversions';
import { formatNumber } from '../utils/formatters';

export const ConverterScreen: React.FC = () => {
  const { language, precision, transferToValuation, openResultModal, showToast, t } = useApp();

  // Mode: 'single' | 'compound_terai' (B-K-D-K) | 'compound_hill' (R-A-P-D)
  const [inputMode, setInputMode] = useState<'single' | 'compound_terai' | 'compound_hill'>('single');

  // Single unit inputs
  const [areaValue, setAreaValue] = useState<string>('2');
  const [selectedUnit, setSelectedUnit] = useState<LandUnit>('kattha');

  // Terai B-K-D-K compound inputs
  const [teraiCompound, setTeraiCompound] = useState<TeraiCompound>({
    bigha: 0,
    kattha: 2,
    dhur: 0,
    kanwa: 0,
  });

  // Hill R-A-P-D compound inputs
  const [hillCompound, setHillCompound] = useState<HillCompound>({
    ropani: 0,
    aana: 4,
    paisa: 2,
    daam: 1,
  });

  const [copied, setCopied] = useState(false);
  const [copiedUnit, setCopiedUnit] = useState<string | null>(null);

  // Compute total square feet based on current mode
  const currentTotalSqft = React.useMemo(() => {
    if (inputMode === 'single') {
      const num = parseFloat(areaValue);
      return isNaN(num) || num < 0 ? 0 : toSquareFeet(num, selectedUnit);
    } else if (inputMode === 'compound_terai') {
      return teraiCompoundToSqft(teraiCompound);
    } else {
      return hillCompoundToSqft(hillCompound);
    }
  }, [inputMode, areaValue, selectedUnit, teraiCompound, hillCompound]);

  // Compute all unit conversions live
  const allConversions = React.useMemo(() => {
    return sqftToAllUnits(currentTotalSqft);
  }, [currentTotalSqft]);

  // Formatted entered area string
  const enteredAreaString = React.useMemo(() => {
    if (inputMode === 'single') {
      const unitMeta = UNIT_DEFINITIONS[selectedUnit];
      const unitName = language === 'ne' ? unitMeta.nameNe : unitMeta.nameEn;
      return `${areaValue || '0'} ${unitName}`;
    } else if (inputMode === 'compound_terai') {
      return `${teraiCompound.bigha}B - ${teraiCompound.kattha}K - ${teraiCompound.dhur}D - ${teraiCompound.kanwa}Kw (B-K-D-K)`;
    } else {
      return `${hillCompound.ropani}R - ${hillCompound.aana}A - ${hillCompound.paisa}P - ${hillCompound.daam}D (R-A-P-D)`;
    }
  }, [inputMode, areaValue, selectedUnit, teraiCompound, hillCompound, language]);

  // Copy full conversion to clipboard
  const handleCopyConversions = async () => {
    const text = [
      `🇳🇵 NEPAL LAND CONVERTER RESULTS`,
      `Input Area: ${enteredAreaString}`,
      `Total Area: ${formatNumber(currentTotalSqft, precision, language)} sq ft (${formatNumber(allConversions.sqm, precision, language)} sq m)`,
      ``,
      `--- TERAI B-K-D-K FORMAT (बि-क-धु-क) ---`,
      `B-K-D-K String: ${allConversions.teraiCompound.bigha}-${allConversions.teraiCompound.kattha}-${allConversions.teraiCompound.dhur}-${formatNumber(allConversions.teraiCompound.kanwa, 1, language)}`,
      `Breakdown: ${allConversions.teraiCompound.bigha} Bigha, ${allConversions.teraiCompound.kattha} Kattha, ${allConversions.teraiCompound.dhur} Dhur, ${formatNumber(allConversions.teraiCompound.kanwa, 2, language)} Kanwa`,
      `• Bigha: ${formatNumber(allConversions.bigha, precision, language)}`,
      `• Kattha: ${formatNumber(allConversions.kattha, precision, language)}`,
      `• Dhur: ${formatNumber(allConversions.dhur, precision, language)}`,
      `• Kanwa: ${formatNumber(allConversions.kanwa, precision, language)}`,
      ``,
      `--- HILL R-A-P-D FORMAT (रो-आ-पै-दा) ---`,
      `R-A-P-D String: ${allConversions.hillCompound.ropani}-${allConversions.hillCompound.aana}-${allConversions.hillCompound.paisa}-${formatNumber(allConversions.hillCompound.daam, 1, language)}`,
      `Breakdown: ${allConversions.hillCompound.ropani} Ropani, ${allConversions.hillCompound.aana} Aana, ${allConversions.hillCompound.paisa} Paisa, ${formatNumber(allConversions.hillCompound.daam, 2, language)} Daam`,
      `• Ropani: ${formatNumber(allConversions.ropani, precision, language)}`,
      `• Aana: ${formatNumber(allConversions.aana, precision, language)}`,
      `• Paisa: ${formatNumber(allConversions.paisa, precision, language)}`,
      `• Daam: ${formatNumber(allConversions.daam, precision, language)}`,
      ``,
      `--- INTERNATIONAL & METRIC ---`,
      `• Square Feet (ft²): ${formatNumber(allConversions.sqft, precision, language)} sq ft`,
      `• Square Meter (m²): ${formatNumber(allConversions.sqm, precision, language)} sq m`,
      `• Square Yard (yd²): ${formatNumber(allConversions.sqyd, precision, language)} sq yd`,
      `• Acre: ${formatNumber(allConversions.acre, precision, language)}`,
      `• Hectare: ${formatNumber(allConversions.hectare, precision, language)}`,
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

  const handleCopySingle = async (val: string, label: string) => {
    try {
      await navigator.clipboard.writeText(`${val} ${label}`);
      setCopiedUnit(label);
      showToast(`Copied ${val} ${label}`, 'success');
      setTimeout(() => setCopiedUnit(null), 1500);
    } catch {
      // ignore
    }
  };

  const handleOpenSummary = () => {
    openResultModal({
      title: 'Area Conversion Breakdown',
      type: 'converter',
      areaEnteredText: enteredAreaString,
      totalSqft: currentTotalSqft,
      rawRecord: {
        type: 'converter',
        title: `Converted ${enteredAreaString}`,
        inputArea: inputMode === 'single' ? parseFloat(areaValue) || 0 : undefined,
        inputUnit: inputMode === 'single' ? selectedUnit : inputMode,
        compoundHillInput: inputMode === 'compound_hill' ? hillCompound : undefined,
        compoundTeraiInput: inputMode === 'compound_terai' ? teraiCompound : undefined,
        totalSqft: currentTotalSqft,
      },
    });
  };

  const handleReset = () => {
    setAreaValue('1');
    setSelectedUnit('kattha');
    setTeraiCompound({ bigha: 0, kattha: 1, dhur: 0, kanwa: 0 });
    setHillCompound({ ropani: 0, aana: 4, paisa: 0, daam: 0 });
    showToast(language === 'ne' ? 'मान रिसेट गरियो' : 'Reset to default values', 'info');
  };

  // Switch active input unit directly
  const switchInputUnit = (unit: LandUnit) => {
    setInputMode('single');
    setSelectedUnit(unit);
  };

  // Quick preset chips for rapid testing
  const quickUnitChips: { id: LandUnit; labelEn: string; labelNe: string }[] = [
    { id: 'sqft', labelEn: 'ft²', labelNe: 'वर्ग फिट' },
    { id: 'kattha', labelEn: 'Kattha', labelNe: 'कट्ठा' },
    { id: 'bigha', labelEn: 'Bigha', labelNe: 'बिघा' },
    { id: 'dhur', labelEn: 'Dhur', labelNe: 'धुर' },
    { id: 'kanwa', labelEn: 'Kanwa', labelNe: 'कनवा' },
    { id: 'aana', labelEn: 'Aana', labelNe: 'आना' },
    { id: 'ropani', labelEn: 'Ropani', labelNe: 'रोपनी' },
    { id: 'sqm', labelEn: 'm²', labelNe: 'वर्ग मिटर' },
    { id: 'acre', labelEn: 'Acre', labelNe: 'एकर' },
  ];

  return (
    <div className="pb-24 pt-3 px-4 max-w-2xl mx-auto space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
            <span>{t('converterTitle')}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ne'
              ? 'जुनसुकै एकाइमा मान दिनुहोस् - ft², कट्ठा, बिघा र बि-क-धु-क ढाँचामा तत्काल हेर्नुहोस्'
              : 'Enter any unit to see instant conversions in ft², Kattha, Bigha, and B-K-D-K format'}
          </p>
        </div>
      </div>

      {/* Mode Selector Tabs (Material 3 Segmented Control) */}
      <div className="p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl flex items-center gap-1 border border-slate-200/60 dark:border-slate-700/60">
        <button
          onClick={() => setInputMode('single')}
          className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
            inputMode === 'single'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm ring-1 ring-slate-200/50 dark:ring-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t('modeSingle')}
        </button>
        <button
          onClick={() => setInputMode('compound_terai')}
          className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
            inputMode === 'compound_terai'
              ? 'bg-white dark:bg-slate-900 text-[#DC143C] dark:text-red-400 shadow-sm ring-1 ring-slate-200/50 dark:ring-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {language === 'ne' ? 'तराई (बि-क-धु-क)' : 'Terai (B-K-D-K)'}
        </button>
        <button
          onClick={() => setInputMode('compound_hill')}
          className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
            inputMode === 'compound_hill'
              ? 'bg-white dark:bg-slate-900 text-[#003893] dark:text-blue-400 shadow-sm ring-1 ring-slate-200/50 dark:ring-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {language === 'ne' ? 'पहाडी (रो-आ-पै-दा)' : 'Hill (R-A-P-D)'}
        </button>
      </div>

      {/* Main Input Card */}
      <div className="bg-white dark:bg-slate-800/90 rounded-3xl p-5 shadow-sm border border-slate-200/80 dark:border-slate-700/80 space-y-3.5">
        {inputMode === 'single' ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              {/* Numeric Input */}
              <div className="sm:col-span-7 space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>{t('enterArea')}</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    {formatNumber(currentTotalSqft, 2, language)} sq ft
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={areaValue}
                    onChange={(e) => setAreaValue(e.target.value)}
                    placeholder="e.g. 2"
                    autoFocus
                    className="w-full h-13 px-4 text-2xl font-bold font-mono rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DC143C] focus:border-transparent transition-all"
                  />
                  {areaValue && (
                    <button
                      onClick={() => setAreaValue('')}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs px-1.5 py-1 rounded-md"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Unit Dropdown */}
              <div className="sm:col-span-5 space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {t('selectUnit')}
                </label>
                <select
                  value={selectedUnit}
                  onChange={(e) => setSelectedUnit(e.target.value as LandUnit)}
                  className="w-full h-13 px-3 text-sm font-semibold rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DC143C] focus:border-transparent cursor-pointer"
                >
                  <optgroup label="Nepal Terai (तराई भेग)">
                    <option value="kattha">Kattha (कट्ठा)</option>
                    <option value="bigha">Bigha (बिघा)</option>
                    <option value="dhur">Dhur (धुर)</option>
                    <option value="kanwa">Kanwa (कनवा)</option>
                  </optgroup>
                  <optgroup label="International & Metric (वर्ग फिट / वर्ग मिटर)">
                    <option value="sqft">Square Feet (sq ft / ft²)</option>
                    <option value="sqm">Square Meter (sq m / m²)</option>
                    <option value="acre">Acre (एकर)</option>
                    <option value="hectare">Hectare (हेक्टर)</option>
                    <option value="sqyd">Square Yard (sq yd)</option>
                  </optgroup>
                  <optgroup label="Nepal Hill (पहाडी भेग)">
                    <option value="ropani">Ropani (रोपनी)</option>
                    <option value="aana">Aana (आना)</option>
                    <option value="paisa">Paisa (पैसा)</option>
                    <option value="daam">Daam (दाम)</option>
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Quick 1-Tap Unit Switcher Chips */}
            <div className="space-y-1.5 pt-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Quick Select Input Unit:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickUnitChips.map((chip) => {
                  const isSelected = inputMode === 'single' && selectedUnit === chip.id;
                  return (
                    <button
                      key={chip.id}
                      onClick={() => switchInputUnit(chip.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-[#DC143C] text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {language === 'ne' ? chip.labelNe : chip.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : inputMode === 'compound_terai' ? (
          /* 4-Tier Terai Compound Input Mode: Bigha - Kattha - Dhur - Kanwa (B-K-D-K) */
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#DC143C] dark:text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>B-K-D-K Input Mode (बिघा - कट्ठा - धुर - कनवा)</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                1B = 20K = 400D = 1600Kw
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[
                { key: 'bigha', labelEn: 'Bigha (बि)', labelNe: 'बिघा' },
                { key: 'kattha', labelEn: 'Kattha (क)', labelNe: 'कट्ठा' },
                { key: 'dhur', labelEn: 'Dhur (धु)', labelNe: 'धुर' },
                { key: 'kanwa', labelEn: 'Kanwa (क)', labelNe: 'कनवा' },
              ].map((f) => (
                <div key={f.key} className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase text-center block">
                    {language === 'ne' ? f.labelNe : f.labelEn}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={teraiCompound[f.key as keyof TeraiCompound] || ''}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setTeraiCompound((prev) => ({ ...prev, [f.key]: val }));
                    }}
                    placeholder="0"
                    className="w-full h-12 text-center font-mono font-bold text-lg rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DC143C]"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* 4-Tier Hill Compound Input Mode: Ropani - Aana - Paisa - Daam (R-A-P-D) */
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#003893] dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>R-A-P-D Input Mode (रोपनी - आना - पैसा - दाम)</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                1R = 16A = 64P = 256D
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[
                { key: 'ropani', labelEn: 'Ropani (रो)', labelNe: 'रोपनी' },
                { key: 'aana', labelEn: 'Aana (आ)', labelNe: 'आना' },
                { key: 'paisa', labelEn: 'Paisa (पै)', labelNe: 'पैसा' },
                { key: 'daam', labelEn: 'Daam (दा)', labelNe: 'दाम' },
              ].map((f) => (
                <div key={f.key} className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase text-center block">
                    {language === 'ne' ? f.labelNe : f.labelEn}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={hillCompound[f.key as keyof HillCompound] || ''}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setHillCompound((prev) => ({ ...prev, [f.key]: val }));
                    }}
                    placeholder="0"
                    className="w-full h-12 text-center font-mono font-bold text-lg rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#003893]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div className="pt-2 flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopyConversions}
            className="flex-1 min-h-[44px] py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied All' : t('copyAll')}</span>
          </button>

          <button
            onClick={handleOpenSummary}
            className="min-h-[44px] py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95"
          >
            <Share2 className="w-4 h-4 text-[#003893] dark:text-blue-400" />
            <span>{t('shareResults')}</span>
          </button>

          <button
            onClick={() => {
              transferToValuation(
                inputMode === 'single' ? parseFloat(areaValue) || 1 : currentTotalSqft,
                inputMode === 'single' ? selectedUnit : 'sqft'
              );
            }}
            className="flex-1 min-h-[44px] py-2 px-3 rounded-xl bg-[#DC143C] hover:bg-[#b51031] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-red-900/10 transition-colors active:scale-95"
          >
            <Calculator className="w-4 h-4" />
            <span>{t('sendToValuation')}</span>
          </button>
        </div>
      </div>

      {/* 🌟 1. HERO B-K-D-K FORMAT CARD (As requested: "and also in b-k-d-k format") */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-red-50 via-white to-red-100/50 dark:from-slate-800 dark:via-slate-850 dark:to-red-950/40 border-2 border-[#DC143C]/40 dark:border-red-900/60 shadow-md relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DC143C]" />
            <h3 className="text-xs sm:text-sm font-bold text-[#DC143C] dark:text-red-400 uppercase tracking-wider">
              {language === 'ne' ? 'तराई ढाँचा: बिघा - कट्ठा - धुर - कनवा' : 'Terai Format: B-K-D-K'}
            </h3>
          </div>
          <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded-lg bg-[#DC143C] text-white shadow-xs">
            {allConversions.teraiCompound.bigha}-{allConversions.teraiCompound.kattha}-{allConversions.teraiCompound.dhur}-{formatNumber(allConversions.teraiCompound.kanwa, 1, language)}
          </span>
        </div>

        {/* 4 Interactive B-K-D-K Tiles */}
        <div className="grid grid-cols-4 gap-2 text-center py-1">
          {/* Bigha */}
          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-red-200/80 dark:border-red-900/40 shadow-xs">
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
              {allConversions.teraiCompound.bigha}
            </div>
            <div className="text-[11px] font-bold text-[#DC143C] dark:text-red-400 mt-0.5">
              {language === 'ne' ? 'बिघा (B)' : 'Bigha (B)'}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">20 Kattha</div>
          </div>

          {/* Kattha */}
          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-red-200/80 dark:border-red-900/40 shadow-xs">
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
              {allConversions.teraiCompound.kattha}
            </div>
            <div className="text-[11px] font-bold text-[#DC143C] dark:text-red-400 mt-0.5">
              {language === 'ne' ? 'कट्ठा (K)' : 'Kattha (K)'}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">20 Dhur</div>
          </div>

          {/* Dhur */}
          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-red-200/80 dark:border-red-900/40 shadow-xs">
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
              {allConversions.teraiCompound.dhur}
            </div>
            <div className="text-[11px] font-bold text-[#DC143C] dark:text-red-400 mt-0.5">
              {language === 'ne' ? 'धुर (D)' : 'Dhur (D)'}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">4 Kanwa</div>
          </div>

          {/* Kanwa */}
          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-red-200/80 dark:border-red-900/40 shadow-xs">
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
              {formatNumber(allConversions.teraiCompound.kanwa, 2, language)}
            </div>
            <div className="text-[11px] font-bold text-[#DC143C] dark:text-red-400 mt-0.5">
              {language === 'ne' ? 'कनवा (K)' : 'Kanwa (K)'}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">45.56 sq ft</div>
          </div>
        </div>

        <div className="mt-2 text-center text-xs text-slate-600 dark:text-slate-300 font-medium">
          <span className="font-bold text-slate-900 dark:text-white">
            {allConversions.teraiCompound.bigha}
          </span> {language === 'ne' ? 'बिघा' : 'Bigha'},{' '}
          <span className="font-bold text-slate-900 dark:text-white">
            {allConversions.teraiCompound.kattha}
          </span> {language === 'ne' ? 'कट्ठा' : 'Kattha'},{' '}
          <span className="font-bold text-slate-900 dark:text-white">
            {allConversions.teraiCompound.dhur}
          </span> {language === 'ne' ? 'धुर' : 'Dhur'},{' '}
          <span className="font-bold text-slate-900 dark:text-white">
            {formatNumber(allConversions.teraiCompound.kanwa, 2, language)}
          </span> {language === 'ne' ? 'कनवा' : 'Kanwa'}
        </div>
      </div>

      {/* 🌟 2. HERO R-A-P-D FORMAT CARD (Hill Compound) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-blue-50 via-white to-blue-100/50 dark:from-slate-800 dark:via-slate-850 dark:to-blue-950/40 border-2 border-[#003893]/40 dark:border-blue-900/60 shadow-md relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#003893]" />
            <h3 className="text-xs sm:text-sm font-bold text-[#003893] dark:text-blue-400 uppercase tracking-wider">
              {language === 'ne' ? 'पहाडी ढाँचा: रोपनी - आना - पैसा - दाम' : 'Hill Format: R-A-P-D'}
            </h3>
          </div>
          <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded-lg bg-[#003893] text-white shadow-xs">
            {allConversions.hillCompound.ropani}-{allConversions.hillCompound.aana}-{allConversions.hillCompound.paisa}-{formatNumber(allConversions.hillCompound.daam, 1, language)}
          </span>
        </div>

        {/* 4 Interactive R-A-P-D Tiles */}
        <div className="grid grid-cols-4 gap-2 text-center py-1">
          {/* Ropani */}
          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-blue-900/40 shadow-xs">
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
              {allConversions.hillCompound.ropani}
            </div>
            <div className="text-[11px] font-bold text-[#003893] dark:text-blue-400 mt-0.5">
              {language === 'ne' ? 'रोपनी (R)' : 'Ropani (R)'}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">16 Aana</div>
          </div>

          {/* Aana */}
          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-blue-900/40 shadow-xs">
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
              {allConversions.hillCompound.aana}
            </div>
            <div className="text-[11px] font-bold text-[#003893] dark:text-blue-400 mt-0.5">
              {language === 'ne' ? 'आना (A)' : 'Aana (A)'}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">4 Paisa</div>
          </div>

          {/* Paisa */}
          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-blue-900/40 shadow-xs">
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
              {allConversions.hillCompound.paisa}
            </div>
            <div className="text-[11px] font-bold text-[#003893] dark:text-blue-400 mt-0.5">
              {language === 'ne' ? 'पैसा (P)' : 'Paisa (P)'}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">4 Daam</div>
          </div>

          {/* Daam */}
          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-blue-900/40 shadow-xs">
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
              {formatNumber(allConversions.hillCompound.daam, 2, language)}
            </div>
            <div className="text-[11px] font-bold text-[#003893] dark:text-blue-400 mt-0.5">
              {language === 'ne' ? 'दाम (D)' : 'Daam (D)'}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">21.39 sq ft</div>
          </div>
        </div>

        <div className="mt-2 text-center text-xs text-slate-600 dark:text-slate-300 font-medium">
          <span className="font-bold text-slate-900 dark:text-white">
            {allConversions.hillCompound.ropani}
          </span> {language === 'ne' ? 'रोपनी' : 'Ropani'},{' '}
          <span className="font-bold text-slate-900 dark:text-white">
            {allConversions.hillCompound.aana}
          </span> {language === 'ne' ? 'आना' : 'Aana'},{' '}
          <span className="font-bold text-slate-900 dark:text-white">
            {allConversions.hillCompound.paisa}
          </span> {language === 'ne' ? 'पैसा' : 'Paisa'},{' '}
          <span className="font-bold text-slate-900 dark:text-white">
            {formatNumber(allConversions.hillCompound.daam, 2, language)}
          </span> {language === 'ne' ? 'दाम' : 'Daam'}
        </div>
      </div>

      {/* 🌟 3. INSTANT ALL-UNITS QUICK DASHBOARD GRID (ft², Kattha, Bigha, Dhur, Kanwa, Aana, Ropani, sq m, Acre) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Grid3X3 className="w-3.5 h-3.5 text-[#DC143C]" />
            <span>Instant All-Units Summary</span>
          </h3>
          <span className="text-[11px] text-slate-500 font-mono">
            {formatNumber(currentTotalSqft, 2, language)} sq ft
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {/* 1. Square Feet (ft²) */}
          <div
            onClick={() => handleCopySingle(formatNumber(allConversions.sqft, precision, language), 'sq ft')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-[#DC143C] transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span className="font-bold text-[#003893] dark:text-blue-400">Square Feet (ft²)</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatNumber(allConversions.sqft, precision, language)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Base Unit (वर्ग फिट)</div>
          </div>

          {/* 2. Kattha */}
          <div
            onClick={() => handleCopySingle(formatNumber(allConversions.kattha, precision, language), 'Kattha')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-[#DC143C] transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span className="font-bold text-[#DC143C] dark:text-red-400">Kattha (कट्ठा)</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatNumber(allConversions.kattha, precision, language)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">3,645 sq ft</div>
          </div>

          {/* 3. Bigha */}
          <div
            onClick={() => handleCopySingle(formatNumber(allConversions.bigha, precision, language), 'Bigha')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-[#DC143C] transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span className="font-bold text-[#DC143C] dark:text-red-400">Bigha (बिघा)</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatNumber(allConversions.bigha, precision, language)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">72,900 sq ft</div>
          </div>

          {/* 4. Dhur */}
          <div
            onClick={() => handleCopySingle(formatNumber(allConversions.dhur, precision, language), 'Dhur')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-[#DC143C] transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span className="font-bold text-slate-700 dark:text-slate-300">Dhur (धुर)</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatNumber(allConversions.dhur, precision, language)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">182.25 sq ft</div>
          </div>

          {/* 5. Kanwa */}
          <div
            onClick={() => handleCopySingle(formatNumber(allConversions.kanwa, precision, language), 'Kanwa')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-[#DC143C] transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span className="font-bold text-slate-700 dark:text-slate-300">Kanwa (कनवा)</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatNumber(allConversions.kanwa, precision, language)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">45.56 sq ft (1/4 Dhur)</div>
          </div>

          {/* 6. Aana */}
          <div
            onClick={() => handleCopySingle(formatNumber(allConversions.aana, precision, language), 'Aana')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-[#003893] transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span className="font-bold text-[#003893] dark:text-blue-400">Aana (आना)</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatNumber(allConversions.aana, precision, language)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">342.25 sq ft</div>
          </div>

          {/* 7. Ropani */}
          <div
            onClick={() => handleCopySingle(formatNumber(allConversions.ropani, precision, language), 'Ropani')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-[#003893] transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span className="font-bold text-[#003893] dark:text-blue-400">Ropani (रोपनी)</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatNumber(allConversions.ropani, precision, language)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">5,476 sq ft</div>
          </div>

          {/* 8. Square Meter (m²) */}
          <div
            onClick={() => handleCopySingle(formatNumber(allConversions.sqm, precision, language), 'sq m')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-slate-400 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span className="font-bold text-slate-700 dark:text-slate-300">Square Meter (m²)</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatNumber(allConversions.sqm, precision, language)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">10.7639 sq ft</div>
          </div>

          {/* 9. Acre */}
          <div
            onClick={() => handleCopySingle(formatNumber(allConversions.acre, precision, language), 'Acre')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:border-slate-400 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span className="font-bold text-slate-700 dark:text-slate-300">Acre (एकर)</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatNumber(allConversions.acre, precision, language)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">43,560 sq ft</div>
          </div>
        </div>
      </div>

      {/* 🌟 4. COMPLETE SYSTEM BREAKDOWN TABLES */}
      <div className="space-y-3 pt-2">
        <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {t('allConversions')}
        </h3>

        {/* 1. Nepal Terai Units Table */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between">
            <span className="text-xs font-bold text-[#DC143C] dark:text-red-400 flex items-center gap-1.5">
              <span>{t('teraiUnits')}</span>
              <span className="text-[10px] font-normal text-slate-500">(B-K-D-K System)</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">1 Bigha = 72,900 sq ft</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50 text-xs">
            {[
              { id: 'bigha', name: language === 'ne' ? 'बिघा' : 'Bigha', val: allConversions.bigha, sub: '20 Kattha = 72,900 sq ft' },
              { id: 'kattha', name: language === 'ne' ? 'कट्ठा' : 'Kattha', val: allConversions.kattha, sub: '20 Dhur = 3,645 sq ft' },
              { id: 'dhur', name: language === 'ne' ? 'धुर' : 'Dhur', val: allConversions.dhur, sub: '4 Kanwa = 182.25 sq ft' },
              { id: 'kanwa', name: language === 'ne' ? 'कनवा' : 'Kanwa', val: allConversions.kanwa, sub: '45.5625 sq ft (1/4 Dhur)' },
            ].map((item) => (
              <div key={item.id} className="px-4 py-2.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{item.name}</div>
                  <div className="text-[10px] text-slate-500">{item.sub}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                    {formatNumber(item.val, precision, language)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Nepal Hill Units Table */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between">
            <span className="text-xs font-bold text-[#003893] dark:text-blue-400 flex items-center gap-1.5">
              <span>{t('hillUnits')}</span>
              <span className="text-[10px] font-normal text-slate-500">(R-A-P-D System)</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">1 Ropani = 5,476 sq ft</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50 text-xs">
            {[
              { id: 'ropani', name: language === 'ne' ? 'रोपनी' : 'Ropani', val: allConversions.ropani, sub: '16 Aana = 5,476 sq ft' },
              { id: 'aana', name: language === 'ne' ? 'आना' : 'Aana', val: allConversions.aana, sub: '4 Paisa = 342.25 sq ft' },
              { id: 'paisa', name: language === 'ne' ? 'पैसा' : 'Paisa', val: allConversions.paisa, sub: '4 Daam = 85.5625 sq ft' },
              { id: 'daam', name: language === 'ne' ? 'दाम' : 'Daam', val: allConversions.daam, sub: '21.3906 sq ft' },
            ].map((item) => (
              <div key={item.id} className="px-4 py-2.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{item.name}</div>
                  <div className="text-[10px] text-slate-500">{item.sub}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                    {formatNumber(item.val, precision, language)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. International & Metric Units Table */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {t('internationalUnits')}
            </span>
            <span className="text-[10px] text-slate-500 font-mono">ft², m², Acre, Hectare</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50 text-xs">
            {[
              { id: 'sqft', name: 'Square Feet (sq ft / ft²)', val: allConversions.sqft, sub: '1 sq ft = 1 ft²' },
              { id: 'sqm', name: 'Square Meter (sq m / m²)', val: allConversions.sqm, sub: '1 sq m = 10.7639 sq ft' },
              { id: 'sqyd', name: 'Square Yard (sq yd)', val: allConversions.sqyd, sub: '9 sq ft' },
              { id: 'acre', name: 'Acre (एकर)', val: allConversions.acre, sub: '43,560 sq ft' },
              { id: 'hectare', name: 'Hectare (हेक्टर)', val: allConversions.hectare, sub: '107,639 sq ft (10,000 sq m)' },
            ].map((item) => (
              <div key={item.id} className="px-4 py-2.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{item.name}</div>
                  <div className="text-[10px] text-slate-500">{item.sub}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                    {formatNumber(item.val, precision, language)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
