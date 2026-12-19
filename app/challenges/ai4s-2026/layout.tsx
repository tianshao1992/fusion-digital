import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { LOCALE_COOKIE_NAME, resolveLocale } from '@/app/i18n/config';
import SiteNav from '@/app/components/SiteNav';
import SiteFooter from '@/app/components/SiteFooter';
import { ChapterNav } from './Shared';
import { base } from './competition';
import './competition.css';

export async function generateMetadata(): Promise<Metadata> {
  const en = resolveLocale((await cookies()).get(LOCALE_COOKIE_NAME)?.value) === 'en';
  return {
    title: en ? 'Shanghai · AI for Fusion | 4th World AI4S Prize' : '上海 · AI 控制等离子体｜第四届世界科学智能大赛可控核聚变赛道',
    description: en ? 'Fudan University and the Shanghai Academy of AI for Science organized the competition. Replay 23 shots from eight teams on ENN Fusion’s EXL-50U tokamak.' : '复旦大学与上海科学智能研究院联合主办，新奥科技发展有限公司协办可控核聚变赛道。回看 8 支队伍在新奥玄龙-50U 上完成的 23 炮实验与 EFIT 位形。',
    alternates: { canonical: base },
  };
}

export default function CompetitionLayout({ children }: { children: React.ReactNode }) {
  return <>
    <SiteNav active="challenge" />
    <main className="sh26">
      <ChapterNav />
      {children}
    </main>
    <SiteFooter />
  </>;
}
