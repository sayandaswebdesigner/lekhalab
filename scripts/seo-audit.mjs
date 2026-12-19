import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const isRootHost = Boolean(process.env.CF_PAGES || process.env.VERCEL || process.env.ROOT_BASE === '1');
const defaultSiteUrl = isRootHost
  ? 'https://lekhalab.pages.dev'
  : 'https://sayandaswebdesigner.github.io/lekhalab';
const siteUrl = (process.env.SITE_URL || defaultSiteUrl).replace(/\/+$/, '');
const basePath = new URL(siteUrl).pathname.replace(/\/+$/, '');

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const sitemapPath = path.join(distDir, 'sitemap.xml');
const sitemapUrlsPath = path.join(distDir, 'sitemap-urls.xml');
const robotsPath = path.join(distDir, 'robots.txt');
const llmsPath = path.join(distDir, 'llms.txt');
const notFoundPath = path.join(distDir, '404.html');
const indexNowPath = path.join(distDir, 'lekhalab-indexnow-9f4e2a7c.txt');

for (const reqFile of [sitemapPath, sitemapUrlsPath, robotsPath, llmsPath, notFoundPath, indexNowPath]) {
  if (!fs.existsSync(reqFile)) {
    throw new Error(`SEO Audit failed: missing ${reqFile}`);
  }
}

const sitemap = fs.readFileSync(sitemapPath, 'utf8');
if (fs.readFileSync(sitemapUrlsPath, 'utf8') !== sitemap) {
  throw new Error('SEO Audit failed: sitemap-urls.xml does not match sitemap.xml');
}
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (locs.length < 10) {
  throw new Error(`SEO Audit failed: expected >=10 sitemap URLs, got ${locs.length}`);
}

const seenTitles = new Map();
let totalChecked = 0;

for (const loc of locs) {
  const rel = new URL(loc).pathname.slice(basePath.length).replace(/^\/+|\/+$/g, '');
  const htmlPath = rel ? path.join(distDir, rel, 'index.html') : path.join(distDir, 'index.html');
  if (!fs.existsSync(htmlPath)) {
    throw new Error(`SEO Audit failed: missing built HTML for ${loc} at ${htmlPath}`);
  }
  const html = fs.readFileSync(htmlPath, 'utf8');

  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) {
    throw new Error(`SEO Audit failed on ${loc}: expected 1 <h1>, found ${h1Count}`);
  }

  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  if (!titleMatch || titleMatch[1].trim().length < 25) {
    throw new Error(`SEO Audit failed on ${loc}: missing or too short <title>`);
  }
  const titleText = titleMatch[1].trim();
  if (seenTitles.has(titleText)) {
    throw new Error(`SEO Audit failed: duplicate <title> "${titleText}" on ${loc} and ${seenTitles.get(titleText)}`);
  }
  seenTitles.set(titleText, loc);

  const canonicalMatch = html.match(/<link rel="canonical" href="([^"]+)"/);
  if (!canonicalMatch || canonicalMatch[1] !== loc) {
    throw new Error(`SEO Audit failed on ${loc}: canonical ${canonicalMatch?.[1]} !== ${loc}`);
  }

  const jsonLdMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const schemaTypes = new Set();
  for (const m of jsonLdMatches) {
    const parsed = JSON.parse(m[1]);
    schemaTypes.add(parsed['@type']);
  }
  for (const requiredType of ['WebApplication', 'FAQPage', 'BreadcrumbList']) {
    if (!schemaTypes.has(requiredType)) {
      throw new Error(`SEO Audit failed on ${loc}: missing JSON-LD ${requiredType}`);
    }
  }

  // Check zero broken root-relative <a href="/..."> missing basePath when basePath is non-empty
  if (basePath) {
    const brokenHrefs = [...html.matchAll(/<a[^>]+href="(\/[^"]*)"/g)]
      .map((m) => m[1])
      .filter((href) => !href.startsWith(`${basePath}/`) && href !== basePath);
    if (brokenHrefs.length > 0) {
      throw new Error(`SEO Audit failed on ${loc}: broken <a href> missing ${basePath}: ${brokenHrefs.join(', ')}`);
    }
  }

  const rootMatch = html.match(/<div id="root">([\s\S]*)<\/div>\s*<\/body>/);
  const wordCount = rootMatch ? stripTags(rootMatch[1]).split(' ').filter(Boolean).length : 0;
  if (wordCount < 250) {
    throw new Error(`SEO Audit failed on ${loc}: SSR rendered word count too low (${wordCount})`);
  }
  totalChecked++;
}

console.log(`SEO Audit PASSED: ${totalChecked} pages verified (1 <h1>, unique <title>, canonical, WebApplication+FAQPage+BreadcrumbList JSON-LD, subpath links, >=250 SSR words each).`);
