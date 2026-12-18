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
    title: en ? 'Shanghai · 4th World AI4S Prize · Fusion' : '上海 · 第四届世界科学智能大赛可控核聚变赛道',
    description: en ? 'Explore the plasma control challenge and replay 23 EXL-50U shots from eight teams with control traces and EFIT equilibria.' : '从算法比赛到玄龙-50U 实机放电，回看八支队伍的 23 炮控制时序与 EFIT 位形。',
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
