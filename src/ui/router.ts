export type Route = 'home' | 'diagnostics';

/** Resolve app route from pathname, supporting GitHub Pages base path. */
export function resolveRoute(pathname: string, base = import.meta.env.BASE_URL): Route {
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  let path = pathname;
  if (normalizedBase && normalizedBase !== '/' && path.startsWith(normalizedBase)) {
    path = path.slice(normalizedBase.length) || '/';
  }
  if (path.endsWith('/') && path.length > 1) path = path.slice(0, -1);
  if (path === '/diagnostics' || path === '/diagnostics.html') return 'diagnostics';
  return 'home';
}

export function hrefFor(route: Route, base = import.meta.env.BASE_URL): string {
  const root = base.endsWith('/') ? base : `${base}/`;
  if (route === 'diagnostics') return `${root}diagnostics`;
  return root;
}
