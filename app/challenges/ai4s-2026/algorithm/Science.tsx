import { useState } from 'react';
import Link from 'next/link';
import FluxContours from '../data/FluxContours';
import { ShotResource } from '../data/ShotResource';
import { codeFile, prototypeReplay, replay } from '../competition';
import { limiter, xpt, strikes, xPoints } from './targets';

// Approximate structure traced against the metre axes of the official XPT illustration
// (centre panel). These are schematic coil envelopes, not the newer EFIT v2 wall or CAD.
const schematic = 'https://sais-competition-pro-public.oss-cn-wulanchabu.aliyuncs.com/2026/06/02/d11fca55a4984458afc10d230bd37bc8/赛题封面_02(1).png';
const coils = [
  [.16, 0, .08, 3.10], [.23, 1.38, .15, .37], [.54, 1.80, .18, .13],
  [1.04, 1.80, .18, .13], [1.68, 1.38, .13, .19], [2.11, .44, .17, .22],
  [.98, .97, .025, .055], [1.01, .92, .025, .055], [1.04, .87, .025, .055],
  [1.07, .82, .025, .055], [1.10, .90, .065, .065],
];
const wall = [[.27,0],[.27,1.075],[.36,1.175],[.40,1.63],[1.1,1.63],[1.351,1.1],[1.351,0]];
function Machine() {
  return <g>
    {[-1,1].map(sign => <g key={sign} transform={'scale(1 '+sign+')'}>
      {coils.map(([r,z,w,h],i) => !z && sign < 0 ? null : <rect key={i}
        x={scale*(r-w/2)} y={-scale*(z+h/2)} width={scale*w} height={scale*h}
        rx=".95" stroke="#7fc7db" strokeWidth=".7" fill="url(#shWindings)" />)}
      <path d={'M'+wall.map(([r,z])=>scale*r+' '+(-scale*z)).join(' ')}
        fill="none" stroke="#acc3be" strokeWidth="1.7" strokeLinejoin="round" />
    </g>)}
  </g>;
}
const scale = 62;
const examples = [[23959,400],[23979,555]] as const;

function Examples({en}:{en:boolean}) {
  return <>
    <div className="shExamples">
      {examples.map(([shot,ms]) => <div key={shot}>
        <ShotResource shot={shot}>{data => {
          const frame = data.frames.find(f => f.t === ms);
          return frame?.lines.some(Boolean) ? <FluxContours frame={frame} shot={shot} detailed />
            : <span>{en ? 'No EFIT frame' : '该时刻无重建帧'}</span>;
        }}</ShotResource>
        <Link href={replay(shot,ms)}>#{shot} · {ms} ms →</Link>
        <Link className="shOpenTwin" href={prototypeReplay(shot,ms)}>
          {en ? 'View in prototype' : '数字样机查看'} ↗
        </Link>
      </div>)}
    </div>
    <figcaption>{en ? 'Offline EFIT · EXL-50U v2 limiter. Examples from the machine, not simulations of F-1 or F-2.' : '实机放电的离线 EFIT 重建，白线为样机 v2 限制器参考轮廓。这两炮不对应 F-1、F-2 的仿真结果。'}</figcaption>
  </>;
}

// The two plots have identical metre scales. Draw only exported samples;
// in particular do not invent separatrix legs between the X and strike points.
export function ReferenceShapes({ en }: { en: boolean }) {
  const [actual, setActual] = useState(false);
  const x = (r: number) => scale * r;
  const y = (z: number) => 149 - scale * z;
  return <figure className="shStudy shReference">
    <div className="shMeter"><span>EXL-50U / R–Z</span><div className="shMode">
      <button aria-pressed={!actual} onClick={() => setActual(false)}>{en ? 'Targets' : '赛题目标'}</button>
      <button aria-pressed={actual} onClick={() => setActual(true)}>{en ? 'EFIT shots' : '实测 EFIT'}</button>
    </div></div>
    {actual ? <Examples en={en}/> : <>
    <svg viewBox="0 0 424 298" role="img" aria-label={en ? 'Limiter and XPT target boundaries at equal scale, with four X-points and eight strike points.' : '同一比例的限制器与 XPT 目标边界，标出四个 X 点和八个打击点。'}>
      <defs>
        <pattern id="shWindings" width="3" height="3" patternUnits="userSpaceOnUse">
          <rect width="3" height="3" fill="#265165"/><path stroke="#74cde7" strokeWidth=".65" d="M0 0H3"/>
        </pattern>
        <linearGradient id="shRim" x2="0%" y2="100%">
          <stop stopColor="#ffc49f" stopOpacity=".06"/><stop offset=".48" stopColor="#fbac79" stopOpacity=".35"/><stop offset="1" stopColor="#ffc49f" stopOpacity=".06"/>
        </linearGradient>
      </defs>
      {[limiter, xpt].map((points, i) => <g key={i} transform={'translate('+(34+198*i)+' 0)'} fontSize="11" fontFamily="monospace" fill="#b6d3c7">
        <text x="69" y="14" textAnchor="middle" fontSize="13" fill="white">{i ? 'F-2  /  XPT' : (en ? 'F-1  /  Limiter' : 'F-1  /  限制器')}</text>
        {[1.5,1,.5,0,-.5,-1,-1.5].map(z => <g key={z}>
          <path d={'M0 '+y(z)+'h141'} opacity={z ? .15 : .5} stroke="currentColor" strokeDasharray={z ? undefined : '4 3'}/>
          {!i && <text x="-9" y={y(z)+4} textAnchor="end">{z}</text>}
        </g>)}
        {[0,.5,1,1.5,2].map(r => <g key={r}>
          <path d={'M'+x(r)+' 28v242'} opacity=".18" stroke="currentColor"/>
          <text x={x(r)} y="286" textAnchor="middle">{r}</text>
        </g>)}
        <g transform="translate(0 149)"><Machine/></g>
        <polygon points={points.map(([r,z])=>x(r)+','+y(z)).join(' ')} stroke="#ffb78b" strokeWidth="2" fill="url(#shRim)" />
        {points.map(([r,z],j)=><circle key={j} cx={x(r)} cy={y(z)} r="1.6" fill="#ffdda8"/>)}
        {i === 1 && <>
          {xPoints.map(([r,z],j) => <path key={j} transform={'translate('+x(r)+' '+y(z)+')'} d="M-4-4L4 4M-4 4L4-4" stroke="#78f4cb" strokeWidth="2.3"/>)}
          {strikes.map(([r,z],j) => <circle key={j} cx={x(r)} cy={y(z)} r="3" fill="#fdfbf2"/>)}
        </>}
      </g>)}
      <g fill="#bad3c9" fontFamily="monospace" fontSize="11"><text x="5" y="22">Z/m</text><text x="380" y="286">R/m</text></g>
    </svg>
    <figcaption><span>━ LCFS</span><span>× 4 {en ? 'X-points' : '个 X 点'}</span><span>● 8 {en ? 'strike points' : '个打击点'}</span></figcaption>
    <p className="shMachineNote">{en ? 'Grey: limiter · Blue: coils. Structure traced from the official illustration. The training points retain their published coordinates and may not sit on the schematic wall.' : '灰线为限制器，蓝色为线圈。装置按官网示意图描绘，打击点保留训练文件坐标，与示意壁面不完全重合。'}</p>
    <div className="shPlotSources">{en ? 'Target files' : '目标文件'}：
      <a href={codeFile('xpt-semifinal','configs/f1_reference_targets.json')} target="_blank" rel="noreferrer">F-1 ↗</a>
      <a href={codeFile('xpt-semifinal','configs/xpt_reference_targets.json')} target="_blank" rel="noreferrer">F-2 ↗</a>
      <a href={schematic} target="_blank" rel="noreferrer">{en ? 'Original figure' : '官网原图'} ↗</a>
    </div>
    </>}
  </figure>;
}

export function FluxStudy({ en }: { en: boolean }) {
  return <section className="shInner shSplit shSection shScience">
    <div>
      <p className="shKicker">02.3　/　{en ? 'MAGNETIC TOPOLOGY' : '磁拓扑'}</p>
      <h2>{en ? 'From a flux grid to an X-point' : '从磁通网格识别 X 点'}</h2>
      <p>{en ? 'In an R–Z cross-section a magnetic surface appears as a contour of poloidal flux ψ. Normalize by the axis and boundary values. The axis is then at 0 and the last closed flux surface at 1.' : '在 R–Z 截面上，同一磁面上的极向磁通 ψ 相等。用磁轴和最外闭合磁面的磁通归一化，磁轴对应 0，边界对应 1。这样就能在不同放电时刻用同一把尺子读图。'}</p>
      <div className="shEquation">
        <math display="block" aria-label={en ? 'Normalized poloidal flux' : '归一化极向磁通'}>
          <msub><mi>ψ</mi><mi>N</mi></msub><mo>=</mo>
          <mfrac>
            <mrow><mi>ψ</mi><mo>−</mo><msub><mi>ψ</mi><mi>axis</mi></msub></mrow>
            <mrow><msub><mi>ψ</mi><mi>LCFS</mi></msub><mo>−</mo><msub><mi>ψ</mi><mi>axis</mi></msub></mrow>
          </mfrac>
        </math>
      </div>
      <p>{en ? 'An X-point is a saddle, not the magnetic axis. Locally the flux increases along one direction and decreases along another. Check its flux against the edge before identifying it as part of the separatrix.' : '极向磁场为零的点不一定是 X 点。磁轴附近的磁面逐层闭合，而 X 点是鞍点：磁通沿一个方向增大，沿另一个方向减小。还要比较它与边界的磁通，才能判断它是否落在分离面上。'}</p>
      <details className="shSaddle">
        <summary>{en ? 'Numerical example · the saddle test' : '计算示例 · 怎么在网格上找鞍点？'}</summary>
        <p>{en ? 'Fit a local quadratic to a neighbourhood of flux samples. Solve for a stationary point in that patch, then check the determinant of the Hessian H. A negative determinant means the two principal curvatures have opposite signs.' : '一种做法是用相邻网格点的磁通拟合局部二次曲面，在拟合区域内求梯度为零的点。再计算二阶偏导组成的 Hessian 矩阵 H。行列式为负，说明两个主方向的曲率异号。'}</p>
        <math display="block" aria-label={en ? 'Zero gradient and negative Hessian determinant' : '梯度为零，Hessian 行列式小于零'}>
          <mo>∇</mo><mi>ψ</mi><mo>=</mo><mn>0</mn><mo>,</mo>
          <mi>det</mi><mo>(</mo><msub><mi>H</mi><mi>ψ</mi></msub><mo>)</mo><mo>&lt;</mo><mn>0</mn>
        </math>
        <p>{en ? 'Near degeneracy or under noise, repeat the fit at other scales. This is an illustrative test, not the official simulator implementation.' : '当行列式接近零或噪声较大时，要改变拟合窗口复核。这里解释判据，不代表官方仿真器的内部算法。'}</p>
        <a href="https://www.sciencedirect.com/science/article/pii/S0010465518301413" target="_blank" rel="noreferrer">{en ? 'Reference · X-point search' : '参考文献 · X 点搜索'} ↗</a>
      </details>
    </div>
    <aside className="shFluxNote">
      <h3>{en ? 'What changes in XPT?' : 'XPT 要多控什么？'}</h3>
      <div className="shEquation">
        <math display="block" aria-label={en ? 'Minimise the flux mismatch at a target point' : '目标点的磁通与边界磁通之差应接近零'}>
          <msub><mi>δψ</mi><mi>j</mi></msub><mo>=</mo><mi>ψ</mi><mo>(</mo>
          <msubsup><mi>R</mi><mi>j</mi><mo>∗</mo></msubsup><mo>,</mo>
          <msubsup><mi>Z</mi><mi>j</mi><mo>∗</mo></msubsup><mo>)</mo>
          <mo>−</mo><msub><mi>ψ</mi><mi>LCFS</mi></msub>
        </math>
      </div>
      <p>{en ? 'In the isoflux example, sample ψ at eight fixed boundary targets and four target X-points. Aim for small residuals δψ and a weak poloidal field at each target X-point. Those eight boundary samples are not strike points.' : '复赛代码给出一种等磁通方法：在 8 个固定边界点和 4 个目标 X 点处插值，尽量减小磁通残差 δψ；在目标 X 点处还要求极向场接近零。这里的 8 个边界采样点与打击点不同。'}</p>
      <dl className="shSignals">
        <div><dt>32 × 2</dt><dd>{en ? 'Clockwise (R, Z) boundary samples describe shape, but not the open branches outside it.' : '顺时针排列的 32 对边界坐标描述形状，不能单独确定边界外的开放磁面。'}</dd></div>
        <div><dt>4 × X</dt><dd>{en ? 'Track the position and flux of the upper and lower primary and secondary saddles.' : '上下各有主、次两个 X 点。复赛需要同时跟踪它们的位置与磁通。'}</dd></div>
        <div><dt>8 × SP</dt><dd>{en ? 'Open branches intersect the targets at eight strike points. Their positions describe the exhaust geometry, not a measured heat flux.' : '开放磁面分支与靶板相交，形成 8 个目标打击点。它们给出排热位置，热流大小还需独立诊断。'}</dd></div>
      </dl>
      <a className="shExternal" target="_blank" rel="noreferrer" href={codeFile('xpt-semifinal','docs/XPT_CONTROL.md')}>{en ? 'XPT control · isoflux features' : '复赛仓库 · 等磁通与 X 点控制'} ↗</a>
    </aside>
  </section>;
}

// Unit step after a zero prehistory, 1 ms per tick. The semifinal branch limits
// phase (not voltage). Hold delay and calibration fixed to isolate that effect.
const phaseStep = 7.2 * Math.PI / 180;

export function SupplyStudy({ en }: { en: boolean }) {
  const [tau, setTau] = useState(3);
  const [delay, setDelay] = useState(3);
  const response = (t: number) => 1 - Math.exp(-t / tau);
  const curve = Array.from({length: 161}, (_, i) =>
    (40 + i * 2) + ',' + (166 - 140 * response(i / 10))).join(' ');
  const limited = (k: number) => Math.sin(Math.min(Math.PI / 2, phaseStep * Math.max(k - delay + 1, 0)));
  const trace = Array.from({length: 17}, (_, k) => {
    const x = 40 + 20 * k;
    const y = 166 - 140 * limited(k);
    return k === 0 ? 'M40 166' : 'H' + x + 'V' + y;
  }).join('');
  return <figure className="shStudy shSupply">
    <div className="shMeter"><span>{en ? 'CS / PF supply' : 'CS / PF 电源响应'}</span><span>{en ? 'Unit step' : '单位阶跃'}</span></div>
    <svg viewBox="0 0 395 206" role="img" aria-label={en ? 'Unit step: delayed phase-limited response and a first-order comparison' : '单位阶跃：带延迟和相位限速的响应，与一阶响应对比'}>
      <g fontFamily="monospace" fontSize="12" fill="#bdd4c9">
        {[0,.5,1].map(v => <g key={v} transform={'translate(40 '+(166 - 140*v)+')'}>
          <text x="-10" y="4" textAnchor="end">{v}</text>
          <path d="M0 0H320" stroke="#46605a"/>
        </g>)}
        {[0,4,8,12,16].map(t => <g key={t} transform={'translate('+(40+t*20)+' 166)'}>
          <text y="20" textAnchor="middle">{t}</text><path d="M0 0V-150" stroke="#46605a"/>
        </g>)}
        <text x="374" y="186">ms</text>
      </g>
      <path d="M40 166V26H360" stroke="#ffb78b" strokeWidth="2" strokeDasharray="5 4" fill="none"/>
      <polyline points={curve} stroke="#b4c7ff" strokeWidth="2" fill="none" strokeDasharray="2 3"/>
      <path d={trace} stroke="#80ebcc" strokeWidth="2.6" fill="none" />
      <circle cx="60" cy={166-140*response(1)} r="4.5" fill="#fff" />
    </svg>
    <div className="shMeter"><span>{en ? '– – Command' : '– – 指令'}</span><span>{en ? '━ Phase limit' : '━ 相位限速'}</span><span className="shLagKey">{en ? '··· First order' : '··· 一阶对照'}</span></div>
    <label htmlFor="shDelay">{en ? 'Fixed delay' : '固定传输延迟'} d <b>{delay} ms</b></label>
    <input type="range" min="2" max="5" id="shDelay" value={delay} onChange={e=>setDelay(e.currentTarget.valueAsNumber)} />
    <div className="shMeter"><span>{en ? 'Phase-limited output' : '相位限速输出'}</span><output htmlFor="shDelay">5 ms · {(100*limited(5)).toFixed(1)}%</output></div>
    <label htmlFor="shTau">{en ? 'Time constant' : '时间常数'} τ <b>{tau} ms</b></label>
    <input type="range" min="1" max="8" id="shTau" value={tau} onChange={e=>setTau(e.currentTarget.valueAsNumber)} />
    <div className="shMeter"><span>τ dv/dt + v = u</span><output htmlFor="shTau">1 ms · {(100*response(1)).toFixed(1)}%</output></div>
    <figcaption>{en ? 'Normalised voltage. Green: a step from an existing zero command with fixed delay and no calibration error. Dotted: first-order lag for comparison only. Neither trace is a measured discharge.' : '纵轴为电压与满幅电压之比。绿线按复赛相位限速计算，假设此前指令为零、延迟固定、无标定偏差。点线仅作一阶惯性对照，白点为 1 ms 响应。两条曲线均非实测。'}</figcaption>
  </figure>;
}
