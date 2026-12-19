export type ToolTabId =
  | 'citizen-ct512'
  | 'machinery-ledger'
  | 'depreciation'
  | 'ratios-bep'
  | 'journal-gst';

export interface FormulaCard {
  heading: string;
  formula: string;
  explanation: string;
}

export interface WorkedExample {
  title: string;
  steps: string[];
  conclusion: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface RouteMeta {
  tabId: ToolTabId;
  path: string;
  shortLabel: string;
  title: string;
  description: string;
  heroTitle: string;
  heroSubtitle: string;
  keywords: string;
  featureList: string[];
  formulaCards: FormulaCard[];
  workedExample: WorkedExample;
  faqs: FaqItem[];
}

export const APP_ROUTES: RouteMeta[] = [
  {
    tabId: 'citizen-ct512',
    path: '/citizen-ct512-simulator/',
    shortLabel: 'Citizen CT-512 Online Simulator',
    title: 'Citizen CT-512 Online Simulator & CA Foundation GT/MU Speed Drills | lekhalab',
    description:
      'Free 12-digit Citizen CT-512 calculator simulator with GT, MU, M+, repeat constant (=) shortcuts and timed CA Foundation Quantitative Aptitude drills.',
    heroTitle: 'Citizen CT-512 12-Digit Simulator & Speed Drills',
    heroSubtitle:
      'Master GT, MU, M+ and repeat (=) shortcuts for ICAI CA Foundation Paper 3 with glowing step guides and timed exam drills.',
    keywords: 'citizen ct-512 online calculator, ca foundation gt trick, markup calculator mu key',
    featureList: [
      'Authentic 12-digit Citizen CT-512 GT, MU, M+, M- & MRC key logic',
      'Constant repeat (=) shortcut for Compound Interest & PV of Annuity',
      'Timed ICAI CA Foundation Paper 3 Quantitative Aptitude speed drills',
    ],
    formulaCards: [
      {
        heading: 'GT Key — Present Value of Annuity',
        formula: '1 ÷ (1 + r) = = ... (n times) → GT',
        explanation:
          'Each press of = stores a discounting factor in the Grand Total register. Pressing GT sums all factors in 2 seconds during CA Foundation TVM MCQs.',
      },
      {
        heading: 'Repeat (=) — Compound Interest Factor',
        formula: '(1 + r) × 1 = = ... (n times)',
        explanation:
          'Multiply (1 + r) by 1 and press = n times to compute (1 + r)^n without needing a scientific power button.',
      },
      {
        heading: 'MU Key — Selling Price from Margin %',
        formula: 'Cost ÷ Margin% MU',
        explanation:
          'Calculates Selling Price when margin is given on selling price (e.g., Cost ₹800, 25% profit on sales → 800 ÷ 25 MU = ₹1,066.67).',
      },
    ],
    workedExample: {
      title: 'ICAI Exam Drill: PV of ₹10,000/year Annuity for 3 Years @ 10% p.a.',
      steps: [
        '1. Type 1 ÷ 1.1 and press = three times (displays 0.90909, 0.82644, 0.75131).',
        '2. Press GT once → shows 2.48685199 (the exact PVAF factor).',
        '3. Press × 10000 = → Final Present Value = ₹24,868.52.',
      ],
      conclusion: 'Solved in 9 keystrokes under 4 seconds with zero paper intermediate rounding.',
    },
    faqs: [
      {
        q: 'Is the Citizen CT-512 allowed in ICAI CA Foundation exams?',
        a: 'Yes. ICAI permits basic 12-digit desktop calculators with √, %, M+, M-, MRC, MU and GT keys, while barring scientific or programmable calculators.',
      },
      {
        q: 'How does the GT button work on Citizen CT-512?',
        a: 'Every time you press the = key, the displayed result is automatically accumulated into the Grand Total (GT) register until you press GT twice or AC.',
      },
      {
        q: 'Does this simulator work offline on mobile during coaching commute?',
        a: 'Yes. lekhalab is an installable offline PWA that caches all calculator scripts directly on your Android phone or laptop.',
      },
      {
        q: 'How do you find 12th root or n-th power on a simple calculator?',
        a: 'Take square root (√) 12 times, subtract 1, multiply/divide by the power/root, add 1, then press × = twelve times.',
      },
    ],
  },
  {
    tabId: 'machinery-ledger',
    path: '/machinery-account-depreciation-calculator/',
    shortLabel: 'Machinery Account Ledger (Dr/Cr)',
    title: 'Machinery Account Ledger Calculator (Multi-Asset Purchase, Sale, Dr/Cr) | lekhalab',
    description:
      'Generate exact Class 11, WBCHSE, CBSE & CA Foundation Machinery Account T-Ledger (Dr/Cr) with multiple machines, mid-year sale, pro-rata depreciation & Profit/Loss working notes.',
    heroTitle: 'Interactive Machinery Account T-Ledger (Dr. / Cr.)',
    heroSubtitle:
      'Add multiple machines, enter purchase & mid-year sale dates, and get a balanced year-by-year Machinery A/c with Profit/Loss working notes.',
    keywords: 'machinery account depreciation calculator, depreciation ledger dr cr, profit loss on sale of machinery',
    featureList: [
      'Year-by-year Debit (To Bank / To Balance b/d) and Credit (By Depreciation / By Bank / By Balance c/d) T-Ledger',
      'Supports 1–5 machines with mid-year purchase and mid-year sale',
      'Guaranteed balanced Dr. Total === Cr. Total with Profit/Loss working notes',
    ],
    formulaCards: [
      {
        heading: 'Pro-Rata Monthly Depreciation',
        formula: 'Dep = Base × (Rate ÷ 100) × (Months Used ÷ 12)',
        explanation:
          'When a machine is bought on 1st October or sold on 30th September, count exact completed months within that accounting year (Apr–Mar or Jan–Dec).',
      },
      {
        heading: 'Profit or Loss on Sale of Machinery',
        formula: 'Gain / (Loss) = Sale Proceeds − Book Value on Sale Date',
        explanation:
          'First deduct current year pro-rata depreciation up to the date of sale to find WDV on sale date, then compare with Bank Sale Value.',
      },
      {
        heading: 'Debit = Credit T-Account Check',
        formula: 'Opening + Purchases + Profit = Sales + Current Dep + Loss + Closing b/d',
        explanation:
          'Every accounting year in lekhalab proves both sides of Machinery A/c match down to the rupee.',
      },
    ],
    workedExample: {
      title: 'WBCHSE / CBSE Exam Sum: Purchase ₹1,00,000, Second Machine ₹60,000 & Sale Loss',
      steps: [
        '1. 01-04-2024: Buy Machinery I for ₹1,00,000 (SLM 10%). Year-end Dep = ₹10,000; Closing WDV = ₹90,000.',
        '2. 01-10-2025: Sell Machinery I for ₹75,000 after 6 months use. 6-month Dep = ₹5,000 → Book Value = ₹85,000.',
        '3. Loss on Sale = ₹85,000 − ₹75,000 = ₹10,000 (credited to Machinery A/c as By P&L A/c).',
      ],
      conclusion: 'Remaining Machinery II stays at its exact written-down value for Closing Balance c/d.',
    },
    faqs: [
      {
        q: 'Which side does Loss on Sale of Machinery go in Machinery A/c?',
        a: 'Loss on Sale of Machinery is credited on the Cr. side ("By Profit & Loss A/c — Loss on Sale"), while Profit on Sale is debited on the Dr. side ("To Profit & Loss A/c").',
      },
      {
        q: 'Does lekhalab support both Financial Year (Apr–Mar) and Calendar Year (Jan–Dec)?',
        a: 'Yes. Toggle between Financial Year (1 April – 31 March, standard for CBSE/ICAI/Income Tax) and Calendar Year (1 Jan – 31 Dec, common in WBCHSE textbook problems).',
      },
      {
        q: 'How is WDV different from SLM in a multi-machine Machinery Ledger?',
        a: 'Under SLM, annual depreciation stays a fixed % of original purchase cost. Under WDV (Diminishing Balance), annual depreciation is calculated on each machine’s opening WDV on Day 1 of that year.',
      },
      {
        q: 'Can I copy the Machinery T-Ledger for homework or revision notes?',
        a: 'Yes. Use Copy Working Notes, Share on WhatsApp, or Print / Save PDF directly below the ledger table.',
      },
    ],
  },
  {
    tabId: 'depreciation',
    path: '/slm-wdv-depreciation-calculator/',
    shortLabel: 'SLM & WDV Depreciation Studio',
    title: 'SLM & WDV Depreciation Calculator (Companies Act & Income Tax 180-Day) | lekhalab',
    description:
      'Calculate Straight Line Method (Companies Act Schedule II 5% residual) and WDV (Income Tax Block <180 days half-rate rule) depreciation tables in INR.',
    heroTitle: 'SLM & WDV Indian Depreciation Schedule Studio',
    heroSubtitle:
      'Compare Companies Act Schedule II useful-life depreciation and Income Tax 180-day block WDV schedules with ₹1,00,000 formatting.',
    keywords: 'slm wdv depreciation calculator india, income tax 180 days depreciation, schedule ii depreciation',
    featureList: [
      'Companies Act 2013 Schedule II Straight Line Method with 5% salvage option',
      'Income Tax Act 1961 Section 32 WDV Block rate presets (10%, 15%, 40%)',
      'Automatic Year-1 half-rate (50%) trigger when put to use < 180 days',
    ],
    formulaCards: [
      {
        heading: 'Straight Line Method (SLM)',
        formula: 'Annual Dep = (Original Cost − Salvage Value) ÷ Useful Life',
        explanation:
          'Companies Act 2013 Schedule II generally caps residual/salvage value at up to 5% of original asset cost.',
      },
      {
        heading: 'Income Tax Act 180-Day Rule',
        formula: 'If Days Used < 180 in Acquisition Year → Rate = 50% × Normal Block Rate',
        explanation:
          'If an asset is acquired and put to use on or after October 4/5 (under 180 days in FY), only half of the statutory WDV rate is allowed in Year 1.',
      },
      {
        heading: 'Written Down Value (WDV)',
        formula: 'Closing WDV = Opening WDV × (1 − Rate / 100)',
        explanation:
          'Depreciation charge decreases every year as tax repairs increase, keeping total asset expense balanced.',
      },
    ],
    workedExample: {
      title: 'Income Tax Section 32: Computer Block (40%) Put to Use in November (< 180 Days)',
      steps: [
        '1. Purchase Laptop on 10 Nov for ₹1,00,000 → put to use for 142 days (< 180 days).',
        '2. Year 1 Depreciation = ₹1,00,000 × (40% ÷ 2 = 20%) = ₹20,000; Closing WDV = ₹80,000.',
        '3. Year 2 Depreciation = Full 40% on ₹80,000 = ₹32,000; Closing WDV = ₹48,000.',
      ],
      conclusion: 'Half-rate applies strictly to the year of acquisition—never to subsequent years.',
    },
    faqs: [
      {
        q: 'What is the cutoff date for 180 days under the Indian Income Tax Act?',
        a: 'In a non-leap year, assets put to use on or before October 3 complete 180 days by March 31. On or after October 4 (October 5 in leap years), half-rate depreciation applies.',
      },
      {
        q: 'What are standard Income Tax WDV rates in India?',
        a: 'Computers & software: 40%; Plant, Machinery & Motor Cars: 15%; Commercial Furniture & Fittings: 10%; Residential Buildings: 5%; Commercial Buildings: 10%.',
      },
      {
        q: 'Why does Companies Act 2013 use a 5% residual value?',
        a: 'Schedule II specifies that an asset’s depreciable cost stops at its estimated residual value, ordinarily not exceeding 5% of original cost.',
      },
      {
        q: 'Which method gives higher tax deduction in Year 1?',
        a: 'WDV charges higher depreciation in initial years, lowering taxable business profit early when assets are used 180+ days.',
      },
    ],
  },
  {
    tabId: 'ratios-bep',
    path: '/break-even-point-calculator/',
    shortLabel: 'Break-Even & Accounting Ratios',
    title: 'Break-Even Point (CVP) & Accounting Ratios Step-by-Step Calculator | lekhalab',
    description:
      'Solve Break-Even Units, P/V Ratio, Margin of Safety, Target Profit, Current Ratio, Quick Ratio and Debt-Equity Ratio with numbered exam working notes.',
    heroTitle: 'Break-Even Point (CVP) & Accounting Ratios Solver',
    heroSubtitle:
      'Step-by-step Costing and Balance Sheet Ratio working notes built for Class 12 Accountancy, B.Com, CMA & CA Inter FM.',
    keywords: 'break even point calculator steps, accounting ratio calculator class 12, pv ratio margin of safety',
    featureList: [
      'Contribution per unit, P/V Ratio %, Break-Even Units & Break-Even Sales (₹)',
      'Margin of Safety (₹ and %) + Required Units for Target Profit',
      'Current Ratio, Quick/Liquid Ratio, Debt-Equity, GP & NP Ratios with ideal norms',
    ],
    formulaCards: [
      {
        heading: 'Break-Even Point (Units & Sales)',
        formula: 'BEP Units = Fixed Cost ÷ Contribution/Unit · BEP (₹) = Fixed Cost ÷ P/V Ratio',
        explanation:
          'At Break-Even Point, Total Contribution equals Total Fixed Cost, leaving Profit = ₹0.',
      },
      {
        heading: 'P/V Ratio & Margin of Safety',
        formula: 'P/V % = (Contribution ÷ Sales) × 100 · MOS = Actual Sales − BEP Sales',
        explanation:
          'Margin of Safety measures how far sales can fall before a business enters losses.',
      },
      {
        heading: 'Class 12 Liquidity Benchmarks',
        formula: 'Current Ratio = CA ÷ CL (Ideal 2:1) · Quick Ratio = (CA − Inventory − Prepaid) ÷ CL (Ideal 1:1)',
        explanation:
          'Always show Working Notes for Current Assets and Quick Assets separately in board exams.',
      },
    ],
    workedExample: {
      title: 'Costing CVP Example: Selling Price ₹50, Variable Cost ₹30, Fixed Cost ₹1,00,000',
      steps: [
        '1. Contribution per unit = ₹50 − ₹30 = ₹20; P/V Ratio = (20 ÷ 50) × 100 = 40%.',
        '2. Break-Even Units = ₹1,00,000 ÷ ₹20 = 5,000 units.',
        '3. Break-Even Sales = ₹1,00,000 ÷ 40% = ₹2,50,000.',
      ],
      conclusion: 'Selling above 5,000 units earns ₹20 pure profit per extra unit.',
    },
    faqs: [
      {
        q: 'Why is Inventory excluded from Quick Assets in Liquid Ratio?',
        a: 'Inventory takes time to sell and convert into cash, so Quick Assets include only Cash, Bank, Marketable Securities and Debtors.',
      },
      {
        q: 'How do you calculate sales needed for a desired target profit?',
        a: 'Target Sales Units = (Fixed Cost + Target Profit) ÷ Contribution per Unit.',
      },
      {
        q: 'What is the ideal Debt-to-Equity Ratio for Class 12 Accountancy?',
        a: 'The traditional safe norm taught in CBSE and WBCHSE is 2:1 (Long-term Debt : Shareholders’ Funds).',
      },
      {
        q: 'Can Margin of Safety be found directly from Profit?',
        a: 'Yes! Margin of Safety (₹) = Profit ÷ P/V Ratio.',
      },
    ],
  },
  {
    tabId: 'journal-gst',
    path: '/journal-entry-gst-solver/',
    shortLabel: 'Journal Entry & GST Solver',
    title: 'Journal Entry Golden Rules & GST (CGST/SGST vs IGST) Solver | lekhalab',
    description:
      'Create balanced Debit & Credit Journal Entries showing Traditional Golden Rules, Modern Accounting Rules, and Input/Output CGST, SGST & IGST.',
    heroTitle: 'Journal Entry Golden Rules & GST Dr/Cr Solver',
    heroSubtitle:
      'Verify balanced Debit & Credit entries with Traditional Personal/Real/Nominal + Modern Asset/Expense rules and CGST/SGST vs. IGST split.',
    keywords: 'journal entry calculator with gst, golden rules accounting india, cgst sgst igst journal',
    featureList: [
      'Instant Intra-state (50% CGST + 50% SGST) and Inter-state (100% IGST) tax split',
      'Shows both Traditional Golden Rules and Modern Accounting Rule reasoning',
      'Exam-ready Dr./Cr. table with Narration and Trade Discount handling',
    ],
    formulaCards: [
      {
        heading: '3 Golden Rules (Traditional Approach)',
        formula: 'Personal: Dr Receiver, Cr Giver · Real: Dr Comes In, Cr Goes Out · Nominal: Dr Expenses, Cr Incomes',
        explanation:
          'Every debit must equal every credit in Indian Double-Entry Bookkeeping.',
      },
      {
        heading: 'Modern Rule (DEAL / CLIP)',
        formula: 'Debit ↑ Assets & Expenses · Credit ↑ Liabilities, Income & Capital',
        explanation:
          'Used by CA Foundation and modern ERP systems for fast Dr/Cr classification.',
      },
      {
        heading: 'Input vs Output GST Accounting',
        formula: 'Purchases → Debit Input CGST/SGST/IGST · Sales → Credit Output CGST/SGST/IGST',
        explanation:
          'Input GST is an Asset (ITC claimable); Output GST is a Liability payable to the Government.',
      },
    ],
    workedExample: {
      title: 'Intra-State Purchase of Goods Worth ₹1,00,000 + 18% GST on Credit',
      steps: [
        '1. Intra-state 18% GST splits into 9% Input CGST (₹9,000) + 9% Input SGST (₹9,000).',
        '2. Dr. Purchases A/c ₹1,00,000 (Nominal Expense), Dr. Input CGST ₹9,000, Dr. Input SGST ₹9,000.',
        '3. Cr. Creditor / Supplier A/c ₹1,18,000 (Personal Giver). Total Dr = Total Cr.',
      ],
      conclusion: 'Narration: (Being goods purchased within the state plus 18% GST on credit).',
    },
    faqs: [
      {
        q: 'When do we use CGST + SGST instead of IGST?',
        a: 'Use CGST + SGST (split 50-50) when buyer and seller are in the same state (intra-state). Use IGST (full rate) for inter-state purchases or sales.',
      },
      {
        q: 'Is GST calculated before or after Trade Discount?',
        a: 'GST is always calculated on the Net Invoice Price after deducting Trade Discount (and Trade Discount itself is never recorded in the Journal).',
      },
      {
        q: 'Are Input CGST and Input SGST Assets or Expenses?',
        a: 'They are Current Assets because Input Tax Credit (ITC) can be set off against future Output GST liability.',
      },
      {
        q: 'What happens to Input GST on Purchase Return?',
        a: 'When purchased goods are returned, the original Input CGST/SGST/IGST debited earlier must be reversed (Credited) proportionally.',
      },
    ],
  },
];

export const SEO_LANDING_ROUTES: RouteMeta[] = [
  {
    ...APP_ROUTES[0],
    path: '/ca-foundation-calculator-speed-drills/',
    shortLabel: 'CA Foundation Speed Drills',
    title: 'CA Foundation Calculator Speed Drills (TVM, Annuity, Compounding) | lekhalab',
    description:
      'Timed Citizen 12-digit calculator speed drills for ICAI CA Foundation Time Value of Money, Compound Interest and Mark-Up questions.',
    heroTitle: 'CA Foundation Paper 3 Calculator Speed Drills',
    heroSubtitle:
      'Beat the 2-hour ICAI Quantitative Aptitude clock with live GT, MU & constant (=) timed drills and par-keystroke benchmarks.',
    keywords: 'ca foundation calculator tricks, ca foundation tvm speed test, citizen calculator exam drill',
  },
  {
    ...APP_ROUTES[0],
    path: '/pv-of-annuity-calculator-shortcut/',
    shortLabel: 'PV of Annuity GT Shortcut',
    title: 'PV of Annuity Shortcut on Citizen Calculator (1 ÷ (1+r) = = GT) | lekhalab',
    description:
      'Learn and practice the exact Citizen CT-512 Present Value of Annuity shortcut (1 ÷ 1.1 = = GT) for CA Foundation, B.Com & CMA exams.',
    heroTitle: 'PV of Annuity Shortcut (1 ÷ (1+r) = = = GT)',
    heroSubtitle:
      'Test the exact CA Foundation discounting keystroke sequence live on our virtual 12-digit Citizen CT-512 calculator.',
    keywords: 'pv of annuity shortcut on calculator, annuity immediate calculator trick, ca foundation math trick',
  },
  {
    ...APP_ROUTES[1],
    path: '/wbchse-class-11-depreciation-ledger/',
    shortLabel: 'WBCHSE Class 11 Depreciation A/c',
    title: 'WBCHSE & CBSE Class 11 Machinery Account Solved Ledger Generator | lekhalab',
    description:
      'Free Class 11 Accountancy Machinery Account generator with SLM/WDV multi-machine purchase, mid-year sale & P&L working notes for WBCHSE and CBSE.',
    heroTitle: 'Class 11 Accountancy Machinery A/c Solved Ledger',
    heroSubtitle:
      'Built for WBCHSE Semester & CBSE Class 11 Depreciation chapters: automatic To Bank, By Depreciation & Sale Profit/Loss working notes.',
    keywords: 'wbchse class 11 depreciation machinery account, cbse class 11 machinery ledger generator',
  },
  {
    ...APP_ROUTES[2],
    path: '/income-tax-180-days-depreciation-calculator/',
    shortLabel: 'Income Tax 180-Day WDV Calculator',
    title: 'Income Tax 180-Day Depreciation Calculator (Section 32 Half-Rate Block) | lekhalab',
    description:
      'Calculate Section 32 Income Tax WDV depreciation with automatic < 180 days 50% half-rate trigger for CA Inter, B.Com & Indian tax returns.',
    heroTitle: 'Income Tax Section 32 (< 180 Days) WDV Calculator',
    heroSubtitle:
      'Verify Year-1 half-rate depreciation vs full-rate block WDV across 10%, 15%, 30% & 40% Indian Income Tax blocks.',
    keywords: 'income tax 180 days depreciation calculator, section 32 depreciation wdv rate india',
  },
  {
    ...APP_ROUTES[3],
    path: '/accounting-ratio-calculator-class-12/',
    shortLabel: 'Class 12 Accounting Ratios Solver',
    title: 'Accounting Ratios Calculator Class 12 (Current, Quick, Debt-Equity) | lekhalab',
    description:
      'Free Class 12 Accountancy ratio solver calculating Current Ratio, Liquid Ratio, Debt-Equity, Gross Profit and Net Profit Ratios with benchmark checks.',
    heroTitle: 'Class 12 Accounting Ratios Calculator & Working Notes',
    heroSubtitle:
      'Check Current Ratio (2:1), Quick Ratio (1:1), Debt-Equity, Gross Profit & Net Profit Ratios with full board-exam steps.',
    keywords: 'accounting ratio calculator class 12, current ratio quick ratio formula solver',
  },
  {
    ...APP_ROUTES[3],
    path: '/costing-pv-ratio-margin-of-safety-guide/',
    shortLabel: 'Costing P/V Ratio & MOS Solver',
    title: 'P/V Ratio, Contribution & Margin of Safety Calculator | lekhalab',
    description:
      'Calculate Profit-Volume (P/V) Ratio, Marginal Cost Contribution, Break-Even Sales & Margin of Safety in INR for WBCHSE Costing, B.Com & CMA.',
    heroTitle: 'Marginal Costing P/V Ratio & Margin of Safety Solver',
    heroSubtitle:
      'Instant Marginal Costing equations with Profit-Volume %, Break-Even Point and Margin of Safety working notes.',
    keywords: 'pv ratio calculator, margin of safety formula costing, wbchse costing break even',
  },
  {
    ...APP_ROUTES[4],
    path: '/cgst-sgst-igst-journal-entry-examples/',
    shortLabel: 'CGST SGST IGST Journal Examples',
    title: 'CGST, SGST & IGST Journal Entry Calculator With Working Notes | lekhalab',
    description:
      'Practice intra-state Input/Output CGST + SGST and inter-state IGST Journal Entries with instant Debit/Credit reasoning and narrations.',
    heroTitle: 'CGST, SGST & IGST Journal Entry Examples & Solver',
    heroSubtitle:
      'Generate error-free GST purchases, sales, expenses and asset entries showing Input vs Output tax splits and Golden Rules.',
    keywords: 'cgst sgst igst journal entry examples, gst journal entry generator india',
  },
];

export const ALL_SEO_ROUTES: RouteMeta[] = [...APP_ROUTES, ...SEO_LANDING_ROUTES];

export const EXTRA_SEO_ALIASES = SEO_LANDING_ROUTES;

export function withBase(path: string, baseUrl = '/'): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  if (path === '/') return `${cleanBase}/`;
  return `${cleanBase}${path.startsWith('/') ? path : `/${path}`}`;
}

export function resolveRouteFromLocation(pathname: string, hash: string): RouteMeta {
  const normalized = (pathname.endsWith('/') ? pathname : `${pathname}/`).toLowerCase();
  const byAll = ALL_SEO_ROUTES.find((r) => normalized === r.path || normalized.endsWith(r.path));
  if (byAll) return byAll;

  const hashId = hash.replace('#', '');
  const byHash = APP_ROUTES.find((r) => r.tabId === hashId);
  if (byHash) return byHash;

  return APP_ROUTES[0];
}
