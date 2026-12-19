'use client';

import Link from 'next/link';
import { codeFile, prototypeReplay, replay, teams, stable, onTarget, total } from '../competition';
import { fluxColors, fluxLevels } from '../data/FluxContours';
import ControlArchitecture from './ControlArchitecture';
import ShotStudy from './ShotStudy';
import { CodeLinks, Next, useEnglish } from '../Shared';
import './experiment.css';

export default function Experiment() {
  const en = useEnglish();
  return <>
    <CodeLinks stage="experiment" />
    <section className="shInner shSplit shSection shOpening">
      <div>
        <p className="shKicker">03　/　EXL-50U　·　2026.12.11–13</p>
        <h1>{en ? <>From simulation<br/><em>to a real discharge</em></> : <>从仿真到真机<br/><em>检验控制策略</em></>}</h1>
        <p>{en ? 'Can a controller trained in simulation handle real sensor noise, power supply lag and a different starting plasma? Eight teams tested their policies in 23 discharges on EXL-50U on December 12.' : '仿真中学到的策略能否适应真实的测量噪声、电源延迟和初始位形差异？12 月 12 日，8 支队伍在玄龙-50U 完成 23 炮实验。'}</p>
        <p>{en ? 'The planned control window was 300–600 ms. Of 11 conventional divertor and 12 X-point target (XPT) attempts, two held the current stable but missed the XPT geometry.' : '计划接管窗口为 300–600 ms。11 炮挑战常规偏滤器，12 炮挑战 X 点靶位形（XPT）。其中两炮电流稳定，却没能形成目标 XPT。'}</p>
        <dl className="shLogMetrics">
          <div><dt>{en ? 'Stable' : '稳定控制'}</dt><dd>{stable} / {total}</dd></div>
          <div><dt>{en ? 'On target' : '达到目标位形'}</dt><dd>{onTarget} / {total}</dd></div>
        </dl>
        <Link className="shExternal" href="#teams">{en ? 'Find a team or shot' : '按队伍查找实验炮次'} ↓</Link>
      </div>
      <figure>
        <Link href={replay(23959)}><img src="/images/beijing-challenge/shot-23959.webp" width="1200" height="900" alt={en ? 'Open shot 23959 shown on the control room display' : '回看控制大厅大屏上的 #23959 炮'} /></Link>
        <figcaption>EXL-50U　/　#23959<span>2026.12.12　10:26</span></figcaption>
      </figure>
    </section>
    <section className="shInner shSplit shSection shScience">
      <div>
        <p className="shKicker">03.1　/　{en ? 'MAGNETIC GEOMETRY' : '物理问题'}</p>
        <h2>{en ? 'Stable current, different shapes' : '电流稳定，位形就对了吗？'}</h2>
        <p>{en ? 'The same plasma current can coexist with different magnetic boundaries. Inspect the radial extent, vertical position and elongation. For XPT, check the secondary X-point and the magnetic flux there as well.' : '同一个电流值可以对应不同的等离子体边界。判断形状要看内外半径、垂直位置和拉长比。要判断 XPT，还得看次级 X 点的位置和那里的磁通。'}</p>
        <p>{en ? 'The experiment team classified the shots. An EFIT contour is an offline reconstruction, not a measurement of target heat flux or proof that XPT persisted.' : '上方统计来自实验团队记录。离线 EFIT 截面能展示当时的磁面结构，单帧不能说明 XPT 维持多久，也不能量出靶板热流。'}</p>
      </div>
      <div className="shFluxNote">
        <h3>{en ? 'Reading an EFIT cross-section' : '怎样读 EFIT 截面'}</h3>
        <div className="shEquation">
          <math display="block" aria-label={en ? 'Poloidal flux normalized between the axis and boundary.' : '归一化磁通等于磁通减磁轴磁通，除以边界磁通与磁轴磁通之差。'}>
            <msub><mi>ψ</mi><mi>N</mi></msub><mo>=</mo>
            <mfrac>
              <mrow><mi>ψ</mi><mo>−</mo><msub><mi>ψ</mi><mi>axis</mi></msub></mrow>
              <mrow><msub><mi>ψ</mi><mi>edge</mi></msub><mo>−</mo><msub><mi>ψ</mi><mi>axis</mi></msub></mrow>
            </mfrac>
          </math>
        </div>
        <p>{en ? 'Flux is zero at the magnetic axis and one at the boundary. The six colors mark flux levels, with orange at one. The EXL-50U limiter outline gives a sense of scale.' : '以磁轴为零点、边界为 1。六种颜色对应六级磁通，橙线表示边界磁通。图中叠加玄龙-50U 限制器轮廓，便于对照尺寸。'}</p>
        <div className="shContourKey">{fluxLevels.map((level,i)=><span key={level} style={{color:fluxColors[i]}}>{level}</span>)}</div>
      </div>
    </section>
    <ControlArchitecture en={en}/>
    <ShotStudy en={en}/>
    <section className="shInner shSplit shSection shScience">
      <div>
        <p className="shKicker">03.3　/　{en ? 'GENERALIZATION' : '算法问题'}</p>
        <h2>{en ? 'Will it work on another shot?' : '换一炮，策略还有效吗？'}</h2>
        <p>{en ? 'In the public 400 kA training example, hold the target current fixed and change the initial equilibrium. Freeze the policy before testing and compare current error and the inner and outer boundaries separately.' : '以公开的 400 kA 平顶维持算例为例。保持电流目标不变，换一组起始平衡。测试时固定策略参数，分别比较电流误差与内外边界偏差，检查策略是否只适应了训练炮。'}</p>
        <a className="shExternal" href={codeFile('multi-shot','docs/cases.md')} target="_blank" rel="noreferrer">{en ? 'Training cases and configurations' : '查看训练算例与配置文件'} ↗</a>
      </div>
      <div className="shTransfer">
        <p className="shKicker">MULTI-SHOT　/　400 kA</p>
        <ol>
          <li><b>01</b>{en ? 'Train' : '训练'}<code>21743_300</code></li>
          <li><b>02</b>{en ? 'Test' : '换炮测试'}<code>21710_300</code></li>
          <li><b>03</b>{en ? 'Extra test' : '补充测试'}<code>21710_200</code></li>
        </ol>
        <small>{en ? 'Simulation examples for preparation, not the teams’ deployed controllers or the December discharges.' : '以上为上机准备阶段的仿真算例，不是 12 月的实验炮号或各队实机部署源码。'}</small>
      </div>
    </section>
    <section className="shInner shSplit shSection">
      <div>
        <p className="shKicker">XPT　/　12.12</p>
        <h2>{en ? 'What changed in the second round?' : '第二轮，算法改了什么？'}</h2>
        <p>{en ? 'Dinghai Zhiwu revisited the inner radius during training. The HUST team shifted the outer boundary outwards. Follow the two moments marked in the experimental log to compare their shapes.' : '定海智物在第二轮训练中重点调整内边界 Rmin，华中科技大学团队则把外边界 Rmax 向外移。打开实验记录标出的两个时刻，对照观察等离子体边界的变化。'}</p>
        <p>{en ? 'According to the experiment team, Dinghai Zhiwu, Xinzhu Shidai and HUST sustained XPT for about 100 ms. This duration is not inferred from individual frames.' : '据实验团队记录，定海智物、新烛时代和华中科技大学等队伍将 XPT 位形维持了约 100 毫秒。单张截面只展示瞬时位形。'}</p>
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
