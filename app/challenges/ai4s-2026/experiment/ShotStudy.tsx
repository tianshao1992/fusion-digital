import { useMemo, useState } from 'react';
import Link from 'next/link';
import { prototypeReplay, replay } from '../competition';
import { currentTracking, makeTrace, type Snapshot } from '../data/traces';
import FluxContours from '../data/FluxContours';
import { ShotResource } from '../data/ShotResource';

const start = 300;
const end = 600;
const shot = 23959;

function Measurements({ data, en }: { data: Snapshot; en: boolean }) {
  const [selected, select] = useState(400);
  const { tracking, trace, frames } = useMemo(() => {
    const tracking = currentTracking(data.series, start, end);
    const errors = new Map(tracking.points);
    const elongation = new Map(data.series.kappa);
    const frames = data.frames.flatMap(frame => {
      const error = errors.get(frame.t);
      const kappa = elongation.get(frame.t);
      return frame.lines.some(Boolean) && error !== undefined && kappa !== undefined ? [{frame, error, kappa}] : [];
    });
    return { tracking, trace: makeTrace(data.series, ['ip','ref'], start, end), frames };
  }, [data]);

  if (!trace || !frames.length || tracking.mape === null) {
    return <p role="status">{en ? 'No coincident samples.' : '没有可对齐的样本。'}</p>;
  }
  const index = Math.max(0, frames.findIndex(({frame}) => frame.t === selected));
  const { frame, error, kappa } = frames[index];
  const x = (frame.t-start)/(end-start)*1000;
  return <figure className="shInstrumentPanel">
    <div className="shMeter"><span>MDSplus / #{data.shot}</span><b>{frame.t} ms</b></div>
    <div className="shPair">
      <div>
        <div className="shWaveLegend">{en ? 'Current · raw' : '电流 · 原值'}</div>
        <div className="shWave">
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label={en ? 'Measured plasma current and its reference, 300 to 600 milliseconds' : '300 至 600 毫秒的等离子体电流实测值与参考值'}>
            <path d="M0 25H1000M0 50H1000M0 75H1000M333 0V100M667 0V100" stroke="#c9f8dc40" vectorEffect="non-scaling-stroke"/>
            {trace.curves.map(({key,path})=><path key={key} d={path} stroke={key === 'ip' ? '#8aeace' : '#ffbb8d'} strokeDasharray={key === 'ip' ? undefined : '5 4'} strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none"/>)}
            <path d={'M'+x+' 0v100'} stroke="white" vectorEffect="non-scaling-stroke"/>
          </svg>
          <span>{trace.high.toFixed(0)}</span><span>{trace.low.toFixed(0)}</span>
        </div>
        <div className="shTimeAxis"><span>300</span><span>400</span><span>500</span><span>600 ms</span></div>
        <div className="shWaveLegend"><span>━ Iₚ {trace.curves[0].values.get(frame.t)?.toFixed(2)}</span><span>┄ {en ? 'Ref' : '参考'} {trace.curves[1].values.get(frame.t)?.toFixed(2)}</span></div>
      </div>
      <div className="shInset"><FluxContours frame={frame} shot={data.shot}/><span>EFIT · R–Z</span></div>
    </div>
    <label htmlFor="shSeek">{en ? 'Synchronous frames' : '同步关键帧'} <span>{index+1} / {frames.length}</span></label>
    <input id="shSeek" type="range" min="0" max={frames.length-1} value={index} aria-valuetext={frame.t+' ms'} onChange={event => select(frames[Number(event.target.value)].frame.t)}/>
    <dl aria-live="polite">
      <div><dt>{en ? 'Current error' : '瞬时电流误差'}</dt><dd>{error.toFixed(2)}%</dd></div>
      <div><dt>{en ? 'Elongation κ' : '拉长比 κ'}</dt><dd>{kappa.toFixed(3)}</dd></div>
      <div><dt>{en ? 'Window MAPE' : '全窗 MAPE'}</dt><dd>{tracking.mape.toFixed(2)}%</dd></div>
    </dl>
    <figcaption><span>N = {tracking.points.length} · 300–600 ms</span>
      <Link href={replay(data.shot,frame.t)}>{en ? 'Replay at ' : '回看 '}{frame.t} ms →</Link>
      <a href={prototypeReplay(data.shot, frame.t)}>{en ? '3D prototype' : '数字样机'} ↗</a>
    </figcaption>
  </figure>;
}

export default function ShotStudy({ en }: { en: boolean }) {
  return <section className="shInner shSplit shSection shScience">
    <div>
      <p className="shKicker">03.2　/　{en ? 'TRACKING ERROR' : '数学问题'}　·　#23959</p>
      <h2>{en ? 'How well did the current track?' : '电流跟得有多准？'}</h2>
      <p>{en ? 'Compare measured current Iₚ with the reference r at the same time. The mean absolute percentage error (MAPE) averages the magnitudes, so deviations in opposite directions cannot cancel.' : '把同一时刻的实测电流 Iₚ 和参考值 r 配对。先取每一刻相对偏差的绝对值，再对 N 个样本求平均，避免正负偏差抵消。'}</p>
      <div className="shEquation">
        <math display="block" aria-label={en ? 'Mean absolute percentage error of plasma current over nonzero reference samples.' : '电流平均绝对百分比误差等于各有效样本绝对相对误差的平均值乘以百分之百。'}>
          <mi>MAPE</mi><mo>=</mo>
          <mfrac><mrow><mn>100</mn><mo>%</mo></mrow><mi>N</mi></mfrac>
          <munderover><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mn>1</mn></mrow><mi>N</mi></munderover>
          <mrow><mo stretchy="true" form="prefix">|</mo><mfrac>
            <mrow><msub><mi>I</mi><mrow><mi>p</mi><mo>,</mo><mi>k</mi></mrow></msub><mo>−</mo><msub><mi>r</mi><mi>k</mi></msub></mrow>
            <msub><mi>r</mi><mi>k</mi></msub>
          </mfrac><mo stretchy="true" form="postfix">|</mo></mrow>
        </math>
      </div>
      <p>{en ? 'The full window uses every matched pair with nonzero reference. Currents are shown as recorded; channel units are unverified. This is a replay diagnostic, not a contest score.' : '全窗统计使用计划接管时段内所有参考值非零的同步电流样本。电流通道按原值展示，单位待核。这里的误差用于复盘，不计入比赛成绩。'}</p>
      <p>{en ? 'Move through coincident EFIT frames to compare the boundary and elongation κ. No interpolation across gaps.' : '拖动滑块，对照这一刻的电流和离线 EFIT 截面。只选有同步数据的关键帧，不对缺失区间插值。'}</p>
    </div>
    <div className="shShotStudy">
      <ShotResource shot={shot}>{data => <Measurements data={data} en={en}/>}</ShotResource>
    </div>
  </section>;
}
