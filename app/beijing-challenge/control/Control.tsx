'use client';

import Link from 'next/link';
import { useEnglish } from '../../challenges/ai4s-2026/Shared';
import { base as shanghai, codeFile, repositoryUrl, total } from '../../challenges/ai4s-2026/competition';
import { Formula, frac, row, sub, subsup, sup, v } from '../Formula';
import { Downloads, Next, Status, Table } from '../Guide';

// One colour per control loop, shared by both figures.
const LOOPS = { magnetic: '#f6f0e2', density: '#87e8cb', heating: '#ffad84' } as const;

// Schematic only. The 300–600 ms flat-top window is the one used on EXL-50U in December 2026.
function PulseWindows({ en }: { en: boolean }) {
  const x = (ms: number) => 44 + ms * 0.38;
  const y = (ka: number) => 124 - ka * 0.2;
  const stages = [
    [300, 600, 1, '阶段一 · 平顶跟踪 · 电磁', 'Stage 1 · Flat-top · magnetic'],
    [50, 600, 2, '阶段二 · 爬升与成形 · 电磁 + 密度', 'Stage 2 · Ramp-up and shaping · magnetic + density'],
    [50, 820, 3, '阶段三 · 全流程 · 电磁 + 密度 + 加热 · 智能体设计方案', 'Stage 3 · Full pulse · all three loops · agent-designed plan'],
  ] as const;
  const stripes = [LOOPS.magnetic, LOOPS.density, LOOPS.heating];
  return <figure className="shTargets bjPulse">
    <div className="shMeter"><span>{en ? 'Plasma current' : '等离子体电流'} / kA</span><span>{en ? 'Schematic' : '示意'}</span></div>
    <svg viewBox="0 0 400 246" role="img" aria-label={en
      ? 'A schematic pulse. Current ramps to a 400 kA plateau by 300 ms, holds until 600 ms, then ramps down. Density rises with the current and steps up on the plateau. Heating is applied on the plateau. Heating and density are withdrawn before the current. Stage 1 covers the plateau with magnetic control, stage 2 adds the ramp-up and the density loop, and stage 3 spans the whole pulse with all three loops.'
      : '放电示意：电流在 300 毫秒前爬升到 400 千安平顶，保持到 600 毫秒后下降。密度随电流上升，在平顶段再上一个台阶；平顶段注入加热；加热和密度先于电流退出。阶段一在平顶段做电磁控制，阶段二加入爬升段和密度回路，阶段三覆盖整次放电并启用三个回路。'}>
      <g fill="#c0d6cd" fontSize="11" fontFamily="monospace">
        {[400, 200, 0].map(ka => <g key={ka}>
          <path d={'M44 ' + y(ka) + 'H386'} stroke="#b3cab742" />
          <text x="36" y={y(ka) + 4} textAnchor="end">{ka}</text>
        </g>)}
        {[0, 300, 600].map(ms => <g key={ms}>
          <path d={'M' + x(ms) + ' 20V226'} stroke="#b3cab742" strokeDasharray="3 3" />
          <text x={x(ms)} y="241" textAnchor="middle">{ms}</text>
        </g>)}
        <text x="386" y="241" textAnchor="end">ms</text>
        <rect x={x(400)} y="96" width={x(540) - x(400)} height="28" fill={LOOPS.heating} fillOpacity=".28" stroke={LOOPS.heating} />
        <path d={'M' + x(50) + ' 116L' + x(300) + ' 76H' + x(380) + 'L' + x(430) + ' 60H' + x(560) + 'L' + x(700) + ' 100L' + x(820) + ' 122'} stroke={LOOPS.density} strokeWidth="2" strokeDasharray="5 3" fill="none" />
        <path d={'M' + x(0) + ' ' + y(30) + 'L' + x(300) + ' ' + y(400) + 'H' + x(600) + 'L' + x(820) + ' ' + y(0)} stroke={LOOPS.magnetic} strokeWidth="2.5" fill="none" />
        <g fontSize="10.5">
          <text x={x(470)} y="38" textAnchor="middle" fill={LOOPS.magnetic}>{en ? 'Current' : '电流'}</text>
          <text x={x(110)} y="112" fill={LOOPS.density}>{en ? 'Density' : '密度'}</text>
          <text x={x(470)} y="114" textAnchor="middle" fill={LOOPS.heating}>{en ? 'Heating' : '加热'}</text>
          {stages.map(([from, to, loops, zh, label], i) => <g key={zh}>
            <text x={x(50)} y={147 + i * 28}>{en ? label : zh}</text>
            {stripes.slice(0, loops).map((color, j) => <rect key={color} x={x(from)} y={151 + i * 28 + j * 4} width={x(to) - x(from)} height="3" fill={color} />)}
          </g>)}
        </g>
      </g>
    </svg>
    <figcaption>{en
      ? 'Schematic, not a measured waveform. Density and heating are in relative units. In the 2026 machine experiments, algorithms took over the 300–600 ms flat-top.'
      : '示意图，不是实测波形；密度和加热为相对值。2026 年实机实验中，算法接管的是 300–600 ms 的平顶段。'}</figcaption>
  </figure>;
}

// Three loops and the four couplings named in the text. Schematic.
function Couplings({ en }: { en: boolean }) {
  const boxes = [
    [18, LOOPS.magnetic, '电磁', 'Magnetic', '12 路线圈电压', '12 coil voltages', '电流 · 位置 · 形状', 'current · position · shape'],
    [146, LOOPS.density, '密度', 'Density', '充气', 'gas fuelling', '线平均密度', 'line-averaged density'],
    [274, LOOPS.heating, '加热', 'Heating', '加热功率', 'heating power', '储能', 'stored energy'],
  ] as const;
  return <figure className="shTargets bjPulse bjLoops">
    <div className="shMeter"><span>{en ? 'Three loops, one plasma' : '三个回路，同一团等离子体'}</span><span>{en ? 'Schematic' : '示意'}</span></div>
    <svg viewBox="0 0 400 196" role="img" aria-label={en
      ? 'Three control loops: magnetic, density and heating. Heating raises beta and shifts the shape. Density near its limit risks a disruption. The plasma current sets the density limit. Density changes how well heating is absorbed.'
      : '电磁、密度、加热三个控制回路。加热抬高比压，使等离子体外移变形；密度逼近极限有破裂风险；等离子体电流决定密度极限；密度影响加热功率的吸收。'}>
      <defs>
        {Object.entries(LOOPS).map(([name, color]) => <marker key={name} id={'bjArrow-' + name} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8Z" fill={color} />
        </marker>)}
      </defs>
      <g fontSize="10" fill="#c0d6cd" textAnchor="middle">
        <path d="M328 78C300 16 100 16 60 76" fill="none" stroke={LOOPS.heating} strokeWidth="1.4" markerEnd="url(#bjArrow-heating)" />
        <text x="200" y="24" fill={LOOPS.heating}>{en ? 'Heating raises beta and shifts the shape' : '加热抬高比压，等离子体外移变形'}</text>
        <path d="M186 78C170 52 122 52 104 76" fill="none" stroke={LOOPS.density} strokeWidth="1.4" markerEnd="url(#bjArrow-density)" />
        <text x="146" y="50" fill={LOOPS.density}>{en ? 'Near the limit: disruption risk' : '逼近极限有破裂风险'}</text>
        <path d="M72 130C90 158 160 158 186 132" fill="none" stroke={LOOPS.magnetic} strokeWidth="1.4" markerEnd="url(#bjArrow-magnetic)" />
        <text x="128" y="172" fill={LOOPS.magnetic}>{en ? 'Current sets the density limit' : '电流决定密度极限'}</text>
        <path d="M214 130C240 158 300 158 326 132" fill="none" stroke={LOOPS.density} strokeWidth="1.4" markerEnd="url(#bjArrow-density)" />
        <text x="272" y="172" fill={LOOPS.density}>{en ? 'Density changes absorption' : '密度影响加热吸收'}</text>
        {boxes.map(([left, color, zh, label, driveZh, drive, heldZh, held]) => <g key={zh}>
          <rect x={left} y="80" width="108" height="48" rx="3" fill="#16261f" stroke={color} />
          <text x={left + 54} y="97" fontSize="12" fontWeight="700" fill={color}>{en ? label : zh}</text>
          <text x={left + 54} y="110" fontSize="9">{en ? drive : driveZh}</text>
          <text x={left + 54} y="121" fontSize="9">→ {en ? held : heldZh}</text>
        </g>)}
      </g>
    </svg>
  </figure>;
}

// Proposed weights for completion, tracking, margins and fallback, and the factors of the worked example.
export const points = [25, 35, 20, 20] as const;
export const sample = [0.9, 0.62, 0.7, 0.5] as const;
export const sampleTotal = points.reduce((sum, weight, i) => sum + weight * sample[i], 0);
const sampleTerms = points.map((weight, i) => (weight * sample[i]).toFixed(1)).join(' + ') + ' = ' + sampleTotal.toFixed(1);
// Sub-items of tracking; with only the magnetic loop active, the density and energy points fold into it.
export const tracking = [['电磁', 'Magnetic', 20], ['密度', 'Density', 8], ['储能', 'Stored energy', 7]] as const;

const support = [
  ['SIM', '仿真环境与基线', 'Simulator and baselines', '以自由边界平衡演化求解器 FGE 为基础的玄龙-50U 环境，含电源限幅、延迟和测量噪声；拟逐步耦合密度与能量的低阶模型，并附传统反馈基线和强化学习示例。', 'An EXL-50U environment built on the free-boundary evolution solver FGE, with supply limits, delays and measurement noise. Reduced density and energy models would be coupled in step by step, with a conventional feedback baseline and a reinforcement learning example.'],
  ['DATA', '实验数据', 'Experimental data', '按授权提供历史放电数据，含 2026 年 23 炮实机实验，用于辨识模型、标定耦合参数和核对诊断。', 'Past discharges under licence, including the 23 machine shots of 2026, for model identification, calibration of the coupling parameters and diagnostic checks.'],
  ['HIL', '联调与安全审查', 'Integration tests and safety review', '有条件时为入围控制器安排接口联调和硬件在环联调，由装置方审查限值与回退逻辑。', 'Where feasible, finalist controllers go through interface and hardware-in-the-loop integration tests, and the device team reviews limits and fallback logic.'],
  ['SHOT', '实机验证', 'Machine validation', '通过审查并获书面批准后，由装置团队组织限定范围的验证实验。', 'After review and written approval, the device team runs validation experiments within an agreed scope.'],
] as const;

const couplings = [
  ['加热 → 位形', 'Heating → shape', '加热使储能和比压升高，等离子体向外移动、形状改变，位形控制要跟着补偿。', 'Heating raises stored energy and beta. The plasma shifts outward and changes shape, and shape control has to compensate.'],
  ['加热 → 伏秒', 'Heating → volt-seconds', '温度升高后电阻下降，维持同样的电流所需的环电压降低，伏秒消耗减少。', 'A hotter plasma is less resistive, so the same current needs less loop voltage and uses fewer volt-seconds.'],
  ['电流 → 密度', 'Current → density', '密度极限随等离子体电流变化。爬升和降流时，密度目标要跟着电流走。', 'The density limit scales with plasma current. During ramp-up and ramp-down, the density target has to follow the current.'],
  ['密度 → 加热', 'Density → heating', '密度太低，中性束会穿透等离子体；密度太高，电子回旋波被截止。吸收效率随密度变化。', 'At low density a neutral beam shines through the plasma; at high density electron cyclotron waves are cut off. Absorption changes with density.'],
] as const;

const goalCard = [
  ['位形与电流', 'Shape and current', '偏滤器位形；平顶电流在 400–600 kA 内指定，平顶不短于规定时长。', 'A diverted shape; a plateau current specified within 400–600 kA, held for at least a set time.'],
  ['密度', 'Density', '平顶段把线平均密度升到目标值并保持，全程低于密度极限的规定比例。', 'Raise the line-averaged density to a target on the plateau and hold it, staying below a set fraction of the density limit throughout.'],
  ['加热', 'Heating', '在指定时间窗内注入辅助加热，使储能达到目标值。', 'Apply auxiliary heating within a given window so that stored energy reaches its target.'],
  ['结束', 'Termination', '受控降流，加热和密度先于电流退出。', 'A controlled ramp-down, with heating and density withdrawn before the current.'],
] as const;

const plan = [
  ['分段与时序', 'Segments and timing', '爬升、平顶、降流各段的起止时刻和切换条件。', 'Start, end and switching conditions for ramp-up, flat-top and ramp-down.'],
  ['参考轨迹', 'Reference trajectories', '电流、形状、密度和加热功率随时间的目标。', 'Targets over time for current, shape, density and heating power.'],
  ['前馈与控制器', 'Feedforward and controllers', '各回路的前馈波形、控制器选择和参数。', 'Feedforward waveforms, controller choice and settings for each loop.'],
  ['限值与连锁', 'Limits and interlocks', '线圈电流、密度极限比例和加热投入条件。', 'Coil currents, the density-limit fraction and the conditions for applying heating.'],
  ['异常分支', 'Exception branches', '出现哪种异常时，切换到哪条回退轨迹。', 'Which fallback trajectory to switch to for each kind of fault.'],
  ['依据', 'Evidence', '仿真筛选记录，以及每项选择的理由。', 'Records of screening in simulation and the reason for each choice.'],
] as const;

const deliverables = [
  ['控制器', 'Controller', '容器化的推理服务，离线运行，不得联网，不得读取隐藏工况。', 'A containerized inference service that runs offline, with no network access and no reading of hidden scenarios.'],
  ['代码与权重', 'Code and weights', '源代码、训练配置、模型权重和依赖清单，并注明训练数据来源。', 'Source, training configuration, model weights and a dependency list, with training data sources declared.'],
  ['方案生成器（决赛）', 'Plan generator (finals)', '智能体及其工具链，能在限定时间内由实验目标卡生成放电方案，并留存完整的调用记录。', 'The agent and its toolchain, able to turn a goal card into a pulse plan within the time limit, with complete call records.'],
  ['技术报告', 'Technical report', '方法、适用范围和已知的失效情形。', 'Method, range of validity and known failure cases.'],
  ['联调与故障测试报告', 'Integration and fault-test report', '自测过的联调工况和故障工况、回退逻辑和触发条件。', 'The integration and fault cases tested, the fallback logic and its triggers.'],
] as const;

const gates = [
  ['独立复现', 'Independent reproduction', '评审人员用提交的代码和权重重现仿真成绩。', 'Reviewers reproduce the simulation scores from the submitted code and weights.'],
  ['接口联调', 'Interface integration', '核对信号、单位和时序，不带等离子体空跑一遍。', 'Check signals, units and timing, then dry-run without plasma.'],
  ['硬件在环联调', 'Hardware in the loop', '接入实时控制平台，连同加料和加热的连锁一起测时延、接口和异常处理。', 'Connect to the real-time control platform and test latency, interfaces and fault handling, including the fuelling and heating interlocks.'],
  ['安全审查', 'Safety review', '装置方审查限值、回退逻辑和失效预案。', 'The device team reviews limits, fallback logic and failure plans.'],
  ['书面批准', 'Written approval', '获批后，按限定范围安排实验。', 'Experiments are then scheduled within an agreed scope.'],
] as const;

const open = [
  ['剖面与燃烧控制', 'Profile and burn control', '控制电流和温度剖面；面向燃烧等离子体，调节聚变功率。', 'Control current and temperature profiles and, for burning plasmas, regulate fusion power.'],
  ['破裂预警与规避', 'Disruption avoidance', '提前识别垂直失稳等先兆，切换到安全轨迹。', 'Detect precursors such as vertical instability early and switch to a safe trajectory.'],
  ['偏滤器热负荷', 'Divertor heat load', '用位形和杂质注入分散靶板热流。', 'Spread the target heat flux with shaping and impurity seeding.'],
  ['跨装置迁移', 'Transfer across machines', '把一台装置上练出的控制器和方案迁移到另一台装置的仿真环境。', 'Carry controllers and plans trained on one machine over to the simulator of another.'],
] as const;

export default function Control() {
  const en = useEnglish();
  const t = (zh: string, english: string) => en ? english : zh;
  const list = (items: readonly (readonly [string, string, string, string])[]) => items.map(([zh, label, body, english]) => <div key={zh}>
    <dt>{en ? label : zh}</dt>
    <dd>{en ? english : body}</dd>
  </div>);
  return <>
    <section className="shInner shSplit shSection shOpening bjGuide">
      <div>
        <p className="shKicker">{t('赛题三', 'PROBLEM 3')}　/　{t('实验运行', 'EXPERIMENT OPERATION')}　·　EXL-50U</p>
        <h1>{en ? <>From holding a shape<br/><em>to running an experiment</em></> : <>从控住位形<br/><em>到完成一次实验</em></>}</h1>
        <p>{t('上海赛的仿真任务每项只有半秒，算法只调 12 路线圈电压。北京赛拟沿两个方向展开：时间上，从平顶段向前延伸到电流爬升，向后延伸到降流熄灭；物理上，在电磁控制之外加入密度和加热，三者耦合在同一个闭环里。',
          'In Shanghai each simulated task lasted half a second, and algorithms set only 12 coil voltages. Beijing proposes to extend the problem in two directions. In time, control reaches back into the current ramp and forward through ramp-down and termination. In physics, density and heating join magnetic control in one coupled loop.')}</p>
        <p>{t('决赛再交给智能体一件事：读懂实验目标，设计放电方案，经仿真筛选和联调后闭环执行。赛题由新奥聚变牵头，以玄龙-50U（EXL-50U）的实验数据和配套仿真环境为基础。仿真成绩决定名次，实机验证另行组织。',
          'The finals add a task for AI agents: read an experimental goal, design the pulse plan, and run it closed-loop after screening in simulation and integration testing. ENN Fusion leads the problem, built on EXL-50U experimental data and its simulation environment. Simulation results decide the ranking, and machine validation is arranged separately.')}</p>
        <Status en={en} />
      </div>
      <PulseWindows en={en} />
    </section>

    <section className="shInner shSplit shSection bjGuide" id="loop">
      <div>
        <p className="shKicker">3.1　/　{t('闭环评测', 'CLOSED LOOP')}</p>
        <h2>{t('为什么不能只看历史回放？', 'Why not score against recorded shots?')}</h2>
        <p>{t('控制器一改变电压、充气量或加热功率，后面的等离子体状态就和历史放电不同了。所以评测必须闭环：仿真器根据参赛算法的动作算出下一时刻的状态，再把新的观测交还给算法。历史放电数据用于辨识模型、核对诊断，不用来判定新策略的闭环效果。',
          'Once a controller changes a voltage, a gas flow or the heating power, the plasma no longer follows the recorded shot. Evaluation therefore has to be closed-loop: the simulator computes the next state from the submitted action and returns a new observation. Recorded discharges serve model identification and diagnostic checks, not the judging of a new policy.')}</p>
        <div className="shEquation">
          <Formula label={t('仿真器由当前状态、动作和扰动推进到下一时刻', 'The simulator advances the state from the current state, action and disturbance')}>
            {row(sub('x', row('k', '+', '1')), '=', 'f', '(', sub('x', 'k'), ',', sub('u', 'k'), ',', sub('w', 'k'), ')')}
          </Formula>
          <Formula label={t('策略把观测和参考轨迹映射为控制指令', 'The policy maps observations and the reference trajectory to control commands')}>
            {row(sub('u', 'k'), '=', sub('π', 'θ'), '(', sub('o', 'k'), ',', sub('r', 'k'), ',', '…', ',', sub('r', row('k', '+', 'H')), ')')}
          </Formula>
        </div>
        <p>{t('x 包括线圈电流、真空室感应电流和等离子体状态，w 是噪声与扰动。o 是观测，r 是参考轨迹，H 是可以预览的步数。电磁阶段的 u 是 12 路线圈电压，耦合阶段再加上充气和加热指令。',
          'x holds the coil currents, vessel eddy currents and plasma state; w is noise and disturbance. o is the observation, r the reference trajectory and H the preview horizon in steps. In the magnetic stage u is 12 coil voltages; the coupled stages add gas and heating commands.')}</p>
      </div>
      <div>
        <p className="shKicker">ENN FUSION　/　{t('拟提供', 'ON OFFER')}</p>
        <dl className="bjMachines">
          {support.map(([code, zh, label, body, english]) => <div key={code}>
            <dt>{code} <span>{en ? label : zh}</span></dt>
            <dd>{en ? english : body}</dd>
          </div>)}
        </dl>
        <div className="bjRefs">
          <a href={repositoryUrl('multi-shot')} target="_blank" rel="noreferrer">{t('2026 年公开代码 · 多炮训练', '2026 public code · multi-shot training')} ↗</a>
          <Link href={shanghai + '/data'}>{en ? `Replay the ${total} shots` : `回看 ${total} 炮实验`} →</Link>
          <Link href="/control/exl50u">{t('玄龙-50U 控制案例', 'EXL-50U control in practice')} →</Link>
        </div>
      </div>
    </section>

    <section className="shInner shSection bjGuide" id="coupling">
      <div className="bjHead">
        <div>
          <p className="shKicker">3.2　/　{t('耦合控制', 'COUPLED CONTROL')}</p>
          <h2>{t('电磁、密度、加热，为什么要一起控？', 'Why control field, density and heating together?')}</h2>
          <p>{t('三个回路各有执行器：线圈电压管电流、位置和形状，充气管密度，加热功率管储能。可它们作用在同一团等离子体上，动一个，另外两个都会受影响。',
            'Each loop has its own actuators: coil voltages for current, position and shape, gas fuelling for density, heating power for stored energy. But all three act on one plasma, and moving any of them disturbs the other two.')}</p>
        </div>
        <Couplings en={en} />
      </div>
      <div className="bjPair">
        <dl className="bjList">{list(couplings)}</dl>
        <div>
          <h3>{t('拟采用的低阶耦合模型', 'The reduced coupling model proposed')}</h3>
          <div className="shEquation">
            <Formula label={t('粒子平衡', 'Particle balance')}>
              {row(frac('dN', 'dt'), '=', sub('η', 'f'), 'Γ', '(', 't', '−', sub('τ', 'd'), ')', '−', frac('N', subsup('τ', 'p', '∗')))}
            </Formula>
            <Formula label={t('能量平衡', 'Energy balance')}>
              {row(frac('dW', 'dt'), '=', sub('P', 'Ω'), '+', sub('η', 'a'), sub('P', 'aux'), '−', frac('W', sub('τ', 'E')))}
            </Formula>
            <Formula label={t('密度极限随等离子体电流变化', 'The density limit scales with plasma current')}>
              {row(sub('n', 'G'), '=', frac(sub('I', 'p'), row('π', sup('a', '2'))))}
            </Formula>
          </div>
          <p>{en
            ? <>N is the particle inventory and Γ the gas rate, with transport delay {v('τ', 'd')}, fuelling efficiency {v('η', 'f')} and an effective particle confinement time {v('τ', 'p')}* that includes recycling. W is stored energy, {v('P', 'Ω')} and {v('P', 'aux')} are ohmic and auxiliary heating power, the absorption efficiency {v('η', 'a')} varies with density, and {v('τ', 'E')} is the energy confinement time. The density limit {v('n', 'G')} is in 10<sup>20</sup> m<sup>−3</sup> for a current {v('I', 'p')} in MA and a minor radius a in m.</>
            : <>N 是粒子总数，Γ 是充气率，输气延迟为 {v('τ', 'd')}，加料效率为 {v('η', 'f')}，等效粒子约束时间 {v('τ', 'p')}* 已计入再循环。W 是储能，{v('P', 'Ω')} 和 {v('P', 'aux')} 是欧姆功率与辅助加热功率，吸收效率 {v('η', 'a')} 随密度变化，{v('τ', 'E')} 是能量约束时间。密度极限 {v('n', 'G')} 以 10<sup>20</sup> m<sup>−3</sup> 计，电流 {v('I', 'p')} 以 MA 计，小半径 a 以 m 计。</>}</p>
          <Status en={en}>{t('耦合模型为控制设计服务，精度有限，参数在公开范围内随机化，并用实验数据标定。先开放电磁回路，再逐步开放密度和加热回路；耦合深度随 2 月试评调整。', 'The coupled model serves control design and has limited accuracy. Its parameters are randomized within published ranges and calibrated against experiments. The magnetic loop opens first, then density and heating; the depth of coupling will be tuned after the February trial.')}</Status>
        </div>
      </div>
    </section>

    <section className="shInner shSection bjGuide" id="interface">
      <div>
        <p className="shKicker">3.3　/　{t('环境与接口', 'INTERFACE')}</p>
        <h2>{t('每毫秒读什么，写什么？', 'What goes in and out each millisecond?')}</h2>
        <p>{t('电磁部分拟沿用 2026 年赛题的公开接口：reset 选定初始平衡，step 接收 12 路物理电压并返回新的观测，已有代码可以直接迁移。线圈的数值取自 2026 年复赛的公开模型；密度和加热通道为新增，全部取值以赛题指南为准。',
          'The magnetic part keeps the public 2026 interface: reset selects an initial equilibrium, and step takes 12 physical voltages and returns a new observation, so existing code carries over. Coil values come from the public 2026 semifinal model. The density and heating channels are new, and the guide will fix all final numbers.')}</p>
      </div>
      <div className="bjPair">
        <Table caption={t('观测 o', 'Observation o')}
          head={[t('信号', 'Signal'), t('内容', 'Content'), t('用途', 'Use')]}
          rows={[
            ['Ip', t('等离子体电流（A）', 'Plasma current (A)'), t('跟踪目标', 'Tracking target')],
            ['R, Z', t('电流中心位置（m）', 'Current centroid (m)'), t('位置跟踪与垂直稳定', 'Position tracking and vertical stability')],
            ['lcfs_points', t('最外闭合磁面上的 32 个边界点', '32 points on the last closed flux surface'), t('形状误差按点计算', 'Shape error, point by point')],
            [t('磁通网格', 'Flux grid'), t('R–Z 网格上的极向磁通', 'Poloidal flux on an R–Z grid'), t('识别 X 点和磁拓扑', 'Locating X-points and the magnetic topology')],
            [t('线圈电流', 'Coil currents'), t('CS、PF1–10、VS 共 12 路', '12 circuits: CS, PF1–10, VS'), t('受电流上限约束', 'Subject to current limits')],
            [t('磁诊断', 'Magnetics'), t('磁探针与磁通环，含噪声', 'Probes and flux loops, with noise'), t('决赛拟只提供诊断量和带延迟的重建量', 'Finals may provide only diagnostics and a delayed reconstruction')],
            [t('线平均密度', 'Line-averaged density'), t('干涉仪弦积分密度', 'Interferometer chord measurement'), t('密度跟踪；与密度极限比较', 'Density tracking; compared with the density limit')],
            [t('储能', 'Stored energy'), t('逆磁测量得到的等离子体储能', 'Plasma energy from the diamagnetic measurement'), t('加热回路的被控量', 'Controlled variable of the heating loop')],
            [t('参考轨迹 r', 'Reference r'), t('当前步及未来 H 步的目标', 'Targets for this step and the next H steps'), t('预览长度待定', 'Preview length to be decided')],
          ]} />
        <Table caption={t('动作 u', 'Action u')}
          head={[t('执行器', 'Actuator'), t('作用', 'Role'), t('指令', 'Command'), t('约束', 'Constraint')]}
          rows={[
            ['CS', t('驱动并维持等离子体电流', 'Drives and sustains the plasma current'), t('电压，±1,500 V', 'Voltage, ±1,500 V'), t('电流不超过 45 kA', 'Current up to 45 kA')],
            ['PF1–10', t('调节位置和形状', 'Position and shape'), t('电压，分三组限幅', 'Voltage, three limit groups'), t('电流不超过 14 kA', 'Current up to 14 kA')],
            ['VS', t('快速抑制垂直位移', 'Fast vertical stabilization'), t('电压，±80 V', 'Voltage, ±80 V'), t('电流不超过 4 kA', 'Current up to 4 kA')],
            [t('充气阀', 'Gas valve'), t('加料，调节密度', 'Fuelling, to regulate density'), t('归一化流量 0–1', 'Normalized flow, 0–1'), t('输气有延迟，加料效率不确定', 'Transport delay; uncertain fuelling efficiency')],
            [t('加热源', 'Heating source'), t('调节储能', 'Regulates stored energy'), t('分档功率或开关', 'Power steps or on/off'), t('最短开启时间；受密度条件连锁', 'Minimum on-time; interlocked on density')],
          ]} />
      </div>
      <div>
        <p>{t('PF 线圈的电压限幅为 PF1–2 ±231 V、PF3–6 ±173 V、PF7–10 ±348 V。线圈指令先限幅，再经过延迟：CS 和 PF 为 2–5 ms，VS 为 0–1 ms；整流相位每步最多变化 7.2°。控制周期为 1 ms，控制器须在限定时间内返回有限的指令值。回合拟在四种情况下结束：仿真破裂（failure = 1）、线圈电流越过上限、密度越过极限，或到达计划终点。',
          'PF voltage limits are ±231 V for PF1–2, ±173 V for PF3–6 and ±348 V for PF7–10. Coil commands are clipped, then delayed: 2–5 ms for CS and PF, 0–1 ms for VS. Rectifier phase may change by at most 7.2° per step. The control period is 1 ms, and the controller must return finite commands within a set time. An episode would end on a simulated disruption (failure = 1), a coil current beyond its limit, density beyond the limit, or the scheduled end.')}</p>
        <div className="bjRefs">
          <Link href={shanghai + '/algorithm'}>{t('2026 年赛题接口', 'The 2026 interface')} →</Link>
          <a href={codeFile('xpt-semifinal', 'docs/power_supply_model.md')} target="_blank" rel="noreferrer">{t('电源模型说明', 'Power supply model')} ↗</a>
        </div>
      </div>
    </section>

    <section className="shInner shSection bjGuide" id="stages">
      <div>
        <p className="shKicker">3.4　/　{t('任务阶梯', 'TASK LADDER')}</p>
        <h2>{t('三个阶段，每一步多控一个回路', 'Three stages, one more loop at each step')}</h2>
        <p>{t('击穿和等离子体建立不在赛题范围内，由仿真环境给定初态。每个阶段都把接管范围向前或向后延伸一段，并多闭合一个回路。报名时可按阶段勾选。',
          'Breakdown and plasma formation are outside the problem; the simulator supplies the initial state. Each stage extends the handover earlier or later and closes one more loop. Teams tick the stages they enter when registering.')}</p>
      </div>
      <Table
        head={[t('阶段', 'Stage'), t('接管范围', 'Handover'), t('闭合的回路', 'Loops closed'), t('控制目标', 'Targets'), t('新增难点', 'What is new'), t('赛段', 'Round')]}
        rows={[
          [t('一　平顶跟踪', '1 Flat-top'), t('从已建立的稳定平顶接管。2026 年实机窗口为 300–600 ms。', 'Take over an established plateau. The 2026 machine window was 300–600 ms.'), t('电磁', 'Magnetic'), t('电流、位置和形状；平顶电流拟取 400–600 kA。', 'Current, position and shape; proposed plateau 400–600 kA.'), t('测量噪声、电源延迟、初态偏差', 'Measurement noise, supply delay, initial offsets'), t('线上赛', 'Online round')],
          [t('二　爬升与成形', '2 Ramp-up and shaping'), t('从电流爬升早期开始，直到进入并保持平顶。', 'From early in the current ramp until the plateau is reached and held.'), t('电磁 + 密度', 'Magnetic + density'), t('电流爬升轨迹；由限制器位形过渡到偏滤器位形；密度随电流上升并留在极限以内。', 'Ramp trajectory; transition from limiter to divertor shape; density rising with the current and kept inside its limit.'), t('磁拓扑改变、输气延迟、伏秒消耗', 'Changing magnetic topology, gas transport delay, volt-second use'), t('线上赛、盲测', 'Online round, blind test')],
          [t('三　全流程', '3 Full pulse'), t('等离子体建立后，经爬升、平顶、降流至放电结束。', 'From plasma formation through ramp-up, flat-top and ramp-down to the end.'), t('电磁 + 密度 + 加热', 'Magnetic + density + heating'), t('平顶段注入加热并达到储能目标；降流前先退加热、降密度，平稳熄灭。', 'Heating on the plateau to reach the stored energy target; heating and density withdrawn before a gentle ramp-down.'), t('三个回路相互干扰；故障注入与回退；方案由智能体设计', 'Three interacting loops; fault injection and fallback; a plan designed by an agent'), t('决赛', 'Finals')],
        ]} />
      <div>
        <p>{t('中心螺线管能提供的磁通变化量（伏秒）有限。爬升阶段消耗得越少，留给平顶的时间就越长，所以第二阶段起把伏秒消耗计入裕度评分。',
          'The central solenoid can supply only a limited flux swing (volt-seconds). The less the ramp-up uses, the longer the plateau can last, so from stage 2 on volt-second use counts in the margin score.')}</p>
      </div>
    </section>

    <section className="shInner shSection bjGuide" id="agent">
      <div>
        <p className="shKicker">3.5　/　{t('智能体设计实验方案', 'AGENT-DESIGNED EXPERIMENTS')}</p>
        <h2>{t('只给目标，方案由智能体来定', 'Given a goal, the agent writes the plan')}</h2>
        <p>{t('决赛不再下发逐毫秒的参考轨迹，只给一张实验目标卡。智能体要把目标变成可以执行的放电方案，在仿真里筛选、修订，联调通过后提交，由平台在隐藏扰动下闭环执行并计分。',
          'The finals issue no millisecond-by-millisecond reference, only an experimental goal card. The agent turns the goal into an executable pulse plan, screens and revises it in simulation, and submits it after integration tests. The platform then runs it closed-loop under hidden disturbances and scores the result.')}</p>
      </div>
      <div className="bjPair">
        <div>
          <h3>{t('实验目标卡里有什么', 'What a goal card contains')}</h3>
          <dl className="bjList">{list(goalCard)}</dl>
          <p>{t('目标卡在决赛现场抽取。方案须由智能体在限定时间内生成，人工不得改动；工具调用和修订记录完整留存，供复核。',
            'The goal card is drawn live at the finals. The agent must produce the plan within a time limit, with no manual edits. Tool calls and revisions are kept in full for review.')}</p>
        </div>
        <div>
          <h3>{t('放电方案要写明什么', 'What the pulse plan must state')}</h3>
          <ol className="bjSteps">
            {plan.map(([zh, label, body, english]) => <li key={zh}><b>{en ? label : zh}</b>{en ? english : body}</li>)}
          </ol>
        </div>
      </div>
    </section>

    <section className="shInner shSection bjGuide" id="integration">
      <div>
        <p className="shKicker">3.6　/　{t('联调', 'INTEGRATION TESTS')}</p>
        <h2>{t('先单回路，再合起来', 'One loop at a time, then all together')}</h2>
        <p>{t('三个回路各自调好，合在一起仍可能互相干扰。平台拟提供一组联调工况：每次只动一个回路，看其余回路能不能稳住。方案和控制器先通过联调，再进入全流程考核。',
          'Three loops that work alone can still disturb each other once combined. The platform would provide integration cases that move one loop at a time and check whether the others hold. A plan and its controllers pass these before the full-pulse test.')}</p>
      </div>
      <Table
        head={[t('联调工况', 'Case'), t('做什么', 'What changes'), t('看什么', 'What is checked')]}
        rows={[
          [t('加热台阶', 'Heating step'), t('位形和密度目标不变，加热功率阶跃。', 'Shape and density targets fixed; heating power steps.'), t('边界偏移的峰值和恢复时间', 'Peak boundary excursion and recovery time')],
          [t('密度爬升', 'Density ramp'), t('电流和位形目标不变，密度按斜坡上升。', 'Current and shape targets fixed; density ramps up.'), t('电流与位形受到的扰动；离密度极限的余量', 'Disturbance to current and shape; margin to the density limit')],
          [t('电流变化', 'Current change'), t('改变电流平台，密度目标随极限同步调整。', 'The plateau current changes; the density target moves with its limit.'), t('密度是否越限；伏秒消耗', 'Whether density crosses its limit; volt-second use')],
          [t('降流退出', 'Ramp-down exit'), t('加热、密度、电流依次退出。', 'Heating, density and current withdrawn in turn.'), t('垂直稳定；熄灭前是否触发限值', 'Vertical stability; whether a limit trips before termination')],
        ]} />
    </section>

    <section className="shInner shSection bjGuide" id="scenarios">
      <div>
        <p className="shKicker">3.7　/　{t('隐藏工况', 'HIDDEN SCENARIOS')}</p>
        <h2>{t('同一批隐藏工况，四类考查', 'One hidden set, four kinds of test')}</h2>
        <p>{t('所有控制器在同一批隐藏工况下闭环运行。平台不反馈逐例结果。每个工况只归入一组，四组等权。',
          'Every controller runs closed-loop on the same hidden scenarios. The platform returns no per-case feedback. Each scenario belongs to one group, and the four groups carry equal weight.')}</p>
      </div>
      <Table
        head={[t('组别', 'Group'), t('考查内容', 'What is tested'), t('测试条件', 'Conditions')]}
        rows={[
          [t('C1　标称工况', 'C1 Nominal'), t('公开分布内的初态与目标', 'Starts and targets within the public distribution'), t('更换随机种子，不改变任务定义。', 'New random seeds, same task definition.')],
          [t('C2　扰动与漂移', 'C2 Disturbance and drift'), t('测量噪声、电源与输气延迟、等离子体参数漂移', 'Measurement noise, supply and gas delays, drifting plasma parameters'), t('幅度超出公开样例；加料效率、约束时间、极向比压和内感在回合内变化。', 'Larger than in public examples; fuelling efficiency, confinement times, poloidal beta and internal inductance vary within an episode.')],
          [t('C3　新目标', 'C3 New targets'), t('未公开的电流平台、位形、密度和储能目标', 'Unpublished targets for plateau current, shape, density and stored energy'), t('含决赛现场抽取的实验目标卡。', 'Includes the goal card drawn live at the finals.')],
          [t('C4　故障与回退', 'C4 Faults and fallback'), t('单路电源饱和或退出、充气阀卡滞、加热源跳闸、诊断通道失效', 'A saturated or tripped supply, a stuck gas valve, a tripped heating source, a failed diagnostic channel'), t('须在限值内回退到安全状态，例如保持位形或受控降流。', 'Fall back within limits to a safe state, such as holding the shape or a controlled ramp-down.')],
        ]} />
    </section>

    <section className="shInner shSplit shSection bjGuide" id="scoring">
      <div>
        <p className="shKicker">3.8　/　{t('评分', 'SCORING')}</p>
        <h2>{t('先过门槛，再比质量', 'Pass the gate, then compete on quality')}</h2>
        <p>{t('每个回合先判是否合格：全程没有仿真破裂，线圈电流和密度不越限，每一步都在限定时间内返回有效指令。不合格回合的跟踪分和裕度分记零，计算通过率时仍计入分母。',
          'Each episode first meets a gate: no simulated disruption, no coil current or density beyond its limit, and a valid command returned in time at every step. A failed episode scores zero for tracking and margins and still counts in the pass rate.')}</p>
        <p>{t('合格回合再看误差。电流误差取计分窗口内的均方根。边界误差沿用 2026 年的定义：32 个边界点到目标点的均方根距离，再对时间取平均。密度和储能看相对目标值的偏差。每项误差 e 都换算成 0 到 1 之间的质量系数 q。',
          'Passing episodes are then scored on error. Current error is the root mean square over the scored window. Boundary error keeps the 2026 definition: the root-mean-square distance between 32 boundary points and their targets, averaged over time. Density and stored energy are judged by their deviation relative to target. Each error e maps to a quality factor q between 0 and 1.')}</p>
        <div className="shEquation">
          <Formula label={t('质量系数随误差与参考误差之比的平方衰减', 'The quality factor falls with the squared ratio of error to reference error')}>
            {row(row('q', '(', 'e', ')'), '=', frac('1', row('1', '+', sup(row('(', 'e', '/', sub('e', 'ref'), ')'), '2'))))}
          </Formula>
        </div>
        <p>{t('电流的参考误差拟取 10 kA，边界和 X 点取 2 cm，即玄龙-50U 现有智能控制的水平；密度和储能拟取目标值的 10%。误差等于参考值时得一半分，误差减半时系数为 0.8。决赛没有逐毫秒的参考轨迹，跟踪项按目标卡上各项目标的达成程度计分。',
          'The reference error is 10 kA for current and 2 cm for the boundary and X-points, the level of today’s AI control on EXL-50U, and 10% of target for density and stored energy. An error equal to the reference earns half the points; half that error gives a factor of 0.8. The finals have no millisecond-by-millisecond reference, so tracking is scored by how well each target on the goal card is met.')}</p>
      </div>
      <div>
        <Table caption={t('满分 100 分', '100 points in total')} align="lrl"
          head={[t('评分项', 'Item'), t('分值', 'Points'), t('计分内容', 'What is scored')]}
          rows={[
            [t('完成度 P', 'Completion P'), String(points[0]), t('合格回合占全部回合的比例', 'Share of episodes that pass the gate')],
            [t('跟踪与达成 T', 'Tracking T'), String(points[1]), t('电磁 20（电流 7、边界 9、X 点 4）、密度 8、储能 7', 'Magnetic 20 (current 7, boundary 9, X-points 4), density 8, stored energy 7')],
            [t('耦合与裕度 M', 'Coupling and margins M'), String(points[2]), t('垂直位移与耦合扰动 8、密度极限与加热条件余量 6、线圈电流与伏秒余量 6', 'Vertical displacement and cross-coupling 8, density-limit and heating margins 6, coil current and volt-second headroom 6')],
            [t('回退与容错 F', 'Fallback F'), String(points[3]), t('故障工况通过率 12、回退后的状态质量 8', 'Pass rate under faults 12, state quality after fallback 8')],
          ]} />
        <div className="shEquation">
          <Formula label={t('总分为四项加权和', 'The total is a weighted sum of four terms')}>
            {row('S', '=', String(points[0]), 'P', '+', String(points[1]), 'T', '+', String(points[2]), 'M', '+', String(points[3]), 'F')}
          </Formula>
        </div>
        <p>{t('P 是合格回合占比，T、M、F 是三项的平均质量系数。例如 P = 0.90、T = 0.62、M = 0.70、F = 0.50 时，总分为 ' + sampleTerms + ' 分。只闭合电磁回路的阶段，密度和储能的分值并入电磁各项。总分相同的，依次比较完成度和跟踪。',
          'P is the share of passing episodes. T, M and F are mean quality factors. With P = 0.90, T = 0.62, M = 0.70 and F = 0.50 the total is ' + sampleTerms + '. In a stage that closes only the magnetic loop, the density and energy points fold into the magnetic items. Ties are broken by completion, then tracking.')}</p>
        <Status en={en}>{t('分值、参考误差和折算公式是新奥聚变的建议，拟在 2 月用基线控制器试评后冻结。', 'Weights, reference errors and the mapping are ENN Fusion’s proposal, to be frozen after a February trial with the baseline controller.')}</Status>
      </div>
    </section>

    <section className="shInner shSplit shSection bjGuide" id="submission">
      <div>
        <p className="shKicker">3.9　/　{t('提交与复核', 'SUBMISSION')}</p>
        <h2>{t('交什么，怎么复核？', 'What to submit, and how it is checked')}</h2>
        <p>{t('可以用强化学习、模型预测控制，也可以把传统反馈和 AI 结合起来；三个回路可以各用一个控制器，也可以合成一个。入围控制器由独立评审人员在封存工况下复现，成绩公示期内受理申诉。',
          'Reinforcement learning, model predictive control and hybrids of conventional feedback with AI are all acceptable, with one controller per loop or a single controller for all three. Independent reviewers reproduce finalist controllers on sealed scenarios, and appeals are accepted during the results notice period.')}</p>
        <Downloads en={en} problem={2} />
      </div>
      <dl className="bjList">{list(deliverables)}</dl>
    </section>

    <section className="shInner shSplit shSection bjGuide" id="machine">
      <div>
        <p className="shKicker">3.10　/　{t('实机验证', 'MACHINE VALIDATION')}</p>
        <h2>{t('入围不等于获准上机', 'Reaching the finals is not machine access')}</h2>
        <p>{t('实机验证由装置团队组织和操作，不影响名次。控制器和方案要依次通过五道关口。',
          'The device team organizes and operates machine validation, and it does not affect the ranking. A controller and its plan pass five gates in order.')}</p>
        <ol className="bjGates">
          {gates.map(([zh, label, body, english]) => <li key={zh}><b>{en ? label : zh}</b>{en ? english : body}</li>)}
        </ol>
        <p>{t('上机联调逐级放开：先在平顶窗口闭合电磁回路，再加入密度回路，最后加入加热回路，并把时间范围延伸到爬升和降流。装置保护系统和常规控制回退始终独立保留，不交给参赛算法。上机名额和机时由装置方另行确定。',
          'On the machine, integration widens step by step: the magnetic loop on the flat-top window first, then the density loop, then the heating loop, while the time range extends into ramp-up and ramp-down. Machine protection and the conventional fallback controller always stay independent of the submitted algorithm. Machine time and the number of teams are decided separately by the device team.')}</p>
        <div className="bjRefs">
          <Link href={shanghai + '/experiment#communication'}>{t('2026 年的实机控制闭环', 'The 2026 control loop on the machine')} →</Link>
        </div>
      </div>
      <figure>
        <img src="/images/beijing-challenge/cam.webp" width="860" height="860" loading="lazy" alt={t('玄龙装置内相机拍摄的等离子体辉光', 'In-vessel camera view of a glowing plasma')} />
        <figcaption>EXL-50U <span>{t('装置内相机画面', 'In-vessel camera')}</span></figcaption>
      </figure>
    </section>

    <section className="shInner shSection bjGuide" id="open">
      <div>
        <p className="shKicker">3.11　/　{t('开放方向', 'OPEN DIRECTIONS')}</p>
        <h2>{t('再往前：迈向燃烧等离子体', 'Further ahead: toward burning plasmas')}</h2>
        <p>{t('把密度、加热和电磁控制合在一起，只是集成运行的第一步。下面几个方向拟作为开放问题征集方案，由专家评审，不计入赛题三名次。',
          'Combining density, heating and magnetic control is only a first step toward integrated operation. The directions below are proposed as open questions for expert review, outside the Problem 3 ranking.')}</p>
      </div>
      <dl className="bjOpen">{list(open)}</dl>
    </section>
    <Next index={4} />
  </>;
}
