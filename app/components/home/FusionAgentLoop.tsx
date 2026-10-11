import './fusion-agent-loop.css';

/** Concept illustration only: no connected agent, simulation run or device control. */
export default function FusionAgentLoop({ en }: { en: boolean }) {
  return <figure className="faIllustration" aria-label={en ? 'An AI agent exploring a virtual fusion environment' : '智能体在虚拟聚变环境中探索的概念示意'}>
    <div className="faSceneLabels">
      <div className="faSceneLabel" data-actor="agent">
        <span>{en ? 'RESEARCH AGENT' : '聚变科研智能体'}</span>
        <h3>FusionEvolve</h3>
        <p>{en ? 'Hypothesize · plan · learn' : '提出假设 · 规划探索 · 学习'}</p>
      </div>
      <div className="faExchange" role="group" aria-label={en ? 'Plans go to the environment; evaluation returns to the agent' : '智能体提出方案，虚拟环境返回评测反馈'}>
        <span data-from="agent" data-to="virtual-environment">{en ? 'Propose & explore' : '提出方案 · 推演'}<b aria-hidden="true">→</b></span>
        <span data-from="virtual-environment" data-to="agent"><b aria-hidden="true">←</b>{en ? 'Results & feedback' : '结果 · 评测反馈'}</span>
      </div>
      <div className="faSceneLabel" data-actor="virtual-environment">
        <span>{en ? 'VIRTUAL FUSION ENVIRONMENT' : '虚拟聚变环境'}</span>
        <h3>FusionDigital</h3>
        <p>{en ? 'Physics models · virtual experiments' : '物理模型 · 虚拟实验'}</p>
      </div>
    </div>
    <img className="faSceneImage" src="/images/story/agent-modular-environment.png" width="1536" height="1024" loading="lazy" alt={en ? 'Concept illustration: a modular computational core represents the agent, connected to a virtual tokamak with simulation grids and illustrative fields. Not a real experiment or an engineering model.' : '概念插画：模块化计算核心代表智能体，与包含计算网格、示意物理场和虚拟托卡马克的仿真环境相连。非真实实验或工程模型。'}/>
    <figcaption>
      <div className="faEvolution"><span aria-hidden="true">↶</span><strong>RSI</strong><span>{en ? 'Refine strategies & tools only after passing evaluation' : '评测通过，再更新策略与工具'}</span><span className="faVersion">Aₙ → Aₙ₊₁</span></div>
      <div className="faScope"><span>{en ? 'AI-GENERATED COLLABORATION CONCEPT' : 'AI 生成 · 协同概念示意'}</span><details><summary>{en ? 'About this diagram' : '图解说明'}</summary><p>{en ? 'The modular core is a visual metaphor for a software agent. The virtual device, fields and curves are illustrations, not simulation outputs or measurements. Feedback can inform evaluated revisions; it does not guarantee improvement. Real experiments still require expert authorization, independent validation and safety systems. This is a future collaboration concept, not a claim of a deployed autonomous loop.' : '模块化核心是软件智能体的视觉隐喻；虚拟装置、物理场与曲线均为插画，不是仿真结果或实测数据。反馈用于评测候选改进，不保证每轮进化。真实实验仍需专家授权、独立验证和安全系统。这是未来协同概念，不代表已部署自主实验闭环。'}</p></details></div>
    </figcaption>
  </figure>;
}
