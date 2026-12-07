// Case 02《寄存编号》narrative data. Structure mirrors case.ts (case 01).
// All evidence are text mockups pending asset verification, per CASE02_BIBLE.md.

export type Case02Phase = "dawn" | "morning" | "night";

export const case02Phases: { id: Case02Phase; label: string; time: string; lead: string }[] = [
  { id: "dawn", label: "存入时", time: "07:12", lead: "清晨的冷光里，包裹在这里进入 07 号柜。" },
  { id: "morning", label: "取出时", time: "07:40", lead: "登记簿写明这一刻包裹被取走。柜门半开着。" },
  { id: "night", label: "调查时", time: "当晚", lead: "长明灯下，柜门关着。登记簿上的数，和柜里的数，对得上吗？" },
];

export type Case02Evidence = {
  id: string;
  title: string;
  source: string;
  summary: string;
  sections: { label: string; value: string }[];
  caveat: string;
  discoverableIn: Case02Phase[];
  hidden?: boolean; // Requires the E12 note first; direct inspection shows an empty locker.
  annotation?: string;
};

export const case02Connections = [
  {
    id: "deposit-window",
    required: ["E8", "E9"] as const,
    finding: "取件条与登记簿互证：07:12 存入，07:40 取出。这 28 分钟，是那件包裹全部动作的窗口。",
    note: "一存一取，手续齐全。可手续齐全，恰恰是问题——消失的包裹，走得也太规矩了。",
    status: "待素材核验：取件条与登记簿均为文字小样。",
  },
  {
    id: "bait-parcel",
    required: ["E9", "E10"] as const,
    finding: "登记簿说柜该空了，柜里却有一件没有登记的包裹——页码错位，像一份故意留下的标记。",
    note: "多出来的这一件，是留给会数数的人的。留下它的人，算准了有人会来查这个柜子。",
    status: "待素材核验：柜内包裹为文字小样。",
  },
  {
    id: "southbound",
    required: ["E8", "E11"] as const,
    finding: "07:40 取出，07:52 南下车次发车。28 分钟，足够完成一次柜台交接。",
    note: "取件的人没有出站——包裹上了南下的车。它现在在哪，登记簿没写。",
    status: "待素材核验：时刻表为文字小样。",
  },
  {
    id: "seven-deliveries",
    required: ["E9", "E12"] as const,
    finding: "登记簿的历史页里，同一个收件地址出现了七次——城南，铆湾晚报社。这不是一次寄送，是一条线路。",
    note: "七次投递，数月之间。有人在经营一条线路，而这条线路的终点，是报社的档案室。",
    status: "待素材核验：登记簿历史页为文字小样。",
  },
] as const;

export const case02Evidence: Record<string, Case02Evidence> = {
  E8: {
    id: "E8", title: "寄存取件条", source: "柜台 · 登记簿当前页", summary: "一张夹在登记簿里的取件条。签名是 Eli——可笔迹呢？",
    discoverableIn: ["morning", "night"],
    sections: [
      { label: "编号", value: "07" },
      { label: "时间", value: "07:12" },
      { label: "签名", value: "Eli" },
      { label: "笔迹", value: "与案件01留置便笺同源；但笔画过于工整，像照着样子写出来的。" },
    ],
    caveat: "签名说明登记用了这个名字，不证明来寄存的就是 Eli 本人。",
    annotation: "签名是 Eli，笔迹却像到刻意——像一个人非常小心地，写着另一个人的名字。",
  },
  E9: {
    id: "E9", title: "寄存登记簿", source: "柜台 · 台面", summary: "07 号柜当日一存一取，手续齐全。往前翻，还有别的。",
    discoverableIn: ["morning", "night"],
    sections: [
      { label: "当日记录", value: "07 号柜：07:12 存入，07:40 取出。签名同取件条。" },
      { label: "历史页", value: "同一收件地址——城南，铆湾晚报社——数月间出现七次。" },
    ],
    caveat: "登记簿记录手续，不记录柜里的实际物件。",
    annotation: "一存一取，柜应该空了。可委托信说包裹在这里消失——消失的，也许不是登记簿上的这一件。",
  },
  E10: {
    id: "E10", title: "07 号柜的遗留包裹", source: "寄存柜阵列 · 07 号", summary: "柜里有一件没有登记的包裹：排放记录的复印件，页码错位。",
    discoverableIn: ["night"],
    hidden: true, // Requires E12 first; direct inspection shows an empty locker.
    sections: [
      { label: "柜内实况", value: "一件未登记的包裹，牛皮纸包装，无寄件人信息。" },
      { label: "内容", value: "排放记录复印件；页码顺序错位——像是故意做的标记。" },
    ],
    caveat: "包裹的存在说明有人未登记存入物件，不能证明存入者的身份。",
    annotation: "登记之外的第三件。页码错得有规律——这不是弄乱，是做记号，做给会翻页的人看。",
  },
  E11: {
    id: "E11", title: "班次时刻表", source: "侧墙 · 木框表格", summary: "07:40 前后，各有一班南下车次。",
    discoverableIn: ["morning", "night"],
    sections: [
      { label: "07:52", value: "南下客运列车，本站发车。" },
      { label: "07:35", value: "南下货运列车，正点通过。" },
    ],
    caveat: "时刻表只说明有车，不证明包裹上了哪一班。",
    annotation: "07:40 取出，07:52 发车。十二分钟，足够一个人从柜台走到站台。",
  },
  E12: {
    id: "E12", title: "柜台便笺", source: "柜台 · 玻璃台面下", summary: "玻璃下压着一张便笺，写给会数数的人。",
    discoverableIn: ["night"],
    // Night-only by design: the note appears under the glass only in the present,
    // rewarding the temporal comparison (absent at dawn/morning, present at night).
    sections: [
      { label: "便笺原文", value: "「07 号柜，存一件，取一件。别数错。」" },
      { label: "纸况", value: "无署名；压在玻璃下的位置，正对着登记簿。" },
    ],
    caveat: "便笺的留置时间无法从纸面判断。",
    annotation: "存一件，取一件——那她是在提醒我数什么？登记簿上的数，和柜里的数。",
  },
};

export type Case02Hotspot = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  accessibleIn: Case02Phase[];
  phaseCoordinates?: Partial<Record<Case02Phase, { x: number; y: number; w: number; h: number }>>;
};

export function case02HotspotArea(spot: Case02Hotspot, phase: Case02Phase) {
  return spot.phaseCoordinates?.[phase] ?? spot;
}

// Coordinates calibrated against deposit-night.png brightness analysis (2026-12-01):
// lamp glow ~(0.47, 0.11); counter band x 0.04-0.30 / y 0.64-0.85; locker wall x 0.45-0.85 / y 0.14-0.64
// with column dividers near x 0.50/0.60/0.70/0.80; timetable band x 0.54-0.79 / y 0.13-0.22.
// The three phase images share the master composition, so every hotspot is reachable
// in all three phases — temporal comparison is the point. O1/O2 are observation-only
// points (no evidence record): they reward looking around without adding paperwork.
// Fine-tune with the in-game calibration mode: open /case02?calib, drag the boxes, copy the JSON.
export const case02Hotspots: Case02Hotspot[] = [
  // Coordinates measured from the user's annotated screenshot (2026-12-01):
  // ledger on the counter left; slip on the counter glass; duty roster on the door post;
  // locker 07 is the OPEN locker with the parcel (third column, middle row); timetable top-center.
  { id: "E8", x: 0.330, y: 0.720, w: 0.070, h: 0.045, label: "取件条", accessibleIn: ["dawn", "morning", "night"], phaseCoordinates: { night: { x: 0.255, y: 0.720, w: 0.070, h: 0.045 } } },
  { id: "E9", x: 0.110, y: 0.640, w: 0.080, h: 0.080, label: "登记簿", accessibleIn: ["dawn", "morning", "night"] },
  { id: "E10", x: 0.715, y: 0.470, w: 0.145, h: 0.185, label: "07 号柜", accessibleIn: ["dawn", "morning", "night"] },
  { id: "E11", x: 0.555, y: 0.055, w: 0.235, h: 0.115, label: "班次时刻表", accessibleIn: ["dawn", "morning", "night"] },
  { id: "E12", x: 0.330, y: 0.720, w: 0.070, h: 0.045, label: "玻璃下的便笺", accessibleIn: ["night"] },
  { id: "O1", x: 0.465, y: 0.330, w: 0.075, h: 0.175, label: "值班表", accessibleIn: ["dawn", "morning", "night"] },
  { id: "O2", x: 0.415, y: 0.000, w: 0.115, h: 0.052, label: "长明灯", accessibleIn: ["dawn", "morning", "night"] },
  { id: "O3", x: 0.030, y: 0.110, w: 0.155, h: 0.330, label: "窗外站台", accessibleIn: ["dawn", "morning", "night"] },
  { id: "O4", x: 0.940, y: 0.280, w: 0.055, h: 0.240, label: "挂钩上的外套", accessibleIn: ["dawn", "morning", "night"] },
  { id: "O5", x: 0.500, y: 0.820, w: 0.220, h: 0.150, label: "候车长椅", accessibleIn: ["dawn", "morning", "night"] },
];

// Per-phase scene observations, mirroring case.ts structure.
// O1/O2 are observation-only hotspots: they build the scene, not the case file.
export const case02SceneObservations: Record<string, Record<Case02Phase, { visible: string }>> = {
  O1: {
    dawn: { visible: "值班表钉在柜台侧面。07:00—08:00 那一格，签着值班员的名字。" },
    morning: { visible: "值班表没有变化。换班的间隙，就在 07:00—08:00 这一格里。" },
    night: { visible: "值班表上，案发次日清晨那格被人用铅笔圈过一圈。" },
  },
  O2: {
    dawn: { visible: "长明灯没有亮。晨光从门窗进来，灯泡上落着灰。" },
    morning: { visible: "长明灯仍然没有亮。白天不需要它。" },
    night: { visible: "长明灯亮着——它叫长明灯，可灯丝换过很多次。灯罩里积着虫。" },
  },
  O3: {
    dawn: { visible: "窗外，南下的列车正停靠站台。车头朝着城南。" },
    morning: { visible: "站台空了。铁轨向城南延伸，晨雾盖住了远处。" },
    night: { visible: "夜色里只剩铁轨的反光。末班车早就走了。" },
  },
  O4: {
    dawn: { visible: "挂钩上挂着一件工装外套。袖口磨得发白，口袋很深。" },
    morning: { visible: "外套还在原处，口袋鼓着一点，像装了什么小东西。" },
    night: { visible: "外套还在。没有人回来取它——也没有人敢动它。" },
  },
  O5: {
    dawn: { visible: "长椅空着，椅面被晨光照出两道旧磨痕。" },
    morning: { visible: "长椅空着。坐过的人已经走了。" },
    night: { visible: "长椅空着。灯照不到的地方，椅面比别处更凉。" },
  },
  E8: {
    dawn: { visible: "登记簿摊开新页，一只手正在签名。笔尖很慢，一笔一画。" },
    morning: { visible: "取件条还夹在登记簿当前页上。" },
    night: { visible: "取件条夹在登记簿里，签名栏朝上。" },
  },
  E9: {
    dawn: { visible: "登记簿添了一行：07 号柜，存入。" },
    morning: { visible: "登记簿又添一行：07 号柜，取出。" },
    night: { visible: "当日页一存一取，手续齐全。历史页里，同一个地址出现了七次。" },
  },
  E10: {
    dawn: { visible: "07 号柜门开着，柜格里有一个布包裹的轮廓。" },
    morning: { visible: "07 号柜门半开，柜格已空——登记簿是这么说的。" },
    night: { visible: "柜门关着。这种柜门一关，里面有什么，从外面看不出来。" },
  },
  E11: {
    dawn: { visible: "时刻表挂在墙上，晨光正好照在 07:52 那一行。" },
    morning: { visible: "时刻表没有变化。" },
    night: { visible: "时刻表在灯下泛黄。07:52，南下。" },
  },
  E12: {
    dawn: { visible: "玻璃台面下还没有这张便笺。" },
    morning: { visible: "玻璃台面下压着的，还是一张旧托运单。便笺是后来才有的。" },
    night: { visible: "便笺压在玻璃下，正对着登记簿。" },
  },
};

// Timeline reconstruction: correct order is the array order.
export const case02TimelineEvents = [
  { id: "c2t1", label: "包裹存入 07 号柜", detail: "07:12，签名 Eli。" },
  { id: "c2t2", label: "包裹被取出", detail: "07:40，登记簿取出行。" },
  { id: "c2t3", label: "南下车次发车", detail: "07:52，包裹离开铆湾。" },
  { id: "c2t4", label: "复印件抵达报社", detail: "当日午前，城南。" },
  { id: "c2t5", label: "七次投递", detail: "此后数月，同一地址。" },
  { id: "c2t6", label: "本案调查开始", detail: "当晚，调查员到站。" },
] as const;

// Default display order before the player touches anything: deliberately scrambled.
export const case02TimelineScrambled = ["c2t4", "c2t1", "c2t6", "c2t2", "c2t5", "c2t3"] as const;

export const case02TimelineSolvedNote = "六个时刻排成一条线：存入、取出、南下、抵达、七次投递、今晚。真件从未进过车站——进站的，是留给别人看的那一件。";

export const case02Hints = {
  deposit: [
    "登记簿上的数，和柜里的数，对得上吗？",
    "取件条上的签名，和案件01便笺的笔迹，像不像？",
    "存入的是一件，取出的也是一件——那柜里多出来的，是什么时候进去的？",
  ],
} as const;

export const case02DeductionQuestions = [
  {
    id: "c2q1",
    question: "来寄存的人是谁？",
    options: ["Eli 本人", "模仿 Eli 笔迹的人", "登记簿写错了"],
    answer: 1,
    explanation: "签名是 Eli，笔迹却像到刻意——像照着样子写出来的。案件01的便笺是 Eli 真迹，两相对比，高下立判。",
  },
  {
    id: "c2q2",
    question: "调包的方向是？",
    options: ["真件被劫走", "真件从未进站，柜里是复印件诱饵", "柜里是真件"],
    answer: 1,
    explanation: "登记一存一取，柜里却多出一件未登记的。真件随 07:52 的车次南下，复印件留在柜里等追踪者。",
  },
  {
    id: "c2q3",
    question: "安排这一切的人，角色是？",
    options: ["被动协助者", "计划的共同设计者", "不知情的经手人"],
    answer: 1,
    explanation: "复印、寄存、模仿笔迹、留便笺——每一步都算准了追踪者和调查员会怎么走。这不是协助，是共同设计。",
  },
  {
    id: "c2q4",
    question: "七次投递的收件人是？",
    options: ["报社编辑部", "档案室 R 先生", "匿名投稿人"],
    answer: 1,
    explanation: "登记簿历史页写得清楚：城南，铆湾晚报社，档案室 R 先生收。七次投递，是一条运营数月的线路。",
  },
  {
    id: "c2q5",
    question: "取件的人在 07:52 之前必须经过哪里？窗外与长椅能说明什么？",
    options: ["他走的是正门大街", "他穿过候车长椅直接上了站台", "他从后墙翻出去"],
    answer: 1,
    explanation: "存入时窗外列车尚在，取出时站台已空——07:52 的车是唯一的南下通道。长椅在柜台与站台之间，是必经之路。",
  },
  {
    id: "c2q6",
    question: "挂钩上的外套说明什么？",
    options: ["Eli 离开时留下的", "值班员的私人物品，整夜未动", "追踪者来过的证据"],
    answer: 1,
    explanation: "三个时刻外套都在原处，口袋里的东西没人动过。它是值班员的——也说明这一夜，没有人伪装成值班员进出。",
  },
] as const;

export const case02EndingReveal = {
  title: "结案报告 · 寄存编号",
  establishedTitle: "已查明",
  established: [
    "真件从未进过车站。07:12 存入的包裹，装的是排放记录的复印件，页码错位是有意的标记。",
    "07:40，包裹被取出，随 07:52 的南下车次离开铆湾。同一段时间里，另一件未登记的包裹被存入 07 号柜——留给追踪者的诱饵。",
    "安排这一切的是 May。她用 Eli 的笔迹签名，在案发后的 28 分钟里完成调度，然后回到台站继续被问话。",
  ],
  openTitle: "未查明",
  open: [
    "包裹 A 南下之后的接收者。",
    "七次投递背后的委托链成员。",
    "追踪者的身份与所属。",
  ],
  epilogueTitle: "尾声",
  epilogue: [
    "玻璃下的便笺没有署名。写便笺的人算准了追踪者会来，也算准了我会来——她给两边都留了路，只把真路留给了会数数的人。",
    "登记簿的历史页里，那个城南的地址出现了七次。线路还在运营。下一站，报社。",
  ],
  closing: "每个场景，都记得些什么。",
} as const;

// Second commission letter: same hand, no signature, this time with a photo enclosed.
export const case02CommissionLetter = {
  eyebrow: "委托 · 第二封信",
  paragraphs: [
    "致调查员：",
    "第一份报告我收到了。写得很好——只基于证据，一个字也没有多。",
    "案发次日清晨 07:12，一件从铆湾寄出的包裹存进了货运车站的 07 号寄存柜。07:40，它消失了。登记簿上写着取件人的名字，车站说手续齐全。",
    "随信附上那张取件条的照片。车站的手续已经替你办好。",
    "别数错。",
  ],
  postscript: "同样的纸，同样的笔迹，同样没有落款。信里第一次出现了三个字以外的叮嘱——别数错。数什么？",
} as const;

export const case02Recap = [
  { time: "第一幕 / 案发次日清晨", line: "一件包裹存进了 07 号柜。", detail: "签名是 Eli。可所有人都以为，他前一晚已经离开了铆湾。" },
  { time: "第二幕 / 28 分钟后", line: "包裹被取走，手续齐全。", detail: "登记簿一存一取，柜应该空了。委托信却说，包裹在这里消失了。" },
  { time: "第三幕 / 玻璃下的便笺", line: "「存一件，取一件。别数错。」", detail: "有人在柜里留了东西，也在登记之外留了一句话。数错了什么？答案得从这个柜子里找。" },
] as const;
