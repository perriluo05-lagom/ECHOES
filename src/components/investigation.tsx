"use client";

import { useEffect, useRef, useState } from "react";
import { evidence, hotspots, hotspotArea, phases, sceneObservations, type EvidenceId, type Phase } from "@/data/case";
import { useInvestigation } from "@/store/investigation";

const roomCandidate = "/radio-room-candidate.png";
type OpeningStep = "title" | "recap" | "guide" | "game";
const caseRecap = [
  { time: "第一幕 / 铆湾，深夜", line: "城里的灯渐渐熄了，广播塔还亮着。", detail: "深夜节目照常播出。信号穿过厂房和街道，听起来和平时没有两样。" },
  { time: "第二幕 / 00:00，节目开始", line: "Eli 的声音从收音机里传来。", detail: "后来，人们在播音室找不到他。话筒、录音机和桌上的纸还在，房间里却没有人。" },
  { time: "第三幕 / 仍在播出的十七分钟", line: "Eli 不见之后，他的声音还持续了十七分钟。", detail: "警方怀疑设备故障，电台说他已经辞职。现在能确定的，只有广播确实继续了；答案得从这间房里找。" },
] as const;

function GameScene({ phase, collected, observed, onInspect }: {
  phase: Phase;
  collected: EvidenceId[];
  observed: EvidenceId[];
  onInspect: (id: EvidenceId, trigger: HTMLButtonElement) => void;
}) {
  return (
    <div className="game-canvas" aria-label={`${phases.find((item) => item.id === phase)?.label}广播室场景`}>
      <img className="room-image" src={phase === "after" ? "/radio-room-day-candidate.png" : roomCandidate} alt={phase === "after" ? "次日上午的广播室候选插画，阳光从左侧窗户进入，桌上仍有设备与纸张" : "夜间广播室候选插画，左侧有门，桌上摆放卷盘机、调音台和纸张"} draggable="false" />
      {phase !== "after" && <div className="scene-object-layer" aria-hidden="true"><span className={`scene-reel scene-reel--${phase}`} /><span className={`scene-meter scene-meter--${phase}`} /><span className={`scene-window scene-window--${phase}`} /></div>}
      <div className={`scene-light scene-light--${phase}`} aria-hidden="true" />
      <div className="scene-vignette" aria-hidden="true" />
      <div key={phase} className="temporal-wash" aria-hidden="true" />
      <div className={`room-atmosphere room-atmosphere--${phase}`} aria-hidden="true" />
      <div className="scene-hotspot-layer" aria-label="场景中的可调查物件">
        {hotspots.filter((spot) => spot.accessibleIn.includes(phase)).map((spot) => (
          <button
            key={spot.id}
            type="button"
            className={`hotspot hotspot--${spot.id.toLowerCase()} ${collected.includes(spot.id) || observed.includes(spot.id) ? "hotspot--collected" : ""}`}
            style={{ left: `${hotspotArea(spot, phase).x * 100}%`, top: `${hotspotArea(spot, phase).y * 100}%`, width: `${hotspotArea(spot, phase).w * 100}%`, height: `${hotspotArea(spot, phase).h * 100}%` }}
            onClick={(event) => onInspect(spot.id, event.currentTarget)}
            aria-label={`检查${spot.label}${collected.includes(spot.id) ? "，已归档" : observed.includes(spot.id) ? "，已观察" : ""}`}
          >
            <span className="hotspot-glow" aria-hidden="true" />
            <span className="hotspot-tooltip" aria-hidden="true">{spot.label} <small>{collected.includes(spot.id) ? "· 已归档" : observed.includes(spot.id) ? "· 已观察" : "· 观察"}</small></span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TemporalStateController({ phase, onChange }: { phase: Phase; onChange: (phase: Phase) => void }) {
  return (
    <div className="temporal-controller" role="group" aria-label="切换调查时间">
      <div className="temporal-options">
        {phases.map((item) => (
          <button type="button" key={item.id} className={`temporal-option ${phase === item.id ? "is-current" : ""}`} onClick={() => onChange(item.id)} aria-label={`${item.label}，${item.time}`} aria-pressed={phase === item.id}>
            <span className="temporal-label">{item.label}</span><span className="temporal-time">{item.time}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Investigation() {
  const { phase, selected, archiveOpen, collected, observed, newEvidence, setPhase, inspect, closeInspection, setArchiveOpen, collect, observe, dismissNewEvidence } = useInvestigation();
  const [fromArchive, setFromArchive] = useState(false);
  const [openingStep, setOpeningStep] = useState<OpeningStep>("title");
  const [recapIndex, setRecapIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const musicRef = useRef<HTMLAudioElement>(null);
  const effectsRef = useRef<AudioContext | null>(null);
  const introOpen = openingStep !== "game";
  const dialogRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const helpButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const archiveButtonRef = useRef<HTMLButtonElement>(null);
  const phaseInfo = phases.find((item) => item.id === phase)!;
  const activeEvidence = selected ? evidence[selected] : null;
  const discoveryAvailable = activeEvidence?.discoverableIn.includes(phase) ?? false;
  const showingRecord = (fromArchive && selected !== null && collected.includes(selected)) || discoveryAvailable;
  const observedObject = selected ? hotspots.find((spot) => spot.id === selected) : null;
  const observedArea = observedObject ? hotspotArea(observedObject, phase) : null;
  const currentObservation = selected ? sceneObservations[selected][phase] : null;

  useEffect(() => {
    return () => {
      musicRef.current?.pause();
      if (effectsRef.current) void effectsRef.current.close();
      effectsRef.current = null;
    };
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

  function playClick() {
    if (!soundOn || !musicRef.current || musicRef.current.paused) return;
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
      // Missing Web Audio support must not prevent the interaction itself.
    }
  }

  useEffect(() => {
    if (introOpen) startButtonRef.current?.focus();
  }, [openingStep, recapIndex, introOpen]);

  useEffect(() => {
    if (!introOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const buttons = introRef.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
      if (!buttons?.length) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [introOpen]);

  useEffect(() => {
    if (selected || archiveOpen) dialogRef.current?.focus();
  }, [selected, archiveOpen]);

  useEffect(() => {
    if (introOpen || (!selected && !archiveOpen)) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeInspection();
        setArchiveOpen(false);
        (triggerRef.current?.isConnected ? triggerRef.current : archiveButtonRef.current)?.focus();
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, archiveOpen, closeInspection, setArchiveOpen]);

  useEffect(() => {
    if (!newEvidence) return;
    const timeout = window.setTimeout(dismissNewEvidence, 2800);
    return () => window.clearTimeout(timeout);
  }, [newEvidence, dismissNewEvidence]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (introOpen || selected || archiveOpen || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (event.key === "1" || event.key === "2" || event.key === "3") {
        setPhase(phases[Number(event.key) - 1].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [introOpen, selected, archiveOpen, setPhase]);

  function openEvidence(id: EvidenceId, trigger: HTMLButtonElement, archive = false) {
    playClick();
    triggerRef.current = trigger;
    setFromArchive(archive);
    if (!archive) observe(id);
    inspect(id);
  }

  function closePanel() {
    closeInspection();
    setArchiveOpen(false);
    (triggerRef.current?.isConnected ? triggerRef.current : archiveButtonRef.current)?.focus();
  }

  function closeIntro() {
    setOpeningStep("game");
    helpButtonRef.current?.focus();
  }

  function nextOpening() {
    if (openingStep === "title") setOpeningStep("recap");
    else if (openingStep === "recap" && recapIndex < caseRecap.length - 1) setRecapIndex((index) => index + 1);
    else setOpeningStep("guide");
  }

  function switchPhase(next: Phase) {
    if (phase !== next) playClick();
    setFromArchive(false);
    setPhase(next);
  }

  function compareAt(next: Phase, id: EvidenceId) {
    if (phase !== next) playClick();
    setFromArchive(false);
    setPhase(next);
    inspect(id);
  }

  return (
    <main className="game-viewport">
      <audio ref={musicRef} src="/sound_garage-spooky-halloween-dawn-418068.mp3" loop preload="none" onEnded={() => setSoundOn(false)} onError={() => setSoundOn(false)} />
      <div className="rotate-prompt" role="status"><span className="rotate-symbol" aria-hidden="true">▣</span><strong>请横屏游玩</strong><span>旋转设备，进入 ECHOES 的调查现场。</span></div>
      <div className="game-stage">
        <div className="game-world" inert={introOpen}>
        <GameScene phase={phase} collected={collected} observed={observed} onInspect={openEvidence} />

        <div className="game-hud" aria-label="游戏界面">
          <div className="hud-case"><strong>ECHOES</strong><span className="hud-case-meta"><span>案件 01 · 最后一段传输</span><small>THE LAST TRANSMISSION</small></span></div>
          <div className="hud-actions"><button type="button" className="hud-sound" aria-label={soundOn ? "静音" : "播放环境音"} aria-pressed={soundOn} onClick={() => void toggleSound()}><span aria-hidden="true">{soundOn ? "♫" : "♪"}</span> {soundOn ? "声音开" : "静音"}</button><button type="button" ref={helpButtonRef} className="hud-help" onClick={() => setOpeningStep("guide")} aria-label="查看游戏说明"><span aria-hidden="true">?</span> 玩法</button><button type="button" ref={archiveButtonRef} className="hud-archive" onClick={(event) => { triggerRef.current = event.currentTarget; setArchiveOpen(true); }} aria-label={`打开调查手记，已观察${observed.length}处，已归档${collected.length}条`}><span aria-hidden="true">◈</span> 手记 <b>{observed.length}</b></button></div>
          <div className="hud-footer"><div className="hud-location">铆湾 · 广播室 <small>调查重建 / 非监控画面</small></div></div>
          <TemporalStateController phase={phase} onChange={switchPhase} />
        </div>

        {(selected || archiveOpen) && <div className="game-overlay" onPointerDown={(event) => { if (event.target === event.currentTarget) closePanel(); }}>
          <div ref={dialogRef} className="game-panel" role="dialog" aria-modal="true" aria-label={archiveOpen ? "调查手记" : `${showingRecord ? activeEvidence?.title : observedObject?.label}检查详情`} tabIndex={-1}>
            <div className="panel-bar"><span>{archiveOpen ? "调查手记 / 档案" : `局部观察 / ${selected}`}</span><button type="button" className="panel-close" onClick={closePanel} aria-label="关闭面板">×</button></div>
            {archiveOpen ? <div className="panel-body"><span className="panel-kicker">已观察 {observed.length} / 5 · 已归档 {collected.length}</span><h2>调查手记</h2><p className="panel-lead">可回看已观察的物件。尚未核对原件的内容不计作证据。</p><div className="archive-list">{observed.length ? observed.map((id) => <button type="button" key={id} onClick={(event) => openEvidence(id, event.currentTarget, true)}><span className="archive-glyph" aria-hidden="true">◇</span><span><strong>{collected.includes(id) ? evidence[id].title : hotspots.find((spot) => spot.id === id)?.label}</strong><small>{collected.includes(id) ? "证据已归档" : "仅场景观察 · 原件待核"}</small></span><span className="archive-arrow" aria-hidden="true">↗</span></button>) : <p className="archive-empty">还没有观察记录。返回房间，试着靠近一件物品。</p>}</div></div> : activeEvidence && observedObject && observedArea && <div className="panel-body"><span className="panel-kicker">{fromArchive ? collected.includes(activeEvidence.id) ? "档案留存" : "观察回顾 · 来源待核" : `${observedObject.label} · ${phaseInfo.label}`}</span><h2>{showingRecord ? activeEvidence.title : observedObject.label}</h2><div className="object-closeup" style={{ backgroundImage: `url(${phase === "after" ? "/radio-room-day-candidate.png" : roomCandidate})`, backgroundPosition: `${((observedArea.x + observedArea.w / 2) * 100).toFixed(1)}% ${((observedArea.y + observedArea.h / 2) * 100).toFixed(1)}%` }} role="img" aria-label={`${observedObject.label}所在位置的插画局部放大`} /><p className="panel-lead">{showingRecord ? activeEvidence.summary : "仔细看看眼前的物件；目前还不能把它认定为案件中的原始证据。"}</p><div className="inspection-paper"><span className="paper-caption">{showingRecord ? "留存记录" : "场景观察 · 来源待核"}</span>{showingRecord ? activeEvidence.sections.map((section) => <div className="paper-row" key={section.label}><small>{section.label}</small><p>{section.value}</p></div>) : <div className="scene-observation"><p><strong>{phaseInfo.label} · {phaseInfo.time}</strong>{currentObservation?.visible}</p><p><strong>与其他时刻对照</strong>{currentObservation?.comparison}</p><div className="scene-compare" role="group" aria-label="查看此物件在其他时刻的状态">{phases.map((item) => <button type="button" key={item.id} aria-pressed={phase === item.id} onClick={() => compareAt(item.id, activeEvidence.id)}>{item.label}</button>)}</div></div>}</div><p className="panel-boundary"><span>注意</span> {showingRecord ? activeEvidence.caveat : "这张候选插画只供原型探索，不能单独充当历史证据。"}</p><div className="panel-controls">{discoveryAvailable && !collected.includes(activeEvidence.id) ? <button type="button" className="collect-button" onClick={() => collect(activeEvidence.id)}>将观察记入档案 <span aria-hidden="true">＋</span></button> : <span className="collected-label">{collected.includes(activeEvidence.id) ? "✓ 已记录 · 可随时回看" : "仅供观察 · 暂无可核验原件"}</span>}<button type="button" className="return-button" onClick={closePanel}>返回房间</button></div></div>}
          </div>
        </div>}
        {newEvidence && <div className="discovery-toast" role="status" aria-live="polite"><span aria-hidden="true">✦</span><div><small>新的观察</small><strong>{evidence[newEvidence].title}已记录</strong></div><button type="button" onClick={dismissNewEvidence} aria-label="关闭归档提示">×</button></div>}
        </div>
        {introOpen && <div className={`opening-backdrop opening-backdrop--${openingStep}`}>
          {openingStep === "title" && <div className="cover-plate" aria-hidden="true"><div className="cover-ghost-controls" /></div>}
          <div ref={introRef} className="opening-content" role="dialog" aria-modal="true" aria-labelledby="opening-title">
            {openingStep === "title" && <div className="opening-title-screen"><h1 id="opening-title" className="cover-accessible-title">ECHOES — 最后一段传输</h1><button type="button" ref={startButtonRef} className="cover-start-hit" onClick={nextOpening} aria-label="开始案件，观看案件回放"><svg className="cover-start-focus" viewBox="0 0 320 72" preserveAspectRatio="none" aria-hidden="true"><path d="M10 1H310L319 10V62L310 71H10L1 62V10Z" /><path d="M13 5H307L315 13V59L307 67H13L5 59V13Z" /></svg></button><button type="button" className="cover-sound-hit" aria-label={soundOn ? "静音" : "播放环境音"} aria-pressed={soundOn} onClick={() => void toggleSound()}>{soundOn ? "♫ 声音开" : "♪ 开启声音"}</button></div>}
            {openingStep === "recap" && <div key={recapIndex} className="opening-recap"><span className="opening-eyebrow">案件回放 · {String(recapIndex + 1).padStart(2, "0")} / 03</span><div className="recap-frame"><span className="recap-time">{caseRecap[recapIndex].time}</span><h2 id="opening-title">{caseRecap[recapIndex].line}</h2><p>{caseRecap[recapIndex].detail}</p></div><div className="recap-actions"><button type="button" className="opening-secondary" onClick={() => setOpeningStep("guide")}>跳过回放</button><button type="button" ref={startButtonRef} className="opening-primary" onClick={nextOpening}>{recapIndex === caseRecap.length - 1 ? "前往调查" : "继续回放"} <span aria-hidden="true">→</span></button></div></div>}
            {openingStep === "guide" && <div className="opening-guide"><span className="opening-eyebrow">案件 01 / 调查指南</span><h2 id="opening-title">如何调查这间房间</h2><div className="opening-steps"><p><strong>观察物件</strong>移动鼠标寻找可检查之处；触屏可直接点击物件，打开近景。</p><p><strong>比较时间</strong>右下角切换事发前、播出中、事发后。键盘 1 / 2 / 3 也可切换。</p><p><strong>回看手记</strong>右上角记录已观察的物件。时间画面是事后重建，不是监控录像。</p></div><p className="opening-disclaimer">当前为场景体验版：原始线索还在核验，暂不开放最终推理。</p><button type="button" ref={startButtonRef} className="opening-primary" onClick={closeIntro}>进入广播室 <span aria-hidden="true">↗</span></button></div>}
          </div>
        </div>}
      </div>
    </main>
  );
}
