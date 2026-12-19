'use client';

import Link from 'next/link';
import { base, onTarget, prototypeReplay, stable, teams, total, sources } from './competition';
import Participants from './Participants';
import { CodeLinks, Next, Reading, useEnglish } from './Shared';

const dates = [
  ['04.02', '报名与初赛开始', 'Registration and preliminary round', sources.start[4]],
  ['06.05', '算法复赛启动', 'Semifinal opens', sources.qualifier[4]],
  ['07.17–18', '上海决赛与颁奖', 'Finals and awards', sources.finals[4]],
  ['12.11–13', '玄龙-50U 实机验证', 'EXL-50U experiments', base + '/experiment'],
];

function EventGallery({ en }: { en: boolean }) {
  return <div className="shGallery">
    <Link href={base + '/experiment'}>
      <img src="/photos/exl50u-device.jpg" alt={en ? 'The EXL-50U tokamak at ENN' : '新奥玄龙-50U 球形托卡马克实景'} width="1300" height="678" fetchPriority="high" />
      <span>{en ? 'ENN Fusion · EXL-50U' : '新奥聚变 · 玄龙-50U'} <small>© ENN Research</small></span>
    </Link>
    <Link href={base + '/algorithm#awards'}>
      <img src="/images/beijing-challenge/award.webp" width="1100" height="734" alt={en ? 'The winning teams on stage in Shanghai' : '上海，获奖队伍登上颁奖台'} />
      <span>WAIC · {en ? 'Awards' : '上海颁奖'}</span>
    </Link>
    <Link href={base + '/experiment#teams'}>
      <img src="/images/beijing-challenge/group.webp" width="1600" height="1068" alt={en ? 'Participants in the EXL-50U control room' : '参赛队员在玄龙-50U 控制大厅合影'} />
      <span>{en ? 'On-site teams' : '上机实验 · 合照'}</span>
    </Link>
  </div>;
}

export default function Overview() {
  const en = useEnglish();
  return <>
    <header className="shHero">
      <div className="shInner shEdition">
        <div className="shLead">
          <p className="shKicker">{en ? '4th World AI4S Prize · Fusion' : '第四届世界科学智能大赛 · 可控核聚变赛道'}</p>
          <h1>{en ? <>Can AI control<br/><em>hot plasma?</em></> : <>用 AI 驾驭<br/><em>高温等离子体</em></>}</h1>
          <p>{en ? 'In simulation, AI sets 12 coil voltages every millisecond. Can it reshape the plasma while keeping it in position?' : '仿真中，AI 每毫秒调节 12 路线圈电压。怎样稳住等离子体的位置，同时改变它的形状？'}</p>
          <dl className="shHosts">
            <div>
              <dt>{en ? 'Organizers' : '联合主办'}</dt>
              <dd><a href="https://alumni.fudan.edu.cn/d4/ab/c14607a775339/page.htm" target="_blank" rel="noreferrer">
                {en ? 'Fudan University and Shanghai Academy of AI for Science' : '复旦大学、上海科学智能研究院'} <span aria-hidden>↗</span>
              </a></dd>
            </div>
            <div>
              <dt>{en ? 'Track partner' : '赛道协办'}</dt>
              <dd>
                <a href="https://www.ennresearch.com/" target="_blank" rel="noreferrer">
                  {en ? 'ENN Science and Technology Development Co., Ltd.' : '新奥科技发展有限公司'} <span aria-hidden>↗</span>
                </a>
                <p>{en
                  ? <>The <strong>ENN Fusion</strong> team helped design the challenge, provided the simulator and hosted {teams.length} teams for {total} shots on EXL-50U.</>
                  : <><strong>新奥聚变</strong>团队参与出题，提供仿真平台，并组织 {teams.length} 支队伍在玄龙-50U 上完成 {total} 炮实验。</>}</p>
              </dd>
            </div>
          </dl>
          <div className="shActions">
            <Link className="shButton" href={base + '/data'}>{en ? `Replay ${total} shots` : `回看 ${total} 炮实验`} <span aria-hidden>→</span></Link>
            <a href={prototypeReplay(23959, 400)}>{en ? '3D prototype' : '数字样机'} · #23959 ↗</a>
            <a href={sources.task[4]} target="_blank" rel="noreferrer">{en ? 'Official brief' : '大赛官网 · 赛题'} <span aria-hidden>↗</span></a>
          </div>
        </div>
        <EventGallery en={en} />
      </div>
    </header>
    <CodeLinks />
    <dl className="shStats shInner">
      {[
        ['1,148', '赛道报名队伍', 'Team registrations'],
        [teams.length, '上机队伍', 'Teams on machine'],
        [total, '实机放电', 'Discharges'],
        [stable, '稳定控制', 'Stable shots'],
        [onTarget, '达到目标位形', 'On target'],
      ].map(([value, zh, label]) => <div key={zh}><dt>{en ? label : zh}</dt><dd>{value}</dd></div>)}
    </dl>
    <section className="shInner shSection shMilestones">
      <div>
        <p className="shKicker">2026　/　SHANGHAI</p>
        <h2>{en ? 'The season' : '赛程回顾'}</h2>
        <p>{en ? 'Students, engineers and lawyers competed individually or in teams of up to three for a share of RMB 200,000. After the Shanghai finals in July, selected teams tested their algorithms on EXL-50U in December.' : '学生、工程师、律师都来应战。参赛者可单人报名或组队参赛，每队最多 3 人，赛道奖金池为 20 万元。7 月上海决赛后，部分队伍在 12 月把算法从仿真平台带进了玄龙-50U 控制大厅。'}</p>
        <ol>{dates.map(([date, zh, label, href], i) => <li key={date}>
          <a href={href} target={i < 3 ? '_blank' : undefined} rel="noreferrer"><time>{date}</time>{en ? label : zh}<span aria-hidden>{i < 3 ? '↗' : '→'}</span></a>
        </li>)}</ol>
        <Link className="shExternal" href={base + '/experiment#interview'}>{en ? 'Watch: how a lawyer built a controller' : '现场访谈：律师如何写出聚变控制算法？'} →</Link>
      </div>
      <Participants en={en} />
    </section>
    <Reading items={['task', 'start', 'finals']} />
    <Next index={1} />
  </>;
}
