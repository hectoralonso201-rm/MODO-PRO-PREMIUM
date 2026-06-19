import React, { useState } from "react";
import { useApp } from "../lib/store";
import { C, MONO, Icon, icons } from "../lib/ui";

export default function Habits() {
  const { state, update, addXP, t } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState("daily");
  const today = new Date().toDateString();

  const habits = state.habits;

  function add() {
    if (!name.trim()) return;
    const h = { id: Date.now(), name, frequency, streak: 0, best: 0, lastDone: null, history: [] };
    update({ habits: [...habits, h] });
    setName(""); setFrequency("daily"); setShowForm(false);
  }
  function toggle(id) {
    update((prev) => {
      const habits = prev.habits.map((h) => {
        if (h.id !== id || h.lastDone === today) return h;
        const streak = h.streak + 1;
        return { ...h, lastDone: today, streak, best: Math.max(h.best, streak), history: [...(h.history || []), today] };
      });
      return { ...prev, habits };
    });
    const h = habits.find((x) => x.id === id);
    if (h && h.lastDone !== today) addXP(15);
  }
  function del(id) {
    update({ habits: habits.filter((h) => h.id !== id) });
  }

  const daily = habits.filter((h) => h.frequency === "daily");
  const doneToday = daily.filter((h) => h.lastDone === today).length;

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.3 }}>{t.habits.title}</h1>
          <p style={{ fontSize: 13, color: C.text3, marginTop: 5 }}>
            <span style={{ fontFamily: MONO, color: C.accent }}>{doneToday}/{daily.length}</span> {t.habits.todayDone}
          </p>
        </div>
        <button className="btn-accent" onClick={() => setShowForm(!showForm)}>
          <Icon d={icons.plus} size={15} color="#08090a" sw={2} /> {t.habits.newHabit}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div style={{ marginBottom: 12 }}>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.habits.placeholder} onKeyDown={(e) => e.key === "Enter" && add()} autoFocus />
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <select value={frequency} onChange={(e) => setFrequency(e.target.value)} style={{ width: "auto" }}>
              <option value="daily">{t.habits.daily}</option>
              <option value="weekly">{t.habits.weekly}</option>
            </select>
            <div style={{ flex: 1 }} />
            <button className="btn-ghost" onClick={() => setShowForm(false)}>{t.common.cancel}</button>
            <button className="btn-accent" onClick={add}>{t.common.save}</button>
          </div>
        </div>
      )}

      {habits.length === 0 ? (
        <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: 40, textAlign: "center", color: C.text3, fontSize: 13 }}>{t.habits.empty}</div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {habits.map((h) => {
            const done = h.lastDone === today;
            return (
              <div key={h.id} style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: "14px 16px", display: "flex", alignItems: "center", gap: 14, opacity: done ? 0.7 : 1 }}>
                <button onClick={() => toggle(h.id)} style={{ width: 30, height: 30, borderRadius: 9, flexShrink: 0, cursor: "pointer", background: done ? C.accent : "transparent", border: `1.5px solid ${done ? C.accent : C.line2}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {done && <Icon d={icons.check} size={15} color="#08090a" sw={3} />}
                </button>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, textDecoration: done ? "line-through" : "none", color: done ? C.text3 : C.text }}>{h.name}</div>
                  <div style={{ display: "flex", gap: 14, marginTop: 3, fontSize: 12, color: C.text3 }}>
                    <span>{h.frequency === "daily" ? t.habits.daily : t.habits.weekly}</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Icon d={icons.flame} size={12} color={h.streak > 0 ? C.warn : C.text3} />
                      <span style={{ fontFamily: MONO }}>{h.streak}</span>
                    </span>
                    <span style={{ fontFamily: MONO }}>{t.habits.best}: {h.best}</span>
                  </div>
                </div>
                <button onClick={() => del(h.id)} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4 }}><Icon d={icons.trash} size={15} color={C.text3} /></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
