import { formatINR, round2 } from './formatters.ts';

export type TransactionPresetId =
  | 'cash_purchase'
  | 'credit_sale'
  | 'capital_introduced'
  | 'rent_paid'
  | 'depreciation_charged'
  | 'cash_drawings'
  | 'bank_deposit'
  | 'bad_debts';

export interface JournalLine {
  particulars: string;
  side: 'Dr' | 'Cr';
  amount: number;
  traditionalRule: string;
  modernRule: string;
}

export interface JournalTemplate {
  id: TransactionPresetId;
  title: string;
  exampleNarration: string;
  supportsGst: boolean;
}

export const JOURNAL_TEMPLATES: JournalTemplate[] = [
  { id: 'cash_purchase', title: 'Goods Purchased in Cash', exampleNarration: 'Being goods purchased for cash', supportsGst: true },
  { id: 'credit_sale', title: 'Goods Sold on Credit (to Debtor)', exampleNarration: 'Being goods sold on credit', supportsGst: true },
  { id: 'capital_introduced', title: 'Business Started with Cash / Bank', exampleNarration: 'Being capital introduced by proprietor', supportsGst: false },
  { id: 'rent_paid', title: 'Office Rent / Salary Paid', exampleNarration: 'Being office rent paid', supportsGst: true },
  { id: 'depreciation_charged', title: 'Depreciation Charged on Machinery', exampleNarration: 'Being depreciation provided on machinery', supportsGst: false },
  { id: 'cash_drawings', title: 'Cash Withdrawn for Personal Use', exampleNarration: 'Being cash withdrawn for personal use (Drawings)', supportsGst: false },
  { id: 'bank_deposit', title: 'Cash Deposited into Bank', exampleNarration: 'Being cash deposited into bank (Contra)', supportsGst: false },
  { id: 'bad_debts', title: 'Bad Debts Written Off', exampleNarration: 'Being amount irrecoverable written off as bad debts', supportsGst: false },
];

export interface JournalEntryResult {
  lines: JournalLine[];
  totalDebit: number;
  totalCredit: number;
  narration: string;
  workingNoteText: string;
}

export function buildJournalEntry(params: {
  presetId: TransactionPresetId;
  partyName: string;
  baseAmount: number;
  gstRatePercent: number;
  interState: boolean;
}): JournalEntryResult {
  const base = round2(Math.max(0, params.baseAmount));
  const party = params.partyName.trim() || 'Rohan Traders';
  const tpl = JOURNAL_TEMPLATES.find((t) => t.id === params.presetId) ?? JOURNAL_TEMPLATES[0];
  const gstRate = tpl.supportsGst ? Math.max(0, params.gstRatePercent) : 0;
  const gstTotal = round2((base * gstRate) / 100);
  const halfGst = round2(gstTotal / 2);
  const secondHalfGst = round2(gstTotal - halfGst);
  const gross = round2(base + gstTotal);
  const lines: JournalLine[] = [];

  const pushInputGstCrOrDr = (kind: 'Input' | 'Output', side: 'Dr' | 'Cr') => {
    if (gstTotal <= 0) return;
    if (params.interState) {
      lines.push({
        particulars: `${kind} IGST A/c`,
        side,
        amount: gstTotal,
        traditionalRule: 'Nominal / Tax Control A/c',
        modernRule: kind === 'Input' ? 'Asset (ITC) increases → Dr' : 'Liability (Output GST) increases → Cr',
      });
    } else {
      lines.push({
        particulars: `${kind} CGST A/c`,
        side,
        amount: halfGst,
        traditionalRule: 'Nominal / Tax Control A/c',
        modernRule: kind === 'Input' ? 'Asset (ITC) increases → Dr' : 'Liability increases → Cr',
      });
      lines.push({
        particulars: `${kind} SGST A/c`,
        side,
        amount: secondHalfGst,
        traditionalRule: 'Nominal / Tax Control A/c',
        modernRule: kind === 'Input' ? 'Asset (ITC) increases → Dr' : 'Liability increases → Cr',
      });
    }
  };

  switch (params.presetId) {
    case 'cash_purchase':
      lines.push({
        particulars: 'Purchases A/c',
        side: 'Dr',
        amount: base,
        traditionalRule: 'Nominal A/c: Debit all expenses',
        modernRule: 'Expense increases → Debit',
      });
      pushInputGstCrOrDr('Input', 'Dr');
      lines.push({
        particulars: 'Cash A/c',
        side: 'Cr',
        amount: gross,
        traditionalRule: 'Real A/c: Credit what goes out',
        modernRule: 'Asset decreases → Credit',
      });
      break;

    case 'credit_sale':
      lines.push({
        particulars: `${party} A/c`,
        side: 'Dr',
        amount: gross,
        traditionalRule: 'Personal A/c: Debit the receiver',
        modernRule: 'Asset (Debtor) increases → Debit',
      });
      lines.push({
        particulars: 'Sales A/c',
        side: 'Cr',
        amount: base,
        traditionalRule: 'Nominal A/c: Credit all incomes & gains',
        modernRule: 'Revenue increases → Credit',
      });
      pushInputGstCrOrDr('Output', 'Cr');
      break;

    case 'capital_introduced':
      lines.push({
        particulars: 'Cash / Bank A/c',
        side: 'Dr',
        amount: base,
        traditionalRule: 'Real A/c: Debit what comes in',
        modernRule: 'Asset increases → Debit',
      });
      lines.push({
        particulars: 'Capital A/c',
        side: 'Cr',
        amount: base,
        traditionalRule: 'Personal A/c: Credit the giver (Proprietor)',
        modernRule: 'Capital / Owner Equity increases → Credit',
      });
      break;

    case 'rent_paid':
      lines.push({
        particulars: 'Rent A/c',
        side: 'Dr',
        amount: base,
        traditionalRule: 'Nominal A/c: Debit all expenses',
        modernRule: 'Expense increases → Debit',
      });
      pushInputGstCrOrDr('Input', 'Dr');
      lines.push({
        particulars: 'Bank / Cash A/c',
        side: 'Cr',
        amount: gross,
        traditionalRule: 'Real A/c: Credit what goes out',
        modernRule: 'Asset decreases → Credit',
      });
      break;

    case 'depreciation_charged':
      lines.push({
        particulars: 'Depreciation A/c',
        side: 'Dr',
        amount: base,
        traditionalRule: 'Nominal A/c: Debit all expenses & losses',
        modernRule: 'Expense increases → Debit',
      });
      lines.push({
        particulars: 'Machinery A/c',
        side: 'Cr',
        amount: base,
        traditionalRule: 'Real A/c: Reduction in asset value',
        modernRule: 'Asset decreases → Credit',
      });
      break;

    case 'cash_drawings':
      lines.push({
        particulars: 'Drawings A/c',
        side: 'Dr',
        amount: base,
        traditionalRule: 'Personal A/c: Debit the receiver (Proprietor)',
        modernRule: 'Capital decreases → Debit',
      });
      lines.push({
        particulars: 'Cash A/c',
        side: 'Cr',
        amount: base,
        traditionalRule: 'Real A/c: Credit what goes out',
        modernRule: 'Asset decreases → Credit',
      });
      break;

    case 'bank_deposit':
      lines.push({
        particulars: 'Bank A/c',
        side: 'Dr',
        amount: base,
        traditionalRule: 'Personal A/c: Debit the receiver (Bank)',
        modernRule: 'Asset (Bank) increases → Debit',
      });
      lines.push({
        particulars: 'Cash A/c',
        side: 'Cr',
        amount: base,
        traditionalRule: 'Real A/c: Credit what goes out',
        modernRule: 'Asset (Cash) decreases → Credit',
      });
      break;

    case 'bad_debts':
      lines.push({
        particulars: 'Bad Debts A/c',
        side: 'Dr',
        amount: base,
        traditionalRule: 'Nominal A/c: Debit all losses',
        modernRule: 'Expense / Loss increases → Debit',
      });
      lines.push({
        particulars: `${party} A/c`,
        side: 'Cr',
        amount: base,
        traditionalRule: 'Personal A/c: Debtor balance written off',
        modernRule: 'Asset (Debtor) decreases → Credit',
      });
      break;
  }

  const totalDebit = round2(lines.filter((l) => l.side === 'Dr').reduce((s, l) => s + l.amount, 0));
  const totalCredit = round2(lines.filter((l) => l.side === 'Cr').reduce((s, l) => s + l.amount, 0));
  const narration = gstRate > 0 ? `${tpl.exampleNarration} @ ${gstRate}% ${params.interState ? 'IGST' : 'CGST+SGST'}.` : `${tpl.exampleNarration}.`;

  const workingNoteText = [
    `JOURNAL ENTRY (${tpl.title})`,
    ...lines.map((l) =>
      l.side === 'Dr'
        ? `${l.particulars} ... Dr.   ${formatINR(l.amount, 2)}   [${l.modernRule}]`
        : `    To ${l.particulars}     ${formatINR(l.amount, 2)}   [${l.modernRule}]`
    ),
    `(${narration})`,
    `Total Dr = ${formatINR(totalDebit, 2)} | Total Cr = ${formatINR(totalCredit, 2)}`,
  ].join('\n');

  return { lines, totalDebit, totalCredit, narration, workingNoteText };
}
