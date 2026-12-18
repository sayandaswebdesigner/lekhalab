import { useMemo, useState } from 'react';
import { Layers } from 'lucide-react';
import {
  calculateDepreciation,
  INDIAN_ASSET_PRESETS,
  type DepreciationMethod,
} from '../engines/depreciation.ts';
import { formatINR } from '../engines/formatters.ts';
import { WorkingNoteActions } from './WorkingNoteActions.tsx';

export function DepreciationTool() {
  const [presetId, setPresetId] = useState<string>('computers');
  const [assetName, setAssetName] = useState<string>('Office Laptops');
  const [method, setMethod] = useState<DepreciationMethod>('WDV');
  const [cost, setCost] = useState<number>(100000);
  const [salvageValue, setSalvageValue] = useState<number>(5000);
  const [years, setYears] = useState<number>(3);
  const [wdvRate, setWdvRate] = useState<number>(40);
  const [lessThan180Days, setLessThan180Days] = useState<boolean>(false);

  const selectPreset = (id: string) => {
    const p = INDIAN_ASSET_PRESETS.find((item) => item.id === id);
    if (!p) return;
    setPresetId(id);
    setAssetName(p.label);
    setYears(p.usefulLifeYears);
    setWdvRate(p.itWdvRate);
    setSalvageValue(Math.round(cost * 0.05));
  };

  const result = useMemo(
    () =>
      calculateDepreciation({
        assetName,
        cost,
        salvageValue,
        years,
        method,
        wdvRatePercent: wdvRate,
        lessThan180DaysYear1: lessThan180Days,
      }),
    [assetName, cost, salvageValue, years, method, wdvRate, lessThan180Days]
  );

  const maxOpening = Math.max(1, cost);

  return (
    <div className="workspace-grid">
      <div className="card">
        <h3 className="card-title">
          <Layers size={18} color="#0F766E" />
          Indian Depreciation Studio (SLM &amp; WDV)
        </h3>
        <p className="card-desc">
          Pick an asset block or enter custom figures. Supports Companies Act Schedule II (5% salvage) and Income Tax Act 180-day half-rate WDV rule.
        </p>

        <div className="seg-switch" role="tablist" aria-label="Depreciation Method">
          <button
            type="button"
            className={`seg-btn ${method === 'SLM' ? 'active' : ''}`}
            onClick={() => setMethod('SLM')}
          >
            SLM (Straight Line)
          </button>
          <button
            type="button"
            className={`seg-btn ${method === 'WDV' ? 'active' : ''}`}
            onClick={() => setMethod('WDV')}
          >
            WDV (Written Down Value)
          </button>
        </div>

        <div className="preset-row">
          {INDIAN_ASSET_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`chip-btn ${p.id === presetId ? 'active' : ''}`}
              onClick={() => selectPreset(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="field-grid">
          <div className="field full">
            <label htmlFor="dep-asset">Asset Name</label>
            <input
              id="dep-asset"
              type="text"
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="dep-cost">Original Cost (₹)</label>
            <input
              id="dep-cost"
              type="number"
              min={0}
              value={cost}
              onChange={(e) => setCost(Number(e.target.value) || 0)}
            />
          </div>

          <div className="field">
            <label htmlFor="dep-years">Schedule Years</label>
            <input
              id="dep-years"
              type="number"
              min={1}
              max={30}
              value={years}
              onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
            />
          </div>

          {method === 'SLM' ? (
            <div className="field full">
              <label htmlFor="dep-salvage">Residual / Scrap Value (₹ — usually 5% under Schedule II)</label>
              <input
                id="dep-salvage"
                type="number"
                min={0}
                value={salvageValue}
                onChange={(e) => setSalvageValue(Number(e.target.value) || 0)}
              />
            </div>
          ) : (
            <div className="field full">
              <label htmlFor="dep-rate">WDV Rate (% p.a. — e.g., Computers 40%, Plant 15%)</label>
              <input
                id="dep-rate"
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={wdvRate}
                onChange={(e) => setWdvRate(Number(e.target.value) || 0)}
              />
            </div>
          )}
        </div>

        {method === 'WDV' && (
          <label className="toggle-line">
            <span>Put to use &lt; 180 days in Year 1 (50% rate under Income Tax Act)</span>
            <input
              type="checkbox"
              checked={lessThan180Days}
              onChange={(e) => setLessThan180Days(e.target.checked)}
            />
          </label>
        )}
      </div>

      <div className="card">
        <div className="kpi-strip">
          <div className="kpi-box highlight">
            <div className="kpi-label">Year 1 Dep.</div>
            <div className="kpi-value mono">{formatINR(result.rows[0]?.depreciation ?? 0)}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">Total Dep.</div>
            <div className="kpi-value mono">{formatINR(result.totalDepreciation)}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">Final Closing</div>
            <div className="kpi-value mono">{formatINR(result.finalClosingValue)}</div>
          </div>
        </div>

        <div className="formula-banner mono">{result.formulaText}</div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Year</th>
                <th className="num">Opening (₹)</th>
                <th className="num">Depreciation (₹)</th>
                <th className="num">Closing (₹)</th>
              </tr>
            </thead>
            <tbody className="mono">
              {result.rows.map((row) => (
                <tr key={row.year}>
                  <td>
                    <strong>Yr {row.year}</strong>
                    <div
                      style={{
                        height: 4,
                        width: `${Math.max(4, (row.closing / maxOpening) * 100)}%`,
                        background: '#0F766E',
                        borderRadius: 4,
                        marginTop: 4,
                        opacity: 0.7,
                      }}
                    />
                  </td>
                  <td className="num">{formatINR(row.opening)}</td>
                  <td className="num" style={{ color: '#B45309', fontWeight: 700 }}>
                    {formatINR(row.depreciation)}
                  </td>
                  <td className="num" style={{ color: '#0F766E', fontWeight: 700 }}>
                    {formatINR(row.closing)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <WorkingNoteActions
          workingNoteText={result.workingNoteText}
          shareTitle={`Depreciation Schedule (${method}) — ${assetName}`}
        />
      </div>
    </div>
  );
}
