import { sources } from './competition';

// Race 12 · seasons 12 & 23 · public leaderboard snapshot, 2026-12-18.
// Count teams, not distinct employers. Only the self-reported institution field is used.
// A joint entry with an academy is counted once under education; research institutes
// (including a corporate institute) and named labs precede the company/group category.
export const standings = [
  { zh: '高校 / 学院', en: 'Higher education', counts: [60, 24] },
  { zh: '研究院 / 实验室', en: 'Institutes / labs', counts: [3, 1] },
  { zh: '企业 / 集团', en: 'Companies', counts: [9, 7] },
  { zh: '医院 / 律所', en: 'Hospitals / law', counts: [2, 1] },
  { zh: '个人 / 未明确', en: 'Other / unclear', counts: [60, 27] },
] as const;
const totals = [0, 1].map(i => standings.reduce((sum, row) => sum + row.counts[i], 0));

export default function Participants({ en }: { en: boolean }) {
  return <aside className="shRank">
    <div className="shMeter">
      <h3>{en ? 'Who competed?' : '谁在参赛？'}</h3>
      <a target="_blank" rel="noreferrer" href={sources.rank[4]}>{en ? 'Standings' : '官方榜单'} ↗</a>
    </div>
    <table>
      <thead><tr>
        <th scope="col">{en ? 'Ranked teams' : '上榜队伍'}</th>
        {totals.map((n, i) => <th scope="col" key={n}>{en ? ['Prelim.', 'Semifinal'][i] : ['初赛','复赛'][i]} <strong>{n}</strong></th>)}
      </tr></thead>
      <tbody>{standings.map(row => <tr key={row.zh}>
        <th scope="row">{en ? row.en : row.zh}</th>
        {row.counts.map((value, i) => <td key={i}><div>
          <span aria-hidden><i style={{width: (value / totals[i] * 100) + '%'}} /></span>{value}
        </div></td>)}
      </tr>)}</tbody>
    </table>
    <p>{en ? 'Overseas universities included above: Glasgow in both rounds; INSA (France) in the preliminary only.' : '其中，海外高校初赛 2 队、复赛 1 队。格拉斯哥大学两轮均上榜，法国 INSA 出现在初赛。'}</p>
    <details><summary>{en ? 'Examples and method' : '代表机构与统计口径'} · 2026.12.18</summary>
      <p>{en ? 'Both rounds include Zhejiang University, Fudan University, CNNC, Baidu and Zhongshan City People’s Hospital. The preliminary also lists Northwest Institute for Nonferrous Metal Research and Shanghai Senyue Law Firm.' : '两轮榜单均有浙江大学、复旦大学、中核集团、百度和中山市人民医院。初赛还包括西北有色金属研究院、上海森岳律师事务所。'}</p>
      {en ? 'One entry per ranked team per round, by self-reported affiliation. Joint academic entries count under education; labs include Causa Lab and corporate institutes. Individuals, blanks and ambiguous names are grouped together. Bars show shares of each round, not registrations or nationality.' : '按官网各轮上榜队伍自填机构归类，每队每轮只计一次。校企联合队归入高校，院所类含企业研究院和 Causa Lab；个人、空白和无法识别的名称合并。条形表示该类占本轮榜单的比例，不代表报名人数或选手国籍。'}
    </details>
  </aside>;
}
