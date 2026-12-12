import { describe, expect, it } from 'vitest';
import { buildRequestUrl } from '../src/diagnostics/probe.ts';

describe('buildRequestUrl', () => {
  it('returns direct URL when proxy is empty', () => {
    const { url, usedProxy } = buildRequestUrl(
      'https://api.elsevier.com/content/search/scopus?count=1',
      '',
    );
    expect(usedProxy).toBe(false);
    expect(url).toContain('api.elsevier.com');
  });

  it('wraps allowed hosts via proxy query param', () => {
    const { url, usedProxy } = buildRequestUrl(
      'https://api.clarivate.com/apis/wos-starter/v1/documents?q=x',
      'http://127.0.0.1:8787/',
    );
    expect(usedProxy).toBe(true);
    expect(url.startsWith('http://127.0.0.1:8787')).toBe(true);
    expect(url).toContain('url=');
  });

  it('rejects disallowed proxy targets', () => {
    expect(() =>
      buildRequestUrl('https://example.com/secret', 'http://127.0.0.1:8787'),
    ).toThrow(/not allowed/);
  });
});
