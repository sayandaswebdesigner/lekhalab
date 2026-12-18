import { renderToString } from 'react-dom/server';
import { App } from './App.tsx';
export { ALL_SEO_ROUTES, APP_ROUTES, resolveRouteFromLocation, withBase } from './routes.ts';

export function render(pathname: string): string {
  return renderToString(<App initialPath={pathname} />);
}
