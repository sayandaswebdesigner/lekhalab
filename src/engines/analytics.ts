export interface AnalyticsConfig {
  gaId: string;
  goatCode: string;
  cfToken: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    goatcounter?: {
      count: (opts?: { path?: string; title?: string; event?: boolean }) => void;
    };
  }
}

const GA_RE = /^G-[A-Z0-9]{6,16}$/;
const GOAT_RE = /^[a-z0-9-]{2,40}$/i;
const CF_RE = /^[a-f0-9]{16,64}$/i;

export function sanitizeAnalyticsConfig(raw: Partial<AnalyticsConfig>): AnalyticsConfig {
  const ga = (raw.gaId || '').trim().toUpperCase();
  const goat = (raw.goatCode || '').trim().toLowerCase();
  const cf = (raw.cfToken || '').trim();
  return {
    gaId: GA_RE.test(ga) ? ga : '',
    goatCode: GOAT_RE.test(goat) ? goat : '',
    cfToken: CF_RE.test(cf) ? cf : '',
  };
}

function readEnvConfig(): AnalyticsConfig {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  return sanitizeAnalyticsConfig({
    gaId: env.VITE_GA_MEASUREMENT_ID,
    goatCode: env.VITE_GOATCOUNTER_CODE,
    cfToken: env.VITE_CF_BEACON_TOKEN,
  });
}

let lastTrackedPath = '';

export function trackPageView(path: string, title: string): void {
  if (typeof window === 'undefined') return;
  const cfg = readEnvConfig();
  if (!cfg.gaId && !cfg.goatCode) return;

  if (lastTrackedPath === path) return;
  lastTrackedPath = path;

  if (cfg.gaId && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', { page_path: path, page_title: title });
  }
  if (cfg.goatCode && window.goatcounter && typeof window.goatcounter.count === 'function') {
    window.goatcounter.count({ path, title });
  }
}

export function trackEvent(eventName: string, detail?: Record<string, string | number>): void {
  if (typeof window === 'undefined') return;
  const cfg = readEnvConfig();
  if (!cfg.gaId && !cfg.goatCode) return;

  if (cfg.gaId && typeof window.gtag === 'function') {
    window.gtag('event', eventName, detail ?? {});
  }
  if (cfg.goatCode && window.goatcounter && typeof window.goatcounter.count === 'function') {
    window.goatcounter.count({
      path: `event/${eventName}`,
      title: eventName,
      event: true,
    });
  }
}
