import { describe, it, expect } from 'vitest';
import { createRunningStats, pushSample, finalize } from '../src/utils/stats.ts';

function approx(a: number, b: number, eps = 1e-9) {
  expect(Math.abs(a - b)).toBeLessThan(eps);
}

describe('RunningStats', () => {
  it('computes mean and stddev matching sample variance', () => {
    const samples = [1, 2, 3, 4, 5];
    let stats = createRunningStats();
    for (const v of samples) stats = pushSample(stats, v);
    const f = finalize(stats);

    expect(f.count).toBe(5);
    approx(f.mean, 3);
    // sample stddev of [1..5] is sqrt(2.5)
    approx(f.stddev, Math.sqrt(2.5));
    expect(f.min).toBe(1);
    expect(f.max).toBe(5);
  });
});
