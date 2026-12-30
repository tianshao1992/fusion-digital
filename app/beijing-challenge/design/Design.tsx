'use client';

import Link from 'next/link';
import { useEnglish } from '../../challenges/ai4s-2026/Shared';
import { Downloads, Next, Status, Table } from '../Guide';

const library = 'https://fusion30.com/FusionNexus/wiki/category/device';

const routes = [
  ['基于已有装置', 'From an existing machine', '在方案书中注明参考装置的名称、来源链接或文献编号和原始主要参数，以及改动范围、依据与预期效果。三维模型在已有构型上标明改动部位，另附可复算的脚本、表格或工具。', 'Name the reference machine, its source link or citation and its original main parameters, then the scope, basis and expected effect of each change. Mark the changes on the 3D model and attach scripts, tables or tools that reproduce the numbers.'],
  ['自主设计', 'Original design', '自行完成与已有装置的雷同自查，在方案书中说明位形、主要参数与典型已有方案的区别。鼓励提出不同于既有路线的构型。', 'Check the design against existing machines yourself, and explain how its configuration and main parameters differ from typical ones. New configurations are encouraged.'],
] as const;

const chapters = [
  ['设计目标与约束', 'Goals and constraints', '科学目标、运行目标和面向的场景；空间、磁场、材料、加热、预算与工期约束。', 'Scientific and operating goals and the intended scenario; limits on space, field, materials, heating, budget and schedule.'],
  ['物理方案与位形选择', 'Physics and configuration', '位形与技术路线，磁平衡与场形设计，加热、电流驱动与燃料循环。', 'The concept and its rationale, equilibrium and field design, heating, current drive and the fuel cycle.'],
  ['主要设计参数', 'Main parameters', '符号、数值、单位、依据或来源；缺实测条件时注明为设计估算。', 'Symbol, value, unit and evidence or source; mark estimates where no measurement exists.'],
  ['结构与子系统', 'Structure and subsystems', '整机布置，真空室、第一壁与偏滤器，线圈与电源，诊断接口，三维模型说明。', 'Layout, vacuum vessel, first wall and divertor, coils and power supplies, diagnostic ports, and notes on the 3D model.'],
  ['方案对比与取舍', 'Alternatives and trade-offs', '至少两组设计点，比较物理可行性、工程难度、成本与周期。', 'At least two design points compared on physics, engineering difficulty, cost and schedule.'],
  ['预期性能与性价比', 'Performance and value', '性能推算，建设与运行成本的估算口径，性能与成本的权衡。', 'Performance estimates, the basis of construction and operating costs, and the performance–cost trade-off.'],
  ['风险与待解决问题', 'Risks and open issues', '至少列出一项尚未解决的问题、适用条件和残留风险。', 'At least one unresolved problem, its conditions and the residual risk.'],
  ['参考资料与 AI 使用记录', 'References and AI records', '区分已有成果和本团队新增内容，列明工具、输入、输出与人工修改。', 'Separate prior work from the team’s additions; list tools, inputs, outputs and manual edits.'],
] as const;

// Preliminary sub-items of the joint draft. Each group sums to its dimension: 28, 30, 27, 15.
export const details = [
  ['结构合理性', 'Structure', '整机布置与部件集成', 'Layout and integration', 10, '部件布局合理，整机与子系统关系清晰，无明显空间干涉。', 'Sensible layout, clear relation between machine and subsystems, no obvious interference.'],
  ['结构合理性', 'Structure', '支撑、连接与可装配性', 'Supports, joints and assembly', 8, '承重与定位可靠，装配、拆卸与维护通道可行。', 'Reliable load paths and positioning; feasible assembly, removal and maintenance access.'],
  ['结构合理性', 'Structure', '三维模型质量', '3D model quality', 6, '模型可转动、缩放、分层查看，坐标基准与比例标注完整，与方案描述一致。', 'The model rotates, zooms and shows layers, states datum and scale, and matches the report.'],
  ['结构合理性', 'Structure', '工程实现裕度', 'Engineering margin', 4, '预留接口、检修空间与扩展余量。', 'Reserved ports, service space and room to extend.'],
  ['物理可行性', 'Physics', '位形与平衡自洽', 'Configuration and equilibrium', 10, '所选路线的平衡约束得到满足，如磁约束的场形、惯性约束的压缩动力学、箍缩的电流通路。', 'The concept’s own equilibrium constraints hold: field shape for magnetic confinement, compression dynamics for inertial confinement, current paths for pinches.'],
  ['物理可行性', 'Physics', '场形与驱动布置', 'Field and driver layout', 8, '线圈、驱动器、靶丸或光束的布置与约束方式匹配。', 'Coils, drivers, targets or beams are arranged to suit the confinement scheme.'],
  ['物理可行性', 'Physics', '负载与排出余量', 'Loads and exhaust', 6, '热负载、粒子排出、材料辐照与部件寿命都有交代。', 'Heat loads, particle exhaust, irradiation and component lifetime are addressed.'],
  ['物理可行性', 'Physics', '参数依据与校核', 'Evidence and checks', 6, '关键参数有计算、模拟或引用依据，极限工况与物理残差经过校核。', 'Key parameters rest on calculation, simulation or citation; limiting cases and physics residuals are checked.'],
  ['参数与性价比', 'Performance and value', '参数完整性', 'Complete parameters', 11, '参数符号、数值、单位、假设与依据齐全。', 'Symbols, values, units, assumptions and evidence are all given.'],
  ['参数与性价比', 'Performance and value', '预期性能', 'Expected performance', 9, '性能推算清楚，并与公开的同类装置或方案对比。', 'Performance is derived clearly and compared with published machines or designs.'],
  ['参数与性价比', 'Performance and value', '成本与性价比', 'Cost and value', 7, '建设与运行成本的估算口径明确，性能与成本的权衡成立。', 'Construction and operating cost bases are stated and the trade-off holds.'],
  ['原创与来源', 'Originality and sourcing', '来源标注', 'Source attribution', 5, '基于已有装置的方案注明来源、原始参数与改动范围；自主设计附与已有装置的差异对照。', 'Upgrades state the source, original parameters and scope of change; original designs include a comparison with existing machines.'],
  ['原创与来源', 'Originality and sourcing', '原创贡献', 'Original contribution', 6, '说明改进点及预期效果，或自主位形与方案的新颖之处。', 'The improvements and their expected effect, or what is new in the configuration.'],
  ['原创与来源', 'Originality and sourcing', 'AI 与计算工具记录', 'AI and tool records', 4, '智能体、代理模型、模拟工具的输入、输出与人工修改记录完整。', 'Complete records of inputs, outputs and manual edits for agents, surrogates and simulation tools.'],
] as const;

export default function Design() {
  const en = useEnglish();
  const t = (zh: string, english: string) => en ? english : zh;
  return <>
    <section className="shInner shSplit shSection shOpening bjGuide">
      <div>
        <p className="shKicker">{t('赛题一', 'PROBLEM 1')}　/　{t('装置设计', 'DEVICE DESIGN')}</p>
        <h1>{en ? <>Design a fusion device<br/><em>and show why it works</em></> : <>设计一台聚变装置<br/><em>并说清它为什么可行</em></>}</h1>
        <p>{t('用 AI 智能体、计算模拟和代理模型，完成一套聚变装置的设计。位形路线不限：托卡马克、球形环、场反位形（FRC）、仿星器、磁镜、偶极场、Z 箍缩、激光聚变都可以，也可以提出全新的位形。',
          'Use AI agents, simulation and surrogate models to design a fusion device. Any concept may enter: tokamak, spherical torus, field-reversed configuration (FRC), stellarator, mirror, dipole, Z-pinch or laser fusion, or a configuration of your own.')}</p>
        <p>{t('可以在已有装置上优化升级，也可以从零开始设计，两种方式同组评审。赛题面向公众、在校学生、科研人员和企业团队。',
          'Entrants may upgrade an existing machine or start from scratch, and both routes are judged in one group. The problem is open to the public, students, researchers and company teams.')}</p>
        <Status en={en} />
      </div>
      <figure className="bjDevice">
        <img src="/images/beijing-challenge/device.webp" width="620" height="645" alt={t('球形环装置剖视图，右侧叠加等离子体截面', 'Cutaway of a spherical torus with a plasma cross section on the right')} fetchPriority="high" />
        <figcaption>EXL-50U <span>{t('装置剖视与等离子体截面', 'Cutaway with plasma cross section')}</span></figcaption>
      </figure>
    </section>

    <section className="shInner shSplit shSection bjGuide" id="routes">
      <div>
        <p className="shKicker">1.1　/　{t('参赛方式', 'TWO ROUTES')}</p>
        <h2>{t('在已有装置上优化，或从零设计', 'Upgrade a machine, or start from scratch')}</h2>
        <p>{t('两种方式都要讲清依据。使用 AI 智能体调用计算、建模或校核工具的，或以数值模拟、AI 模型支撑设计的，须保留输入、工具输出和人工修改记录。',
          'Either way, the report must show its evidence. Teams that use AI agents to call calculation, modelling or checking tools, or support the design with simulation or AI models, keep a record of inputs, tool outputs and manual edits.')}</p>
        <p>{t('已有装置的参数可以在“聚界”平台的装置库里查到。', 'Parameters of existing machines are listed in the FusionNexus device library.')}</p>
        <div className="bjRefs">
          <a href={library} target="_blank" rel="noreferrer">{t('“聚界”装置库', 'FusionNexus device library')} ↗</a>
        </div>
      </div>
      <dl className="bjList">
        {routes.map(([zh, label, body, english]) => <div key={zh}>
          <dt>{en ? label : zh}</dt>
          <dd>{en ? english : body}</dd>
        </div>)}
      </dl>
    </section>

    <section className="shInner shSection bjGuide" id="deliverables">
      <div>
        <p className="shKicker">1.2　/　{t('提交材料', 'DELIVERABLES')}</p>
        <h2>{t('三类材料，两轮提交', 'Three deliverables over two rounds')}</h2>
        <p>{t('全部材料按“赛题—团队名称—材料编号—版本”命名，通过比赛系统上传。', 'Files are named “problem–team–item–version” and uploaded through the contest system.')}</p>
      </div>
      <Table align="llll"
        head={[t('材料', 'Item'), t('格式要求', 'Format'), t('初赛', 'Preliminary'), t('复赛', 'Semifinal')]}
        rows={[
          [t('三维设计图', '3D model'), t('dwg、glb、gltf、three.js 工程、json 或 stl。模型可转动、缩放、分层查看，注明坐标基准、比例和单位。', 'dwg, glb, gltf, three.js project, json or stl. It must rotate, zoom and show layers, with the coordinate datum, scale and units stated.'), t('必交', 'Required'), t('可重新提交 1 次', 'One resubmission')],
          [t('装置设计方案书', 'Design report'), t('PDF 终稿加可编辑原文（Word 或 LaTeX），按组委会模板撰写。参数注明单位、假设与依据。', 'Final PDF plus editable source (Word or LaTeX) on the organizers’ template. Parameters carry units, assumptions and evidence.'), t('必交', 'Required'), t('可重新提交 1 次', 'One resubmission')],
          [t('装置介绍视频', 'Introduction video'), t('时长 30 秒至 3 分钟。复赛须通过赛事指定账号渠道发布。', '30 seconds to 3 minutes. For the semifinal it is published through the channel the organizers designate.'), t('不强制', 'Optional'), t('必交', 'Required')],
        ]} />
    </section>

    <section className="shInner shSection bjGuide" id="rounds">
      <div>
        <p className="shKicker">1.3　/　{t('两轮任务', 'TWO ROUNDS')}</p>
        <h2>{t('初赛定方案，复赛经得起改题', 'Set the concept, then survive a change')}</h2>
      </div>
      <div className="bjPair">
      <div>
        <h3>{t('初赛 · 概念方案与三维建模', 'Preliminary · concept and 3D model')}</h3>
        <p>{t('给出位形选择的依据、主要参数表和至少两组设计点的比较。基于已有装置的方案附参考装置的基线参数和改动方案，自主设计的方案附雷同自查说明。提交三维设计图和方案书；视频不强制，传播力不计入初赛成绩。',
          'Give the reasons for the configuration, a table of main parameters and a comparison of at least two design points. Upgrades attach the baseline parameters of the reference machine and the planned changes; original designs attach a similarity check. Submit the 3D model and the report. The video is optional and reach is not scored in this round.')}</p>
      </div>
      <div>
        <h3>{t('复赛 · 深化、视频与现场改题', 'Semifinal · refinement, video and a live change')}</h3>
        <p>{t('在初赛方案上深化，可重新提交一次三维设计图和方案书，并提交介绍视频。复赛现场或线上抽取一项约束变化，团队据此更新方案，说明哪些结果发生改变、哪些条件不再满足。一个关键结果由第三方复算核验。',
          'Refine the preliminary design. The model and report may be resubmitted once, and the video is now required. One constraint change is drawn on site or online. The team updates the design and states which results change and which requirements no longer hold. A third party recalculates one key result.')}</p>
        <p>{t('视频要留存发布链接和后台数据截图，传播数据以组委会复核时点的统计为准。',
          'Keep the publication link and screenshots of the channel statistics. Reach is counted at the time of the organizers’ check.')}</p>
      </div>
      </div>
    </section>

    <section className="shInner shSplit shSection bjGuide" id="report">
      <div>
        <p className="shKicker">1.4　/　{t('方案书', 'THE REPORT')}</p>
        <h2>{t('方案书的八个部分', 'Eight parts of the report')}</h2>
        <p>{t('模板有 Word 和 LaTeX 两个版本，任选其一。摘要不超过 300 字，概述位形选择、核心参数、主要结论、预期性能和仍未解决的问题。',
          'The template comes in Word and LaTeX. An abstract of up to 300 Chinese characters covers the configuration, core parameters, main conclusions, expected performance and open issues.')}</p>
        <p>{t('主要参数表至少包括大半径、小半径、纵横比、环向磁场、等离子体电流、拉长比、三角形变、体积平均 β、能量约束时间、聚变增益和中子壁负载。惯性约束等其他路线可以换成靶丸尺寸、压缩比、驱动能量等对应参数。',
          'The parameter table lists at least major and minor radius, aspect ratio, toroidal field, plasma current, elongation, triangularity, volume-averaged β, energy confinement time, fusion gain and neutron wall load. Other concepts, such as inertial confinement, substitute target size, compression ratio, driver energy and the like.')}</p>
        <Downloads en={en} problem={0} />
      </div>
      <ol className="bjSteps">
        {chapters.map(([zh, label, body, english]) => <li key={zh}><b>{en ? label : zh}</b>{en ? english : body}</li>)}
      </ol>
    </section>

    <section className="shInner shSection bjGuide" id="scoring">
      <div>
        <p className="shKicker">1.5　/　{t('评分', 'SCORING')}</p>
        <h2>{t('四个维度，复赛加一项传播力', 'Four dimensions, plus reach in the semifinal')}</h2>
        <p>{t('初赛、复赛满分各 100 分。各子项按优秀（该项满分的 90%–100%）、合格（70%–89%）、基本合格（60%–69%）和不合格（低于 60%）四档评定，评委须写明扣分理由。评审不按零件数量或渲染成本排名。',
          'Each round is scored out of 100. Every sub-item is graded excellent (90–100% of its points), pass (70–89%), marginal (60–69%) or fail (below 60%), and judges record the reason for each deduction. Part counts and render quality do not decide the ranking.')}</p>
      </div>
      <Table align="lrrl"
        head={[t('评审维度', 'Dimension'), t('初赛', 'Preliminary'), t('复赛', 'Semifinal'), t('考查范围', 'What is examined')]}
        rows={[
          [t('装置结构合理性', 'Structural soundness'), '28', '20', t('整机布置、部件干涉、支撑连接与可装配性、模型质量与工程裕度', 'Layout, interference, supports and assembly, model quality and engineering margin')],
          [t('物理可行性', 'Physics feasibility'), '30', '27', t('位形与平衡自洽、场形与驱动布置、负载与排出余量、参数依据与校核', 'Self-consistent configuration and equilibrium, field and driver layout, load and exhaust margins, evidence and checks')],
          [t('预期参数与性价比', 'Performance and value'), '27', '26', t('参数完整性、预期性能、成本估算与性能—成本权衡', 'Complete parameters, expected performance, cost estimate and the trade-off')],
          [t('原创性与来源规范', 'Originality and sourcing'), '15', '12', t('来源标注、原创贡献、AI 与计算工具记录、雷同核查', 'Source attribution, original contribution, AI and tool records, similarity checks')],
          [t('视频传播力', 'Video reach'), '—', '15', t('传播数据 8、内容完整度 4、表达与制作 3；刷量取消本维度成绩', 'Reach data 8, completeness 4, delivery and production 3; inflated counts void the dimension')],
        ]} />
      <details className="bjMore">
        <summary>{t('查看初赛的 14 个评分子项', 'Show the 14 preliminary sub-items')}</summary>
        <Table align="llrl"
          head={[t('维度', 'Dimension'), t('评分子项', 'Sub-item'), t('分值', 'Points'), t('评分要点', 'What earns the points')]}
          rows={details.map(([zh, label, itemZh, item, points, body, english]) => [en ? label : zh, en ? item : itemZh, String(points), en ? english : body])} />
        <p>{t('复赛沿用同一结构，子项分值随正式题面公布。', 'The semifinal keeps the same structure. Its sub-item points are published with the official brief.')}</p>
      </details>
      <div>
        <p>{t('经核查与已有装置大面积雷同且未注明来源的，原创性维度扣减 50%–100%；引用未标注或来源不实的，在来源标注子项扣分；抄袭、伪造结果的按赛事纪律处理。入围团队按评审要求提供技术说明、运行材料和复现记录，配合第三方复算。',
          'A design found to copy an existing machine extensively without attribution loses 50–100% of the originality dimension. Missing or false citations lose points under source attribution, and plagiarism or fabricated results are handled under the contest rules. Finalists provide technical notes, run materials and reproduction records for the third-party recalculation.')}</p>
      </div>
    </section>

    <section className="shInner shSplit shSection bjGuide" id="toolchain">
      <div>
        <p className="shKicker">1.6　/　{t('工具链', 'TOOLCHAIN')}</p>
        <h2>{t('让一处改动传到下游', 'Let one change travel downstream')}</h2>
        <p>{t('评委看重的不是用了多少工具，而是工具链有没有发现设计冲突、修正错误，并有依据地判断某项新要求做不到。一种做法是把平衡计算、线圈设计、结构受力和热负荷校核串起来：改动一个主参数，下游的载荷和裕度随之更新。复赛的现场改题检验的正是这条链。',
          'Judges care less about how many tools were used than whether the toolchain found design conflicts, fixed errors and showed, with evidence, when a new requirement cannot be met. One approach chains equilibrium, coil design, structural loads and thermal checks, so that changing one main parameter updates the loads and margins downstream. The live change in the semifinal tests exactly this chain.')}</p>
        <p>{t('新奥聚变拟从获准公开的设计目标与约束中提供现场改题案例，并邀请物理与工程专家参与评审。',
          'ENN Fusion proposes to supply live-change cases from design targets and constraints cleared for release, and to bring physics and engineering experts into the review.')}</p>
        <div className="bjRefs">
          <Link href="/simulations?engine=fuse">{t('FUSE 设计示例', 'FUSE design example')} →</Link>
        </div>
      </div>
      <figure>
        <img src="/images/beijing-challenge/loadchain.webp" width="1400" height="700" loading="lazy" alt={t('从物理工况、载荷和工程模型到设计裕度的校核流程', 'From physical scenarios and loads to engineering calculations and design margins')} />
        <figcaption>{t('示意', 'Illustration')} <span>{t('物理工况 → 载荷 → 工程模型 → 裕度', 'Scenario → loads → engineering models → margins')}</span></figcaption>
      </figure>
    </section>
    <Next index={2} />
  </>;
}
