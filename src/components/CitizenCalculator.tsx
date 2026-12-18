import { useEffect, useState } from 'react';
import { Sparkles, RotateCcw, Timer } from 'lucide-react';
import {
  createCitizenState,
  pressCitizenKey,
  SPEED_DRILLS,
  TVM_MISSIONS,
  type CitizenKey,
  type CitizenState,
} from '../engines/citizenEngine.ts';
import { formatIN } from '../engines/formatters.ts';
import { WorkingNoteActions } from './WorkingNoteActions.tsx';

const KEY_ROWS: { key: CitizenKey; cls?: string }[][] = [
  [
    { key: 'MRC', cls: 'op' },
    { key: 'M-', cls: 'op' },
    { key: 'M+', cls: 'op' },
    { key: 'GT', cls: 'gt-mu' },
    { key: 'MU', cls: 'gt-mu' },
  ],
  [
    { key: '→', cls: 'op' },
    { key: '7', cls: 'num' },
    { key: '8', cls: 'num' },
    { key: '9', cls: 'num' },
    { key: '÷', cls: 'op' },
  ],
  [
    { key: '+/-', cls: 'op' },
    { key: '4', cls: 'num' },
    { key: '5', cls: 'num' },
    { key: '6', cls: 'num' },
    { key: '×', cls: 'op' },
  ],
  [
    { key: '√', cls: 'op' },
    { key: '1', cls: 'num' },
    { key: '2', cls: 'num' },
    { key: '3', cls: 'num' },
    { key: '-', cls: 'op' },
  ],
  [
    { key: 'AC', cls: 'ac' },
    { key: '0', cls: 'num' },
    { key: '.', cls: 'num' },
    { key: '=', cls: 'eq' },
    { key: '+', cls: 'op' },
  ],
  [
    { key: 'CE', cls: 'op' },
    { key: '00', cls: 'num' },
    { key: '%', cls: 'op' },
  ],
];

export function CitizenCalculator() {
  const [calc, setCalc] = useState<CitizenState>(() => createCitizenState());
  const [trainerMode, setTrainerMode] = useState<'guided' | 'drill'>('guided');
  const [missionId, setMissionId] = useState<string>(TVM_MISSIONS[0].id);
  const [stepIdx, setStepIdx] = useState<number>(0);

  const [drillIdx, setDrillIdx] = useState<number>(0);
  const [drillKeys, setDrillKeys] = useState<number>(0);
  const [drillStartMs, setDrillStartMs] = useState<number | null>(null);
  const [drillElapsedSec, setDrillElapsedSec] = useState<number>(0);
  const [drillSolved, setDrillSolved] = useState<boolean>(false);

  const activeMission = TVM_MISSIONS.find((m) => m.id === missionId) ?? TVM_MISSIONS[0];
  const missionDone = stepIdx >= activeMission.steps.length;
  const expectedStep = trainerMode === 'guided' && !missionDone ? activeMission.steps[stepIdx] : null;
  const activeDrill = SPEED_DRILLS[drillIdx % SPEED_DRILLS.length];

  useEffect(() => {
    if (trainerMode !== 'drill' || drillStartMs === null || drillSolved) return;
    const timer = window.setInterval(() => {
      setDrillElapsedSec(Math.max(0, (Date.now() - drillStartMs) / 1000));
    }, 100);
    return () => window.clearInterval(timer);
  }, [trainerMode, drillStartMs, drillSolved]);

  const handleKey = (key: CitizenKey) => {
    const nextState = pressCitizenKey(calc, key);
    setCalc(nextState);

    if (trainerMode === 'guided') {
      if (expectedStep && key === expectedStep.key) {
        setStepIdx((i) => i + 1);
      } else if (key === 'AC') {
        setStepIdx(1 <= activeMission.steps.length && activeMission.steps[0].key === 'AC' ? 1 : 0);
      }
      return;
    }

    if (!drillSolved) {
      if (drillStartMs === null) setDrillStartMs(Date.now());
      setDrillKeys((k) => k + 1);
      const dispNum = parseFloat(nextState.display);
      if (Number.isFinite(dispNum) && Math.abs(dispNum - activeDrill.targetValue) <= activeDrill.tolerance) {
        setDrillSolved(true);
        if (drillStartMs !== null) {
          setDrillElapsedSec(Math.max(0.1, (Date.now() - drillStartMs) / 1000));
        }
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      const map: Record<string, CitizenKey> = {
        '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
        '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
        '.': '.', '+': '+', '-': '-', '*': '×', '/': '÷',
        '%': '%', Enter: '=', '=': '=', Backspace: '→', Escape: 'AC',
      };
      const k = map[e.key];
      if (k) {
        e.preventDefault();
        handleKey(k);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const selectMission = (id: string) => {
    setMissionId(id);
    setStepIdx(0);
    setCalc(createCitizenState());
  };

  const resetDrill = (nextIndex = drillIdx) => {
    setDrillIdx(nextIndex);
    setDrillKeys(0);
    setDrillStartMs(null);
    setDrillElapsedSec(0);
    setDrillSolved(false);
    setCalc(createCitizenState());
  };

  const tapeSummary = calc.tape.length > 0
    ? `CITIZEN CT-512 CALCULATION TAPE\n${calc.tape.join('\n')}\nFinal Display: ${calc.display} | GT: ${formatIN(calc.grandTotal, 5)}`
    : `${activeMission.title}\nSteps: ${activeMission.steps.map((s) => s.key).join(' → ')}\n${activeMission.targetNote}`;

  return (
    <div className="workspace-grid">
      <div className="citizen-chassis" aria-label="Citizen CT-512 12-Digit Simulator">
        <div className="citizen-top">
          <div>
            <span className="citizen-brand">LEKHALAB CT-512</span>
            <div style={{ fontSize: '0.68rem', color: '#94A3B8', marginTop: 2 }}>
              12-DIGIT · CHECK &amp; GT · ICAI PRACTICE
            </div>
          </div>
          <div className="solar-strip" title="Solar / Battery Simulator" />
        </div>

        <div className="lcd-screen">
          <div className="lcd-flags mono">
            <span>
              {calc.memory !== 0 ? `M:${formatIN(calc.memory, 2)} ` : ''}
              {calc.grandTotal !== 0 ? `GT:${formatIN(calc.grandTotal, 4)} ` : ''}
              {calc.constantOp ? `K(${calc.constantOp})` : ''}
            </span>
            <span>{calc.pendingOp ? `OP ${calc.pendingOp}` : calc.error ? 'ERR' : 'READY'}</span>
          </div>
          <div className="lcd-digits mono" data-testid="citizen-display">
            {calc.display}
          </div>
        </div>

        <div className="keypad">
          {KEY_ROWS.slice(0, 5).flat().map((btn) => {
            const isGuided = expectedStep?.key === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                className={`calc-key ${btn.cls ?? ''} ${isGuided ? 'guided-next' : ''}`}
                onClick={() => handleKey(btn.key)}
              >
                {btn.key}
              </button>
            );
          })}
          {KEY_ROWS[5].map((btn) => (
            <button
              key={btn.key}
              type="button"
              className={`calc-key ${btn.cls ?? ''} ${expectedStep?.key === btn.key ? 'guided-next' : ''}`}
              onClick={() => handleKey(btn.key)}
            >
              {btn.key}
            </button>
          ))}
          <div
            style={{
              gridColumn: 'span 2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.72rem',
              color: '#94A3B8',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: 10,
              padding: '0 8px',
            }}
          >
            Keyboard supported
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">
          <Sparkles size={18} color="#D97706" />
          CA Foundation Calculator Shortcut Trainer
        </h3>
        <p className="card-desc">
          ICAI permits only 12-digit non-scientific calculators like Citizen CT-512. Pick a mission and press the glowing gold key to master exam speed tricks.
        </p>

        <div className="seg-switch" style={{ marginBottom: 12 }}>
          <button
            type="button"
            className={`seg-btn ${trainerMode === 'guided' ? 'active' : ''}`}
            onClick={() => {
              setTrainerMode('guided');
              selectMission(missionId);
            }}
          >
            Guided Tricks
          </button>
          <button
            type="button"
            className={`seg-btn ${trainerMode === 'drill' ? 'active' : ''}`}
            onClick={() => {
              setTrainerMode('drill');
              resetDrill(drillIdx);
            }}
          >
            Timed Speed Drills
          </button>
        </div>

        {trainerMode === 'guided' ? (
          <>
            <div className="preset-row">
              {TVM_MISSIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`chip-btn ${m.id === missionId ? 'active' : ''}`}
                  onClick={() => selectMission(m.id)}
                >
                  {m.title.split('(')[0].trim()}
                </button>
              ))}
            </div>

            <div className="mission-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: '0.9rem' }}>{activeMission.title}</strong>
                <button type="button" className="chip-btn" onClick={() => selectMission(missionId)}>
                  <RotateCcw size={12} style={{ marginRight: 4, verticalAlign: '-2px' }} />
                  Reset
                </button>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#0B554F', marginTop: 4 }}>
                {missionDone
                  ? `Completed! ${activeMission.targetNote}`
                  : `Next key: Press "${expectedStep?.key}" — ${expectedStep?.hint}`}
              </div>
              <div className="step-badges mono">
                {activeMission.steps.map((s, idx) => (
                  <span
                    key={`${s.key}-${idx}`}
                    className={`step-chip ${idx < stepIdx ? 'done' : idx === stepIdx ? 'current' : ''}`}
                  >
                    {s.key}
                  </span>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="mission-box" style={{ background: drillSolved ? '#DCFCE7' : '#FEF3C7', borderColor: drillSolved ? '#16A34A' : '#F59E0B' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#92400E', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Timer size={14} />
                Drill {(drillIdx % SPEED_DRILLS.length) + 1} of {SPEED_DRILLS.length} · {drillElapsedSec.toFixed(1)}s · {drillKeys} keys (Par {activeDrill.parKeys})
              </span>
              <button type="button" className="chip-btn" onClick={() => resetDrill((drillIdx + 1) % SPEED_DRILLS.length)}>
                Next Drill
              </button>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem', marginTop: 6 }}>
              {activeDrill.question}
            </div>
            <div style={{ fontSize: '0.8rem', marginTop: 5, color: drillSolved ? '#166534' : '#78350F' }}>
              {drillSolved
                ? `Solved in ${drillElapsedSec.toFixed(1)}s using ${drillKeys} keys! Target ~${activeDrill.targetValue}`
                : `Solve without pen & paper. Hint: ${activeDrill.hint}`}
            </div>
          </div>
        )}

        <div style={{ marginTop: 12 }}>
          <strong style={{ fontSize: '0.84rem' }}>Live Register &amp; Tape</strong>
          <div
            className="mono"
            style={{
              marginTop: 6,
              padding: 12,
              borderRadius: 12,
              background: '#FAF8F3',
              border: '1px solid #E2DAC8',
              fontSize: '0.79rem',
              minHeight: 112,
              lineHeight: 1.55,
            }}
          >
            {calc.tape.length === 0 ? (
              <span style={{ color: '#64748B' }}>
                Tap keys or type numbers on your keyboard to record steps here...
              </span>
            ) : (
              calc.tape.map((line, i) => <div key={i}>{line}</div>)
            )}
          </div>
        </div>

        <WorkingNoteActions
          workingNoteText={tapeSummary}
          shareTitle="Citizen CT-512 CA Foundation Shortcut"
        />
      </div>
    </div>
  );
}
