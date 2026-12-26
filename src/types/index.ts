/**
 * Types and interfaces for Nepal Land Converter & Valuation
 */

export type HillUnit = 'ropani' | 'aana' | 'paisa' | 'daam';
export type TeraiUnit = 'bigha' | 'kattha' | 'dhur' | 'kanwa';
export type InternationalUnit = 'sqft' | 'sqm' | 'sqyd' | 'acre' | 'hectare';

export type LandUnit = HillUnit | TeraiUnit | InternationalUnit;

export type RateUnit =
  | 'per_ropani'
  | 'per_aana'
  | 'per_paisa'
  | 'per_bigha'
  | 'per_kattha'
  | 'per_dhur'
  | 'per_sqft'
  | 'per_sqm';

export interface HillCompound {
  ropani: number;
  aana: number;
  paisa: number;
  daam: number;
}

export interface TeraiCompound {
  bigha: number;
  kattha: number;
  dhur: number;
  kanwa: number;
}

export interface AllUnitsConversion {
  sqft: number;
  sqm: number;
  sqyd: number;
  acre: number;
  hectare: number;
  // Hill individual
  ropani: number;
  aana: number;
  paisa: number;
  daam: number;
  // Terai individual
  bigha: number;
  kattha: number;
  dhur: number;
  kanwa: number;
  // Compound breakdowns
  hillCompound: HillCompound;
  teraiCompound: TeraiCompound;
}

export interface HistoryRecord {
  id: string;
  timestamp: number;
  type: 'converter' | 'valuation' | 'budget';
  title?: string;
  notes?: string;
  // Input fields
  inputArea?: number;
  inputUnit?: LandUnit | 'compound_hill' | 'compound_terai';
  compoundHillInput?: HillCompound;
  compoundTeraiInput?: TeraiCompound;
  rate?: number;
  rateUnit?: RateUnit;
  budget?: number;
  // Output fields
  totalValue?: number;
  totalSqft?: number;
  purchasableSqft?: number;
}

export type AppTab = 'converter' | 'valuation' | 'budget' | 'history' | 'settings';

export type Language = 'en' | 'ne';
