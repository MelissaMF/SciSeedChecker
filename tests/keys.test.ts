import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearKeys,
  getKeys,
  isPersistEnabled,
  setKeys,
} from '../src/keys/store.ts';

describe('key store', () => {
  beforeEach(() => {
    clearKeys();
  });

  it('keeps keys in memory without persisting by default', () => {
    setKeys({ scopusApiKey: 'demo-not-a-real-key' }, false);
    expect(getKeys().scopusApiKey).toBe('demo-not-a-real-key');
    expect(isPersistEnabled()).toBe(false);
    expect(localStorage.getItem('seedcheck.keys.v1')).toBeNull();
  });

  it('can persist and clear', () => {
    setKeys({ wosApiKey: 'wos-demo' }, true);
    expect(isPersistEnabled()).toBe(true);
    expect(localStorage.getItem('seedcheck.keys.v1')).toContain('wos-demo');
    clearKeys();
    expect(getKeys().wosApiKey).toBe('');
    expect(localStorage.getItem('seedcheck.keys.v1')).toBeNull();
  });
});
