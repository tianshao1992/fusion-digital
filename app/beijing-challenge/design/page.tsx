import { guideMetadata } from '../meta';
import Design from './Design';

export const generateMetadata = () => guideMetadata('/beijing-challenge/design',
  ['赛题一 · 装置设计｜2027 北京 AI 与聚变挑战赛', '赛题一详细设计讨论稿：位形不限的装置设计，提交材料、两轮任务、方案书结构与评分细则。'],
  ['Problem 1 · Device design | Beijing AI × Fusion Challenge 2027', 'Draft design of Problem 1: an open-concept device design task, with deliverables, two rounds, the report outline and scoring.']);

export default function Page() {
  return <Design />;
}
