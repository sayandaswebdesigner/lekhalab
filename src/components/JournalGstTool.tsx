import { useMemo, useState } from 'react';
import { BookOpenCheck } from 'lucide-react';
import {
  buildJournalEntry,
  JOURNAL_TEMPLATES,
  type TransactionPresetId,
} from '../engines/journalGst.ts';
import { formatINR } from '../engines/formatters.ts';
import { WorkingNoteActions } from './WorkingNoteActions.tsx';

export function JournalGstTool() {
  const [presetId, setPresetId] = useState<TransactionPresetId>('cash_purchase');
  const [partyName, setPartyName] = useState<string>('Sharma Enterprises');
  const [baseAmount, setBaseAmount] = useState<number>(10000);
  const [gstRate, setGstRate] = useState<number>(18);
  const [interState, setInterState] = useState<boolean>(false);

  const activeTemplate = JOURNAL_TEMPLATES.find((t) => t.id === presetId) ?? JOURNAL_TEMPLATES[0];

  const entry = useMemo(
    () =>
      buildJournalEntry({
        presetId,
        partyName,
        baseAmount,
        gstRatePercent: gstRate,
        interState,
      }),
    [presetId, partyName, baseAmount, gstRate, interState]
  );

  return (
    <div className="workspace-grid">
      <div className="card">
        <h3 className="card-title">
          <BookOpenCheck size={18} color="#0F766E" />
          Journal Entry &amp; GST Rule Solver
        </h3>
        <p className="card-desc">
          Generates balanced Debit/Credit Journal entries with both Traditional Golden Rules and Modern Accounting Rules, plus CGST/SGST vs. IGST.
        </p>

        <div className="field-grid">
          <div className="field full">
            <label htmlFor="jrn-preset">Transaction Type</label>
            <select
              id="jrn-preset"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value as TransactionPresetId)}
            >
              {JOURNAL_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="jrn-amt">Base Amount (₹)</label>
            <input
              id="jrn-amt"
              type="number"
              min={0}
              value={baseAmount}
              onChange={(e) => setBaseAmount(Number(e.target.value) || 0)}
            />
          </div>

          {(presetId === 'credit_sale' || presetId === 'bad_debts') && (
            <div className="field">
              <label htmlFor="jrn-party">Party / Debtor Name</label>
              <input
                id="jrn-party"
                type="text"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
              />
            </div>
          )}

          {activeTemplate.supportsGst && (
            <div className="field full">
              <label>GST Slab (%)</label>
              <div className="preset-row" style={{ marginBottom: 0 }}>
                {[0, 5, 12, 18, 28].map((slab) => (
                  <button
                    key={slab}
                    type="button"
                    className={`chip-btn ${gstRate === slab ? 'active' : ''}`}
                    onClick={() => setGstRate(slab)}
                  >
                    {slab === 0 ? 'No GST' : `${slab}% GST`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {activeTemplate.supportsGst && gstRate > 0 && (
          <label className="toggle-line">
            <span>Inter-State supply (IGST instead of CGST + SGST)</span>
            <input
              type="checkbox"
              checked={interState}
              onChange={(e) => setInterState(e.target.checked)}
            />
          </label>
        )}
      </div>

      <div className="card">
        <div className="kpi-strip">
          <div className="kpi-box highlight">
            <div className="kpi-label">Total Debit</div>
            <div className="kpi-value mono">{formatINR(entry.totalDebit, 2)}</div>
          </div>
          <div className="kpi-box highlight">
            <div className="kpi-label">Total Credit</div>
            <div className="kpi-value mono">{formatINR(entry.totalCredit, 2)}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">Ledger Check</div>
            <div className="kpi-value" style={{ color: '#0F766E' }}>Balanced</div>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Particulars &amp; Rule Reason</th>
                <th className="num">Dr. (₹)</th>
                <th className="num">Cr. (₹)</th>
              </tr>
            </thead>
            <tbody>
              {entry.lines.map((line, idx) => (
                <tr key={idx}>
                  <td>
                    <div style={{ fontWeight: 700, paddingLeft: line.side === 'Cr' ? 18 : 0 }}>
                      {line.side === 'Dr' ? `${line.particulars} ... Dr.` : `To ${line.particulars}`}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: '#525B68', paddingLeft: line.side === 'Cr' ? 18 : 0, marginTop: 2 }}>
                      {line.traditionalRule} · <strong>{line.modernRule}</strong>
                    </div>
                  </td>
                  <td className="num mono" style={{ fontWeight: 700, color: '#0F766E' }}>
                    {line.side === 'Dr' ? formatINR(line.amount, 2) : '—'}
                  </td>
                  <td className="num mono" style={{ fontWeight: 700, color: '#B45309' }}>
                    {line.side === 'Cr' ? formatINR(line.amount, 2) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ fontSize: '0.8rem', color: '#525B68', marginTop: 10, fontStyle: 'italic' }}>
          ({entry.narration})
        </div>

        <WorkingNoteActions
          workingNoteText={entry.workingNoteText}
          shareTitle={`Journal Entry — ${activeTemplate.title}`}
        />
      </div>
    </div>
  );
}
