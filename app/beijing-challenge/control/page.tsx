import { guideMetadata } from '../meta';
import Control from './Control';

export const generateMetadata = () => guideMetadata('/beijing-challenge/control',
  ['赛题三 · 实验运行｜2027 北京 AI 与聚变挑战赛', '赛题三指南讨论稿：电磁、密度与加热耦合的闭环控制，智能体设计实验方案，联调、评分与实机验证流程。'],
  ['Problem 3 · Experiment operation | Beijing AI × Fusion Challenge 2027', 'Draft guide to Problem 3: coupled closed-loop control of field, density and heating, agent-designed experiment plans, integration tests, scoring and the path to machine validation.']);

export default function Page() {
  return <Control />;
}
