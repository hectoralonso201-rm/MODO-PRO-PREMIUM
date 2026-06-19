import React, { useMemo } from "react";
import { AreaChart, Area, PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useApp, XP_PER_LEVEL } from "../lib/store";
import { C, MONO, Icon, icons } from "../lib/ui";

function Tip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: C.surface2, border: `1px solid ${C.line2}`, borderRadius: 6, padding: "8px 11px", fontSize: 12 }}>
      <div style={{ color: C.text3, marginBottom: 3, fontSize: 11 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: C.text, fontWeight: 500, fontFamily: MONO }}>
          {p.name}: {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { state, t } = useApp();
  const today = new Date().toDateString();
  const month = new Date().toISOString().slice(0, 7);

  // Finance aggregates
  const monthFin = state.finances.filter((f) => f.date?.startsWith(month));
  const income = monthFin.filter((f) => f.type === "income").reduce((s, f) => s + Number(f.amount), 0);
  const expense = monthFin.filter((f) => f.type === "expense").reduce((s, f) => s + Number(f.amount), 0);
  const balance = income - expense;

  // Habits today
  const dailyHabits = state.habits.filter((h) => h.frequency === "daily");
  const doneToday = dailyHabits.filter((h) => h.lastDone === today).length;

  // XP / level
  const level = Math.floor(state.xp / XP_PER_LEVEL);
  const xpInLvl = state.xp % XP_PER_LEVEL;
  const xpPct = Math.round((xpInLvl / XP_PER_LEVEL) * 100);
  const levelName = t.levels[Math.min(level, t.levels.length - 1)];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t.dashboard.greetingAM : hour < 19 ? t.dashboard.greetingPM : t.dashboard.greetingNight;
  const monthName = new Date().toLocaleDateString(state.lang, { month: "long" });

  // Build alerts from real data
  const alerts = useMemo(() => {
    const out = [];
    state.finances.filter((f) => f.type === "expense" && f.due).forEach((f) => {
      out.push({ texto: f.description, detalle: f.due, monto: `$${Number(f.amount).toLocaleString()}`, urgente: f.due === t.common.today });
    });
    dailyHabits.filter((h) => h.lastDone !== today).slice(0, 2).forEach((h) => {
      out.push({ texto: h.name, detalle: t.habits.streak + ": " + h.streak, monto: null, urgente: false });
    });
    return out.slice(0, 4);
  }, [state.finances, state.habits]);

  // Charts data (fall back to gentle demo curve if no data yet)
  const cashflow = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString(state.lang, { month: "short" });
      const ing = state.finances.filter((f) => f.type === "income" && f.date?.startsWith(key)).reduce((s, f) => s + Number(f.amount), 0);
      const gas = state.finances.filter((f) => f.type === "expense" && f.date?.startsWith(key)).reduce((s, f) => s + Number(f.amount), 0);
      months.push({ mes: label, ingresos: ing, gastos: gas });
    }
    return months;
  }, [state.finances]);

  const hasFinance = state.finances.length > 0;

  const pieData = useMemo(() => {
    const byCat = {};
    monthFin.filter((f) => f.type === "expense").forEach((f) => {
      byCat[f.category] = (byCat[f.category] || 0) + Number(f.amount);
    });
    return Object.entries(byCat).map(([k, v]) => ({ name: t.finances.cats[k] || k, value: v }));
  }, [state.finances]);
  const pieColors = [C.accent, "#2fa876", "#8a8f98", "#5b5f66", "#3a3d42", "#26302b"];

  const weightData = state.weightLog.length > 1
    ? state.weightLog.slice(-6).map((w, i) => ({ sem: `S${i + 1}`, peso: w.value }))
    : null;

  const last7 = useMemo(() => {
    const out = [];
    const dayLabels = state.lang === "en" ? ["S","M","T","W","T","F","S"] : ["D","L","M","M","J","V","S"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toDateString();
      const hechos = state.habits.filter((h) => h.history?.includes(key)).length;
      out.push({ dia: dayLabels[d.getDay()], hechos });
    }
    return out;
  }, [state.habits]);
  const hasHabits = state.habits.length > 0;

  return (
    <div className="fade-in">
      {/* HERO */}
      <div style={{ paddingBottom: 22, borderBottom: `1px solid ${C.line}`, marginBottom: 24 }}>
        <div style={{ fontSize: 13, color: C.text3, marginBottom: 6, fontWeight: 500 }}>
          {greeting}, {state.user?.name} · {t.dashboard.balanceOf} {monthName}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 14, flexWrap: "wrap" }}>
          <span style={{ fontSize: 44, fontWeight: 600, letterSpacing: -1.5, fontFamily: MONO, lineHeight: 1, color: balance >= 0 ? C.text : C.danger }}>
            ${balance.toLocaleString()}
          </span>
        </div>
        <div style={{ display: "flex", gap: 24, marginTop: 16 }}>
          <Mini label={t.dashboard.income} value={`$${income.toLocaleString()}`} color={C.accent} />
          <Mini label={t.dashboard.expense} value={`$${expense.toLocaleString()}`} color={C.text2} />
          <Mini label={t.dashboard.streak} value={`${state.streak} ${t.dashboard.days}`} color={C.text} />
          <Mini label={`${t.gam.level} ${level + 1}`} value={levelName} color={C.accent} />
        </div>
        <div style={{ marginTop: 16, height: 4, background: C.surface2, borderRadius: 2, overflow: "hidden", maxWidth: 280 }}>
          <div style={{ height: "100%", width: `${xpPct}%`, background: C.accent, borderRadius: 2 }} />
        </div>
      </div>

      {/* ALERTS */}
      <div style={{ marginBottom: 26 }}>
        <Label icon={icons.bell} text={t.dashboard.attention} count={alerts.length} />
        {alerts.length === 0 ? (
          <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: "16px 18px", fontSize: 13, color: C.text3 }}>
            {t.dashboard.noAlerts}
          </div>
        ) : (
          <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, overflow: "hidden" }}>
            {alerts.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 16px", borderBottom: i < alerts.length - 1 ? `1px solid ${C.line}` : "none", background: a.urgente ? C.warnDim : "transparent" }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: a.urgente ? C.warn : C.text3, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{a.texto}</div>
                  <div style={{ fontSize: 12, color: C.text3, marginTop: 1 }}>{a.detalle}</div>
                </div>
                {a.monto && <span style={{ fontFamily: MONO, fontSize: 14, color: a.urgente ? C.warn : C.text2, fontWeight: 500 }}>{a.monto}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CASHFLOW */}
      <div style={{ marginBottom: 28 }}>
        <Label icon={icons.wallet} text={t.dashboard.cashflow} />
        {hasFinance ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={cashflow} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="gIng" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.accent} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={C.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="mes" stroke={C.text3} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke={C.text3} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${v / 1000}k` : v} />
              <Tooltip content={<Tip />} />
              <Area type="monotone" dataKey="ingresos" name={t.dashboard.income} stroke={C.accent} strokeWidth={2} fill="url(#gIng)" />
              <Area type="monotone" dataKey="gastos" name={t.dashboard.expense} stroke={C.text3} strokeWidth={1.5} strokeDasharray="4 3" fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        ) : <Empty text={t.finances.empty} />}
      </div>

      {/* PIE + WEIGHT */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 28, marginBottom: 28 }}>
        <div>
          <Label icon={icons.dot} text={t.dashboard.expenseDist} />
          {pieData.length > 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <ResponsiveContainer width={120} height={120}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={38} outerRadius={56} paddingAngle={1.5} stroke="none">
                    {pieData.map((c, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                  </Pie>
                  <Tooltip content={<Tip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, display: "grid", gap: 8 }}>
                {pieData.map((c, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: pieColors[i % pieColors.length], flexShrink: 0 }} />
                    <span style={{ color: C.text2, flex: 1 }}>{c.name}</span>
                    <span style={{ fontFamily: MONO, color: C.text, fontSize: 12.5 }}>${c.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <Empty text={t.finances.empty} small />}
        </div>

        <div>
          <Label icon={icons.scale} text={t.dashboard.weightProgress} />
          {weightData ? (
            <>
              <ResponsiveContainer width="100%" height={120}>
                <LineChart data={weightData} margin={{ top: 8, right: 5, left: -22, bottom: 0 }}>
                  <XAxis dataKey="sem" stroke={C.text3} fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis domain={["dataMin - 1", "dataMax + 1"]} stroke={C.text3} fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip content={<Tip />} />
                  <Line type="monotone" dataKey="peso" name="Peso" stroke={C.accent} strokeWidth={2} dot={{ fill: C.accent, r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </>
          ) : <Empty text="—" small />}
        </div>
      </div>

      {/* HABITS 7d */}
      <div>
        <Label icon={icons.flame} text={t.dashboard.consistency} />
        {hasHabits ? (
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={last7} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
              <XAxis dataKey="dia" stroke={C.text3} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke={C.text3} fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip content={<Tip />} cursor={{ fill: "rgba(255,255,255,0.02)" }} />
              <Bar dataKey="hechos" name="Hábitos" radius={[3, 3, 0, 0]} maxBarSize={36}>
                {last7.map((d, i) => (
                  <Cell key={i} fill={d.hechos >= dailyHabits.length && dailyHabits.length > 0 ? C.accent : d.hechos > 0 ? "#2a7a5a" : C.surface2} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : <Empty text={t.habits.empty} small />}
      </div>
    </div>
  );
}

function Mini({ label, value, color }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: C.text3, marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 600, color, fontFamily: MONO }}>{value}</div>
    </div>
  );
}
function Label({ icon, text, count }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
      <Icon d={icon} size={15} color={C.text3} />
      <span style={{ fontSize: 12, fontWeight: 600, color: C.text2, textTransform: "uppercase", letterSpacing: 0.6 }}>{text}</span>
      {count != null && count > 0 && <span style={{ fontSize: 11, color: C.text3, fontFamily: MONO }}>· {count}</span>}
    </div>
  );
}
function Empty({ text, small }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: small ? "20px" : "32px", textAlign: "center", color: C.text3, fontSize: 13 }}>
      {text}
    </div>
  );
}
