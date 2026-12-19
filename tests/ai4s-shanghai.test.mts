import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { chapters, onTarget, repositories, repositoryUrl, sources, stable, teams, total } from '../app/challenges/ai4s-2026/competition.ts';
import { atTime, currentTracking, makeTrace, replayTime, replayWindowMs } from '../app/challenges/ai4s-2026/data/traces.ts';
import { limiterOutline } from '../app/challenges/ai4s-2026/DeviceOutline.tsx';
import { standings } from '../app/challenges/ai4s-2026/Participants.tsx';
import { limiter, strikes, xPoints, xpt } from '../app/challenges/ai4s-2026/algorithm/targets.ts';

test('Shanghai rankings count public entries once per round, not registrations', () => {
  assert.equal(sources.rank[4], 'https://competition.ai4s.com.cn/race/12/rank');
  assert.deepEqual([0, 1].map(i => standings.reduce((n, row) => n + row.counts[i], 0)), [134, 60]);
});

test('Shanghai EFIT uses the EXL-50U v2 wall without reshaping training data to match', () => {
  const catalog = JSON.parse(readFileSync('public/data/exl50u-efit-v2/index.json', 'utf8'));
  const wall = catalog.geometries.find((g: {id: string}) => g.id === 'wall-0a9a572a64f6f2e36ac2');
  assert.deepEqual([...limiterOutline, limiterOutline[0]].flat(), wall.limiterRzM);
  assert.deepEqual([limiter.length, xpt.length, xPoints.length, strikes.length], [32,32,4,8]);
  assert.equal(Math.max(...strikes.map(([,z]) => z)), 1.65587);
});

// Independent of UI ordering: the experiment log skips several shot numbers.
const roster = {
  '上海森岳律师事务所': [23957, 23958],
  '北京定海智物科技有限公司': [23959, 23960, 23974, 23977, 23985],
  '深圳市华宝新能源股份有限公司': [23961, 23962, 23980],
  '中关村学院&新烛时代': [23963, 23964, 23978, 23981],
  '上海创智学院': [23965, 23966, 23972, 23973],
  '华中科技大学': [23967, 23968, 23979],
  '中核能源科技有限公司': [23969],
  '上海科学智能研究院': [23971],
};
const earlyEnds = new Map([[23961, 411], [23968, 392], [23985, 441]]);
const channels = ['ip', 'ref', 'rmax', 'rmin', 'zp', 'kappa'] as const;
type Pair = [number, number];
type Snapshot = {
  shot: number;
  series: Record<typeof channels[number], Pair[]>;
  frames: {t: number; lines: string[]}[];
  spans: Pair[];
};

test('Shanghai has four destinations and distinguishes stability from target attainment', () => {
  assert.equal(chapters.length, 4);
  assert.equal(new Set(chapters.map(({ path }) => path)).size, 4);
  assert.deepEqual({ total, stable, onTarget }, { total: 23, stable: 18, onTarget: 16 });
});

test('Shanghai links each contest stage to its branch and labels multi-shot training as preparation', () => {
  assert.equal(sources.task[4], 'https://competition.ai4s.com.cn/m/12');
  assert.deepEqual(repositories.map(({ zh, branch }) => [zh, repositoryUrl(branch)]), [
    ['初赛', 'https://github.com/dsqzhou/fusion-control-comp/tree/main'],
    ['复赛', 'https://github.com/dsqzhou/fusion-control-comp/tree/xpt-semifinal'],
    ['上机准备', 'https://github.com/dsqzhou/fusion-control-comp/tree/multi-shot'],
  ]);
  const training = repositories.find(({ branch }) => branch === 'multi-shot');
  assert.equal(training?.detailZh, '多炮训练');
  assert.match(training?.detailEn ?? '', /multi-shot training/i);
});

test('Shanghai teams match the 23 logged shots without duplicates', () => {
  assert.equal(teams.length, 8);
  const entries = teams.map(({ zh, shots }) => [
    zh.replace(/\s/g, ''), [...shots].sort((a, b) => a - b),
  ]);
  assert.deepEqual(Object.fromEntries(entries), roster);
});

test('Replay links and plots share the inclusive −0.05 to 1.00 s display window', () => {
  assert.deepEqual(replayWindowMs, [-50, 1000]);
  for (const ms of [-50, 0, 300, 600, 1000]) assert.equal(replayTime(String(ms)), ms);
  for (const raw of [undefined, '', '-51', '1001', '400.5', '0x10']) assert.equal(replayTime(raw), undefined);
});

test('current tracking uses only valid exact pairs inside the closed window without changing the input', () => {
  const series: Snapshot['series'] = {
    ip: [[0, 99], [1, 110], [2, 100], [3, 100], [4, NaN], [5, 120], [6, -80], [7, 100]],
    ref: [[0, 100], [1, 100], [2.1, 100], [3, 0], [4, 100], [5, Infinity], [6, -100], [7, 100]],
    rmax: [], rmin: [], zp: [], kappa: [],
  };
  const original = structuredClone(series);
  assert.deepEqual(currentTracking(series, 1, 6), { points: [[1, 10], [6, 20]], mape: 15 });
  assert.deepEqual(currentTracking(series, 2, 5), { points: [], mape: null });
  assert.deepEqual(currentTracking(series, 7, 7), { points: [[7, 0]], mape: 0 });
  assert.deepEqual(series, original);
});

for (const shot of Object.values(roster).flat()) {
  test(`#${shot}: measured channels and EFIT frames share the source clock`, () => {
    const file = new URL(`../public/data/ai4s-2026/${shot}.json`, import.meta.url);
    const data: Snapshot = JSON.parse(readFileSync(file, 'utf8'));
    assert.equal(data.shot, shot);
    const plot = makeTrace(data.series, ['ip'], ...replayWindowMs);
    assert.ok(plot);
    const shown = [...plot.curves[0].values.keys()];
    assert.deepEqual([shown[0], shown.at(-1)], replayWindowMs);
    const fallback = atTime(data, 300);
    assert.ok(fallback?.t === 300 && fallback.lines.some(Boolean), 'the prototype fallback must be a usable frame');
    for (const key of channels) {
      const samples = data.series[key];
      assert.ok(Array.isArray(samples) && samples.length > 1, key);
      let previous = -Infinity;
      for (const pair of samples) {
        assert.ok(Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite), key);
        const t = pair[0];
        assert.ok(t > previous && t >= -200 && t <= 1100, `${key} at ${t} ms`);
        previous = t;
      }
      if (key !== 'kappa') {
        assert.ok(samples[0][0] <= 300 && previous >= 600, `${key} missing control window`);
      }
    }

    // Offline kappa and PSIRZ have the same 1 ms source timestamps, including gaps.
    const times = data.series.kappa.map(([t]) => t);
    const available = new Set(times);
    const covered: number[] = [];
    for (const [first, last] of data.spans) {
      assert.ok(Number.isInteger(first) && Number.isInteger(last) && first <= last);
      assert.ok(available.has(first) && available.has(last));
      for (let ms = first; ms <= last; ms++) covered.push(ms);
    }
    assert.deepEqual(covered, times, 'EFIT coverage must preserve gaps');
    assert.ok(data.frames.length > 1);
    for (const [i, frame] of data.frames.entries()) {
      assert.ok(available.has(frame.t) && (!i || frame.t > data.frames[i - 1].t));
      // A timestamp can exist even if its flux grid cannot be normalized.
      assert.ok(Array.isArray(frame.lines));
      assert.ok(frame.lines.length === 0 || frame.lines.length === 6, 'retain the six normalized flux levels');
      for (const path of frame.lines) {
        assert.equal(typeof path, 'string');
        assert.doesNotMatch(path, /NaN|Infinity|undefined|null/i);
      }
    }
    assert.ok(data.frames.some(frame => frame.lines.some(path => path.startsWith('M'))));
    const end = earlyEnds.get(shot);
    if (end !== undefined) {
      assert.equal(times.at(-1), end);
      assert.equal(data.frames.at(-1)?.t, end);
    } else {
      assert.ok(times.at(-1)! >= 600);
    }

    if (shot === 23959) {
      assert.equal(atTime(data, 154)?.t, 160, 'link to the actual EFIT keyframe, not the slider time');
      const tracking = currentTracking(data.series, 300, 600);
      assert.equal(tracking.points.length, 301, 'EFIT gaps must not drop valid current pairs');
      assert.ok(tracking.mape !== null && Math.abs(tracking.mape - 2.262437) < 1e-6);
      const error = tracking.points.find(([t]) => t === 400)?.[1];
      assert.ok(error !== undefined && Math.abs(error - 5.325249) < 1e-6);
      assert.equal(atTime(data, 310), undefined, 'Do not bridge an EFIT gap');
      assert.equal(atTime(data, 400)?.t, 400);
      assert.equal(atTime(data, 796), undefined);
      const trace = makeTrace(data.series, ['kappa'], 300, 600);
      assert.ok(trace && trace.curves[0].path.split('M').length > 2, 'Break the line at missing κ samples');
      for (const [key, expected] of [['ip', 421.30], ['ref', 400], ['kappa', 1.988]] as const) {
        const value = data.series[key].find(([t]) => t === 400)?.[1];
        assert.ok(value !== undefined && Math.abs(value - expected) < 0.005, key);
      }
      assert.ok(data.frames.find(({ t }) => t === 400)?.lines.some(line => line.startsWith('M')));
    }
  });
}
