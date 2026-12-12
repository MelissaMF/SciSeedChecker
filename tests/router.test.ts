import { describe, expect, it } from 'vitest';
import { hrefFor, resolveRoute } from '../src/ui/router.ts';

describe('resolveRoute', () => {
  it('maps /diagnostics under GitHub Pages base', () => {
    expect(resolveRoute('/SciSeedChecker/diagnostics', '/SciSeedChecker/')).toBe(
      'diagnostics',
    );
    expect(resolveRoute('/SciSeedChecker/', '/SciSeedChecker/')).toBe('home');
    expect(resolveRoute('/diagnostics', '/')).toBe('diagnostics');
  });
});

describe('hrefFor', () => {
  it('builds paths with base', () => {
    expect(hrefFor('diagnostics', '/SciSeedChecker/')).toBe(
      '/SciSeedChecker/diagnostics',
    );
    expect(hrefFor('home', '/SciSeedChecker/')).toBe('/SciSeedChecker/');
  });
});
