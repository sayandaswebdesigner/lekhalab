import { useState } from 'react';
import { X } from 'lucide-react';

type ModalKind = 'pack' | 'about' | 'privacy' | 'terms' | 'contact' | null;

export function ContentAndTrust() {
  const [modal, setModal] = useState<ModalKind>(null);

  return (
    <>
      <section className="seo-section" aria-label="Formulas, Indian Rules & FAQs">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div>
            <h3 className="serif" style={{ margin: 0, fontSize: '1.35rem' }}>
              Indian Commerce &amp; CA Formula Reference Guide
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#525B68' }}>
              Aligned with WBCHSE / CBSE Class 11–12 Accountancy, Costing &amp; ICAI CA Foundation syllabi.
            </p>
          </div>
          <button type="button" className="pack-pill" onClick={() => setModal('pack')}>
            CA &amp; Commerce Shortcut Pack (₹49 Optional)
          </button>
        </div>

        <div className="seo-grid">
          <div className="seo-block">
            <h4>1. Citizen CT-512 CA Foundation TVM Shortcuts</h4>
            <p>
              Because ICAI does not permit scientific calculators in Quantitative Aptitude exams, students use the
              <strong> Grand Total (GT)</strong> and constant repeat <strong>(=)</strong> keys on a 12-digit business calculator.
              To compute the Present Value of an Ordinary Annuity factor at 10% for 3 years, enter
              <span className="mono"> 1 ÷ 1.1 = = = GT</span> to get <span className="mono">2.48685</span> instantly.
            </p>
          </div>

          <div className="seo-block">
            <h4>2. Companies Act SLM vs. Income Tax WDV (180-Day Rule)</h4>
            <p>
              Under Companies Act 2013 Schedule II, depreciation commonly uses Useful Life (e.g., Computers 3 yrs, Cars 8 yrs, Furniture 10 yrs) with a 5% residual value. Under the Income Tax Act 1961, WDV blocks apply (Computers 40%, Plant/Cars 15%, Furniture 10%), and assets put to use for <strong>less than 180 days</strong> in Year 1 receive <strong>50% of the normal rate</strong>.
            </p>
          </div>

          <div className="seo-block">
            <h4>3. Break-Even Point (CVP) &amp; Balance Sheet Ratios</h4>
            <p>
              Break-Even Units equal <span className="mono">Fixed Cost ÷ (Selling Price − Variable Cost)</span>, while P/V Ratio equals <span className="mono">(Contribution ÷ Sales) × 100</span>. Liquidity benchmarks help students quickly verify Current Ratio (<span className="mono">~2:1</span>) and Quick Ratio (<span className="mono">~1:1</span>) without skipping working notes.
            </p>
          </div>

          <div className="seo-block">
            <h4>4. Traditional Golden Rules vs. Modern Approach + GST</h4>
            <p>
              Intra-state purchases and sales split GST equally into <strong>CGST + SGST</strong>, whereas inter-state supplies use <strong>IGST</strong>. Every generated entry shows both the Personal/Real/Nominal logic and Modern Asset/Liability/Capital/Expense/Revenue rule.
            </p>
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
                  Placeholder checkout slot: Link your parent/guardian-verified UPI ID or Razorpay payment link here when ready to publish live.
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
                Have a syllabus formula request or bug report? Add your support email address or WhatsApp community link here before deploying to Cloudflare Pages / Vercel.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
