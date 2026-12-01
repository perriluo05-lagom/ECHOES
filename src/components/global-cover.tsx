"use client";

import { useEffect, useRef, useState } from "react";

// Global cover for the whole game. Lives at "/" — Start/Continue both lead to the
// case directory (/cases), where progression decides what is playable.
export default function GlobalCover() {
  const [soundOn, setSoundOn] = useState(false);
  const musicRef = useRef<HTMLAudioElement>(null);
  const effectsRef = useRef<AudioContext | null>(null);

  useEffect(() => () => {
    musicRef.current?.pause();
    if (effectsRef.current) void effectsRef.current.close();
    effectsRef.current = null;
  }, []);

  async function toggleSound() {
    const music = musicRef.current;
    if (!music) return;
    if (soundOn) {
      music.pause();
      setSoundOn(false);
      return;
    }
    try {
      music.volume = 0.28;
      await music.play();
      setSoundOn(true);
    } catch {
      setSoundOn(false);
    }
  }

  return (
    <main className="game-viewport">
      <audio ref={musicRef} src="/sound_garage-spooky-halloween-dawn-418068.mp3" loop preload="none" onEnded={() => setSoundOn(false)} onError={() => setSoundOn(false)} />
      <div className="rotate-prompt" role="status"><span className="rotate-symbol" aria-hidden="true">▣</span><strong>请横屏游玩</strong><span>旋转设备，进入 ECHOES 的调查现场。</span></div>
      <div className="game-stage">
        <div className="cover-plate" aria-hidden="true"><div className="cover-ghost-controls" /></div>
        <h1 className="cover-accessible-title">ECHOES — 铆湾六案</h1>
        <a className="cover-start-hit" href="/cases" aria-label="开始游戏，进入案件目录" />
        <a className="cover-continue-hit" href="/cases" aria-label="继续游戏，进入案件目录" />
        <button type="button" className="cover-sound-hit" title={soundOn ? "静音" : "播放音乐"} aria-label={soundOn ? "静音" : "播放音乐"} aria-pressed={soundOn} onClick={() => void toggleSound()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" />{soundOn ? <><path d="M16 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></> : <path d="m17 9 5 6m0-6-5 6" />}</svg>
        </button>
      </div>
    </main>
  );
}
