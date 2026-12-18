import { formatIN, formatINR, round2 } from './formatters.ts';

export interface BepInput {
  fixedCost: number;
  sellingPrice: number;
  variableCost: number;
  actualSalesUnits: number;
  targetProfit: number;
}

export interface BepResult {
  valid: boolean;
  errorMessage: string;
  contributionPerUnit: number;
  pvRatioPercent: number;
  bepUnits: number;
  bepSalesValue: number;
  mosUnits: number;
  mosValue: number;
  mosPercent: number;
  estimatedProfit: number;
  targetProfitUnits: number;
  steps: string[];
  workingNoteText: string;
}

export function calculateBep(input: BepInput): BepResult {
  const sp = Math.max(0, input.sellingPrice);
  const vc = Math.max(0, input.variableCost);
  const fc = Math.max(0, input.fixedCost);
  const actualUnits = Math.max(0, input.actualSalesUnits);
  const targetProfit = Math.max(0, input.targetProfit);
  const contribution = round2(sp - vc);

  if (sp <= 0 || contribution <= 0) {
    return {
      valid: false,
      errorMessage: 'Selling Price per unit must be greater than Variable Cost per unit to break even.',
      contributionPerUnit: contribution,
      pvRatioPercent: 0,
      bepUnits: 0,
      bepSalesValue: 0,
      mosUnits: 0,
      mosValue: 0,
      mosPercent: 0,
      estimatedProfit: 0,
      targetProfitUnits: 0,
      steps: [],
      workingNoteText: '',
    };
  }

  const pvRatioPercent = round2((contribution / sp) * 100);
  const bepUnits = Math.ceil(fc / contribution);
  const exactBepUnits = round2(fc / contribution);
  const bepSalesValue = round2(exactBepUnits * sp);
  const actualSalesValue = round2(actualUnits * sp);
  const mosUnits = round2(actualUnits - exactBepUnits);
  const mosValue = round2(actualSalesValue - bepSalesValue);
  const mosPercent = actualSalesValue > 0 ? round2((mosValue / actualSalesValue) * 100) : 0;
  const estimatedProfit = round2(actualUnits * contribution - fc);
  const targetProfitUnits = Math.ceil((fc + targetProfit) / contribution);

  const steps = [
    `Contribution per unit = SP (${formatINR(sp, 2)}) − VC (${formatINR(vc, 2)}) = ${formatINR(contribution, 2)}`,
    `P/V Ratio = (${formatINR(contribution, 2)} ÷ ${formatINR(sp, 2)}) × 100 = ${pvRatioPercent}%`,
    `BEP (Units) = Fixed Cost (${formatINR(fc)}) ÷ Contribution (${formatINR(contribution, 2)}) = ${formatIN(exactBepUnits, 2)} units${exactBepUnits !== bepUnits ? ` (~${formatIN(bepUnits)} whole units)` : ''}`,
    `BEP (Sales ₹) = ${formatIN(exactBepUnits, 2)} × ${formatINR(sp, 2)} = ${formatINR(bepSalesValue, 2)}`,
    `Margin of Safety = Actual Sales (${formatIN(actualUnits)} units) − BEP (${formatIN(exactBepUnits, 2)} units) = ${formatIN(mosUnits, 2)} units (${mosPercent}%)`,
    `Estimated Profit at ${formatIN(actualUnits)} units = Total Contribution − Fixed Cost = ${formatINR(estimatedProfit, 2)}`,
    `Units for Target Profit ${formatINR(targetProfit)} = (${formatINR(fc)} + ${formatINR(targetProfit)}) ÷ ${formatINR(contribution, 2)} = ${formatIN(targetProfitUnits)} units`,
  ];

  const workingNoteText = [
    `WORKING NOTE — BREAK-EVEN & CVP ANALYSIS`,
    ...steps.map((s, i) => `${i + 1}. ${s}`),
  ].join('\n');

  return {
    valid: true,
    errorMessage: '',
    contributionPerUnit: contribution,
    pvRatioPercent,
    bepUnits: exactBepUnits,
    bepSalesValue,
    mosUnits,
    mosValue,
    mosPercent,
    estimatedProfit,
    targetProfitUnits,
    steps,
    workingNoteText,
  };
}

export interface RatiosInput {
  currentAssets: number;
  inventory: number;
  prepaidExpenses: number;
  currentLiabilities: number;
  totalDebt: number;
  shareholdersEquity: number;
  netSales: number;
  grossProfit: number;
  netProfit: number;
}

export interface RatioCardResult {
  name: string;
  valueLabel: string;
  idealNote: string;
  status: 'healthy' | 'watch' | 'info';
  formulaStep: string;
}

export interface RatiosOutput {
  items: RatioCardResult[];
  workingNoteText: string;
}

export function calculateFinancialRatios(input: RatiosInput): RatiosOutput {
  const quickAssets = Math.max(0, input.currentAssets - input.inventory - input.prepaidExpenses);
  const cr = input.currentLiabilities > 0 ? round2(input.currentAssets / input.currentLiabilities) : 0;
  const qr = input.currentLiabilities > 0 ? round2(quickAssets / input.currentLiabilities) : 0;
  const de = input.shareholdersEquity > 0 ? round2(input.totalDebt / input.shareholdersEquity) : 0;
  const gp = input.netSales > 0 ? round2((input.grossProfit / input.netSales) * 100) : 0;
  const np = input.netSales > 0 ? round2((input.netProfit / input.netSales) * 100) : 0;
  const workingCapital = round2(input.currentAssets - input.currentLiabilities);

  const items: RatioCardResult[] = [
    {
      name: 'Current Ratio',
      valueLabel: `${cr} : 1`,
      idealNote: 'Ideal benchmark ~ 2 : 1',
      status: cr >= 1.5 && cr <= 3 ? 'healthy' : 'watch',
      formulaStep: `Current Assets (${formatINR(input.currentAssets)}) ÷ Current Liabilities (${formatINR(input.currentLiabilities)}) = ${cr} : 1`,
    },
    {
      name: 'Quick / Liquid Ratio',
      valueLabel: `${qr} : 1`,
      idealNote: 'Ideal benchmark ~ 1 : 1',
      status: qr >= 1 ? 'healthy' : 'watch',
      formulaStep: `Quick Assets (${formatINR(quickAssets)}) ÷ Current Liabilities (${formatINR(input.currentLiabilities)}) = ${qr} : 1`,
    },
    {
      name: 'Debt-Equity Ratio',
      valueLabel: `${de} : 1`,
      idealNote: 'Safer leverage <= 2 : 1',
      status: de <= 2 ? 'healthy' : 'watch',
      formulaStep: `Total Debt (${formatINR(input.totalDebt)}) ÷ Shareholders' Equity (${formatINR(input.shareholdersEquity)}) = ${de} : 1`,
    },
    {
      name: 'Gross Profit Ratio',
      valueLabel: `${gp}%`,
      idealNote: 'Higher margin is stronger',
      status: gp >= 20 ? 'healthy' : 'info',
      formulaStep: `(Gross Profit ${formatINR(input.grossProfit)} ÷ Net Sales ${formatINR(input.netSales)}) × 100 = ${gp}%`,
    },
    {
      name: 'Net Profit Ratio',
      valueLabel: `${np}%`,
      idealNote: 'Bottom-line profitability',
      status: np >= 10 ? 'healthy' : 'info',
      formulaStep: `(Net Profit ${formatINR(input.netProfit)} ÷ Net Sales ${formatINR(input.netSales)}) × 100 = ${np}%`,
    },
    {
      name: 'Net Working Capital',
      valueLabel: formatINR(workingCapital),
      idealNote: 'Current Assets − Current Liabilities',
      status: workingCapital >= 0 ? 'healthy' : 'watch',
      formulaStep: `${formatINR(input.currentAssets)} − ${formatINR(input.currentLiabilities)} = ${formatINR(workingCapital)}`,
    },
  ];

  const workingNoteText = [
    `WORKING NOTE — ACCOUNTING RATIOS`,
    ...items.map((item, idx) => `${idx + 1}. ${item.name}: ${item.formulaStep}`),
  ].join('\n');

  return { items, workingNoteText };
}
