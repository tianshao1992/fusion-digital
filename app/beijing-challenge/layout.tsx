import SiteNav from '@/app/components/SiteNav';
import SiteFooter from '@/app/components/SiteFooter';
import { ChapterNav } from './Guide';
import '../challenges/ai4s-2026/competition.css';
import './proposal.css';

export default function BeijingLayout({ children }: { children: React.ReactNode }) {
  return <>
    <SiteNav active="challenge" />
    <main id="home" className="sh26 bjChallenge">
      <ChapterNav />
      {children}
    </main>
    <SiteFooter />
  </>;
}
