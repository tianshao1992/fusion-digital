'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useEnglish } from '../Shared';
import type { Snapshot } from './traces';

export function ShotResource({ shot, children }: { shot: number; children: (data: Snapshot) => ReactNode }) {
  const [data, setData] = useState<Snapshot>();
  const [failed, fail] = useState(false);
  const [attempt, retry] = useState(0);
  const en = useEnglish();
  useEffect(() => {
    const controller = new AbortController();
    fetch('/data/ai4s-2026/' + shot + '.json', { signal: controller.signal })
      .then(async res => {
        if (!res.ok) throw new Error(String(res.status));
        const record: Snapshot = await res.json();
        if (record.shot !== shot || !record.frames?.length || !record.series || !record.spans) throw new Error('Invalid shot');
        if (!controller.signal.aborted) setData(record);
      })
      .catch(() => {if (!controller.signal.aborted) fail(true);});
    return () => controller.abort();
  }, [shot, attempt]);
  if (failed) return <div className="shWaiting" role="alert">
    #{shot} {en ? 'could not be loaded.' : '数据加载失败。'}
    <button onClick={() => {fail(false); retry(v => v + 1);}}>{en ? 'Retry' : '重新加载'}</button>
  </div>;
  if (!data || data.shot !== shot) return <div className="shWaiting" role="status">{en ? 'Loading shot' : '正在读取'} #{shot} …</div>;
  return children(data);
}
