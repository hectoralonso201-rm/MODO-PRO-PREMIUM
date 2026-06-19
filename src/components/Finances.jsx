import React, { useState } from "react";
import { useApp } from "../lib/store";
import { C, MONO, Icon, icons } from "../lib/ui";

export default function Finances() {
  const { state, update, addXP, t } = useApp();
  const [tab, setTab] = useState("resumen");
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("other");
  const [description, setDescription] = useState("");

  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalSaved, setGoalSaved] = useState("");

  const month = new Date().toISOString().slice(0, 7);
  const movements = state.finances.filter((f) => f.date?.startsWith(month)).sort((a, b) => new Date(b.date) - new Date(a.date));
  const income = movements.filter((f) => f.type === "income").reduce((s, f) => s + Number(f.amount), 0);
  const expense = movements.filter((f) => f.type === "expense").reduce((s, f) => s + Number(f.amount), 0);
  const cats = t.finances.cats;

  function save() {
    if (!amount || isNaN(amount)) return;
    const entry = { id: Date.now(), type, amount: parseFloat(amount), category, description, date: new Date().toISOString() };
    update({ finances: [...state.finances, entry] });
    addXP(5);
    setAmount(""); setDescription(""); setCategory("other"); setShowForm(false);
  }
  function remove(id) {
    update({ finances: state.finances.filter((f) => f.id !== id) });
  }
  function saveGoal() {
    if (!goalName.trim() || !goalTarget) return;
    const g = { id: Date.now(), nombre: goalName, objetivo: parseFloat(goalTarget), actual: parseFloat(goalSaved) || 0 };
    update({ savingsGoals: [...state.savingsGoals, g] });
    setGoalName(""); setGoalTarget(""); setGoalSaved(""); setShowGoalForm(false);
  }

  // Budget: derive spending per category this month
  const budgetCats = ["food", "transport", "business", "health"];
  const budgetLimits = { food: 6000, transport: 2000, business: 4000, health: 3000 };
  const budget = budgetCats.map((cat) => {
    const gastado = movements.filter((f) => f.type === "expense" && f.category === cat).reduce((s, f) => s + Number(f.amount), 0);
    return { cat, gastado, limite: budgetLimits[cat] };
  });

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.3 }}>{t.finances.title}</h1>
          <p style={{ fontSize: 13, color: C.text3, marginTop: 5, textTransform: "capitalize" }}>{new Date().toLocaleDateString(state.lang, { month: "long", year: "numeric" })}</p>
        </div>
        <button className="btn-accent" onClick={() => setShowForm(!showForm)}>
          <Icon d={icons.plus} size={15} color="#08090a" sw={2} /> {t.finances.register}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <label>{t.finances.type}</label>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="income">{t.finances.income}</option>
                <option value="expense">{t.finances.expense}</option>
              </select>
            </div>
            <div>
              <label>{t.finances.amount}</label>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <label>{t.finances.category}</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {Object.entries(cats).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label>{t.finances.description}</label>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t.finances.descPlaceholder} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button className="btn-ghost" onClick={() => setShowForm(false)}>{t.common.cancel}</button>
            <button className="btn-accent" onClick={save}>{t.common.save}</button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 2, background: C.surface, border: `1px solid ${C.line}`, borderRadius: 7, padding: 2, marginBottom: 24, width: "fit-content" }}>
        {[["resumen", t.finances.summary], ["presupuesto", t.finances.budget], ["metas", t.finances.goals]].map(([v, lbl]) => (
          <button key={v} onClick={() => setTab(v)} style={{ padding: "6px 15px", borderRadius: 5, fontSize: 12.5, fontWeight: 500, background: tab === v ? C.surface2 : "transparent", color: tab === v ? C.text : C.text3, border: "none", cursor: "pointer" }}>{lbl}</button>
        ))}
      </div>

      {tab === "resumen" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 24 }}>
            <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
                <Icon d={icons.up} size={15} color={C.accent} />
                <span style={{ fontSize: 12, color: C.text3, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>{t.finances.income}</span>
              </div>
              <div style={{ fontSize: 25, fontWeight: 600, fontFamily: MONO, color: C.accent }}>${income.toLocaleString()}</div>
            </div>
            <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
                <Icon d={icons.down} size={15} color={C.text2} />
                <span style={{ fontSize: 12, color: C.text3, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>{t.finances.expense}</span>
              </div>
              <div style={{ fontSize: 25, fontWeight: 600, fontFamily: MONO }}>${expense.toLocaleString()}</div>
            </div>
          </div>

          {movements.length === 0 ? (
            <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: 40, textAlign: "center", color: C.text3, fontSize: 13 }}>{t.finances.empty}</div>
          ) : (
            <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, overflow: "hidden" }}>
              {movements.map((m, i) => (
                <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "13px 16px", borderBottom: i < movements.length - 1 ? `1px solid ${C.line}` : "none" }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: m.type === "income" ? C.accentDim : C.surface2 }}>
                    <Icon d={m.type === "income" ? icons.up : icons.down} size={15} color={m.type === "income" ? C.accent : C.text2} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{m.description || cats[m.category]}</div>
                    <div style={{ fontSize: 12, color: C.text3, marginTop: 1 }}>{cats[m.category]} · {new Date(m.date).toLocaleDateString(state.lang)}</div>
                  </div>
                  <span style={{ fontFamily: MONO, fontSize: 14, fontWeight: 500, color: m.type === "income" ? C.accent : C.text }}>
                    {m.type === "income" ? "+" : "−"}${Number(m.amount).toLocaleString()}
                  </span>
                  <button onClick={() => remove(m.id)} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4 }}><Icon d={icons.trash} size={14} color={C.text3} /></button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "presupuesto" && (
        <div style={{ display: "grid", gap: 14 }}>
          {budget.map((p, i) => {
            const pct = p.limite ? Math.round((p.gastado / p.limite) * 100) : 0;
            const over = pct > 100;
            return (
              <div key={i} style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{cats[p.cat]}</span>
                  <span style={{ fontSize: 13, fontFamily: MONO, color: over ? C.danger : C.text2 }}>${p.gastado.toLocaleString()} <span style={{ color: C.text3 }}>/ ${p.limite.toLocaleString()}</span></span>
                </div>
                <div style={{ height: 6, background: C.surface2, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.min(pct, 100)}%`, background: over ? C.danger : C.accent, borderRadius: 3, transition: "width 0.4s" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                  <span style={{ fontSize: 11, color: over ? C.danger : C.text3, fontWeight: over ? 600 : 400 }}>
                    {over ? `${t.finances.exceeded} $${(p.gastado - p.limite).toLocaleString()}` : `${t.finances.available}: $${(p.limite - p.gastado).toLocaleString()}`}
                  </span>
                  <span style={{ fontSize: 11, fontFamily: MONO, color: over ? C.danger : C.text3 }}>{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "metas" && (
        <div style={{ display: "grid", gap: 14 }}>
          {state.savingsGoals.map((m) => {
            const pct = m.objetivo ? Math.round((m.actual / m.objetivo) * 100) : 0;
            return (
              <div key={m.id} style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: "18px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: C.accentDim, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon d={icons.piggy} size={18} color={C.accent} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{m.nombre}</div>
                    <div style={{ fontSize: 12, color: C.text3 }}>{t.finances.remaining} ${(m.objetivo - m.actual).toLocaleString()}</div>
                  </div>
                  <span style={{ fontSize: 20, fontWeight: 600, fontFamily: MONO, color: C.accent }}>{pct}%</span>
                  <button onClick={() => update({ savingsGoals: state.savingsGoals.filter((g) => g.id !== m.id) })} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4 }}><Icon d={icons.trash} size={14} color={C.text3} /></button>
                </div>
                <div style={{ height: 8, background: C.surface2, borderRadius: 4, overflow: "hidden", marginBottom: 8 }}>
                  <div style={{ height: "100%", width: `${Math.min(pct, 100)}%`, background: C.accent, borderRadius: 4, transition: "width 0.4s" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontFamily: MONO }}>
                  <span style={{ color: C.text2 }}>${m.actual.toLocaleString()}</span>
                  <span style={{ color: C.text3 }}>${m.objetivo.toLocaleString()}</span>
                </div>
              </div>
            );
          })}

          {showGoalForm ? (
            <div className="card">
              <div style={{ display: "grid", gap: 12, marginBottom: 12 }}>
                <input type="text" value={goalName} onChange={(e) => setGoalName(e.target.value)} placeholder={t.finances.goalName} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <input type="number" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} placeholder={t.finances.target} />
                  <input type="number" value={goalSaved} onChange={(e) => setGoalSaved(e.target.value)} placeholder={t.finances.saved} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button className="btn-ghost" onClick={() => setShowGoalForm(false)}>{t.common.cancel}</button>
                <button className="btn-accent" onClick={saveGoal}>{t.common.save}</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowGoalForm(true)} style={{ border: `1px dashed ${C.line2}`, borderRadius: 10, padding: 16, background: "transparent", color: C.text3, fontSize: 13, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
              <Icon d={icons.plus} size={15} color={C.text3} /> {t.finances.newGoal}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
