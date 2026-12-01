"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Case directory with progressive unlocking. A case becomes playable when the
// previous one is finished (gameFinished in its own localStorage save).
// Unfinished playable cases show "进行中"; future cases stay locked with a hint.
type CaseEntry = {
  id: string;
  num: string;
  title: string;
  place: string;
  href: string;
  storageKey: string;
};

const CASES: CaseEntry[] = [
  { id: "01", num: "案件 01", title: "最后一段传输", place: "铆湾 · 广播室", href: "/case01", storageKey: "echoes-investigation-v4" },
  { id: "02", num: "案件 02", title: "寄存编号", place: "铆湾 · 货运车站寄存处", href: "/case02", storageKey: "echoes-case02-v1" },
  { id: "03", num: "案件 03", title: "无落款的信", place: "铆湾 · 晚报社档案间", href: "", storageKey: "" },
  { id: "04", num: "案件 04", title: "设备故障", place: "铆湾 · 旧厂房档案室", href: "", storageKey: "" },
  { id: "05", num: "案件 05", title: "另行通知", place: "铆湾 · 台站档案室", href: "", storageKey: "" },
  { id: "06", num: "案件 06", title: "最后一段传输 · 终", place: "城北 · 旧转播站", href: "", storageKey: "" },
];

function readFinished(storageKey: string): boolean {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { state?: { gameFinished?: boolean } };
    return Boolean(parsed?.state?.gameFinished);
  } catch {
    return false;
  }
}

export default function CaseDirectory() {
  const [finished, setFinished] = useState<Record<string, boolean>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const next: Record<string, boolean> = {};
    for (const entry of CASES) {
      if (entry.storageKey) next[entry.id] = readFinished(entry.storageKey);
    }
    setFinished(next);
    setReady(true);
  }, []);

  // A case is playable if it is case 01, or the previous case is finished.
  function unlocked(index: number): boolean {
    if (index === 0) return true;
    return Boolean(finished[CASES[index - 1].id]);
  }

  return (
    <main className="case-select">
      <div className="case-select-inner">
        <span className="case-select-eyebrow">ECHOES · 铆湾六案</span>
        <h1>案件目录</h1>
        <div className="case-grid">
          {CASES.map((entry, index) => {
            const open = unlocked(index);
            const done = Boolean(finished[entry.id]);
            const playable = Boolean(entry.href) && open;
            const status = !playable ? (entry.href ? "完成上一案后解锁" : "待开发") : done ? "已结案 · 可重访" : ready && index > 0 ? "已解锁" : "进行中";
            return playable ? (
              <Link key={entry.id} href={entry.href} className="case-card">
                <span className="case-num">{entry.num}</span>
                <strong>{entry.title}</strong>
                <small>{entry.place}</small>
                <span className="case-status">{status} →</span>
              </Link>
            ) : (
              <div key={entry.id} className="case-card case-card--locked" aria-disabled="true">
                <span className="case-num">{entry.num}</span>
                <strong>{entry.title}</strong>
                <small>{entry.place}</small>
                <span className="case-status">{status}</span>
              </div>
            );
          })}
        </div>
        <p className="case-select-note">六案共享同一座城市与同一条主线；每案独立可解，进度分别保存在本机。完成一案，解锁下一案。</p>
        <a className="case-back" href="/">← 返回封面</a>
      </div>
    </main>
  );
}
