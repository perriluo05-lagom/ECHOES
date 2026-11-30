"use client";

import { useEffect, useRef, useState } from "react";
import { caseRecap, commissionLetter, deductionQuestions, endingReveal, evidence, evidenceConnections, hints, hotspots, hotspotArea, phases, sceneObservations, timelineEvents, timelineSolvedNote, type EvidenceId, type Phase } from "@/data/case";
import { useInvestigation } from "@/store/investigation";

const roomCandidate = "/radio-room-candidate.png";
type OpeningStep = "title" | "letter" | "recap" | "guide" | "game";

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

export default function Case01Investigation() {
  const { phase, selected, archiveOpen, collected, observed, newEvidence, connected, timelineOrder, timelineSolved, hintLevel, answers, gameFinished, setPhase, inspect, closeInspection, setArchiveOpen, collect, observe, connect, setTimelineOrder, solveTimeline, requestHint, answerQuestion, finishGame, dismissNewEvidence } = useInvestigation();
  const [activeTab, setActiveTab] = useState<"archive" | "timeline" | "deduction">("archive");
  const [timelineFeedback, setTimelineFeedback] = useState<string | null>(null);
  const [deductionFeedback, setDeductionFeedback] = useState<string | null>(null);
  const observedInPhase = observed[phase] ?? [];
  const observedTotal = Object.values(observed).reduce((count, list) => count + (list?.length ?? 0), 0);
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
  const showingRecord = activeEvidence?.discoverableIn.includes(phase as Phase) ?? false;
  const observedObject = selected ? hotspots.find((spot) => spot.id === selected) : null;
  const observedArea = observedObject ? hotspotArea(observedObject, phase as Phase) : null;
  const currentObservation = selected ? sceneObservations[selected][phase as Phase] : null;
  const hasProgress = observedTotal > 0 || collected.length > 0 || connected.length > 0;
  const availableConnections = evidenceConnections.filter((link) => link.required.every((id) => collected.includes(id)));
  const pendingConnections = availableConnections.filter((link) => !connected.includes(link.id));
  const madeConnections = evidenceConnections.filter((link) => connected.includes(link.id));
  const allCollected = collected.length >= 7;
  const allConnected = connected.length >= evidenceConnections.length;
  const deductionUnlocked = timelineSolved && allConnected;
  const correctAnswers = deductionQuestions.filter((q) => answers[q.id] === q.answer).length;
  const shuffledEvents = timelineOrder.length ? timelineOrder : timelineEvents.map((e) => e.id);

  useEffect(() => {
    void useInvestigation.persist.rehydrate();
    const music = musicRef.current;
    return () => {
      music?.pause();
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
    triggerRef.current = archive ? archiveButtonRef.current : trigger;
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
    if (openingStep === "title") setOpeningStep("letter");
    else if (openingStep === "letter") setOpeningStep("recap");
    else if (openingStep === "recap" && recapIndex < caseRecap.length - 1) setRecapIndex((index) => index + 1);
    else setOpeningStep("guide");
  }

  function switchPhase(next: Phase) {
    if (phase !== next) playClick();
    setPhase(next);
  }

  function restartGame() {
    setRecapIndex(0);
    setOpeningStep("letter");
  }

  function moveEvent(index: number, direction: -1 | 1) {
    const next = [...shuffledEvents];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    playClick();
    setTimelineOrder(next);
    setTimelineFeedback(null);
  }

  function checkTimeline() {
    const correct = timelineEvents.map((e) => e.id).join(",");
    if (shuffledEvents.join(",") === correct) {
      solveTimeline();
      setTimelineFeedback("顺序正确。事件的时间线已经重建。");
    } else {
      setTimelineFeedback("顺序还不对。再想想哪些事必须发生在别的之前。");
    }
  }

  function submitDeduction() {
    const allCorrect = deductionQuestions.every((q) => answers[q.id] === q.answer);
    if (allCorrect) {
      finishGame();
      setDeductionFeedback(null);
    } else {
      setDeductionFeedback(`答对了 ${correctAnswers} / ${deductionQuestions.length} 题。再核对一下手记里的线索。`);
    }
  }

  return (
    <main className="game-viewport">
      <audio ref={musicRef} src="/sound_garage-spooky-halloween-dawn-418068.mp3" loop preload="none" onEnded={() => setSoundOn(false)} onError={() => setSoundOn(false)} />
      <div className="rotate-prompt" role="status"><span className="rotate-symbol" aria-hidden="true">▣</span><strong>请横屏游玩</strong><span>旋转设备，进入 ECHOES 的调查现场。</span></div>
      <div className="game-stage">
        <div className="game-world" inert={introOpen}>
        <GameScene phase={phase as Phase} collected={collected} observed={observedInPhase} onInspect={openEvidence} />

        <div className="game-hud" aria-label="游戏界面">
          <div className="hud-case"><strong>ECHOES</strong><span className="hud-case-meta"><span>案件 01 · 最后一段传输</span></span></div>
          <div className="hud-actions" role="group" aria-label="声音、玩法、手记及返回封面"><button type="button" className="hud-sound" title={soundOn ? "静音" : "播放音乐"} aria-label={soundOn ? "静音" : "播放音乐"} aria-pressed={soundOn} onClick={() => void toggleSound()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" />{soundOn ? <><path d="M16 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></> : <path d="m17 9 5 6m0-6-5 6" />}</svg></button><button type="button" ref={helpButtonRef} className="hud-help" title="玩法说明" onClick={() => setOpeningStep("guide")} aria-label="玩法说明"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 4.2 1.8c-1.2 1-1.7 1.3-1.7 2.7" /><path d="M12 17.5h.01" /></svg></button><button type="button" ref={archiveButtonRef} className="hud-archive" title="调查手记" onClick={(event) => { triggerRef.current = event.currentTarget; setArchiveOpen(true); }} aria-label={`打开调查手记，已观察${observedTotal}处，已归档${collected.length}条`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11a3 3 0 0 1 3 3v15H8a3 3 0 0 1-3-3V3Z" /><path d="M8 21a3 3 0 0 1 0-6h11M9 8h6M9 11h5" /></svg>{observedTotal > 0 && <span className="hud-count">{observedTotal}</span>}</button><button type="button" className="hud-return" title="返回封面" onClick={() => { playClick(); setOpeningStep("title"); }} aria-label="返回封面"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button></div>
          <div className="hud-footer"><div className="hud-location">铆湾 · 广播室 <small>调查重建 / 非监控画面</small></div></div>
          <TemporalStateController phase={phase as Phase} onChange={switchPhase} />
        </div>

        {(selected || archiveOpen) && <div className="game-overlay" onPointerDown={(event) => { if (event.target === event.currentTarget) closePanel(); }}>
          <div ref={dialogRef} className="game-panel" role="dialog" aria-modal="true" aria-label={archiveOpen ? "调查手记" : `${showingRecord ? activeEvidence?.title : observedObject?.label}检查详情`} tabIndex={-1}>
            <div className="panel-bar"><span>{archiveOpen ? "调查手记 / 档案" : `局部观察 / ${selected}`}</span><button type="button" className="panel-close" onClick={closePanel} aria-label="关闭面板">×</button></div>
            {archiveOpen ? <div className="panel-body">
              <div className="archive-tabs" role="tablist" aria-label="手记分区">
                <button type="button" role="tab" aria-selected={activeTab === "archive"} onClick={() => setActiveTab("archive")}>线索</button>
                <button type="button" role="tab" aria-selected={activeTab === "timeline"} onClick={() => setActiveTab("timeline")}>时间线</button>
                <button type="button" role="tab" aria-selected={activeTab === "deduction"} onClick={() => setActiveTab("deduction")} aria-disabled={!deductionUnlocked}>推理</button>
              </div>
              {activeTab === "archive" && <>
              <span className="panel-kicker">已观察 {observedTotal} / 7 · 已归档 {collected.length}</span>
              <h2>调查手记</h2>
              <p className="panel-lead">已查看的物件会留在手记中。</p>
              <div className="archive-list">{observedTotal ? phases.flatMap((item) => (observed[item.id] ?? []).map((id) => ({ id, phase: item.id, label: item.label }))).map(({ id, phase: seenPhase, label }) => <button type="button" key={`${seenPhase}-${id}`} onClick={(event) => { openEvidence(id, event.currentTarget, true); switchPhase(seenPhase); }}><span className="archive-glyph" aria-hidden="true">◇</span><span><strong>{hotspots.find((spot) => spot.id === id)?.label}</strong><small>{label} · {collected.includes(id) ? "已记录" : "已观察"}</small></span><span className="archive-arrow" aria-hidden="true">↗</span></button>) : <p className="archive-empty">还没有观察记录。返回房间，试着靠近一件物品。</p>}</div>
              <div className="connection-board"><h3>线索连接</h3>{madeConnections.map((link) => <div key={link.id} className="connection-result" role="status"><p>{link.finding}</p><div className="connection-note"><small>手记批注</small><p>{link.note}</p></div></div>)}{pendingConnections.length ? pendingConnections.map((link) => <div key={link.id} className="connection-row"><p>{link.required.map((id) => evidence[id].title).join(" + ")}</p><button type="button" className="connection-action" onClick={() => { playClick(); connect(link.id); }}>连接</button></div>) : !madeConnections.length && <p>收集到相关线索后，这里会出现可以连接的组合。</p>}</div>
              </>}
              {activeTab === "timeline" && <>
              <h2>时间线重建</h2>
              <p className="panel-lead">{timelineSolved ? "事件顺序已确认。" : "把当晚的事件按发生的先后排列。"}</p>
              <ol className="timeline-list">{shuffledEvents.map((id, index) => { const event = timelineEvents.find((e) => e.id === id)!; return <li key={id}><span className="timeline-label">{event.label}</span><span className="timeline-detail">{event.detail}</span>{!timelineSolved && <span className="timeline-controls"><button type="button" onClick={() => moveEvent(index, -1)} aria-label="上移" disabled={index === 0}>↑</button><button type="button" onClick={() => moveEvent(index, 1)} aria-label="下移" disabled={index === shuffledEvents.length - 1}>↓</button></span>}</li>; })}</ol>
              {!timelineSolved && <button type="button" className="connection-action" onClick={checkTimeline}>确认顺序</button>}
              {timelineFeedback && <p role="status" className="connection-result">{timelineFeedback}</p>}
              {timelineSolved && <div className="margin-note"><small>手记批注</small><p>{timelineSolvedNote}</p></div>}
              {!timelineSolved && <div className="hint-block"><button type="button" className="hint-button" onClick={() => requestHint("timeline")}>需要提示？</button>{(hintLevel.timeline ?? 0) > 0 && <p className="hint-text">{["先想清楚：录制一定发生在播出之前。", "禁播指示在录制之前；辞职通知在播出结束之后。", "门被打开，发生在辅助输入接通之后、预录段播完之前。"][Math.min((hintLevel.timeline ?? 1) - 1, 2)]}</p>}</div>}
              </>}
              {activeTab === "deduction" && (gameFinished ? <div className="ending-reveal">
                <h2>{endingReveal.title}</h2>
                <div className="ending-section"><h3>{endingReveal.establishedTitle}</h3>{endingReveal.established.map((p, i) => <p key={i}>{p}</p>)}</div>
                <div className="ending-section ending-section--open"><h3>{endingReveal.openTitle}</h3><ul>{endingReveal.open.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
                <div className="ending-section ending-section--epilogue"><h3>{endingReveal.epilogueTitle}</h3>{endingReveal.epilogue.map((p, i) => <p key={i}>{p}</p>)}</div>
                <p className="ending-epilogue">{endingReveal.closing}</p>
              </div> : deductionUnlocked ? <>
              <h2>最终推理</h2>
              <p className="panel-lead">回答关于这间房间的问题。</p>
              {deductionQuestions.map((q) => <div key={q.id} className="deduction-question"><p className="question-text">{q.question}</p><div className="question-options" role="radiogroup" aria-label={q.question}>{q.options.map((option, i) => <button type="button" key={i} role="radio" aria-checked={answers[q.id] === i} className={answers[q.id] === i ? "selected" : ""} onClick={() => answerQuestion(q.id, i)}>{option}</button>)}</div></div>)}
              {deductionFeedback && <p role="status" className="connection-result">{deductionFeedback}</p>}
              <button type="button" className="connection-action" onClick={submitDeduction}>提交答案</button>
              </> : <p className="panel-lead">先完成时间线重建和全部线索连接，再来回答最终问题。</p>)}
            </div> : activeEvidence && observedObject && observedArea && <div className="panel-body">
              <span className="panel-kicker">{observedObject.label} · {phaseInfo.label} {phaseInfo.time}</span>
              <h2>{showingRecord ? activeEvidence.title : observedObject.label}</h2>
              <div className="object-closeup" style={{ backgroundImage: `url(${phase === "after" ? "/radio-room-day-candidate.png" : roomCandidate})`, backgroundPosition: `${((observedArea.x + observedArea.w / 2) * 100).toFixed(1)}% ${((observedArea.y + observedArea.h / 2) * 100).toFixed(1)}%` }} role="img" aria-label={`${observedObject.label}所在位置的插画局部放大`} />
              {showingRecord && <p className="panel-lead">{activeEvidence.summary}</p>}
              <div className="inspection-paper"><span className="paper-caption">{showingRecord ? activeEvidence.title : "眼前所见"}</span>{showingRecord ? activeEvidence.sections.map((section) => <div className="paper-row" key={section.label}><small>{section.label}</small><p>{section.value}</p></div>) : <div className="scene-observation"><p>{currentObservation?.visible}</p></div>}{showingRecord && activeEvidence.caveat && <p className="paper-caveat">{activeEvidence.caveat}</p>}</div>
              {showingRecord && activeEvidence.annotation && <div className="margin-note"><small>手记批注</small><p>{activeEvidence.annotation}</p></div>}
              <div className="panel-controls">{showingRecord && !collected.includes(activeEvidence.id) && <button type="button" className="collect-button" onClick={() => { playClick(); collect(activeEvidence.id); }}>记入手记 <span aria-hidden="true">＋</span></button>}{collected.includes(activeEvidence.id) && <span className="collected-label">✓ 已记录</span>}<button type="button" className="return-button" onClick={closePanel}>返回房间</button></div>
            </div>}
          </div>
        </div>}
        {newEvidence && <div className="discovery-toast" role="status" aria-live="polite"><span aria-hidden="true">✦</span><div><small>新的观察</small><strong>{evidence[newEvidence].title}已记录</strong></div><button type="button" onClick={dismissNewEvidence} aria-label="关闭归档提示">×</button></div>}
        </div>
        {introOpen && <div className={`opening-backdrop opening-backdrop--${openingStep}`}>
          {openingStep === "title" && <div className="cover-plate" aria-hidden="true"><div className="cover-ghost-controls" /></div>}
          <div ref={introRef} className="opening-content" role="dialog" aria-modal="true" aria-labelledby="opening-title">
            {openingStep === "title" && <div className="opening-title-screen"><h1 id="opening-title" className="cover-accessible-title">ECHOES — 最后一段传输</h1>{hasProgress && <button type="button" className="cover-continue-hit" onClick={() => setOpeningStep("game")} aria-label="继续游戏，回到上次调查进度">继续游戏</button>}<button type="button" ref={startButtonRef} className="cover-start-hit" onClick={restartGame} aria-label={hasProgress ? "重新开始，从头阅读委托信" : "开始案件，阅读委托信"} /><button type="button" className="cover-sound-hit" title={soundOn ? "静音" : "播放音乐"} aria-label={soundOn ? "静音" : "播放音乐"} aria-pressed={soundOn} onClick={() => void toggleSound()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" />{soundOn ? <><path d="M16 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></> : <path d="m17 9 5 6m0-6-5 6" />}</svg></button></div>}
            {openingStep === "letter" && <div className="opening-letter">
              <span className="opening-eyebrow">{commissionLetter.eyebrow}</span>
              <div className="letter-paper" role="article" aria-label="委托信">
                {commissionLetter.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                <p className="letter-postscript">{commissionLetter.postscript}</p>
              </div>
              <div className="recap-actions"><button type="button" className="opening-secondary" onClick={() => setOpeningStep("guide")}>跳过引言</button><button type="button" ref={startButtonRef} className="opening-primary" onClick={nextOpening}>读信之后 <span aria-hidden="true">→</span></button></div>
            </div>}
            {openingStep === "recap" && <div key={recapIndex} className="opening-recap"><span className="opening-eyebrow">案件回放 · {String(recapIndex + 1).padStart(2, "0")} / 03</span><div className="recap-frame"><span className="recap-time">{caseRecap[recapIndex].time}</span><h2 id="opening-title">{caseRecap[recapIndex].line}</h2><p>{caseRecap[recapIndex].detail}</p></div><div className="recap-actions"><button type="button" className="opening-secondary" onClick={() => setOpeningStep("guide")}>跳过回放</button><button type="button" ref={startButtonRef} className="opening-primary" onClick={nextOpening}>{recapIndex === caseRecap.length - 1 ? "前往调查" : "继续回放"} <span aria-hidden="true">→</span></button></div></div>}
            {openingStep === "guide" && <div className="opening-guide"><span className="opening-eyebrow">案件 01 / 调查指南</span><h2 id="opening-title">如何调查这间房间</h2><div className="opening-steps"><p><strong>观察物件</strong>移动鼠标寻找可检查之处；触屏可直接点击物件，打开近景。</p><p><strong>比较时间</strong>返回房间后切换右下角的事发前、播出中、事发后。键盘 1 / 2 / 3 也可切换。</p><p><strong>回看手记</strong>右上角查看已观察的物件及找到的线索。</p></div><button type="button" ref={startButtonRef} className="opening-primary" onClick={closeIntro}>进入广播室 <span aria-hidden="true">↗</span></button></div>}
          </div>
        </div>}
      </div>
    </main>
  );
}
