'use client';

import { useId, useState } from 'react';
import { sources, total, teams } from '../competition';
import DeviceOutline from '../DeviceOutline';
import './architecture.css';

const modules = [
  {
    code: '01 / SIM', signal: 'FGE · Δx',
    title: ['平衡仿真', 'Plant model'],
    text: ['从历史放电选取参考平衡，给线圈施加电压，计算电流和等离子体边界怎样变化。策略在仿真中先试动作，再接触真机。', 'Start with a recorded equilibrium. Apply coil voltages in simulation and predict how the currents and plasma boundary change before trying a policy on the machine.'],
    target: 'training', link: ['FGE 线性化', 'FGE linearization'],
  },
  {
    code: '02 / POLICY', signal: 'RL · MPC',
    title: ['策略设计', 'Policy design'],
    text: ['强化学习（RL）从反复试验中学会选择动作。模型预测控制（MPC）则预测未来几步的响应，在电源约束下选择当前动作。两者都要在不同初态和干扰下复测。', 'Reinforcement learning (RL) learns actions through repeated trials. Model predictive control (MPC) predicts future responses and selects the next action under supply constraints. Test both across initial states and disturbances.'],
    target: 'transfer', link: ['真机适应方法', 'Preparing for transfer'],
  },
  {
    code: '03 / REAL', signal: 'PT-EFIT · R/Z',
    title: ['反演与控制', 'Inference'],
    text: ['磁诊断信号经反射内存送达推理节点。PT-EFIT 重建磁面，R/Z 估计器并行跟踪位置。控制器根据状态与目标的差异，向等离子体控制系统（PCS）发送指令。', 'Reflective memory carries magnetic measurements to the inference node. PT-EFIT reconstructs flux surfaces while a parallel estimator tracks position. The controller compares state with target and returns commands to the plasma control system (PCS).'],
    target: 'reconstruction', link: ['EFIT 与 PT-EFIT', 'EFIT and PT-EFIT'],
  },
  {
    code: '04 / PLANT', signal: 'PCS · PF · VS',
    title: ['玄龙-50U', 'EXL-50U'],
    text: ['PCS 通过电源改变线圈电流，进而改变约束等离子体的磁场。诊断系统把装置的实际响应送回推理节点，下一步控制从这次观测开始。', 'The PCS drives power supplies to change coil currents and the magnetic field confining the plasma. Diagnostics feed the response back to the inference node for the next decision.'],
    target: 'communication', link: ['追踪通信链路', 'Trace the signal path'],
  },
  {
    code: '05 / TEST', signal: 'OPEN → CLOSED',
    title: ['实验验证', 'Validation'],
    text: ['先用历史信号做开环回放，检查指令是否合理。闭环实验中，指令会改变下一帧观测。放电后对照实测信号和离线重建，找出仿真与实机的差异，再修正模型。', 'Replay recorded inputs in open loop to inspect proposed commands. In closed loop each action changes the next observation. After the pulse, compare the simulated response with recorded signals and offline reconstructions to refine the model.'],
    target: 'teams', link: ['按队伍查看炮次', 'Browse team shots'],
  },
] as const;

function SymbolPlot({ index }: { index: number }) {
  return <svg viewBox="0 0 58 60" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
    {index === 0 && <>
      <path d="M4 4V53H55M4 29H55M29 4V53" opacity=".45"/>
      <path d="M5 49C18 45 19 19 29 19S42 43 54 7"/>
      <path d="M6 40L53 5" strokeDasharray="4 3"/>
    </>}
    {index === 1 && [11,30,49].map(y => <g key={y}>
      {[19,41].map(z => <path key={z} d={`M7 ${z}L29 ${y}L51 ${z}`} opacity=".58"/>)}
      <circle cx="29" cy={y} r="4" fill="currentColor"/>
    </g>)}
    {index === 2 && [1,.72,.4].map(k => <path key={k} transform={`translate(27 30) scale(${k})`} d="M-15 0Q-14-41 9-17Q29 0 9 17Q-14 41-15 0Z"/>)}
    {index === 3 && [-1,1].map(sign => <DeviceOutline key={sign} x={r=>29+sign*r*17} y={z=>30-z*17} stroke="currentColor"/>)}
    {index === 4 && <path d="M3 47H13L19 15L26 44L31 29L36 42L41 12L48 47H56"/>}
  </svg>;
}

export default function ControlArchitecture({ en }: { en: boolean }) {
  const [active, setActive] = useState(2);
  const selected = modules[active];
  const lang = en ? 1 : 0;
  const marker = useId();
  function node(index: number) {
    const item = modules[index];
    return <button type="button" className={`shArcNode shArcStep${index}`}
      aria-pressed={index === active} aria-controls="shArcDetail" onClick={() => setActive(index)}>
      <SymbolPlot index={index}/>
      <span>{item.code}</span>
      <strong>{item.title[lang]}</strong>
      <small>{item.signal}</small>
    </button>;
  }
  function wire(upstream: string, downstream: string, vertical = false) {
    return <div className={vertical ? 'shArcBridge' : 'shArcSignals'}>
      {[upstream, downstream].map((label, i) => <span key={label}>
        {label}
        <svg viewBox={vertical ? '0 0 12 60' : '0 0 100 12'} preserveAspectRatio="none" aria-hidden="true">
          <path d={vertical ? 'M6 60V4' : 'M0 6H96'} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" markerEnd={`url(#${marker}-${i})`}/>
        </svg>
      </span>)}
    </div>;
  }
  return <section className="shInner shArc" aria-labelledby="shArcHeading">
    <header>
      <div>
        <p className="shKicker">03　/　EXL-50U　·　2026.12.12</p>
        <h1 id="shArcHeading">{en ? <>From simulation to <em>plasma control</em></> : <>从仿真训练到<em>真机闭环</em></>}</h1>
      </div>
      <a href="#teams">{en ? `${teams.length} teams · ${total} shots` : `${teams.length} 支队伍 · ${total} 炮实验`}</a>
    </header>
    <div className="shArcWrap">
      <div className="shArcGraph" role="group" aria-label={en ? 'Explore the control architecture' : '选择模块，查看控制架构'}>
        <svg width="0" height="0" aria-hidden="true" className="shArcDefs">
          <defs>{['#8de6cd','#ffb68f'].map((color,i)=><marker key={color} id={marker+'-'+i} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0 0L6 3L0 6Z" fill={color}/>
          </marker>)}</defs>
        </svg>
        <div className="shArcLoop">
          {node(0)}{wire(en ? 'State' : '模拟状态', en ? 'Action' : '电压动作')}{node(1)}
        </div>
        {wire(en ? 'Archives' : '历史放电', en ? 'Frozen policy' : '部署策略', true)}
        <div className="shArcLoop">
          {node(3)}{wire(en ? 'Signals' : '诊断信号', en ? 'Commands' : '控制指令')}{node(2)}
        </div>
        <svg className="shArcTest" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 0V24" stroke="#8de6cd" strokeWidth="1.6" vectorEffect="non-scaling-stroke" markerEnd={`url(#${marker}-0)`}/>
        </svg>
        {node(4)}
      </div>
      <div className="shArcPanel">
        <div id="shArcDetail" aria-live="polite" aria-atomic="true">
          <small>{selected.code}</small>
          <h2>{selected.title[lang]}</h2>
          <p>{selected.text[lang]}</p>
        </div>
        <div className="shArcActions">
          <a href={'#'+selected.target}>{selected.link[lang]}</a>
          <button type="button" onClick={() => setActive((active + 1) % modules.length)}>{en ? 'Next module' : '下一模块'} →</button>
        </div>
      </div>
    </div>
    <footer className="shArcSource">
      <span>{en ? 'Explore the reference design. Each team chose its own approach.' : '点击模块查看信号流向。图示为参考架构，各队实现有所不同。'}</span>
      <a href={sources.description[4]} target="_blank" rel="noreferrer">{en ? 'Competition brief' : '官网赛题'}</a>
      <a href="https://sais-competition-pro-public.oss-cn-wulanchabu.aliyuncs.com/2026/03/30/b2d7eba3d55e408d916098b364a18348/图片4.png" target="_blank" rel="noreferrer">{en ? 'Competition diagram' : '赛题架构图'}</a>
    </footer>
  </section>;
}
