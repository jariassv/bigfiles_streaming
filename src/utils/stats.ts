export type RunningStats = {
  count: number;
  mean: number;
  m2: number; // Sum of squares of differences from the current mean
  min: number;
  max: number;
};

export function createRunningStats(): RunningStats {
  return { count: 0, mean: 0, m2: 0, min: Infinity, max: -Infinity };
}

export function pushSample(stats: RunningStats, value: number): RunningStats {
  const next = { ...stats };
  next.count += 1;
  const delta = value - next.mean;
  next.mean += delta / next.count;
  const delta2 = value - next.mean;
  next.m2 += delta * delta2;
  if (value < next.min) next.min = value;
  if (value > next.max) next.max = value;
  return next;
}

export function mergeStats(a: RunningStats, b: RunningStats): RunningStats {
  if (a.count === 0) return { ...b };
  if (b.count === 0) return { ...a };
  const count = a.count + b.count;
  const delta = b.mean - a.mean;
  const mean = a.mean + (delta * b.count) / count;
  const m2 = a.m2 + b.m2 + (delta * delta) * (a.count * b.count) / count;
  return {
    count,
    mean,
    m2,
    min: Math.min(a.min, b.min),
    max: Math.max(a.max, b.max),
  };
}

export function getVariance(stats: RunningStats): number {
  if (stats.count <= 1) return 0;
  return stats.m2 / (stats.count - 1);
}

export function getStdDev(stats: RunningStats): number {
  return Math.sqrt(getVariance(stats));
}

export function finalize(stats: RunningStats) {
  return {
    count: stats.count,
    min: stats.count ? stats.min : 0,
    max: stats.count ? stats.max : 0,
    mean: stats.count ? stats.mean : 0,
    stddev: stats.count ? getStdDev(stats) : 0,
  };
}
