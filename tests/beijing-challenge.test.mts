import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { main, minis } from '../app/beijing-challenge/art-data.ts';
import { folder, templates } from '../app/beijing-challenge/downloads.ts';
import { chapters, inquiry, label, ordinals, root, schedule, topics } from '../app/beijing-challenge/proposal.ts';
import { points, sample, sampleTotal, tracking } from '../app/beijing-challenge/control/Control.tsx';
import { devices, folder as pictures } from '../app/beijing-challenge/design/concepts.ts';
import { details } from '../app/beijing-challenge/design/Design.tsx';
import { example, weights } from '../app/beijing-challenge/simulation/Simulation.tsx';

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

test('Beijing has an overview and one guide per problem, in the joint plan order', () => {
  assert.equal(root, '/beijing-challenge');
  assert.deepEqual(chapters.map(({ path }) => path), ['', '/design', '/simulation', '/control', '/notice']);
  // Owner's wording for the three problems (2026-12-30).
  assert.deepEqual(chapters.slice(1, 4).map(({ tag, zh }) => tag[0] + zh), ['赛题一装置设计', '赛题二计算模拟', '赛题三实验运行']);
  assert.deepEqual([0, 1, 2].map(i => label(i, 0)), ['装置设计', '计算模拟', '实验运行']);
  assert.deepEqual(topics.map(({ id, path }) => [id, path]), [['t1', '/design'], ['t2', '/simulation'], ['t3', '/control']]);
  assert.equal(ordinals.length, topics.length);
  for (const topic of topics) {
    assert.equal(sum(topic.criteria.map(([, , weight]) => weight)), 100, topic.id);
    assert.equal(topic.steps.length, 3);
  }
});

test('Beijing draft schedule keeps the five stages and gives every problem a task in each', () => {
  assert.deepEqual(schedule.map(([stage]) => stage[0]), ['题面发布', '试赛与修订', '报名与线上赛', '盲测与复核', '决赛与公示']);
  for (const row of schedule) {
    assert.equal(row.length, 5);
    for (const [zh, en] of row) {
      assert.ok(zh.trim() && en.trim());
      assert.doesNotMatch(en, /\p{Script=Han}/u);
    }
  }
});

test('Problem 1 preliminary sub-items add up to the four dimensions of the joint draft', () => {
  const totals = new Map<string, number>();
  for (const [dimension, , , , value] of details) totals.set(dimension, (totals.get(dimension) ?? 0) + value);
  assert.deepEqual([...totals], [['结构合理性', 28], ['物理可行性', 30], ['参数与性价比', 27], ['原创与来源', 15]]);
  assert.deepEqual(topics[0].criteria.map(([, , weight]) => weight), [...totals.values()]);
});

test('Problem 2 worked example reproduces the draft scoring rule', () => {
  assert.deepEqual(weights.map(([, , weight]) => weight), [30, 40, 30]);
  const groupPoints = [6, 7, 8, 9];
  const rows = example.map(([, accuracy, speed, pass, generalization]) => ({
    accuracy: Number(accuracy), speed: Number(speed), pass: Number.parseFloat(pass) / 100, generalization: Number(generalization),
  }));
  for (const [i, row] of rows.entries()) assert.ok(Math.abs(row.pass * groupPoints[i] - row.generalization) < 1e-9);
  const generalization = sum(rows.map(row => row.generalization));
  const total = sum(rows.map(row => row.accuracy + row.speed)) / rows.length + generalization;
  assert.ok(Math.abs(generalization - 26.95) < 1e-9);
  assert.ok(Math.abs(total - 74.95) < 1e-9);
  // The draft accuracy factor Q = d / (1 + d), d = log10(limit / residual).
  const q = (ratio: number) => { const d = Math.log10(1 / ratio); return d / (1 + d); };
  assert.ok(Math.abs(30 * q(1e-2) - 20) < 1e-9 && Math.abs(30 * q(1e-3) - 22.5) < 1e-9);
  // The draft speed score w * sqrt(Tmin / T) at 2, 8 and 32 ms against a 2 ms best.
  assert.deepEqual([2, 8, 32].map(ms => 24 * Math.sqrt(2 / ms)), [24, 12, 6]);
});

test('Problem 3 proposed weights total 100 and the worked example matches them', () => {
  assert.equal(sum(points), 100);
  assert.equal(sum(tracking.map(([, , weight]) => weight)), points[1]);
  assert.deepEqual(topics[2].criteria.map(([, , weight]) => weight), [...points]);
  assert.equal(sample.length, points.length);
  assert.ok(Math.abs(sampleTotal - 68.2) < 1e-9);
  // Quality factor q(e) = 1 / (1 + (e / e_ref)^2): half marks at the reference error, 0.8 at half of it.
  const q = (ratio: number) => 1 / (1 + ratio ** 2);
  assert.deepEqual([q(1), q(0.5)], [0.5, 0.8]);
});

test('the call for entries stays a pre-announcement: site contact only, no host authority named', () => {
  const footer = readFileSync('app/components/SiteFooter.tsx', 'utf8');
  assert.ok(footer.includes('mailto:' + inquiry), 'inquiries use the address the site already publishes');
  const notice = readFileSync('app/beijing-challenge/notice/Notice.tsx', 'utf8');
  for (const mark of ['预通知', '以正式通知为准', '报名尚未开放']) assert.ok(notice.includes(mark), mark);
  // The host authority is named only once it has issued the official notice.
  assert.doesNotMatch(notice, /产业局|经济开发区|经开区/);
});

test('every template offered for download is a tracked public file and stays a draft', () => {
  assert.equal(folder, '/downloads/beijing-challenge/');
  assert.equal(new Set(templates.map(({ file }) => file)).size, templates.length);
  for (const { file, save } of templates) {
    assert.match(file, /^[a-z0-9-]+\.(docx|tex|yaml)$/);
    assert.equal(save.slice(save.lastIndexOf('.')), file.slice(file.lastIndexOf('.')), save);
    assert.ok(readFileSync('public' + folder + file).length > 500, file);
  }
  for (const problem of [-1, 0, 1, 2]) assert.ok(templates.some(item => item.problem === problem), 'templates for ' + problem);
  for (const { file } of templates.filter(item => item.format !== 'Word')) {
    const text = readFileSync('public' + folder + file, 'utf8');
    assert.match(text, /讨论稿/, file);
    // The host authority is named only once it has issued the official notice.
    assert.doesNotMatch(text, /产业局|经济开发区|经开区/, file);
  }
});

test('illustration data describe closed flux surfaces and two X-points', () => {
  assert.equal(main.xPoints.length, 2);
  assert.equal(main.xPoints[0][0], main.xPoints[1][0]);
  assert.ok(Math.abs(main.xPoints[0][1] + main.xPoints[1][1] - main.box[1]) < 0.11, 'X-points mirror about the midplane');
  for (const path of [main.boundary, ...main.surfaces]) assert.match(path, /^M[-\d. L]+Z$/);
  assert.ok(main.separatrix.length >= 2 && main.separatrix.every(path => path.startsWith('M')));
  assert.deepEqual(minis.map(({ id }) => id), ['G1', 'G2', 'G3', 'G4']);
  for (const { rings } of minis) for (const path of rings) assert.match(path, /^M[-\d. L]+Z$/);
});

test('Problem 1 opens with pictures of eight fusion concepts, each a tracked public file', () => {
  assert.equal(pictures, '/images/beijing-challenge/');
  assert.deepEqual(devices.map(({ slug }) => slug), ['spherical-torus', 'tokamak', 'stellarator', 'frc', 'mirror', 'dipole', 'z-pinch', 'laser']);
  // Extended WebP header: canvas width and height minus one, three bytes each.
  const size = (file: Buffer) => file.toString('latin1', 12, 16) === 'VP8X' ? [1 + file.readUIntLE(24, 3), 1 + file.readUIntLE(27, 3)] : null;
  for (const { slug, picture, thumb, width, height, name, tab, note, alt } of devices) {
    assert.match(picture, /^(devices\/)?[a-z0-9-]+\.webp$/, slug);
    assert.equal(thumb, 'devices/' + slug + '-thumb.webp');
    const file = readFileSync('public' + pictures + picture);
    assert.ok(file.length > 20000, picture);
    assert.deepEqual(size(file) ?? [width, height], [width, height], picture);
    assert.deepEqual(size(readFileSync('public' + pictures + thumb)), [176, 160], thumb);
    for (const [zh, en] of [name, tab, note, alt]) {
      assert.ok(zh.length > 0, slug);
      assert.match(en, /^[\x20-\x7e\u2019]+$/, slug + ': ' + en);
    }
    // Only the first picture shows a real machine; the drawn ones say that they are schematic.
    if (slug === 'spherical-torus') continue;
    assert.match(alt[0], /示意图/, slug);
    assert.match(alt[1], /^Schematic /, slug);
  }
});
