import { useState } from 'react';
import Link from 'next/link';
import FluxContours from '../data/FluxContours';
import { ShotResource } from '../data/ShotResource';
import { codeFile, replay, sources } from '../competition';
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
      <p className="shKicker">02.2　/　{en ? 'MAGNETIC TOPOLOGY' : '科学计算'}</p>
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
        <math display="block" aria-label={en ? 'An ideal secondary X-point has boundary flux' : '理想次级 X 点的磁通等于边界磁通'}>
          <msub><mi>ψ</mi><msub><mi>X</mi><mn>2</mn></msub></msub><mo>=</mo><msub><mi>ψ</mi><mi>LCFS</mi></msub>
        </math>
      </div>
      <dl className="shSignals">
        <div><dt>32 × 2</dt><dd>{en ? 'Clockwise (R, Z) boundary samples describe shape, but not the open branches outside it.' : '顺时针排列的 32 对边界坐标描述形状，不能单独确定边界外的开放磁面。'}</dd></div>
        <div><dt>4 × X</dt><dd>{en ? 'Track the position and flux of the upper and lower primary and secondary saddles.' : '上下各有主、次两个 X 点。复赛需要同时跟踪它们的位置与磁通。'}</dd></div>
        <div><dt>8 × SP</dt><dd>{en ? 'Open branches intersect the targets at eight strike points. Their positions describe the exhaust geometry, not a measured heat flux.' : '开放磁面分支与靶板相交，形成 8 个目标打击点。它们给出排热位置，热流大小还需独立诊断。'}</dd></div>
      </dl>
      <a className="shExternal" target="_blank" rel="noreferrer" href={sources.description[4]}>{en ? 'Official brief · XPT observables' : '官方赛题 · 复赛重点关注量'} ↗</a>
    </aside>
  </section>;
}

// Normalized response to a unit step, not the competition's sampled parameters.
export function SupplyStudy({ en }: { en: boolean }) {
  const [tau, setTau] = useState(3);
  const response = (t: number) => 1 - Math.exp(-t / tau);
  const curve = Array.from({length: 161}, (_, i) =>
    (40 + i * 2) + ',' + (166 - 140 * response(i / 10))).join(' ');
  return <figure className="shStudy shSupply">
    <div className="shMeter"><span>{en ? 'Power supply' : '电源响应'}</span><span>{en ? 'Unit step' : '单位阶跃'}</span></div>
    <math display="block" aria-label={en ? 'First-order lag' : '一阶惯性环节'}>
      <mi>τ</mi><mfrac><mrow><mi>d</mi><mi>v</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac>
      <mo>+</mo><mi>v</mi><mo>=</mo><mi>u</mi>
    </math>
    <svg viewBox="0 0 395 206" role="img" aria-label={en ? 'Command versus filtered voltage' : '指令与滤波后电压对比'}>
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
      <polyline points={curve} stroke="#80ebcc" strokeWidth="3" fill="none"/>
      <circle cx="60" cy={166-140*response(1)} r="4.5" fill="#fff" />
    </svg>
    <div className="shMeter"><span>{en ? 'Command u' : '指令 u'}</span><span>{en ? 'Response v' : '响应 v'}</span><output htmlFor="shTau">1 ms · {(100*response(1)).toFixed(1)}%</output></div>
    <label htmlFor="shTau">{en ? 'Time constant' : '时间常数'} τ <b>{tau} ms</b></label>
    <input type="range" min="1" max="8" id="shTau" value={tau} onChange={e=>setTau(e.currentTarget.valueAsNumber)} />
    <figcaption>{en ? 'Illustration with a fixed τ and zero initial output, not actual supply settings. The semifinal varies τ at each step and includes gain and offset errors (y = ax + b).' : '演示采用固定 τ、零初值，白点是 1 ms 后的响应，不代表实机参数。复赛逐步随机采样 τ，并引入增益和零点偏差 y = ax + b。'}</figcaption>
  </figure>;
}
