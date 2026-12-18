export type CitizenKey =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '00' | '.'
  | '+' | '-' | '×' | '÷' | '=' | '%' | '√' | '+/-'
  | 'M+' | 'M-' | 'MRC' | 'GT' | 'MU' | 'CE' | 'AC' | '→';

export interface CitizenState {
  display: string;
  accumulator: number | null;
  pendingOp: '+' | '-' | '×' | '÷' | null;
  constantOperand: number | null;
  constantOp: '+' | '-' | '×' | '÷' | null;
  enteringNew: boolean;
  memory: number;
  grandTotal: number;
  mrcPressedOnce: boolean;
  gtPressedOnce: boolean;
  error: boolean;
  tape: string[];
}

export interface GuidedMission {
  id: string;
  title: string;
  subtitle: string;
  targetNote: string;
  steps: { key: CitizenKey; hint: string }[];
}

export const TVM_MISSIONS: GuidedMission[] = [
  {
    id: 'pv-annuity-10',
    title: 'PV of Ordinary Annuity (₹1 at 10% for 3 yrs)',
    subtitle: 'CA Foundation Paper 3 — classic GT shortcut',
    targetNote: 'Multiply the final GT display (2.48685...) by your yearly installment (e.g. ₹10,000 × 2.48685 = ₹24,868.52).',
    steps: [
      { key: 'AC', hint: 'Clear all registers & GT' },
      { key: '1', hint: 'Enter 1' },
      { key: '÷', hint: 'Press ÷' },
      { key: '1', hint: 'Enter 1' },
      { key: '.', hint: 'Decimal point' },
      { key: '1', hint: '1.1 (1 + 10%)' },
      { key: '=', hint: 'Year 1 PV factor (0.90909)' },
      { key: '=', hint: 'Year 2 PV factor (0.82644)' },
      { key: '=', hint: 'Year 3 PV factor (0.75131)' },
      { key: 'GT', hint: 'Sum all 3 years = 2.48685!' },
    ],
  },
  {
    id: 'ci-factor-8',
    title: 'Compound Amount Factor ((1 + 8%)³)',
    subtitle: 'Repeat × shortcut for Compound Interest',
    targetNote: 'Start with Principal or 1, multiply by 1.08, and tap = for each compounding year.',
    steps: [
      { key: 'AC', hint: 'Clear display' },
      { key: '1', hint: 'Enter 1' },
      { key: '.', hint: 'Decimal' },
      { key: '0', hint: '0' },
      { key: '8', hint: '1.08 (1 + 8%)' },
      { key: '×', hint: 'Press ×' },
      { key: '1', hint: 'Enter 1 (or Principal)' },
      { key: '=', hint: 'After Year 1 (1.08)' },
      { key: '=', hint: 'After Year 2 (1.1664)' },
      { key: '=', hint: 'After Year 3 (1.259712)' },
    ],
  },
  {
    id: 'markup-25',
    title: 'Selling Price via Mark-Up (Cost ₹800 + 25% profit on SP)',
    subtitle: 'MU key trick for Costing & Commerce',
    targetNote: 'Press Cost ÷ Margin % MU (or Cost MU Rate %) — on Citizen CT-512, A ÷ B MU computes A / (1 − B/100) or margin.',
    steps: [
      { key: 'AC', hint: 'Clear display' },
      { key: '8', hint: '8' },
      { key: '0', hint: '0' },
      { key: '0', hint: 'Cost = 800' },
      { key: '÷', hint: 'Press ÷' },
      { key: '2', hint: '2' },
      { key: '5', hint: '25% margin on Sales' },
      { key: 'MU', hint: 'Mark-Up gives ₹1,066.67!' },
    ],
  },
];

export interface SpeedDrill {
  id: string;
  question: string;
  targetValue: number;
  tolerance: number;
  parKeys: number;
  hint: string;
}

export const SPEED_DRILLS: SpeedDrill[] = [
  {
    id: 'drill-pv-4',
    question: 'Compute PV of ₹1/yr Annuity at 10% for 4 years using GT',
    targetValue: 3.169865,
    tolerance: 0.001,
    parKeys: 11,
    hint: 'AC → 1 ÷ 1.1 = = = = → GT',
  },
  {
    id: 'drill-ci-4',
    question: 'Compute (1.12)^4 Compound Factor using repeat =',
    targetValue: 1.573519,
    tolerance: 0.001,
    parKeys: 11,
    hint: 'AC → 1.12 × 1 = = = =',
  },
  {
    id: 'drill-mu-20',
    question: 'Cost ₹1,200 with 20% Margin on Selling Price — find Selling Price via MU',
    targetValue: 1500,
    tolerance: 0.5,
    parKeys: 9,
    hint: 'AC → 1200 ÷ 20 MU',
  },
  {
    id: 'drill-wdv-2',
    question: 'WDV after 2 years on ₹50,000 asset @ 20% p.a.',
    targetValue: 32000,
    tolerance: 1,
    parKeys: 13,
    hint: 'AC → 50000 - 20 % → - 20 % (or × 0.8 = =)',
  },
];

export function createCitizenState(): CitizenState {
  return {
    display: '0',
    accumulator: null,
    pendingOp: null,
    constantOperand: null,
    constantOp: null,
    enteringNew: true,
    memory: 0,
    grandTotal: 0,
    mrcPressedOnce: false,
    gtPressedOnce: false,
    error: false,
    tape: [],
  };
}

function formatCalcDisplay(num: number): string {
  if (!Number.isFinite(num)) return 'Error';
  if (Math.abs(num) >= 1e12) return num.toExponential(6);
  const rounded = Number(num.toPrecision(12));
  const s = rounded.toString();
  return s.length > 13 ? rounded.toPrecision(10) : s;
}

function applyBinaryOp(a: number, b: number, op: '+' | '-' | '×' | '÷'): number {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      return b === 0 ? NaN : a / b;
  }
}

export function pressCitizenKey(state: CitizenState, key: CitizenKey): CitizenState {
  if (key === 'AC') {
    return createCitizenState();
  }

  if (state.error && key !== 'CE') {
    return state;
  }

  if (key === 'CE') {
    return {
      ...state,
      display: '0',
      enteringNew: true,
      error: false,
      mrcPressedOnce: false,
      gtPressedOnce: false,
    };
  }

  const nextBase: CitizenState = {
    ...state,
    mrcPressedOnce: key === 'MRC' ? state.mrcPressedOnce : false,
    gtPressedOnce: key === 'GT' ? state.gtPressedOnce : false,
  };

  if (key === '→') {
    if (nextBase.enteringNew) return nextBase;
    const trimmed = nextBase.display.length > 1 ? nextBase.display.slice(0, -1) : '0';
    return { ...nextBase, display: trimmed === '-' ? '0' : trimmed };
  }

  if (key === '+/-') {
    const val = parseFloat(nextBase.display) || 0;
    return { ...nextBase, display: formatCalcDisplay(-val) };
  }

  if (key === '√') {
    const val = parseFloat(nextBase.display) || 0;
    if (val < 0) return { ...nextBase, display: 'Error', error: true, enteringNew: true };
    const res = Math.sqrt(val);
    const entry = `√(${formatCalcDisplay(val)}) = ${formatCalcDisplay(res)}`;
    return {
      ...nextBase,
      display: formatCalcDisplay(res),
      enteringNew: true,
      tape: [...nextBase.tape.slice(-11), entry],
    };
  }

  // Digit & decimal entry
  if ((key >= '0' && key <= '9') || key === '00' || key === '.') {
    let disp = nextBase.enteringNew ? '' : nextBase.display;
    if (key === '.') {
      if (disp === '') disp = '0.';
      else if (!disp.includes('.')) disp += '.';
    } else if (key === '00') {
      if (disp === '' || disp === '0') disp = '0';
      else disp += '00';
    } else {
      if (disp === '0') disp = key;
      else disp += key;
    }
    if (disp.replace('-', '').replace('.', '').length > 12) {
      return nextBase;
    }
    return { ...nextBase, display: disp || '0', enteringNew: false };
  }

  const currentVal = parseFloat(nextBase.display) || 0;

  // Memory keys
  if (key === 'M+' || key === 'M-') {
    let val = currentVal;
    let nextAcc = nextBase.accumulator;
    let nextOp = nextBase.pendingOp;
    let nextDisp = nextBase.display;
    if (nextBase.pendingOp && nextBase.accumulator !== null && !nextBase.enteringNew) {
      val = applyBinaryOp(nextBase.accumulator, currentVal, nextBase.pendingOp);
      if (!Number.isFinite(val)) return { ...nextBase, display: 'Error', error: true, enteringNew: true };
      nextDisp = formatCalcDisplay(val);
      nextAcc = null;
      nextOp = null;
    }
    const delta = key === 'M+' ? val : -val;
    return {
      ...nextBase,
      display: nextDisp,
      accumulator: nextAcc,
      pendingOp: nextOp,
      memory: nextBase.memory + delta,
      enteringNew: true,
      tape: [...nextBase.tape.slice(-11), `${key}: ${formatCalcDisplay(val)}`],
    };
  }

  if (key === 'MRC') {
    if (nextBase.mrcPressedOnce) {
      return { ...nextBase, memory: 0, mrcPressedOnce: false };
    }
    return {
      ...nextBase,
      display: formatCalcDisplay(nextBase.memory),
      enteringNew: true,
      mrcPressedOnce: true,
    };
  }

  if (key === 'GT') {
    if (nextBase.gtPressedOnce) {
      return { ...nextBase, grandTotal: 0, gtPressedOnce: false };
    }
    return {
      ...nextBase,
      display: formatCalcDisplay(nextBase.grandTotal),
      enteringNew: true,
      gtPressedOnce: true,
      tape: [...nextBase.tape.slice(-11), `GT = ${formatCalcDisplay(nextBase.grandTotal)}`],
    };
  }

  if (key === 'MU') {
    if (nextBase.pendingOp === '÷' && nextBase.accumulator !== null) {
      // Selling Price from Cost ÷ Margin%: Cost / (1 - Margin/100)
      const denom = 1 - currentVal / 100;
      if (denom === 0) return { ...nextBase, display: 'Error', error: true, enteringNew: true };
      const res = nextBase.accumulator / denom;
      return {
        ...nextBase,
        display: formatCalcDisplay(res),
        accumulator: null,
        pendingOp: null,
        enteringNew: true,
        grandTotal: nextBase.grandTotal + res,
        tape: [...nextBase.tape.slice(-11), `${formatCalcDisplay(nextBase.accumulator)} MU ${currentVal}% = ${formatCalcDisplay(res)}`],
      };
    }
    if (nextBase.pendingOp === '×' && nextBase.accumulator !== null) {
      const res = nextBase.accumulator * (1 + currentVal / 100);
      return {
        ...nextBase,
        display: formatCalcDisplay(res),
        accumulator: null,
        pendingOp: null,
        enteringNew: true,
        grandTotal: nextBase.grandTotal + res,
        tape: [...nextBase.tape.slice(-11), `${formatCalcDisplay(nextBase.accumulator)} + ${currentVal}% MU = ${formatCalcDisplay(res)}`],
      };
    }
    return nextBase;
  }

  if (key === '%') {
    if (nextBase.accumulator !== null && nextBase.pendingOp) {
      const pctVal =
        nextBase.pendingOp === '+' || nextBase.pendingOp === '-'
          ? (nextBase.accumulator * currentVal) / 100
          : currentVal / 100;
      const res = applyBinaryOp(nextBase.accumulator, pctVal, nextBase.pendingOp);
      if (!Number.isFinite(res)) return { ...nextBase, display: 'Error', error: true, enteringNew: true };
      return {
        ...nextBase,
        display: formatCalcDisplay(res),
        accumulator: null,
        pendingOp: null,
        enteringNew: true,
        grandTotal: nextBase.grandTotal + res,
        tape: [...nextBase.tape.slice(-11), `${formatCalcDisplay(nextBase.accumulator)} ${nextBase.pendingOp} ${currentVal}% = ${formatCalcDisplay(res)}`],
      };
    }
    return { ...nextBase, display: formatCalcDisplay(currentVal / 100), enteringNew: true };
  }

  // Binary operator (+, -, ×, ÷)
  if (key === '+' || key === '-' || key === '×' || key === '÷') {
    let nextAcc = currentVal;
    let nextDisp = nextBase.display;
    const tape = [...nextBase.tape];
    if (nextBase.pendingOp && nextBase.accumulator !== null && !nextBase.enteringNew) {
      nextAcc = applyBinaryOp(nextBase.accumulator, currentVal, nextBase.pendingOp);
      if (!Number.isFinite(nextAcc)) return { ...nextBase, display: 'Error', error: true, enteringNew: true };
      nextDisp = formatCalcDisplay(nextAcc);
      tape.push(`${formatCalcDisplay(nextBase.accumulator)} ${nextBase.pendingOp} ${currentVal} = ${nextDisp}`);
    }
    return {
      ...nextBase,
      display: nextDisp,
      accumulator: nextAcc,
      pendingOp: key,
      constantOperand: null,
      constantOp: null,
      enteringNew: true,
      tape: tape.slice(-12),
    };
  }

  // Equals (=) — supports Citizen constant-K repeat (= = =) for CA Foundation PV / CI tricks
  if (key === '=') {
    if (nextBase.pendingOp && nextBase.accumulator !== null) {
      // Standard Citizen constant convention:
      // For × and ÷, the FIRST operand becomes constant on repeat = when user sets rate first (1.08 × P = =) or divisor stays constant (A ÷ 1.1 = = =)
      const constOp = nextBase.pendingOp;
      const constVal =
        constOp === '×' ? nextBase.accumulator : currentVal;
      const res = applyBinaryOp(nextBase.accumulator, currentVal, constOp);
      if (!Number.isFinite(res)) return { ...nextBase, display: 'Error', error: true, enteringNew: true };
      const disp = formatCalcDisplay(res);
      return {
        ...nextBase,
        display: disp,
        accumulator: null,
        pendingOp: null,
        constantOperand: constVal,
        constantOp: constOp,
        enteringNew: true,
        grandTotal: nextBase.grandTotal + res,
        tape: [...nextBase.tape.slice(-11), `${formatCalcDisplay(nextBase.accumulator)} ${constOp} ${currentVal} = ${disp}`],
      };
    }

    if (nextBase.constantOp && nextBase.constantOperand !== null) {
      const res = applyBinaryOp(currentVal, nextBase.constantOperand, nextBase.constantOp);
      if (!Number.isFinite(res)) return { ...nextBase, display: 'Error', error: true, enteringNew: true };
      const disp = formatCalcDisplay(res);
      return {
        ...nextBase,
        display: disp,
        enteringNew: true,
        grandTotal: nextBase.grandTotal + res,
        tape: [...nextBase.tape.slice(-11), `${formatCalcDisplay(currentVal)} ${nextBase.constantOp} ${formatCalcDisplay(nextBase.constantOperand)} = ${disp}`],
      };
    }
  }

  return nextBase;
}
