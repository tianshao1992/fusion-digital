import type { EfitFrameSummary } from './types';

export type EfitSignalSeriesPoint = [timeMs: number, value: number | null];

/**
 * Keeps the reviewed source-frame order and inserts an explicit empty sample
 * wherever the real EFIT timeline has one or more missing milliseconds.
 * ECharts can then leave the interval blank instead of drawing a misleading
 * straight bridge across data that was never reconstructed.
 */
export function buildGapAwareSignalSeries(
  timeline: readonly EfitFrameSummary[],
  value: (frame: EfitFrameSummary) => number | null | undefined,
): EfitSignalSeriesPoint[] {
  const points: EfitSignalSeriesPoint[] = [];
  let previous: EfitFrameSummary | undefined;

  timeline.forEach((frame) => {
    // AI4S exports sparse keyframes, not a 1 kHz grid. Only break at a real source gap.
    if (previous && (frame.competition
      ? previous.competition?.span !== frame.competition.span
      : frame.timeMs > previous.timeMs + 1)) {
      points.push([previous.timeMs + 1, null]);
    }
    const sample = value(frame);
    points.push([frame.timeMs, typeof sample === 'number' && Number.isFinite(sample) ? sample : null]);
    previous = frame;
  });

  return points;
}
