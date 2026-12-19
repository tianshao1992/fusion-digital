'use client';

import Link from 'next/link';
import { useEnglish } from '../challenges/ai4s-2026/Shared';
import { base, onTarget, prototypeReplay, replay, stable, teams, total } from '../challenges/ai4s-2026/competition';
import { schedule, topics } from './proposal';

function Challenges({ lang }: { lang: 0 | 1 }) {
  const en = lang === 1;
  return <section className="shInner shSection bjTopics" id="topics">
    <div id="o-topics">
      <p className="shKicker" id="detail">BEIJING　/　{en ? 'CHALLENGES' : '拟议赛题'}</p>
      <h2 id="loop">{en ? 'Simulation, control and design' : '模拟、控制与设计'}</h2>
      <p>{en ? 'Fast simulations let controllers rehearse a pulse. Operating limits in turn inform the next machine design. Teams can enter a single track.' : '快速模拟给控制器提供演练环境，控制过程暴露的运行限制又能反馈到下一台装置的设计。三个方向可独立参赛。'}</p>
    </div>
    <nav className="bjIndex" aria-label={en ? 'Jump to a challenge' : '赛题索引'}>
      {topics.map(({ id, name }, i) => <a key={id} href={'#' + id}>
        <span>0{i+1}</span>{name[lang]}<span aria-hidden>↓</span>
      </a>)}
    </nav>
    {topics.map(({ id, image: [file, width, height], alt, caption, kind, name, question, steps, submission, review, criteria, example }, i) =>
      <article key={id} className="bjTrack" id={id}>
        <div>
          <p className="shKicker">0{i+1}　/　{kind[lang]}</p>
          <h3>{name[lang]}</h3>
          <p className="bjQuestion">{question[lang]}</p>
          <ol>
            {steps.map(([zh, english]) => <li key={zh}>{en ? english : zh}</li>)}
          </ol>
          <dl className="bjEvidence">
            <div><dt>{en ? 'Submit' : '提交内容'}</dt><dd>{submission[lang]}</dd></div>
            <div><dt>{en ? 'Verify' : '如何验证'}</dt><dd>{review[lang]}</dd></div>
          </dl>
          <Link className="bjLink" href={example[2]}>{example[lang]} <span aria-hidden>→</span></Link>
        </div>
        <div className="bjVisual">
          <figure>
            <img src={'/images/beijing-challenge/'+file+'.webp'} width={width} height={height} loading="lazy" alt={alt[lang]}/>
            <figcaption>{caption[lang]}</figcaption>
          </figure>
          <h4>{en ? 'Proposed scoring weights' : '建议评分权重'} <small>{en ? 'DRAFT' : '讨论稿'}</small></h4>
          <dl className="bjWeights">
            {criteria.map(([zh, label, weight]) => <div key={zh}>
              <dt>{en ? label : zh}</dt>
              <dd><span aria-hidden><i style={{ width: weight+'%' }}/></span>{weight}%</dd>
            </div>)}
          </dl>
        </div>
      </article>)}
  </section>;
}

function Format({ lang }: { lang: 0 | 1 }) {
  const en = lang === 1;
  return <section className="shInner shSection bjSchedule" id="how">
    <div id="o-how">
      <p className="shKicker">BEIJING　/　{en ? 'FORMAT' : '拟议赛程'}</p>
      <h2>{en ? 'From entry to finals' : '从报名到决赛'}</h2>
    </div>
    <div className="bjStages">
      <div className="bjColumns" aria-hidden>
        <span>{en ? 'Stage' : '阶段'}</span>
        {topics.map(({ id, name }) => <span key={id}>{name[lang]}</span>)}
      </div>
      <ol>
        {schedule.map(([stage, ...tasks], i) => <li key={stage[0]}>
          <h3><span>0{i+1}</span> {stage[lang]}</h3>
          {tasks.map((task, j) => <p key={topics[j].id}><b>{topics[j].name[lang]}</b>{task[lang]}</p>)}
        </li>)}
      </ol>
    </div>
    <div className="bjRules">
      <details>
        <summary>{en ? 'How would a submission be checked?' : '如何准备参赛和复现材料？'}</summary>
        <p>{en ? 'The proposed starter kit includes units and coordinates, a glossary, example readers and a runnable baseline. Freeze the benchmark before entry. Finalists would provide code, model versions and execution logs so reviewers can repeat the test on sealed cases.' : '拟提供统一的单位和坐标说明、术语表、读取脚本及可运行的基线。赛前公布并固定评分脚本与权重。入围团队提供代码、模型版本和运行记录，由评审在封存工况下复现。'}</p>
      </details>
      <details>
        <summary>{en ? 'Which materials could be shared?' : '哪些成果可以公开？'}</summary>
        <p>{en ? 'The proposal separates review access from publication. Credit third-party software, models and data. Agree attribution and publication scope with rights holders before release. Teams working on patents or confidential results could request a delay or partial release.' : '复核与公开展示分开约定。团队应注明第三方软件、模型与数据来源；公开前与权利人确认授权范围和署名。涉及专利或未公开成果，拟允许申请延期或部分公开。'}</p>
      </details>
    </div>
  </section>;
}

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
          <p>{en ? 'Can you predict a plasma pulse, control it from start to finish, or design the machine itself? Three tracks are under discussion. Registration has not opened.' : '一次放电，能否提前算准、全程控稳？如果从头设计一座聚变堆，智能体又能做什么？北京赛拟设三道赛题，尚未开放报名。'}</p>
          <div className="shActions">
            <a className="shButton" href="#topics">{en ? 'Explore the challenges' : '查看三道赛题'}</a>
            <Link href={base}>{en ? 'Shanghai 2026' : '回看上海赛'}</Link>
          </div>
        </div>
        <figure className="bjPhoto">
          <img src="/images/beijing-challenge/hall.webp" width="1500" height="844" alt={en ? 'EXL-50U experimental hall' : '玄龙-50U 实验大厅'} fetchPriority="high" />
          <figcaption>EXL-50U <span>{en ? 'Experimental hall' : '实验大厅'}</span></figcaption>
        </figure>
      </div>
    </header>
    <Challenges lang={lang}/>
    <Format lang={lang}/>
    <section className="shInner shSection shSplit bjPartners" id="plan">
      <div id="o-value">
        <p className="shKicker" id="o-plan">BEIJING　/　{en ? 'PARTNERS' : '合作事项'}</p>
        <h2 id="value">{en ? 'What ENN Fusion could contribute' : '新奥聚变拟提供哪些支持？'}</h2>
        <p>{en ? 'Organizers would coordinate venues and awards. AI partners could provide compute and a contest platform. Fusion labs and companies could co-design tasks and review entries.' : '拟由组织方统筹场地与奖励，AI 企业提供统一算力和竞赛平台，聚变企业与科研院所联合出题、评审。'}</p>
        <p className="bjDraft">{en ? 'Organizers, dates, prizes, data access and machine time are unconfirmed. Registration is not open.' : '主办单位、赛期、奖金、数据授权和上机名额尚未确定，暂未开放报名。'}</p>
      </div>
      <dl className="bjMachines">
        <div>
          <dt>EXL-50U <span>{en ? 'Experiment' : '玄龙-50U · 实验'}</span></dt>
          <dd>{en ? 'With approval, compare submitted predictions against a new pulse and test controllers that pass safety review.' : '拟为模拟赛题提供放电数据和“先算后放”对照，并为通过安全复核的控制器申请上机验证。'}</dd>
        </div>
        <div>
          <dt>EHL-2 <span>{en ? 'Simulation' : '和龙-2 · 模拟'}</span></dt>
          <dd>{en ? 'Compare extrapolations and design choices against design-stage simulations, not experimental shots.' : '以设计阶段的模拟结果检验跨装置预测和工程方案。对照数据来自仿真，不是实机放电。'}</dd>
        </div>
        <div>
          <dt>EHL-3 <span>{en ? 'Design' : '和龙-3 · 设计'}</span></dt>
          <dd>{en ? 'Use permitted design constraints to define the open challenge and the live requirement change.' : '从获准公开的设计目标与约束中选取开放题目和决赛现场改题案例。'}</dd>
        </div>
      </dl>
    </section>
    <section className="shInner shSection shSplit bjReview" id="o-record">
      <div id="o-control">
        <p className="shKicker">SHANGHAI　/　AI4S 2026</p>
        <h2>{en ? 'What the Shanghai teams achieved' : '上海 AI 赛：从仿真到真机'}</h2>
        <p>{en ? 'ENN Fusion co-developed the plasma shape control task for the 4th World AI4S Prize. On EXL-50U the planned handover ran from 300 to 600 ms. Beijing proposes extending control to the full discharge.' : '新奥聚变参与第四届世界科学智能大赛聚变赛道出题，并在玄龙-50U 开展实机验证。上海赛实机实验计划由算法接管 300–600 ms，北京赛拟将控制任务扩展到整次放电。'}</p>
        <dl className="bjResults">{[
          [teams.length,'上机队伍','Teams'], [total,'实机放电','Shots'], [stable,'稳定控制','Stable'], [onTarget,'达到目标位形','On target'],
        ].map(([n,zh,label]) => <div key={zh}><dt>{en ? label : zh}</dt><dd>{n}</dd></div>)}</dl>
        <div className="shActions">
          <Link href={base}>{en ? 'Competition recap' : '上海赛事总览'}</Link>
          <Link href={base+'/experiment#teams'}>{en ? 'Browse by team' : '按队伍看实验'}</Link>
          <Link href={prototypeReplay(23959,400)}>{en ? '3D prototype · #23959 at 400 ms' : '数字样机 · #23959 / 400 ms'}</Link>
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
