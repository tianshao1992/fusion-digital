import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withMeasuredEquilibrium, measuredShot } from '../app/components/efit/measured-data-source.ts';
import { createInMemoryEfitDataSource } from '../app/components/efit/data-source.ts';
import { efitShotOptionLabel } from '../app/components/efit/shot-geometry.ts';
import { createEfitStore } from '../app/components/efit/store.ts';

const bytes = readFileSync('public/data/exl50u-efit-measured-v1/shot-24149.bin');
const base = () => createInMemoryEfitDataSource({
  schema: 'fixture', device: 'EXL-50U', psiNLevels: [], shots: [],
  geometry: { limiterRzM: { rM: [], zM: [], validPoints: 0 } },
}, []);

test('24149: one verified request per playback, source times, saddle checks and no fictional LCFS', async () => {
  let calls = 0;
  const source = withMeasuredEquilibrium(base(), async (url) => {
    calls++;
    assert.equal(url, '/device-data/exl50u-efit-measured-v1/shot-24149.bin');
    return new Response(bytes);
  });
  const manifest = await source.loadManifest();
  assert.equal(calls, 0);
  assert.equal(efitShotOptionLabel(manifest.shots[0]), '#24149 · 798 帧');
  assert.equal(manifest.shots[0].gaps.reduce((n, g) => n + (g.missingCount ?? 0), 0), 15);
  const store = createEfitStore(source);
  await store.actions.initialize(measuredShot);
  const { timeline } = store.getSnapshot();
  assert.equal(timeline.length, 798);
  assert.equal(timeline[0].timeMs, 100);
  assert.equal(timeline.at(-1)?.timeMs, 912);
  assert.equal(timeline.some(f => f.timeMs === 698), false);
  const target = (t: number) => timeline.find(f => f.timeMs === t)?.saddles?.find(s => s.region === 'lower-target')?.psiN ?? NaN;
  assert.ok(target(222) > 1 && target(223) < 1);
  for (let t = 300; t <= 600; t++) assert.ok(target(t) > .801 && target(t) < .850);
  await store.actions.seekTimeMs(500);
  const frame = store.getSnapshot().currentFrame!;
  assert.equal(frame.timeMs, 500);
  assert.equal(frame.kappa?.toFixed(3), '1.952');
  assert.equal((frame.currentA / 1000).toFixed(1), '398.2');
  assert.equal(target(500).toFixed(4), '0.8297');
  assert.equal(frame.lcfsValidPoints, 0);
  assert.equal(frame.contours.length, 10);
  assert.ok(frame.boundaryBranches?.length);
  assert.equal(frame.fieldlineFrame, undefined);
  assert.equal(timeline.find(f => f.timeMs === 910)?.quality.state, 'warning');
  assert.equal(calls, 1);
  store.destroy();
});

test('24149: damaged bytes, cancelled requests and cross-shot reads fail closed', async () => {
  const damaged = bytes.slice().map((v, i) => i === 123 ? v ^ 1 : v);
  const source = withMeasuredEquilibrium(base(), async () => new Response(damaged));
  await assert.rejects(source.loadTimeline(measuredShot), /integrity/);
  await assert.rejects(source.loadTimeline(measuredShot, { signal: AbortSignal.abort() }), { name: 'AbortError' });
  await assert.rejects(source.loadTimeline(18303), /in-memory/);
  await assert.rejects(source.loadFrame(measuredShot, 0), /integrity/);
  source.dispose?.();
});
