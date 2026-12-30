import { guideMetadata } from '../meta';
import Notice from './Notice';

export const generateMetadata = () => guideMetadata('/beijing-challenge/notice',
  ['参赛预通知｜2027 年“聚智逐日”全球 AI4Fusion 可控核聚变挑战赛', '三道赛题面向公众、学生、科研人员和企业团队：装置设计、平衡求解与闭环控制。报名拟于 2027 年 3 月 1 日开放，以主办方正式文件为准。'],
  ['Call for entries (pre-announcement) | Global AI4Fusion Challenge 2027', 'Three problems open to the public, students, researchers and companies: device design, equilibrium solving and closed-loop control. Entry is planned to open on 1 March 2027; the organizers’ official notice prevails.']);

export default function Page() {
  return <Notice />;
}
