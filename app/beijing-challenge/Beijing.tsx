'use client';

import Link from 'next/link';
import { useEnglish } from '../challenges/ai4s-2026/Shared';
import { base, onTarget, replay, stable, teams, total } from '../challenges/ai4s-2026/competition';

const topics = [
  {
    id: 't1', image: 'eq', alt: ['放电过程中多个时刻的等离子体截面', 'Plasma equilibria over a discharge'],
    kind: ['算法盲测', 'Blind test'], name: ['加速放电模拟', 'Accelerate simulation'],
    brief: ['给定装置参数和控制指令，预测等离子体平衡与放电演化。', 'Predict plasma equilibria and their evolution from machine parameters and control inputs.'],
    test: ['在未见过的装置上比较误差、耗时和鲁棒性，先提交预测，再用放电数据核对。模拟层级待定。', 'Compare error, runtime and robustness on a held-out machine. Submit predictions before seeing the shots. Model fidelity is still open.'],
  },
  {
    id: 't2', image: 'cam', alt: ['玄龙装置内部的等离子体辉光', 'In-vessel view of a plasma'],
    kind: ['闭环控制', 'Closed loop'], name: ['控制完整放电', 'Control a full pulse'],
    brief: ['从等离子体建立到安全停机，控制一次目标电流为 400–600 kA 的放电。', 'Control a discharge from startup through a 400–600 kA plateau to safe shutdown.'],
    test: ['先在仿真环境检验跟踪与异常处理。只有通过代码复核和安全审查的方案，才考虑安排上机验证。', 'Test tracking and fault handling in simulation. Only reviewed controllers that clear safety checks may be considered for machine time.'],
  },
  {
    id: 't3', image: 'model', alt: ['Paramak 托卡马克概念模型', 'Paramak conceptual tokamak model'],
    kind: ['开放评审', 'Open review'], name: ['设计聚变堆', 'Design a reactor'],
    brief: ['让智能体在物理目标与工程约束之间迭代，交付可复用的设计工具。', 'Build a reusable agent that iterates between plasma physics targets and engineering constraints.'],
    test: ['现场变更设计要求，由专家检查新方案的可行性、计算依据和复现过程。', 'Respond to a changed requirement live. Experts review feasibility, calculations and reproducibility.'],
  },
];

const schedule = [
  ['开放报名', 'Registration', '发布数据、仿真环境和入门示例。', 'Release datasets, a simulator and starter code.'],
  ['线上赛', 'Online round', '模拟与控制在线测试，设计方向演示原型。', 'Benchmark simulations and controllers; demonstrate design tools.'],
  ['复核', 'Review', '盲测、复现代码，审查上机安全条件。', 'Run blind tests, reproduce results and review safety.'],
  ['决赛', 'Finals', '安排入围方案验证和现场答辩。', 'Validate shortlisted entries and present results.'],
  ['赛后开放', 'Archive', '按授权范围保留数据、脚本与榜单。', 'Retain permitted data, scripts and standings.'],
];

export default function Beijing() {
  const en = useEnglish();
  const lang = en ? 1 : 0;
  return <main id="home" className="sh26 bjChallenge">
    <nav className="shNav" aria-label={en ? 'Beijing proposal' : '北京赛事规划'}>
      <div className="shInner">
        <span><b>AI × FUSION</b> / BEIJING</span>
        <a href="#topics">{en ? 'Challenges' : '三道赛题'}</a>
        <a href="#how">{en ? 'Format' : '拟议赛程'}</a>
        <a href="#plan">{en ? 'Partners' : '合作事项'}</a>
        <a href="#o-record">{en ? 'Shanghai' : '上海回顾'}</a>
      </div>
    </nav>
    <header className="shHero" id="o-why">
      <div className="shInner">
        <div className="shLead" id="why">
          <p className="shKicker">{en ? 'Proposal' : '赛事讨论稿'} · 2026.12</p>
          <h1>{en ? <>Beijing<br/><em>AI × Fusion</em><br/>Challenge</> : <>北京 AI 与<br/><em>聚变挑战赛</em></>}</h1>
          <p>{en ? 'Can you predict a plasma pulse, control it from start to finish, or design the machine itself? Choose one of three proposed challenges.' : '一次放电，能否提前算准、全程控稳？如果从头设计一座聚变堆，智能体又能做什么？北京赛拟开放三个方向，可分别参赛。'}</p>
          <div className="shActions">
            <a className="shButton" href="#topics">{en ? 'Explore the challenges' : '查看三道赛题'}</a>
            <Link href={base}>{en ? 'Shanghai 2026' : '回看上海赛'}</Link>
          </div>
        </div>
        <figure className="bjPhoto">
          <img src="/images/beijing-challenge/hall.webp" alt={en ? 'EXL-50U experimental hall' : '玄龙-50U 实验大厅'} fetchPriority="high" />
          <figcaption>EXL-50U <span>{en ? 'Experimental hall' : '实验大厅'}</span></figcaption>
        </figure>
      </div>
    </header>
    <section className="shInner shSection" id="topics">
      <div id="o-topics"><p className="shKicker" id="detail">BEIJING　/　{en ? 'CHALLENGES' : '拟议赛题'}</p>
        <h2 id="loop">{en ? 'Simulation, control and design' : '模拟、控制与设计'}</h2>
      </div>
      <div className="bjTopics">
        {topics.map(({id,image,alt,kind,name,brief,test}) => <article key={id} id={id}>
          <img src={'/images/beijing-challenge/'+image+'.webp'} loading="lazy" alt={alt[lang]}/>
          <small>{kind[lang]}</small>
          <h3>{name[lang]}</h3>
          <p>{brief[lang]}</p>
          <details><summary>{en ? 'How it is tested' : '如何验证'}</summary><p>{test[lang]}</p></details>
        </article>)}
      </div>
    </section>
    <section className="shInner shSection shSplit bjSchedule" id="how">
      <div id="o-how">
        <p className="shKicker">BEIJING　/　{en ? 'FORMAT' : '拟议赛程'}</p>
        <h2>{en ? 'From entry to finals' : '从报名到决赛'}</h2>
        <ol>{schedule.map(([zh,label,desc,english]) => <li key={zh}><b>{en ? label : zh}</b>{en ? english : desc}</li>)}</ol>
      </div>
      <div id="plan">
        <p className="shKicker" id="o-plan">BEIJING　/　{en ? 'PARTNERS' : '合作事项'}</p>
        <h2 id="value">{en ? 'What partners bring' : '哪些环节需要合作？'}</h2>
        <p id="o-value">{en ? 'Organizers would coordinate venues and awards. AI partners could provide compute and a contest platform. Fusion labs would develop tasks, review entries and support experiments.' : '组织方统筹场地和奖励，AI 企业提供算力与竞赛平台，聚变企业与科研院所共同出题、评审并支持实验。'}</p>
        <p>{en ? 'Proposed resources include EXL-50U experiments, EHL-2 simulation cases and EHL-3 design constraints.' : '拟使用玄龙-50U 验证控制方案，以和龙-2 模拟结果作对照，结合和龙-3 设计约束提出开放题。'}</p>
        <p className="bjDraft">{en ? 'Dates, prizes, data access and machine time are not confirmed. Registration is not open.' : '赛期、奖金、数据授权和上机名额尚未确定，暂未开放报名。'}</p>
      </div>
    </section>
    <section className="shInner shSection shSplit bjReview" id="o-record">
      <div id="o-control">
        <p className="shKicker">SHANGHAI　/　AI4S 2026</p>
        <h2>{en ? 'What the Shanghai teams achieved' : '上海赛：从仿真到真机'}</h2>
        <p>{en ? 'The 4th World AI4S Prize tested plasma shape control. On EXL-50U the planned handover ran from 300 to 600 ms. Beijing proposes extending control to the full discharge.' : '第四届世界科学智能大赛聚变赛道聚焦等离子体位形控制。上海赛实机实验计划由算法接管 300–600 ms，北京赛拟将控制任务扩展到整次放电。'}</p>
        <dl className="bjResults">{[
          [teams.length,'上机队伍','Teams'], [total,'实机放电','Shots'], [stable,'稳定控制','Stable'], [onTarget,'达到目标位形','On target'],
        ].map(([n,zh,label]) => <div key={zh}><dt>{en ? label : zh}</dt><dd>{n}</dd></div>)}</dl>
        <div className="shActions">
          <Link href={base}>{en ? 'Competition recap' : '上海赛事总览'}</Link>
          <Link href={base+'/experiment#teams'}>{en ? 'Browse by team' : '按队伍看实验'}</Link>
          <Link href={replay(23959,400)}>{en ? 'Replay #23959' : '回放 #23959'}</Link>
        </div>
      </div>
      <figure>
        <img src="/images/beijing-challenge/group.webp" alt={en ? 'Shanghai teams in the control room' : '上海赛参赛队员在玄龙-50U 控制大厅合影'} width="1600" height="1068" loading="lazy"/>
        <figcaption>EXL-50U <span>2026.12.12</span></figcaption>
      </figure>
    </section>
  </main>;
}
