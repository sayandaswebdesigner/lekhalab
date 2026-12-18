import { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { calculateBep, calculateFinancialRatios } from '../engines/costingRatios.ts';
import { formatIN, formatINR } from '../engines/formatters.ts';
import { WorkingNoteActions } from './WorkingNoteActions.tsx';

export function RatiosBepTool() {
  const [mode, setMode] = useState<'bep' | 'ratios'>('bep');

  // BEP state
  const [fixedCost, setFixedCost] = useState<number>(200000);
  const [sellingPrice, setSellingPrice] = useState<number>(100);
  const [variableCost, setVariableCost] = useState<number>(60);
  const [actualUnits, setActualUnits] = useState<number>(7000);
  const [targetProfit, setTargetProfit] = useState<number>(100000);

  // Ratios state
  const [currentAssets, setCurrentAssets] = useState<number>(400000);
  const [inventory, setInventory] = useState<number>(100000);
  const [prepaid, setPrepaid] = useState<number>(20000);
  const [currentLiabilities, setCurrentLiabilities] = useState<number>(200000);
  const [totalDebt, setTotalDebt] = useState<number>(300000);
  const [equity, setEquity] = useState<number>(600000);
  const [netSales, setNetSales] = useState<number>(1000000);
  const [grossProfit, setGrossProfit] = useState<number>(300000);
  const [netProfit, setNetProfit] = useState<number>(150000);

  const bep = useMemo(
    () =>
      calculateBep({
        fixedCost,
        sellingPrice,
        variableCost,
        actualSalesUnits: actualUnits,
        targetProfit,
      }),
    [fixedCost, sellingPrice, variableCost, actualUnits, targetProfit]
  );

  const ratios = useMemo(
    () =>
      calculateFinancialRatios({
        currentAssets,
        inventory,
        prepaidExpenses: prepaid,
        currentLiabilities,
        totalDebt,
        shareholdersEquity: equity,
        netSales,
        grossProfit,
        netProfit,
      }),
    [currentAssets, inventory, prepaid, currentLiabilities, totalDebt, equity, netSales, grossProfit, netProfit]
  );

  return (
    <div className="workspace-grid">
      <div className="card">
        <h3 className="card-title">
          <TrendingUp size={18} color="#0F766E" />
          Costing (BEP) &amp; Balance Sheet Ratios
        </h3>
        <p className="card-desc">
          Built for Cost Accounting, Class 12 Accountancy &amp; CA Inter FM working notes—outputs every intermediate formula cleanly.
        </p>

        <div className="seg-switch">
          <button
            type="button"
            className={`seg-btn ${mode === 'bep' ? 'active' : ''}`}
            onClick={() => setMode('bep')}
          >
            Break-Even &amp; CVP
          </button>
          <button
            type="button"
            className={`seg-btn ${mode === 'ratios' ? 'active' : ''}`}
            onClick={() => setMode('ratios')}
          >
            Accounting Ratios
          </button>
        </div>

        {mode === 'bep' ? (
          <div className="field-grid">
            <div className="field full">
              <label htmlFor="bep-fc">Total Fixed Costs (₹)</label>
              <input id="bep-fc" type="number" value={fixedCost} onChange={(e) => setFixedCost(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="bep-sp">Selling Price / Unit (₹)</label>
              <input id="bep-sp" type="number" value={sellingPrice} onChange={(e) => setSellingPrice(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="bep-vc">Variable Cost / Unit (₹)</label>
              <input id="bep-vc" type="number" value={variableCost} onChange={(e) => setVariableCost(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="bep-act">Actual / Expected Sales (Units)</label>
              <input id="bep-act" type="number" value={actualUnits} onChange={(e) => setActualUnits(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="bep-tp">Desired Target Profit (₹)</label>
              <input id="bep-tp" type="number" value={targetProfit} onChange={(e) => setTargetProfit(Number(e.target.value) || 0)} />
            </div>
          </div>
        ) : (
          <div className="field-grid">
            <div className="field">
              <label htmlFor="rat-ca">Current Assets (₹)</label>
              <input id="rat-ca" type="number" value={currentAssets} onChange={(e) => setCurrentAssets(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="rat-cl">Current Liabilities (₹)</label>
              <input id="rat-cl" type="number" value={currentLiabilities} onChange={(e) => setCurrentLiabilities(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="rat-inv">Closing Inventory / Stock (₹)</label>
              <input id="rat-inv" type="number" value={inventory} onChange={(e) => setInventory(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="rat-pre">Prepaid Expenses (₹)</label>
              <input id="rat-pre" type="number" value={prepaid} onChange={(e) => setPrepaid(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="rat-debt">Total Debt (₹)</label>
              <input id="rat-debt" type="number" value={totalDebt} onChange={(e) => setTotalDebt(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="rat-eq">Shareholders&apos; Equity (₹)</label>
              <input id="rat-eq" type="number" value={equity} onChange={(e) => setEquity(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="rat-sales">Net Sales / Revenue (₹)</label>
              <input id="rat-sales" type="number" value={netSales} onChange={(e) => setNetSales(Number(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label htmlFor="rat-gp">Gross Profit (₹)</label>
              <input id="rat-gp" type="number" value={grossProfit} onChange={(e) => setGrossProfit(Number(e.target.value) || 0)} />
            </div>
            <div className="field full">
              <label htmlFor="rat-np">Net Profit After Tax (₹)</label>
              <input id="rat-np" type="number" value={netProfit} onChange={(e) => setNetProfit(Number(e.target.value) || 0)} />
            </div>
          </div>
        )}
      </div>

      <div className="card">
        {mode === 'bep' ? (
          bep.valid ? (
            <>
              <div className="kpi-strip">
                <div className="kpi-box highlight">
                  <div className="kpi-label">BEP (Units)</div>
                  <div className="kpi-value mono">{formatIN(bep.bepUnits)}</div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-label">BEP (Sales)</div>
                  <div className="kpi-value mono">{formatINR(bep.bepSalesValue)}</div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-label">P/V Ratio</div>
                  <div className="kpi-value mono">{bep.pvRatioPercent}%</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {bep.steps.map((step, idx) => (
                  <div key={idx} className="formula-banner mono" style={{ marginBottom: 0 }}>
                    <strong>{idx + 1}.</strong> {step}
                  </div>
                ))}
              </div>
              <WorkingNoteActions workingNoteText={bep.workingNoteText} shareTitle="Break-Even & CVP Working Note" />
            </>
          ) : (
            <div className="formula-banner" style={{ borderLeftColor: '#DC2626', background: '#FEF2F2' }}>
              {bep.errorMessage}
            </div>
          )
        ) : (
          <>
            <div className="ratio-grid">
              {ratios.items.map((item) => (
                <div key={item.name} className="ratio-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{item.name}</span>
                    <span className={`badge-${item.status === 'healthy' ? 'ok' : item.status}`}>
                      {item.status === 'healthy' ? 'Strong' : item.status === 'watch' ? 'Check' : 'Info'}
                    </span>
                  </div>
                  <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, margin: '6px 0 4px', color: '#0F766E' }}>
                    {item.valueLabel}
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#525B68' }}>{item.idealNote}</div>
                  <div className="mono" style={{ fontSize: '0.72rem', marginTop: 6, color: '#334155' }}>
                    {item.formulaStep}
                  </div>
                </div>
              ))}
            </div>
            <WorkingNoteActions workingNoteText={ratios.workingNoteText} shareTitle="Accounting Ratios Working Note" />
          </>
        )}
      </div>
    </div>
  );
}
