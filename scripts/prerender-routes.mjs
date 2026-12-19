import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const isRootHost = Boolean(process.env.CF_PAGES || process.env.VERCEL || process.env.ROOT_BASE === '1');
const defaultSiteUrl = isRootHost
  ? 'https://lekhalab.pages.dev'
  : 'https://sayandaswebdesigner.github.io/lekhalab';
const siteUrl = (process.env.SITE_URL || defaultSiteUrl).replace(/\/+$/, '');
const googleVerify = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();
const gaId = /^G-[A-Z0-9]{6,16}$/i.test((process.env.GA_MEASUREMENT_ID || process.env.VITE_GA_MEASUREMENT_ID || '').trim())
  ? (process.env.GA_MEASUREMENT_ID || process.env.VITE_GA_MEASUREMENT_ID || '').trim().toUpperCase()
  : '';
const rawGoat = (process.env.GOATCOUNTER_CODE || process.env.VITE_GOATCOUNTER_CODE || 'sayandas').trim();
const goatCode = /^[a-z0-9-]{2,40}$/i.test(rawGoat) ? rawGoat.toLowerCase() : '';
const cfToken = /^[a-f0-9]{16,64}$/i.test((process.env.CF_BEACON_TOKEN || process.env.VITE_CF_BEACON_TOKEN || '').trim())
  ? (process.env.CF_BEACON_TOKEN || process.env.VITE_CF_BEACON_TOKEN || '').trim()
  : '';
const todayIso = new Date().toISOString().slice(0, 10);

function buildAnalyticsTags() {
  const tags = [];
  if (gaId) {
    tags.push(
      `    <script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>`,
      `    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{send_page_view:false});</script>`
    );
  }
  if (goatCode) {
    tags.push(
      `    <script data-goatcounter="https://${goatCode}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`
    );
  }
  if (cfToken) {
    tags.push(
      `    <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${cfToken}"}'></script>`
    );
  }
  return tags.length > 0 ? `${tags.join('\n')}\n` : '';
}

const distDir = path.resolve('dist');
const ssrDir = path.resolve('dist-ssr');
const templatePath = path.join(distDir, 'index.html');
const baseTemplate = fs.readFileSync(templatePath, 'utf8');

const serverEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;
const { render, ALL_SEO_ROUTES } = await import(serverEntryUrl);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildHeadTags(route, canonicalUrl, rootLabel) {
  const ogImage = `${siteUrl}/og-cover.svg`;
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: route.heroTitle,
    url: canonicalUrl,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    inLanguage: 'en-IN',
    isAccessibleForFree: true,
    featureList: route.featureList,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: route.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'lekhalab Home', item: `${siteUrl}/` },
      ...(canonicalUrl !== `${siteUrl}/`
        ? [{ '@type': 'ListItem', position: 2, name: rootLabel || route.shortLabel, item: canonicalUrl }]
        : []),
    ],
  };

  const verifyMeta = googleVerify
    ? `    <meta name="google-site-verification" content="${escapeHtml(googleVerify)}" />\n`
    : '';
  const analyticsTags = buildAnalyticsTags();

  return `${verifyMeta}${analyticsTags}    <meta name="keywords" content="${escapeHtml(route.keywords)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="lekhalab" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:title" content="${escapeHtml(route.title)}" />
    <meta property="og:description" content="${escapeHtml(route.description)}" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:image" content="${ogImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(route.title)}" />
    <meta name="twitter:description" content="${escapeHtml(route.description)}" />
    <meta name="twitter:image" content="${ogImage}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <script type="application/ld+json">${JSON.stringify(appSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>`;
}

function renderFullPage(route, canonicalUrl, routePath) {
  const ssrHtml = render(routePath);
  const headExtras = buildHeadTags(route, canonicalUrl, route.shortLabel);
  return baseTemplate
    .replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(route.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/s,
      `<meta name="description" content="${escapeHtml(route.description)}" />`
    )
    .replace('</head>', `${headExtras}\n  </head>`)
    .replace('<!--ssr-outlet-->', ssrHtml);
}

for (const route of ALL_SEO_ROUTES) {
  const slug = route.path.replace(/^\/+|\/+$/g, '');
  const canonicalUrl = `${siteUrl}/${slug}/`;
  const html = renderFullPage(route, canonicalUrl, route.path);
  const outDir = path.join(distDir, slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// Home page `/` SSR
const homeRoute = {
  ...ALL_SEO_ROUTES[0],
  title: 'lekhalab — Indian CA & Commerce Calculators, Citizen CT-512 Simulator & Working Notes',
  description:
    'Free offline-ready PWA for Indian Commerce, Class 11–12 & CA Foundation students: Citizen CT-512 GT/MU calculator simulator, Machinery T-Ledger, SLM & WDV depreciation tables, Accounting Ratios, Break-Even & GST Journal solver.',
  shortLabel: 'lekhalab Home',
};
const rootHtml = renderFullPage(homeRoute, `${siteUrl}/`, '/');
fs.writeFileSync(templatePath, rootHtml, 'utf8');
fs.writeFileSync(path.join(distDir, '404.html'), rootHtml, 'utf8');

// Dynamic sitemap.xml with priorities
const allUrls = [
  { loc: `${siteUrl}/`, priority: '1.0' },
  ...ALL_SEO_ROUTES.map((r) => ({ loc: `${siteUrl}${r.path}`, priority: '0.9' })),
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls
  .map((u) => `  <url><loc>${u.loc}</loc><lastmod>${todayIso}</lastmod><changefreq>weekly</changefreq><priority>${u.priority}</priority></url>`)
  .join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(distDir, 'sitemap-urls.xml'), sitemapXml, 'utf8');

// robots.txt
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\nSitemap: ${siteUrl}/sitemap-urls.xml\n`,
  'utf8'
);

// llms.txt for AI Search Engines (ChatGPT Search, Perplexity, Google AI Overviews)
const llmsTxt = `# lekhalab — Indian CA & Commerce Working-Note Studio

> 100% free, zero-login offline PWA for WBCHSE, CBSE Class 11–12 Commerce, B.Com & ICAI CA Foundation students.

## Interactive Tools & Canonical Guides
${ALL_SEO_ROUTES.map((r) => `- [${r.shortLabel}](${siteUrl}${r.path}): ${r.description}`).join('\n')}
`;
fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsTxt, 'utf8');

// Remove temporary SSR bundle from final dist parent
fs.rmSync(ssrDir, { recursive: true, force: true });

console.log(`SSR prerendered ${ALL_SEO_ROUTES.length + 1} full HTML pages in dist/ for ${siteUrl}`);
