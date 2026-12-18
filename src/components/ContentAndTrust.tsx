import { useState } from 'react';
import { X } from 'lucide-react';
import { ALL_SEO_ROUTES, withBase, type RouteMeta } from '../routes.ts';

type ModalKind = 'pack' | 'about' | 'privacy' | 'terms' | 'contact' | null;

interface ContentAndTrustProps {
  route: RouteMeta;
  baseUrl: string;
  onSelectRoute: (route: RouteMeta) => void;
}

export function ContentAndTrust({ route, baseUrl, onSelectRoute }: ContentAndTrustProps) {
  const [modal, setModal] = useState<ModalKind>(null);

  return (
    <>
      <section className="seo-section" aria-label={`${route.shortLabel} Formulas, Worked Example and FAQs`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div>
            <h2 className="serif" style={{ margin: 0, fontSize: '1.35rem' }}>
              {route.shortLabel} — Formulas &amp; Exam Working Rules
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#525B68' }}>
              Aligned with WBCHSE, CBSE Class 11–12 Accountancy, Costing &amp; ICAI CA Foundation syllabi.
            </p>
          </div>
          <button type="button" className="pack-pill" onClick={() => setModal('pack')}>
            CA &amp; Commerce Shortcut Pack (₹49 Optional)
          </button>
        </div>

        <div className="seo-grid three-cols">
          {route.formulaCards.map((card) => (
            <article key={card.heading} className="seo-block">
              <h3>{card.heading}</h3>
              <div className="formula-chip mono">{card.formula}</div>
              <p>{card.explanation}</p>
            </article>
          ))}
        </div>

        <div className="worked-box">
          <h3 className="serif" style={{ margin: '0 0 8px', fontSize: '1.08rem' }}>
            {route.workedExample.title}
          </h3>
          <ol className="worked-steps">
            {route.workedExample.steps.map((step) => (
              <li key={step}>{step.replace(/^\d+\.\s*/, '')}</li>
            ))}
          </ol>
          <p className="worked-conclusion">{route.workedExample.conclusion}</p>
        </div>

        <div style={{ marginTop: 20 }}>
          <h3 className="serif" style={{ margin: '0 0 10px', fontSize: '1.12rem' }}>
            Frequently Asked Exam Questions ({route.shortLabel})
          </h3>
          <div className="faq-grid">
            {route.faqs.map((item) => (
              <details key={item.q} className="faq-item" open>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="topic-hub">
          <h3 className="serif" style={{ margin: '0 0 8px', fontSize: '1.02rem' }}>
            All Free LekhaLab Calculators &amp; Commerce Guides
          </h3>
          <div className="hub-links">
            {ALL_SEO_ROUTES.map((item) => (
              <a
                key={item.path}
                href={withBase(item.path, baseUrl)}
                className={`hub-link ${item.path === route.path ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectRoute(item);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                {item.shortLabel}
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div>
          <strong>LekhaLab</strong> — Fast, zero-login offline Commerce &amp; CA Working-Note Studio.
        </div>
        <div className="footer-links">
          <button type="button" className="link-btn" onClick={() => setModal('about')}>About</button>
          <button type="button" className="link-btn" onClick={() => setModal('privacy')}>Privacy Policy</button>
          <button type="button" className="link-btn" onClick={() => setModal('terms')}>Terms</button>
          <button type="button" className="link-btn" onClick={() => setModal('contact')}>Contact</button>
        </div>
      </footer>

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 className="serif" style={{ margin: 0 }}>
                {modal === 'pack' && 'CA & Commerce Exam Shortcut PDF Pack (Optional)'}
                {modal === 'about' && 'About LekhaLab'}
                {modal === 'privacy' && 'Privacy Policy'}
                {modal === 'terms' && 'Terms of Use'}
                {modal === 'contact' && 'Contact & Feedback'}
              </h3>
              <button type="button" className="chip-btn" onClick={() => setModal(null)} aria-label="Close modal">
                <X size={16} />
              </button>
            </div>

            {modal === 'pack' && (
              <div style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.6 }}>
                <p>
                  All interactive calculators on <strong>LekhaLab</strong> are 100% free forever. If you want an offline printable bundle for exam revision, this optional ₹49 student pack supports development:
                </p>
                <ul>
                  <li>Printable Citizen CT-512 GT / MU / M+ / √ Shortcut Sheet (CA Foundation Paper 3)</li>
                  <li>50 Solved SLM &amp; WDV Depreciation, Ratio &amp; Break-Even Practice Sums</li>
                  <li>Class 11–12 Journal Entry + GST Cheat Sheet</li>
                </ul>
                <p style={{ background: '#FEF3C7', padding: 10, borderRadius: 10, color: '#92400E', fontWeight: 600 }}>
                  Optional pack slot: connect your parent/guardian-verified UPI ID or Razorpay link when ready to accept orders.
                </p>
              </div>
            )}

            {modal === 'about' && (
              <p style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.6 }}>
                LekhaLab is built for Indian Class 11–12 Commerce, B.Com, and ICAI CA students to verify step-by-step Accountancy working notes, depreciation tables, and 12-digit calculator shortcuts directly on mobile—even offline.
              </p>
            )}

            {modal === 'privacy' && (
              <p style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.6 }}>
                All calculations in LekhaLab run 100% locally inside your browser. We do not collect, upload, or store your financial numbers, journal entries, or personal documents on any remote server.
              </p>
            )}

            {modal === 'terms' && (
              <p style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.6 }}>
                LekhaLab is an educational verification tool for Commerce and CA students. Always double-check statutory tax rates and Companies Act schedules against current ICAI study material and official notifications.
              </p>
            )}

            {modal === 'contact' && (
              <p style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.6 }}>
                Have a syllabus formula request or bug report? Open an issue on our GitHub repository or share feedback via the community link.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
