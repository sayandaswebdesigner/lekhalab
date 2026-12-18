import { formatINR, round2 } from './formatters.ts';

export type DepreciationMethod = 'SLM' | 'WDV';
export type ActBasis = 'COMPANIES_ACT' | 'INCOME_TAX';

export interface AssetPreset {
  id: string;
  label: string;
  usefulLifeYears: number;
  itWdvRate: number;
}

export const INDIAN_ASSET_PRESETS: AssetPreset[] = [
  { id: 'computers', label: 'Computers & Laptops', usefulLifeYears: 3, itWdvRate: 40 },
  { id: 'office_eq', label: 'Office Equipment', usefulLifeYears: 5, itWdvRate: 15 },
  { id: 'cars', label: 'Motor Cars', usefulLifeYears: 8, itWdvRate: 15 },
  { id: 'furniture', label: 'Furniture & Fittings', usefulLifeYears: 10, itWdvRate: 10 },
  { id: 'machinery', label: 'Plant & Machinery', usefulLifeYears: 15, itWdvRate: 15 },
];

export interface DepreciationInput {
  assetName: string;
  cost: number;
  salvageValue: number;
  years: number;
  method: DepreciationMethod;
  wdvRatePercent: number;
  lessThan180DaysYear1: boolean;
}

export interface DepreciationYearRow {
  year: number;
  opening: number;
  depreciation: number;
  closing: number;
  note: string;
}

export interface DepreciationResult {
  rows: DepreciationYearRow[];
  totalDepreciation: number;
  finalClosingValue: number;
  formulaText: string;
  workingNoteText: string;
}

export function calculateDepreciation(input: DepreciationInput): DepreciationResult {
  const cost = Math.max(0, input.cost);
  const years = Math.max(1, Math.min(30, Math.floor(input.years)));
  const salvage = input.method === 'SLM' ? Math.max(0, Math.min(cost, input.salvageValue)) : 0;
  const rows: DepreciationYearRow[] = [];

  if (input.method === 'SLM') {
    const rawAnnual = (cost - salvage) / years;
    const annual = round2(rawAnnual);
    let opening = round2(cost);
    let totalDep = 0;

    for (let y = 1; y <= years; y++) {
      const dep = y === years ? round2(opening - salvage) : Math.min(annual, round2(opening - salvage));
      const closing = round2(opening - dep);
      totalDep = round2(totalDep + dep);
      rows.push({
        year: y,
        opening,
        depreciation: dep,
        closing,
        note: y === years && dep !== annual ? 'Adjusted to match residual value' : 'Fixed annual charge',
      });
      opening = closing;
    }

    const formulaText = `Annual Depreciation = (Original Cost ${formatINR(cost)} − Residual Value ${formatINR(salvage)}) ÷ ${years} yrs = ${formatINR(annual, 2)}/yr`;
    const workingNoteText = [
      `WORKING NOTE — STRAIGHT LINE METHOD (SLM)`,
      `Asset: ${input.assetName}`,
      formulaText,
      '',
      ...rows.map(
        (r) => `Year ${r.year}: Opening ${formatINR(r.opening, 2)} | Dep ${formatINR(r.depreciation, 2)} | Closing ${formatINR(r.closing, 2)}`
      ),
      '',
      `Total Depreciation: ${formatINR(totalDep, 2)} | Closing Value: ${formatINR(rows[rows.length - 1]?.closing ?? 0, 2)}`,
    ].join('\n');

    return {
      rows,
      totalDepreciation: totalDep,
      finalClosingValue: rows[rows.length - 1]?.closing ?? 0,
      formulaText,
      workingNoteText,
    };
  }

  // WDV Method (Indian Income Tax Block / Reducing Balance)
  const rate = Math.max(0, Math.min(100, input.wdvRatePercent));
  let opening = round2(cost);
  let totalDep = 0;

  for (let y = 1; y <= years; y++) {
    const halfRuleApplied = y === 1 && input.lessThan180DaysYear1;
    const effectiveRate = halfRuleApplied ? rate / 2 : rate;
    const dep = round2((opening * effectiveRate) / 100);
    const closing = round2(opening - dep);
    totalDep = round2(totalDep + dep);
    rows.push({
      year: y,
      opening,
      depreciation: dep,
      closing,
      note: halfRuleApplied ? `Half rate @ ${effectiveRate}% (< 180 days rule)` : `@ ${effectiveRate}% on Opening WDV`,
    });
    opening = closing;
  }

  const formulaText = input.lessThan180DaysYear1
    ? `WDV Rate = ${rate}% p.a. (Year 1 @ ${rate / 2}% due to < 180 days Income Tax rule)`
    : `Annual Depreciation = Opening WDV × ${rate}%`;

  const workingNoteText = [
    `WORKING NOTE — WRITTEN DOWN VALUE (WDV) METHOD`,
    `Asset: ${input.assetName}`,
    formulaText,
    '',
    ...rows.map(
      (r) => `Year ${r.year}: Opening ${formatINR(r.opening, 2)} | Dep ${formatINR(r.depreciation, 2)} (${r.note}) | Closing ${formatINR(r.closing, 2)}`
    ),
    '',
    `Total Depreciation (${years} yrs): ${formatINR(totalDep, 2)} | Closing WDV: ${formatINR(rows[rows.length - 1]?.closing ?? 0, 2)}`,
  ].join('\n');

  return {
    rows,
    totalDepreciation: totalDep,
    finalClosingValue: rows[rows.length - 1]?.closing ?? 0,
    formulaText,
    workingNoteText,
  };
}
