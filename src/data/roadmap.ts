export interface RoadmapStage {
  id: string;
  phase: string;
  period: string;
  cefrGoal: string;
  title: string;
  summary: string;
  milestones: { id: string; text: string }[];
}

export const POOL_TARGET_DATE = "2030-06-30";

export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: "rm-1",
    phase: "阶段一",
    period: "2026.12 – 2027.06",
    cefrGoal: "欧标 A0 → A1",
    title: "36 音标地基 + 生存 1,000 词",
    summary: "攻克全部 36 个法语国际音标与自然拼读，建立纯正巴黎发音肌肉记忆。",
    milestones: [
      { id: "m1-1", text: "完成 Day 1–14：掌握全部 36 个法语 IPA 音标与联诵省音" },
      { id: "m1-2", text: "掌握阴阳性冠词、现在时与最近将来时基础句型" },
      { id: "m1-3", text: "累计解锁 A1 核心生存词汇 1,000 词" },
    ],
  },
  {
    id: "rm-2",
    phase: "阶段二",
    period: "2027.07 – 2028.06",
    cefrGoal: "欧标 A1 → B1",
    title: "核心时态从句 + 3,500 词 + 影子跟读",
    summary: "打通复合过去时 vs 未完成过去时、宾语代词与关系从句，开启每日盲听跟读。",
    milestones: [
      { id: "m2-1", text: "完成 6 阶语法树第 4–5 关（PC/IMP 对比、COD/COI/y/en）" },
      { id: "m2-2", text: "累计词汇量突破 3,500 词（含职场与生活高频词）" },
      { id: "m2-3", text: "能以 1.0x 原速完成 B1 听力短文逐句听写（Dictée）" },
    ],
  },
  {
    id: "rm-3",
    phase: "阶段三",
    period: "2028.07 – 2029.06",
    cefrGoal: "欧标 B1 → B2 / NCLC 7–8",
    title: "虚拟式条件式 + 本科毕业 + TCF 首考摸底",
    summary: "攻克 C1 议论文高阶语法，完成本科学历并在 TCF Canada 首考中摸底达到 NCLC 7–8。",
    milestones: [
      { id: "m3-1", text: "通关语法第 6 关（虚拟式、条件式与书面语名词化）" },
      { id: "m3-2", text: "完成本科毕业，同步推进加拿大 Express Entry 语言首考" },
      { id: "m3-3", text: "TCF Canada 首考摸底四科全部 ≥ NCLC 7（底线达标）" },
    ],
  },
  {
    id: "rm-4",
    phase: "阶段四",
    period: "2029.07 – 2030.06",
    cefrGoal: "欧标 B2+ → C1 / NCLC 9",
    title: "TCF 四科刷出 NCLC 9 + 1 年工作经验 + 正式入池",
    summary: "刷出听力/阅读 524+ 与写作/口语 14–15+，集齐毕业后满 1 年全职供应链工作经验，2030.06 正式入池。",
    milestones: [
      { id: "m4-1", text: "TCF Canada 听力 CO ≥ 523 且 阅读 CE ≥ 524（NCLC 9）" },
      { id: "m4-2", text: "TCF Canada 写作 EE ≥ 14 且 口语 EO ≥ 14（NCLC 9）" },
      { id: "m4-3", text: "累计满 1 年全职供应链工作经验，2030.06.30 前正式入池 EE 法语通道" },
    ],
  },
];
