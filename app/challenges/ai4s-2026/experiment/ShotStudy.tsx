import { useMemo, useState } from 'react';
import Link from 'next/link';
import { prototypeReplay, replay } from '../competition';
import { makeTrace, type Snapshot } from '../data/traces';
import FluxContours from '../data/FluxContours';
import { ShotResource } from '../data/ShotResource';

const start = 300;
const end = 600;
const shot = 23959;

function Measurements({ data, en }: { data: Snapshot; en: boolean }) {
  const [selected, select] = useState(400);
  const { trace, frames } = useMemo(() => {
    const trace = makeTrace(data.series, ['ip','ref'], start, end);
    const frames = data.frames.filter(frame =>
      frame.lines.some(Boolean) && trace?.curves.every(curve => curve.values.has(frame.t)));
    return { trace, frames };
  }, [data]);

  if (!trace || !frames.length) {
    return <p role="status">{en ? 'No coincident samples.' : '没有可对齐的样本。'}</p>;
  }
  const index = Math.max(0, frames.findIndex(frame => frame.t === selected));
  const frame = frames[index];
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
    <input id="shSeek" type="range" min="0" max={frames.length-1} value={index} aria-valuetext={frame.t+' ms'} onChange={event => select(frames[Number(event.target.value)].t)}/>
    <figcaption><span>{en ? 'Offline EFIT' : '离线 EFIT'} · 300–600 ms</span>
      <Link href={replay(data.shot,frame.t)}>{en ? 'Replay at ' : '回看 '}{frame.t} ms →</Link>
      <a href={prototypeReplay(data.shot, frame.t)}>{en ? '3D prototype' : '数字样机'} ↗</a>
    </figcaption>
  </figure>;
}

export default function ShotStudy({ en }: { en: boolean }) {
  return <section className="shInner shSection shScience" id="reconstruction">
    <p className="shKicker">03.4　/　{en ? 'EQUILIBRIUM RECONSTRUCTION' : '磁平衡反演'}</p>
    <h2>{en ? 'From magnetic signals to a plasma boundary' : '如何从磁信号还原等离子体边界？'}</h2>
    <div className="shSplit shReconstruction">
      <div>
        <h3>{en ? 'EFIT · Reconstructing the equilibrium' : 'EFIT · 从测量反推磁面'}</h3>
        <p>{en ? 'Magnetic probes and flux loops sample the field and flux outside the plasma. EFIT accounts for coil currents and fits a plasma current profile. Under axisymmetry it solves the Grad–Shafranov equation for poloidal flux ψ:' : '磁探针和磁通环测到的是等离子体外部的磁场和磁通。EFIT 计入线圈电流的贡献，拟合等离子体电流分布，在轴对称近似下解 Grad–Shafranov 方程，得到极向磁通 ψ：'}</p>
        <div className="shEquation">
          <math display="block" aria-label={en ? 'Grad–Shafranov equation relating flux to toroidal current density' : '磁通与环向电流密度的关系'}>
            <msup><mi>Δ</mi><mo>∗</mo></msup><mi>ψ</mi><mo>=</mo><mo>−</mo>
            <msub><mi>μ</mi><mn>0</mn></msub><mi>R</mi><msub><mi>J</mi><mi>φ</mi></msub>
          </math>
        </div>
        <p>{en ? 'The current density Jφ determines the flux, but its profile also depends on the flux surfaces. EFIT iterates between the two, comparing predicted signals to measurements. The outermost closed surface defines the plasma boundary.' : '环向电流密度 Jφ 决定磁通分布，电流剖面又依赖磁面。EFIT 交替更新两者，用回算的诊断信号对照实测值。最外层闭合磁面就是等离子体边界。'}</p>
        <h3>{en ? 'PT-EFIT · Updating during a pulse' : 'PT-EFIT · 放电中逐帧更新'}</h3>
        <p>{en ? 'The EXL-50U team implemented the numerical solver in PyTorch and optimized it with TensorRT. When flux evolves slowly, each new slice takes one Picard step from the previous solution. Precomputed matrices and a GPU execution graph cut repeated work. Rapid transitions need separate checks.' : '玄龙-50U 团队用 PyTorch 表达数值求解过程，再用 TensorRT 优化执行。磁通缓慢变化时，沿用上一帧的解，每帧做一次 Picard 迭代。固定矩阵提前计算，求解在 GPU 上完成。位形快速转换时要单独核验这项近似。'}</p>
        <div className="shMethodRefs"><a href="https://arxiv.org/abs/2601.12378" target="_blank" rel="noreferrer">{en ? 'EXL-50U team · PTEFIT preprint' : '玄龙-50U 团队 · PTEFIT 预印本'}</a></div>
      </div>
      <div className="shShotStudy">
        <ShotResource shot={shot}>{data => <Measurements data={data} en={en}/>}</ShotResource>
        <small>{en ? 'Drag to inspect synchronized frames. The contours are offline EFIT, not recorded PT-EFIT output. Current values retain their source scale; units are unverified.' : '拖动查看同步帧。截面来自离线 EFIT，并非本炮在线 PT-EFIT 输出。电流按原值显示，单位待核。'}</small>
      </div>
    </div>
    <h3 className="shChecksTitle">{en ? 'How to validate reconstruction for feedback' : '反演结果接入控制前，怎样验证？'}</h3>
    <dl className="shChecks">
      <div><dt>{en ? 'Accuracy' : '准确性'}</dt>
        <dd>{en ? 'Calibrate channel gains and offsets, then align timestamps. Check predicted probe signals and compare the boundary and X-points against offline EFIT on held-out shots. Agreement is a cross-check, not absolute truth.' : '标定探针增益和零偏，统一采样时刻。逐通道检查回算残差，再用留出的放电对照离线 EFIT 的边界和 X 点。两种重建一致，不等于独立测量。'}</dd></div>
      <div><dt>{en ? 'Reliability' : '可靠性'}</dt>
        <dd>{en ? 'Replay missing signals, drifting sensors and rapid changes. Flag stale frames, inconsistent inputs and lost boundaries. Test that the PCS rejects invalid updates and follows its approved fallback.' : '回放缺测、漂移和快速变化的片段。检查时间戳过期、通道不一致或边界丢失时能否标记无效帧，验证 PCS 会拒收异常更新并按既定预案回退。'}</dd></div>
      <div><dt>{en ? 'Real-time behavior' : '实时性'}</dt>
        <dd>{en ? 'Timestamp acquisition, filtering, both transfers, inference and PCS receipt on one clock. Test worst-case delay and jitter under load. Check the power supply response separately.' : '用同一时钟标记采集、滤波、通信往返、反演、策略计算和 PCS 接收。满载复查最慢一帧与周期抖动，另测电源响应。平均推理耗时不能代表闭环时延。'}</dd></div>
    </dl>
  </section>;
}
