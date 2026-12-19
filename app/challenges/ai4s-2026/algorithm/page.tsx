'use client';

import { useState } from 'react';
import { CodeLinks, Next, Reading, useEnglish } from '../Shared';
import { codeFile, sources } from '../competition';
import { FluxStudy, ReferenceShapes, SupplyStudy } from './Science';
import { Equilibrium, Learning, VoltageLaw } from './Equations';
import './equations.css';

const steps = [
  ['初始化', 'Reset', 'reset(seed, options) 选取初始平衡。hold 固定目标，trajectory 逐步给出参考轨迹；评测还会换用同类但未公开的起始位形。', 'reset(seed, options) selects an equilibrium. Hold keeps a fixed target, while trajectory mode supplies a varying reference. Tests use unseen starts of the same type.'],
  ['观测', 'Observe', '读入 Ip、R、Z 和 lcfs_points，并与当步 reference 比较。线圈电流、磁诊断与磁通网格可补充位形信息。', 'Compare Ip, R, Z and lcfs_points with the current reference. Coil currents, magnetic diagnostics and the flux grid provide additional context.'],
  ['执行', 'Act', 'step(action) 接收 12 维物理电压。CS 调节等离子体电流，PF1–10 改变位置和形状，VS 快速抑制垂直位移。电源响应滞后，下一步要用新观测修正。', 'step(action) takes 12 voltages. CS drives plasma current, PF1–10 shape and position the plasma, and VS suppresses vertical drift. Feedback compensates for supply lag.'],
  ['终止', 'End', 'failure = 1 表示本回合模拟破裂，达到 max_steps 则是正常时间截断。训练时要区分这两种结束条件，退出时用 close() 关闭环境连接。', 'Distinguish simulated disruption (failure = 1) from time truncation at max_steps. Release the environment with close().'],
];

const preliminary = [
  ['维持平衡', 'Hold', 'Ip, R, Z, LCFS', 'Ip, R, Z, LCFS'],
  ['变电流', 'Vary Ip', '≤ 100 kA', '≤ 100 kA'],
  ['水平移动', 'Vary R', '—', '≤ 5 cm'],
];

const transitions = [
  ['F-1', '偏滤器 → 限制器', 'Divertor → Limiter', '300 ms', '200 kA'],
  ['F-2a', '偏滤器 → XPT', 'Divertor → XPT', '500 ms', '400 kA'],
  ['F-2b', '限制器 → XPT', 'Limiter → XPT', '500 ms', '400 kA'],
];

// Both traces use the same axes. These are piecewise-linear targets, not sampled discharges.
function CurrentTargets({ en }: { en: boolean }) {
  return <figure className="shTargets">
    <div className="shMeter"><span>{en ? 'Target current' : '目标电流'} / kA</span><span>{en ? 'Simulation' : '仿真赛题'}</span></div>
    <svg viewBox="0 0 392 184" role="img" aria-label={en ?
      'F-1: hold 500 kA until 100 ms and ramp to 200 kA at 300 ms. F-2a and F-2b: ramp from 500 to 400 kA in 100 ms and hold to 500 ms.' :
      'F-1：前 100 毫秒维持 500 千安，再线性降到 300 毫秒时的 200 千安。F-2a 与 F-2b：前 100 毫秒由 500 线性降到 400 千安，维持到 500 毫秒。'}>
      <g fill="#c0d6cd" fontSize="12" fontFamily="monospace">
        {[500,400,300,200].map((ka,i)=><g key={ka} transform={'translate(0 '+(22+i*38)+')'}>
          <path d="M36 0H346" stroke="#b3cab742" />
          <text x="26" y="4" textAnchor="end">{ka}</text>
        </g>)}
        {[0,100,200,300,400,500].map((ms,i)=><g key={ms} transform={'translate('+(36+i*62)+' 0)'}>
          <path d="M0 15V146" stroke="#b3cab742" strokeDasharray="3 3" />
          <text x="0" y="165" textAnchor="middle">{ms}</text>
        </g>)}
        <text x="370" y="165">ms</text>
        <path d="M36 22H98L222 136" stroke="#ffad84" strokeWidth="3" fill="none"/>
        <circle cx="222" cy="136" r="4" fill="#ffad84"/><text x="234" y="140" fill="#ffad84">F-1</text>
        <path d="M36 22L98 60H346" stroke="#87e8cb" strokeWidth="3" fill="none"/>
        <circle cx="346" cy="60" r="4" fill="#87e8cb"/><text x="256" y="48" fill="#87e8cb">F-2a / F-2b</text>
      </g>
    </svg>
  </figure>;
}

function TaskBrief({ en }: { en: boolean }) {
  return <>
    <section className="shInner shSection shSplit shBrief">
      <div>
        <p className="shKicker">04.02 — 05.27　/　{en ? 'PRELIMINARY' : '初赛'}</p>
        <h2>{en ? 'Five tests, half a second each' : '五项任务，每项半秒'}</h2>
        <p>{en ? 'Starting from two different magnetic configurations, keep the plasma stable, then track a changing current or move its centre horizontally. The other targets must stay fixed.' : '从限制器和偏滤器两种位形出发，先稳住等离子体。变电流时，电流目标最多改变 100 kA；变位置时，水平位移最多 5 cm。每次只改一个目标，其余都要保持不变。'}</p>
        <p>{en ? 'Only the diverted case moves horizontally. Subtract the moving centre from each boundary sample: the relative contour, vertical position and plasma current should remain unchanged.' : '只有偏滤器位形要求水平移动。把每个边界点的坐标减去当前中心坐标，得到的相对轮廓要保持不变；垂直位置和等离子体电流也不能随水平移动而漂移。'}</p>
      </div>
      <table>
        <caption>{en ? 'Preliminary · control objectives' : '初赛 · 控制目标'}</caption>
        <thead><tr><th>{en ? 'Task' : '任务'}</th><th>{en ? 'Limiter' : '限制器'}</th><th>{en ? 'Divertor' : '偏滤器'}</th></tr></thead>
        <tbody>{preliminary.map(([zh, label, a, b]) => <tr key={zh}><th scope="row">{en ? label : zh}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
      </table>
    </section>
    <section className="shInner shSection shSplit shBrief">
      <div>
        <p className="shKicker">06.05 — 06.26　/　{en ? 'SEMIFINAL' : '复赛'}</p>
        <h2>{en ? 'Change shape and hold it' : '改变位形，再稳住它'}</h2>
        <p>{en ? 'Switch configurations despite noise and power supply delays. The X-point target (XPT) adds a second X-point to spread the heat reaching the divertor plates.' : 'F-1 要在降电流的同时把偏滤器位形转为限制器位形。F-2 要在前 100 ms 将电流降至 400 kA，再维持电流并形成 X 点靶位形（XPT）。'}</p>
        <table>
          <caption>{en ? 'Semifinal · target states' : '复赛 · 目标状态'}</caption>
          <thead><tr><th>{en ? 'Task' : '任务'}</th><th>{en ? 'Transition' : '位形转换'}</th><th>{en ? 'Time' : '时长'}</th><th>{en ? 'Final Ip' : '终点 Ip'}</th></tr></thead>
          <tbody>{transitions.map(([id, zh, label, time, current]) => <tr key={id}><th scope="row">{id}</th><td>{en ? label : zh}</td><td>{time}</td><td>{current}</td></tr>)}</tbody>
        </table>
      </div>
      <div>
        <CurrentTargets en={en} />
        <p>{en ? 'F-1 holds 500 kA for 100 ms, then ramps down to 200 kA. F-2a and F-2b share a trajectory but start with different magnetic topologies. The semifinal coil current limits are 45 kA for CS, 14 kA per PF and 4 kA for VS.' : 'F-1 前 100 ms 保持 500 kA，随后线性降至 200 kA。两项 F-2 电流轨迹相同，起始磁拓扑不同。复赛还要求遵守线圈电流上限：CS 45 kA、各路 PF 14 kA、VS 4 kA。'}</p>
        <p>{en ? 'The public training example uses a different F-1 ramp: it interpolates between the endpoints over the whole episode. Use the supplied reference for each test.' : '注意区分赛题与训练示例：公开脚本的 F-1 在整个回合内线性降流，没有图中的 100 ms 平台。测试时应读取该任务实际下发的参考轨迹。'}</p>
        <a className="shExternal" href={codeFile('xpt-semifinal','examples/semifinal_training_common.py#L77-L84')} target="_blank" rel="noreferrer">{en ? 'Reference trajectory · build_reference' : '训练参考轨迹 · build_reference'} ↗</a>
      </div>
    </section>
  </>;
}

export default function Algorithm() {
  const en = useEnglish();
  const [step, setStep] = useState(0);
  return <>
    <CodeLinks stage="algorithm" />
    <section className="shInner shSplit shSection shOpening">
      <div>
        <p className="shKicker">02.1　/　{en ? 'PLASMA PHYSICS' : '物理问题'}　·　EXL-50U</p>
        <h1>{en ? <>How AI shapes plasma<br/><em>with magnetic fields</em></> : <>AI 如何用磁场<br/><em>控制等离子体位形</em></>}</h1>
        <p>{en ? 'Where the plasma edge sits determines where heat reaches the divertor. The challenge is to reshape that edge while tracking the requested plasma current.' : '聚变装置既要约束高温等离子体，又要把热量引向能承受它的靶板。赛题要求算法一边跟踪等离子体电流，一边改变磁场，控制边界的位置与形状。'}</p>
        <p>{en ? 'The orange contour is the last closed flux surface (LCFS). In F-1 a limiter sets the edge. In F-2, secondary X-points help spread heat across more strike points. Each cross marks an X-point, where the poloidal field vanishes.' : '橙线是最外闭合磁面（LCFS）的截面。F-1 的边界由限制器限定；F-2 则要在上下各形成一个主 X 点和一个次级 X 点，让热流分散到更多打击点。图中的叉号标记极向磁场为零的位置。'}</p>
        <a className="shExternal" href={sources.description[4]} target="_blank" rel="noreferrer">{en ? 'Official problem statement' : '大赛官网 · 赛题说明'} ↗</a>
      </div>
      <ReferenceShapes en={en}/>
    </section>
    <Equilibrium en={en} />
    <FluxStudy en={en} />
    <section className="shInner shSplit shSection shScience shDerivation">
      <div>
        <p className="shKicker">02.4　/　{en ? 'FEEDBACK POLICY' : '闭环控制'}</p>
        <h2>{en ? 'A decision every millisecond' : '每毫秒，算出 12 路电压'}</h2>
        <p>{en ? 'This is nonlinear, multi-input multi-output feedback. A voltage changes coil current, which changes the field and several plasma variables together. Every millisecond the policy maps observations o and targets r to 12 physical voltages u.' : '这是非线性多输入多输出（MIMO）反馈控制。线圈电压改变线圈电流，进而改变磁场，一路动作就可能同时影响位置和形状。策略 π 每毫秒根据观测 o 和目标 r 更新 12 路物理电压 u。'}</p>
        <div className="shEquation">
          <math display="block" aria-label={en ? 'Policy maps observation and reference to twelve voltages.' : '策略将当前观测和参考值映射到十二维电压向量。'}>
            <msub><mi>u</mi><mi>k</mi></msub><mo>=</mo><msub><mi>π</mi><mi>θ</mi></msub>
            <mo>(</mo><msub><mi>o</mi><mi>k</mi></msub><mo>,</mo><msub><mi>r</mi><mi>k</mi></msub><mo>)</mo>
            <mo>∈</mo><msup><mi>ℝ</mi><mn>12</mn></msup>
          </math>
        </div>
        <div className="shSteps">
          {steps.map(([zh, label], i) => <button key={zh} aria-pressed={i === step} onClick={() => setStep(i)}>{en ? label : zh}</button>)}
        </div>
        <p className="shExplanation" aria-live="polite">{steps[step][en ? 3 : 2]}</p>
        <p>{en ? 'The semifinal example pairs ten PF coils into five symmetric pairs. With CS and VS, that gives seven independent commands. The inference service still returns twelve voltages. Each channel has its own limit and delay; rectifier phase can change by at most 7.2° per step.' : '复赛示例把 10 路 PF 按上下对称分成 5 对，再加 CS 和 VS，策略只需给出 7 个独立指令。推理服务仍要返回 12 路电压。各通道有自己的限幅和延迟，整流相位每步最多变化 7.2°。'}</p>
        <VoltageLaw en={en} />
        <a className="shExternal" href={codeFile('xpt-semifinal','environment/power_supply.py')} target="_blank" rel="noreferrer">{en ? 'Simulation code · actuator model' : '仿真源码 · 执行器模型'} ↗</a>
      </div>
      <SupplyStudy en={en} />
    </section>
    <Learning en={en} />
    <TaskBrief en={en} />
    <section id="awards" className="shInner shSection shSplit shAward">
      <img src="/images/beijing-challenge/award.webp" loading="lazy" alt={en ? 'Award ceremony' : '可控核聚变赛道颁奖现场'} width="1100" height="734" />
      <div>
        <p className="shKicker">07.17 — 07.18　/　WAIC 2026</p>
        <h2>{en ? 'Shanghai finals' : '上海决赛与颁奖'}</h2>
        <p>{en ? 'The track registered 1,148 teams with 1,218 entrants from 199 institutions. The top 100 teams passing review advanced to the semifinal. Six finalists presented their work in Shanghai and received awards at WAIC.' : '本赛道有来自 199 家机构的 1,218 名选手、1,148 支队伍报名。按赛制，初赛通过审核的前 100 队晋级复赛，复赛前 6 队晋级上海决赛。决赛答辩后，6 支队伍在世界人工智能大会科学智能开放论坛领奖。'}</p>
        <dl className="shPrizes">{['一等奖','二等奖','三等奖'].map((zh, i) => <div key={zh}><dt>{en ? ['First','Second','Third'][i] : zh}</dt><dd>{i+1} <small>{en ? (i ? 'teams' : 'team') : '支'}</small></dd></div>)}</dl>
        <a className="shExternal" target="_blank" rel="noreferrer" href={sources.task[4]}>{en ? 'Official challenge' : '查看官方赛题'} ↗</a>
      </div>
    </section>
    <Reading items={['qualifier','press','semifinal']} />
    <Next index={2} />
  </>;
}
