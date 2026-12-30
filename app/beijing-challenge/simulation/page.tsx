import { guideMetadata } from '../meta';
import Simulation from './Simulation';

export const generateMetadata = () => guideMetadata('/beijing-challenge/simulation',
  ['赛题二 · 计算模拟｜2027 北京 AI 与聚变挑战赛', '赛题二详细设计讨论稿：静态自由边界平衡的方程、算例、验收与评分，以及拟议的动态演化和先算后放。'],
  ['Problem 2 · Simulation | Beijing AI × Fusion Challenge 2027', 'Draft design of Problem 2: equations, cases, acceptance and scoring for static free-boundary equilibria, plus proposed evolution and sealed-prediction rounds.']);

export default function Page() {
  return <Simulation />;
}
