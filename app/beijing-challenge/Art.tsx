import type { ReactNode } from 'react';
import { main, minis } from './art-data';

// One illustration per problem, drawn in the palette of the other figures on these pages.
// All three are schematic. The flux surfaces come from exact analytic equilibria (art-data.ts).
const CREAM = '#f6f0e2';
const MINT = '#87e8cb';
const ORANGE = '#ffad84';
const MUTED = '#c0d6cd';
const MONO = { fontFamily: 'var(--mono)' } as const;

type Art = { en: boolean; tag: string };
type Point = readonly [number, number];
const line = (points: readonly Point[]) => 'M' + points.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L');

function Frame({ id, tag, note, label, children }: { id: string; tag: string; note: string; label: string; children: ReactNode }) {
  return <svg className="bjArt" viewBox="0 0 640 360" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id={'bjArtGlow' + id} cx="66%" cy="46%" r="62%">
        <stop offset="0" stopColor="#32473e" />
        <stop offset="1" stopColor="#101a17" />
      </radialGradient>
    </defs>
    <rect width="640" height="360" fill={'url(#bjArtGlow' + id + ')'} />
    <path d={Array.from({ length: 31 }, (_, i) => 'M' + (20 + i * 20) + ' 0V360').join('') + Array.from({ length: 17 }, (_, i) => 'M0 ' + (20 + i * 20) + 'H640').join('')} stroke="#a5cec4" strokeOpacity=".07" />
    {children}
    <g fontSize="11" style={MONO} letterSpacing=".08em">
      <path d="M24 26H46" stroke={ORANGE} strokeWidth="2" />
      <text x="54" y="30" fill={ORANGE}>{tag}</text>
      <text x="616" y="30" textAnchor="end" fill={MUTED}>{note}</text>
    </g>
  </svg>;
}

// ---------------------------------------------------------------- Problem 1: many concepts, one brief
const CONCEPTS = [
  ['托卡马克', 'Tokamak'], ['球形环', 'Spherical torus'], ['仿星器', 'Stellarator'], ['场反位形', 'FRC'],
  ['磁镜', 'Mirror'], ['偶极场', 'Dipole'], ['Z 箍缩', 'Z-pinch'], ['激光聚变', 'Laser fusion'],
] as const;

// A stellarator seen from above, flattened for perspective: a five-period ring whose width breathes with
// the changing cross-section, its magnetic axis, and modular coils that lean one way and then the other.
const polar = (r: number, phi: number) => (r * Math.cos(phi)).toFixed(1) + ' ' + (r * Math.sin(phi) * 0.62).toFixed(1);
const ring = (radius: (phi: number) => number) =>
  'M' + Array.from({ length: 72 }, (_, i) => polar(radius(i / 36 * Math.PI), i / 36 * Math.PI)).join('L') + 'Z';
const outer = (phi: number) => 46 + 5 * Math.cos(5 * phi);
const inner = (phi: number) => 26 - 4 * Math.cos(5 * phi);
const STELLARATOR_OUT = ring(outer);
const STELLARATOR_IN = ring(inner);
const STELLARATOR_AXIS = ring(phi => (outer(phi) + inner(phi)) / 2);
const STELLARATOR_COILS = Array.from({ length: 15 }, (_, i) => {
  const phi = (i + 0.5) / 15 * 2 * Math.PI;
  const lean = 0.15 * Math.sin(5 * phi);
  const from = inner(phi) - 4;
  const step = (outer(phi) + 4 - from) / 3;
  return 'M' + polar(from, phi - lean) + 'C' + polar(from + step, phi + lean) + ' ' + polar(from + 2 * step, phi - lean) + ' ' + polar(from + 3 * step, phi + lean);
}).join('');
const mirrorLine = (pinch: number, bulge: number, sign: 1 | -1) =>
  'M-62 ' + sign * (pinch + 2) + 'C-52 ' + sign * (pinch + 1) + ' -46 ' + sign * pinch + ' -40 ' + sign * pinch
  + 'C-24 ' + sign * pinch + ' -18 ' + sign * bulge + ' 0 ' + sign * bulge
  + 'C18 ' + sign * bulge + ' 24 ' + sign * pinch + ' 40 ' + sign * pinch
  + 'C46 ' + sign * pinch + ' 52 ' + sign * (pinch + 1) + ' 62 ' + sign * (pinch + 2);

function concept(index: number): ReactNode {
  const plasma = { fill: ORANGE, fillOpacity: 0.22, stroke: ORANGE, strokeWidth: 1.3 } as const;
  const coil = { fill: 'none', stroke: CREAM, strokeWidth: 1.2 } as const;
  const field = { fill: 'none', stroke: MINT, strokeWidth: 1 } as const;
  switch (index) {
    case 0: // conventional tokamak, poloidal cross section
      return <>
        <rect x="-5" y="-36" width="10" height="72" {...coil} />
        {[1, -1].map(side => <g key={side} transform={'scale(' + side + ' 1)'}>
          <rect x="22" y="-34" width="40" height="68" rx="13" {...coil} strokeOpacity=".75" />
          <g transform="translate(11.8 -60.9) scale(.42)">
            <path d={minis[0].rings[0]} {...plasma} strokeWidth={3.1} />
            <path d={minis[0].rings[1]} fill="none" stroke={ORANGE} strokeWidth={1.9} strokeOpacity=".6" />
            <path d={minis[0].rings[2]} fill="none" stroke={ORANGE} strokeWidth={1.9} strokeOpacity=".6" />
          </g>
        </g>)}
      </>;
    case 1: // spherical torus: the low aspect ratio double null of art-data
      return <>
        <rect x="-3.5" y="-44" width="7" height="88" {...coil} />
        {[1, -1].map(side => <g key={side} transform={'scale(' + side + ' 1)'}>
          <path d="M3.5 -44H38Q58 -44 58 -24V24Q58 44 38 44H3.5" {...coil} strokeOpacity=".75" />
          <g transform="translate(0 -57) scale(.3)">
            <path d={main.boundary} {...plasma} strokeWidth={4.3} />
            <path d={main.surfaces[1]} fill="none" stroke={ORANGE} strokeWidth={2.7} strokeOpacity=".6" />
            <path d={main.surfaces[3]} fill="none" stroke={ORANGE} strokeWidth={2.7} strokeOpacity=".6" />
          </g>
        </g>)}
      </>;
    case 2: // stellarator: a twisted ring with non-planar coils
      return <>
        <path d={STELLARATOR_OUT + STELLARATOR_IN} fillRule="evenodd" {...plasma} />
        <path d={STELLARATOR_AXIS} fill="none" stroke={ORANGE} strokeWidth={0.9} strokeOpacity=".7" strokeDasharray="2.5 2.5" />
        <path d={STELLARATOR_COILS} {...coil} strokeLinecap="round" />
      </>;
    case 3: // field-reversed configuration in a linear solenoid
      return <>
        {[-50, -30, -10, 10, 30, 50].map(x => <g key={x}>
          <rect x={x - 4} y="-33" width="8" height="8" {...coil} />
          <rect x={x - 4} y="25" width="8" height="8" {...coil} />
        </g>)}
        <path d="M-62 -19C-30 -19 -30 -21 0 -21C30 -21 30 -19 62 -19M-62 19C-30 19 -30 21 0 21C30 21 30 19 62 19" {...field} />
        <ellipse rx="36" ry="15" {...plasma} />
        <ellipse cy="-7" rx="21" ry="4" fill="none" stroke={ORANGE} strokeOpacity=".7" />
        <ellipse cy="7" rx="21" ry="4" fill="none" stroke={ORANGE} strokeOpacity=".7" />
        <path d="M-62 0H62" stroke={CREAM} strokeOpacity=".35" strokeDasharray="3 3" />
      </>;
    case 4: // magnetic mirror: field pinched at both coils
      return <>
        <ellipse rx="24" ry="13" {...plasma} />
        {[[4, 10], [7, 21], [10, 32]].map(([pinch, bulge]) => <path key={pinch} d={mirrorLine(pinch, bulge, 1) + mirrorLine(pinch, bulge, -1)} {...field} />)}
        {[-40, 40].map(x => <g key={x}>
          <rect x={x - 5} y="-27" width="10" height="13" rx="2" {...coil} fill="#101a17" />
          <rect x={x - 5} y="14" width="10" height="13" rx="2" {...coil} fill="#101a17" />
        </g>)}
      </>;
    case 5: // levitated dipole: a floating ring and its field
      return <>
        <ellipse rx="61" ry="44" fill="none" stroke={CREAM} strokeOpacity=".4" />
        {[1, -1].map(side => <g key={side} transform={'scale(' + side + ' 1)'}>
          <ellipse cx="33" rx="23" ry="19" {...plasma} />
          <ellipse cx="24" rx="14" ry="11" fill="#101a17" stroke={ORANGE} strokeWidth="1" />
          {[[19, 9, 6.5], [33, 23, 19], [36, 26, 30]].map(([cx, rx, ry]) => <ellipse key={ry} cx={cx} rx={rx} ry={ry} {...field} />)}
          <circle cx="10" r="4.2" {...coil} fill="#101a17" strokeWidth={1.6} />
        </g>)}
      </>;
    case 6: // Z-pinch: axial current, azimuthal field
      return <>
        <rect x="-5" y="-33" width="10" height="66" rx="5" {...plasma} />
        {[-19, 0, 19].map(y => <ellipse key={y} cy={y} rx="24" ry="6.5" {...field} />)}
        <rect x="-5" y="-33" width="10" height="66" rx="5" fill={ORANGE} fillOpacity=".16" stroke="none" />
        <rect x="-24" y="-40" width="48" height="6" rx="1.5" {...coil} fill="#101a17" />
        <rect x="-24" y="34" width="48" height="6" rx="1.5" {...coil} fill="#101a17" />
        <path d="M38 22V-20M33.5 -13L38 -22L42.5 -13" {...coil} />
      </>;
    default: // laser fusion: beams converging on a capsule
      return <>
        {Array.from({ length: 8 }, (_, i) => {
          const a = i / 8 * 2 * Math.PI + 0.39;
          const at = (r: number, da = 0) => (r * Math.cos(a + da)).toFixed(1) + ' ' + (r * Math.sin(a + da)).toFixed(1);
          return <path key={i} d={'M' + at(46) + 'L' + at(15) + 'M' + at(21, 0.16) + 'L' + at(15) + 'L' + at(21, -0.16)} {...field} />;
        })}
        <circle r="10.5" {...coil} />
        <circle r="6" {...plasma} fillOpacity={0.5} />
      </>;
  }
}

function DesignArt({ en, tag }: Art) {
  return <Frame id="1" tag={tag} note={en ? 'ANY CONCEPT MAY ENTER' : '位形路线不限'}
    label={en ? 'Eight simplified fusion concepts: tokamak, spherical torus, stellarator, field-reversed configuration, magnetic mirror, levitated dipole, Z-pinch and laser fusion.' : '八种聚变装置的简化示意：托卡马克、球形环、仿星器、场反位形、磁镜、偶极场、Z 箍缩和激光聚变。'}>
    {CONCEPTS.map(([zh, name], i) => {
      const cx = 98 + (i % 4) * 148;
      const cy = 104 + Math.floor(i / 4) * 142;
      return <g key={zh}>
        <g transform={'translate(' + cx + ' ' + cy + ')'}>{concept(i)}</g>
        <text x={cx} y={cy + 66} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={CREAM}>{en ? name : zh}</text>
      </g>;
    })}
  </Frame>;
}

// ---------------------------------------------------------------- Problem 2: one equilibrium, fast and to tolerance
const VESSEL = 'M34 46H140Q186 46 186 92V288Q186 334 140 334H34Z';
const DECADE = 13.5;                                   // pixels per decade of residual
const residual = (start: number, values: readonly number[]) => line(values.map((value, i) => [start + i * 30, 52 - Math.log10(value) * DECADE] as const));
const BASELINE = [1, 3e-1, 6e-2, 1e-2, 1.6e-3, 2.5e-4, 4e-5, 6e-6, 9e-7, 1.4e-7] as const;
const ASSISTED = [2e-3, 4e-5, 8e-7, 2e-8] as const;

function SimulationArt({ en, tag }: Art) {
  const t = (zh: string, english: string) => en ? english : zh;
  const cross = (x: number, y: number, r: number) => 'M' + (x - r) + ' ' + (y - r) + 'L' + (x + r) + ' ' + (y + r) + 'M' + (x - r) + ' ' + (y + r) + 'L' + (x + r) + ' ' + (y - r);
  return <Frame id="2" tag={tag} note="129 × 129"
    label={t('左侧是计算网格上的一帧自由边界平衡：闭合磁面、带两个 X 点的分离面和装置内壁。右上是残差随迭代下降的示意，AI 辅助的求解更快降到门槛以下。右下是四种不同形状的平衡。',
      'Left: one free-boundary equilibrium on the computational grid, with closed flux surfaces, a separatrix with two X-points and the wall. Top right: residual falling with iterations, the AI-assisted solve reaching the threshold sooner. Bottom right: four equilibria of different shape.')}>
    <defs>
      <clipPath id="bjArtVessel"><path d={VESSEL} /></clipPath>
      <pattern id="bjArtMesh" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M7 0H0V7" fill="none" stroke={MINT} strokeOpacity=".16" strokeWidth=".7" /></pattern>
    </defs>
    <g transform="translate(40 34) scale(.77)">
      <rect x="6" y="12" width="208" height="356" fill="url(#bjArtMesh)" stroke={CREAM} strokeOpacity=".3" />
      <path d={VESSEL} fill="none" stroke={CREAM} strokeWidth="1.6" />
      <g clipPath="url(#bjArtVessel)" fill="none">
        {main.scrapeOff.map(d => <path key={d} d={d} stroke={MINT} strokeOpacity=".35" />)}
        {main.surfaces.map((d, i) => <path key={d} d={d} stroke={MINT} strokeWidth="1.3" strokeOpacity={0.45 + i * 0.12} />)}
        {main.separatrix.map(d => <path key={d} d={d} stroke={ORANGE} strokeWidth="2.2" />)}
      </g>
      <path d={main.xPoints.map(([x, y]) => cross(x, y, 5)).join('')} stroke={CREAM} strokeWidth="1.8" />
      <path d={'M' + (main.axis[0] - 6) + ' ' + main.axis[1] + 'h12M' + main.axis[0] + ' ' + (main.axis[1] - 6) + 'v12'} stroke={CREAM} strokeWidth="1.8" />
    </g>
    <g fontSize="10.5" style={MONO} fill={MUTED}>
      <text x="48" y="342">R →</text>
      <text x="205" y="342" textAnchor="end">ψ(R, Z)</text>
      <path d="M296 44V160H606" fill="none" stroke={MUTED} strokeOpacity=".7" />
      {[0, 3, 6].map(power => <text key={power} x="288" y={56 + power * DECADE} textAnchor="end">10<tspan dy="-4" fontSize="8">{power ? '−' + power : '0'}</tspan></text>)}
      <text x="296" y="38">{t('残差', 'residual')}</text>
      <text x="606" y="174" textAnchor="end">{t('迭代步', 'iterations')}</text>
      <path d={'M296 ' + (52 + 6 * DECADE) + 'H606'} stroke={ORANGE} strokeDasharray="5 4" />
      <text x="606" y={47 + 6 * DECADE} textAnchor="end" fill={ORANGE}>{t('精度门槛', 'tolerance')}</text>
      <path d={residual(296, BASELINE)} fill="none" stroke={CREAM} strokeOpacity=".7" strokeWidth="1.6" strokeDasharray="2 3" />
      <path d={residual(296, ASSISTED)} fill="none" stroke={MINT} strokeWidth="2.2" />
      {ASSISTED.map((value, i) => <circle key={value} cx={296 + i * 30} cy={52 - Math.log10(value) * DECADE} r="3" fill={MINT} />)}
      <text x="394" y={96} fill={MINT}>{t('AI 辅助', 'AI-assisted')}</text>
      <text x="470" y={84} fill={CREAM}>{t('基础求解', 'baseline')}</text>
      <text x="296" y="204">{t('换一台装置，换一种位形', 'another machine, another shape')}</text>
    </g>
    {minis.map(({ id, axis, rings }, i) => <g key={id}>
      <g transform={'translate(' + (300 + i * 80) + ' 214) scale(.36)'} fill="none" stroke={MINT}>
        <path d={rings[0]} strokeWidth="4.2" />
        <path d={rings[1]} strokeWidth="2.4" strokeOpacity=".6" />
        <path d={rings[2]} strokeWidth="2.4" strokeOpacity=".6" />
        <circle cx={axis[0]} cy={axis[1]} r="4" fill={CREAM} stroke="none" />
      </g>
      <text x={326 + i * 80} y="336" textAnchor="middle" fontSize="10.5" style={MONO} fill={MUTED}>{id}</text>
    </g>)}
  </Frame>;
}

// ---------------------------------------------------------------- Problem 3: three loops through one pulse
const X = (ms: number) => 96 + ms * 0.56;
const lane = (base: number, gain: number, points: readonly Point[]) => line(points.map(([ms, value]) => [X(ms), base - value * gain] as const));
const CURRENT_REF: readonly Point[] = [[0, 30], [300, 400], [600, 400], [820, 0]];
const CURRENT: readonly Point[] = [[0, 26], [40, 62], [90, 128], [150, 208], [210, 286], [262, 352], [296, 394], [318, 414], [345, 405], [380, 398], [430, 401], [500, 400], [560, 400], [600, 401], [624, 366], [670, 280], [720, 188], [770, 96], [812, 22], [826, 6]];
const DENSITY_REF: readonly Point[] = [[50, 0.12], [300, 0.62], [380, 0.62], [430, 0.9], [560, 0.9], [700, 0.3], [820, 0.04]];
const DENSITY: readonly Point[] = [[50, 0.1], [100, 0.2], [160, 0.33], [220, 0.45], [280, 0.56], [320, 0.63], [360, 0.61], [395, 0.64], [425, 0.78], [450, 0.9], [470, 0.93], [500, 0.89], [540, 0.91], [572, 0.88], [620, 0.7], [680, 0.42], [740, 0.22], [800, 0.08], [826, 0.04]];
const PUFFS = [60, 90, 120, 150, 185, 220, 255, 290, 388, 400, 412, 424, 436, 480, 530] as const;
const HEATING: readonly Point[] = [[400, 0], [400, 1], [500, 1], [500, 0.6], [540, 0.6], [540, 0]];
const ENERGY: readonly Point[] = [[0, 0.02], [150, 0.08], [300, 0.16], [400, 0.18], [420, 0.36], [445, 0.55], [470, 0.68], [500, 0.78], [520, 0.72], [540, 0.66], [560, 0.5], [590, 0.34], [630, 0.22], [700, 0.12], [780, 0.05], [826, 0.02]];

function OperationArt({ en, tag }: Art) {
  const t = (zh: string, english: string) => en ? english : zh;
  const now = X(470);
  return <Frame id="3" tag={tag} note={t('每毫秒一步', 'ONE STEP PER MILLISECOND')}
    label={t('一次放电中的三条曲线：等离子体电流跟随参考爬升、平顶再下降；密度由充气控制，在平顶段上一个台阶；平顶段注入加热，储能随之上升。加热和密度先于电流退出。',
      'Three traces through one pulse. Plasma current follows its reference up, along the plateau and down. Density, controlled by gas fuelling, steps up on the plateau. Heating is applied on the plateau and stored energy rises with it. Heating and density are withdrawn before the current.')}>
    <g fontSize="10.5" style={MONO} fill={MUTED}>
      {[126, 206, 292].map(y => <path key={y} d={'M96 ' + y + 'H604'} stroke="#b3cab7" strokeOpacity=".28" />)}
      {[0, 300, 600].map(ms => <g key={ms}>
        <path d={'M' + X(ms) + ' 48V298'} stroke="#b3cab7" strokeOpacity=".2" strokeDasharray="3 4" />
        <text x={X(ms)} y="316" textAnchor="middle">{ms}</text>
      </g>)}
      <text x="604" y="316" textAnchor="end">ms</text>

      <path d={lane(126, 0.165, CURRENT_REF)} fill="none" stroke={CREAM} strokeOpacity=".5" strokeDasharray="5 4" />
      <path d={lane(126, 0.165, CURRENT)} fill="none" stroke={CREAM} strokeWidth="2.4" />
      <text x="40" y="96" fontSize="15" fill={CREAM}>I<tspan dy="4" fontSize="10">p</tspan></text>
      <text x="604" y="60" textAnchor="end" fill={CREAM}>{t('12 路线圈电压', '12 coil voltages')}</text>

      <path d={lane(206, 56, DENSITY_REF)} fill="none" stroke={MINT} strokeOpacity=".5" strokeDasharray="5 4" />
      <path d={lane(206, 56, DENSITY)} fill="none" stroke={MINT} strokeWidth="2.4" />
      <path d={PUFFS.map((ms, i) => 'M' + X(ms) + ' 214v' + (5 + (i * 7) % 5)).join('')} stroke={MINT} strokeOpacity=".75" strokeWidth="1.6" />
      <text x="40" y="180" fontSize="15" fill={MINT}>n<tspan dy="4" fontSize="10">e</tspan></text>
      <text x="604" y="146" textAnchor="end" fill={MINT}>{t('充气', 'gas fuelling')}</text>

      <path d={lane(292, 50, HEATING) + 'Z'} fill={ORANGE} fillOpacity=".22" stroke={ORANGE} strokeOpacity=".8" />
      <path d={lane(292, 50, ENERGY)} fill="none" stroke={ORANGE} strokeWidth="2.4" />
      <text x="40" y="270" fontSize="15" fill={ORANGE}>W</text>
      <text x="604" y="238" textAnchor="end" fill={ORANGE}>{t('加热功率', 'heating power')}</text>

      <path d={'M' + now + ' 44V298'} stroke={CREAM} strokeOpacity=".75" />
      <circle cx={now} cy={126 - 400 * 0.165} r="4" fill={CREAM} />
      <circle cx={now} cy={206 - 0.93 * 56} r="4" fill={MINT} />
      <circle cx={now} cy={292 - 0.68 * 50} r="4" fill={ORANGE} />
    </g>
  </Frame>;
}

export function ProblemArt({ index, en, tag }: { index: number } & Art) {
  const Component = [DesignArt, SimulationArt, OperationArt][index];
  return <Component en={en} tag={tag} />;
}
