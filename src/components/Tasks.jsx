import React, { useState } from "react";
import { useApp } from "../lib/store";
import { C, MONO, Icon, icons } from "../lib/ui";

const PRIO = {
  alta:  (t) => ({ label: t.tasks.high,   color: C.danger, dim: C.dangerDim }),
  media: (t) => ({ label: t.tasks.medium, color: C.warn,   dim: C.warnDim }),
  baja:  (t) => ({ label: t.tasks.low,    color: C.text3,  dim: "rgba(255,255,255,0.04)" }),
};

export default function Tasks() {
  const { state, update, addXP, t } = useApp();
  const [view, setView] = useState("lista");
  const [filter, setFilter] = useState("todas");
  const [showForm, setShowForm] = useState(false);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("media");

  const tasks = state.tasks;

  function add() {
    if (!text.trim()) return;
    const task = { id: Date.now(), text, priority, status: "todo", due: null };
    update({ tasks: [...tasks, task] });
    setText(""); setPriority("media"); setShowForm(false);
  }
  function toggle(id) {
    update({ tasks: tasks.map((x) => {
      if (x.id !== id) return x;
      const becomingDone = x.status !== "done";
      if (becomingDone) addXP(10);
      return { ...x, status: becomingDone ? "done" : "todo" };
    })});
  }
  function move(id, status) {
    update({ tasks: tasks.map((x) => x.id === id ? { ...x, status } : x) });
  }
  function del(id) {
    update({ tasks: tasks.filter((x) => x.id !== id) });
  }

  const filtered = filter === "todas" ? tasks : tasks.filter((x) => x.priority === filter);
  const pending = tasks.filter((x) => x.status !== "done").length;
  const done = tasks.filter((x) => x.status === "done").length;

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.3 }}>{t.tasks.title}</h1>
          <p style={{ fontSize: 13, color: C.text3, marginTop: 5 }}>
            <span style={{ fontFamily: MONO, color: C.text2 }}>{pending}</span> {t.tasks.pending} · <span style={{ fontFamily: MONO, color: C.accent }}>{done}</span> {t.tasks.done}
          </p>
        </div>
        <button className="btn-accent" onClick={() => setShowForm(!showForm)}>
          <Icon d={icons.plus} size={15} color="#08090a" sw={2} /> {t.tasks.newTask}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div style={{ marginBottom: 12 }}>
            <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={t.tasks.placeholder} onKeyDown={(e) => e.key === "Enter" && add()} autoFocus />
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ width: "auto" }}>
              <option value="alta">{t.tasks.high}</option>
              <option value="media">{t.tasks.medium}</option>
              <option value="baja">{t.tasks.low}</option>
            </select>
            <div style={{ flex: 1 }} />
            <button className="btn-ghost" onClick={() => setShowForm(false)}>{t.common.cancel}</button>
            <button className="btn-accent" onClick={add}>{t.common.save}</button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 2, background: C.surface, border: `1px solid ${C.line}`, borderRadius: 7, padding: 2 }}>
          {[["lista", icons.list, t.tasks.list], ["kanban", icons.columns, t.tasks.board]].map(([v, ic, lbl]) => (
            <button key={v} onClick={() => setView(v)} style={tabStyle(view === v)}>
              <Icon d={ic} size={14} color={view === v ? C.text : C.text3} /> {lbl}
            </button>
          ))}
        </div>
        {view === "lista" && (
          <div style={{ display: "flex", gap: 6 }}>
            {[["todas", t.tasks.all], ["alta", t.tasks.high], ["media", t.tasks.medium], ["baja", t.tasks.low]].map(([f, lbl]) => (
              <button key={f} onClick={() => setFilter(f)} style={pillStyle(filter === f)}>{lbl}</button>
            ))}
          </div>
        )}
      </div>

      {tasks.length === 0 ? (
        <Empty text={t.tasks.empty} />
      ) : view === "lista" ? (
        <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, overflow: "hidden" }}>
          {filtered.map((task, i) => {
            const isDone = task.status === "done";
            const p = PRIO[task.priority](t);
            return (
              <div key={task.id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "13px 16px", borderBottom: i < filtered.length - 1 ? `1px solid ${C.line}` : "none", opacity: isDone ? 0.5 : 1 }}>
                <button onClick={() => toggle(task.id)} style={{ width: 20, height: 20, borderRadius: 6, flexShrink: 0, cursor: "pointer", background: isDone ? C.accent : "transparent", border: `1.5px solid ${isDone ? C.accent : C.line2}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {isDone && <Icon d={icons.check} size={12} color="#08090a" sw={3} />}
                </button>
                <div style={{ width: 3, height: 28, borderRadius: 2, background: p.color, flexShrink: 0, opacity: isDone ? 0.4 : 1 }} />
                <div style={{ flex: 1, fontSize: 14, fontWeight: 500, textDecoration: isDone ? "line-through" : "none", color: isDone ? C.text3 : C.text }}>{task.text}</div>
                <span style={{ fontSize: 11, fontWeight: 600, color: p.color, background: p.dim, padding: "3px 9px", borderRadius: 5, minWidth: 46, textAlign: "center" }}>{p.label}</span>
                <button onClick={() => del(task.id)} style={iconBtn}><Icon d={icons.trash} size={15} color={C.text3} /></button>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {[["todo", t.tasks.todo], ["doing", t.tasks.doing], ["done", t.tasks.finished]].map(([status, label]) => {
            const col = tasks.filter((x) => x.status === status);
            return (
              <div key={status}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 12, paddingLeft: 2 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.text2, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</span>
                  <span style={{ fontSize: 11, color: C.text3, fontFamily: MONO }}>{col.length}</span>
                </div>
                <div style={{ display: "grid", gap: 9, minHeight: 60 }}>
                  {col.map((task) => {
                    const p = PRIO[task.priority](t);
                    return (
                      <div key={task.id} style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 9, padding: "12px 13px", borderLeft: `2px solid ${p.color}` }}>
                        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 9, lineHeight: 1.4, color: status === "done" ? C.text3 : C.text, textDecoration: status === "done" ? "line-through" : "none" }}>{task.text}</div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span style={{ fontSize: 10.5, fontWeight: 600, color: p.color, background: p.dim, padding: "2px 8px", borderRadius: 4 }}>{p.label}</span>
                          <div style={{ display: "flex", gap: 4 }}>
                            {status !== "todo" && <button onClick={() => move(task.id, status === "done" ? "doing" : "todo")} style={miniBtn}>←</button>}
                            {status !== "done" && <button onClick={() => { move(task.id, status === "todo" ? "doing" : "done"); if (status === "doing") addXP(10); }} style={miniBtn}>→</button>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const tabStyle = (active) => ({ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 13px", borderRadius: 5, fontSize: 12.5, fontWeight: 500, background: active ? C.surface2 : "transparent", color: active ? C.text : C.text3, border: "none", cursor: "pointer" });
const pillStyle = (active) => ({ padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500, background: active ? C.surface2 : "transparent", color: active ? C.text : C.text3, border: `1px solid ${active ? C.line2 : C.line}`, cursor: "pointer" });
const iconBtn = { background: "transparent", border: "none", cursor: "pointer", padding: 4, display: "flex" };
const miniBtn = { background: "transparent", border: `1px solid ${C.line2}`, borderRadius: 4, color: C.text3, fontSize: 14, width: 22, height: 22, cursor: "pointer", lineHeight: 1 };
function Empty({ text }) {
  return <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: 40, textAlign: "center", color: C.text3, fontSize: 13 }}>{text}</div>;
}
