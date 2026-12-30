'use client';

import Link from 'next/link';
import { useEnglish } from '../../challenges/ai4s-2026/Shared';
import { base as shanghai, total } from '../../challenges/ai4s-2026/competition';
import { fence, Formula, frac, row, sqrt, sub, subsup, sum, sup, v } from '../Formula';
import { Downloads, Next, Status, Table, Weights } from '../Guide';

export const weights = [['计算精度', 'Accuracy', 30], ['计算速度', 'Speed', 40], ['泛化能力', 'Generalization', 30]] as const;

// Worked example of the draft scoring: per-group means, pass rates and generalization points.
export const example = [
  ['G1', '24.0', '36.0', '100%', '6.00'],
  ['G2', '22.0', '32.0', '100%', '7.00'],
  ['G3', '18.0', '28.0', '90%', '7.20'],
  ['G4', '12.0', '20.0', '75%', '6.75'],
] as const;

export default function Simulation() {
  const en = useEnglish();
  const t = (zh: string, english: string) => en ? english : zh;
  return <>
    <section className="shInner shSplit shSection shOpening bjGuide">
      <div>
        <p className="shKicker">{t('赛题二', 'PROBLEM 2')}　/　{t('计算模拟', 'SIMULATION')}</p>
        <h1>{en ? <>Solve one equilibrium<br/><em>fast and to tolerance</em></> : <>把一帧磁平衡<br/><em>算得又快又准</em></>}</h1>
        <p>{t('托卡马克靠磁场托住高温等离子体。给定装置几何、极向场线圈电流和等离子体剖面，求解自由边界 Grad–Shafranov 方程，就能得到磁通分布、等离子体边界和环向电流密度。放电设计、控制器演练和实时重建，都要成千上万次地解这个方程。',
          'A tokamak holds hot plasma with magnetic fields. Given the machine geometry, poloidal field coil currents and plasma profiles, the free-boundary Grad–Shafranov equation yields the flux map, the plasma boundary and the toroidal current density. Pulse design, controller rehearsal and real-time reconstruction all solve it thousands of times.')}</p>
        <p>{t('初赛比的是在规定精度内谁算得快，换一台装置还能不能算。主办方提供基础求解程序、装置文件、公开算例和训练数据集。可以优化基础程序、自己编写求解器，也可以训练代理模型，或把数值计算与 AI 结合。编程语言和算法不限。',
          'The preliminary round asks who reaches the required accuracy fastest, and whether the program still works on another machine. The organizers provide a baseline solver, device files, public cases and a training set. Teams may tune the baseline, write their own solver, train a surrogate, or combine numerics with AI, in any language.')}</p>
        <Status en={en} />
      </div>
      <figure>
        <img src="/images/beijing-challenge/eq.webp" width="801" height="275" alt={t('200 至 650 ms 的八帧等离子体平衡截面', 'Eight equilibrium cross sections from 200 to 650 ms')} fetchPriority="high" />
        <figcaption>EXL-50U <span>{t('平衡序列 · 200–650 ms', 'Equilibrium sequence · 200–650 ms')}</span></figcaption>
      </figure>
    </section>

    <section className="shInner shSplit shSection bjGuide" id="equation">
      <div>
        <p className="shKicker">2.1　/　{t('平衡方程', 'EQUILIBRIUM')}</p>
        <h2>{t('要解的是哪个方程？', 'Which equation is being solved?')}</h2>
        <p>{en
          ? <>Use right-handed cylindrical coordinates (R, φ, Z). Ψ is the total poloidal flux (Wb) and ψ = Ψ/2π. Subscripts a and b mark the magnetic axis and the plasma boundary, taken as the last closed flux surface (LCFS). P is the pressure and F = R{v('B', 'φ')} the toroidal field function. The two source profiles P′ and FF′ are functions of the normalized flux s.</>
          : <>采用右手柱坐标系 (R, φ, Z)。Ψ 是总极向磁通（Wb），ψ = Ψ/2π。下标 a 和 b 分别表示磁轴和等离子体边界，边界取最外闭合磁面（LCFS）。P 是压强，F = R{v('B', 'φ')} 是环向场函数。两个源项剖面 P′ 和 FF′ 都以归一化磁通 s 为自变量。</>}</p>
        <div className="shEquation">
          <Formula label={t('归一化极向磁通', 'Normalized poloidal flux')}>
            {row('s', '=', frac(row('ψ', '−', sub('ψ', 'a')), row(sub('ψ', 'b'), '−', sub('ψ', 'a'))))}
          </Formula>
          <Formula label={t('环向电流密度由两项剖面给出', 'Toroidal current density from the two profiles')}>
            {row(sub('J', 'φ'), '=', sub('c', 'P'), 'R', sup('P', '′'), '(', 's', ')', '+', sub('c', 'F'), frac(row('F', sup('F', '′'), '(', 's', ')'), row(sub('μ', '0'), 'R')))}
          </Formula>
          <Formula label={t('等离子体总电流是电流密度在边界内的面积分', 'Total plasma current is the area integral of current density inside the boundary')}>
            {row(sub('I', 'p'), '=', sub('∬', sub('Ω', 'p')), sub('J', 'φ'), 'dR', 'dZ')}
          </Formula>
        </div>
        <p>{t('撇号表示对 ψ 求导。剖面可以是解析函数，也可以是离散表。表中须含 s = 0 和 s = 1 两个端点，节点之间用保形分段三次 Hermite 插值（PCHIP）。最外闭合磁面以外的等离子体电流忽略不计。',
          'Primes denote derivatives with respect to ψ. Profiles may be analytic or tabulated. A table must include the end points s = 0 and s = 1 and is interpolated with shape-preserving piecewise cubic Hermite polynomials (PCHIP). Plasma current outside the LCFS is neglected.')}</p>
      </div>
      <div>
        <p className="shKicker">Δ*　/　{t('自由边界', 'FREE BOUNDARY')}</p>
        <h3>{t('线圈磁通给定，等离子体磁通待求', 'Coil flux is given; plasma flux is the unknown')}</h3>
        <p>{en
          ? <>Let {v('Ψ', 'c')} be the total poloidal flux from the coils and {v('J', 's')} the current density computed from the profiles. The plasma’s own flux per radian, {v('ψ', 'p')}, satisfies:</>
          : <>记线圈产生的总极向磁通为 {v('Ψ', 'c')}，按上述剖面算出的电流密度为 {v('J', 's')}。等离子体电流产生的每弧度磁通 {v('ψ', 'p')} 满足：</>}</p>
        <div className="shEquation">
          <Formula label={t('等离子体磁通等于总磁通减去线圈磁通', 'Plasma flux is total flux minus coil flux')}>
            {row(sub('ψ', 'p'), '=', frac(row('Ψ', '−', sub('Ψ', 'c')), row('2', 'π')))}
          </Formula>
          <Formula label={t('等离子体磁通满足的方程', 'The equation for plasma flux')}>
            {row(sup('Δ', '∗'), sub('ψ', 'p'), '=', '−', sub('μ', '0'), 'R', sub('J', 's'))}
          </Formula>
          <Formula label={t('轴对称磁通算子', 'The axisymmetric flux operator')}>
            {row(sup('Δ', '∗'), '=', 'R', sub('∂', 'R'), fence(frac('1', 'R'), sub('∂', 'R')), '+', subsup('∂', 'Z', '2'))}
          </Formula>
        </div>
        <Table caption={t('剖面约束的四种给法', 'Four ways to constrain the profiles')}
          head={[t('剖面约束', 'Constraint'), t('总电流', 'Total current'), t('归一化条件', 'Normalization')]}
          rows={[
            [t('固定 P′（默认）', 'Fixed P′ (default)'), t('给定', 'Given'), en ? <>{v('c', 'P')} = 1; the current constraint sets {v('c', 'F')}</> : <>{v('c', 'P')} = 1，由总电流约束确定 {v('c', 'F')}</>],
            [t('固定 FF′', 'Fixed FF′'), t('给定', 'Given'), en ? <>{v('c', 'F')} = 1; the current constraint sets {v('c', 'P')}</> : <>{v('c', 'F')} = 1，由总电流约束确定 {v('c', 'P')}</>],
            [t('两项同比例缩放', 'Both scaled together'), t('给定', 'Given'), en ? <>{v('c', 'P')} = {v('c', 'F')}, set by the current constraint</> : <>{v('c', 'P')} = {v('c', 'F')}，由总电流约束确定共同系数</>],
            [t('两项均给定', 'Both given'), t('求得', 'Computed'), <>{v('c', 'P')} = {v('c', 'F')} = 1</>],
          ]} />
        <p>{en
          ? <>Boundary conditions are P(1) = 0 and a given {v('F', 'b')} (T·m), with F² &gt; 0 required. Poloidal beta {v('β', 'p')} and the on-axis safety factor {v('q', 'a')} are computed from the solution.</>
          : <>边界条件为 P(1) = 0 和给定的 {v('F', 'b')}（T·m），并要求 F² &gt; 0。极向比压 {v('β', 'p')} 和磁轴处安全因子 {v('q', 'a')} 由平衡解算出。</>}</p>
      </div>
    </section>

    <section className="shInner shSplit shSection bjGuide" id="cases">
      <div>
        <p className="shKicker">2.2　/　{t('装置与算例', 'MACHINES AND CASES')}</p>
        <h2>{t('九个公开算例，五台装置', 'Nine public cases on five machines')}</h2>
        <p>{t('装置文件给出极向场线圈的位置、截面、匝数、绕组极性和回路连接关系，以及第一壁和限制器的轮廓。每次计算按回路顺序输入电流（A），求解过程中回路电流保持不变。程序须读取统一格式的装置文件，自行根据线圈位置和电流计算外加磁场。',
          'A device file lists the position, cross section, turns, winding polarity and circuit connections of each poloidal field coil, with the first wall and limiter outlines. Each case supplies circuit currents (A) in a fixed order, and they stay constant during the solve. Programs read the common device format and compute the applied field from coil positions and currents.')}</p>
        <p>{en
          ? <>The nine public cases are for debugging. Official tests add other machines and several current sets per machine. Each case also gives P′, FF′, R{v('B', 'φ')} at the boundary, the normalization rule and initial conditions. The initial ellipse only seeds the iteration.</>
          : <>九个公开算例用于调试。正式评测还会换用其他装置，并在同一台装置上测试多组电流。每例另给 P′、FF′、边界处的 R{v('B', 'φ')}、剖面归一化方式和初始条件。初始椭圆只用来构造迭代初值。</>}</p>
      </div>
      <div>
        <Table align="lll"
          head={[t('装置模型', 'Machine model'), t('公开算例', 'Public cases'), t('等离子体位形', 'Plasma shape')]}
          rows={[
            ['EAST', '01', t('下单零', 'Lower single null')],
            ['EXL-50U', '02–04', t('下单零、上单零、双零', 'Lower single null, upper single null, double null')],
            ['ITER', '05', t('下单零', 'Lower single null')],
            ['TCV', t('06、07', '06, 07'), t('双零、下偏近双零', 'Double null; near double null biased downward')],
            ['MAST-U', t('08、09', '08, 09'), t('常规下单零、Super-X 偏滤器位形', 'Conventional lower single null; Super-X divertor')],
          ]} />
        <p>{t('每例输出一对同名文件。JSON 记录回路电流、剖面与归一化系数、整体物理量、磁轴、边界磁通、磁位形和求解状态，偏滤器位形还要给出 X 点位置。HDF5 保存 R、Z 坐标、总极向磁通和环向电流密度。标准网格为 129 × 129，行对应 Z，列对应 R。同一组输入有多个平衡解时，按题面指定的分支验算。',
          'Each case produces a pair of files with one name. The JSON records circuit currents, profiles and normalization factors, global quantities, the magnetic axis, boundary flux, topology and solver status, plus X-point positions for diverted shapes. The HDF5 stores the R and Z coordinates, total poloidal flux and toroidal current density on a standard 129 × 129 grid, with rows along Z and columns along R. Where one input admits several equilibria, the brief names the branch to verify.')}</p>
      </div>
    </section>

    <section className="shInner shSection bjGuide" id="scoring">
      <div className="bjHead">
        <div>
          <p className="shKicker">2.3　/　{t('验收与评分', 'ACCEPTANCE AND SCORING')}</p>
          <h2>{t('100 分怎么算？', 'How the 100 points are earned')}</h2>
          <p>{t('物理一致性是合格条件，通过后才计精度和速度。平台不要求磁通分布、磁轴和 X 点与基准解逐点吻合。它用提交的磁通重新验算方程。分值细分、误差阈值和折算公式供试评，正式取值随评分程序公布。',
            'Physical consistency is a pass condition; accuracy and speed count only after it is met. The platform does not require the flux map, axis or X-points to match a benchmark point by point. It re-evaluates the equation from the submitted flux. Sub-weights, thresholds and mappings are for trial scoring, and final values are published with the scoring program.')}</p>
        </div>
        <div>
          <h4 className="bjBar">{t('初赛计分', 'Preliminary scoring')} <small>{t('满分 100', '100 points')}</small></h4>
          <Weights items={weights} en={en} unit="" />
        </div>
      </div>

      <div className="bjPair">
        <div>
          <h3>{t('合格条件：物理一致性', 'Pass condition: physical consistency')}</h3>
          <p>{en
            ? <>From the input circuit currents the platform computes {v('Ψ', 'c')}. It locates the axis and LCFS in the submitted flux and recomputes {v('J', 's')} from the stated profiles and current constraint. Integrating {v('J', 's')} with the Green’s function gives the flux {v('Ψ', 'G')} on the outer boundary ∂D of the domain.</>
            : <>平台按输入的回路电流计算 {v('Ψ', 'c')}，从提交的磁通确定磁轴和最外闭合磁面，再按题设剖面和总电流约束独立算出 {v('J', 's')}。由 {v('J', 's')} 作格林函数积分，得到计算域外边界 ∂D 上的磁通 {v('Ψ', 'G')}。</>}</p>
          <Table align="llr"
            head={[t('验算项目', 'Check'), t('相对误差', 'Relative error'), t('合格上限', 'Limit')]}
            rows={[
              [t('自由边界条件', 'Free-boundary condition'), <>{v('ε', 'B')} = {v('max', '∂D')} |Ψ − {v('Ψ', 'c')} − {v('Ψ', 'G')}| / |{v('Ψ', 'a')} − {v('Ψ', 'b')}|</>, <>10<sup>−6</sup></>],
              [t('环向电流密度', 'Toroidal current density'), <>{v('ε', 'J')} = ‖{v('J', 'out')} − {v('J', 's')}‖<sub>2</sub> / ‖{v('J', 's')}‖<sub>2</sub></>, <>10<sup>−6</sup></>],
              [t('等离子体总电流', 'Total plasma current'), <>{v('ε', 'I')} = |{v('I', 'out')} − {v('I', '∗')}| / |{v('I', '∗')}|</>, <>10<sup>−6</sup></>],
            ]} />
          <p>{en
            ? <>{v('J', 'out')} and {v('I', 'out')} are the submitted current density and its area integral. {v('I', '∗')} is the stated total current or, if none is given, the integral of {v('J', 's')}. Circuit currents may deviate by at most 10<sup>−6</sup> A and {v('F', 'b')} by 10<sup>−6</sup> in relative terms. Profile factors must satisfy the normalization rule.</>
            : <>{v('J', 'out')} 和 {v('I', 'out')} 是提交的电流密度及其截面积分；{v('I', '∗')} 取题设总电流，未指定时取 {v('J', 's')} 的截面积分。回路电流的最大绝对偏差不得超过 10<sup>−6</sup> A，{v('F', 'b')} 的相对偏差不得超过 10<sup>−6</sup>。剖面系数须符合归一化条件。</>}</p>
        </div>
        <div>
          <h3>{t('精度 30 分：GS 方程残差', 'Accuracy, 30 points: the Grad–Shafranov residual')}</h3>
          <p>{t('参赛程序内部用什么网格和解法都可以。平台在标准网格的全部内部节点上，用统一的二阶有限差分算子计算残差。',
            'Programs may use any internal grid and method. The platform evaluates the residual at every interior node of the standard grid with one second-order finite-difference operator.')}</p>
          <div className="shEquation">
            <Formula label={t('离散残差', 'Discrete residual')}>
              {row('r', '=', subsup('Δ', 'h', '∗'), sub('ψ', 'p'), '+', sub('μ', '0'), 'R', sub('J', 's'))}
            </Formula>
            <Formula label={t('相对二范数残差', 'Relative two-norm residual')}>
              {row(sub('ε', 'rel'), '=', frac(row('‖', 'r', sub('‖', '2')), row('‖', sub('μ', '0'), 'R', sub('J', 's'), sub('‖', '2'))))}
            </Formula>
            <Formula label={t('最大绝对残差', 'Maximum absolute residual')}>
              {row(sub('ε', 'abs'), '=', '‖', 'r', sub('‖', '∞'))}
            </Formula>
          </div>
          <Table align="lrr"
            head={[t('指标', 'Metric'), t('合格上限 u', 'Limit u'), t('分值', 'Points')]}
            rows={[
              [<>{t('相对二范数残差', 'Relative two-norm residual')} {v('ε', 'rel')}</>, <>10<sup>−6</sup></>, '18'],
              [<>{t('最大绝对残差', 'Maximum absolute residual')} {v('ε', 'abs')}{t('（T）', ' (T)')}</>, <>10<sup>−5</sup> {v('S', 'i')}</>, '12'],
            ]} />
          <p>{en
            ? <>{v('S', 'i')} is the verified root-mean-square of {v('μ', '0')}R{v('J', 'φ')} over interior nodes for case i (T), fixed before the contest. The two residuals are scored separately. For a measured residual e within its limit u (0 &lt; e ≤ u):</>
            : <>{v('S', 'i')} 是第 i 例制题时经复核的 {v('μ', '0')}R{v('J', 'φ')} 在内部节点上的均方根值（T），赛前固定。两项残差分别计分。实测残差 e 不超过合格上限 u（0 &lt; e ≤ u）时：</>}</p>
          <div className="shEquation">
            <Formula label={t('上限与残差之比的常用对数', 'Base-ten logarithm of the limit over the residual')}>
              {row('d', '=', sub('log', '10'), frac('u', 'e'))}
            </Formula>
            <Formula label={t('精度得分系数', 'Accuracy factor')}>
              {row('Q', '=', frac('d', row('1', '+', 'd')))}
            </Formula>
          </div>
          <p>{t('误差为零时 Q = 1。残差是上限的百分之一时 Q = 2/3，千分之一时 Q = 3/4。两项残差都是上限百分之一的程序得 20 分，都是千分之一的得 22.5 分。',
            'Q = 1 at zero error. A residual one hundredth of the limit gives Q = 2/3; one thousandth gives 3/4. A program with both residuals at one hundredth of their limits earns 20 points, and at one thousandth 22.5.')}</p>
        </div>
      </div>

      <div className="bjPair">
        <div>
          <h3>{t('速度 40 分：三种计时场景', 'Speed, 40 points: three timed settings')}</h3>
          <p>{t('平台在相同的软硬件和资源限制下，对同一输入重复计时，取中位数，每次计时都验算当次结果。常驻程序可以预先加载模型和只与装置、网格有关的算子。数据转换与传输、迭代或推理、物理校正、失败重算和设备同步都计时。基础程序的运行时间不参与计分。',
            'On fixed hardware, software and resource limits, the platform times each input repeatedly and takes the median, verifying every timed run. A resident program may preload models and operators that depend only on the machine and grid. Data conversion and transfer, iteration or inference, physics corrections, retries and device synchronization all count. The baseline solver’s own runtime is not scored.')}</p>
          <Table align="llr"
            head={[t('场景', 'Setting'), t('计时范围', 'What is timed'), t('分值', 'Points')]}
            rows={[
              [t('冷启动', 'Cold start'), t('从启动进程到写出首例结果并退出，含依赖库与模型加载、设备初始化、装置建模、读取格林函数文件和求解。', 'From process launch to writing the first result and exiting, including library and model loading, device setup, machine modelling, reading Green’s function files and the solve.'), '8'],
              [t('单帧计算', 'Single frame'), t('程序常驻。从发出一例输入到收齐结果，收到完整结果后才发送下一例。', 'The program stays resident. Timed from sending one input to receiving the full result; the next case is sent only after that.'), '24'],
              [t('批量计算', 'Batch'), t('从发出一批独立的静态平衡算例到收齐结果。试评每批 100 例，按总用时除以例数计平均时延。', 'From sending a batch of independent static cases to receiving all results. Trial batches hold 100 cases, and the mean latency is total time over case count.'), '8'],
            ]} />
          <p>{en
            ? <>For one setting and case, let T be the program’s time, {v('T', 'min')} the fastest verified passing time and w the points available.</>
            : <>同一场景、同一算例下，记参赛程序用时为 T，经复核的最快合格用时为 {v('T', 'min')}，该项分值为 w。</>}</p>
          <div className="shEquation">
            <Formula label={t('速度得分', 'Speed score')}>
              {row(sub('S', 't'), '=', 'w', sqrt(frac(sub('T', 'min'), 'T')))}
            </Formula>
          </div>
          <p>{t('例如最快合格单帧用时为 2 ms 时，用时 2 ms、8 ms、32 ms 的程序分别得 24、12、6 分。出现更快的合格成绩后，按新的最快时间重算各队得分。',
            'If the fastest passing single frame takes 2 ms, programs taking 2, 8 and 32 ms earn 24, 12 and 6 points. When a faster passing result appears, all scores are recomputed against it.')}</p>
        </div>
        <div>
          <h3>{t('泛化 30 分：四组隐藏算例', 'Generalization, 30 points: four hidden groups')}</h3>
          <p>{t('每个隐藏算例只归入一组，各组都可以采用公开算例以外的线圈电流组合。',
            'Each hidden case belongs to one group, and every group may use coil current sets absent from the public cases.')}</p>
          <Table align="lllr"
            head={[t('组别', 'Group'), t('考查内容', 'What is tested'), t('测试条件', 'Conditions'), t('分值', 'Points')]}
            rows={[
              ['G1', t('新运行参数', 'New operating points'), en ? <>Known machine and shape; coil currents, {v('I', 'p')} or {v('F', 'b')} change.</> : <>装置和位形已知，改变线圈电流、{v('I', 'p')} 或 {v('F', 'b')}。</>, '6'],
              ['G2', t('新剖面与几何参数', 'New profiles and geometry'), t('装置和位形类型不变，采用新的剖面与电流组合，改变拉长比、三角度等。', 'Same machine and shape type; new profile and current sets vary elongation, triangularity and more.'), '7'],
              ['G3', t('新磁位形', 'New topology'), t('装置已知，磁位形未在公开算例和训练集中出现。', 'Known machine; a magnetic topology absent from public cases and training data.'), '8'],
              ['G4', t('新装置', 'New machine'), t('装置未在公开算例或训练集中出现。程序读取新装置文件，计算多组电流下的平衡。', 'A machine absent from public cases and training data. The program reads its file and solves several current sets.'), '9'],
            ]} />
          <div className="shEquation">
            <Formula label={t('泛化得分是各组通过率的加权和', 'Generalization is a weighted sum of group pass rates')}>
              {row(sub('S', 'G'), '=', '6', sub('p', '1'), '+', '7', sub('p', '2'), '+', '8', sub('p', '3'), '+', '9', sub('p', '4'))}
            </Formula>
            <Formula label={t('初赛总分', 'Preliminary total')}>
              {row('S', '=', frac('1', '4'), sum(row('k', '=', '1'), '4'), '(', sub('C', 'k'), '+', sub('V', 'k'), ')', '+', sub('S', 'G'))}
            </Formula>
          </div>
          <p>{en
            ? <>{v('p', 'k')} is the pass rate of group k. {v('C', 'k')} and {v('V', 'k')} are its mean accuracy and speed scores. A failed case scores zero for both and still counts in the denominator.</>
            : <>{v('p', 'k')} 是第 k 组的通过率，{v('C', 'k')} 和 {v('V', 'k')} 是该组的平均精度分和平均速度分。不合格算例的精度和速度记零分，仍计入分母。</>}</p>
        </div>
      </div>

      <div className="bjPair">
        <Table caption={t('计分示例', 'Worked example')} align="lrrrr"
          head={[t('测试组', 'Group'), t('精度均分', 'Mean accuracy'), t('速度均分', 'Mean speed'), t('通过率', 'Pass rate'), t('泛化得分', 'Generalization')]}
          rows={[...example.map(cells => [...cells]), [t('四组均值 / 合计', 'Mean / total'), '19.0', '29.0', '—', '26.95']]} />
        <div>
          <p>{t('上例泛化得分合计 26.95 分，加上四组平均精度分 19 分和平均速度分 29 分，初赛总分为 74.95 分。总榜按未舍入的总分排名。总分相同时精度分高者优先，再依次比较单帧端到端时延和四组中最低的通过率。',
            'Here generalization totals 26.95. Adding the mean accuracy of 19 and mean speed of 29 gives 74.95. The leaderboard ranks unrounded totals. Ties go to the higher accuracy score, then the lower single-frame latency, then the higher minimum pass rate across groups.')}</p>
        </div>
      </div>
    </section>

    <section className="shInner shSplit shSection bjGuide" id="submission">
      <div>
        <p className="shKicker">2.4　/　{t('提交与复核', 'SUBMISSION')}</p>
        <h2>{t('在“聚界”平台提交', 'Submitting on the FusionNexus platform')}</h2>
        <p>{t('各队提交可执行程序、源代码、模型权重（如有）、依赖清单和运行说明，并注明训练数据来源和预计算内容。初赛每队最多提交 3 次，取最高分；因平台故障导致的失败不计次数。',
          'Teams upload an executable, source code, any model weights, a dependency list and run notes, and declare training data sources and precomputed content. Each team may submit three times in the preliminary round and keeps its best score. Failures caused by the platform do not count.')}</p>
        <p>{t('数据集按装置、放电编号或模拟参数序列划分。平台不反馈隐藏测试的逐例结果。禁止读取隐藏答案、调用未申报的外部服务或规避提交次数限制。入围程序由独立评审人员复核，初步结果公示后 3 个工作日内受理申诉。',
          'Data are split by machine, shot number or simulation parameter sequence. The platform gives no per-case feedback on hidden tests. Reading hidden answers, calling undeclared external services and evading the submission limit are prohibited. Independent reviewers check finalist programs, and appeals are accepted for three working days after preliminary results are posted.')}</p>
        <Downloads en={en} problem={1} />
      </div>
      <div>
        <h3>{t('分项计时报告', 'Timing breakdown')}</h3>
        <p>{t('冷启动计分使用已有的格林函数文件。分项报告列出进程启动、库与模型加载、输入读取、装置建模、格林函数生成或读取、矩阵准备、纯求解、后处理、验算、写出和退出的用时。纯求解从处理本例剖面和电流开始，到得到平衡解为止，不另计分。',
          'Cold-start scoring uses existing Green’s function files. The report itemizes process launch, library and model loading, input reading, machine modelling, Green’s function generation or reading, matrix setup, the pure solve, post-processing, verification, writing and exit. The pure solve runs from handling the case’s profiles and currents to the converged equilibrium and is not scored separately.')}</p>
        <p>{t('平台保存各次测量的实际用时、残差和运行环境。单例性能榜只列合格结果：单帧用时越短，排名越高。',
          'The platform keeps the measured times, residuals and runtime environment of every run. Per-case performance boards list passing results only, ranked by single-frame time.')}</p>
      </div>
    </section>

    <section className="shInner shSection bjGuide" id="later-rounds">
      <div className="bjHead">
        <div>
          <p className="shKicker">2.5　/　{t('复赛与决赛（拟）', 'LATER ROUNDS (PROPOSED)')}</p>
          <h2>{t('从一帧平衡到一次放电', 'From one frame to a whole discharge')}</h2>
          <p>{t('初赛规则已经成稿。赛题名称里的“放电模拟加速”留给后两轮，任务仍在讨论，拟按下面的思路逐级展开。',
            'The preliminary rules are drafted. The “faster discharge simulation” in the title belongs to the later rounds, which are still under discussion and would build up as follows.')}</p>
        </div>
        <div>
          <div className="shEquation">
            <Formula label={t('线圈与真空室的电路方程', 'Circuit equation for coils and vessel')}>
              {row(frac('d', 'dt'), fence('M', 'I', '+', sub('Ψ', 'pl')), '+', 'R', 'I', '=', 'V')}
            </Formula>
          </div>
          <p>{en
            ? <>I collects coil circuit currents and vessel eddy currents, M and R are the inductance and resistance matrices, {v('Ψ', 'pl')} is the flux the plasma links through each circuit, and V is the coil voltage, zero for vessel circuits. Each step must satisfy both the circuit and the equilibrium equations.</>
            : <>I 是线圈回路电流和真空室感应电流，M 和 R 是电感与电阻矩阵，{v('Ψ', 'pl')} 是等离子体在各回路中产生的磁通，V 是线圈电压（真空室回路为零）。每一步都要同时满足电路方程和平衡方程。</>}</p>
        </div>
      </div>
      <Table
        head={[t('轮次', 'Round'), t('任务', 'Task'), t('怎么比', 'How it is judged')]}
        rows={[
          [t('复赛 · 动态演化', 'Semifinal · Evolution'), t('给定初始平衡和线圈电压波形，联立线圈与真空室的电路方程，逐步推进平衡。', 'From an initial equilibrium and coil voltage waveforms, advance the equilibrium with the coil and vessel circuit equations.'), t('等离子体电流、磁轴、边界和 X 点轨迹相对参考解的误差；长时间滚动是否漂移；模拟时长与计算用时之比。', 'Errors in plasma current, axis, boundary and X-point trajectories against a reference; drift over long rollouts; simulated time over compute time.')],
          [t('决赛 · 先算后放', 'Finals · Sealed predictions'), t('在获准开展的玄龙-50U 实验前，按计划波形提交并封存预测。', 'Before an approved EXL-50U experiment, submit and seal predictions for the planned waveforms.'), t('放电后与实测重建对照。对照用于检验模型，是否计入名次待定。', 'Compare with the measured reconstruction after the shot. The comparison tests the models; whether it counts toward the ranking is undecided.')],
          [t('开放方向 · 整炮模拟', 'Open direction · Whole pulse'), t('加入电流扩散、输运和加热，目标是用不到一秒的时间模拟一秒放电。', 'Add current diffusion, transport and heating, aiming to simulate one second of discharge in under a second.'), t('参考解不易制备，拟作为开放问题由专家评审，不计名次。', 'Reference solutions are hard to prepare, so this is proposed as an open question for expert review, outside the ranking.')],
        ]} />
      <div className="bjPair">
        <dl className="bjMachines">
          <div>
            <dt>EXL-50U <span>{t('玄龙-50U · 算例与实验', 'Cases and experiments')}</span></dt>
            <dd>{t('公开算例 02–04 共用一份装置文件。新奥聚变拟提供放电数据和实测重建，用于动态演化的验证和“先算后放”。', 'Public cases 02–04 share one device file. ENN Fusion proposes to provide discharge data and measured reconstructions for validating evolution and for the sealed predictions.')}</dd>
          </div>
          <div>
            <dt>EHL-2 <span>{t('和龙-2 · 设计阶段模拟', 'Design-stage simulation')}</span></dt>
            <dd>{t('设计阶段的模拟结果可用于“新装置”组的跨装置盲测。对照数据来自仿真，不是实机放电。', 'Design-stage simulations could serve the “new machine” blind tests. The comparison data come from simulation, not experimental shots.')}</dd>
          </div>
        </dl>
        <div>
          <div className="bjRefs">
            <Link href="/simulations?engine=fge">{t('FGE 仿真示例', 'FGE simulation example')} →</Link>
            <Link href={shanghai + '/data'}>{en ? `Replay the ${total} shots of 2026` : `回看 2026 年 ${total} 炮实验`} →</Link>
            <Link href={shanghai + '/experiment#reconstruction'}>{t('从磁信号反演平衡', 'Reconstructing equilibria from magnetics')} →</Link>
          </div>
        </div>
      </div>
    </section>
    <Next index={3} />
  </>;
}
