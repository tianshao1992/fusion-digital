'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/app/i18n';
import { base, chapters, repositories, repositoryUrl, sources } from './competition';

export function useEnglish() {
  return useI18n().locale === 'en';
}

export function ChapterNav() {
  const path = usePathname().replace(/\/$/, '');
  const en = useEnglish();
  return <nav className="shNav" aria-label={en ? 'Shanghai competition' : '上海比赛分页'}>
    <div className="shInner">
      <span><b>AI4S</b> / SHANGHAI 2026</span>
      {chapters.map(({path: suffix, zh, en: label}, i) =>
        <Link key={suffix} href={base + suffix} aria-current={path === base + suffix ? 'page' : undefined}>
          <small>0{i + 1}</small>{en ? label : zh}
        </Link>)}
    </div>
  </nav>;
}

export function CodeLinks({ stage }: { stage?: 'algorithm' | 'experiment' }) {
  const en = useEnglish();
  const links = stage ? repositories.filter(repo => (repo.branch === 'multi-shot') === (stage === 'experiment')) : repositories;
  return <section className="shRepos" data-stage={stage} aria-label={en ? 'Code repositories' : '代码仓库'}>
    <div className="shInner">
      <h2><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
        <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 2l-4 20"/>
      </svg>{en ? 'Code' : '代码仓库'}</h2>
      {links.map(repo => <a key={repo.branch} target="_blank" rel="noreferrer" href={repositoryUrl(repo.branch)}>
        <b>{en ? repo.en : repo.zh} · {en ? repo.detailEn : repo.detailZh}</b>
        <small>GitHub / {repo.branch}</small><span aria-hidden>↗</span>
      </a>)}
    </div>
  </section>;
}

export function Reading({ items }: { items: (keyof typeof sources)[] }) {
  const en = useEnglish();
  return <section className="shReading shInner">
    <h2>{en ? 'Further reading' : '资料与报道'}</h2>
    <div>{items.map(key => {
      const record = sources[key];
      return <a key={key} href={record[4]} target="_blank" rel="noreferrer">
        <small>{record[en ? 1 : 0]}</small><b>{record[en ? 3 : 2]}</b><span aria-hidden>↗</span>
      </a>;
    })}</div>
  </section>;
}

export function Next({ index }: { index: number }) {
  const en = useEnglish();
  const chapter = chapters[index];
  return <Link className="shNext" href={base + chapter.path}>
    <div className="shInner"><small>{en ? 'NEXT' : '下一页'} / 0{index + 1}</small>
      {en ? chapter.en : chapter.zh} <span aria-hidden>→</span>
    </div>
  </Link>;
}
