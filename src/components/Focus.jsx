import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../lib/store";
import { C, MONO, Icon, icons } from "../lib/ui";

export default function Focus() {
  const { state, update, addXP, t } = useApp();
  const [workMin, setWorkMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [phase, setPhase] = useState("work");
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [task, setTask] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(ref.current);
          setRunning(false);
          if (phase === "work") {
            addXP(20);
            update({ focusSessions: (state.focusSessions || 0) + 1 });
            setPhase("break"); return breakMin * 60;
          } else { setPhase("work"); return workMin * 60; }
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(ref.current);
  }, [running, phase, workMin, breakMin]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const total = phase === "work" ? workMin * 60 : breakMin * 60;
  const pct = Math.round(((total - secondsLeft) / total) * 100);
  const circ = 2 * Math.PI * 56;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.3, marginBottom: 22 }}>{t.focus.title}</h1>

      <div className="card" style={{ marginBottom: 18 }}>
        <label>{t.focus.task}</label>
        <input type="text" value={task} onChange={(e) => setTask(e.target.value)} placeholder={t.focus.taskPlaceholder} />
      </div>

      <div className="card" style={{ textAlign: "center", padding: "32px 20px", marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 28 }}>
          {[["work", t.focus.work], ["break", t.focus.break]].map(([p, lbl]) => (
            <button key={p} onClick={() => { if (!running) { setPhase(p); setSecondsLeft((p === "work" ? workMin : breakMin) * 60); } }}
              style={{ padding: "7px 20px", borderRadius: 20, fontSize: 13, fontWeight: 500, background: phase === p ? C.accent : "transparent", color: phase === p ? "#08090a" : C.text3, border: `1px solid ${phase === p ? C.accent : C.line}`, cursor: "pointer" }}>{lbl}</button>
          ))}
        </div>

        <div style={{ position: "relative", display: "inline-block", marginBottom: 26 }}>
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle cx="70" cy="70" r="56" fill="none" stroke={C.surface2} strokeWidth="6" />
            <circle cx="70" cy="70" r="56" fill="none" stroke={C.accent} strokeWidth="6" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset} transform="rotate(-90 70 70)" style={{ transition: "stroke-dashoffset 1s linear" }} />
          </svg>
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
            <div style={{ fontSize: 32, fontWeight: 600, fontFamily: MONO, letterSpacing: -1 }}>{mins}:{secs}</div>
            <div style={{ fontSize: 11, color: C.text3, textTransform: "uppercase", letterSpacing: 1.5 }}>{phase === "work" ? t.focus.work : t.focus.break}</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          {!running ? (
            <button className="btn-accent" style={{ minWidth: 110, justifyContent: "center" }} onClick={() => setRunning(true)}><Icon d={icons.play} size={14} color="#08090a" /> {t.focus.start}</button>
          ) : (
            <button className="btn-accent" style={{ minWidth: 110, justifyContent: "center", background: C.warn }} onClick={() => { setRunning(false); clearInterval(ref.current); }}><Icon d={icons.pause} size={14} color="#08090a" /> {t.focus.pause}</button>
          )}
          <button className="btn-ghost" onClick={() => { setRunning(false); clearInterval(ref.current); setPhase("work"); setSecondsLeft(workMin * 60); }}>{t.focus.reset}</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
        <div className="card">
          <label>{t.focus.work} (min)</label>
          <input type="number" value={workMin} min={1} max={90} onChange={(e) => { const v = Number(e.target.value); setWorkMin(v); if (!running && phase === "work") setSecondsLeft(v * 60); }} />
        </div>
        <div className="card">
          <label>{t.focus.break} (min)</label>
          <input type="number" value={breakMin} min={1} max={30} onChange={(e) => { const v = Number(e.target.value); setBreakMin(v); if (!running && phase === "break") setSecondsLeft(v * 60); }} />
        </div>
      </div>

      <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 600, fontFamily: MONO, color: C.accent }}>{state.focusSessions || 0}</div>
          <div style={{ fontSize: 12, color: C.text3 }}>{t.focus.sessions}</div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {Array.from({ length: Math.min(state.focusSessions || 0, 8) }).map((_, i) => (
            <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: C.accent }} />
          ))}
        </div>
      </div>
    </div>
  );
}
