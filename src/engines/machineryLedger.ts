import { formatINR, round2 } from './formatters.ts';

export type LedgerMethod = 'SLM' | 'WDV';
export type FiscalCycle = 'APR_MAR' | 'JAN_DEC';

export interface MachineAssetInput {
  id: string;
  label: string;
  purchaseDate: string; // YYYY-MM-DD
  cost: number;
  sold: boolean;
  saleDate: string; // YYYY-MM-DD
  saleProceeds: number;
}

export interface MachineryLedgerInput {
  method: LedgerMethod;
  ratePercent: number;
  fiscalCycle: FiscalCycle;
  assets: MachineAssetInput[];
}

export interface LedgerEntryRow {
  date: string;
  particulars: string;
  amount: number;
}

export interface YearLedgerBlock {
  fyLabel: string;
  drEntries: LedgerEntryRow[];
  crEntries: LedgerEntryRow[];
  drTotal: number;
  crTotal: number;
  closingBalances: { label: string; amount: number }[];
}

export interface AssetSaleWorkingNote {
  label: string;
  purchaseDate: string;
  cost: number;
  saleDate?: string;
  saleProceeds?: number;
  bookValueAtSale?: number;
  profitOrLoss?: number; // > 0 profit, < 0 loss
  steps: string[];
}

export interface MachineryLedgerResult {
  years: YearLedgerBlock[];
  assetNotes: AssetSaleWorkingNote[];
  workingNoteText: string;
}

function parseIsoDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo, d));
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

function formatShortDate(dt: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${d} ${months[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
}

/**
 * Standard Indian exam pro-rata month count between two dates (inclusive when purchase is on 1st or sale is at month-end).
 * Counts whole calendar months overlapped in the active financial year slice.
 */
function countProRataMonths(startDt: Date, endDt: Date): number {
  if (endDt.getTime() < startDt.getTime()) return 0;
  const startMonthIndex = startDt.getUTCFullYear() * 12 + startDt.getUTCMonth();
  const endMonthIndex = endDt.getUTCFullYear() * 12 + endDt.getUTCMonth();
  let months = endMonthIndex - startMonthIndex;
  // If started in first half of month (day <= 15), include start month; if ended in second half (day >= 16), include end month
  const startInFirstHalf = startDt.getUTCDate() <= 15;
  const endInSecondHalf = endDt.getUTCDate() >= 15;
  if (startMonthIndex === endMonthIndex) {
    return startDt.getUTCDate() <= 10 && endDt.getUTCDate() >= 20 ? 1 : 0;
  }
  if (startInFirstHalf) months += 1;
  if (!endInSecondHalf) months -= 1;
  // Re-anchor cleanly using month boundaries when exact 1st / last day used
  const exactMonths = (endMonthIndex - startMonthIndex) + (startDt.getUTCDate() <= 15 && endDt.getUTCDate() >= 15 ? 1 : 0);
  void months;
  return Math.max(0, Math.min(12, exactMonths));
}

interface FyWindow {
  label: string;
  start: Date;
  end: Date;
}

function getFyWindowForYear(fyStartYear: number, cycle: FiscalCycle): FyWindow {
  if (cycle === 'APR_MAR') {
    return {
      label: `FY ${fyStartYear}-${String((fyStartYear + 1) % 100).padStart(2, '0')}`,
      start: new Date(Date.UTC(fyStartYear, 3, 1)),
      end: new Date(Date.UTC(fyStartYear + 1, 2, 31)),
    };
  }
  return {
    label: `CY ${fyStartYear}`,
    start: new Date(Date.UTC(fyStartYear, 0, 1)),
    end: new Date(Date.UTC(fyStartYear, 11, 31)),
  };
}

function getFyStartYear(dt: Date, cycle: FiscalCycle): number {
  const y = dt.getUTCFullYear();
  if (cycle === 'JAN_DEC') return y;
  return dt.getUTCMonth() >= 3 ? y : y - 1;
}

export function calculateMachineryLedger(input: MachineryLedgerInput): MachineryLedgerResult {
  const rate = Math.max(0, Math.min(100, input.ratePercent));
  const parsedAssets = input.assets
    .map((a) => ({
      ...a,
      pDate: parseIsoDate(a.purchaseDate),
      sDate: a.sold ? parseIsoDate(a.saleDate) : null,
      cost: round2(Math.max(0, a.cost)),
      saleProceeds: round2(Math.max(0, a.saleProceeds)),
    }))
    .filter((a) => a.pDate !== null && a.cost > 0);

  if (parsedAssets.length === 0) {
    return { years: [], assetNotes: [], workingNoteText: 'Add at least one valid machine to generate the ledger.' };
  }

  let minFyStart = Infinity;
  let maxFyStart = -Infinity;
  for (const a of parsedAssets) {
    const pFy = getFyStartYear(a.pDate!, input.fiscalCycle);
    minFyStart = Math.min(minFyStart, pFy);
    maxFyStart = Math.max(maxFyStart, pFy);
    if (a.sDate && a.sDate.getTime() >= a.pDate!.getTime()) {
      const sFy = getFyStartYear(a.sDate, input.fiscalCycle);
      maxFyStart = Math.max(maxFyStart, sFy);
    }
  }
  // Show at least 2 financial years when no future sale spans >= 2 years
  if (maxFyStart === minFyStart) {
    maxFyStart = minFyStart + 1;
  }
  // Cap horizon at 8 years to keep ledger readable
  maxFyStart = Math.min(maxFyStart, minFyStart + 7);

  // Track book value per asset
  const wdvByAsset = new Map<string, number>();
  const assetNotesMap = new Map<string, AssetSaleWorkingNote>();
  for (const a of parsedAssets) {
    wdvByAsset.set(a.id, a.cost);
    assetNotesMap.set(a.id, {
      label: a.label,
      purchaseDate: formatShortDate(a.pDate!),
      cost: a.cost,
      steps: [`Purchased on ${formatShortDate(a.pDate!)} for ${formatINR(a.cost, 2)}.`],
    });
  }

  const yearBlocks: YearLedgerBlock[] = [];

  for (let fyYear = minFyStart; fyYear <= maxFyStart; fyYear++) {
    const fy = getFyWindowForYear(fyYear, input.fiscalCycle);
    const drEntries: LedgerEntryRow[] = [];
    const crEntries: LedgerEntryRow[] = [];

    // 1. Opening Balance b/d (assets purchased BEFORE this FY and still held at fy.start)
    let openingTotal = 0;
    const openingBreakdown: string[] = [];
    for (const a of parsedAssets) {
      const pTime = a.pDate!.getTime();
      const soldBeforeStart = a.sDate !== null && a.sDate.getTime() < fy.start.getTime();
      if (pTime < fy.start.getTime() && !soldBeforeStart) {
        const bv = wdvByAsset.get(a.id) ?? 0;
        if (bv > 0) {
          openingTotal = round2(openingTotal + bv);
          openingBreakdown.push(`${a.label}: ${formatINR(bv)}`);
        }
      }
    }
    if (openingTotal > 0) {
      drEntries.push({
        date: formatShortDate(fy.start),
        particulars: `To Balance b/d (${openingBreakdown.join(', ')})`,
        amount: openingTotal,
      });
    }

    // 2. Purchases during this FY
    for (const a of parsedAssets) {
      const pTime = a.pDate!.getTime();
      if (pTime >= fy.start.getTime() && pTime <= fy.end.getTime()) {
        drEntries.push({
          date: formatShortDate(a.pDate!),
          particulars: `To Bank A/c (${a.label} Purchase)`,
          amount: a.cost,
        });
      }
    }

    // 3. Sales during this FY + depreciation on sold machines
    const closingBalances: { label: string; amount: number }[] = [];
    let yearEndRegularDep = 0;
    const yearEndDepParts: string[] = [];

    for (const a of parsedAssets) {
      const pTime = a.pDate!.getTime();
      if (pTime > fy.end.getTime()) continue;
      const soldBeforeStart = a.sDate !== null && a.sDate.getTime() < fy.start.getTime();
      if (soldBeforeStart) continue;

      const currentBv = wdvByAsset.get(a.id) ?? 0;
      const effectiveStart = pTime > fy.start.getTime() ? a.pDate! : fy.start;
      const soldThisYear = a.sDate !== null && a.sDate.getTime() >= fy.start.getTime() && a.sDate.getTime() <= fy.end.getTime();

      if (soldThisYear) {
        const months = countProRataMonths(effectiveStart, a.sDate!);
        const depBase = input.method === 'SLM' ? a.cost : currentBv;
        const depAmt = round2(Math.min(currentBv, (depBase * rate * months) / (100 * 12)));
        const bvAtSale = round2(currentBv - depAmt);
        const diff = round2(a.saleProceeds - bvAtSale);

        const sStr = formatShortDate(a.sDate!);
        if (depAmt > 0) {
          crEntries.push({
            date: sStr,
            particulars: `By Depreciation A/c (${a.label}, ${months}m)`,
            amount: depAmt,
          });
        }
        crEntries.push({
          date: sStr,
          particulars: `By Bank A/c (${a.label} Sold)`,
          amount: a.saleProceeds,
        });
        if (diff > 0) {
          drEntries.push({
            date: sStr,
            particulars: `To Statement of P&L (Profit on ${a.label} Sale)`,
            amount: diff,
          });
        } else if (diff < 0) {
          crEntries.push({
            date: sStr,
            particulars: `By Statement of P&L (Loss on ${a.label} Sale)`,
            amount: Math.abs(diff),
          });
        }

        const note = assetNotesMap.get(a.id)!;
        note.saleDate = sStr;
        note.saleProceeds = a.saleProceeds;
        note.bookValueAtSale = bvAtSale;
        note.profitOrLoss = diff;
        note.steps.push(
          `${fy.label}: Opening ${formatINR(currentBv, 2)} − Dep for ${months}m (${formatINR(depAmt, 2)}) = Book Value on ${sStr}: ${formatINR(bvAtSale, 2)}.`,
          `Sold for ${formatINR(a.saleProceeds, 2)} → ${diff >= 0 ? `Profit of ${formatINR(diff, 2)}` : `Loss of ${formatINR(Math.abs(diff), 2)}`}.`
        );
        wdvByAsset.set(a.id, 0);
      } else {
        // Still held at end of FY
        const months = countProRataMonths(effectiveStart, fy.end);
        const depBase = input.method === 'SLM' ? a.cost : currentBv;
        const depAmt = round2(Math.min(currentBv, (depBase * rate * months) / (100 * 12)));
        const closingBv = round2(currentBv - depAmt);
        yearEndRegularDep = round2(yearEndRegularDep + depAmt);
        if (depAmt > 0) {
          yearEndDepParts.push(`${a.label} ${months}m: ${formatINR(depAmt)}`);
        }
        if (closingBv > 0) {
          closingBalances.push({ label: a.label, amount: closingBv });
        }
        wdvByAsset.set(a.id, closingBv);
        assetNotesMap.get(a.id)!.steps.push(
          `${fy.label}: Dep (${months}m) = ${formatINR(depAmt, 2)} → Closing WDV ${formatINR(closingBv, 2)}.`
        );
      }
    }

    const fyEndStr = formatShortDate(fy.end);
    if (yearEndRegularDep > 0) {
      crEntries.push({
        date: fyEndStr,
        particulars: `By Depreciation A/c (${yearEndDepParts.join('; ')})`,
        amount: yearEndRegularDep,
      });
    }

    const totalClosing = round2(closingBalances.reduce((s, b) => s + b.amount, 0));
    if (totalClosing > 0) {
      const balBreakdown = closingBalances.map((b) => `${b.label}: ${formatINR(b.amount)}`).join(', ');
      crEntries.push({
        date: fyEndStr,
        particulars: `By Balance c/d (${balBreakdown})`,
        amount: totalClosing,
      });
    }

    const drTotal = round2(drEntries.reduce((s, r) => s + r.amount, 0));
    const crTotal = round2(crEntries.reduce((s, r) => s + r.amount, 0));

    if (drEntries.length > 0 || crEntries.length > 0) {
      yearBlocks.push({
        fyLabel: fy.label,
        drEntries,
        crEntries,
        drTotal,
        crTotal,
        closingBalances,
      });
    }
  }

  const assetNotes = Array.from(assetNotesMap.values());
  const workingNoteText = [
    `MACHINERY ACCOUNT (${input.method} @ ${rate}% p.a., ${input.fiscalCycle === 'APR_MAR' ? 'Apr–Mar' : 'Jan–Dec'})`,
    '',
    ...yearBlocks.flatMap((y) => [
      `--- ${y.fyLabel} ---`,
      ...y.drEntries.map((d) => `Dr. ${d.date} | ${d.particulars} | ${formatINR(d.amount, 2)}`),
      ...y.crEntries.map((c) => `Cr. ${c.date} | ${c.particulars} | ${formatINR(c.amount, 2)}`),
      `Balanced Total: ${formatINR(y.drTotal, 2)} = ${formatINR(y.crTotal, 2)}`,
      '',
    ]),
    `WORKING NOTES:`,
    ...assetNotes.flatMap((n) => [`* ${n.label}:`, ...n.steps.map((s) => `  - ${s}`)]),
  ].join('\n');

  return { years: yearBlocks, assetNotes, workingNoteText };
}
