/**
 * Number and currency formatters for Nepalese and International notation.
 * Includes South Asian comma placement (Lakhs/Crores), Devanagari digits, and in-words representations.
 */

import { Language } from '../types';

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

/**
 * Converts Western digits 0-9 into Nepali Devanagari digits ०-९
 */
export function toDevanagariDigits(strOrNum: string | number): string {
  const str = String(strOrNum);
  return str.replace(/\d/g, (d) => DEVANAGARI_DIGITS[parseInt(d, 10)]);
}

/**
 * Formats a number with user's selected precision, trimming trailing zeroes cleanly.
 */
export function formatNumber(
  val: number,
  precision: number = 4,
  lang: Language = 'en'
): string {
  if (isNaN(val) || val === null || val === undefined) return '0';

  // If integer
  if (Number.isInteger(val)) {
    const formatted = val.toLocaleString('en-US');
    return lang === 'ne' ? toDevanagariDigits(formatted) : formatted;
  }

  // Format to precision
  const fixed = val.toFixed(precision);
  // Remove unnecessary trailing zeroes after decimal
  const trimmed = fixed.replace(/\.?0+$/, '');

  // Add thousand separators to integer part
  const parts = trimmed.split('.');
  const integerPart = parseInt(parts[0], 10).toLocaleString('en-US');
  const result = parts.length > 1 ? `${integerPart}.${parts[1]}` : integerPart;

  return lang === 'ne' ? toDevanagariDigits(result) : result;
}

/**
 * South Asian Numbering System Formatter (e.g., 12,34,56,789)
 */
export function formatSouthAsianNumber(val: number): string {
  if (isNaN(val) || val === null || val === undefined) return '0';

  const parts = Math.floor(Math.abs(val)).toString().split('');
  if (parts.length <= 3) {
    return Math.floor(val).toString();
  }

  // Last 3 digits
  const lastThree = parts.splice(-3).join('');
  const remaining = parts.join('');

  // Group in pairs of 2
  const groupedRemaining = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  const sign = val < 0 ? '-' : '';

  return `${sign}${groupedRemaining},${lastThree}`;
}

/**
 * Formats currency in Nepalese Rupee (NPR) with South Asian grouping and readable Lakh/Crore suffix
 */
export function formatNPR(
  amount: number,
  lang: Language = 'en',
  includeDenomination: boolean = true
): { formatted: string; denomination: string; inWords: string } {
  if (isNaN(amount) || amount <= 0) {
    const zero = lang === 'ne' ? 'रू ०' : 'NPR 0';
    return { formatted: zero, denomination: '', inWords: lang === 'ne' ? 'शून्य रुपैयाँ' : 'Zero Rupees' };
  }

  const rounded = Math.round(amount);
  const southAsianStr = formatSouthAsianNumber(rounded);
  const prefix = lang === 'ne' ? 'रू ' : 'NPR ';
  const baseFormatted = `${prefix}${lang === 'ne' ? toDevanagariDigits(southAsianStr) : southAsianStr}`;

  // Denomination tag (Lakh, Crore, Arab)
  let denomEn = '';
  let denomNe = '';

  if (rounded >= 1000000000) {
    // Arab
    const arabVal = (rounded / 1000000000).toFixed(2).replace(/\.?0+$/, '');
    denomEn = `(${arabVal} Arab)`;
    denomNe = `(${toDevanagariDigits(arabVal)} अरब)`;
  } else if (rounded >= 10000000) {
    // Crore
    const croreVal = (rounded / 10000000).toFixed(2).replace(/\.?0+$/, '');
    denomEn = `(${croreVal} Crore)`;
    denomNe = `(${toDevanagariDigits(croreVal)} करोड)`;
  } else if (rounded >= 100000) {
    // Lakh
    const lakhVal = (rounded / 100000).toFixed(2).replace(/\.?0+$/, '');
    denomEn = `(${lakhVal} Lakh)`;
    denomNe = `(${toDevanagariDigits(lakhVal)} लाख)`;
  } else if (rounded >= 1000) {
    const thousandVal = (rounded / 1000).toFixed(1).replace(/\.?0+$/, '');
    denomEn = `(${thousandVal} Thousand)`;
    denomNe = `(${toDevanagariDigits(thousandVal)} हजार)`;
  }

  const denomination = lang === 'ne' ? denomNe : denomEn;
  const inWords = getNepaliWords(rounded, lang);

  return {
    formatted: includeDenomination && denomination ? `${baseFormatted} ${denomination}` : baseFormatted,
    denomination,
    inWords,
  };
}

/**
 * Express amount in words (Lakhs / Crores)
 */
function getNepaliWords(val: number, lang: Language): string {
  if (val <= 0) return lang === 'ne' ? 'शून्य' : 'Zero';

  const arab = Math.floor(val / 1000000000);
  let rem = val % 1000000000;

  const crore = Math.floor(rem / 10000000);
  rem = rem % 10000000;

  const lakh = Math.floor(rem / 100000);
  rem = rem % 100000;

  const thousand = Math.floor(rem / 1000);
  rem = rem % 1000;

  const partsEn: string[] = [];
  const partsNe: string[] = [];

  if (arab > 0) {
    partsEn.push(`${arab} Arab`);
    partsNe.push(`${toDevanagariDigits(arab)} अरब`);
  }
  if (crore > 0) {
    partsEn.push(`${crore} Crore`);
    partsNe.push(`${toDevanagariDigits(crore)} करोड`);
  }
  if (lakh > 0) {
    partsEn.push(`${lakh} Lakh`);
    partsNe.push(`${toDevanagariDigits(lakh)} लाख`);
  }
  if (thousand > 0) {
    partsEn.push(`${thousand} Thousand`);
    partsNe.push(`${toDevanagariDigits(thousand)} हजार`);
  }
  if (rem > 0) {
    partsEn.push(`${rem}`);
    partsNe.push(`${toDevanagariDigits(rem)}`);
  }

  return lang === 'ne'
    ? `${partsNe.join(' ')} रुपैयाँ`
    : `${partsEn.join(' ')} Rupees`;
}

/**
 * Format date for history records
 */
export function formatRecordDate(timestamp: number, lang: Language = 'en'): string {
  const date = new Date(timestamp);
  const options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  const str = date.toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-US', options);
  return lang === 'ne' ? toDevanagariDigits(str) : str;
}
