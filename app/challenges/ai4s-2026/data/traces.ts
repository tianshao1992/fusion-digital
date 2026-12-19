export type Sample = [number, number];
export type Signal = 'ip' | 'ref' | 'rmax' | 'rmin' | 'zp' | 'kappa';
export type Frame = { t: number; lines: string[]; axis?: [number, number] };
export const fluxLevels = [.2, .4, .6, .8, .95, 1] as const;
// Presentation window only. The exported signals keep their full source range.
export const replayWindowMs = [-50, 1000] as const;

export function replayTime(raw?: string) {
  if (!raw || !/^-?\d+$/.test(raw)) return;
  const t = Number(raw);
  return t >= replayWindowMs[0] && t <= replayWindowMs[1] ? t : undefined;
}

export type Snapshot = {
  shot: number;
  series: Record<Signal, Sample[]>;
  frames: Frame[];
  spans: Sample[];
};

// Match measured and reference current on their own clock, independent of EFIT gaps.
export function currentTracking(series: Snapshot['series'], start: number, end: number) {
  const references = new Map(series.ref);
  const points: Sample[] = [];
  let sum = 0;
  for (const [t, ip] of series.ip) {
    if (!Number.isFinite(t) || !(start <= t && t <= end) || !Number.isFinite(ip)) continue;
    const ref = references.get(t);
    if (ref === undefined || ref === 0 || !Number.isFinite(ref)) continue;
    const error = Math.abs((ip - ref) / ref) * 100;
    if (!Number.isFinite(error)) continue;
    points.push([t, error]);
    sum += error;
  }
  return { points, mape: points.length ? sum / points.length : null };
}

export function atTime({ frames, spans }: Snapshot, time: number) {
  const span = spans.find(([start, end]) => start <= time && end >= time);
  if (!span) return;
  // Nearest exported frame within the same uninterrupted EFIT interval.
  let closest: Frame | undefined;
  for (const f of frames) {
    if (f.t < span[0]) continue;
    if (f.t > span[1]) break;
    if (!closest || Math.abs(f.t - time) < Math.abs(closest.t - time)) closest = f;
  }
  return closest;
}

export function makeTrace(series: Snapshot['series'], signals: Signal[], start: number, end: number) {
  const rows = signals.map(key => {
    const points = series[key].filter(([t]) => t >= start && t <= end);
    return { key, points, values: new Map(points) };
  });
  const values = rows.flatMap(row => row.points.map(p => p[1]));
  if (!values.length) return;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padding = (max - min || Math.abs(max) || 1) * .07;
  const low = min - padding;
  const high = max + padding;
  const y = (v: number) => 100 * (high - v) / (high - low);
  const curves = rows.map(({ key, points, values }) => ({
    key, values,
    path: points.map(([t, v], i) => {
      const op = i && t - points[i - 1][0] === 1 ? 'L' : 'M';
      return op + (1000 * (t - start) / (end - start)).toFixed(2) + ' ' + y(v).toFixed(2);
    }).join(''),
  }));
  return { curves, low, high, y };
}
