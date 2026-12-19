import { codeFile } from '../competition';

type Lang = { en: boolean };

export function Equilibrium({ en }: Lang) {
  return <section className="shInner shSection shSplit shScience shDerivation">
    <div>
      <p className="shKicker">02.2　/　{en ? 'MAGNETIC EQUILIBRIUM' : '科学计算 · 磁平衡'}</p>
      <h2>{en ? 'What sets the plasma boundary?' : '什么决定了等离子体边界？'}</h2>
      <p>{en ? 'At a given instant, assume a static, axisymmetric plasma. The magnetic force balances the pressure gradient. This gives the Grad–Shafranov equation inside the plasma:' : '先看一个时刻。在轴对称、静态的近似下，磁场对电流的作用力与压强梯度平衡。等离子体内部满足 Grad–Shafranov 方程：'}</p>
      <div className="shEquation">
        <math display="block" aria-label={en ? 'Static magnetic force balance' : '静磁力平衡'}>
          <mi>J</mi><mo>×</mo><mi>B</mi><mo>=</mo><mo>∇</mo><mi>p</mi>
        </math>
        <math display="block" aria-label={en ? 'Grad–Shafranov equation inside the plasma' : '等离子体内部的 Grad–Shafranov 方程'}>
          <msup><mi>Δ</mi><mo>∗</mo></msup><mi>ψ</mi><mo>=</mo><mo>−</mo>
          <msub><mi>μ</mi><mn>0</mn></msub><msup><mi>R</mi><mn>2</mn></msup>
          <mfrac><mrow><mi>d</mi><mi>p</mi></mrow><mrow><mi>d</mi><mi>ψ</mi></mrow></mfrac>
          <mo>−</mo><mi>F</mi><mfrac><mrow><mi>d</mi><mi>F</mi></mrow><mrow><mi>d</mi><mi>ψ</mi></mrow></mfrac>
        </math>
        <math display="block" aria-label={en ? 'The axisymmetric flux operator' : '轴对称磁通算子'}>
          <msup><mi>Δ</mi><mo>∗</mo></msup><mi>ψ</mi><mo>=</mo>
          <msub><mo>∂</mo><mi>RR</mi></msub><mi>ψ</mi><mo>−</mo>
          <mfrac><mrow><msub><mo>∂</mo><mi>R</mi></msub><mi>ψ</mi></mrow><mi>R</mi></mfrac>
          <mo>+</mo><msub><mo>∂</mo><mi>ZZ</mi></msub><mi>ψ</mi>
        </math>
      </div>
      <p>{en ? 'J is current density (A/m²), B the magnetic field (T), p the pressure (Pa) and μ₀ the vacuum permeability. The profiles p and F = R Bφ depend on poloidal flux per radian ψ (Wb/rad). External coils and surrounding conductors also shape the boundary.' : 'J 是电流密度（A/m²），B 是磁场（T），μ₀ 是真空磁导率。压强 p（Pa）和环向场函数 F = R Bφ 都是极向磁通 ψ（Wb/rad）的函数。求自由边界时，还要计入外部线圈和周围导体产生的磁场。'}</p>
      <a className="shExternal" href="https://magnetohydrodynamics.physics.wisc.edu/lecture10.html" target="_blank" rel="noreferrer">{en ? 'Physics background · deriving the equation' : '物理背景 · 磁平衡方程推导'} ↗</a>
    </div>
    <div>
      <p className="shKicker">R–Z　/　{en ? 'SIMULATION GRID' : '仿真网格'}</p>
      <h3>{en ? 'Recover the poloidal field' : '从磁通求极向磁场'}</h3>
      <p>{en ? 'The public XPT example reshapes Fx into 66 radial by 65 vertical samples. Differentiate with respect to the coordinates R and Z in metres, then interpolate both derivatives at each target.' : '公开的 XPT 算例将 Fx 还原为 66 × 65 的磁通网格。沿径向 R 和竖直方向 Z（单位 m）求偏导，再把两个偏导数插值到目标点。'}</p>
      <div className="shEquation">
        <math display="block" aria-label={en ? 'Radial and vertical components of the poloidal field' : '极向场的径向、竖直分量'}>
          <msub><mi>B</mi><mi>R</mi></msub><mo>=</mo><mo>−</mo>
          <mfrac><mn>1</mn><mi>R</mi></mfrac>
          <mfrac><mrow><mo>∂</mo><mi>ψ</mi></mrow><mrow><mo>∂</mo><mi>Z</mi></mrow></mfrac>
          <mo>,</mo><msub><mi>B</mi><mi>Z</mi></msub><mo>=</mo>
          <mfrac><mn>1</mn><mi>R</mi></mfrac>
          <mfrac><mrow><mo>∂</mo><mi>ψ</mi></mrow><mrow><mo>∂</mo><mi>R</mi></mrow></mfrac>
        </math>
        <math display="block" aria-label={en ? 'Magnitude of the poloidal field' : '极向磁场大小'}>
          <msub><mi>B</mi><mi>pol</mi></msub><mo>=</mo>
          <msqrt><msubsup><mi>B</mi><mi>R</mi><mn>2</mn></msubsup><mo>+</mo><msubsup><mi>B</mi><mi>Z</mi><mn>2</mn></msubsup></msqrt>
        </math>
      </div>
      <p>{en ? 'An X-point has zero poloidal field, even when the toroidal field is strong. These are physical relations for interpreting a snapshot. The FGE/HFM environment advances the simulation; the policy supplies voltages.' : 'X 点处消失的是极向场，环向场仍可很强。这些方程解释单帧的磁平衡；比赛中由 FGE/HFM 环境推进时间，参赛算法负责输出电压。'}</p>
      <a className="shExternal" href={codeFile('xpt-semifinal','environment/xpt_utils.py')} target="_blank" rel="noreferrer">{en ? 'Competition code · grid and gradient' : '复赛代码 · 网格还原与梯度计算'} ↗</a>
    </div>
  </section>;
}

export function VoltageLaw({ en }: Lang) {
  return <details className="shCalc">
    <summary>{en ? 'Voltage limits, delay and calibration' : '复赛电源方程 · 限幅、延迟与标定'}</summary>
    <p>{en ? 'For one channel, U is its voltage limit. Default values: CS 1,500 V; PF1–2 231 V; PF3–6 173 V; PF7–10 348 V; VS 80 V. Clip the command to ±U and read it back d steps later. CS/PF delays are sampled over 2–5 ms and VS over 0–1 ms, rounded to 1 ms steps.' : '按单通道计算，U 表示满幅电压。默认 CS 为 1,500 V，PF1–2 为 231 V，PF3–6 为 173 V，PF7–10 为 348 V，VS 为 80 V。指令先限幅，再延迟 d 步。默认 CS/PF 每步在 2–5 ms、VS 在 0–1 ms 内抽取延迟，按 1 ms 步长取整。'}</p>
    <div className="shEquation">
      <math display="block" aria-label={en ? 'Convert the delayed, clipped command to phase' : '延迟和限幅后的指令转换为目标相位'}>
        <msubsup><mi>α</mi><mi>k</mi><mo>∗</mo></msubsup><mo>=</mo><mi>arcsin</mi><mo>(</mo>
        <mfrac><mrow><mi>clip</mi><mo>(</mo><msub><mi>u</mi><mrow><mi>k</mi><mo>−</mo><mi>d</mi></mrow></msub>
        <mo>,</mo><mo>−</mo><mi>U</mi><mo>,</mo><mi>U</mi><mo>)</mo></mrow><mi>U</mi></mfrac><mo>)</mo>
      </math>
      <math display="block" aria-label={en ? 'Limit phase increments to 7.2 degrees' : '每步相位变化不超过 7.2 度'}>
        <mi>Δα</mi><mo>=</mo><msubsup><mi>α</mi><mi>k</mi><mo>∗</mo></msubsup><mo>−</mo>
        <msub><mi>α</mi><mrow><mi>k</mi><mo>−</mo><mn>1</mn></mrow></msub>
      </math>
      <math display="block" aria-label={en ? 'Update the rectifier phase' : '更新整流相位'}>
        <msub><mi>α</mi><mi>k</mi></msub><mo>=</mo><msub><mi>α</mi><mrow><mi>k</mi><mo>−</mo><mn>1</mn></mrow></msub>
        <mo>+</mo><mi>clip</mi><mo>(</mo><mi>Δα</mi><mo>,</mo><mo>−</mo><mn>7.2°</mn><mo>,</mo><mn>7.2°</mn><mo>)</mo>
      </math>
      <math display="block" aria-label={en ? 'Voltage after the power supply model' : '标定后送入仿真器的电压'}>
        <msub><mi>v</mi><mi>k</mi></msub><mo>=</mo><mi>a</mi><mi>U</mi><mi>sin</mi><msub><mi>α</mi><mi>k</mi></msub><mo>+</mo><mi>b</mi>
      </math>
    </div>
    <p>{en ? 'clip bounds its first argument. With no prior phase the first sample directly sets α. Later samples can move by only 7.2° per step. Supply gain a and offset b (V) come from the shot calibration; VS bypasses it (a = 1, b = 0).' : 'clip 将数值限制在给定区间。无相位历史时首步直接取目标相位，此后每步最多变化 7.2°。增益 a 和偏置 b（V）来自对应算例的标定文件，VS 旁路标定（a = 1，b = 0）。'}</p>
    <a className="shExternal" target="_blank" rel="noreferrer" href={codeFile('xpt-semifinal','docs/power_supply_model.md')}>{en ? 'Power supply model' : '复赛电源模型说明'} ↗</a>
  </details>;
}

export function Learning({ en }: Lang) {
  return <section className="shInner shSplit shSection shScience shDerivation">
    <div>
      <p className="shKicker">02.5　/　{en ? 'TRACKING ERROR' : '轨迹跟踪'}</p>
      <h2>{en ? 'How far is the shape from target?' : '边界偏了多少？'}</h2>
      <p>{en ? 'The semifinal example pairs 32 simulated boundary points bⱼ = (Rⱼ, Zⱼ) with the ordered targets marked ∗. It tracks the current error in amperes and the root mean square boundary distance in metres.' : '复赛训练示例把模拟边界上的 32 个点 bⱼ = (Rⱼ, Zⱼ) 与目标点（∗）按顺序配对，再计算电流偏差（A）和轮廓的均方根距离（m）。'}</p>
      <div className="shEquation">
        <math display="block" aria-label={en ? 'Plasma current tracking error' : '等离子体电流跟踪误差'}>
          <msub><mi>e</mi><mi>I</mi></msub><mo>=</mo><msub><mi>I</mi><mi>p</mi></msub><mo>−</mo><msubsup><mi>I</mi><mi>p</mi><mo>∗</mo></msubsup>
        </math>
        <math display="block" aria-label={en ? 'Root mean square boundary distance' : '边界点对的均方根距离'}>
          <msub><mi>e</mi><mi>B</mi></msub><mo>=</mo><msqrt>
            <mfrac><mn>1</mn><mn>32</mn></mfrac>
            <munderover><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mn>32</mn></munderover>
            <msubsup><mrow><mo>‖</mo><msub><mi>b</mi><mi>j</mi></msub><mo>−</mo><msubsup><mi>b</mi><mi>j</mi><mo>∗</mo></msubsup><mo>‖</mo></mrow><mn>2</mn><mn>2</mn></msubsup>
          </msqrt>
        </math>
      </div>
      <p>{en ? 'For example, a rigid 2 cm shift of the entire boundary gives a 2 cm error here. The preliminary horizontal-motion task instead subtracts each centre first to measure shape alone.' : '例如，整条边界刚性平移 2 cm，按上式算出的偏差就是 2 cm。初赛水平移动任务要先减去各自的中心坐标，再检查形状有没有变。'}</p>
      <details className="shCalc">
        <summary>{en ? 'From errors to training reward' : '训练示例 · 如何合并不同单位的误差？'}</summary>
        <p>{en ? 'The example maps each nonnegative error e to a dimensionless value. Its scales s are 50 kA for absolute current error and 5 cm for boundary distance. In F-2 it adds mean distances over valid X-point and strike-point matches, scaled by 5 and 10 cm respectively.' : '示例将非负误差 e 按尺度 s 化为无量纲量。电流绝对误差、边界距离分别取 50 kA、5 cm 为尺度；F-2 还计算有效配对的 X 点和打击点平均距离，尺度分别为 5 cm、10 cm。'}</p>
        <div className="shEquation">
          <math display="block" aria-label={en ? 'Scaled error reward' : '误差归一化后的奖励分量'}>
            <mi>S</mi><mo>(</mo><mi>e</mi><mo>;</mo><mi>s</mi><mo>)</mo><mo>=</mo>
            <mi>max</mi><mo>(</mo><mn>0</mn><mo>,</mo><mn>1</mn><mo>−</mo><mfrac><mi>e</mi><mi>s</mi></mfrac><mo>)</mo>
          </math>
        </div>
        <p>{en ? 'The example also penalises incorrect counts, excessive coil currents and large commands. These scales belong to the training code, not the leaderboard or the machine tests.' : '点数不符、线圈电流超限和大幅电压指令还会降低奖励。这些尺度来自训练示例，不是榜单评分规则或上机验收标准。'}</p>
      </details>
      <a className="shExternal" href={codeFile('xpt-semifinal','examples/semifinal_training_common.py')} target="_blank" rel="noreferrer">{en ? 'Training code · SemifinalReward' : '训练源码 · SemifinalReward'} ↗</a>
    </div>
    <div>
      <p className="shKicker">02.6　/　{en ? 'POLICY LEARNING' : '策略学习'}</p>
      <h3>{en ? 'How PPO updates the controller' : 'PPO 如何改进下一轮控制？'}</h3>
      <p>{en ? 'The public example trains a policy with Stable-Baselines3 PPO. It seeks high cumulative reward, not just a small error on the next step. For an episode of T steps, the code discounts later rewards gₖ by γ = 0.995.' : '复赛公开示例用 Stable-Baselines3 的近端策略优化算法（PPO）训练控制器。一次动作会影响后续多步，因此要看 T 步的累计回报。示例采用折扣因子 γ = 0.995，gₖ 为单步奖励。'}</p>
      <div className="shEquation">
        <math display="block" aria-label={en ? 'Expected discounted return' : '期望折扣回报'}>
          <mi>J</mi><mo>(</mo><mi>θ</mi><mo>)</mo><mo>=</mo><msub><mi>𝔼</mi><msub><mi>π</mi><mi>θ</mi></msub></msub>
          <mo>[</mo><munderover><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mn>0</mn></mrow><mrow><mi>T</mi><mo>−</mo><mn>1</mn></mrow></munderover>
          <msup><mi>γ</mi><mi>k</mi></msup><msub><mi>g</mi><mi>k</mi></msub><mo>]</mo>
        </math>
      </div>
      <p>{en ? 'PPO compares the probability densities of the same action under the new and old policies. If an action outperforms expectation, training favours it, but clipping limits the incentive to change its probability too much in one update.' : 'PPO 比较新旧策略在相同输入下选取同一动作的概率密度。若动作表现好于预期，就鼓励它再次出现；当概率比变化过大时，裁剪项会限制继续调整带来的收益。'}</p>
      <details className="shCalc">
        <summary>{en ? 'PPO-Clip · objective function' : 'PPO-Clip · 策略更新方程'}</summary>
        <div className="shEquation">
          <math display="block" aria-label={en ? 'Policy likelihood ratio' : '新旧策略的概率密度比'}>
            <msub><mi>ρ</mi><mi>k</mi></msub><mo>=</mo>
            <mfrac>
              <mrow><msub><mi>π</mi><mi>θ</mi></msub><mo>(</mo><msub><mi>a</mi><mi>k</mi></msub><mo>∣</mo><msub><mi>s</mi><mi>k</mi></msub><mo>)</mo></mrow>
              <mrow><msub><mi>π</mi><mi>old</mi></msub><mo>(</mo><msub><mi>a</mi><mi>k</mi></msub><mo>∣</mo><msub><mi>s</mi><mi>k</mi></msub><mo>)</mo></mrow>
            </mfrac>
          </math>
          <math display="block" aria-label={en ? 'Clipped likelihood ratio' : '裁剪后的概率比'}>
            <msub><mi>c</mi><mi>k</mi></msub><mo>=</mo><mi>clip</mi><mo>(</mo><msub><mi>ρ</mi><mi>k</mi></msub>
            <mo>,</mo><mn>1</mn><mo>−</mo><mi>ε</mi><mo>,</mo><mn>1</mn><mo>+</mo><mi>ε</mi><mo>)</mo>
          </math>
          <math display="block" aria-label={en ? 'PPO clipped surrogate objective' : 'PPO 裁剪代理目标'}>
            <msub><mi>L</mi><mi>clip</mi></msub><mo>=</mo><mi>𝔼</mi><mo>[</mo>
            <mi>min</mi><mo>(</mo><msub><mi>ρ</mi><mi>k</mi></msub><msub><mi>Â</mi><mi>k</mi></msub><mo>,</mo>
            <msub><mi>c</mi><mi>k</mi></msub><msub><mi>Â</mi><mi>k</mi></msub><mo>)</mo><mo>]</mo>
          </math>
        </div>
        <p>{en ? 'sₖ contains policy inputs, aₖ is the sampled action, Âₖ estimates its advantage over the baseline and ε sets the clipping interval. Maximise this surrogate on rollouts of the old policy. It does not enforce actuator constraints.' : 'sₖ 表示策略输入，aₖ 是采样动作，Âₖ 表示相对基线的优势估计，ε 决定裁剪区间。在旧策略采集的样本上最大化这个代理目标。概率比裁剪不能替代执行器限幅。'}</p>
        <a className="shExternal" href="https://spinningup.openai.com/en/latest/algorithms/ppo.html" target="_blank" rel="noreferrer">{en ? 'PPO-Clip derivation' : 'PPO-Clip 推导'} ↗</a>
      </details>
      <a className="shExternal" href={codeFile('xpt-semifinal','examples/train_f2_ppo.py')} target="_blank" rel="noreferrer">{en ? 'F-2 training example' : 'F-2 训练示例'} ↗</a>
    </div>
  </section>;
}
