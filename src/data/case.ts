export type Phase = "before" | "during" | "after";
// Evidence ids span the whole series: E1—E7 belong to case 01, E8—E12 to case 02.
export type EvidenceId = string;

export const phases: { id: Phase; label: string; time: string; lead: string }[] = [
  { id: "before", label: "事发前", time: "23:58", lead: "录音已经就位。这一晚的记录，还没有开始写。" },
  { id: "during", label: "播出中", time: "00:08", lead: "声音仍在继续。这一幕是依据留存记录重建的，不是监控画面。" },
  { id: "after", label: "事发后", time: "次日上午", lead: "日光照进播音室。房间保持着那天上午的样子——每一张纸，都没有人再动过。" },
];

export type Evidence = {
  id: EvidenceId;
  title: string;
  source: string;
  summary: string;
  sections: { label: string; value: string }[];
  caveat: string;
  discoverableIn: Phase[];
  // The investigator's margin note, written when the record is read. Player-facing narrative voice.
  annotation?: string;
};

// Opening commission letter: the anonymous client who puts the player on the case.
// The missing sender is deliberate — the frame mystery stays open through the ending.
export const commissionLetter = {
  eyebrow: "委托 · 一封没有落款的信",
  paragraphs: [
    "致接手此案的调查员：",
    "铆湾广播电台，深夜节目主持人 Eli。00:00 开始直播，00:03 之后，没有人再见过他。此后十七分钟，他的声音仍在播出。",
    "电台的说法：他已辞职。警方的记录：设备故障。两份说法，都没有附件。",
    "我需要一份只基于证据的报告。播音室保持着那天上午的样子，台里的出入手续已经替你办好。房间里的每一张纸、每一台机器，都没有人再动过。",
    "不要采信任何人的说法——包括这封信。",
  ],
  postscript: "信没有落款。邮戳是铆湾本地，日期在案发后第三天。寄件人一栏，是空的。",
} as const;

// Public-record recap shown after the letter: what the city knows, and only that.
export const caseRecap = [
  { time: "第一幕 / 铆湾，深夜", line: "城里的灯渐渐熄了，广播塔还亮着。", detail: "深夜节目照常播出。信号穿过厂房和街道，听起来和平时没有两样。" },
  { time: "第二幕 / 00:00，节目开始", line: "Eli 的声音从收音机里传来。", detail: "三分钟后，人们在播音室找不到他。话筒、录音机和桌上的纸还在，房间里没有人。" },
  { time: "第三幕 / 仍在播出的十七分钟", line: "他不见了，声音却持续了十七分钟。", detail: "警方说是设备故障，电台说他已经辞职。能确定的只有广播确实继续了；答案得从这间房里找。" },
] as const;

export const evidenceConnections = [
  {
    id: "recording-match",
    required: ["E1", "E2"] as const,
    finding: "两份记录里，相同的一句话后紧跟着同一声金属短碰。00:11 听到 Eli 的声音，并不意味着他当时还站在话筒前。",
    note: "听众没有听出区别。可带子是提前录的——00:11 那句话出口的时候，话筒前已经没有人了。",
    status: "待素材核验：本连接使用案件圣经已批准的文字小样，尚未有独立声音原件。",
  },
  {
    id: "switch-plan",
    required: ["E1", "E3"] as const,
    finding: "监听记录里 00:03 的声音变化，与定时卡上预设的切换时刻一致。播出切换是事先安排的，不是设备故障。",
    note: "卡片是提前填好的，字迹很稳。May 知道这台机器那天晚上要做什么。",
    status: "待素材核验：定时卡为文字小样，尚无实物照片。",
  },
  {
    id: "exit-plan",
    required: ["E4", "E5"] as const,
    finding: "便笺写明 Eli 计划从检修道离开，封条也确实断开了。计划与痕迹相互印证，但无法证明走出这扇门的就是 Eli 本人。",
    note: "计划、封条、走纸，三样东西指向同一扇门。剩下的那一点不确定，是证据留给我的。",
    status: "待素材核验：封条与便笺均为文字小样。",
  },
  {
    id: "motive",
    required: ["E5", "E6"] as const,
    finding: "Eli 留下便笺说要带走记录原件，而禁播指示说明台内不允许播出这些内容。他带走原件，是为了绕开台内的限制。",
    note: "禁播挡住了播出，他便带走了原件。绕开限制，而不是留在原地对抗它——这是他的做法。",
    status: "待素材核验：两份文书均为文字小样。",
  },
  {
    id: "resignation-doubt",
    required: ["E5", "E7"] as const,
    finding: "通知说 Eli 已经辞职，但便笺写的是一次有目的的离开——带走原件，而不是交接工作。两种说法对不上，辞职的说法需要更多材料才能成立。",
    note: "带走原件的人，未必打算辞去工作。这中间缺一份本该存在的辞职信——而它不在任何抽屉里。",
    status: "待素材核验：通知与便笺均为文字小样。",
  },
] as const;

export const evidence: Record<EvidenceId, Evidence> = {
  E1: {
    id: "E1", title: "节目监听记录", source: "右墙 · 节目记录", summary: "听众听到了什么？把节目里那句话与卷盘机上的记录比一比。",
    discoverableIn: ["after"], // Playable paper mockup; the pictured wall sheet is not authenticated.
    sections: [
      { label: "00:00—00:03", value: "话筒输入。转录：「夜里好，铆湾。城里的灯一盏一盏熄了——还醒着的人，今晚的节目是给你们的。」" },
      { label: "00:03—00:20", value: "节目声持续，音色无变化。00:11 转录：「今晚的记录，先留一页空白。」随后一声[金属短碰]。" },
      { label: "00:20", value: "节目结束，台呼接入。" },
      { label: "笔迹", value: "自 00:03 的切换条目起，笔迹换了一只手；与定时卡上的签记相同。" },
    ],
    caveat: "监听记录说明听众听到了什么，不单独证明说话者仍在房间里。",
    annotation: "三段输入，两次切换。听众听到了什么，这张纸写得清楚。房间里发生了什么，它一个字没提——只有 00:03 之后那几行，换了一只手。",
  },
  E2: {
    id: "E2", title: "十七分钟备用带", source: "播音桌 · 卷盘机", summary: "一盘十七分钟的带子。它的声音里，有什么听起来似曾相识？",
    discoverableIn: ["after"], // Playable label/transcript mockup; no original recording is claimed.
    sections: [
      { label: "录制登记", value: "23:38—23:55；带长约十七分钟。标签手写：备用。" },
      { label: "带内第八分钟", value: "「今晚的记录，先留一页空白。」随后一声[金属短碰]。" },
      { label: "带内结尾", value: "「……今晚就到这里。剩下的，明天再说。」" },
    ],
    caveat: "带盒标签只是登记；同一短句与偶发碰响的组合才值得与播出记录比对。",
    annotation: "登记的时间在开播之前。带内第八分钟那句话后面，跟着一声短促的金属轻碰——录音的时候，有什么东西被碰了一下。",
  },
  E3: {
    id: "E3", title: "接线与定时卡", source: "右侧 · 调音台", summary: "卡槽里留着一张操作卡，写明了切换的时刻。",
    discoverableIn: ["after"], // Playable text mockup per approved Case Bible; no physical card photo exists.
    sections: [
      { label: "预设切换", value: "00:03 接入辅助节目输入；00:20 结束。" },
      { label: "线路", value: "话筒输入 → 辅助节目输入 → 台呼。" },
      { label: "操作签记", value: "「按卡执行，纸带同步记录。——May」" },
    ],
    caveat: "纸上有预设，不等于仅凭这张纸就能证明机器按预设运行。",
    annotation: "卡片是提前填好的：预设了切换，也预设了结束。May 的字迹很稳，像是不打算让任何人看错。",
  },
  E4: {
    id: "E4", title: "检修出口的封条", source: "左墙 · 检修出口", summary: "门上的封条断开了。它说明门被打开过，但说明不了是谁、什么时候。",
    discoverableIn: ["after"], // Playable text mockup; seal timing evidence is still a design proposal.
    sections: [
      { label: "事前检查", value: "23:58 的检查记录写明封条完好；纸带开始记录，签记：May。" },
      { label: "次日所见", value: "封条已经断开，弹簧门现在是关着的。" },
      { label: "走纸记录", value: "辅助输入接通期间，门触点出现一次变化；该装置方案仍待最终核验。" },
    ],
    caveat: "封条只能说明门曾被打开，无法识别是谁、何时通过。",
    annotation: "封条断开，门却关着。弹簧门一松手就自己回合——这扇门不打算告诉我，它见过谁。",
  },
  E5: {
    id: "E5", title: "留置便笺", source: "桌面 · 纸夹", summary: "Eli 留给 May 的一段文字，说明他想怎样行动。",
    discoverableIn: ["after"], // Playable text mockup per approved Case Bible.
    sections: [
      { label: "便笺原文", value: "「备用段接上后，我带记录原件走检修道。不要在节目里说接收人的名字。」" },
      { label: "纸况", value: "字迹与备用带的标签同出一手；没有涂改。" },
      { label: "落款", value: "Eli" },
    ],
    caveat: "计划不等于已经执行；还需要其他来源说明房间实际发生了什么。",
    annotation: "计划写得很清楚：备用段接上后走检修道。落款只有 Eli 一个名字。这不是留给上司的便笺，是留给信得过的人的。",
  },
  E6: {
    id: "E6", title: "禁播指示与记录副本", source: "左墙 · 档案抽屉", summary: "抽屉里有两份文件：一份禁播指示，一份排放记录的台内副本。",
    discoverableIn: ["after"], // Playable text mockup per approved Case Bible.
    sections: [
      { label: "禁播指示", value: "22:50，Ada 签发：「今晚节目不得播出未经核验的具体指控。涉及台外机构的表述，一律延后。」" },
      { label: "记录副本", value: "旧厂房排放异常的台内副本；扉页注明：原件由 Eli 保管。" },
    ],
    caveat: "副本说明台内知道这份记录，不能证明厂房违法，也不能证明 Ada 知道离台计划。",
    annotation: "禁播指示在前，离开在后。副本的扉页写着原件由 Eli 保管——那么现在，原件在哪里？",
  },
  E7: {
    id: "E7", title: "已辞职通知", source: "后墙 · 通知栏", summary: "00:25 之后贴出的一纸通知，声称 Eli 已经辞职。",
    discoverableIn: ["after"], // Playable text mockup per approved Case Bible.
    sections: [
      { label: "通知原文", value: "「Eli 已于今日辞职，即日起不再担任本台深夜节目主持人。节目安排，另行通知。」" },
      { label: "签发", value: "台站管理方，00:25 后发布；未附辞职信或交接记录。" },
    ],
    caveat: "通知只是一份声称；缺少附件说明它无法自证，不能据此断言辞职是伪造的。",
    annotation: "通知贴在 00:25 之后。没有附件，没有交接记录。一纸通知，把一个人的消失，办成了一道人事手续。",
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
    during: { visible: "纸上的记录停在 00:03 的切换。写下这一条的，是另一只手。" },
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
  // E7 measured from the user's annotated screenshot (2026-12-01): the notice board is the
  // paper patch on the wall between the door and the interior window, x 0.415-0.455, y 0.28-0.47.
  { id: "E7", x: 0.940, y: 0.060, w: 0.060, h: 0.120, label: "公告栏", accessibleIn: ["after"], phaseCoordinates: { after: { x: 0.413, y: 0.278, w: 0.048, h: 0.195 } } },
];

// Timeline reconstruction: the player orders these events; correct order is the array order.
export const timelineEvents = [
  { id: "t1", label: "Ada 签发禁播指示", detail: "22:50，未经核验的内容不得播出。" },
  { id: "t2", label: "Eli 录制备用节目", detail: "23:38—23:55，十七分钟。" },
  { id: "t3", label: "May 完成播前检查", detail: "23:58，封条完好，纸带开始记录。" },
  { id: "t4", label: "Eli 开始直播", detail: "00:00，话筒输入。" },
  { id: "t5", label: "辅助输入接入", detail: "00:03，预录段开始播出。" },
  { id: "t6", label: "检修门被打开", detail: "辅助输入接通期间，门触点变化。" },
  { id: "t7", label: "预录段播完", detail: "00:20，台呼接入。" },
  { id: "t8", label: "辞职通知贴出", detail: "00:25 之后。" },
] as const;

// Default display order before the player touches anything: deliberately scrambled,
// never the correct order (the player must reconstruct it themselves).
export const timelineScrambled = ["t4", "t1", "t6", "t2", "t7", "t3", "t8", "t5"] as const;

// Written into the notebook once the timeline is confirmed.
export const timelineSolvedNote = "八个事件排成一条线：从禁播指示到辞职通知，这一晚的每一步都有纸可查。只有一段没有记录——Eli 走出那扇门之后。";

// Progressive hints: each level reveals more without giving the answer.
export const hints = {
  recording: [
    "两份记录里，有一句话和一声响出现了两次。",
    "把节目监听记录和备用带的转录放在一起看。",
    "00:11 的那句话，在带内第八分钟也出现了——连同那声金属短碰。",
  ],
  exit: [
    "门关着，不代表没人开过。",
    "便笺上写了 Eli 打算走的路。",
    "封条断开＋便笺计划＝他最可能从检修门离开。",
  ],
  resignation: [
    "通知说辞职，便笺说要回来处理记录。",
    "两种说法对不上。",
    "辞职的说法缺少附件，不能自证。",
  ],
} as const;

// Final deduction questions. The player picks one option per question.
export const deductionQuestions = [
  {
    id: "q1",
    question: "00:03 之后，广播里的声音从哪里来？",
    options: ["Eli 仍在话筒前直播", "提前录好的备用带", "设备故障产生的回声"],
    answer: 1,
    explanation: "监听记录与备用带转录里，同一句话后跟着同一声金属短碰。00:11 听到的声音，来自更早录制的带子。",
  },
  {
    id: "q2",
    question: "播出切换是故障还是安排？",
    options: ["设备偶发故障", "事先安排的切换", "无法判断"],
    answer: 1,
    explanation: "定时卡写明 00:03 接入辅助输入、00:20 结束，与监听记录的变化时刻一致。预设的切换不是随机故障。",
  },
  {
    id: "q3",
    question: "Eli 最可能怎样离开播音室？",
    options: ["正门离开", "检修出口离开", "他没有离开"],
    answer: 1,
    explanation: "便笺写明计划走检修道，封条确实断开，走纸记录显示门在辅助输入接通期间被打开。三条线索指向同一个出口。",
  },
  {
    id: "q4",
    question: "他为什么要这样做？",
    options: ["逃避债务", "带走记录原件", "被 Ada 赶走"],
    answer: 1,
    explanation: "禁播指示不允许播出记录内容，便笺写明要带原件走。他带走原件，是为了绕开台内的限制。",
  },
  {
    id: "q5",
    question: "对“Eli 已辞职”的说法，应该怎么判断？",
    options: ["通知说的就是事实", "现有证据不足以证实", "证明 Ada 伪造了辞职信"],
    answer: 1,
    explanation: "通知没有附件，便笺显示他计划回来处理记录。两种说法对不上，但现有材料不能断言辞职是伪造的。",
  },
] as const;

// Ending reveal: shown after all questions are answered correctly.
// Structured as a case report — established facts, open questions, then the investigator's epilogue.
// The frame mystery (who commissioned the case) deliberately stays unresolved.
export const endingReveal = {
  title: "结案报告 · 最后一段传输",
  establishedTitle: "已查明",
  established: [
    "00:00，Eli 开始直播。三分钟后，预设的辅助输入接替了话筒——听众听到的，是他当晚早些时候录好的声音。切换前后，音色听不出变化。",
    "在预录段播出的十七分钟里，Eli 打开检修出口，带着排放记录的原件离开了电台。弹簧门在他身后自动回合，封条断开，走纸记下了门触点变化。",
    "00:20，备用段播完，台呼接入。00:25 之后，管理方贴出通知，声称 Eli 已经辞职。",
  ],
  openTitle: "未查明",
  open: [
    "Eli 离开电台之后的行踪。",
    "排放记录原件的下落。",
    "「辞职」通知背后，是否真的存在一份辞职信。",
  ],
  epilogueTitle: "尾声",
  epilogue: [
    "报告写完了。我把复印件寄往信里留下的地址——收件人一栏，我照那封信的样子，留了空白。",
    "委托人知道房间里有什么，也知道官方的说法撑不住。能不动声色办好出入手续的人，不会离这间房间太远。也许 Eli 把原件送到了什么地方；也许有人在等这份报告，送到同一个地方。",
    "铆湾的广播塔每晚还亮着。深夜频段换了新的声音。节目单上，那一栏至今写着：另行通知。",
  ],
  closing: "每个场景，都记得些什么。",
} as const;
