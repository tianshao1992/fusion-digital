'use client';

import Link from 'next/link';
import { prototypeReplay, replay, teams } from '../competition';
import ControlArchitecture from './ControlArchitecture';
import Communication from './Communication';
import Training from './Training';
import ShotStudy from './ShotStudy';
import { CodeLinks, Next, useEnglish } from '../Shared';
import './experiment.css';

export default function Experiment() {
  const en = useEnglish();
  return <>
    <CodeLinks stage="experiment" />
    <ControlArchitecture en={en}/>
    <Training en={en}/>
    <Communication en={en}/>
    <ShotStudy en={en}/>
    <section className="shInner shSplit shSection">
      <div>
        <p className="shKicker">03.5　/　XPT　·　12.12</p>
        <h2>{en ? 'What changed in the second round?' : '第二轮，算法改了什么？'}</h2>
        <p>{en ? 'Dinghai Zhiwu revisited the inner radius during training. The HUST team shifted the outer boundary outwards. Follow the two moments marked in the experimental log to compare their shapes.' : '定海智物在第二轮训练中重点调整内边界 Rmin，华中科技大学团队则把外边界 Rmax 向外移。打开实验记录标出的两个时刻，对照观察等离子体边界的变化。'}</p>
        <div className="shActions">
          <Link href={replay(23974, 537)}>#23974 · 537 ms ↗</Link>
          <Link href={replay(23979, 555)}>#23979 · 555 ms ↗</Link>
        </div>
      </div>
      <figure>
        <img src="/images/beijing-challenge/team-hall.webp" width="960" height="720" loading="lazy" alt={en ? 'Participants in front of the control room display' : '参赛队员与控制大厅放电数据合影'} />
        <figcaption>EXL-50U　/　{en ? 'Experiment day' : '实验现场'}<span>2026.12</span></figcaption>
      </figure>
    </section>
    <section id="teams" className="shInner shSection shRoster">
      <p className="shKicker">TEAM INDEX　/　08</p>
      <h2>{en ? 'Select a shot' : '按队伍回看实验'}</h2>
      <div>{teams.map((team, i) => <article key={team.zh}>
        <small>0{i+1}</small>
        <h3>{en ? team.en : team.zh}</h3>
        <div>{team.shots.map(n => <span className="shShotPair" key={n}>
          <Link href={replay(n)}>#{n}</Link>
          <a href={prototypeReplay(n)} aria-label={(en ? 'Open in digital prototype' : '在数字样机中查看') + ' #' + n}>
            {en ? '3D' : '样机'} ↗
          </a>
        </span>)}</div>
      </article>)}</div>
    </section>
    <section id="zlink" className="shInner shSplit shSection shVideo" aria-labelledby="shZlinkTitle">
      <div>
        <p className="shKicker">ZLink　/　{en ? 'TEAM VIDEO' : '团队制作'}　·　05:56</p>
        <h2 id="shZlinkTitle">{en ? 'How ZLink tunes the plasma boundary' : 'ZLink 如何修正等离子体边界？'}</h2>
        <p>{en ? 'In this Mandarin video, the ZLink team breaks a reference trajectory into seven segments and shows how coil corrections affect the X-points, outer radius and remaining current margin.' : 'ZLink 团队把一条参考轨迹拆成七段，演示如何分配线圈修正量，观察 X 点与外边界的变化，并检查线圈电流还剩多少调节余量。'}</p>
      </div>
      <video controls playsInline preload="none" width="960" height="544" poster="/images/ai4s-2026/zlink-poster.webp"
        src="/media/ai4s-2026/zlink.mp4" aria-labelledby="shZlinkTitle" />
    </section>
    <section id="interview" className="shInner shSplit shSection shVideo">
      <video controls playsInline preload="none" poster="/images/beijing-challenge/lawyer-poster.webp"
        src="/media/beijing-challenge/lawyer.mp4" aria-label={en ? 'Interview with a competition participant in Mandarin' : '上海森岳律师事务所参赛者现场访谈'} />
      <div><p className="shKicker">FIELD NOTES　/　12.13</p>
        <h2>{en ? 'A lawyer at the controls' : '一位律师的上机经历'}</h2>
        <p>{en ? 'A lawyer from Shanghai Senyue worked with an AI agent to develop a control policy. Watch the on-site account in Mandarin or inspect the two discharges.' : '来自上海森岳律师事务所的参赛者借助智能体开发控制算法。听听他在现场的分享，再看看两炮实验中的电流和位形变化。'}</p>
        <div className="shActions">{teams[0].shots.map(n => <Link key={n} href={replay(n)}>#{n} ↗</Link>)}</div>
      </div>
    </section>
    <Next index={3} />
  </>;
}
