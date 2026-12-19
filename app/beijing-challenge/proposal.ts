// December planning draft. The topics and example weights are proposals, not results.
type Bilingual = [zh: string, en: string];
type Topic = {
  id: string;
  kind: Bilingual;
  name: Bilingual;
  question: Bilingual;
  image: [file: string, width: number, height: number];
  alt: Bilingual;
  caption: Bilingual;
  steps: [Bilingual, Bilingual, Bilingual];
  submission: Bilingual;
  review: Bilingual;
  criteria: [zh: string, en: string, weight: number][];
  example: [zh: string, en: string, href: string];
};

export const topics: Topic[] = [
  {
    id: 't1',
    kind: ['算法盲测', 'Blind test'],
    name: ['加速放电模拟', 'Accelerate simulation'],
    question: ['换一台装置，模型还能算准下一帧吗？', 'Can a model predict the next frame on an unfamiliar machine?'],
    image: ['eq', 801, 275],
    alt: ['200 至 650 ms 的八帧等离子体平衡截面', 'Eight equilibrium cross sections from 200 to 650 ms'],
    caption: ['橙线是等离子体边界，蓝线是装置内壁。预测要跟上边界形状和 X 点位置的变化。', 'The orange plasma boundary evolves inside the blue wall. Track both its shape and the X-point locations.'],
    steps: [
      ['单帧平衡：给定装置几何、线圈电流和等离子体剖面，求解自由边界 Grad–Shafranov 方程，输出磁通分布、边界和 X 点。', 'One frame: solve the free-boundary Grad–Shafranov equation for a given geometry, coil currents and plasma profiles. Predict flux, boundary and X-points.'],
      ['动态演化：给定初态和线圈电压波形，耦合电路方程，跟踪线圈与真空室感应电流，检验长时间滚动预测是否发散。', 'Evolution: starting from an initial state and coil voltages, couple the circuit equations to track coil and vessel currents. Test for drift over long rollouts.'],
      ['整炮进阶：加入电流扩散与输运模型，输入加热波形，挑战用少于一秒的时间模拟一秒放电。首届拟以前两级为主。', 'Extension: include current diffusion, transport and heating inputs. Aim to simulate a second of discharge in under a second. The first two levels are the proposed core tasks.'],
    ],
    submission: ['可复现的求解器或代理模型、预测序列及运行环境。训练集与验证集分开，另留一台未见装置盲测。', 'Submit a reproducible solver or surrogate, predictions and runtime environment. Keep training and validation sets separate and hold back a machine for blind tests.'],
    review: ['统一硬件，先过精度门槛再计速度分。决赛拟“先算后放”：封存预测，再与获准开展的实验对照。', 'Benchmark on fixed hardware. Speed counts only after meeting the accuracy threshold. For an approved final experiment, seal predictions before the shot and compare afterwards.'],
    criteria: [['精度', 'Accuracy', 40], ['速度', 'Speed', 25], ['鲁棒性', 'Robustness', 25], ['物理一致性', 'Physical consistency', 10]],
    example: ['查看 FGE 仿真示例', 'Explore FGE simulation', '/simulations?engine=fge'],
  },
  {
    id: 't2',
    kind: ['闭环控制', 'Closed loop'],
    name: ['控制完整放电', 'Control a full pulse'],
    question: ['算法能否从电流爬升一直控制到安全停机？', 'Can a controller manage the ramp-up all the way to a safe shutdown?'],
    image: ['cam', 860, 860],
    alt: ['玄龙装置内相机拍摄的等离子体辉光', 'In-vessel camera view of a glowing plasma'],
    caption: ['玄龙装置相机画面。拟议控制目标为等离子体电流、位置、形状与垂直稳定性。', 'In-vessel camera view. Proposed targets include plasma current, position, shape and vertical stability.'],
    steps: [
      ['平顶接管：在给定时间窗内跟踪电流和位形，拟议平顶电流范围为 400–600 kA。', 'Flat-top: track current and shape during a specified handover window. The proposed plateau is 400–600 kA.'],
      ['爬升与成形：提前至电流爬升段接管，建立目标位形，比较不同初态与扰动下进入平顶的稳定性。', 'Ramp and shape: start earlier, form the required plasma boundary and test whether the transition to flat-top remains stable under different initial states and disturbances.'],
      ['全流程：从等离子体建立后持续控制到降流、熄灭，记录限值触发、异常回退和人工干预。', 'Full pulse: continue from plasma formation through current ramp-down and termination. Record limit events, fallback actions and operator interventions.'],
    ],
    submission: ['提交闭环控制器、实时运行记录与异常测试报告。可用强化学习、模型预测控制或传统反馈与 AI 的组合。', 'Submit a closed-loop controller, timing logs and fault-test results. Options include reinforcement learning, predictive control and hybrid feedback.'],
    review: ['先仿真打榜，再做硬件在环测试和专家安全审查。未通过不得上机；装置保护与常规控制回退独立保留。', 'Simulate first, then test with hardware in the loop. Machine access requires expert safety clearance. Independent protection and fallback control remain in place.'],
    criteria: [['完成度', 'Completion', 30], ['跟踪精度', 'Tracking', 25], ['安全与稳定', 'Safety and stability', 20], ['鲁棒与迁移', 'Robustness and transfer', 15], ['自主程度', 'Autonomy', 10]],
    example: ['查看玄龙-50U 控制案例', 'Explore EXL-50U control', '/control/exl50u'],
  },
  {
    id: 't3',
    kind: ['开放评审', 'Open review'],
    name: ['智能体设计聚变堆', 'Design with AI agents'],
    question: ['缩小装置尺寸后，磁体和结构还能满足要求吗？', 'Can a smaller machine still meet magnet and structural constraints?'],
    image: ['loadchain', 1400, 700],
    alt: ['从物理工况、载荷和工程模型到设计裕度的校核流程', 'From physical scenarios and loads to engineering calculations and design margins'],
    caption: ['示意：把物理计算给出的载荷传给工程模型，再根据应力与温度裕度修改设计。', 'Illustration: pass loads to engineering models and revise the design against stress and temperature margins.'],
    steps: [
      ['确定设计点：根据聚变功率、脉冲长度、尺寸或造价目标，比较多组主参数，说明假设和取舍。', 'Operating point: compare candidate parameters against fusion power, pulse length, size or cost targets. State assumptions and trade-offs.'],
      ['联动物理与工程：把等离子体平衡、线圈设计、结构受力或热负荷计算串起来，让一处参数变化传递到下游。', 'Link models: propagate parameter changes from equilibrium and coil design to structural loads or thermal analysis.'],
      ['现场改题：评委调整一项要求，智能体重新调用工具，解释新旧方案的差异，指出仍未满足的约束。', 'Live review: judges change a requirement. The agent reruns tools, explains the differences and flags any constraints still unmet.'],
    ],
    submission: ['提交可运行的设计工具、样例方案、模型与资料来源、迭代记录。可选总体优化、物理工程联算、参数化建模或设计知识检索。', 'Submit a working tool, sample design, model and data sources, and an iteration log. Focus on optimization, coupled analysis, parametric CAD or design knowledge retrieval.'],
    review: ['从提案初评到中期演示，再由第三方重算关键结果。现场答辩要能追溯每个设计决定的依据。', 'After proposal review and a midterm demo, independent reviewers recalculate key outputs. Defend each design choice using its supporting evidence.'],
    criteria: [['物理自洽', 'Physics', 25], ['工程可行', 'Engineering', 20], ['智能与创新', 'AI and innovation', 25], ['产品完成度', 'Usability', 20], ['可复核性', 'Reproducibility', 10]],
    example: ['查看 FUSE 设计示例', 'Explore FUSE design', '/simulations?engine=fuse'],
  },
];

export const schedule: [stage: Bilingual, simulation: Bilingual, control: Bilingual, design: Bilingual][] = [
  [['开放报名', 'Registration'], ['多装置数据、基线和评分脚本', 'Data, baselines and scoring scripts'], ['仿真环境与控制接口', 'Simulator and control interface'], ['设计目标与选题指南', 'Design goals and topic guide']],
  [['线上赛', 'Online round'], ['公开验证集打榜', 'Public validation leaderboard'], ['扰动下的闭环评测', 'Disturbed closed-loop trials'], ['提案与中期演示', 'Proposal and midterm demo']],
  [['复核', 'Review'], ['未见装置盲测与代码复现', 'Blind tests and reproduction'], ['硬件在环与安全审查', 'Hardware tests and safety review'], ['第三方重算与溯源', 'Independent recalculation']],
  [['决赛', 'Finals'], ['先算后放，核对预测', 'Predictions versus a new shot'], ['获准后上机并答辩', 'Approved trials and defense'], ['现场改题与设计答辩', 'Live redesign and defense']],
  [['赛后', 'Follow-up'], ['按授权开放基准与榜单', 'Publish permitted benchmarks'], ['汇总实验记录与方法', 'Document trials and methods'], ['工程团队试用与反馈', 'Engineering trials and feedback']],
];
