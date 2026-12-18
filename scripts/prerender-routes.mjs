import fs from 'node:fs';
import path from 'node:path';

const siteUrl = (process.env.SITE_URL || 'https://sayandaswebdesigner.github.io/lekhalab').replace(/\/+$/, '');
const distDir = path.resolve('dist');
const templatePath = path.join(distDir, 'index.html');
const baseHtml = fs.readFileSync(templatePath, 'utf8');

const ROUTES = [
  {
    slug: 'citizen-ct512-simulator',
    title: 'Citizen CT-512 Online Simulator & CA Foundation GT/MU Speed Drills | LekhaLab',
    description:
      'Free 12-digit Citizen CT-512 calculator simulator with GT, MU, M+, repeat constant (=) shortcuts and timed CA Foundation Quantitative Aptitude drills.',
    h1: 'Citizen CT-512 12-Digit Simulator & Speed Drills',
  },
  {
    slug: 'ca-foundation-calculator-speed-drills',
    title: 'CA Foundation Calculator Speed Drills (TVM, Annuity, Compounding) | LekhaLab',
    description:
      'Timed Citizen 12-digit calculator speed drills for ICAI CA Foundation Time Value of Money, Compound Interest and Mark-Up questions.',
    h1: 'CA Foundation Calculator Speed Drills',
  },
  {
    slug: 'machinery-account-depreciation-calculator',
    title: 'Machinery Account Ledger Calculator (Multi-Asset Purchase, Sale, Dr/Cr) | LekhaLab',
    description:
      'Generate exact Class 11, WBCHSE, CBSE & CA Foundation Machinery Account T-Ledger (Dr/Cr) with multiple machines, mid-year sale, pro-rata depreciation & Profit/Loss working notes.',
    h1: 'Interactive Machinery Account T-Ledger (Dr. / Cr.)',
  },
  {
    slug: 'slm-wdv-depreciation-calculator',
    title: 'SLM & WDV Depreciation Calculator (Companies Act & Income Tax 180-Day) | LekhaLab',
    description:
      'Calculate Straight Line Method (Companies Act Schedule II 5% residual) and WDV (Income Tax Block <180 days half-rate rule) depreciation tables in INR.',
    h1: 'SLM & WDV Indian Depreciation Schedule Studio',
  },
  {
    slug: 'break-even-point-calculator',
    title: 'Break-Even Point (CVP) & Accounting Ratios Step-by-Step Calculator | LekhaLab',
    description:
      'Solve Break-Even Units, P/V Ratio, Margin of Safety, Target Profit, Current Ratio, Quick Ratio and Debt-Equity Ratio with numbered exam working notes.',
    h1: 'Break-Even Point (CVP) & Accounting Ratios Solver',
  },
  {
    slug: 'accounting-ratio-calculator-class-12',
    title: 'Accounting Ratios Calculator Class 12 (Current, Quick, Debt-Equity) | LekhaLab',
    description:
      'Free Class 12 Accountancy ratio solver calculating Current Ratio, Liquid Ratio, Debt-Equity, Gross Profit and Net Profit Ratios with benchmark checks.',
    h1: 'Class 12 Accounting Ratios Solver',
  },
  {
    slug: 'journal-entry-gst-solver',
    title: 'Journal Entry Golden Rules & GST (CGST/SGST vs IGST) Solver | LekhaLab',
    description:
      'Create balanced Debit & Credit Journal Entries showing Traditional Golden Rules, Modern Accounting Rules, and Input/Output CGST, SGST & IGST.',
    h1: 'Journal Entry Golden Rules & GST Dr/Cr Solver',
  },
];

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

for (const route of ROUTES) {
  const canonicalUrl = `${siteUrl}/${route.slug}/`;
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: route.h1,
    url: canonicalUrl,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  });

  const html = baseHtml
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(route.description)}" />`
    )
    .replace(
      '</head>',
      `  <link rel="canonical" href="${canonicalUrl}" />\n    <script type="application/ld+json">${schema}</script>\n  </head>`
    );

  const outDir = path.join(distDir, route.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// Root canonical
fs.writeFileSync(
  templatePath,
  baseHtml.replace('</head>', `  <link rel="canonical" href="${siteUrl}/" />\n  </head>`),
  'utf8'
);

// Dynamic sitemap.xml & robots.txt matching live SITE_URL
const allLocs = [`${siteUrl}/`, ...ROUTES.map((r) => `${siteUrl}/${r.slug}/`)];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allLocs
  .map((u) => `  <url><loc>${u}</loc></url>`)
  .join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
  'utf8'
);

console.log(`Prerendered ${ROUTES.length} clean SEO route directories in dist/ for ${siteUrl}`);
