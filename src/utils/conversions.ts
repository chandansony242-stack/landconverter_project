/**
 * Core mathematical engine for Nepalese and International land conversions.
 * Exact conversion standards according to Government of Nepal Department of Survey & Land Revenue.
 */

import {
  AllUnitsConversion,
  HillCompound,
  LandUnit,
  RateUnit,
  TeraiCompound,
} from '../types';

// Constants in Square Feet (sq ft)
export const SQFT_PER_ROPANI = 5476;
export const SQFT_PER_AANA = 342.25; // 5476 / 16
export const SQFT_PER_PAISA = 85.5625; // 342.25 / 4
export const SQFT_PER_DAAM = 21.390625; // 85.5625 / 4

export const SQFT_PER_BIGHA = 72900;
export const SQFT_PER_KATTHA = 3645; // 72900 / 20
export const SQFT_PER_DHUR = 182.25; // 3645 / 20
export const SQFT_PER_KANWA = 45.5625; // 182.25 / 4 (1/4 Dhur)

export const SQFT_PER_ACRE = 43560;
export const SQFT_PER_HECTARE = 107639;
export const SQFT_PER_SQYD = 9;
export const SQFT_PER_SQM = 10.7639;
export const SQFT_PER_SQFT = 1;

/**
 * Converts any single land unit to square feet (base unit)
 */
export function toSquareFeet(value: number, unit: LandUnit): number {
  if (value <= 0 || isNaN(value)) return 0;

  switch (unit) {
    case 'ropani':
      return value * SQFT_PER_ROPANI;
    case 'aana':
      return value * SQFT_PER_AANA;
    case 'paisa':
      return value * SQFT_PER_PAISA;
    case 'daam':
      return value * SQFT_PER_DAAM;

    case 'bigha':
      return value * SQFT_PER_BIGHA;
    case 'kattha':
      return value * SQFT_PER_KATTHA;
    case 'dhur':
      return value * SQFT_PER_DHUR;
    case 'kanwa':
      return value * SQFT_PER_KANWA;

    case 'sqft':
      return value * SQFT_PER_SQFT;
    case 'sqm':
      return value * SQFT_PER_SQM;
    case 'sqyd':
      return value * SQFT_PER_SQYD;
    case 'acre':
      return value * SQFT_PER_ACRE;
    case 'hectare':
      return value * SQFT_PER_HECTARE;
    default:
      return 0;
  }
}

/**
 * Converts a compound Hill measurement (Ropani-Aana-Paisa-Daam) to square feet
 */
export function hillCompoundToSqft(compound: HillCompound): number {
  const r = Math.max(0, compound.ropani || 0);
  const a = Math.max(0, compound.aana || 0);
  const p = Math.max(0, compound.paisa || 0);
  const d = Math.max(0, compound.daam || 0);

  return (
    r * SQFT_PER_ROPANI +
    a * SQFT_PER_AANA +
    p * SQFT_PER_PAISA +
    d * SQFT_PER_DAAM
  );
}

/**
 * Converts a compound Terai measurement (Bigha-Kattha-Dhur) to square feet
 */
export function teraiCompoundToSqft(compound: TeraiCompound): number {
  const b = Math.max(0, compound.bigha || 0);
  const k = Math.max(0, compound.kattha || 0);
  const d = Math.max(0, compound.dhur || 0);
  const kw = Math.max(0, compound.kanwa || 0);

  return (
    b * SQFT_PER_BIGHA +
    k * SQFT_PER_KATTHA +
    d * SQFT_PER_DHUR +
    kw * SQFT_PER_KANWA
  );
}

/**
 * Converts square feet into a standard Hill compound representation (Ropani-Aana-Paisa-Daam)
 */
export function sqftToHillCompound(sqft: number): HillCompound {
  if (sqft <= 0 || isNaN(sqft)) {
    return { ropani: 0, aana: 0, paisa: 0, daam: 0 };
  }

  const ropani = Math.floor(sqft / SQFT_PER_ROPANI);
  let rem = sqft - ropani * SQFT_PER_ROPANI;

  // Add small epsilon for floating-point inaccuracies
  const aana = Math.floor((rem + 1e-7) / SQFT_PER_AANA);
  rem = rem - aana * SQFT_PER_AANA;

  const paisa = Math.floor((rem + 1e-7) / SQFT_PER_PAISA);
  rem = rem - paisa * SQFT_PER_PAISA;

  const daam = Math.max(0, rem / SQFT_PER_DAAM);

  return { ropani, aana, paisa, daam };
}

/**
 * Converts square feet into a standard Terai 4-tier compound representation (Bigha-Kattha-Dhur-Kanwa: B-K-D-K)
 */
export function sqftToTeraiCompound(sqft: number): TeraiCompound {
  if (sqft <= 0 || isNaN(sqft)) {
    return { bigha: 0, kattha: 0, dhur: 0, kanwa: 0 };
  }

  const bigha = Math.floor(sqft / SQFT_PER_BIGHA);
  let rem = sqft - bigha * SQFT_PER_BIGHA;

  const kattha = Math.floor((rem + 1e-7) / SQFT_PER_KATTHA);
  rem = rem - kattha * SQFT_PER_KATTHA;

  const dhur = Math.floor((rem + 1e-7) / SQFT_PER_DHUR);
  rem = rem - dhur * SQFT_PER_DHUR;

  const kanwa = Math.max(0, rem / SQFT_PER_KANWA);

  return { bigha, kattha, dhur, kanwa };
}

/**
 * Converts a given square footage into every single supported unit + compounds
 */
export function sqftToAllUnits(sqft: number): AllUnitsConversion {
  const safeSqft = Math.max(0, isNaN(sqft) ? 0 : sqft);

  return {
    sqft: safeSqft,
    sqm: safeSqft / SQFT_PER_SQM,
    sqyd: safeSqft / SQFT_PER_SQYD,
    acre: safeSqft / SQFT_PER_ACRE,
    hectare: safeSqft / SQFT_PER_HECTARE,

    ropani: safeSqft / SQFT_PER_ROPANI,
    aana: safeSqft / SQFT_PER_AANA,
    paisa: safeSqft / SQFT_PER_PAISA,
    daam: safeSqft / SQFT_PER_DAAM,

    bigha: safeSqft / SQFT_PER_BIGHA,
    kattha: safeSqft / SQFT_PER_KATTHA,
    dhur: safeSqft / SQFT_PER_DHUR,
    kanwa: safeSqft / SQFT_PER_KANWA,

    hillCompound: sqftToHillCompound(safeSqft),
    teraiCompound: sqftToTeraiCompound(safeSqft),
  };
}

/**
 * Rate unit to sqft conversion factor
 */
export function getSqftPerRateUnit(rateUnit: RateUnit): number {
  switch (rateUnit) {
    case 'per_ropani':
      return SQFT_PER_ROPANI;
    case 'per_aana':
      return SQFT_PER_AANA;
    case 'per_paisa':
      return SQFT_PER_PAISA;
    case 'per_bigha':
      return SQFT_PER_BIGHA;
    case 'per_kattha':
      return SQFT_PER_KATTHA;
    case 'per_dhur':
      return SQFT_PER_DHUR;
    case 'per_sqft':
      return SQFT_PER_SQFT;
    case 'per_sqm':
      return SQFT_PER_SQM;
    default:
      return SQFT_PER_ROPANI;
  }
}

/**
 * Calculates total land value
 * Total Value = Area (in rate units) * Rate
 */
export function calculateLandValue(
  area: number,
  areaUnit: LandUnit,
  rate: number,
  rateUnit: RateUnit
): number {
  if (area <= 0 || rate <= 0 || isNaN(area) || isNaN(rate)) return 0;

  const totalSqft = toSquareFeet(area, areaUnit);
  const sqftPerRateUnit = getSqftPerRateUnit(rateUnit);
  const quantityInRateUnits = totalSqft / sqftPerRateUnit;

  return quantityInRateUnits * rate;
}

/**
 * Calculates compound Hill land value
 */
export function calculateCompoundHillValue(
  compound: HillCompound,
  rate: number,
  rateUnit: RateUnit
): number {
  const totalSqft = hillCompoundToSqft(compound);
  const sqftPerRateUnit = getSqftPerRateUnit(rateUnit);
  return (totalSqft / sqftPerRateUnit) * rate;
}

/**
 * Calculates compound Terai land value
 */
export function calculateCompoundTeraiValue(
  compound: TeraiCompound,
  rate: number,
  rateUnit: RateUnit
): number {
  const totalSqft = teraiCompoundToSqft(compound);
  const sqftPerRateUnit = getSqftPerRateUnit(rateUnit);
  return (totalSqft / sqftPerRateUnit) * rate;
}

/**
 * Calculates purchasable land for a given budget and rate
 * Purchasable Units = Budget / Rate
 */
export function calculatePurchasableLand(
  budget: number,
  rate: number,
  rateUnit: RateUnit
): { purchasableSqft: number; conversions: AllUnitsConversion } {
  if (budget <= 0 || rate <= 0 || isNaN(budget) || isNaN(rate)) {
    return { purchasableSqft: 0, conversions: sqftToAllUnits(0) };
  }

  const quantityInRateUnits = budget / rate;
  const sqftPerRateUnit = getSqftPerRateUnit(rateUnit);
  const purchasableSqft = quantityInRateUnits * sqftPerRateUnit;

  return {
    purchasableSqft,
    conversions: sqftToAllUnits(purchasableSqft),
  };
}

/**
 * Metadata for all units
 */
export interface UnitMeta {
  id: LandUnit;
  group: 'hill' | 'terai' | 'international';
  nameEn: string;
  nameNe: string;
  symbolEn: string;
  symbolNe: string;
  sqftEquivalent: number;
  officialDescEn: string;
  officialDescNe: string;
}

export const UNIT_DEFINITIONS: Record<LandUnit, UnitMeta> = {
  ropani: {
    id: 'ropani',
    group: 'hill',
    nameEn: 'Ropani',
    nameNe: 'रोपनी',
    symbolEn: 'Ropani',
    symbolNe: 'रोपनी',
    sqftEquivalent: SQFT_PER_ROPANI,
    officialDescEn: '1 Ropani = 16 Aana = 5,476 sq ft (Hill Nepal)',
    officialDescNe: '१ रोपनी = १६ आना = ५४७६ वर्ग फिट',
  },
  aana: {
    id: 'aana',
    group: 'hill',
    nameEn: 'Aana',
    nameNe: 'आना',
    symbolEn: 'Aana',
    symbolNe: 'आना',
    sqftEquivalent: SQFT_PER_AANA,
    officialDescEn: '1 Aana = 4 Paisa = 342.25 sq ft',
    officialDescNe: '१ आना = ४ पैसा = ३४२.२५ वर्ग फिट',
  },
  paisa: {
    id: 'paisa',
    group: 'hill',
    nameEn: 'Paisa',
    nameNe: 'पैसा',
    symbolEn: 'Paisa',
    symbolNe: 'पैसा',
    sqftEquivalent: SQFT_PER_PAISA,
    officialDescEn: '1 Paisa = 4 Daam = 85.56 sq ft',
    officialDescNe: '१ पैसा = ४ दाम = ८५.५६ वर्ग फिट',
  },
  daam: {
    id: 'daam',
    group: 'hill',
    nameEn: 'Daam',
    nameNe: 'दाम',
    symbolEn: 'Daam',
    symbolNe: 'दाम',
    sqftEquivalent: SQFT_PER_DAAM,
    officialDescEn: '1 Daam = 21.39 sq ft (Base Hill Unit)',
    officialDescNe: '१ दाम = २१.३९ वर्ग फिट',
  },

  bigha: {
    id: 'bigha',
    group: 'terai',
    nameEn: 'Bigha',
    nameNe: 'बिघा',
    symbolEn: 'Bigha',
    symbolNe: 'बिघा',
    sqftEquivalent: SQFT_PER_BIGHA,
    officialDescEn: '1 Bigha = 20 Kattha = 72,900 sq ft (Terai Nepal)',
    officialDescNe: '१ बिघा = २० कट्ठा = ७२,९०० वर्ग फिट',
  },
  kattha: {
    id: 'kattha',
    group: 'terai',
    nameEn: 'Kattha',
    nameNe: 'कट्ठा',
    symbolEn: 'Kattha',
    symbolNe: 'कट्ठा',
    sqftEquivalent: SQFT_PER_KATTHA,
    officialDescEn: '1 Kattha = 20 Dhur = 3,645 sq ft',
    officialDescNe: '१ कट्ठा = २० धुर = ३,६४५ वर्ग फिट',
  },
  dhur: {
    id: 'dhur',
    group: 'terai',
    nameEn: 'Dhur',
    nameNe: 'धुर',
    symbolEn: 'Dhur',
    symbolNe: 'धुर',
    sqftEquivalent: SQFT_PER_DHUR,
    officialDescEn: '1 Dhur = 4 Kanwa = 182.25 sq ft',
    officialDescNe: '१ धुर = ४ कनवा = १८२.२५ वर्ग फिट',
  },
  kanwa: {
    id: 'kanwa',
    group: 'terai',
    nameEn: 'Kanwa',
    nameNe: 'कनवा',
    symbolEn: 'Kanwa',
    symbolNe: 'कनवा',
    sqftEquivalent: SQFT_PER_KANWA,
    officialDescEn: '1 Kanwa = 45.5625 sq ft (1/4 Dhur)',
    officialDescNe: '१ कनवा = ४५.५६२५ वर्ग फिट (१/४ धुर)',
  },

  sqft: {
    id: 'sqft',
    group: 'international',
    nameEn: 'Square Feet',
    nameNe: 'वर्ग फिट',
    symbolEn: 'sq ft',
    symbolNe: 'वर्ग फिट',
    sqftEquivalent: 1,
    officialDescEn: 'Standard Square Feet (ft²)',
    officialDescNe: 'मानक वर्ग फिट (ft²)',
  },
  sqm: {
    id: 'sqm',
    group: 'international',
    nameEn: 'Square Meter',
    nameNe: 'वर्ग मिटर',
    symbolEn: 'sq m',
    symbolNe: 'वर्ग मिटर',
    sqftEquivalent: SQFT_PER_SQM,
    officialDescEn: '1 sq m = 10.7639 sq ft',
    officialDescNe: '१ वर्ग मिटर = १०.७६३९ वर्ग फिट',
  },
  sqyd: {
    id: 'sqyd',
    group: 'international',
    nameEn: 'Square Yard',
    nameNe: 'वर्ग गज',
    symbolEn: 'sq yd',
    symbolNe: 'वर्ग गज',
    sqftEquivalent: SQFT_PER_SQYD,
    officialDescEn: '1 sq yd = 9 sq ft',
    officialDescNe: '१ वर्ग गज = ९ वर्ग फिट',
  },
  acre: {
    id: 'acre',
    group: 'international',
    nameEn: 'Acre',
    nameNe: 'एकर',
    symbolEn: 'Acre',
    symbolNe: 'एकर',
    sqftEquivalent: SQFT_PER_ACRE,
    officialDescEn: '1 Acre = 43,560 sq ft',
    officialDescNe: '१ एकर = ४३,५६० वर्ग फिट',
  },
  hectare: {
    id: 'hectare',
    group: 'international',
    nameEn: 'Hectare',
    nameNe: 'हेक्टर',
    symbolEn: 'Hectare',
    symbolNe: 'हेक्टर',
    sqftEquivalent: SQFT_PER_HECTARE,
    officialDescEn: '1 Hectare = 107,639 sq ft (10,000 sq m)',
    officialDescNe: '१ हेक्टर = १०७,६३९ वर्ग फिट',
  },
};

export const RATE_UNIT_LABELS: Record<
  RateUnit,
  { en: string; ne: string; shortEn: string; shortNe: string }
> = {
  per_ropani: {
    en: 'Per Ropani',
    ne: 'प्रति रोपनी',
    shortEn: '/ Ropani',
    shortNe: '/ रोपनी',
  },
  per_aana: {
    en: 'Per Aana',
    ne: 'प्रति आना',
    shortEn: '/ Aana',
    shortNe: '/ आना',
  },
  per_paisa: {
    en: 'Per Paisa',
    ne: 'प्रति पैसा',
    shortEn: '/ Paisa',
    shortNe: '/ पैसा',
  },
  per_bigha: {
    en: 'Per Bigha',
    ne: 'प्रति बिघा',
    shortEn: '/ Bigha',
    shortNe: '/ बिघा',
  },
  per_kattha: {
    en: 'Per Kattha',
    ne: 'प्रति कट्ठा',
    shortEn: '/ Kattha',
    shortNe: '/ कट्ठा',
  },
  per_dhur: {
    en: 'Per Dhur',
    ne: 'प्रति धुर',
    shortEn: '/ Dhur',
    shortNe: '/ धुर',
  },
  per_sqft: {
    en: 'Per Square Foot',
    ne: 'प्रति वर्ग फिट',
    shortEn: '/ sq ft',
    shortNe: '/ वर्ग फिट',
  },
  per_sqm: {
    en: 'Per Square Meter',
    ne: 'प्रति वर्ग मिटर',
    shortEn: '/ sq m',
    shortNe: '/ वर्ग मिटर',
  },
};
