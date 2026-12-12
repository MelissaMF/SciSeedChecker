import { SCOPUS_SEARCH_URL } from '../adapters/scopus.ts';
import { WOS_DOCUMENTS_URL } from '../adapters/wos.ts';
import type { ApiKeys } from '../keys/store.ts';

export type ProbeTarget = 'scopus' | 'wos';

export type CorsStatus = 'ok' | 'blocked' | 'via_proxy' | 'unknown';
export type KeyStatus = 'valid' | 'invalid' | 'unknown';
export type RightsStatus = 'ok' | 'denied' | 'limited' | 'unknown';

export interface ProbeResult {
  target: ProbeTarget;
  cors: CorsStatus;
  key: KeyStatus;
  rights: RightsStatus;
  httpStatus: number | null;
  detail: string;
  usedProxy: boolean;
}

const ALLOWED_PROXY_HOSTS = new Set(['api.clarivate.com', 'api.elsevier.com']);

function sanitizeProxyBase(proxyUrl: string): string | null {
  const trimmed = proxyUrl.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return trimmed.replace(/\/$/, '');
  } catch {
    return null;
  }
}

/** Build final request URL; if proxy is set, forward target as query param. */
export function buildRequestUrl(targetUrl: string, proxyUrl: string): {
  url: string;
  usedProxy: boolean;
} {
  const proxy = sanitizeProxyBase(proxyUrl);
  if (!proxy) return { url: targetUrl, usedProxy: false };

  const target = new URL(targetUrl);
  if (!ALLOWED_PROXY_HOSTS.has(target.hostname)) {
    throw new Error(`Proxy target host not allowed: ${target.hostname}`);
  }

  const proxied = new URL(proxy);
  proxied.searchParams.set('url', targetUrl);
  return { url: proxied.toString(), usedProxy: true };
}

function classifyHttp(
  status: number,
  bodyText: string,
): Pick<ProbeResult, 'key' | 'rights' | 'detail'> {
  if (status === 401 || status === 403) {
    const lower = bodyText.toLowerCase();
    const looksLikeBadKey =
      lower.includes('invalid') ||
      lower.includes('api key') ||
      lower.includes('unauthorized') ||
      lower.includes('authentication');
    return {
      key: looksLikeBadKey || status === 401 ? 'invalid' : 'unknown',
      rights: 'denied',
      detail: bodyText.slice(0, 280) || `HTTP ${status}`,
    };
  }
  if (status === 429) {
    return {
      key: 'valid',
      rights: 'limited',
      detail: bodyText.slice(0, 280) || 'Rate limited (429)',
    };
  }
  if (status >= 200 && status < 300) {
    return {
      key: 'valid',
      rights: 'ok',
      detail: bodyText.slice(0, 280) || `HTTP ${status}`,
    };
  }
  return {
    key: 'unknown',
    rights: 'unknown',
    detail: bodyText.slice(0, 280) || `HTTP ${status}`,
  };
}

async function probeFetch(
  target: ProbeTarget,
  url: string,
  headers: Record<string, string>,
  usedProxy: boolean,
): Promise<ProbeResult> {
  try {
    const res = await fetch(url, { method: 'GET', headers });
    const text = await res.text();
    const classified = classifyHttp(res.status, text);
    return {
      target,
      cors: usedProxy ? 'via_proxy' : 'ok',
      httpStatus: res.status,
      usedProxy,
      ...classified,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const corsLike =
      message.includes('Failed to fetch') ||
      message.includes('NetworkError') ||
      message.includes('CORS') ||
      message.includes('cross-origin');
    return {
      target,
      cors: corsLike ? 'blocked' : 'unknown',
      key: 'unknown',
      rights: 'unknown',
      httpStatus: null,
      detail: message,
      usedProxy,
    };
  }
}

export async function probeScopus(keys: ApiKeys): Promise<ProbeResult> {
  if (!keys.scopusApiKey.trim()) {
    return {
      target: 'scopus',
      cors: 'unknown',
      key: 'invalid',
      rights: 'unknown',
      httpStatus: null,
      detail: 'missing key',
      usedProxy: false,
    };
  }

  const params = new URLSearchParams({
    query: 'DOI(10.1016/S0001-4575(02)00005-3)',
    count: '1',
    field: 'prism:doi',
  });
  const targetUrl = `${SCOPUS_SEARCH_URL}?${params.toString()}`;
  const { url, usedProxy } = buildRequestUrl(targetUrl, keys.proxyUrl);

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-ELS-APIKey': keys.scopusApiKey.trim(),
  };
  if (keys.scopusInstToken.trim()) {
    headers['X-ELS-Insttoken'] = keys.scopusInstToken.trim();
  }

  return probeFetch('scopus', url, headers, usedProxy);
}

export async function probeWos(keys: ApiKeys): Promise<ProbeResult> {
  if (!keys.wosApiKey.trim()) {
    return {
      target: 'wos',
      cors: 'unknown',
      key: 'invalid',
      rights: 'unknown',
      httpStatus: null,
      detail: 'missing key',
      usedProxy: false,
    };
  }

  const params = new URLSearchParams({
    q: 'DO="10.1038/nature12373"',
    db: 'WOS',
    limit: '1',
  });
  const targetUrl = `${WOS_DOCUMENTS_URL}?${params.toString()}`;
  const { url, usedProxy } = buildRequestUrl(targetUrl, keys.proxyUrl);

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-ApiKey': keys.wosApiKey.trim(),
  };

  return probeFetch('wos', url, headers, usedProxy);
}
