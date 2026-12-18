import { useMemo, useState } from 'react';
import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react';
import {
  calculateMachineryLedger,
  type FiscalCycle,
  type LedgerMethod,
  type MachineAssetInput,
} from '../engines/machineryLedger.ts';
import { formatINR } from '../engines/formatters.ts';
import { WorkingNoteActions } from './WorkingNoteActions.tsx';

const DEFAULT_ASSETS: MachineAssetInput[] = [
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
];

export function MachineryLedgerTool() {
  const [method, setMethod] = useState<LedgerMethod>('WDV');
  const [ratePercent, setRatePercent] = useState<number>(10);
  const [fiscalCycle, setFiscalCycle] = useState<FiscalCycle>('APR_MAR');
  const [assets, setAssets] = useState<MachineAssetInput[]>(DEFAULT_ASSETS);

  const ledger = useMemo(
    () =>
      calculateMachineryLedger({
        method,
        ratePercent,
        fiscalCycle,
        assets,
      }),
    [method, ratePercent, fiscalCycle, assets]
  );

  const updateAsset = (id: string, patch: Partial<MachineAssetInput>) => {
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const addAsset = () => {
    const nextNum = assets.length + 1;
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI'][nextNum - 1] ?? `${nextNum}`;
    setAssets((prev) => [
      ...prev,
      {
        id: `m${Date.now()}`,
        label: `Machinery ${roman}`,
        purchaseDate: '2025-07-01',
        cost: 50000,
        sold: false,
        saleDate: '2026-03-31',
        saleProceeds: 40000,
      },
    ]);
  };

  const removeAsset = (id: string) => {
    if (assets.length <= 1) return;
    setAssets((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="workspace-grid">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <h3 className="card-title" style={{ margin: 0 }}>
            <FileSpreadsheet size={18} color="#0F766E" />
            Machinery T-Account Ledger Builder
          </h3>
          {assets.length < 5 && (
            <button type="button" className="chip-btn active" onClick={addAsset}>
              <Plus size={13} style={{ verticalAlign: '-2px', marginRight: 3 }} />
              Add Machine
            </button>
          )}
        </div>
        <p className="card-desc" style={{ marginTop: 4 }}>
          Enter purchase dates, installations &amp; mid-year sales. Automatically computes pro-rata months, Profit/Loss on Sale, and balanced Dr. / Cr. Ledger A/c.
        </p>

        <div className="seg-switch">
          <button
            type="button"
            className={`seg-btn ${method === 'SLM' ? 'active' : ''}`}
            onClick={() => setMethod('SLM')}
          >
            SLM (Original Cost)
          </button>
          <button
            type="button"
            className={`seg-btn ${method === 'WDV' ? 'active' : ''}`}
            onClick={() => setMethod('WDV')}
          >
            WDV (Diminishing)
          </button>
        </div>

        <div className="field-grid" style={{ marginBottom: 12 }}>
          <div className="field">
            <label htmlFor="ml-rate">Depreciation Rate (% p.a.)</label>
            <input
              id="ml-rate"
              type="number"
              min={1}
              max={100}
              value={ratePercent}
              onChange={(e) => setRatePercent(Number(e.target.value) || 0)}
            />
          </div>
          <div className="field">
            <label htmlFor="ml-fy">Accounting Year</label>
            <select
              id="ml-fy"
              value={fiscalCycle}
              onChange={(e) => setFiscalCycle(e.target.value as FiscalCycle)}
            >
              <option value="APR_MAR">1 Apr – 31 Mar (FY)</option>
              <option value="JAN_DEC">1 Jan – 31 Dec (CY)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {assets.map((asset) => (
            <div
              key={asset.id}
              style={{
                padding: 12,
                borderRadius: 13,
                border: '1px solid #E2DAC8',
                background: '#FAF8F3',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: '0.86rem', color: '#0F766E' }}>{asset.label}</strong>
                {assets.length > 1 && (
                  <button
                    type="button"
                    className="chip-btn"
                    onClick={() => removeAsset(asset.id)}
                    aria-label={`Remove ${asset.label}`}
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>

              <div className="field-grid">
                <div className="field">
                  <label>Machine Name</label>
                  <input
                    type="text"
                    value={asset.label}
                    onChange={(e) => updateAsset(asset.id, { label: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Purchase Cost (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={asset.cost}
                    onChange={(e) => updateAsset(asset.id, { cost: Number(e.target.value) || 0 })}
                  />
                </div>
                <div className="field full">
                  <label>Purchase Date</label>
                  <input
                    type="date"
                    value={asset.purchaseDate}
                    onChange={(e) => updateAsset(asset.id, { purchaseDate: e.target.value })}
                  />
                </div>
              </div>

              <label className="toggle-line" style={{ marginTop: 8, background: '#FFFFFF' }}>
                <span>Sold this machine on a later date?</span>
                <input
                  type="checkbox"
                  checked={asset.sold}
                  onChange={(e) => updateAsset(asset.id, { sold: e.target.checked })}
                />
              </label>

              {asset.sold && (
                <div className="field-grid" style={{ marginTop: 8 }}>
                  <div className="field">
                    <label>Sale Date</label>
                    <input
                      type="date"
                      value={asset.saleDate}
                      onChange={(e) => updateAsset(asset.id, { saleDate: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Sale Proceeds (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={asset.saleProceeds}
                      onChange={(e) => updateAsset(asset.id, { saleProceeds: Number(e.target.value) || 0 })}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="kpi-strip">
          <div className="kpi-box highlight">
            <div className="kpi-label">Years Generated</div>
            <div className="kpi-value mono">{ledger.years.length}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">Method</div>
            <div className="kpi-value mono">{method} @ {ratePercent}%</div>
          </div>
          <div className="kpi-box highlight">
            <div className="kpi-label">Closing Bal.</div>
            <div className="kpi-value mono">
              {formatINR(
                ledger.years[ledger.years.length - 1]?.closingBalances.reduce((s, b) => s + b.amount, 0) ?? 0
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {ledger.years.map((yr) => (
            <div key={yr.fyLabel} className="ledger-year-card">
              <div className="ledger-year-head">
                <strong>Machinery Account — {yr.fyLabel}</strong>
                <span className="badge-ok">Dr. = Cr. ({formatINR(yr.drTotal)})</span>
              </div>

              <div className="t-account-grid">
                <div className="t-side">
                  <div className="t-side-banner dr">Dr. (Receipts / Opening)</div>
                  <div className="table-wrap" style={{ borderRadius: 0, border: 'none' }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Particulars</th>
                          <th className="num">₹</th>
                        </tr>
                      </thead>
                      <tbody>
                        {yr.drEntries.map((row, idx) => (
                          <tr key={idx}>
                            <td className="mono" style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}>{row.date}</td>
                            <td style={{ fontSize: '0.79rem' }}>{row.particulars}</td>
                            <td className="num mono" style={{ fontWeight: 700, color: '#0F766E' }}>
                              {formatINR(row.amount, 0)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="t-total mono">
                    <span>Total Dr.</span>
                    <span>{formatINR(yr.drTotal, 0)}</span>
                  </div>
                </div>

                <div className="t-side">
                  <div className="t-side-banner cr">Cr. (Dep / Sale / Closing)</div>
                  <div className="table-wrap" style={{ borderRadius: 0, border: 'none' }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Particulars</th>
                          <th className="num">₹</th>
                        </tr>
                      </thead>
                      <tbody>
                        {yr.crEntries.map((row, idx) => (
                          <tr key={idx}>
                            <td className="mono" style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}>{row.date}</td>
                            <td style={{ fontSize: '0.79rem' }}>{row.particulars}</td>
                            <td className="num mono" style={{ fontWeight: 700, color: '#B45309' }}>
                              {formatINR(row.amount, 0)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="t-total mono">
                    <span>Total Cr.</span>
                    <span>{formatINR(yr.crTotal, 0)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14 }}>
          <strong style={{ fontSize: '0.86rem' }}>Exam Working Notes (Machine-by-Machine)</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {ledger.assetNotes.map((note) => (
              <div key={note.label} className="formula-banner" style={{ marginBottom: 0 }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{note.label}</div>
                {note.steps.map((s, idx) => (
                  <div key={idx} className="mono" style={{ fontSize: '0.77rem' }}>
                    • {s}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <WorkingNoteActions
          workingNoteText={ledger.workingNoteText}
          shareTitle={`Machinery Account (${method} @ ${ratePercent}%)`}
        />
      </div>
    </div>
  );
}
