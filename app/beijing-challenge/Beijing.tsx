'use client';

import Link from 'next/link';
import { useEnglish } from '../challenges/ai4s-2026/Shared';
import { base, onTarget, prototypeReplay, replay, stable, teams, total } from '../challenges/ai4s-2026/competition';
import { Table, Weights } from './Guide';
import { label, ordinals, root, schedule, topics } from './proposal';

function Challenges({ lang }: { lang: 0 | 1 }) {
  const en = lang === 1;
  return <section className="shInner shSection bjTopics" id="topics">
    <div id="o-topics">
      <p className="shKicker" id="detail">BEIJING　/　{en ? 'CHALLENGES' : '拟议赛题'}</p>
      <h2 id="loop">{en ? 'Design, simulation and operation' : '设计、模拟与运行'}</h2>
      <p>{en ? 'Design defines the machine. Simulation gives experiments a place to rehearse. Operation shows whether a pulse runs to plan. Enter one problem or several.' : '装置设计回答要建什么，计算模拟给实验提供演练环境，实验运行检验一次放电能否按方案走完。三题可任选其一，也可参加多题。'}</p>
    </div>
    <nav className="bjIndex" aria-label={en ? 'Jump to a challenge' : '赛题索引'}>
      {topics.map(({ id }, i) => <a key={id} href={'#' + id}>
        <span>{ordinals[i][lang]}</span>{label(i, lang)}<span aria-hidden>↓</span>
      </a>)}
    </nav>
    {topics.map(({ id, path, image: [file, width, height], alt, caption, kind, name, title, question, steps, submission, review, basis, criteria }, i) =>
      <article key={id} className="bjTrack" id={id}>
        <div>
          <p className="shKicker">{ordinals[i][lang]}　/　{label(i, lang)}</p>
          <h3>{name[lang]}</h3>
          <p className="bjOfficial">{title[lang]} · {kind[lang]}</p>
          <p className="bjQuestion">{question[lang]}</p>
          <ol>
            {steps.map(([zh, english]) => <li key={zh}>{en ? english : zh}</li>)}
          </ol>
          <dl className="bjEvidence">
            <div><dt>{en ? 'Submit' : '提交内容'}</dt><dd>{submission[lang]}</dd></div>
            <div><dt>{en ? 'Verify' : '如何验证'}</dt><dd>{review[lang]}</dd></div>
          </dl>
          <Link className="bjLink" href={root + path}>{en ? ordinals[i][1] + ' in detail' : '查看' + ordinals[i][0] + '详细设计'} <span aria-hidden>→</span></Link>
        </div>
        <div className="bjVisual">
          <figure>
            <img src={'/images/beijing-challenge/'+file+'.webp'} width={width} height={height} loading="lazy" alt={alt[lang]}/>
            <figcaption>{caption[lang]}</figcaption>
          </figure>
          <h4>{en ? 'Proposed scoring weights' : '建议评分权重'} <small>{basis[lang]}</small></h4>
          <Weights items={criteria} en={en}/>
        </div>
      </article>)}
  </section>;
}

function Format({ lang }: { lang: 0 | 1 }) {
  const en = lang === 1;
  return <section className="shInner shSection bjSchedule" id="how">
    <div id="o-how">
      <p className="shKicker">BEIJING　/　{en ? 'FORMAT' : '拟议赛程'} · 2027</p>
      <h2>{en ? 'From problem release to finals' : '从题面发布到决赛'}</h2>
    </div>
    <div className="bjStages">
      <div className="bjColumns" aria-hidden>
        <span>{en ? 'Stage' : '阶段'}</span>
        {topics.map(({ id }, i) => <span key={id}>{label(i, lang)}</span>)}
      </div>
      <ol>
        {schedule.map(([stage, date, ...tasks], i) => <li key={stage[0]}>
          <h3><span>0{i+1}</span> {stage[lang]} <time>{date[lang]}</time></h3>
          {tasks.map((task, j) => <p key={topics[j].id}><b>{label(j, lang)}</b>{task[lang]}</p>)}
        </li>)}
      </ol>
    </div>
    <div className="bjRules">
      <details>
        <summary>{en ? 'Who can enter?' : '谁可以参赛？'}</summary>
        <p>{en ? 'The draft opens entry to the public, students, researchers and company teams, as individuals or in teams of up to seven, including the captain and any advisor. Student teams may invite one expert advisor. Each problem has its own registration and awards, and a team may enter more than one. A team entering for an institution needs its stamped authorization.' : '拟面向公众、在校学生、科研人员和企业团队，可个人或组队报名。每队不超过 7 人（含队长和指导老师），学生团队可邀请一名专家指导。三道赛题独立报名、独立评奖，可参加多题。依托单位参赛的，由单位在授权书上盖章确认。'}</p>
      </details>
      <details>
        <summary>{en ? 'How would a submission be checked?' : '如何准备参赛和复现材料？'}</summary>
        <p>{en ? 'The starter kits would include units and coordinates, a glossary, example readers and a runnable baseline. Scoring programs are trialled in February and frozen before entry opens. Finalists provide code, model versions and execution logs so reviewers can repeat the tests on sealed cases.' : '拟提供统一的单位和坐标说明、术语表、读取脚本及可运行的基线。评分程序在 2 月试评，报名开放前冻结。入围团队提供代码、模型版本和运行记录，由评审在封存工况下复现。'}</p>
      </details>
      <details>
        <summary>{en ? 'Who owns the work, and what is published?' : '成果归谁，哪些会公开？'}</summary>
        <p>{en ? 'Intellectual property stays with the entrants or other rightful owners. Registering, submitting or winning does not transfer it. Review materials are opened only to authorized reviewers, for review and appeals. The draft would publish the list of winners, abstracts and display materials cleared by their owners. Open-sourcing is encouraged and does not affect technical scores. Teams with patents, trade secrets or unpublished research may request a delay, redaction or partial release.' : '参赛成果的知识产权归参赛者或相关合法权利人所有，不因报名、提交或获奖而转移。复核材料只在评审、复核和申诉所需范围内向获准人员开放。拟公开获奖名单、作品摘要和经权利人确认的展示材料。鼓励开源，未开源不影响技术评分。涉及专利、商业秘密或未公开研究的，可申请延期、脱敏或部分公开。'}</p>
        <Table
          head={[en ? 'Problem' : '赛题', en ? 'Shown with permission' : '经授权可展示', en ? 'Not published by default' : '默认不随获奖结果公开']}
          rows={[
            [label(0, lang), en ? 'Summary, model demonstration and design rationale' : '作品简介、模型演示与设计依据摘要', en ? 'Editable project files and restricted third-party material' : '可编辑工程、第三方受限素材'],
            [label(1, lang), en ? 'Method outline, range of validity and itemized scores' : '方法概述、适用范围与分项成绩', en ? 'Private code, weights and restricted experimental inputs' : '私有代码、权重、受限实验输入'],
            [label(2, lang), en ? 'Simulation performance and approved validation findings' : '仿真表现及经过审批的验证结论', en ? 'Machine interfaces, raw records and restricted data' : '装置内部接口、原始记录和受限数据'],
          ]} />
      </details>
    </div>
  </section>;
}

export default function Beijing() {
  const en = useEnglish();
  const lang = en ? 1 : 0;
  return <>
    <header className="shHero" id="o-why">
      <div className="shInner">
        <div className="shLead" id="why">
          <p className="shKicker">{en ? 'Discussion draft' : '赛事讨论稿'} · 2026.12</p>
          <h1>{en ? <>Beijing<br/><em>AI × Fusion</em><br/>Challenge 2027</> : <>2027 北京 AI 与<br/><em>聚变挑战赛</em></>}</h1>
          <p>{en ? 'Design a machine, solve an equilibrium, run an experiment. Three independent problems cover device design, simulation and experiment operation. Problem briefs are planned for late January 2027. Registration has not opened.' : '设计一台装置，算准一帧磁平衡，运行一次实验。三道赛题分别面向装置设计、计算模拟和实验运行，各题独立报名、独立评奖。题面拟于 2027 年 1 月底发布，尚未开放报名。'}</p>
          <dl className="shHosts">
            <div>
              <dt>{en ? 'Working title' : '拟定名称'}</dt>
              <dd>{en ? '“Juzhi Zhuri” Global AI4Fusion Challenge 2027' : '2027 年“聚智逐日”全球 AI4Fusion 可控核聚变挑战赛'}</dd>
            </div>
            <div>
              <dt>{en ? 'Problem leads' : '牵头出题'}</dt>
              <dd>{en ? <>Shunyuan Technology <span>Problems 1 and 2</span> · ENN Fusion <span>Problem 3</span></> : <>瞬原科技 <span>赛题一、二</span> · 新奥聚变 <span>赛题三</span></>}</dd>
            </div>
          </dl>
          <div className="shActions">
            <a className="shButton" href="#topics">{en ? 'Explore the challenges' : '查看三道赛题'}</a>
            <Link href={root + '/notice'}>{en ? 'Call for entries' : '参赛通知与报名'}</Link>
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
        <p>{en ? 'Shunyuan Technology leads Problems 1 and 2, using the device library and online judging of its FusionNexus platform. ENN Fusion leads Problem 3, built on the EXL-50U simulator and experimental data, and supports the other two with data, design constraints and reviewers.' : '赛题一、二由瞬原科技牵头，依托“聚界”平台的装置库和在线评测。赛题三由新奥聚变牵头，以玄龙-50U 的仿真环境和实验数据为基础；新奥聚变同时为另外两题提供数据、设计约束和评审专家。'}</p>
        <p className="bjDraft">{en ? 'Organizers, prizes, data access and machine time are not confirmed. Dates are those of the draft plan; the official notice prevails. Registration is not open.' : '主办单位、奖金、数据授权和上机名额尚未确定。赛程为方案稿拟定日期，以正式通知为准。暂未开放报名。'}</p>
      </div>
      <dl className="bjMachines">
        <div>
          <dt>EXL-50U <span>{en ? 'Experiment' : '玄龙-50U · 实验'}</span></dt>
          <dd>{en ? 'For Problem 2: device files, public cases and comparisons against sealed predictions. For Problem 3: the simulator, past discharge data and, after safety review, validation on the machine.' : '为赛题二提供装置文件、公开算例和“先算后放”的实验对照；为赛题三提供仿真环境和历史放电数据，并为通过安全审查的控制器组织实机验证。'}</dd>
        </div>
        <div>
          <dt>EHL-2 <span>{en ? 'Simulation' : '和龙-2 · 模拟'}</span></dt>
          <dd>{en ? 'Check cross-machine equilibrium solving and design choices against design-stage simulations, not experimental shots.' : '以设计阶段的模拟结果检验跨装置的平衡求解和工程方案。对照数据来自仿真，不是实机放电。'}</dd>
        </div>
        <div>
          <dt>EHL-3 <span>{en ? 'Design' : '和龙-3 · 设计'}</span></dt>
          <dd>{en ? 'Permitted design targets and constraints supply the live requirement changes for Problem 1. Physics and engineering experts join the review.' : '从获准公开的设计目标与约束中，选取赛题一的现场改题案例，并邀请物理与工程专家参与评审。'}</dd>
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
  </>;
}
