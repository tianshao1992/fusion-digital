import type { EfitContour, EfitDataSource, EfitFrame, EfitManifest, EfitRzPolyline, EfitShotManifest } from './types';
import { competitionShots, decodeCompetition } from './competition-frames';

export const measuredShot = 24149;
const file = '/device-data/exl50u-efit-measured-v1/shot-24149.bin';
const digest = 'a75493e725a91bde2c87a8ba6cdbf303f92b4b438c32af978fdc7e56ee2d804f';
const levels = [.1, .2, .3, .4, .5, .6, .7, .8, .9, .98, 1];
const regions = ['lower-core', 'upper-core', 'lower-target', 'upper-target'] as const;
const spans = [[114,119],[697,699],[741,743],[797,799],[810,812],[859,861],[902,904],[904,907],[907,910],[910,912]];
const descriptor: EfitShotManifest = {
  shot: measuredShot, geometryId: 'wall-0a9a572a64f6f2e36ac2', frameCount: 798,
  catalog: { datasetId: digest, reconstructionLabel: 'MDSplus · EFIT · 2026-12-18' },
  minTimeMs: 100, maxTimeMs: 912, frames: [],
  gaps: spans.map(([afterMs, beforeMs]) => ({ afterMs, beforeMs, missingCount: beforeMs - afterMs - 1 })),
};

function check(ok: boolean): asserts ok {
  if (!ok) throw new Error('EFIT #24149: snapshot integrity check failed.');
}

// EQM1 layout: scripts/efit/derive_measured.py. Decode once before playback.
// Scaled integers preserve the contour vertices to 0.1 mm, not the accuracy of the underlying EFIT fit.
async function decode(bytes: ArrayBuffer, signal?: AbortSignal) {
  check(bytes.byteLength === 5872270);
  const view = new DataView(bytes);
  let offset = 0;
  const byte = () => view.getUint8(offset++);
  const u16 = () => { const v = view.getUint16(offset, true); offset += 2; return v; };
  const float = () => { const v = view.getFloat32(offset, true); offset += 4; check(Number.isFinite(v)); return v; };
  const coord = () => { const v = view.getInt16(offset, true); offset += 2; return v / 10000; };
  check(String.fromCharCode(byte(), byte(), byte(), byte()) === 'EQM1' && u16() === measuredShot && u16() === descriptor.frameCount);
  const frames: EfitFrame[] = [];
  let nextTime = descriptor.minTimeMs;
  for (let index = 0; index < descriptor.frameCount; index++) {
    if (index && index % 128 === 0) await new Promise(resolve => setTimeout(resolve, 0));
    signal?.throwIfAborted();
    const offsetBytes = offset;
    const timeMs = u16(), currentA = float(), rAxisM = float(), zAxisM = float();
    const psiAxisWbPerRad = float(), psiBoundaryWbPerRad = float(), q95 = float(), kappa = float();
    const warning = byte(), pointCount = byte(), curveCount = byte();
    check(timeMs === nextTime && pointCount <= 4 && warning <= 1 && psiAxisWbPerRad !== psiBoundaryWbPerRad);
    nextTime = descriptor.gaps.find(g => g.afterMs === timeMs)?.beforeMs ?? timeMs + 1;
    const saddles = Array.from({ length: pointCount }, () => {
      const region = regions[byte()];
      check(!!region);
      return { region, rM: float(), zM: float(), psiN: float() };
    });
    const contours: EfitContour[] = [];
    const boundaryBranches: EfitRzPolyline[] = [];
    let surfaceMask = 0;
    for (let i = 0; i < curveCount; i++) {
      const id = byte(), validPoints = u16();
      check(validPoints >= 2 && (id === 255 || id < levels.length));
      const rM = new Float32Array(validPoints), zM = new Float32Array(validPoints);
      for (let j = 0; j < validPoints; j++) { rM[j] = coord(); zM[j] = coord(); }
      if (id === 255) {
        boundaryBranches.push({ rM, zM, validPoints });
      } else {
        const psiN = levels[id];
        contours.push({ rM, zM, validPoints, psiN, closed: true, kind: psiN === 1 ? 'lcfs' : 'surface' });
        if (psiN < 1) surfaceMask |= 1 << id;
      }
    }
    const edge = contours.find(c => c.kind === 'lcfs');
    frames.push({
      shot: measuredShot, index, timeMs, offsetBytes, currentA, rAxisM, zAxisM, bcentrT: NaN, kappa, q95,
      psiAxisWbPerRad, psiBoundaryWbPerRad, saddles, contours, boundaryBranches, surfaceMask,
      quality: { state: warning ? 'warning' : 'good', flags: warning, messages: warning ? ['Isolated magnetic axis excursion.'] : [] },
      lcfsValidPoints: edge?.validPoints ?? 0,
      lcfsRMinM: edge ? Math.min(...edge.rM) : null, lcfsRMaxM: edge ? Math.max(...edge.rM) : null,
    });
  }
  check(offset === bytes.byteLength && nextTime === descriptor.maxTimeMs + 1);
  return frames;
}

const descriptors = [descriptor, ...competitionShots];
const byShot = new Map(descriptors.map(meta => [meta.shot, meta]));

export function measuredReplay(shot: string | null, time: string | null) {
  const meta = byShot.get(Number(shot));
  if (!meta || shot !== String(meta.shot)) return null;
  const t = Number(time);
  const fallback = meta.shot === measuredShot ? 500 : 300;
  return { shot: meta.shot, timeMs: Number.isInteger(t) && t >= meta.minTimeMs && t <= meta.maxTimeMs ? t : fallback };
}

export function withMeasuredEquilibrium(base: EfitDataSource, fetcher: typeof fetch = fetch): EfitDataSource {
  let cached: EfitFrame[] | undefined;
  let generation = 0;
  return {
    async loadManifest(request): Promise<EfitManifest> {
      const original = await base.loadManifest(request);
      check(!original.shots.some(s => byShot.has(s.shot)));
      return { ...original, shots: [...original.shots, ...descriptors] };
    },
    async loadTimeline(shot, request) {
      const current = ++generation;
      const meta = byShot.get(shot);
      if (cached?.[0].shot !== shot) cached = undefined;
      if (!meta) return base.loadTimeline(shot, request);
      const signal = request?.signal;
      signal?.throwIfAborted();
      if (!cached) {
        const url = shot === measuredShot ? file : '/data/ai4s-2026/' + shot + '.json';
        const response = await fetcher(url, { signal });
        if (!response.ok) throw new Error('EFIT #' + shot + ': HTTP ' + response.status);
        const bytes = await response.arrayBuffer();
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
        if (Array.from(hash, b => b.toString(16).padStart(2, '0')).join('') !== meta.catalog?.datasetId) {
          throw new Error('EFIT #' + shot + ': snapshot integrity check failed.');
        }
        signal?.throwIfAborted();
        const frames = shot === measuredShot ? await decode(bytes, signal) : decodeCompetition(bytes, meta);
        if (current !== generation) throw new DOMException('Shot changed', 'AbortError');
        cached = frames;
      }
      return cached;
    },
    async prepareShot(shot, request) {
      if (!byShot.has(shot)) return base.prepareShot?.(shot, request);
      request?.signal?.throwIfAborted();
      check(cached?.[0].shot === shot);
    },
    async loadFrame(shot, index, request) {
      if (!byShot.has(shot)) return base.loadFrame(shot, index, request);
      request?.signal?.throwIfAborted();
      const frame = cached?.[index];
      if (frame?.shot !== shot) throw new Error('EFIT #' + shot + ': frame integrity check failed.');
      return frame;
    },
    prefetchFrame(shot, index) { if (!byShot.has(shot)) base.prefetchFrame?.(shot, index); },
    dispose() { generation++; cached = undefined; base.dispose?.(); },
  };
}
