import React, { useState } from "react";
import { useApp } from "../lib/store";
import { C, MONO, Icon, icons } from "../lib/ui";

export default function Workouts() {
  const { state, update, addXP, t } = useApp();
  const [view, setView] = useState("routines");
  const [showForm, setShowForm] = useState(false);
  const [routineName, setRoutineName] = useState("");
  const [exercises, setExercises] = useState([]);
  const [active, setActive] = useState(null);

  const routines = state.workouts;
  const sessions = state.workoutSessions;

  function addEx() {
    setExercises([...exercises, { id: Date.now(), name: "", sets: 3, reps: 10, weight: "" }]);
  }
  function updEx(id, field, val) {
    setExercises(exercises.map((e) => e.id === id ? { ...e, [field]: val } : e));
  }
  function saveRoutine() {
    if (!routineName.trim()) return;
    update({ workouts: [...routines, { id: Date.now(), name: routineName, exercises }] });
    setRoutineName(""); setExercises([]); setShowForm(false);
  }
  function start(r) {
    setActive({ ...r, startTime: Date.now(), logs: r.exercises.map((e) => ({ ...e, done: false })) });
  }
  function finish() {
    const duration = Math.round((Date.now() - active.startTime) / 60000) || 1;
    update({ workoutSessions: [...sessions, { id: Date.now(), name: active.name, date: new Date().toISOString(), duration }] });
    addXP(30);
    setActive(null);
  }

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.3 }}>{t.workouts.title}</h1>
        {!active && <button className="btn-accent" onClick={() => setShowForm(!showForm)}><Icon d={icons.plus} size={15} color="#08090a" sw={2} /> {t.workouts.newRoutine}</button>}
      </div>

      {active && (
        <div className="card" style={{ marginBottom: 20, border: `1px solid ${C.accent}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15, color: C.accent }}>{active.name}</div>
              <div style={{ fontSize: 12, color: C.text3 }}>{t.workouts.inProgress}</div>
            </div>
            <button className="btn-accent" onClick={finish}>{t.workouts.finish}</button>
          </div>
          {active.logs.map((ex, i) => (
            <div key={ex.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < active.logs.length - 1 ? `1px solid ${C.line}` : "none" }}>
              <button onClick={() => setActive({ ...active, logs: active.logs.map((e, idx) => idx === i ? { ...e, done: !e.done } : e) })}
                style={{ width: 26, height: 26, borderRadius: 7, background: ex.done ? C.accent : "transparent", border: `1.5px solid ${ex.done ? C.accent : C.line2}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {ex.done && <Icon d={icons.check} size={13} color="#08090a" sw={3} />}
              </button>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{ex.name}</div>
                <div style={{ fontSize: 12, color: C.text3, fontFamily: MONO }}>{ex.sets}×{ex.reps} {ex.weight ? `· ${ex.weight}kg` : ""}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!active && (
        <div style={{ display: "flex", gap: 2, background: C.surface, border: `1px solid ${C.line}`, borderRadius: 7, padding: 2, marginBottom: 20, width: "fit-content" }}>
          {[["routines", t.workouts.routines], ["history", t.workouts.history]].map(([v, lbl]) => (
            <button key={v} onClick={() => setView(v)} style={{ padding: "6px 15px", borderRadius: 5, fontSize: 12.5, fontWeight: 500, background: view === v ? C.surface2 : "transparent", color: view === v ? C.text : C.text3, border: "none", cursor: "pointer" }}>{lbl}</button>
          ))}
        </div>
      )}

      {showForm && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div style={{ marginBottom: 12 }}>
            <input type="text" value={routineName} onChange={(e) => setRoutineName(e.target.value)} placeholder={t.workouts.placeholder} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <label style={{ margin: 0 }}>{t.workouts.exercises}</label>
              <button className="btn-ghost" onClick={addEx} style={{ padding: "5px 11px", fontSize: 12 }}>+ {t.workouts.addExercise}</button>
            </div>
            {exercises.map((ex) => (
              <div key={ex.id} style={{ display: "grid", gridTemplateColumns: "1fr 54px 54px 64px 28px", gap: 7, marginBottom: 7, alignItems: "center" }}>
                <input type="text" value={ex.name} onChange={(e) => updEx(ex.id, "name", e.target.value)} placeholder={t.workouts.exName} />
                <input type="number" value={ex.sets} onChange={(e) => updEx(ex.id, "sets", e.target.value)} placeholder={t.workouts.sets} />
                <input type="number" value={ex.reps} onChange={(e) => updEx(ex.id, "reps", e.target.value)} placeholder={t.workouts.reps} />
                <input type="number" value={ex.weight} onChange={(e) => updEx(ex.id, "weight", e.target.value)} placeholder="kg" />
                <button onClick={() => setExercises(exercises.filter((e) => e.id !== ex.id))} style={{ background: "transparent", border: "none", color: C.danger, fontSize: 18, cursor: "pointer" }}>×</button>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button className="btn-ghost" onClick={() => setShowForm(false)}>{t.common.cancel}</button>
            <button className="btn-accent" onClick={saveRoutine}>{t.common.save}</button>
          </div>
        </div>
      )}

      {!active && view === "routines" && (
        routines.length === 0 ? (
          <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: 40, textAlign: "center", color: C.text3, fontSize: 13 }}>{t.workouts.emptyRoutines}</div>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {routines.map((r) => (
              <div key={r.id} style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: "16px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{r.name}</div>
                  <div style={{ fontSize: 12, color: C.text3 }}>{r.exercises.length} {t.workouts.exercises.toLowerCase()}</div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <button className="btn-accent" style={{ padding: "7px 13px" }} onClick={() => start(r)}><Icon d={icons.play} size={13} color="#08090a" /> {t.workouts.start}</button>
                  <button onClick={() => update({ workouts: routines.filter((x) => x.id !== r.id) })} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4 }}><Icon d={icons.trash} size={15} color={C.text3} /></button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {!active && view === "history" && (
        sessions.length === 0 ? (
          <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: 40, textAlign: "center", color: C.text3, fontSize: 13 }}>{t.workouts.emptyHistory}</div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {[...sessions].reverse().map((s) => (
              <div key={s.id} style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: C.text3, fontFamily: MONO }}>{new Date(s.date).toLocaleDateString(state.lang)} · {s.duration} {t.workouts.min}</div>
                </div>
                <Icon d={icons.check} size={16} color={C.accent} sw={2} />
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
