import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prototypeReplay, replay, teams } from '../app/challenges/ai4s-2026/competition.ts';
import { atTime, type Snapshot } from '../app/challenges/ai4s-2026/data/traces.ts';
import { createInMemoryEfitDataSource } from '../app/components/efit/data-source.ts';
import { measuredReplay, withMeasuredEquilibrium } from '../app/components/efit/measured-data-source.ts';
import { buildGapAwareSignalSeries } from '../app/components/efit/signal-series.ts';
import { createEfitStore } from '../app/components/efit/store.ts';

const base = () => createInMemoryEfitDataSource({
  schema: 'fixture', device: 'EXL-50U', psiNLevels: [], shots: [],
  geometry: { limiterRzM: { rM: [], zM: [], validPoints: 0 } },
}, []);

test('All 23 contest shots use one on-demand snapshot each, preserving gap boundaries, axes and time', async () => {
  const requests: string[] = [];
  const src = withMeasuredEquilibrium(base(), async url => {
    requests.push(String(url));
    return new Response(readFileSync('public' + url));
  });
  const manifest = await src.loadManifest();
  assert.equal(requests.length, 0);
  const shots = teams.flatMap(team => [...team.shots]).sort();
  assert.deepEqual(manifest.shots.slice(1).map(s => s.shot), shots);
  let invalid = 0;
  for (const shot of shots) {
    const timeline = await src.loadTimeline(shot);
    await src.prepareShot?.(shot);
    const meta = manifest.shots.find(s => s.shot === shot)!;
    const data: Snapshot = JSON.parse(readFileSync('public/data/ai4s-2026/' + shot + '.json', 'utf8'));
    assert.equal(timeline.length, meta.frameCount);
    assert.deepEqual(meta.gaps.map(g => g.afterMs), data.spans.slice(0,-1).map(s => s[1]));
    const signal = buildGapAwareSignalSeries(timeline, f => f.kappa);
    assert.equal(signal.filter(p => p[1] === null).length, meta.gaps.length);
    for (const [index, published] of data.frames.entries()) {
      const f = await src.loadFrame(shot, index);
      assert.equal(f.timeMs, published.t);
      assert.equal(f.shot, shot);
      assert.equal(f.quality.state === 'invalid', !published.lines.some(Boolean));
      assert.equal(f.competition?.ip, data.series.ip.find(p => p[0] === published.t)?.[1]);
      if (f.quality.state === 'invalid') {
        invalid++;
        assert.equal(f.contours.length, 0);
        assert.ok(Number.isNaN(f.rAxisM));
      } else {
        assert.deepEqual([f.rAxisM, f.zAxisM], published.axis);
        assert.ok(f.contours.every(c => c.closed && c.validPoints >= 3));
        for (const arm of f.boundaryBranches ?? []) {
          assert.notDeepEqual([arm.rM[0], arm.zM[0]], [arm.rM.at(-1), arm.zM.at(-1)]);
        }
      }
      if (shot === 23957 && f.timeMs === 705) {
        assert.equal(f.quality.state, 'warning');
        assert.equal(f.lcfsValidPoints, 0);
        assert.equal(f.boundaryBranches?.length, 2);
      }
    }
    assert.ok(atTime(data, 300)?.lines.some(Boolean));
    assert.equal(measuredReplay(String(shot), null)?.timeMs, 300);
  }
  assert.equal(invalid, 45);
  assert.equal(requests.length, 23);
  await assert.rejects(src.loadFrame(23959, 0), /integrity/);
  src.dispose?.();
});

test('Round-trip actual keyframes, not slider times, and never promote non-roster shots', async () => {
  assert.equal(measuredReplay('23970', '300'), null);
  assert.equal(measuredReplay('23959x', '400'), null);
  assert.equal(measuredReplay('23968', '400')?.timeMs, 300);
  assert.equal(measuredReplay('24149', null)?.timeMs, 500);
  const src = withMeasuredEquilibrium(base(), async url => new Response(readFileSync('public' + url)));
  const store = createEfitStore(src);
  for (const [shot, t] of [[23959, 400], [23974, 537], [23979, 555], [23968, 300]]) {
    const link = new URL(prototypeReplay(shot,t), 'https://example.test');
    assert.equal(link.hash, '#prototype-workspace');
    const args = measuredReplay(link.searchParams.get('shot'), link.searchParams.get('t_ms'))!;
    if (!store.currentFrame) await store.actions.initialize(args.shot);
    else await store.actions.selectShot(args.shot);
    await store.actions.seekTimeMs(args.timeMs);
    assert.equal(store.getSnapshot().gapNotice, null);
    const frame = store.getSnapshot().currentFrame!;
    assert.equal(replay(frame.shot, frame.timeMs), '/challenges/ai4s-2026/data?shot='+shot+'&t_ms='+t);
    assert.ok(frame.contours.length > 0);
    if (shot === 23959) {
      await store.actions.seekTimeMs(310);
      assert.equal(store.getSnapshot().gapNotice?.afterMs, 309);
      await store.actions.seekTimeMs(311);
      assert.equal(store.getSnapshot().gapNotice, null);
    }
  }
  store.destroy();
});

test('A swapped contest snapshot is rejected before playback', async () => {
  const bad = withMeasuredEquilibrium(base(), async () => new Response(readFileSync('public/data/ai4s-2026/23958.json')));
  await assert.rejects(bad.loadTimeline(23959), /integrity/);
  await assert.rejects(bad.loadTimeline(23959, {signal: AbortSignal.abort()}), { name: 'AbortError' });
});
