import Beijing from './Beijing';
import { guideMetadata } from './meta';

export const generateMetadata = () => guideMetadata('/beijing-challenge',
  ['2027 北京 AI 与聚变挑战赛 · 赛题规划', '北京 AI 与聚变挑战赛讨论稿：装置设计、计算模拟与实验运行三道赛题，拟议赛程与评分。'],
  ['Beijing · AI × Fusion Challenge 2027 | Proposal', 'Proposed problems in device design, simulation and experiment operation, with a draft schedule and scoring.']);

export default function Page() {
  return <Beijing />;
}
