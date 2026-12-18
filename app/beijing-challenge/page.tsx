import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { LOCALE_COOKIE_NAME, resolveLocale } from '@/app/i18n/config';
import SiteNav from '@/app/components/SiteNav';
import SiteFooter from '@/app/components/SiteFooter';
import Beijing from './Beijing';
import '../challenges/ai4s-2026/competition.css';
import './proposal.css';

export async function generateMetadata(): Promise<Metadata> {
  const en = resolveLocale((await cookies()).get(LOCALE_COOKIE_NAME)?.value) === 'en';
  return {
    title: en ? 'Beijing · AI × Fusion Challenge | Proposal' : '北京 AI 与聚变挑战赛 · 赛题规划',
    description: en ? 'Proposed challenges in simulation, discharge control and reactor design.' : '北京 AI 与聚变挑战赛讨论稿：放电模拟加速、全流程控制与聚变堆设计。',
    alternates: { canonical: '/beijing-challenge' },
  };
}

export default function Page() {
  return <>
    <SiteNav active="challenge" />
    <Beijing />
    <SiteFooter />
  </>;
}
