import { memo, useId } from 'react';
import DeviceOutline from '../DeviceOutline';
import type { Frame } from './traces';

export const fluxLevels = [.2, .4, .6, .8, .95, 1] as const;
export const fluxColors = ['#ada3ff', '#66baff', '#4be2dd', '#91eeaf', '#ffe27a', '#ffae7e'] as const;

// Snapshot exporter: R=0.2…2.2 and Z=+1.9…−1.9 m → 200 × 380 SVG units.
const x = (r: number) => 100 * (r - .2);
const y = (z: number) => 100 * (1.9 - z);

// Each M starts a contour. Filling an open branch would add a fictitious chord.
function closedLoops(d: string) {
  return d.split('M').filter(part => {
    const xy = part.trim().split(' ');
    return xy.length >= 8 && xy[0] === xy.at(-2) && xy[1] === xy.at(-1);
  }).map(part => 'M' + part).join('');
}

type Props = { shot: number; frame: Frame; detailed?: boolean };

export default memo(function FluxContours({ shot, frame, detailed = false }: Props) {
  const clip = useId();
  const zTicks = detailed ? [-1.5, -1, -.5, 0, .5, 1, 1.5] : [-1, 0, 1];
  const rTicks = detailed ? [.5, 1, 1.5] : [.5, 1];
  return <svg viewBox={detailed ? '-46 12 239 388' : '-41 13 251 392'}
    role="img" aria-label={'#' + shot + ' EFIT · ' + frame.t + ' ms · R–Z (m) · ψₙ'} data-frame={frame.t}
    fontFamily="var(--mono)" fontSize={detailed ? 11 : 19} fill="#c1dad1">
    <defs>
      <clipPath id={clip}><DeviceOutline x={x} y={y} stroke="none" fill="white"/></clipPath>
    </defs>
    <rect x="0" y="25" width="133" height="330" fill="#081611" stroke="#50665e" strokeWidth=".7"/>
    {zTicks.map(z => <g key={z}>
      <path d={'M-3 ' + y(z) + 'h136'} stroke={z === 0 ? '#6e877e' : '#2a4039'} strokeWidth=".8"/>
      <text x="-7" y={y(z)} textAnchor="end" dy=".35em">{z}</text>
    </g>)}
    {rTicks.map(r => <g key={r}>
      <path d={'M' + x(r) + ' 25v333'} stroke="#2a4039" strokeWidth=".8"/>
      <text x={x(r)} y={detailed ? 371 : 375} textAnchor="middle">{r}</text>
    </g>)}
    <text textAnchor="middle" transform={detailed ? 'translate(-35 190) rotate(-90)' : 'translate(-29 190) rotate(-90)'}>Z / m</text>
    <text textAnchor="middle" x="66" y={detailed ? 391 : 398}>R / m</text>
    <g clipPath={'url(#' + clip + ')'}>
      <g opacity=".52">
        {frame.lines.map((d, i) => <path key={i} d={closedLoops(d)}
          fill={fluxColors[i]} fillRule="evenodd"/>).reverse()}
      </g>
      {frame.lines.map((d, i) => <path key={i} d={d} fill="none" stroke={fluxColors[i]} strokeLinejoin="round"
        strokeWidth={i === fluxLevels.length - 1 ? 2.3 : 1.4} vectorEffect="non-scaling-stroke"/>)}
    </g>
    <DeviceOutline x={x} y={y}/>
    <g transform="translate(146 190)">
      <text x="8" y="-119" fontWeight="bold" textAnchor="middle">ψₙ</text>
      {fluxLevels.map((level, i) => <g key={level} transform={'translate(0 ' + (90 - i * 36) + ')'}>
        <rect x="0" y="-17" width={detailed ? 9 : 7} height="34" rx="1" fill={fluxColors[i]}/>
        <text x="13" dy=".35em">{level}</text>
      </g>)}
    </g>
  </svg>;
});
