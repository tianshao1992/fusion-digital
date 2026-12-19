'use client';

import { useEffect, useMemo, useState, type PointerEvent } from 'react';
import { useEnglish } from '../Shared';
import { onTarget, prototypeReplay, replay, shotTeam, stable, taskCount, tasks, teams, total } from '../competition';
import { atTime, makeTrace, replayWindowMs, type Signal, type Snapshot } from './traces';
import FluxContours from './FluxContours';
import { ShotResource } from './ShotResource';
import './replay.css';

const plots: { zh: string; en: string; keys: Signal[] }[] = [
  { zh: '等离子体电流', en: 'Plasma current', keys: ['ip', 'ref'] },
  { zh: '外边界', en: 'Outer radius', keys: ['rmax'] },
  { zh: '内边界', en: 'Inner radius', keys: ['rmin'] },
  { zh: '垂直位置', en: 'Vertical position', keys: ['zp'] },
  { zh: '拉长比', en: 'Elongation', keys: ['kappa'] },
];
const names = { ip: 'Ip', ref: 'Ip ref', rmax: 'Rmax', rmin: 'Rmin', zp: 'Zp', kappa: 'κ · EFIT' };
const wholeTicks = [replayWindowMs[0], 200, 400, 600, 800, replayWindowMs[1]];
const controlTicks = [300, 400, 500, 600];

function Results() {
  const en = useEnglish();
  const xpt = tasks[1];
  const outcomes = [
    [en ? 'Stable control' : '稳定控制', stable, total],
    [en ? 'Target achieved' : '达到目标位形', onTarget, total],
    [en ? 'XPT formed' : '形成 XPT', xpt.target, taskCount(xpt)],
  ] as const;
  const labels = en ? ['On target', 'Stable without XPT', 'Unstable current', 'Disruption'] : ['达到目标', '电流稳定，未形成 XPT', '电流不稳', '破裂'];
  return <section className="shResults shSection">
    <p className="shKicker">2026.12.12　/　EXL-50U</p>
    <h2>{en ? 'All 23 shots' : '23 炮实验结果'}</h2>
    <dl>{outcomes.map(([name, count, n]) => <div key={name}>
      <dt>{name}</dt><dd>{(count / n * 100).toFixed(1)}% <small>{count} / {n}</small></dd>
    </div>)}</dl>
    <div className="shOutcomeTable">
      {tasks.map(task => <div key={task.zh}>
        <h3>{en ? task.en : task.zh} <small>{taskCount(task)} {en ? 'shots' : '炮'}</small></h3>
        <div className="shSegments">{[task.target, task.currentOnly, task.unstable, task.disruption].map((count, i) =>
          count ? <span key={i} data-kind={i} style={{flex: count}} title={labels[i]} aria-label={labels[i] + ' ' + count}>{count}</span> : null)}</div>
      </div>)}
      <ul>{labels.map((label, i) => <li key={label}><i data-kind={i} />{label}</li>)}</ul>
    </div>
    <p>{en ? 'Experiment log totals across all teams. Two XPT attempts had stable current without the target shape. These figures are not inferred from EFIT coverage.' : '数据来自实验团队汇总。18 炮稳定控制中，2 炮电流稳定但未形成目标 XPT 位形。统计覆盖全部队伍，不依据 EFIT 缺帧判定单炮结果。'}</p>
  </section>;
}

function ShotViewer({ data, initialTime }: { data: Snapshot; initialTime?: number }) {
  const en = useEnglish();
  const [time, setTime] = useState(() => initialTime ?? (atTime(data, 400)?.lines.some(Boolean) ? 400 : 300));
  const [zoom, setZoom] = useState(false);
  const [playFrom, setPlayFrom] = useState<number | null>(null);
  const playing = playFrom !== null;
  const [speed, setSpeed] = useState(.1);
  const ticks = zoom ? controlTicks : wholeTicks;
  const start = ticks[0];
  const end = ticks[ticks.length - 1];
  useEffect(() => {
    if (playing) return;
    const timer = setTimeout(() => {
      window.history.replaceState(window.history.state, '', replay(data.shot, time));
    }, 180);
    return () => clearTimeout(timer);
  }, [data.shot, playing, time]);
  const traces = useMemo(() => plots.map(({keys}) => makeTrace(data.series, keys, start, end)), [data, start, end]);
  const frame = atTime(data, time);
  const visibleFrame = frame?.lines.some(Boolean) ? frame : undefined;
  const prev = data.frames.findLast(f => f.t < time && f.t >= start);
  const next = data.frames.find(f => f.t > time && f.t <= end);
  const x = (ms: number) => (ms - start) / (end - start) * 100;
  const grid = 'M0 50H1000 ' + ticks.slice(1, -1).map(t => `M${x(t) * 10} 0V100`).join(' ');
  const first = data.frames[0].t;
  const last = data.frames[data.frames.length - 1].t;

  useEffect(() => {
    if (playFrom === null) return;
    const offset = playFrom;
    // Follow elapsed wall time rather than advancing one source sample per screen refresh.
    let handle: number;
    let epoch: number | undefined;
    const tick = (now: number) => {
      epoch ??= now;
      const t = Math.min(end, Math.round(offset + (now - epoch) * speed));
      setTime(t);
      if (t === end) setPlayFrom(null);
      else handle = requestAnimationFrame(tick);
    };
    handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
  }, [playFrom, end, speed]);

  function seek(ms: number) {
    setPlayFrom(null);
    setTime(ms);
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    seek(Math.round(start + ratio * (end - start)));
  }

  const reason = time < first || time > last
    ? (en ? 'Outside the EFIT record' : '超出 EFIT 记录范围')
    : frame ? (en ? 'Frame excluded by plot checks' : '此帧未通过绘图筛查')
      : (en ? 'Missing EFIT sample' : '此时刻无 EFIT 重建');
  return <>
    <div className="shTransport">
      <button className="shPlay" aria-pressed={playing} onClick={() => setPlayFrom(playing ? null : time >= end ? start : time)}>
        {playing ? (en ? 'Ⅱ Pause' : 'Ⅱ 暂停') : (en ? '▶ Play' : '▶ 播放')}
      </button>
      <button aria-label={en ? 'Previous EFIT frame' : '上一帧'} disabled={!prev} onClick={() => prev && seek(prev.t)}>‹</button>
      <output>{time} ms</output>
      <button aria-label={en ? 'Next EFIT frame' : '下一帧'} disabled={!next} onClick={() => next && seek(next.t)}>›</button>
      <input aria-label={en ? 'Time (ms)' : '时间（毫秒）'} type="range" min={start} max={end} value={time} onChange={e => seek(+e.target.value)}/>
      <select aria-label={en ? 'Playback speed' : '播放速度'} value={speed}
        onChange={e => { if (playing) setPlayFrom(time); setSpeed(+e.target.value); }}>
        {[.025, .05, .1, .25, .5, 1].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
      </select>
      <button className="shZoom" aria-pressed={zoom} onClick={() => { seek(!zoom && (time < 300 || time > 600) ? 300 : time); setZoom(!zoom); }}>
        {zoom ? (en ? 'Full shot' : '全时段') : '300–600 ms'}
      </button>
      {visibleFrame
        ? <a className="shToPrototype" href={prototypeReplay(data.shot, visibleFrame.t)}>
            {en ? 'Open in prototype' : '在数字样机中查看'} <span>{visibleFrame.t} ms</span>
          </a>
        : <button type="button" className="shToPrototype" onClick={() => seek(300)}>
            {en ? '3D: jump to' : '样机：回到有效帧'} <span>300 ms</span>
          </button>}
    </div>

    <div className="shPlots" data-shot={data.shot}>
      <div className="shWaves">
        <div className="shPlotTitle"><h2>{en ? 'Control traces' : '控制时序'}</h2>
          <small>{en ? 'Shaded: planned AI window' : '阴影：计划接管区间'}</small>
        </div>
        {traces.map((trace, i) => <div key={i} className="shTrace">
          <div className="shLegend">
            <span>{en ? plots[i].en : plots[i].zh}</span>
            {trace?.curves.map(({key, values}) =>
              <b key={key} className={'shSig-' + key}>{names[key]} <strong>{values.get(time)?.toFixed(key === 'ip' || key === 'ref' ? 1 : key === 'zp' ? 4 : 3) ?? '—'}</strong></b>)}
          </div>
          <div className="shCanvas" onPointerDown={e => {e.currentTarget.setPointerCapture(e.pointerId); point(e);}}
            onPointerMove={e => {if(e.currentTarget.hasPointerCapture(e.pointerId)) point(e);}}>
            {trace && <>
              <span>{Number(trace.high.toPrecision(3))}</span>
              <span>{Number(trace.low.toPrecision(3))}</span>
              <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden>
                <rect x={x(300)*10} width={(x(600)-x(300))*10} height="100" fill="var(--color-info-soft)" opacity=".68"/>
                <path d={grid} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
                {trace.curves.map(({key, path}) =>
                  <path key={key} className={'shSig-' + key} d={path} stroke="currentColor" strokeWidth="1.75" strokeDasharray={key === 'ref' ? '6 4' : undefined} fill="none" vectorEffect="non-scaling-stroke" />)}
              </svg>
              <i className="shCursor" style={{left: x(time)+'%'}}/>
              {trace.curves.map(({key, values}) => {
                const value = values.get(time);
                return value === undefined ? null : <i key={key} className={'shPoint shSig-' + key} style={{left:x(time)+'%',top:trace.y(value)+'%'}} />;
              })}
            </>}
          </div>
        </div>)}
        <div className="shAxis">{ticks.map(t =>
          <span key={t} style={{left:x(t)+'%'}}>{(t / 1000).toFixed(2)}{t === end && ' s'}</span>)}</div>
      </div>

      <figure className="shShape">
        <div className="shPlotTitle"><h2>{en ? 'EFIT evolution' : '位形演化'}</h2><b>{visibleFrame ? visibleFrame.t + ' ms' : '—'}</b></div>
        <div className="shMap">
          {visibleFrame ? <FluxContours shot={data.shot} frame={visibleFrame} detailed/> : <p role="status">{reason}</p>}
        </div>
        <figcaption><span>{en ? 'Limiter reference' : '限制器参考轮廓'}</span><b>ψₙ = 1</b>
          <span>EFIT　{first}–{last} ms</span></figcaption>
      </figure>
    </div>

    <div className="shSource">
      <b>EXL-50U　/　MDSplus</b>
      <p>{en ? 'Controller channels are shown as recorded, with the reference current dashed. κ and flux contours come from offline EFIT. The nearest sampled frame within a continuous interval is timestamped. No gaps are interpolated. The cross-section uses the EXL-50U v2 grid and limiter as a reference, not a per-shot wall measurement.' : '控制通道按原值显示，单位待核。虚线为参考电流。κ 与磁通等值线来自离线 EFIT，位形取连续时段内最近的关键帧，标注实际帧时刻，缺帧不插值。截面沿用 EXL-50U 样机 EFIT v2 的网格与限制器参考轮廓，不代表逐炮实测壁面。'}</p>
    </div>
  </>;
}

export default function Replay({initialShot, initialTime}: {initialShot: number; initialTime?: number}) {
  const en = useEnglish();
  const [shot, setShot] = useState(initialShot);
  const team = shotTeam(shot)!;
  function choose(n: number) {
    setShot(n);
    window.history.replaceState(window.history.state, '', replay(n));
  }
  return <div className="shInner shData">
    <header>
      <div><p className="shKicker">04　/　EXL-50U　·　2026.12.12</p>
        <h1>{en ? 'Shot replay' : '实机回放'} <em>#{shot}</em></h1></div>
      <label>{en ? 'Team' : '参赛队伍'}
        <select value={team.shots[0]} onChange={e => choose(+e.target.value)}>
          {teams.map(t => <option key={t.zh} value={t.shots[0]}>{en ? t.en : t.zh}</option>)}
        </select>
      </label>
      <label>{en ? 'Shot' : '实验炮号'}
        <select value={shot} onChange={e => choose(+e.target.value)}>
          {team.shots.map(n => <option key={n} value={n}>#{n}</option>)}
        </select>
      </label>
    </header>
    <ShotResource key={shot} shot={shot}>{data => <ShotViewer data={data} initialTime={shot === initialShot ? initialTime : undefined}/>}</ShotResource>
    <Results/>
  </div>;
}
