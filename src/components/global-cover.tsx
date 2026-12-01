"use client";

import { useMusic } from "@/components/music";
import Link from "next/link";

// Global cover for the whole game. Lives at "/" — Start/Continue both lead to the
// case directory (/cases), where progression decides what is playable.
export default function GlobalCover() {
  const { soundOn, toggle: toggleSound } = useMusic();

  return (
    <main className="game-viewport">
      <div className="rotate-prompt" role="status"><span className="rotate-symbol" aria-hidden="true">▣</span><strong>请横屏游玩</strong><span>旋转设备，进入 ECHOES 的调查现场。</span></div>
      <div className="game-stage">
        <div className="cover-plate" aria-hidden="true"><div className="cover-ghost-controls" /></div>
        <h1 className="cover-accessible-title">ECHOES — 铆湾六案</h1>
        <Link className="cover-start-hit" href="/cases" aria-label="开始游戏，进入案件目录"><span className="sr-only">开始游戏</span></Link>
        <button type="button" className="cover-sound-hit" title={soundOn ? "静音" : "播放音乐"} aria-label={soundOn ? "静音" : "播放音乐"} aria-pressed={soundOn} onClick={() => toggleSound()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" />{soundOn ? <><path d="M16 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></> : <path d="m17 9 5 6m0-6-5 6" />}</svg>
        </button>
      </div>
    </main>
  );
}
