import { fluxLevels, type Frame, type Snapshot } from '../../challenges/ai4s-2026/data/traces';
import { containsPoint, type DivertorRzPoint } from './divertor-region';
import catalog from './ai4s-catalog.json';
import type { EfitContour, EfitFrame, EfitRzPolyline, EfitShotManifest } from './types';

export const competitionShots: EfitShotManifest[] = catalog.map(meta => ({
  shot: meta.shot, geometryId: 'wall-0a9a572a64f6f2e36ac2',
  catalog: { datasetId: meta.sha256, reconstructionLabel: 'Shanghai AI4S · MDSplus EFIT · 2026-12-12' },
  minTimeMs: meta.start, maxTimeMs: meta.end, frameCount: meta.count, frames: [],
  gaps: meta.gaps.map(([afterMs, beforeMs]) => ({ afterMs, beforeMs, missingCount: beforeMs - afterMs - 1 })),
}));

function check(condition: unknown): asserts condition {
  if (!condition) throw new Error('AI4S: invalid EFIT snapshot.');
}

// Each M starts an independent polyline in the contest's 200 × 380 viewBox.
// Never close an open divertor leg or revolve a disconnected island.
function geometry({ lines, axis }: Frame) {
  const contours: EfitContour[] = [];
  const boundaryBranches: EfitRzPolyline[] = [];
  let surfaceMask = 0;
  if (axis) lines.forEach((path, index) => {
    const psiN = fluxLevels[index];
    const loops: EfitRzPolyline[] = [];
    for (const segment of path.split('M').slice(1)) {
      const xy = segment.trim().split(' ').map(Number);
      check(xy.length >= 4 && xy.length % 2 === 0 && xy.every(Number.isFinite));
      const pairs: DivertorRzPoint[] = [];
      for (let i = 0; i < xy.length; i += 2) pairs.push([.2 + xy[i] / 100, 1.9 - xy[i+1] / 100]);
      const last = pairs.at(-1)!;
      const closed = pairs[0][0] === last[0] && pairs[0][1] === last[1];
      if (closed && pairs.length < 4) continue;
      if (closed) pairs.pop();
      const enclosing = closed && containsPoint(pairs, axis);
      if (!enclosing && (closed || psiN !== 1)) continue;
      const curve = {
        validPoints: pairs.length,
        rM: Float32Array.from(pairs, p => p[0]),
        zM: Float32Array.from(pairs, p => p[1]),
      };
      if (enclosing) loops.push(curve);
      else boundaryBranches.push(curve);
    }
    if (loops.length !== 1) return;
    contours.push({ ...loops[0], closed: true, psiN, kind: psiN === 1 ? 'lcfs' : 'surface' });
    if (psiN !== 1) surfaceMask |= 1 << index;
  });
  const edge = contours.find(c => c.kind === 'lcfs');
  return {
    contours, boundaryBranches, surfaceMask, lcfsValidPoints: edge?.validPoints ?? 0,
    lcfsRMinM: edge ? Math.min(...edge.rM) : null, lcfsRMaxM: edge ? Math.max(...edge.rM) : null,
  };
}

export function decodeCompetition(bytes: ArrayBuffer, meta: EfitShotManifest): EfitFrame[] {
  const data: Snapshot = JSON.parse(new TextDecoder().decode(bytes));
  check(data.shot === meta.shot && data.frames.length === meta.frameCount);
  const { ip, ref, rmin, rmax, zp, kappa } = data.series;
  const channels = [ip, ref, rmin, rmax, zp, kappa].map(samples => new Map(samples));
  return data.frames.map((frame, index) => {
    const { t, axis } = frame;
    const span = data.spans.findIndex(([start, end]) => start <= t && t <= end);
    check(span >= 0 && (index === 0 || t > data.frames[index - 1].t));
    check(!frame.lines.some(Boolean) || (frame.lines.length === fluxLevels.length && axis?.every(Number.isFinite)));
    const [ip, ref, rmin, rmax, zp, kappa] = channels.map(values => values.get(t)!);
    check([ip, ref, rmin, rmax, zp, kappa].every(Number.isFinite));
    const curves = geometry(frame);
    const state = curves.contours.length > 0 ? 'good' : curves.boundaryBranches.length > 0 ? 'warning' : 'invalid';
    return {
      shot: data.shot, index, timeMs: t, offsetBytes: 0, ...curves,
      rAxisM: axis?.[0] ?? NaN, zAxisM: axis?.[1] ?? NaN, kappa,
      competition: { ip, ref, rmin, rmax, zp, span },
      currentA: NaN, bcentrT: NaN, psiAxisWbPerRad: NaN, psiBoundaryWbPerRad: NaN,
      quality: { state, flags: state === 'good' ? 0 : 1, messages: [] },
    };
  });
}
