import { t, getLocale, setLocale, type Locale } from '../i18n/index.ts';
import {
  clearKeys,
  getKeys,
  isPersistEnabled,
  loadKeys,
  setKeys,
  type ApiKeys,
} from '../keys/store.ts';
import {
  probeScopus,
  probeWos,
  type ProbeResult,
} from '../diagnostics/probe.ts';
import { hrefFor, resolveRoute, type Route } from './router.ts';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function statusClass(kind: 'ok' | 'bad' | 'warn' | 'neutral'): string {
  if (kind === 'ok') return 'ok';
  if (kind === 'bad') return 'bad';
  if (kind === 'warn') return 'warn';
  return '';
}

function renderProbe(result: ProbeResult | null, running: boolean): string {
  if (running) {
    return `<p class="status-line">${escapeHtml(t('statusRunning'))}</p>`;
  }
  if (!result) {
    return `<p class="status-line">${escapeHtml(t('statusIdle'))}</p>`;
  }

  const corsLabel =
    result.cors === 'ok'
      ? t('corsOk')
      : result.cors === 'via_proxy'
        ? t('corsViaProxy')
        : result.cors === 'blocked'
          ? t('corsBlocked')
          : t('corsBlocked');
  const corsKind =
    result.cors === 'ok' || result.cors === 'via_proxy' ? 'ok' : 'bad';

  const keyLabel =
    result.key === 'valid'
      ? t('keyValid')
      : result.key === 'invalid'
        ? t('keyInvalid')
        : t('keyUnknown');
  const keyKind =
    result.key === 'valid' ? 'ok' : result.key === 'invalid' ? 'bad' : 'warn';

  const rightsLabel =
    result.rights === 'ok'
      ? t('rightsOk')
      : result.rights === 'denied'
        ? t('rightsDenied')
        : result.rights === 'limited'
          ? t('rightsLimited')
          : t('rightsUnknown');
  const rightsKind =
    result.rights === 'ok'
      ? 'ok'
      : result.rights === 'denied'
        ? 'bad'
        : result.rights === 'limited'
          ? 'warn'
          : 'warn';

  const http =
    result.httpStatus === null
      ? '—'
      : `${t('httpStatus')} ${result.httpStatus}`;

  return `
    <ul>
      <li class="${statusClass(corsKind)}">${escapeHtml(corsLabel)}</li>
      <li class="${statusClass(keyKind)}">${escapeHtml(keyLabel)}</li>
      <li class="${statusClass(rightsKind)}">${escapeHtml(rightsLabel)}</li>
      <li>${escapeHtml(http)}</li>
    </ul>
    <p class="detail"><strong>${escapeHtml(t('detail'))}:</strong> ${escapeHtml(result.detail)}</p>
  `;
}

function shell(route: Route, body: string): string {
  const locale = getLocale();
  return `
    <header class="site-header">
      <h1 class="brand"><a href="${hrefFor('home')}">${escapeHtml(t('appName'))}</a></h1>
      <nav class="nav" aria-label="main">
        <a href="${hrefFor('home')}" ${route === 'home' ? 'aria-current="page"' : ''}>${escapeHtml(t('navHome'))}</a>
        <a href="${hrefFor('diagnostics')}" ${route === 'diagnostics' ? 'aria-current="page"' : ''}>${escapeHtml(t('navDiagnostics'))}</a>
        <span class="lang-switch">
          <span>${escapeHtml(t('langLabel'))}:</span>
          <button type="button" data-locale="es" aria-pressed="${locale === 'es'}">ES</button>
          <button type="button" data-locale="en" aria-pressed="${locale === 'en'}">EN</button>
        </span>
      </nav>
    </header>
    <main>${body}</main>
    <footer class="site-footer">
      <p>${escapeHtml(t('attribution'))}</p>
      <p>${escapeHtml(t('footerLicense'))}</p>
    </footer>
  `;
}

function keysForm(keys: ApiKeys): string {
  const persist = isPersistEnabled();
  return `
    <section class="panel" aria-labelledby="keys-title">
      <h2 id="keys-title">${escapeHtml(t('keysTitle'))}</h2>
      <p class="hint">${escapeHtml(t('keysHint'))}</p>
      <form id="keys-form" class="form-grid" autocomplete="off">
        <label>
          ${escapeHtml(t('scopusKey'))}
          <input type="password" name="scopusApiKey" value="${escapeHtml(keys.scopusApiKey)}" spellcheck="false" />
        </label>
        <label>
          ${escapeHtml(t('scopusInstToken'))}
          <input type="password" name="scopusInstToken" value="${escapeHtml(keys.scopusInstToken)}" spellcheck="false" />
        </label>
        <label>
          ${escapeHtml(t('wosKey'))}
          <input type="password" name="wosApiKey" value="${escapeHtml(keys.wosApiKey)}" spellcheck="false" />
        </label>
        <label>
          ${escapeHtml(t('proxyUrl'))}
          <input type="url" name="proxyUrl" placeholder="https://tu-worker.workers.dev" value="${escapeHtml(keys.proxyUrl)}" spellcheck="false" />
        </label>
        <p class="hint">${escapeHtml(t('proxyHint'))}</p>
        <label class="checkbox-row">
          <input type="checkbox" name="persist" ${persist ? 'checked' : ''} />
          ${escapeHtml(t('persistKeys'))}
        </label>
        <div class="actions">
          <button type="submit" class="primary">${escapeHtml(t('saveKeys'))}</button>
          <button type="button" class="secondary" id="clear-keys">${escapeHtml(t('clearKeys'))}</button>
        </div>
        <p class="status-line" id="keys-status" role="status"></p>
      </form>
    </section>
  `;
}

function homeView(): string {
  return shell(
    'home',
    `
      <section class="hero">
        <p>${escapeHtml(t('tagline'))}</p>
        <p>${escapeHtml(t('homeIntro'))}</p>
        <p class="actions"><a class="button" href="${hrefFor('diagnostics')}">${escapeHtml(t('homeCtaDiagnostics'))}</a></p>
      </section>
      ${keysForm(getKeys())}
    `,
  );
}

function diagnosticsView(
  scopus: ProbeResult | null,
  wos: ProbeResult | null,
  running: { scopus: boolean; wos: boolean },
): string {
  return shell(
    'diagnostics',
    `
      <section class="hero">
        <h2>${escapeHtml(t('diagTitle'))}</h2>
        <p>${escapeHtml(t('diagIntro'))}</p>
      </section>
      ${keysForm(getKeys())}
      <section class="panel">
        <div class="actions">
          <button type="button" class="primary" id="run-scopus">${escapeHtml(t('runScopus'))}</button>
          <button type="button" class="primary" id="run-wos">${escapeHtml(t('runWos'))}</button>
          <button type="button" class="secondary" id="run-both">${escapeHtml(t('runBoth'))}</button>
        </div>
        <div class="results" style="margin-top:1rem">
          <article class="result-card panel" style="margin:0">
            <h3>Scopus</h3>
            ${renderProbe(scopus, running.scopus)}
          </article>
          <article class="result-card panel" style="margin:0">
            <h3>Web of Science</h3>
            ${renderProbe(wos, running.wos)}
          </article>
        </div>
      </section>
    `,
  );
}

export function mountApp(root: HTMLElement): void {
  loadKeys();

  let route = resolveRoute(window.location.pathname);
  let scopusResult: ProbeResult | null = null;
  let wosResult: ProbeResult | null = null;
  let running = { scopus: false, wos: false };

  const render = (): void => {
    root.innerHTML = route === 'diagnostics'
      ? diagnosticsView(scopusResult, wosResult, running)
      : homeView();
    bind();
  };

  const readFormKeys = (): { keys: ApiKeys; persist: boolean } | null => {
    const form = root.querySelector<HTMLFormElement>('#keys-form');
    if (!form) return null;
    const data = new FormData(form);
    return {
      persist: data.get('persist') === 'on',
      keys: {
        scopusApiKey: String(data.get('scopusApiKey') ?? ''),
        scopusInstToken: String(data.get('scopusInstToken') ?? ''),
        wosApiKey: String(data.get('wosApiKey') ?? ''),
        proxyUrl: String(data.get('proxyUrl') ?? ''),
      },
    };
  };

  const applyKeysFromForm = (): ApiKeys => {
    const parsed = readFormKeys();
    if (!parsed) return getKeys();
    return setKeys(parsed.keys, parsed.persist);
  };

  const setKeysStatus = (message: string): void => {
    const el = root.querySelector('#keys-status');
    if (el) el.textContent = message;
  };

  const navigate = (next: Route, push = true): void => {
    route = next;
    if (push) {
      history.pushState({}, '', hrefFor(next));
    }
    render();
  };

  const bind = (): void => {
    root.querySelectorAll<HTMLButtonElement>('[data-locale]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLocale(btn.dataset.locale as Locale);
        render();
      });
    });

    root.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
      a.addEventListener('click', (ev) => {
        const url = new URL(a.href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        const next = resolveRoute(url.pathname);
        if (next === resolveRoute(window.location.pathname) && url.pathname === window.location.pathname) {
          return;
        }
        ev.preventDefault();
        navigate(next);
      });
    });

    const form = root.querySelector<HTMLFormElement>('#keys-form');
    form?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const parsed = readFormKeys();
      if (!parsed) return;
      setKeys(parsed.keys, parsed.persist);
      setKeysStatus(parsed.persist ? t('keysPersisted') : t('keysSaved'));
    });

    root.querySelector('#clear-keys')?.addEventListener('click', () => {
      clearKeys();
      render();
      setKeysStatus(t('keysCleared'));
    });

    const runScopus = async (): Promise<void> => {
      const keys = applyKeysFromForm();
      if (!keys.scopusApiKey.trim()) {
        setKeysStatus(t('needKey'));
        return;
      }
      running = { ...running, scopus: true };
      render();
      scopusResult = await probeScopus(getKeys());
      running = { ...running, scopus: false };
      render();
    };

    const runWos = async (): Promise<void> => {
      const keys = applyKeysFromForm();
      if (!keys.wosApiKey.trim()) {
        setKeysStatus(t('needKey'));
        return;
      }
      running = { ...running, wos: true };
      render();
      wosResult = await probeWos(getKeys());
      running = { ...running, wos: false };
      render();
    };

    root.querySelector('#run-scopus')?.addEventListener('click', () => {
      void runScopus();
    });
    root.querySelector('#run-wos')?.addEventListener('click', () => {
      void runWos();
    });
    root.querySelector('#run-both')?.addEventListener('click', () => {
      void (async () => {
        await runScopus();
        await runWos();
      })();
    });
  };

  window.addEventListener('popstate', () => {
    route = resolveRoute(window.location.pathname);
    render();
  });

  // Friendly /diagnostics path on GitHub Pages: rewrite from query if needed
  if (window.location.search.includes('diagnostics')) {
    route = 'diagnostics';
  }

  render();
}
