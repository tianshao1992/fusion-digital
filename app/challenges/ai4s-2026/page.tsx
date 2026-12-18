'use client';

import Link from 'next/link';
import { base, onTarget, stable, teams, total, sources } from './competition';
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
      <span>EXL-50U · {en ? 'Inside the hall' : '玄龙实机'} <small>© ENN Research</small></span>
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
      <div className="shInner">
        <div className="shLead">
          <p className="shKicker">{en ? '4th World AI4S Prize · Fusion' : '第四届世界科学智能大赛 · 可控核聚变赛道'}</p>
          <h1>{en ? <>Can your code<br/><em>shape plasma?</em></> : <>用代码驾驭<br/><em>高温等离子体</em></>}</h1>
          <p>{en ? 'Every millisecond, your algorithm sets 12 coil voltages. Can it keep the plasma in position while changing its shape?' : '每隔一毫秒，算法就要调节 12 路线圈电压。怎样让等离子体稳在指定位置，还能按要求改变形状？'}</p>
          <p>{en ? 'Lawyers, students and engineers took on the challenge. Eight teams ran 23 shots on EXL-50U. Of the 18 stable shots, 16 reached the target shape.' : '律师、学生和工程师都来应战。8 支队伍在玄龙-50U 完成 23 炮实验。18 炮实现稳定控制，其中 16 炮达到目标位形。'}</p>
          <div className="shActions">
            <Link className="shButton" href={base + '/data'}>{en ? 'Replay 23 shots' : '回看 23 炮实验'} <span aria-hidden>→</span></Link>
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
        <p>{en ? 'Fudan University and the Shanghai Academy of AI for Science opened the competition to individuals and teams of up to three. ENN Fusion helped set the plasma control challenge, with a prize pool of RMB 200,000.' : '上海科学智能研究院与复旦大学联合主办，新奥聚变参与出题。可控核聚变赛道面向各行业开放，1 至 3 人即可组队，赛道奖金池为 20 万元。'}</p>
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
