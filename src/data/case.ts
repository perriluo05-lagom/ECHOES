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

export const evidence: Record<EvidenceId, Evidence> = {
  E1: {
    id: "E1", title: "节目监听记录", source: "右墙 · 候选文件", summary: "把真正播出的声音，与另一盘录音逐句比较。",
    discoverableIn: [], // Image's wall sheets cannot yet be identified as the original monitoring record.
    sections: [
      { label: "00:00—00:03", value: "播音室话筒输入。" },
      { label: "00:03—00:20", value: "节目声持续；00:11 听到“今晚的记录，先留一页空白。”随后一声[金属短碰]。" },
      { label: "00:20", value: "节目结束，台呼接入。" },
    ],
    caveat: "监听记录说明听众听到了什么，不单独证明说话者仍在房间里。",
  },
  E2: {
    id: "E2", title: "十七分钟备用带", source: "播音桌 · 卷盘机", summary: "带盒留有录制时段。它是否真的播出，仍需与监听记录对照。",
    discoverableIn: [], // The reel is visible but neither the dated label nor audio has been provided.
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

// Describes only what the current prototype actually shows. None of these views is an original historical record.
export type SceneObservation = { visible: string; comparison: string; verified: boolean };
export const sceneObservations: Record<EvidenceId, Record<Phase, SceneObservation>> = {
  E1: {
    before: { visible: "夜间墙上挂着纸件；字迹无法辨认。", comparison: "播出尚未开始，无法在此刻检查完整节目记录。", verified: false },
    during: { visible: "墙面和纸件的位置没变，房间局部灯光有变化。", comparison: "此画面不能显示 00:20 才结束的完整记录。", verified: false },
    after: { visible: "日光照亮墙面，纸件仍挂在原处。", comparison: "纸件来源和文字仍不可核实，不能称为节目监听记录。", verified: false },
  },
  E2: {
    before: { visible: "夜间卷盘机已摆在桌上，带盘轮廓可见。", comparison: "目前只看到设备，不能确认带盒编号或录制日期。", verified: false },
    during: { visible: "机身位置未变，表头附近的光线比事发前更亮。", comparison: "亮度变化只是重建效果，不能证明磁带当时正在播放。", verified: false },
    after: { visible: "日光下仍能看到卷盘机；白天图中盘面细节与夜图略有差别。", comparison: "尚无可读带盒标签和音频，不能确认它就是节目声源。", verified: false },
  },
  E3: {
    before: { visible: "调音台和指针清晰可见，周围灯光较暗。", comparison: "旋钮位置不能代替播前的接线与定时卡。", verified: false },
    during: { visible: "控制台局部受光增强，设备仍在原来的方位。", comparison: "灯光不证明 00:03 的线路切换已经发生。", verified: false },
    after: { visible: "日光照到控制台；两张图的表头和旋钮细节并不完全一致。", comparison: "尚未找到可核验的定时卡，不能仅凭插画推断操作。", verified: false },
  },
  E4: {
    before: { visible: "左墙侧门关闭，门框落在暗处。", comparison: "未见可辨认封条，也尚未确认它是检修出口。", verified: false },
    during: { visible: "侧门仍在左墙原位；画面没有显示谁经过它。", comparison: "此刻的开门状态不能由重建画面证明。", verified: false },
    after: { visible: "白天可以看清侧门；门扇依旧关闭。", comparison: "未见可核验的封条和走纸记录，无法判断何时开过门。", verified: false },
  },
  E5: {
    before: { visible: "桌上有几张纸，处在台灯照亮的区域。", comparison: "纸张身份不明，不能直接认定为 Eli 的便笺。", verified: false },
    during: { visible: "纸张仍在桌上，局部受光随画面变化。", comparison: "它是否被人读过，无法从这一幕确定。", verified: false },
    after: { visible: "日光下桌上仍散放着纸件，摆放细节与夜图不完全一致。", comparison: "字迹无法辨认，不能确认哪一张是留置便笺。", verified: false },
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

export const phaseObservations: Record<Phase, Partial<Record<EvidenceId, string>>> = {
  before: {
    E1: "墙上的纸件尚未核对来源，不能称为当晚监听记录。",
    E2: "卷盘机可见；带盒标签与录制片段尚未取得，不能辨认当时播的是哪盘带。",
    E3: "控制台可见；机器上的旋钮不能证明 00:03 的切换设定。",
    E4: "这扇侧门尚未确认是案件中的检修出口；图中也看不到封条。",
    E5: "桌上有纸张，但无法确认其中哪张是 Eli 的便笺。",
  },
  during: {
    E1: "时间重建不能预先展示事后的完整监听记录；纸件身份尚待确认。",
    E2: "卷盘机所在的位置没变；是否正在播放还需要物证，而不是画面光效。",
    E3: "台面的指针与按钮可见，但仅凭灯光不能证明历史接线状态。",
    E4: "画面不提供开门时刻；也不能凭这扇门的外观推断有人经过。",
    E5: "桌上仍有纸张，这不是便笺内容或留存时刻的证据。",
  },
  after: {
    E1: "白天可以看见墙面文件，但文字仍不可辨认，来源也未核实。",
    E2: "卷盘机还在原处；带盒登记和声音片段尚未获得。",
    E3: "调音控制台留在原位；尚未找到可核验的接线与定时卡。",
    E4: "白天图里侧门的位置大致相同，但仍看不到明确的封条或走纸原件；无法证明开门时刻。",
    E5: "日光照亮了桌面，纸张仍无法辨认；不能断言其中一张是 Eli 的便笺。",
  },
};
