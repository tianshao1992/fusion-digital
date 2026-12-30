'use client';

import { useEffect, useReducer, useState } from 'react';
import { devices, folder } from './concepts';

const HOLD = 4500;

type State = { active: number; seen: readonly number[] };

// A picture is fetched when it is shown and one turn ahead, so that the change is never to a blank frame.
function step(state: State, action: number | 'next'): State {
  const active = action === 'next' ? (state.active + 1) % devices.length : action;
  const wanted = [active, (active + 1) % devices.length].filter(index => !state.seen.includes(index));
  return { active, seen: wanted.length ? [...state.seen, ...wanted] : state.seen };
}

export function Devices({ en }: { en: boolean }) {
  const [{ active, seen }, go] = useReducer(step, { active: 0, seen: [0, 1] });
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const lang = en ? 1 : 0;

  // Turns by itself until the reader picks a device; waits while the pointer or the focus is on it.
  useEffect(() => {
    if (!playing || held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => { if (!document.hidden) go('next'); }, HOLD);
    return () => window.clearInterval(timer);
  }, [playing, held]);

  const current = devices[active];
  return <figure className="bjDevices" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}
    onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
    <div className="bjStage">
      {devices.map((device, index) => seen.includes(index) &&
        <img key={device.slug} src={folder + device.picture} width={device.width} height={device.height}
          alt={index === active ? device.alt[lang] : ''} aria-hidden={index === active ? undefined : true}
          data-active={index === active} fetchPriority={index ? undefined : 'high'} decoding={index ? 'async' : undefined} />)}
    </div>
    <figcaption aria-live={playing ? 'off' : 'polite'}><b>{current.name[lang]}</b> <span>{current.note[lang]}</span></figcaption>
    <div className="bjPicker" role="group" aria-label={en ? 'Device types' : '装置类型'}>
      {devices.map((device, index) =>
        <button type="button" key={device.slug} aria-pressed={index === active} onClick={() => { setPlaying(false); go(index); }}>
          <img src={folder + device.thumb} width="176" height="160" alt="" />
          <span>{device.tab[lang]}</span>
        </button>)}
    </div>
    <p className="bjDeviceNote">{en
      ? 'The spherical torus is EXL-50U. The other seven are schematic drawings made to show each concept, not engineering designs of particular machines.'
      : '球形环为 EXL-50U 装置图；其余七幅是为说明位形特点绘制的示意图，不对应具体装置的工程设计。'}</p>
  </figure>;
}
