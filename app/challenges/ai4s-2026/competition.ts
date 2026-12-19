export const base = '/challenges/ai4s-2026';
export const chapters = [
  { path: '', zh: '赛事总览', en: 'Overview' },
  { path: '/algorithm', zh: '算法比赛', en: 'Algorithms' },
  { path: '/experiment', zh: '上机比赛', en: 'On machine' },
  { path: '/data', zh: '实验数据', en: 'Shot data' },
] as const;

export const repositories = [
  { branch: 'main', zh: '初赛', en: 'Preliminary', detailZh: '基础控制', detailEn: 'Basic control' },
  { branch: 'xpt-semifinal', zh: '复赛', en: 'Semifinal', detailZh: '位形转换', detailEn: 'Shape transitions' },
  { branch: 'multi-shot', zh: '上机准备', en: 'Machine prep', detailZh: '多炮训练', detailEn: 'Multi-shot training' },
] as const;

type Branch = typeof repositories[number]['branch'];
const project = 'https://github.com/dsqzhou/fusion-control-comp/';
export function repositoryUrl(branch: Branch) {
  return project + 'tree/' + branch;
}
export function codeFile(branch: Branch, file: string) {
  return project + 'blob/' + branch + '/' + file;
}

export const teams = [
  { zh: '上海森岳律师事务所', en: 'Shanghai Senyue Law Firm', shots: [23957, 23958] },
  { zh: '北京定海智物科技有限公司', en: 'Beijing Dinghai Zhiwu', shots: [23959, 23960, 23974, 23977, 23985] },
  { zh: '深圳市华宝新能源股份有限公司', en: 'Shenzhen Hello Tech Energy', shots: [23961, 23962, 23980] },
  { zh: '中关村学院 & 新烛时代', en: 'Zhongguancun Academy & Xinzhu Shidai', shots: [23963, 23964, 23978, 23981] },
  { zh: '上海创智学院', en: 'Shanghai Innovation Institute', shots: [23965, 23966, 23972, 23973] },
  { zh: '华中科技大学', en: 'Huazhong University of Science and Technology', shots: [23967, 23968, 23979] },
  { zh: '中核能源科技有限公司', en: 'Chinergy', shots: [23969] },
  { zh: '上海科学智能研究院', en: 'Shanghai Academy of AI for Science', shots: [23971] },
] as const;
export function shotTeam(shot: number) {
  return teams.find(team => team.shots.some(n => n === shot));
}
export function replay(shot: number, ms?: number) {
  return base + '/data?shot=' + shot + (ms === undefined ? '' : '&t_ms=' + ms);
}

// 300 ms is a published, displayable keyframe for every entry, including short discharges.
export function prototypeReplay(shot: number, ms = 300) {
  return '/digital-prototype?shot=' + shot + '&t_ms=' + ms + '#prototype-workspace';
}

// Event log totals, not computed from discharge lengths or missing EFIT frames.
export const tasks = [
  { zh: '常规偏滤器', en: 'Conventional divertor', target: 8, currentOnly: 0, unstable: 2, disruption: 1 },
  { zh: 'X 点靶（XPT）', en: 'X-point target (XPT)', target: 8, currentOnly: 2, unstable: 0, disruption: 2 },
] as const;

export function taskCount(task: typeof tasks[number]) {
  return task.target + task.currentOnly + task.unstable + task.disruption;
}

export const total = tasks.reduce((sum, task) => sum + taskCount(task), 0);
export const stable = tasks.reduce((sum, task) => sum + task.target + task.currentOnly, 0);
export const onTarget = tasks.reduce((sum, task) => sum + task.target, 0);

export const sources = {
  rank: ['大赛官网', 'Competition', '初赛与复赛榜单', 'Round standings', 'https://competition.ai4s.com.cn/race/12/rank'],
  start: ['复旦大学', 'Fudan University', '全赛道启动报名', 'Registration opens', 'https://news.fudan.edu.cn/2026/0406/c236a148586/page.htm'],
  finals: ['复旦大学', 'Fudan University', '上海决赛与 WAIC 颁奖', 'Shanghai finals and WAIC awards', 'https://news.fudan.edu.cn/2026/0719/c1247a149909/page.htm'],
  press: ['智源社区', 'BAAI', '参赛选手谈聚变仿真', 'Teams on the EXL-50U simulator', 'https://hub.baai.ac.cn/view/56507'],
  task: ['大赛官网', 'Competition', '可控核聚变等离子体位形控制', 'Plasma shape control for fusion', 'https://competition.ai4s.com.cn/m/12'],
  description: ['大赛官网', 'Competition', '赛题说明', 'Task description', 'https://competition.ai4s.com.cn/race/12/description'],
  semifinal: ['GitHub', 'GitHub', '复赛任务与训练说明', 'Semifinal tasks and training', codeFile('xpt-semifinal', 'README_SEMIFINAL.md')],
  qualifier: ['InfoQ', 'InfoQ', '从初赛到复赛', 'Inside the qualifying round', 'https://www.infoq.cn/article/WMUg5jeYhWrOXVpA2b0N'],
  community: ['GitHub', 'GitHub', '仿真练习 · 第三方项目', 'Simulation practice · unofficial', 'https://github.com/ibh4/tokamak'],
} as const;
