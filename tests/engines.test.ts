import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createCitizenState, pressCitizenKey, SPEED_DRILLS, type CitizenKey } from '../src/engines/citizenEngine.ts';
import { calculateDepreciation } from '../src/engines/depreciation.ts';
import { calculateMachineryLedger } from '../src/engines/machineryLedger.ts';
import { calculateBep, calculateFinancialRatios } from '../src/engines/costingRatios.ts';
import { buildJournalEntry } from '../src/engines/journalGst.ts';
import { formatINR } from '../src/engines/formatters.ts';
import { ALL_SEO_ROUTES, resolveRouteFromLocation } from '../src/routes.ts';
import { sanitizeAnalyticsConfig } from '../src/engines/analytics.ts';

function runKeys(keys: CitizenKey[]) {
  let state = createCitizenState();
  for (const k of keys) {
    state = pressCitizenKey(state, k);
  }
  return state;
}

describe('LekhaLab Calculation Engines', () => {
  it('formats Indian currency in Lakhs/Crores', () => {
    assert.equal(formatINR(100000), '₹1,00,000');
    assert.equal(formatINR(500000), '₹5,00,000');
  });

  it('computes CA Foundation PV of Annuity via Citizen CT-512 GT shortcut (1 ÷ 1.1 = = = GT)', () => {
    const st = runKeys(['1', '÷', '1', '.', '1', '=', '=', '=', 'GT']);
    const gt = parseFloat(st.display);
    assert.ok(Math.abs(gt - 2.48685199) < 0.0001, `Expected ~2.48685, got ${gt}`);
  });

  it('computes Compound Interest factor via Citizen repeat multiply (1.08 × 1 = = =)', () => {
    const st = runKeys(['1', '.', '0', '8', '×', '1', '=', '=', '=']);
    const val = parseFloat(st.display);
    assert.ok(Math.abs(val - 1.259712) < 0.00001, `Expected 1.259712, got ${val}`);
  });

  it('computes Mark-Up (MU) and Memory (M+/M-/MRC)', () => {
    const mu = runKeys(['8', '0', '0', '÷', '2', '5', 'MU']);
    assert.ok(Math.abs(parseFloat(mu.display) - 1066.666666) < 0.01);

    const mem = runKeys(['5', '0', 'M+', '2', '0', 'M-', 'CE', 'MRC']);
    assert.equal(parseFloat(mem.display), 30);
    const cleared = pressCitizenKey(mem, 'MRC');
    assert.equal(cleared.memory, 0);
  });

  it('computes SLM (5% salvage) and WDV (< 180 days Year 1 half-rate)', () => {
    const slm = calculateDepreciation({
      assetName: 'Laptops',
      cost: 100000,
      salvageValue: 5000,
      years: 3,
      method: 'SLM',
      wdvRatePercent: 40,
      lessThan180DaysYear1: false,
    });
    assert.equal(slm.rows.length, 3);
    assert.equal(slm.rows[0].depreciation, 31666.67);
    assert.equal(slm.finalClosingValue, 5000);

    const wdvHalf = calculateDepreciation({
      assetName: 'Computers Block',
      cost: 100000,
      salvageValue: 0,
      years: 2,
      method: 'WDV',
      wdvRatePercent: 40,
      lessThan180DaysYear1: true,
    });
    assert.equal(wdvHalf.rows[0].depreciation, 20000);
    assert.equal(wdvHalf.rows[0].closing, 80000);
    assert.equal(wdvHalf.rows[1].depreciation, 32000);
    assert.equal(wdvHalf.finalClosingValue, 48000);
  });

  it('computes Break-Even Point and Accounting Ratios accurately', () => {
    const bep = calculateBep({
      fixedCost: 200000,
      sellingPrice: 100,
      variableCost: 60,
      actualSalesUnits: 7000,
      targetProfit: 100000,
    });
    assert.equal(bep.valid, true);
    assert.equal(bep.contributionPerUnit, 40);
    assert.equal(bep.pvRatioPercent, 40);
    assert.equal(bep.bepUnits, 5000);
    assert.equal(bep.bepSalesValue, 500000);
    assert.equal(bep.mosUnits, 2000);
    assert.equal(bep.targetProfitUnits, 7500);

    const ratios = calculateFinancialRatios({
      currentAssets: 400000,
      inventory: 100000,
      prepaidExpenses: 20000,
      currentLiabilities: 200000,
      totalDebt: 300000,
      shareholdersEquity: 600000,
      netSales: 1000000,
      grossProfit: 300000,
      netProfit: 150000,
    });
    assert.equal(ratios.items[0].valueLabel, '2 : 1');
    assert.equal(ratios.items[1].valueLabel, '1.4 : 1');
    assert.equal(ratios.items[2].valueLabel, '0.5 : 1');
  });

  it('keeps Journal Debits equal Credits for both CGST+SGST and IGST', () => {
    const intra = buildJournalEntry({
      presetId: 'cash_purchase',
      partyName: 'ABC',
      baseAmount: 10000,
      gstRatePercent: 18,
      interState: false,
    });
    assert.equal(intra.totalDebit, 11800);
    assert.equal(intra.totalCredit, 11800);
    assert.equal(intra.lines.length, 4);

    const inter = buildJournalEntry({
      presetId: 'credit_sale',
      partyName: 'Mehta & Co',
      baseAmount: 25000,
      gstRatePercent: 12,
      interState: true,
    });
    assert.equal(inter.totalDebit, 28000);
    assert.equal(inter.totalCredit, 28000);
    assert.equal(inter.lines.length, 3);
  });

  it('builds balanced multi-machine T-Account Machinery Ledger with mid-year sale P&L', () => {
    const ledger = calculateMachineryLedger({
      method: 'WDV',
      ratePercent: 10,
      fiscalCycle: 'APR_MAR',
      assets: [
        {
          id: 'm1',
          label: 'Machinery I',
          purchaseDate: '2024-04-01',
          cost: 100000,
          sold: true,
          saleDate: '2025-09-30',
          saleProceeds: 75000,
        },
        {
          id: 'm2',
          label: 'Machinery II',
          purchaseDate: '2024-10-01',
          cost: 60000,
          sold: false,
          saleDate: '2026-03-31',
          saleProceeds: 0,
        },
      ],
    });
    assert.equal(ledger.years.length, 2);
    // Every financial year Dr total === Cr total
    for (const yr of ledger.years) {
      assert.equal(yr.drTotal, yr.crTotal, `Imbalance in ${yr.fyLabel}`);
    }
    // M1 after Yr 1 (10% full yr -> 90,000), then sold 30 Sep 2025 (6m dep = 4,500 -> BV 85,500 -> sold 75,000 = Loss 10,500)
    const m1Note = ledger.assetNotes.find((n) => n.label === 'Machinery I')!;
    assert.equal(m1Note.bookValueAtSale, 85500);
    assert.equal(m1Note.profitOrLoss, -10500);
    assert.equal(SPEED_DRILLS.length, 4);
  });

  it('has unique SEO paths, titles, and FAQ coverage for all 12 routes', () => {
    assert.equal(ALL_SEO_ROUTES.length, 12);
    const paths = new Set(ALL_SEO_ROUTES.map((r) => r.path));
    const titles = new Set(ALL_SEO_ROUTES.map((r) => r.title));
    assert.equal(paths.size, ALL_SEO_ROUTES.length);
    assert.equal(titles.size, ALL_SEO_ROUTES.length);
    for (const r of ALL_SEO_ROUTES) {
      assert.ok(r.faqs.length >= 4, `Expected >=4 FAQs on ${r.path}`);
      assert.equal(resolveRouteFromLocation(`/lekhalab${r.path}`, '').path, r.path);
    }
  });

  it('sanitizes analytics IDs cleanly and rejects invalid strings', () => {
    const valid = sanitizeAnalyticsConfig({ gaId: ' g-abc123xyz9 ', goatCode: 'LekhaLab', cfToken: '0123456789abcdef01234567' });
    assert.equal(valid.gaId, 'G-ABC123XYZ9');
    assert.equal(valid.goatCode, 'lekhalab');
    assert.equal(valid.cfToken, '0123456789abcdef01234567');

    const bad = sanitizeAnalyticsConfig({ gaId: '<script>', goatCode: 'bad code!', cfToken: 'nope' });
    assert.deepEqual(bad, { gaId: '', goatCode: '', cfToken: '' });
  });
});
