// The device pictures at the top of Problem 1. The first is the EXL-50U cutaway; the other seven are
// schematic cutaways drawn for this page in the same form (see README.md, "Pictures and video").
export const folder = '/images/beijing-challenge/';

export type Device = {
  slug: string;
  picture: string;
  thumb: string;
  width: number;
  height: number;
  name: readonly [string, string];
  /** Short label under the thumbnail. */
  tab: readonly [string, string];
  note: readonly [string, string];
  alt: readonly [string, string];
};

const drawn = (slug: string, name: Device['name'], note: Device['note'], alt: Device['alt'], tab: Device['tab'] = name): Device =>
  ({ slug, picture: 'devices/' + slug + '.webp', thumb: 'devices/' + slug + '-thumb.webp', width: 1240, height: 1120, name, tab, note, alt });

export const devices: readonly Device[] = [
  {
    slug: 'spherical-torus', picture: 'device.webp', thumb: 'devices/spherical-torus-thumb.webp', width: 620, height: 645,
    name: ['球形环', 'Spherical torus'], tab: ['球形环', 'Spherical torus'],
    note: ['EXL-50U 装置剖视与等离子体截面', 'EXL-50U cutaway with plasma cross section'],
    alt: ['球形环装置剖视图，右侧叠加等离子体截面', 'Cutaway of a spherical torus with a plasma cross section on the right'],
  },
  drawn('tokamak', ['托卡马克', 'Tokamak'],
    ['环向场线圈加等离子体电流，约束出 D 形截面', 'Toroidal field coils and the plasma current hold a D-shaped plasma'],
    ['托卡马克剖视示意图：D 形环向场线圈、中心螺线管和真空室切开一角，露出两个带 X 点的等离子体截面', 'Schematic cutaway of a tokamak: D-shaped toroidal field coils, central solenoid and vacuum vessel opened to show two plasma cross sections with X-points']),
  drawn('stellarator', ['仿星器', 'Stellarator'],
    ['扭曲的线圈直接产生螺旋磁场，截面沿环向变化', 'Twisted coils make the helical field, and the cross section changes around the ring'],
    ['仿星器剖视示意图：扭曲的模块化线圈套在扭转的真空室外，两端露出形状不同的等离子体截面', 'Schematic cutaway of a stellarator: twisted modular coils around a twisted vessel, with two plasma cross sections of different shape']),
  drawn('frc', ['场反位形', 'Field-reversed configuration'],
    ['直线装置里的闭合磁面，压强在离轴处最高', 'Closed field lines inside a linear machine, with pressure peaking off the axis'],
    ['场反位形剖视示意图：直线真空室外套一排环形线圈，中部是椭球形等离子体，两端为形成段', 'Schematic cutaway of a field-reversed configuration: a linear vessel in a row of ring coils, an ellipsoidal plasma in the middle and formation sections at both ends'],
    ['场反位形', 'FRC']),
  drawn('mirror', ['磁镜', 'Magnetic mirror'],
    ['两端的强磁场把等离子体反射回中间', 'Strong fields at both ends reflect the plasma back to the middle'],
    ['磁镜剖视示意图：两个大线圈之间的等离子体在喉部收窄，在两端扩张室散开', 'Schematic cutaway of a magnetic mirror: plasma between two large coils narrows in the throats and fans out in the end tanks'],
    ['磁镜', 'Mirror']),
  drawn('dipole', ['偶极场', 'Levitated dipole'],
    ['悬浮的超导环产生偶极磁场，等离子体环绕其外', 'A levitated superconducting ring makes a dipole field with the plasma around it'],
    ['偶极场剖视示意图：大真空室中央悬浮一个超导环，环的两侧是等离子体截面', 'Schematic cutaway of a levitated dipole: a superconducting ring floats in a large vessel with plasma cross sections on both sides'],
    ['偶极场', 'Dipole']),
  drawn('z-pinch', ['Z 箍缩', 'Z-pinch'],
    ['轴向电流自身的磁场把等离子体箍成细柱', 'The axial current’s own magnetic field squeezes the plasma into a thin column'],
    ['Z 箍缩剖视示意图：同轴电极之间的等离子体在内电极前端汇成一条细柱，外围是环绕的磁力线', 'Schematic cutaway of a Z-pinch: plasma between coaxial electrodes gathers into a thin column beyond the inner electrode, ringed by magnetic field lines']),
  drawn('laser', ['激光聚变', 'Laser fusion'],
    ['多束激光从四周同时压缩靶丸', 'Many laser beams compress a fuel capsule from all sides'],
    ['激光聚变剖视示意图：球形靶室切开，多束激光从四周汇聚到中心的靶丸', 'Schematic cutaway of laser fusion: a spherical target chamber opened to show laser beams converging on the capsule at its centre']),
];
