export type Phase = "before" | "during" | "after";
export type EvidenceId = "E1" | "E2" | "E3" | "E4" | "E5";

export const phases: { id: Phase; label: string; time: string; lead: string }[] = [
  { id: "before", label: "事发前", time: "23:58", lead: "录音已就位。房间还没有留下那晚的完整记录。" },
  { id: "during", label: "播出中", time: "00:08", lead: "声音仍在继续。这里展示的是根据线索作出的重建。" },
  { id: "after", label: "事发后", time: "次日上午", lead: "日光照进播音室。白天插画仍是待审核候选图，物件身份需另行核对。" },
];

export type Evidence = {
  id: EvidenceId;
  title: string;
  source: string;
  summary: string;
  sections: { label: string; value: string }[];
  caveat: string;
  discoverableIn: Phase[];
};

export const evidenceConnections = [{
  id: "recording-match",
  required: ["E1", "E2"] as const,
  finding: "两份记录里，相同的一句话后紧跟着同一声金属短碰。00:11 听到 Eli 的声音，并不意味着他当时还站在话筒前。",
  status: "待素材核验：本连接使用案件圣经已批准的文字小样，尚未有独立声音原件。",
}] as const;

export const evidence: Record<EvidenceId, Evidence> = {
  E1: {
    id: "E1", title: "节目监听记录", source: "右墙 · 节目记录", summary: "听众听到了什么？把节目里那句话与卷盘机上的记录比一比。",
    discoverableIn: ["after"], // Playable paper mockup; the pictured wall sheet is not authenticated.
    sections: [
      { label: "00:00—00:03", value: "播音室话筒输入。" },
      { label: "00:03—00:20", value: "节目声持续；00:11 听到“今晚的记录，先留一页空白。”随后一声[金属短碰]。" },
      { label: "00:20", value: "节目结束，台呼接入。" },
    ],
    caveat: "监听记录说明听众听到了什么，不单独证明说话者仍在房间里。",
  },
  E2: {
    id: "E2", title: "十七分钟备用带", source: "播音桌 · 卷盘机", summary: "一盘十七分钟的带子。它的声音里，有什么听起来似曾相识？",
    discoverableIn: ["after"], // Playable label/transcript mockup; no original recording is claimed.
    sections: [
      { label: "录制登记", value: "23:38—23:55；带长约十七分钟。" },
      { label: "带内第八分钟", value: "“今晚的记录，先留一页空白。”随后一声[金属短碰]。" },
    ],
    caveat: "带盒标签只是登记；同一短句与偶发碰响的组合才值得与播出记录比对。",
  },
  E3: {
    id: "E3", title: "接线与定时卡", source: "右侧 · 调音台", summary: "接线和定时设定目前只有案件草稿，尚不能从图上的旋钮判断具体设置。",
    discoverableIn: [], // Mixing console is visible; the original routing card is not identifiable.
    sections: [
      { label: "预设切换", value: "00:03 接入辅助节目输入；00:20 结束。" },
      { label: "线路", value: "话筒输入 → 辅助节目输入 → 台呼。签记：May。" },
    ],
    caveat: "纸上有预设，不等于仅凭这张纸就能证明机器按预设运行。",
  },
  E4: {
    id: "E4", title: "检修出口的封条", source: "左墙 · 候选侧门", summary: "封条留下一个可见的变化；变化发生的时刻尚无可核验的依据。",
    discoverableIn: [], // The pictured door has no verifiable seal or event chart.
    sections: [
      { label: "事前记录 · 待核", value: "23:58 的封条完好检查目前只有案件草稿记载；原始检查纸件尚未制作或验证。" },
      { label: "次日所见", value: "封条已经断开，弹簧门现在是关着的。" },
      { label: "待验证", value: "控制台的双轨走纸是一项候选方案，尚不能把约 00:06 当作已确认的开门时刻。" },
    ],
    caveat: "封条只能说明门曾被打开，无法识别是谁、何时通过。",
  },
  E5: {
    id: "E5", title: "留置便笺", source: "桌面 · 纸夹", summary: "Eli 留给 May 的一段文字，说明他想怎样行动。",
    discoverableIn: [], // The desk paper cannot yet be identified as Eli's note.
    sections: [
      { label: "便笺原文", value: "“备用段接上后，我带记录原件走检修道。不要在节目里说接收人的名字。”" },
      { label: "落款", value: "Eli" },
    ],
    caveat: "计划不等于已经执行；还需要其他来源说明房间实际发生了什么。",
  },
};

export type Hotspot = {
  id: EvidenceId;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  accessibleIn: Phase[];
  // Phase-specific drawing variations are measured separately; never move the image to fit a hotspot.
  phaseCoordinates?: Partial<Record<Phase, { x: number; y: number; w: number; h: number }>>;
};

export function hotspotArea(spot: Hotspot, phase: Phase) {
  return spot.phaseCoordinates?.[phase] ?? spot;
}

// Each time-phase difference must help deduction or mislead on purpose; never state what the scene cannot show.
export type SceneObservation = { visible: string };
export const sceneObservations: Record<EvidenceId, Record<Phase, SceneObservation>> = {
  E1: {
    before: { visible: "墙上的记录纸还是一张空表，今晚的节目还没有开始。" },
    during: { visible: "记录只写到当前时刻；00:20 之后的内容还没有出现。" },
    after: { visible: "记录已经写满，可以逐段核对了。" },
  },
  E2: {
    before: { visible: "卷盘机上装着一盘带子，带盒标签朝外。" },
    during: { visible: "带盘在转。这是重建画面，单凭它不能证明当时在播放。" },
    after: { visible: "带子已经停下，带盒还留在机上。" },
  },
  E3: {
    before: { visible: "控制台的旋钮停在某个位置，看不出具体设定。" },
    during: { visible: "辅助输入的指示亮着；这是重建，不是当时的照片。" },
    after: { visible: "控制台留在原位，没有看到那张接线卡。" },
  },
  E4: {
    before: { visible: "侧门关着。" },
    during: { visible: "侧门仍关着；这一刻有没有人经过，画面无法证明。" },
    after: { visible: "门还关着。这种弹簧门会自己回合，关着不代表没人开过。" },
  },
  E5: {
    before: { visible: "台灯照着桌上散开的几张纸。" },
    during: { visible: "纸页还在桌上，位置没有变。" },
    after: { visible: "日光铺过桌面，纸张仍在原处。" },
  },
};

// Night coordinates measured on 1672×941; daytime overrides measured on the 1365×768 candidate.
// Both are observation-only: illustrations do not yet identify the original evidence documents.
export const hotspots: Hotspot[] = [
  { id: "E1", x: 0.902, y: 0.267, w: 0.088, h: 0.225, label: "墙面文件", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.922, y: 0.263, w: 0.077, h: 0.196 } } },
  { id: "E2", x: 0.732, y: 0.368, w: 0.126, h: 0.178, label: "卷盘录音机", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.736, y: 0.370, w: 0.130, h: 0.188 } } },
  { id: "E3", x: 0.612, y: 0.540, w: 0.335, h: 0.216, label: "调音控制台", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.628, y: 0.542, w: 0.320, h: 0.216 } } },
  { id: "E4", x: 0.313, y: 0.227, w: 0.112, h: 0.437, label: "侧门", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.319, y: 0.227, w: 0.108, h: 0.419 } } },
  { id: "E5", x: 0.446, y: 0.689, w: 0.130, h: 0.060, label: "桌面纸张", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.445, y: 0.693, w: 0.145, h: 0.064 } } },
];

