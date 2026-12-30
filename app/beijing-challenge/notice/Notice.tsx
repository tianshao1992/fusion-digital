'use client';

import Link from 'next/link';
import { useEnglish } from '../../challenges/ai4s-2026/Shared';
import { base as shanghai, stable, teams, total } from '../../challenges/ai4s-2026/competition';
import { ProblemArt } from '../Art';
import { folder, templates } from '../downloads';
import { Downloads, Next, Table } from '../Guide';
import { inquiry, label, ordinals, root, topics } from '../proposal';
import './notice.css';

// Web version of the draft notice. Published as a pre-announcement: the host authority,
// the registration channel and the committee contacts follow the official notice.
const facts = [
  ['3', '道赛题', 'Problems'],
  ['01.29', '题面发布', 'Briefs released'],
  ['03.01', '报名开放（拟）', 'Entry opens (planned)'],
  ['06.01', '决赛，至 6 月 15 日', 'Finals, to 15 June'],
  ['≤ 7', '每队人数', 'Per team'],
] as const;

const eligibility = [
  ['WHO', '面向谁', 'Who can enter', '公众、在校学生、科研人员和企业团队，个人或组队都可以。', 'The public, students, researchers and company teams, as individuals or in teams.'],
  ['TEAM', '团队规模', 'Team size', '每队不超过 7 人，含队长和指导老师。队长负责提交材料、对接组委会和确认成绩。', 'Up to seven people, including the captain and any advisor. The captain submits materials, liaises with the committee and confirms results.'],
  ['ADVISOR', '指导老师', 'Advisor', '在校学生团队可以邀请一名专家担任指导老师。', 'A student team may invite one expert as its advisor.'],
  ['INSTITUTION', '依托单位', 'Institutions', '以单位名义参赛的，由所在单位在授权书上盖章确认。报名前先确认成员、单位和合作方之间的成果权属与授权安排。', 'A team entering for an institution needs its stamped authorization. Settle ownership and licensing among members, institutions and partners before registering.'],
] as const;

// Task summaries of the draft notice; Problem 3 also names the coupled loops and the agent task.
const summaries = [
  ['利用 AI 智能体、计算模拟和代理模型完成聚变装置设计，提交三维模型、装置设计方案书和介绍视频。位形路线不限。', 'Design a fusion device with AI agents, simulation and surrogate models, and submit a 3D model, a design report and a video. Any confinement concept may enter.', '在线提交，专家评审', 'Online submission, expert review'],
  ['在“聚界”平台提交可执行程序，完成自由边界平衡求解，按精度、速度与泛化能力自动评测排名。', 'Upload an executable to the FusionNexus platform to solve free-boundary equilibria. It is scored automatically on accuracy, speed and generalization.', '平台自动评测，实时排名', 'Automatic judging, live ranking'],
  ['在同一批隐藏工况下闭环仿真，把电磁、密度和加热放在一起控制，考核目标跟踪、稳定控制与安全回退。决赛由智能体设计实验方案。', 'Closed-loop simulation on one hidden set, controlling field, density and heating together and judged on tracking, stability and safe fallback. In the finals an agent designs the experiment plan.', '闭环仿真定名次，实机另行验证', 'Ranked in simulation; machine trials separate'],
] as const;

const stages = [
  ['1 月 29 日前', 'By 29 Jan', '题面发布', 'Problem release', '发布赛题、参与指南和样例，公布参赛方式与任务清单。', 'Problem briefs, a participation guide and examples are published, with the entry process and task list.'],
  ['3 月 1 日至 4 月底', '1 Mar to end of Apr', '报名与提交', 'Entry and submission', '开放报名、组队、讲题与公榜，各赛题持续在线提交。', 'Registration, team building, briefings and leaderboards open, with rolling online submissions for every problem.'],
  ['5 月', 'May', '盲测与复核', 'Blind test and review', '锁定入围版本，开展盲测、第三方复核和必要的安全审查。', 'Finalist versions are locked for blind tests, independent review and any safety review required.'],
  ['6 月 1 日至 15 日', '1 to 15 Jun', '决赛与公示', 'Finals and results', '现场改题、案例演示、成绩公示、申诉与颁奖。', 'Live changes, demonstrations, published results, appeals and awards.'],
] as const;

const steps = [
  ['选题与组队', 'Choose and team up', '三道赛题任选其一或多题，确定队长和成员。', 'Pick one problem or several, and settle the captain and members.'],
  ['填写报名表', 'Fill in the entry form', '团队信息、成员名单、参赛赛题和参赛声明。', 'Team details, the member list, the problems entered and the entry declaration.'],
  ['单位授权', 'Institutional authorization', '依托单位参赛的，授权书须加盖单位公章；个人参赛不需要。', 'Teams entering for an institution need its stamped authorization. Individuals do not.'],
  ['提交报名', 'Submit', '通过报名通道提交。通道和截止时间随正式通知公布。', 'Submit through the registration channel. The channel and deadline come with the official notice.'],
  ['开始备赛', 'Start preparing', '领取题面、样例和基线，参加讲题与答疑。', 'Collect the briefs, examples and baselines, and join the briefings and Q&A.'],
] as const;

export default function Notice() {
  const en = useEnglish();
  const lang = en ? 1 : 0;
  const t = (zh: string, english: string) => en ? english : zh;
  const mail = 'mailto:' + inquiry + '?subject=' + encodeURIComponent(t('2027 AI4Fusion 挑战赛咨询', 'AI4Fusion Challenge 2027 inquiry'));
  return <>
    <header className="shHero ntHero">
      <div className="shInner">
        <div className="shLead">
          <p className="shKicker">{t('预通知', 'PRE-ANNOUNCEMENT')} · 2026.12</p>
          <h1>{en ? <>Global AI4Fusion<br/><em>Challenge 2027</em></> : <>聚智逐日<br/><em>AI4Fusion 2027</em></>}</h1>
          <p className="ntName">{t('2027 年“聚智逐日”全球 AI4Fusion 可控核聚变挑战赛', 'The “Juzhi Zhuri” Global AI4Fusion Controlled Fusion Challenge 2027')}</p>
          <p>{t('设计一台聚变装置，算准一帧磁平衡，运行一次实验。三道赛题向公众、在校学生、科研人员和企业团队开放。通过安全审查的控制算法，有机会在玄龙-50U 装置上验证。',
            'Design a fusion device, solve an equilibrium, run an experiment. Three problems are open to the public, students, researchers and company teams. Control algorithms that pass the safety review may be validated on the EXL-50U machine.')}</p>
          <dl className="shHosts">
            <div>
              <dt>{t('联合主办', 'Co-organizers')}</dt>
              <dd>{t('新奥聚变 · 瞬原科技', 'ENN Fusion · Shunyuan Technology')}</dd>
            </div>
            <div>
              <dt>{t('主办单位', 'Host')}</dt>
              <dd>{t('以正式通知为准', 'To be confirmed in the official notice')}</dd>
            </div>
          </dl>
          <div className="shActions">
            <a className="shButton" href="#register">{t('报名方式', 'How to enter')} <span aria-hidden>↓</span></a>
            <a href="#problems">{t('三道赛题', 'Three problems')}</a>
            <a href={mail}>{t('邮件咨询', 'Email us')} <span aria-hidden>↗</span></a>
          </div>
        </div>
        <div className="shGallery">
          <a href="#problems">
            <img src="/images/beijing-challenge/hall.webp" width="1500" height="844" alt={t('玄龙-50U 实验大厅', 'EXL-50U experimental hall')} fetchPriority="high" />
            <span>{t('新奥聚变 · 玄龙-50U', 'ENN Fusion · EXL-50U')}</span>
          </a>
          <Link href={root + '/control'}>
            <img src="/images/beijing-challenge/cam.webp" width="860" height="860" alt={t('装置内相机拍摄的等离子体辉光', 'In-vessel camera view of a glowing plasma')} />
            <span>{t('装置内的等离子体', 'Plasma in the vessel')}</span>
          </Link>
          <Link href={shanghai + '/experiment#teams'}>
            <img src="/images/beijing-challenge/group.webp" width="1600" height="1068" alt={t('2026 年参赛队员在玄龙-50U 控制大厅合影', 'The 2026 teams in the EXL-50U control room')} />
            <span>{t('2026 年上机队伍', 'On-machine teams, 2026')}</span>
          </Link>
        </div>
      </div>
    </header>
    <dl className="shStats shInner ntFacts">
      {facts.map(([value, zh, label]) => <div key={zh}><dt>{en ? label : zh}</dt><dd>{value}</dd></div>)}
    </dl>

    <section className="shInner shSection shSplit bjGuide" id="organizers">
      <div>
        <p className="shKicker">{t('一', '01')}　/　{t('赛事组织', 'ORGANIZATION')}</p>
        <h2>{t('把聚变研发的真问题交给你', 'Real fusion problems, open to you')}</h2>
        <p>{t('为推动聚变能研发中装置设计、计算模拟与实验运行等方向的交流协作，吸引公众、在校学生、科研人员和企业团队参与创新实践，拟举办 2027 年“聚智逐日”全球 AI4Fusion 可控核聚变挑战赛。现将有关事项预通知如下。',
          'To promote exchange and collaboration in device design, simulation and experiment operation for fusion energy, and to draw the public, students, researchers and company teams into hands-on innovation, the Global AI4Fusion Controlled Fusion Challenge 2027 is being prepared. Its Chinese name, Juzhi Zhuri, means gathering minds to chase the sun. This page announces the arrangements in advance.')}</p>
        <p className="bjDraft">{t('本页为预通知，以主办方正式文件为准。报名尚未开放。', 'This page is a pre-announcement. The organizers’ official notice prevails, and registration is not open yet.')}</p>
      </div>
      <dl className="bjMachines">
        <div>
          <dt>HOST <span>{t('主办单位', 'Host')}</span></dt>
          <dd>{t('以正式通知为准。', 'To be confirmed in the official notice.')}</dd>
        </div>
        <div>
          <dt>CO-ORGANIZERS <span>{t('联合主办', 'Co-organizers')}</span></dt>
          <dd>{t('新奥聚变、瞬原科技。赛题一、二由瞬原科技牵头，赛题三由新奥聚变牵头。', 'ENN Fusion and Shunyuan Technology. Shunyuan leads Problems 1 and 2, and ENN Fusion leads Problem 3.')}</dd>
        </div>
        <div>
          <dt>THEME <span>{t('赛事主题', 'Theme')}</span></dt>
          <dd>{t('聚智逐日。', 'Juzhi Zhuri: gathering minds to chase the sun.')}</dd>
        </div>
      </dl>
    </section>

    <section className="shInner shSection bjGuide" id="eligibility">
      <div>
        <p className="shKicker">{t('二', '02')}　/　{t('参赛对象与组队要求', 'ELIGIBILITY AND TEAMS')}</p>
        <h2>{t('谁可以参加', 'Who can take part')}</h2>
      </div>
      <dl className="ntTiles">
        {eligibility.map(([code, zh, label, body, english]) => <div key={code}>
          <dt>{code}</dt>
          <dd><b>{en ? label : zh}</b>{en ? english : body}</dd>
        </div>)}
      </dl>
    </section>

    <section className="shInner shSection bjGuide" id="problems">
      <div>
        <p className="shKicker">{t('三', '03')}　/　{t('赛题设置', 'PROBLEMS')}</p>
        <h2>{t('三道赛题，任选一题或多题', 'Three problems: enter one or several')}</h2>
        <p>{t('各题独立报名、独立评奖。每道赛题都有一页详细设计，写明任务、提交材料和评分办法。', 'Each problem has its own registration and awards, and its own guide to the task, deliverables and scoring.')}</p>
      </div>
      <div className="ntCards">
        {topics.map(({ id, path, name, title }, i) => <article key={id} className="ntCard">
          <ProblemArt index={i} en={en} tag={ordinals[i][lang] + ' / ' + label(i, lang)} />
          <div>
            <small>{ordinals[i][lang]}　/　{label(i, lang)}</small>
            <h3>{name[lang]}</h3>
            <p className="ntOfficial">{title[lang]}</p>
            <p>{summaries[i][lang]}</p>
            <p className="ntJudge">{summaries[i][lang + 2]}</p>
            <Link className="bjLink" href={root + path}>{en ? ordinals[i][1] + ' in detail' : '查看' + ordinals[i][0] + '详细设计'} <span aria-hidden>→</span></Link>
          </div>
        </article>)}
      </div>
    </section>

    <section className="shInner shSection bjGuide" id="schedule">
      <div>
        <p className="shKicker">{t('四', '04')}　/　{t('赛程安排', 'SCHEDULE')} · 2027</p>
        <h2>{t('从题面发布到决赛', 'From problem release to finals')}</h2>
      </div>
      <ol className="ntTimeline">
        {stages.map(([date, dateEn, zh, label, body, english]) => <li key={zh}>
          <time>{en ? dateEn : date}</time>
          <b>{en ? label : zh}</b>
          <p>{en ? english : body}</p>
        </li>)}
      </ol>
      <div>
        <p>{t('各赛题初赛、复赛的具体节点以赛事公告及平台通知为准。', 'The exact dates of each problem’s rounds follow the contest announcements and platform notices.')}</p>
      </div>
    </section>

    <section className="shInner shSection shSplit ntRecord" id="record">
      <figure>
        <img src="/images/beijing-challenge/shot-23959.webp" width="1200" height="900" loading="lazy" alt={t('一位参赛选手站在控制大厅大屏前，指向 #23959 炮的放电波形', 'A contestant in the control room pointing at the waveform of shot 23959')} />
        <figcaption>EXL-50U <span>2026.12.12 · #23959</span></figcaption>
      </figure>
      <div>
        <p className="shKicker">2026　/　{t('上届回顾', 'LAST SEASON')}</p>
        <h2>{t('去年，算法从仿真走上了真机', 'Last year, algorithms went from simulation to the machine')}</h2>
        <p>{en
          ? <>In the fusion track of the 4th World AI4S Prize, which ENN Fusion helped design, {teams.length} teams ran {total} shots on EXL-50U and {stable} of them held stable control. One entrant was a lawyer who built his controller with an AI agent.</>
          : <>在新奥聚变参与出题的第四届世界科学智能大赛可控核聚变赛道，{teams.length} 支队伍在玄龙-50U 上完成 {total} 炮实验，其中 {stable} 炮实现稳定控制。参赛者里还有一位借助智能体写出控制算法的律师。</>}</p>
        <div className="bjRefs">
          <Link href={shanghai}>{t('上海赛事总览', 'Shanghai recap')} →</Link>
          <Link href={shanghai + '/data'}>{en ? `Replay the ${total} shots` : `回看 ${total} 炮实验`} →</Link>
          <Link href={shanghai + '/experiment#interview'}>{t('一位律师的上机经历', 'A lawyer on the machine')} →</Link>
        </div>
      </div>
    </section>

    <section className="ntBand" id="register">
      <div className="shInner shSplit">
        <div>
          <p className="shKicker">{t('五', '05')}　/　{t('报名方式', 'HOW TO ENTER')}</p>
          <h2>{t('报名拟于 3 月 1 日开放', 'Entry is planned to open on 1 March')}</h2>
          <p>{t('报名通道和截止时间随正式通知公布。参赛团队须按要求填写赛事报名表；依托单位参赛的，一并提交加盖单位公章的授权书。现在可以先选题、组队，下载报名表模板，读一读三道赛题的详细设计。',
            'The registration channel and deadline will come with the official notice. Teams fill in the entry form, and those entering for an institution add its stamped authorization. For now, pick a problem, form a team, download the entry form template and read the three guides.')}</p>
          <div className="shActions">
            <a className="shButton" href={folder + templates[0].file} download={templates[0].save}>{t('下载报名表模板', 'Download the entry form')} <span aria-hidden>↓</span></a>
            <a href={mail}>{t('邮件咨询', 'Email us')} <span aria-hidden>↗</span></a>
            <a href="#templates">{t('全部模板', 'All templates')}</a>
          </div>
        </div>
        <ol className="bjSteps">
          {steps.map(([zh, label, body, english]) => <li key={zh}><b>{en ? label : zh}</b>{en ? english : body}</li>)}
        </ol>
      </div>
    </section>

    <section className="shInner shSection bjGuide" id="submission">
      <div>
        <p className="shKicker">{t('六', '06')}　/　{t('作品提交方式', 'SUBMISSION')}</p>
        <h2>{t('三道赛题分别怎么交', 'How each problem is submitted')}</h2>
      </div>
      <Table
        head={[t('赛题', 'Problem'), t('提交内容', 'What to submit'), t('提交平台', 'Where')]}
        rows={[
          [t('赛题一　装置设计', 'Problem 1 Design'), t('三维设计图（dwg、glb、gltf、three.js 工程、json 或 stl）、装置设计方案书（PDF 终稿与可编辑原文）；复赛补交 30 秒至 3 分钟的装置介绍视频。', 'A 3D model (dwg, glb, gltf, three.js project, json or stl) and a design report (final PDF plus editable source). The semifinal adds a 30-second to 3-minute video.'), t('比赛系统，待公布', 'Contest system, to be announced')],
          [t('赛题二　计算模拟', 'Problem 2 Simulation'), t('可执行程序、源代码、模型权重（如有）、依赖清单与运行说明。', 'An executable, source code, any model weights, a dependency list and run notes.'), t('“聚界”平台', 'FusionNexus platform')],
          [t('赛题三　实验运行', 'Problem 3 Operation'), t('容器化的闭环控制器、源代码与技术报告；决赛另交生成放电方案的智能体。以赛题三指南为准。', 'A containerized closed-loop controller, source code and a technical report; finalists add the agent that generates pulse plans. The Problem 3 guide prevails.'), t('待公布', 'To be announced')],
        ]} />
      <div>
        <p>{t('材料命名、格式与版本要求详见各赛题的详细设计和模板文件。', 'Naming, format and version requirements are given in each problem guide and its templates.')}</p>
      </div>
      <div id="templates">
        <h3>{t('配套模板下载', 'Templates to download')}</h3>
        <Downloads en={en} />
      </div>
    </section>

    <section className="shInner shSection shSplit bjGuide" id="contact">
      <div>
        <p className="shKicker">{t('七', '07')}　/　{t('联系方式', 'CONTACT')}</p>
        <h2>{t('有问题，写信来', 'Questions? Write to us')}</h2>
        <p>{t('赛题、数据和报名方面的问题，可以先发邮件咨询。组委会联系人、电话和通讯地址随正式通知公布。', 'For questions about the problems, data or registration, email us for now. The committee’s contact person, phone number and postal address will come with the official notice.')}</p>
        <div className="shActions">
          <a className="shButton" href={mail}>{inquiry} <span aria-hidden>↗</span></a>
        </div>
      </div>
      <div className="ntSign">
        <p>{t('新奥聚变', 'ENN Fusion')}</p>
        <p>{t('瞬原科技', 'Shunyuan Technology')}</p>
        <p><time dateTime="2026-12">{t('2026 年 12 月', 'December 2026')}</time> · {t('预通知', 'Pre-announcement')}</p>
        <small>{t('主办单位以正式通知为准。', 'The host will be confirmed in the official notice.')}</small>
      </div>
    </section>
    <Next index={0} />
  </>;
}
