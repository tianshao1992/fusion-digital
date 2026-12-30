import type { Bilingual } from './proposal';

// Templates under public/downloads/beijing-challenge. All are drafts in Chinese; the final versions
// come with the problem briefs. `problem` is 0, 1 or 2, or -1 for the entry form.
export const folder = '/downloads/beijing-challenge/';

type Template = { file: string; save: string; problem: -1 | 0 | 1 | 2; format: 'Word' | 'LaTeX' | 'YAML'; name: Bilingual; note: Bilingual };

export const templates: readonly Template[] = [
  { file: 'entry-form-and-authorization.docx', save: '参赛报名表及依托单位授权书.docx', problem: -1, format: 'Word',
    name: ['参赛报名表及依托单位授权书', 'Entry form and institutional authorization'],
    note: ['团队信息、成员名单、参赛声明和单位授权书。', 'Team details, member list, declaration and the authorization letter.'] },
  { file: 'p1-design-report-template.docx', save: '赛题一_装置设计方案书模板.docx', problem: 0, format: 'Word',
    name: ['装置设计方案书模板', 'Design report template'],
    note: ['赛题一材料 2：参数表、方案对比、AI 使用记录和提交清单。', 'Problem 1, item 2: parameter table, design comparison, AI records and a checklist.'] },
  { file: 'p1-design-report-template.tex', save: '赛题一_装置设计方案书模板.tex', problem: 0, format: 'LaTeX',
    name: ['装置设计方案书模板（LaTeX 版）', 'Design report template (LaTeX)'],
    note: ['同一份模板的 LaTeX 源文件，用 XeLaTeX 编译。', 'The same template as LaTeX source, compiled with XeLaTeX.'] },
  { file: 'p2-submission-notes-template.docx', save: '赛题二_程序提交说明模板.docx', problem: 1, format: 'Word',
    name: ['程序提交说明模板', 'Submission notes template'],
    note: ['运行方法、依赖清单、训练数据来源和九个公开算例的自测表。', 'How to run, dependencies, training data sources and a self-test table for the nine public cases.'] },
  { file: 'p3-technical-report-template.docx', save: '赛题三_技术报告模板.docx', problem: 2, format: 'Word',
    name: ['技术报告模板', 'Technical report template'],
    note: ['控制结构、训练与数据、结果、智能体方案生成和安全说明。', 'Control structure, training and data, results, agent plan generation and safety notes.'] },
  { file: 'p3-integration-fault-report-template.docx', save: '赛题三_联调与故障测试报告模板.docx', problem: 2, format: 'Word',
    name: ['联调与故障测试报告模板', 'Integration and fault-test report template'],
    note: ['四个联调工况和六类故障的记录表。', 'Record tables for four integration cases and six kinds of fault.'] },
  { file: 'p3-goal-card-example.yaml', save: '赛题三_实验目标卡示例.yaml', problem: 2, format: 'YAML',
    name: ['实验目标卡示例', 'Goal card example'],
    note: ['决赛目标卡的格式示意，数值只是示例。', 'Shows the format of a finals goal card. The numbers are examples.'] },
  { file: 'p3-pulse-plan-template.yaml', save: '赛题三_放电方案模板.yaml', problem: 2, format: 'YAML',
    name: ['放电方案模板', 'Pulse plan template'],
    note: ['智能体输出的方案格式：分段、参考轨迹、限值、异常分支和依据。', 'The plan an agent outputs: segments, references, limits, exception branches and evidence.'] },
];
