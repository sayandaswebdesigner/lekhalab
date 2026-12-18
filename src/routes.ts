export type ToolTabId =
  | 'citizen-ct512'
  | 'machinery-ledger'
  | 'depreciation'
  | 'ratios-bep'
  | 'journal-gst';

export interface RouteMeta {
  tabId: ToolTabId;
  path: string;
  title: string;
  description: string;
  heroTitle: string;
  heroSubtitle: string;
  keywords: string;
}

export const APP_ROUTES: RouteMeta[] = [
  {
    tabId: 'citizen-ct512',
    path: '/citizen-ct512-simulator/',
    title: 'Citizen CT-512 Online Simulator & CA Foundation GT/MU Speed Drills | LekhaLab',
    description:
      'Free 12-digit Citizen CT-512 calculator simulator with GT, MU, M+, repeat constant (=) shortcuts and timed CA Foundation Quantitative Aptitude drills.',
    heroTitle: 'Citizen CT-512 12-Digit Simulator & Speed Drills',
    heroSubtitle:
      'Master GT, MU, M+ and repeat (=) shortcuts for ICAI CA Foundation Paper 3 with glowing step guides and timed exam drills.',
    keywords: 'citizen ct-512 online calculator, ca foundation gt trick, markup calculator mu key',
  },
  {
    tabId: 'machinery-ledger',
    path: '/machinery-account-depreciation-calculator/',
    title: 'Machinery Account Ledger Calculator (Multi-Asset Purchase, Sale, Dr/Cr) | LekhaLab',
    description:
      'Generate exact Class 11, WBCHSE, CBSE & CA Foundation Machinery Account T-Ledger (Dr/Cr) with multiple machines, mid-year sale, pro-rata depreciation & Profit/Loss working notes.',
    heroTitle: 'Interactive Machinery Account T-Ledger (Dr. / Cr.)',
    heroSubtitle:
      'Add multiple machines, enter purchase & mid-year sale dates, and get a balanced year-by-year Machinery A/c with Profit/Loss working notes.',
    keywords: 'machinery account depreciation calculator, depreciation ledger dr cr, profit loss on sale of machinery',
  },
  {
    tabId: 'depreciation',
    path: '/slm-wdv-depreciation-calculator/',
    title: 'SLM & WDV Depreciation Calculator (Companies Act & Income Tax 180-Day) | LekhaLab',
    description:
      'Calculate Straight Line Method (Companies Act Schedule II 5% residual) and WDV (Income Tax Block <180 days half-rate rule) depreciation tables in INR.',
    heroTitle: 'SLM & WDV Indian Depreciation Schedule Studio',
    heroSubtitle:
      'Compare Companies Act Schedule II useful-life depreciation and Income Tax 180-day block WDV schedules with ₹1,00,000 formatting.',
    keywords: 'slm wdv depreciation calculator india, income tax 180 days depreciation, schedule ii depreciation',
  },
  {
    tabId: 'ratios-bep',
    path: '/break-even-point-calculator/',
    title: 'Break-Even Point (CVP) & Accounting Ratios Step-by-Step Calculator | LekhaLab',
    description:
      'Solve Break-Even Units, P/V Ratio, Margin of Safety, Target Profit, Current Ratio, Quick Ratio and Debt-Equity Ratio with numbered exam working notes.',
    heroTitle: 'Break-Even Point (CVP) & Accounting Ratios Solver',
    heroSubtitle:
      'Step-by-step Costing and Balance Sheet Ratio working notes built for Class 12 Accountancy, B.Com, CMA & CA Inter FM.',
    keywords: 'break even point calculator steps, accounting ratio calculator class 12, pv ratio margin of safety',
  },
  {
    tabId: 'journal-gst',
    path: '/journal-entry-gst-solver/',
    title: 'Journal Entry Golden Rules & GST (CGST/SGST vs IGST) Solver | LekhaLab',
    description:
      'Create balanced Debit & Credit Journal Entries showing Traditional Golden Rules, Modern Accounting Rules, and Input/Output CGST, SGST & IGST.',
    heroTitle: 'Journal Entry Golden Rules & GST Dr/Cr Solver',
    heroSubtitle:
      'Verify balanced Debit & Credit entries with Traditional Personal/Real/Nominal + Modern Asset/Expense rules and CGST/SGST vs. IGST split.',
    keywords: 'journal entry calculator with gst, golden rules accounting india, cgst sgst igst journal',
  },
];

export const EXTRA_SEO_ALIASES: {
  tabId: ToolTabId;
  path: string;
  title: string;
  description: string;
}[] = [
  {
    tabId: 'ratios-bep',
    path: '/accounting-ratio-calculator-class-12/',
    title: 'Accounting Ratios Calculator Class 12 (Current, Quick, Debt-Equity) | LekhaLab',
    description:
      'Free Class 12 Accountancy ratio solver calculating Current Ratio, Liquid Ratio, Debt-Equity, Gross Profit and Net Profit Ratios with benchmark checks.',
  },
  {
    tabId: 'citizen-ct512',
    path: '/ca-foundation-calculator-speed-drills/',
    title: 'CA Foundation Calculator Speed Drills (TVM, Annuity, Compounding) | LekhaLab',
    description:
      'Timed Citizen 12-digit calculator speed drills for ICAI CA Foundation Time Value of Money, Compound Interest and Mark-Up questions.',
  },
];

export function resolveRouteFromLocation(pathname: string, hash: string): RouteMeta {
  const normalized = (pathname.endsWith('/') ? pathname : `${pathname}/`).toLowerCase();
  const byPath = APP_ROUTES.find((r) => normalized === r.path || normalized.endsWith(r.path));
  if (byPath) return byPath;

  const aliasMatch = EXTRA_SEO_ALIASES.find((a) => normalized === a.path || normalized.endsWith(a.path));
  if (aliasMatch) {
    return APP_ROUTES.find((r) => r.tabId === aliasMatch.tabId) ?? APP_ROUTES[0];
  }

  const hashId = hash.replace('#', '');
  const byHash = APP_ROUTES.find((r) => r.tabId === hashId);
  if (byHash) return byHash;

  return APP_ROUTES[0];
}
