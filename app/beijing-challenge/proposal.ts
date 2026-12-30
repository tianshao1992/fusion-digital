// Planning draft, December 2026. Problems 1 and 2 follow the joint problem plan (V1.0 draft);
// Problem 3 and the later rounds of Problem 2 are ENN Fusion proposals. Nothing here is a result.
export type Bilingual = [zh: string, en: string];

export const root = '/beijing-challenge';
// `tag` is the small label in the chapter navigation. The three problem chapters are named
// 装置设计 / 计算模拟 / 实验运行 (owner's wording, 2026-12-30); their paths stay as first published.
export const chapters = [
  { path: '', tag: ['2027', '2027'], zh: '赛事总览', en: 'Overview' },
  { path: '/design', tag: ['赛题一', 'Problem 1'], zh: '装置设计', en: 'Design' },
  { path: '/simulation', tag: ['赛题二', 'Problem 2'], zh: '计算模拟', en: 'Simulation' },
  { path: '/control', tag: ['赛题三', 'Problem 3'], zh: '实验运行', en: 'Operation' },
  { path: '/notice', tag: ['报名', 'Entry'], zh: '参赛通知', en: 'Notice' },
] as const;

// Inquiries go to the site's public contact, the address already shown in SiteFooter.
export const inquiry = 'liutianyuan@enn.cn';

export const ordinals = [['赛题一', 'Problem 1'], ['赛题二', 'Problem 2'], ['赛题三', 'Problem 3']] as const;
// Short name of problem i (0-based), as shown in the navigation.
export const label = (i: number, lang: 0 | 1) => chapters[i + 1][lang ? 'en' : 'zh'];

type Topic = {
  id: string;
  path: typeof chapters[number]['path'];
  kind: Bilingual;
  name: Bilingual;
  title: Bilingual;
  question: Bilingual;
  image: [file: string, width: number, height: number];
  alt: Bilingual;
  caption: Bilingual;
  steps: [Bilingual, Bilingual, Bilingual];
  submission: Bilingual;
  review: Bilingual;
  basis: Bilingual;
  criteria: [zh: string, en: string, weight: number][];
};

// Order and numbering follow the joint plan: design, simulation, control.
export const topics: Topic[] = [
  {
    id: 't1',
    path: '/design',
    kind: ['开放评审', 'Open review'],
    name: ['设计聚变装置', 'Design a fusion device'],
    title: ['聚变装置物理设计与三维建模', 'Physics design and 3D modelling of a fusion device'],
    question: ['评委改掉一项约束，你的方案还成立吗？', 'If the judges change one constraint, does your design still hold?'],
    image: ['loadchain', 1400, 700],
    alt: ['从物理工况、载荷和工程模型到设计裕度的校核流程', 'From physical scenarios and loads to engineering calculations and design margins'],
    caption: ['示意：把物理计算给出的载荷传给工程模型，再根据应力与温度裕度修改设计。', 'Illustration: pass loads to engineering models and revise the design against stress and temperature margins.'],
    steps: [
      ['初赛：说明位形选择的依据，列出主要参数，至少比较两组设计点，提交三维模型和设计方案书。', 'Preliminary: justify the configuration, tabulate the main parameters, compare at least two design points, and submit a 3D model with a design report.'],
      ['复赛：深化方案，并发布 30 秒至 3 分钟的装置介绍视频。现场抽取一项约束变化，说明哪些结果随之改变、哪些条件不再满足。', 'Semifinal: refine the design and publish a 30-second to 3-minute video. One constraint is drawn live: show which results change and which requirements no longer hold.'],
      ['复核：一个关键结果由第三方复算。与已有装置大面积雷同且未注明来源的，扣减原创性分值。', 'Review: a third party recalculates one key result. Unattributed copies of existing machines lose originality points.'],
    ],
    submission: ['三维设计图（dwg、glb、gltf、three.js 工程、json 或 stl）、装置设计方案书（PDF 与可编辑原文）；复赛加交介绍视频。', 'A 3D model (dwg, glb, gltf, three.js project, json or stl) and a design report (PDF plus editable source). The semifinal adds a video.'],
    review: ['位形路线不限。在已有装置上优化和从零设计同组评审，不按零件数量或渲染成本排名。', 'Any confinement concept may enter. Upgrades of existing machines and original designs share one group. Part counts and render quality do not decide the ranking.'],
    basis: ['初赛分值', 'Preliminary'],
    criteria: [['结构合理性', 'Structure', 28], ['物理可行性', 'Physics', 30], ['参数与性价比', 'Performance and cost', 27], ['原创与来源', 'Originality and sources', 15]],
  },
  {
    id: 't2',
    path: '/simulation',
    kind: ['算法打榜', 'Leaderboard'],
    name: ['算快算准一帧平衡', 'Solve an equilibrium fast'],
    title: ['AI 辅助托卡马克自由边界平衡求解与放电模拟加速', 'AI-assisted free-boundary equilibrium solving and faster discharge simulation'],
    question: ['换一台没见过的装置，还能又快又准吗？', 'Still fast and accurate on a machine it has never seen?'],
    image: ['eq', 801, 275],
    alt: ['200 至 650 ms 的八帧等离子体平衡截面', 'Eight equilibrium cross sections from 200 to 650 ms'],
    caption: ['橙线是等离子体边界，蓝线是装置内壁。每一帧都是一次自由边界平衡求解。', 'The orange plasma boundary sits inside the blue wall. Each frame is one free-boundary equilibrium solve.'],
    steps: [
      ['初赛：给定装置几何、极向场线圈电流和等离子体剖面，求解静态自由边界 Grad–Shafranov 方程，输出磁通和环向电流密度分布。', 'Preliminary: solve the static free-boundary Grad–Shafranov equation for a given machine, coil currents and plasma profiles. Return the flux and the toroidal current density.'],
      ['复赛（拟）：给定初始平衡和线圈电压波形，耦合线圈与真空室的电路方程，推进平衡演化，检验长时间滚动预测是否漂移。', 'Semifinal (proposed): advance the equilibrium from an initial state and coil voltage waveforms, coupled to the coil and vessel circuits. Test long rollouts for drift.'],
      ['决赛（拟）：先算后放。在获准开展的实验前封存预测，放电后与实测重建对照。', 'Finals (proposed): seal predictions before an approved experiment, then compare them with the measured reconstruction.'],
    ],
    submission: ['在“聚界”平台提交可执行程序、源代码、模型权重（如有）、依赖清单和运行说明，并注明训练数据来源与预计算内容。', 'Upload an executable, source code, any model weights, a dependency list and run notes to the FusionNexus platform. Declare training data and precomputed content.'],
    review: ['物理一致性是合格条件。平台在统一的软硬件上独立验算、重复计时，隐藏算例不反馈逐例结果。', 'Physical consistency is a pass condition. The platform verifies every result and repeats the timing on fixed hardware. Hidden cases return no per-case feedback.'],
    basis: ['初赛分值', 'Preliminary'],
    criteria: [['计算精度', 'Accuracy', 30], ['计算速度', 'Speed', 40], ['泛化能力', 'Generalization', 30]],
  },
  {
    id: 't3',
    path: '/control',
    kind: ['闭环评测', 'Closed loop'],
    name: ['运行一次完整实验', 'Run a full experiment'],
    title: ['聚变等离子体闭环控制', 'Closed-loop control of a fusion plasma'],
    question: ['电磁、密度和加热一起控，算法还能稳住整次放电吗？', 'With field, density and heating in one loop, can a controller still hold the whole pulse?'],
    image: ['cam', 860, 860],
    alt: ['玄龙装置内相机拍摄的等离子体辉光', 'In-vessel camera view of a glowing plasma'],
    caption: ['玄龙-50U 相机画面。控制目标包括等离子体电流、位置和形状，以及密度和储能。', 'EXL-50U camera view. Targets include plasma current, position and shape, plus density and stored energy.'],
    steps: [
      ['平顶跟踪：从已建立的稳定平顶接管，用 12 路线圈电压跟踪电流、位置和形状，拟议平顶电流为 400–600 kA。', 'Flat-top: take over an established plateau and track current, position and shape with 12 coil voltages. The proposed plateau is 400–600 kA.'],
      ['爬升与成形：提前到电流爬升段接管，并闭合密度回路。充气量要让密度跟着电流上升，又不越过密度极限。', 'Ramp-up and shaping: start during the current ramp and close the density loop. Fuelling must raise density with the current without crossing the density limit.'],
      ['全流程：再闭合加热回路。智能体按实验目标设计放电方案，联调通过后，从等离子体建立一直控制到降流熄灭。', 'Full pulse: close the heating loop as well. An agent designs the pulse plan from an experimental goal, and after integration tests the controllers run from plasma formation to termination.'],
    ],
    submission: ['容器化的闭环控制器、源代码与训练配置、技术报告、联调与故障测试报告；决赛另交能由目标卡生成放电方案的智能体。', 'A containerized closed-loop controller, source and training configuration, a technical report and an integration and fault-test report. Finalists also submit the agent that turns a goal card into a pulse plan.'],
    review: ['同一批隐藏工况下闭环仿真，仿真成绩决定名次。实机另行验证：先过独立复现、硬件在环联调和安全审查，装置保护与常规控制回退独立保留。', 'Closed-loop simulation on one hidden set decides the ranking. Machine tests are separate: they follow independent reproduction, hardware-in-the-loop integration tests and a safety review. Protection and conventional fallback stay independent.'],
    basis: ['新奥聚变建议', 'ENN proposal'],
    criteria: [['完成度', 'Completion', 25], ['跟踪与达成', 'Tracking', 35], ['耦合与裕度', 'Coupling and margins', 20], ['回退与容错', 'Fallback', 20]],
  },
];

// Dates are those of the joint draft; the organizers' notice prevails.
export const schedule: [stage: Bilingual, date: Bilingual, design: Bilingual, simulation: Bilingual, control: Bilingual][] = [
  [['题面发布', 'Problem release'], ['1 月 29 日前', 'By 29 Jan'], ['题面、方案书模板与装置库', 'Brief, report template and device library'], ['基础求解程序、装置文件与九个公开算例', 'Baseline solver, device files and nine public cases'], ['仿真环境、接口与基线控制器', 'Simulator, interface and baseline controller']],
  [['试赛与修订', 'Trial and revision'], ['2 月', 'February'], ['请非聚变背景的选手试做一个模型', 'Newcomers to fusion build a trial model'], ['两套求解器重复测速，冻结评分程序', 'Time two solvers repeatedly, then freeze the scorer'], ['用基线控制器跑完拟计分的各阶段，标定耦合模型', 'Run the baseline through every scored stage and calibrate the coupled model']],
  [['报名与线上赛', 'Entry and online round'], ['3 月 1 日至 4 月底', '1 Mar to end of Apr'], ['提交提案，完成中期演示', 'Submit proposals and give a midterm demo'], ['平台在线提交，公榜排名', 'Online submissions and a public leaderboard'], ['平顶跟踪、爬升与成形在线提交，逐步开放密度回路', 'Online entries for flat-top, ramp-up and shaping; the density loop opens in steps']],
  [['盲测与复核', 'Blind test and review'], ['5 月', 'May'], ['第三方复算关键结果，核查雷同', 'Independent recalculation and similarity checks'], ['隐藏算例盲测，独立复核入围程序', 'Hidden cases and independent review of finalists'], ['隐藏工况盲测；有条件时做硬件在环联调和安全审查', 'Hidden scenarios; hardware-in-the-loop integration and safety review where feasible']],
  [['决赛与公示', 'Finals and results'], ['6 月 1 日至 15 日', '1 to 15 Jun'], ['现场改题、案例演示与答辩', 'Live constraint change, demo and defense'], ['成绩公示与申诉；先算后放（拟）', 'Results and appeals; sealed predictions (proposed)'], ['智能体设计实验方案，全流程耦合考核；实机另行验证', 'Agent-designed plans and the coupled full-pulse test; machine trials arranged separately']],
];
