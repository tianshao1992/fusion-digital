'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEnglish } from '../challenges/ai4s-2026/Shared';
import { folder, templates } from './downloads';
import { chapters, root } from './proposal';

export function ChapterNav() {
  const path = usePathname().replace(/\/$/, '');
  const en = useEnglish();
  return <nav className="shNav" aria-label={en ? 'Beijing challenge' : '北京赛事分页'}>
    <div className="shInner">
      <span><b>AI × FUSION</b> / BEIJING 2027</span>
      {chapters.map(({ path: suffix, tag, zh, en: label }) =>
        <Link key={suffix} href={root + suffix} aria-current={path === root + suffix ? 'page' : undefined}>
          <small>{tag[en ? 1 : 0]}</small>{en ? label : zh}
        </Link>)}
    </div>
  </nav>;
}

export function Next({ index }: { index: number }) {
  const en = useEnglish();
  const chapter = chapters[index];
  return <Link className="shNext" href={root + chapter.path}>
    <div className="shInner"><small>{en ? (index ? 'NEXT' : 'BACK') : (index ? '下一页' : '返回')} / {chapter.tag[en ? 1 : 0]}</small>
      {en ? chapter.en : chapter.zh} <span aria-hidden>→</span>
    </div>
  </Link>;
}

export function Weights({ items, en, unit = '%' }: { items: readonly (readonly [zh: string, en: string, weight: number])[]; en: boolean; unit?: string }) {
  return <dl className="bjWeights">
    {items.map(([zh, label, weight]) => <div key={zh}>
      <dt>{en ? label : zh}</dt>
      <dd><span aria-hidden><i style={{ width: weight + '%' }}/></span>{weight}{unit}</dd>
    </div>)}
  </dl>;
}

// `align` holds one letter per column: l (text) or r (numbers).
export function Table({ caption, head, rows, align = '' }: { caption?: ReactNode; head: ReactNode[]; rows: ReactNode[][]; align?: string }) {
  return <div className="bjScroll">
    <table className="bjTable">
      {caption ? <caption>{caption}</caption> : null}
      <thead><tr>{head.map((cell, i) => <th key={i} scope="col" data-align={align[i]}>{cell}</th>)}</tr></thead>
      <tbody>{rows.map((row, r) => <tr key={r}>{row.map((cell, i) => i
        ? <td key={i} data-align={align[i]}>{cell}</td>
        : <th key={i} scope="row">{cell}</th>)}</tr>)}</tbody>
    </table>
  </div>;
}

// Shown on every guide page: these pages describe a plan under discussion.
export function Status({ en, children }: { en: boolean; children?: ReactNode }) {
  return <p className="bjDraft">{children ?? (en
    ? 'Discussion draft, December 2026. The official problem guide prevails. Registration is not open.'
    : '讨论稿，2026 年 12 月。任务、接口和评分以正式发布的赛题指南为准，暂未开放报名。')}</p>;
}

// Template downloads for one problem (0 to 2), the entry form (-1) or, with no `problem`, all of them.
export function Downloads({ en, problem }: { en: boolean; problem?: -1 | 0 | 1 | 2 }) {
  const items = problem === undefined ? templates : templates.filter(item => item.problem === problem);
  return <div className="bjDownloadBlock">
    <ul className="bjDownloads">
      {items.map(({ file, save, format, name, note }) => <li key={file}>
        <a href={folder + file} download={save}>
          <b>{name[en ? 1 : 0]}</b>
          <small>{note[en ? 1 : 0]}</small>
          <span>{format} <i aria-hidden>↓</i></span>
        </a>
      </li>)}
    </ul>
    <p className="bjDownloadNote">{en
      ? 'Templates are drafts, written in Chinese. Final versions come with the problem briefs.'
      : '模板为讨论稿，正式版本随题面发布。'}</p>
  </div>;
}
