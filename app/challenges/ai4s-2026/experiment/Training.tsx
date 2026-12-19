import { codeFile } from '../competition';

export default function Training({ en }: { en: boolean }) {
  return <section className="shInner shSection shSplit shScience shTraining" id="training">
    <div>
      <p className="shKicker">03.1　/　{en ? 'SIMULATION' : '仿真模型'}</p>
      <h2>{en ? 'Faster training around an equilibrium' : '用 FGE 线性化加速训练'}</h2>
      <p>{en ? 'The FGE free-boundary solver evolves the plasma equilibrium together with the coil circuits. Near a reference equilibrium, replace repeated nonlinear solves with a discrete local model:' : '自由边界平衡演化求解器 FGE 联立求解线圈电路和等离子体平衡。选定参考平衡后，在它附近做线性化，得到离散模型：'}</p>
      <div className="shEquation">
        <math display="block" aria-label={en ? 'Linear dynamics of perturbations in discrete time' : '下一步状态偏差等于当前状态偏差和电压偏差的线性组合'}>
          <mi>δ</mi><msub><mi>x</mi><mrow><mi>k</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo>
          <mi>A</mi><mi>δ</mi><msub><mi>x</mi><mi>k</mi></msub><mo>+</mo>
          <mi>B</mi><mi>δ</mi><msub><mi>u</mi><mi>k</mi></msub>
        </math>
      </div>
      <p>{en ? 'δx and δu are changes in state and coil voltage from the reference. Reusing A and B makes batched training cheaper. For large excursions or a change of magnetic topology, check the policy again in the nonlinear model.' : 'δx 和 δu 分别是状态、线圈电压相对参考值的偏差。训练时复用矩阵 A 和 B，就能批量推演不同动作，不必每一步都解非线性方程。若位形偏离参考点或 X 点拓扑改变，要回到非线性模型复核。'}</p>
      <p>{en ? 'For example, train on 21743_300, then hold the policy fixed and try 21710_300 and 21710_200. These are preparation cases, not competition discharges.' : '例如，用 21743_300 训练，固定策略后换到 21710_300 和 21710_200 测试。这里是上机准备阶段的仿真算例，不是比赛实机炮号。'}</p>
      <div className="shMethodRefs">
        <a href="https://doi.org/10.1088/1361-6587/ae56b7" target="_blank" rel="noreferrer">{en ? 'FGE paper' : 'FGE 原理'}</a>
        <a href={codeFile('multi-shot','docs/cases.md')} target="_blank" rel="noreferrer">{en ? 'Multi-shot cases' : '多炮仿真算例'}</a>
      </div>
    </div>
    <div id="transfer">
      <p className="shKicker">03.2　/　{en ? 'TRANSFER' : '控制策略'}</p>
      <h2>{en ? 'When should the controller act?' : '真机上，何时该调整磁场？'}</h2>
      <p>{en ? 'A shift in the measured plasma position can come from real motion or sensor noise. A Kalman filter combines a model prediction with new measurements to estimate the position. Acting on every fluctuation can push the plasma away from its target.' : '磁探针信号的波动，既可能来自等离子体的位移，也可能来自测量噪声。卡尔曼（Kalman）滤波可以结合模型预测和实时测量来估计位置，减少噪声引起的误调节。'}</p>
      <p>{en ? 'Even when the plasma moves, the coils cannot respond instantly. Training can account for voltage limits and supply dynamics. Domain randomization varies the initial equilibrium, adds noise and introduces random delays in sensing and actuation. A new discharge then tests whether the policy still corrects the motion without overshooting.' : '从发出指令到线圈电流改变，还要等电源响应。如果控制器在这段时间里反复加大修正，等离子体就可能越过目标位置。训练时可模拟电源限幅和响应过程，再用域随机化改变初始位形、噪声强度，并在采集与执行环节引入随机延迟，检验策略在不同工况下能否平稳纠偏。'}</p>
      <div className="shMethodRefs">
        <a href={codeFile('xpt-semifinal','docs/power_supply_model.md')} target="_blank" rel="noreferrer">{en ? 'Semifinal supply model' : '复赛电源模型'}</a>
      </div>
    </div>
  </section>;
}
