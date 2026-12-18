'use client';

import { useState } from 'react';
import { sources } from '../competition';
import './architecture.css';

const nodes = {
  simulation: {
    code: 'I  /  SIM',
    title: ['多保真仿真', 'Simulation'],
    signal: 'SSM → HFM → TSM',
    description: ['用历史放电建立初始平衡。赛题采用高保真仿真器（HFM）。策略每给出一组电压，仿真器就推进一步，返回电流、位置和最外闭合磁面（LCFS）。', 'A discharge record initializes the equilibrium. In the high-fidelity model (HFM) used for the challenge, each voltage action advances the simulator by one step, returning current, position and the last closed flux surface (LCFS).'],
    flow: ['线圈电压 → 仿真器 → 状态', 'Coil voltages → simulator → state'],
  },
  learning: {
    code: 'II  /  RL',
    title: ['强化学习', 'Policy training'],
    signal: 'Actor · Critic',
    description: ['策略网络根据状态选取动作，价值网络评估长期回报。训练中用电流、位置和形状的跟踪误差构造奖励，反复调整网络参数。', 'The actor chooses an action and the critic estimates its long-term return. Training updates the networks using rewards based on current, position and shape errors.'],
    flow: ['状态与目标 → 策略 → 电压动作', 'State + target → policy → action'],
  },
  device: {
    code: 'EXL-50U',
    title: ['装置与控制系统', 'Device & PCS'],
    signal: 'PCS · RFM',
    description: ['等离子体控制系统（PCS）接收控制动作，装置响应由诊断系统测量。实时信号经反射内存（RFM）送往推理端，历史记录则供离线分析与仿真使用。', 'The plasma control system (PCS) receives actions. Diagnostics measure the response and share signals via reflective memory (RFM). Archived records support analysis and simulation.'],
    flow: ['控制系统 → 装置 → 诊断信号', 'PCS → device → diagnostics'],
  },
  inference: {
    code: 'III  /  REAL',
    title: ['实机推理', 'Inference'],
    signal: 'TensorRT',
    description: ['重建网络根据诊断信号估计等离子体状态。策略网络据此生成 12 路电压指令，交给装置控制系统。赛题要求通信与计算在 1 毫秒内完成，训练时的参数优化不在实时闭环中。', 'A reconstruction network estimates plasma state from diagnostics. The policy maps it to 12 voltage commands for the PCS. The challenge allows 1 ms for computation and communication together. Training stays outside this loop.'],
    flow: ['诊断 → 状态重建 → 策略 → PCS', 'Signals → state → policy → PCS'],
  },
  validation: {
    code: 'IV  /  TEST',
    title: ['放电验证', 'Pulse validation'],
    signal: 'Open loop · Closed loop',
    description: ['开环测试检查策略在给定输入下的输出。闭环实验检验装置响应如何影响下一步动作。放电后分别比较电流跟踪和位形演化，再评估是否需要调参。', 'Open-loop tests inspect policy output for a given input. Closed-loop tests include the effect of the device response on the next action. Compare current and shape after the pulse before tuning.'],
    flow: ['开环测试 → 闭环实验 → 复盘', 'Open loop → closed loop → review'],
  },
};

type NodeKey = keyof typeof nodes;
const order = Object.keys(nodes) as NodeKey[];

export default function ControlArchitecture({ en }: { en: boolean }) {
  const [active, setActive] = useState<NodeKey>('inference');
  const selected = nodes[active];
  const lang = en ? 1 : 0;
  function moduleButton(key: NodeKey) {
    const item = nodes[key];
    return <button key={key} type="button" className={`shArcNode shArc-${key}`}
      aria-pressed={active === key} aria-controls="shArcDetail" onClick={() => setActive(key)}>
      <span>{item.code}</span>
      <strong>{item.title[lang]}</strong>
      <small>{item.signal}</small>
    </button>;
  }
  function loop(sim: boolean) {
    const left = sim ? 'simulation' : 'device';
    const right = sim ? 'learning' : 'inference';
    return <div className="shArcLoop" data-highlight={active === left || active === right}>
      {moduleButton(left)}
      <div className="shArcSignals">
        <span>{sim ? en ? 'State' : '仿真状态' : en ? 'Signals' : '诊断信号'}<i>→</i></span>
        <span><i>←</i>{sim ? en ? 'Action' : '策略动作' : en ? 'Voltage' : '电压指令'}</span>
      </div>
      {moduleButton(right)}
    </div>;
  }
  return <section className="shInner shSection shArc" aria-labelledby="shArcHeading">
    <p className="shKicker">AI CONTROL　/　EXL-50U</p>
    <h2 id="shArcHeading">{en ? 'How AI controls the plasma' : 'AI 如何控制等离子体？'}</h2>
    <div className="shArcWrap">
      <div className="shArcGraph" role="group" aria-label={en ? 'Choose a control module' : '选择控制模块'}>
        {loop(true)}
        <div className="shArcBridge">
          <span>↑ {en ? 'Shot archive' : '放电数据库'}</span>
          <span>↓ {en ? 'Trained policy' : '训练后的策略'}</span>
        </div>
        {loop(false)}
        <div className="shArcResults">↓ {en ? 'Discharge records' : '实验记录'}</div>
        {moduleButton('validation')}
      </div>
      <div className="shArcPanel">
        <div id="shArcDetail" aria-live="polite" aria-atomic="true">
          <small>{selected.code}</small>
          <h3>{selected.title[lang]}</h3>
          <p>{selected.description[lang]}</p>
          <strong>{selected.flow[lang]}</strong>
        </div>
        <button type="button" onClick={() => setActive(order[(order.indexOf(active) + 1) % order.length])}>
          {en ? 'Next module' : '下一个模块'} <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
    <footer className="shArcSource">
      <span>{en ? 'EXL-50U reference design. Select a module to trace its signals.' : '玄龙-50U 赛题参考架构。点击模块，查看信号流向。'}</span>
      <a href={sources.description[4]} target="_blank" rel="noreferrer">{en ? 'Competition brief' : '官网赛题'} ↗</a>
      <a href="https://sais-competition-pro-public.oss-cn-wulanchabu.aliyuncs.com/2026/03/30/b2d7eba3d55e408d916098b364a18348/图片4.png" target="_blank" rel="noreferrer">{en ? 'Original diagram' : '架构原图'} ↗</a>
    </footer>
  </section>;
}
