import { useEffect, useState } from 'react';
import { BookOpenCheck, Calculator, Download, FileSpreadsheet, Layers, ShieldCheck, TrendingUp } from 'lucide-react';
import { CitizenCalculator } from './components/CitizenCalculator.tsx';
import { MachineryLedgerTool } from './components/MachineryLedgerTool.tsx';
import { DepreciationTool } from './components/DepreciationTool.tsx';
import { RatiosBepTool } from './components/RatiosBepTool.tsx';
import { JournalGstTool } from './components/JournalGstTool.tsx';
import { ContentAndTrust } from './components/ContentAndTrust.tsx';
import { APP_ROUTES, resolveRouteFromLocation, withBase, type RouteMeta, type ToolTabId } from './routes.ts';
import { trackPageView } from './engines/analytics.ts';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const TAB_ICONS: Record<ToolTabId, typeof Calculator> = {
  'citizen-ct512': Calculator,
  'machinery-ledger': FileSpreadsheet,
  depreciation: Layers,
  'ratios-bep': TrendingUp,
  'journal-gst': BookOpenCheck,
};

const TAB_LABELS: Record<ToolTabId, { title: string; meta: string }> = {
  'citizen-ct512': { title: 'Citizen CT-512', meta: 'GT · MU · Speed Drills' },
  'machinery-ledger': { title: 'Machinery Ledger', meta: 'Dr/Cr · Sale P&L' },
  depreciation: { title: 'Depreciation', meta: 'SLM · WDV 180-day' },
  'ratios-bep': { title: 'Ratios & BEP', meta: 'Working Notes · CVP' },
  'journal-gst': { title: 'Journal & GST', meta: 'Dr/Cr · CGST/IGST' },
};

export interface AppProps {
  initialPath?: string;
}

export function App({ initialPath }: AppProps) {
  const baseUrl = import.meta.env.BASE_URL || '/';
  const [activeRoute, setActiveRoute] = useState<RouteMeta>(() =>
    resolveRouteFromLocation(
      initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
      typeof window !== 'undefined' ? window.location.hash : ''
    )
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installedHint, setInstalledHint] = useState<boolean>(false);

  useEffect(() => {
    const normalizedBase = baseUrl.replace(/\/+$/, '');
    const currentPath = window.location.pathname.replace(/\/+$/, '');
    const isHome = currentPath === normalizedBase && !window.location.hash;
    if (isHome) {
      const homeUrl = `${window.location.origin}${normalizedBase}/`;
      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) canonicalEl.setAttribute('href', homeUrl);
      trackPageView(`${normalizedBase}/`, document.title);
      return;
    }
    document.title = activeRoute.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', activeRoute.description);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', `${window.location.origin}${withBase(activeRoute.path, baseUrl)}`);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', activeRoute.title);
    trackPageView(withBase(activeRoute.path, baseUrl), activeRoute.title);
  }, [activeRoute, baseUrl]);

  useEffect(() => {
    const syncFromUrl = () => {
      setActiveRoute(resolveRouteFromLocation(window.location.pathname, window.location.hash));
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const navigateToRoute = (target: RouteMeta) => {
    setActiveRoute(target);
    window.history.pushState(null, '', withBase(target.path, baseUrl));
  };

  const switchTab = (tabId: ToolTabId) => {
    const target = APP_ROUTES.find((r) => r.tabId === tabId) ?? APP_ROUTES[0];
    navigateToRoute(target);
  };

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstalledHint(true);
    }
    setInstallPrompt(null);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          href={withBase('/', baseUrl)}
          className="brand-wrap brand-link"
          onClick={(e) => {
            e.preventDefault();
            navigateToRoute(APP_ROUTES[0]);
          }}
        >
          <div className="brand-badge mono">₹</div>
          <div>
            <span className="brand-title serif">lekhalab</span>
            <p className="brand-sub">CA &amp; Commerce Working-Note Studio</p>
          </div>
        </a>

        <div className="header-actions">
          <span className="offline-chip">
            <ShieldCheck size={14} />
            100% Private · Offline PWA
          </span>
          {installPrompt && !installedHint && (
            <button type="button" className="install-pill" onClick={handleInstall}>
              <Download size={14} />
              Install App
            </button>
          )}
        </div>
      </header>

      <section className="hero-intro">
        <div>
          <h1 className="serif">{activeRoute.heroTitle}</h1>
          <p>{activeRoute.heroSubtitle}</p>
        </div>
      </section>

      <nav className="tool-tabs five-tabs" aria-label="Commerce & CA Tools">
        {APP_ROUTES.map((route) => {
          const Icon = TAB_ICONS[route.tabId];
          const label = TAB_LABELS[route.tabId];
          const isActive = route.tabId === activeRoute.tabId;
          return (
            <a
              key={route.tabId}
              href={withBase(route.path, baseUrl)}
              className={`tool-tab ${isActive ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                switchTab(route.tabId);
              }}
            >
              <span className="tool-tab-icon">
                <Icon size={18} />
              </span>
              <span>
                <span className="tool-tab-title">{label.title}</span>
                <span className="tool-tab-meta">{label.meta}</span>
              </span>
            </a>
          );
        })}
      </nav>

      <main>
        {activeRoute.tabId === 'citizen-ct512' && <CitizenCalculator />}
        {activeRoute.tabId === 'machinery-ledger' && <MachineryLedgerTool />}
        {activeRoute.tabId === 'depreciation' && <DepreciationTool />}
        {activeRoute.tabId === 'ratios-bep' && <RatiosBepTool />}
        {activeRoute.tabId === 'journal-gst' && <JournalGstTool />}
      </main>

      <ContentAndTrust route={activeRoute} baseUrl={baseUrl} onSelectRoute={navigateToRoute} />
    </div>
  );
}
