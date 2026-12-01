"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

// Global music player living at the root layout. Because in-app navigation uses
// Next <Link> (client-side routing), this audio element never unmounts — music
// keeps playing across cover / directory / case pages. The preference persists
// in localStorage; on a fresh load we try to resume and fall back to the first
// user gesture if the browser blocks autoplay.
type MusicContextValue = {
  soundOn: boolean;
  toggle: () => void;
  playClick: () => void;
};

const MusicContext = createContext<MusicContextValue>({ soundOn: false, toggle: () => {}, playClick: () => {} });

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const musicRef = useRef<HTMLAudioElement>(null);
  const effectsRef = useRef<AudioContext | null>(null);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem("echoes-music") !== "on") return;
    const music = musicRef.current;
    if (!music) return;
    music.volume = 0.28;
    music.play().then(() => setSoundOn(true)).catch(() => {
      const resume = () => {
        music.play().then(() => setSoundOn(true)).catch(() => {});
      };
      window.addEventListener("pointerdown", resume, { once: true });
    });
  }, []);

  const toggle = useCallback(() => {
    const music = musicRef.current;
    if (!music) return;
    if (soundOn) {
      music.pause();
      setSoundOn(false);
      window.localStorage.setItem("echoes-music", "off");
      return;
    }
    music.volume = 0.28;
    music.play().then(() => {
      setSoundOn(true);
      window.localStorage.setItem("echoes-music", "on");
    }).catch(() => setSoundOn(false));
  }, [soundOn]);

  const playClick = useCallback(() => {
    if (!soundOn) return;
    try {
      const context = effectsRef.current ?? new AudioContext();
      effectsRef.current = context;
      if (context.state === "suspended") void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(640, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(380, context.currentTime + 0.065);
      gain.gain.setValueAtTime(0.012, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.085);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.09);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    } catch {
      // Missing Web Audio support must not break the interaction itself.
    }
  }, [soundOn]);

  return (
    <MusicContext.Provider value={{ soundOn, toggle, playClick }}>
      <audio ref={musicRef} src="/sound_garage-spooky-halloween-dawn-418068.mp3" loop preload="none" />
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  return useContext(MusicContext);
}
