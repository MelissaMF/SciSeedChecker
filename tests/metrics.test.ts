import { describe, expect, it } from 'vitest';
import {
  classifySeed,
  normalizeDoi,
  relativeRecall,
} from '../src/core/metrics.ts';

describe('normalizeDoi', () => {
  it('lowercases and strips doi.org prefix', () => {
    expect(normalizeDoi('https://doi.org/10.1000/XYZ')).toBe('10.1000/xyz');
    expect(normalizeDoi('  10.1000/ABC  ')).toBe('10.1000/abc');
  });
});

describe('relativeRecall', () => {
  it('returns null when nothing is indexed', () => {
    expect(relativeRecall(0, 0)).toBeNull();
  });

  it('computes recovered / indexed', () => {
    expect(relativeRecall(2, 4)).toBe(0.5);
  });
});

describe('classifySeed', () => {
  it('classifies recovered, missed, and not indexed', () => {
    const indexed = new Set(['10.1/a', '10.1/b']);
    const recovered = new Set(['10.1/a']);
    expect(classifySeed('10.1/A', indexed, recovered)).toBe('recovered');
    expect(classifySeed('10.1/b', indexed, recovered)).toBe('missed_by_query');
    expect(classifySeed('10.1/c', indexed, recovered)).toBe('not_indexed');
  });
});
