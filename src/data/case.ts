export type Phase = "before" | "during" | "after";
export type EvidenceId = "E1" | "E2" | "E3" | "E4" | "E5" | "E6" | "E7";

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

export const evidenceConnections = [
  {
    id: "recording-match",
    required: ["E1", "E2"] as const,
    finding: "两份记录里，相同的一句话后紧跟着同一声金属短碰。00:11 听到 Eli 的声音，并不意味着他当时还站在话筒前。",
    status: "待素材核验：本连接使用案件圣经已批准的文字小样，尚未有独立声音原件。",
  },
  {
    id: "switch-plan",
    required: ["E1", "E3"] as const,
    finding: "监听记录里 00:03 的声音变化，与定时卡上预设的切换时刻一致。播出切换是事先安排的，不是设备故障。",
    status: "待素材核验：定时卡为文字小样，尚无实物照片。",
  },
  {
    id: "exit-plan",
    required: ["E4", "E5"] as const,
    finding: "便笺写明 Eli 计划从检修道离开，封条也确实断开了。计划与痕迹相互印证，但无法证明走出这扇门的就是 Eli 本人。",
    status: "待素材核验：封条与便笺均为文字小样。",
  },
  {
    id: "motive",
    required: ["E5", "E6"] as const,
    finding: "Eli 留下便笺说要带走记录原件，而禁播指示说明台内不允许播出这些内容。他带走原件，是为了绕开台内的限制。",
    status: "待素材核验：两份文书均为文字小样。",
  },
  {
    id: "resignation-doubt",
    required: ["E5", "E7"] as const,
    finding: "通知说 Eli 已经辞职，但便笺显示他计划离开时仍要回来处理记录。两种说法对不上，辞职的说法需要更多材料才能成立。",
    status: "待素材核验：通知与便笺均为文字小样。",
  },
] as const;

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
    id: "E3", title: "接线与定时卡", source: "右侧 · 调音台", summary: "卡槽里留着一张操作卡，写明了切换的时刻。",
    discoverableIn: ["after"], // Playable text mockup per approved Case Bible; no physical card photo exists.
    sections: [
      { label: "预设切换", value: "00:03 接入辅助节目输入；00:20 结束。" },
      { label: "线路", value: "话筒输入 → 辅助节目输入 → 台呼。签记：May。" },
    ],
    caveat: "纸上有预设，不等于仅凭这张纸就能证明机器按预设运行。",
  },
  E4: {
    id: "E4", title: "检修出口的封条", source: "左墙 · 检修出口", summary: "门上的封条断开了。它说明门被打开过，但说明不了是谁、什么时候。",
    discoverableIn: ["after"], // Playable text mockup; seal timing evidence is still a design proposal.
    sections: [
      { label: "事前检查", value: "23:58 的检查记录写明封条完好。" },
      { label: "次日所见", value: "封条已经断开，弹簧门现在是关着的。" },
      { label: "走纸记录", value: "控制台的走纸在辅助输入接通期间记下了一次门触点变化；该装置方案仍待最终核验。" },
    ],
    caveat: "封条只能说明门曾被打开，无法识别是谁、何时通过。",
  },
  E5: {
    id: "E5", title: "留置便笺", source: "桌面 · 纸夹", summary: "Eli 留给 May 的一段文字，说明他想怎样行动。",
    discoverableIn: ["after"], // Playable text mockup per approved Case Bible.
    sections: [
      { label: "便笺原文", value: "“备用段接上后，我带记录原件走检修道。不要在节目里说接收人的名字。”" },
      { label: "落款", value: "Eli" },
    ],
    caveat: "计划不等于已经执行；还需要其他来源说明房间实际发生了什么。",
  },
  E6: {
    id: "E6", title: "禁播指示与记录副本", source: "左墙 · 档案抽屉", summary: "抽屉里有两份文件：一份禁播指示，一份排放记录的台内副本。",
    discoverableIn: ["after"], // Playable text mockup per approved Case Bible.
    sections: [
      { label: "禁播指示", value: "22:50，Ada 签发：未经核验的内容，不得在节目中播出。" },
      { label: "记录副本", value: "旧厂房排放异常的台内副本；注明原件由 Eli 保管。" },
    ],
    caveat: "副本说明台内知道这份记录，不能证明厂房违法，也不能证明 Ada 知道离台计划。",
  },
  E7: {
    id: "E7", title: "已辞职通知", source: "后墙 · 通知栏", summary: "00:25 之后贴出的一纸通知，声称 Eli 已经辞职。",
    discoverableIn: ["after"], // Playable text mockup per approved Case Bible.
    sections: [
      { label: "通知原文", value: "“Eli 已于今日辞职，即日起不再担任本台深夜节目主持人。”" },
      { label: "签发", value: "台站管理方，00:25 后发布；未附辞职信或交接记录。" },
    ],
    caveat: "通知只是一份声称；缺少附件说明它无法自证，不能据此断言辞职是伪造的。",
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

// 每个时间片的差异必须服务于推理或有意误导；不描述画面里不存在的东西。
export type SceneObservation = { visible: string };
export const sceneObservations: Record<EvidenceId, Record<Phase, SceneObservation>> = {
  E1: {
    before: { visible: "记录纸还是一张空表。今晚的节目要从 00:00 写起。" },
    during: { visible: "记录只写到 00:03——话筒输入之后，再没有新的条目。" },
    after: { visible: "整晚的记录都在。00:11 那句话后面，跟着一声金属短碰。" },
  },
  E2: {
    before: { visible: "机上装着一盘带子，带盒标签朝外。" },
    during: { visible: "带盘在转，声音从播音室里传出来。" },
    after: { visible: "带子停了，盘面已经走到头。" },
  },
  E3: {
    before: { visible: "辅助输入的指示灯灭着。" },
    during: { visible: "辅助输入的指示灯亮着。" },
    after: { visible: "指示灯熄了，控制台留在原位。" },
  },
  E4: {
    before: { visible: "侧门关着。" },
    during: { visible: "侧门仍关着。" },
    after: { visible: "门还关着。这种弹簧门一松手就会自己回合——关着，不代表没人出去过。" },
  },
  E5: {
    before: { visible: "台灯照着桌上散开的几张纸，最上面一张压在纸夹里。" },
    during: { visible: "纸页还在原处，没有人动过。" },
    after: { visible: "纸张仍在原处，桌面保持原样。" },
  },
  E6: {
    before: { visible: "档案抽屉关着，拉手上有磨损的痕迹。" },
    during: { visible: "抽屉仍关着。" },
    after: { visible: "抽屉半开，里面放着两份对折的文件。" },
  },
  E7: {
    before: { visible: "后墙的公告栏空着。" },
    during: { visible: "公告栏还空着。" },
    after: { visible: "公告栏上多了一张公文纸，图钉还亮着。" },
  },
};

// Night coordinates measured on 1672×941; daytime overrides measured on the 1365×768 candidate.
// E6/E7 use approximate positions on the day illustration (drawer bottom-left, board top-right).
export const hotspots: Hotspot[] = [
  { id: "E1", x: 0.902, y: 0.267, w: 0.088, h: 0.225, label: "墙面文件", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.922, y: 0.263, w: 0.077, h: 0.196 } } },
  { id: "E2", x: 0.732, y: 0.368, w: 0.126, h: 0.178, label: "卷盘录音机", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.736, y: 0.370, w: 0.130, h: 0.188 } } },
  { id: "E3", x: 0.612, y: 0.540, w: 0.335, h: 0.216, label: "调音控制台", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.628, y: 0.542, w: 0.320, h: 0.216 } } },
  { id: "E4", x: 0.313, y: 0.227, w: 0.112, h: 0.437, label: "侧门", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.319, y: 0.227, w: 0.108, h: 0.419 } } },
  { id: "E5", x: 0.446, y: 0.689, w: 0.130, h: 0.060, label: "桌面纸张", accessibleIn: ["before", "during", "after"], phaseCoordinates: { after: { x: 0.445, y: 0.693, w: 0.145, h: 0.064 } } },
  { id: "E6", x: 0.070, y: 0.560, w: 0.115, h: 0.230, label: "档案抽屉", accessibleIn: ["after"], phaseCoordinates: { after: { x: 0.055, y: 0.545, w: 0.125, h: 0.250 } } },
  { id: "E7", x: 0.940, y: 0.060, w: 0.060, h: 0.120, label: "公告栏", accessibleIn: ["after"], phaseCoordinates: { after: { x: 0.935, y: 0.055, w: 0.065, h: 0.130 } } },
];

