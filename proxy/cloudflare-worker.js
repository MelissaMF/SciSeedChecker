/**
 * Optional CORS proxy for SeedCheck (deploy on YOUR Cloudflare account).
 * - Does not log or store API keys
 * - Only allows api.clarivate.com and api.elsevier.com
 * - Usage: GET https://your-worker.workers.dev/?url=<encoded target URL>
 *   Forwards selected request headers (X-ApiKey, X-ELS-APIKey, X-ELS-Insttoken, Accept)
 */

const ALLOWED_HOSTS = new Set(['api.clarivate.com', 'api.elsevier.com']);

const FORWARD_HEADERS = [
  'accept',
  'x-apikey',
  'x-els-apikey',
  'x-els-insttoken',
];

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers':
      'Accept, X-ApiKey, X-ELS-APIKey, X-ELS-Insttoken, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonError(status, message, request) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(request),
    },
  });
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    if (request.method !== 'GET') {
      return jsonError(405, 'Only GET is allowed', request);
    }

    const incoming = new URL(request.url);
    const targetRaw = incoming.searchParams.get('url');
    if (!targetRaw) {
      return jsonError(400, 'Missing url query parameter', request);
    }

    let target;
    try {
      target = new URL(targetRaw);
    } catch {
      return jsonError(400, 'Invalid url parameter', request);
    }

    if (target.protocol !== 'https:') {
      return jsonError(400, 'Only https targets are allowed', request);
    }
    if (!ALLOWED_HOSTS.has(target.hostname)) {
      return jsonError(403, `Host not allowed: ${target.hostname}`, request);
    }

    const headers = new Headers();
    for (const name of FORWARD_HEADERS) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    if (!headers.has('Accept')) headers.set('Accept', 'application/json');

    const upstream = await fetch(target.toString(), {
      method: 'GET',
      headers,
      redirect: 'manual',
    });

    const outHeaders = new Headers(upstream.headers);
    const cors = corsHeaders(request);
    for (const [k, v] of Object.entries(cors)) outHeaders.set(k, v);

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: outHeaders,
    });
  },
};
