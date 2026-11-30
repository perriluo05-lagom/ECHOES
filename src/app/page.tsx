import Link from "next/link";

const cases = [
  { id: "01", title: "最后一段传输", place: "铆湾 · 广播室", status: "可游玩", href: "/case01" },
  { id: "02", title: "寄存编号", place: "铆湾 · 货运车站寄存处", status: "新案件", href: "/case02" },
  { id: "03", title: "无落款的信", place: "铆湾 · 晚报社档案间", status: "待开发" },
  { id: "04", title: "设备故障", place: "铆湾 · 旧厂房档案室", status: "待开发" },
  { id: "05", title: "另行通知", place: "铆湾 · 台站档案室", status: "待开发" },
  { id: "06", title: "最后一段传输 · 终", place: "城北 · 旧转播站", status: "待开发" },
];

export default function Home() {
  return (
    <main className="case-select">
      <div className="case-select-inner">
        <span className="case-select-eyebrow">ECHOES · 铆湾六案</span>
        <h1>每个场景，都记得些什么。</h1>
        <div className="case-grid">
          {cases.map((c) => c.href ? (
            <Link key={c.id} href={c.href} className="case-card">
              <span className="case-num">案件 {c.id}</span>
              <strong>{c.title}</strong>
              <small>{c.place}</small>
              <span className="case-status">{c.status} →</span>
            </Link>
          ) : (
            <div key={c.id} className="case-card case-card--locked" aria-disabled="true">
              <span className="case-num">案件 {c.id}</span>
              <strong>{c.title}</strong>
              <small>{c.place}</small>
              <span className="case-status">{c.status}</span>
            </div>
          ))}
        </div>
        <p className="case-select-note">六案共享同一座城市与同一条主线；每案独立可解，进度分别保存在本机。</p>
      </div>
    </main>
  );
}
