'use client';

import { useId, useState } from 'react';

const paths = [
  {
    label: ['AI 控制', 'AI control'],
    detail: ['磁诊断信号经反射内存送往推理端。PT-EFIT 重建磁面，R/Z 估计器同步跟踪位置，控制器将指令发给 PCS。', 'Reflective memory carries signals to the inference node. PT-EFIT reconstructs flux surfaces while an R/Z estimator tracks position. The controller sends commands to the PCS.'],
    wide: ['M179 112H220V54H324', 'M636 54H739V112H779'],
    narrow: ['M146 60V83H72V113', 'M72 176V206H146V228'],
  },
  {
    label: ['本地位置估计', 'Local sensing'],
    detail: ['PCS 也能从本地采集的信号快速估计等离子体位置，这一路不经过 AI 推理端。', 'The PCS also receives a fast position estimate from local measurements. This path bypasses AI inference.'],
    wide: ['M179 112H220V170H324', 'M636 170H739V112H779'],
    narrow: ['M146 60V83H222V113', 'M222 176V206H146V228'],
  },
  {
    label: ['电源与线圈', 'Supplies & coils'],
    detail: ['PCS 通过电源调节线圈电流，改变约束等离子体的磁场。诊断系统采集新的磁信号，下一轮控制随之开始。', 'The PCS adjusts coil currents through the power supplies. The resulting change in the magnetic field affects the plasma, and new measurements start the next cycle.'],
    wide: ['M863 144V267H609', 'M351 267H97V144'],
    narrow: ['M146 281V308', 'M243 333H331V34H243'],
  },
] as const;

export default function Communication({ en }: { en: boolean }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const lang = en ? 1 : 0;
  // Paint the selected route last so its shared inlet and outlet stay highlighted.
  const order = paths.map((_, i) => i).filter(i => i !== active).concat(active);
  function routes(narrow: boolean) {
    const key = narrow ? 'narrow' : 'wide';
    return <svg className={narrow ? 'shCircuitNarrow' : 'shCircuitWide'} viewBox={narrow ? '0 0 352 370' : '0 0 960 320'}
      preserveAspectRatio="none" aria-hidden="true">
      {order.map(i => {
        const arrow = id + key + i;
        return <g key={arrow} data-active={active === i}>
          <marker id={arrow} markerWidth="6" markerHeight="6" orient="auto" refX="5" refY="3">
            <path d="M0 0L6 3L0 6Z" fill="currentColor"/>
          </marker>
          {paths[i][key].map(d => <path key={d} d={d} stroke="currentColor" fill="none" strokeWidth="2"
            strokeLinejoin="round" markerEnd={`url(#${arrow})`}/>)}
        </g>;
      })}
    </svg>;
  }

  return <section id="communication" className="shInner shSection shScience">
    <p className="shKicker">03.3　/　{en ? 'COMMUNICATION' : '通信链路'}</p>
    <h2>{en ? 'The EXL-50U feedback loop' : '玄龙-50U 的控制闭环'}</h2>
    <figure className="shCircuit">
      <div role="group" aria-label={en ? 'Explore the two paths into the PCS and the feedback to EXL-50U' : '选择汇入 PCS 的两路信号或返回装置的执行路径'}>
        {routes(false)}
        {routes(true)}
        <strong className="shPlant">EXL-50U</strong>
        <strong className="shPCS">PCS</strong>
        {paths.map(({ label }, i) => <button key={label[0]} type="button" aria-pressed={active === i}
          aria-controls="shCircuitDetail" onClick={() => setActive(i)}>{label[lang]}</button>)}
      </div>
      <figcaption aria-live="polite" id="shCircuitDetail">{paths[active].detail[lang]}</figcaption>
    </figure>
  </section>;
}
