import React, { useState } from "react";
import { AppProvider, useApp, XP_PER_LEVEL } from "./lib/store";
import { C, MONO, Icon, icons } from "./lib/ui";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import Tasks from "./components/Tasks";
import Habits from "./components/Habits";
import Finances from "./components/Finances";
import Workouts from "./components/Workouts";
import Focus from "./components/Focus";

function Shell() {
  const { state, update, t, toast } = useApp();
  const [tab, setTab] = useState("dashboard");
  const [sidebar, setSidebar] = useState(false);

  if (!state.user) return <Auth />;

  const nav = [
    { id: "dashboard", icon: icons.home, label: t.nav.dashboard },
    { id: "tasks", icon: icons.list, label: t.nav.tasks },
    { id: "habits", icon: icons.flame, label: t.nav.habits },
    { id: "finances", icon: icons.wallet, label: t.nav.finances },
    { id: "workouts", icon: icons.dumbbell, label: t.nav.workouts },
    { id: "focus", icon: icons.timer, label: t.nav.focus },
  ];

  const level = Math.floor(state.xp / XP_PER_LEVEL);
  const xpInLvl = state.xp % XP_PER_LEVEL;
  const xpPct = Math.round((xpInLvl / XP_PER_LEVEL) * 100);
  const levelName = t.levels[Math.min(level, t.levels.length - 1)];

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {sidebar && <div onClick={() => setSidebar(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 40 }} />}

      <aside style={{
        width: 232, background: C.surface, borderRight: `1px solid ${C.line}`,
        display: "flex", flexDirection: "column", position: "fixed", top: 0, bottom: 0, left: 0, zIndex: 50,
        transform: sidebar ? "translateX(0)" : "translateX(-100%)", transition: "transform 0.25s ease",
      }} className="sidebar">
        <div style={{ padding: "20px 18px 16px", borderBottom: `1px solid ${C.line}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon d={icons.bolt} size={17} color="#08090a" sw={2} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15, letterSpacing: -0.2 }}>Modo Pro</div>
              <div style={{ fontSize: 11, color: C.text3 }}>{t.tagline}</div>
            </div>
          </div>
        </div>

        <div style={{ padding: "14px 18px", borderBottom: `1px solid ${C.line}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7, fontSize: 12 }}>
            <span style={{ color: C.text3 }}>{t.gam.level} {level + 1} · {levelName}</span>
            <span style={{ color: C.accent, fontWeight: 500, fontFamily: MONO }}>{xpInLvl}/{XP_PER_LEVEL}</span>
          </div>
          <div style={{ height: 4, background: C.surface2, borderRadius: 2, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${xpPct}%`, background: C.accent, borderRadius: 2 }} />
          </div>
        </div>

        <nav style={{ flex: 1, padding: 12, overflowY: "auto" }}>
          {nav.map((item) => (
            <button key={item.id} onClick={() => { setTab(item.id); setSidebar(false); }}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "10px 12px",
                borderRadius: 8, marginBottom: 2, border: "none", textAlign: "left", cursor: "pointer",
                background: tab === item.id ? C.accentDim : "transparent",
                color: tab === item.id ? C.accent : C.text2,
                fontWeight: tab === item.id ? 600 : 500, fontSize: 14, transition: "all 0.15s",
              }}>
              <Icon d={item.icon} size={18} color={tab === item.id ? C.accent : C.text3} />
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: "14px 16px", borderTop: `1px solid ${C.line}` }}>
          <select value={state.lang} onChange={(e) => update({ lang: e.target.value })} style={{ marginBottom: 10, fontSize: 13 }}>
            <option value="es">🇲🇽 Español</option>
            <option value="en">🇺🇸 English</option>
            <option value="pt">🇧🇷 Português</option>
          </select>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, color: C.text2 }}>{state.user?.name}</span>
            <button onClick={() => { update({ user: null }); setTab("dashboard"); }} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4, display: "flex" }} title={t.common.logout}>
              <Icon d={icons.logout} size={16} color={C.text3} />
            </button>
          </div>
        </div>
      </aside>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }} className="main-area">
        <header style={{ height: 54, background: C.surface, borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 18px", gap: 14, position: "sticky", top: 0, zIndex: 30 }}>
          <button onClick={() => setSidebar(true)} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4, display: "flex" }} className="menu-btn">
            <Icon d={icons.menu} size={20} color={C.text2} />
          </button>
          <span style={{ fontWeight: 600, fontSize: 15 }}>{nav.find((n) => n.id === tab)?.label}</span>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 13, color: C.accent, fontWeight: 500, fontFamily: MONO }}>{state.xp} XP</span>
        </header>

        <main style={{ flex: 1, padding: "26px 22px", maxWidth: 920, width: "100%", margin: "0 auto" }}>
          {tab === "dashboard" && <Dashboard />}
          {tab === "tasks" && <Tasks />}
          {tab === "habits" && <Habits />}
          {tab === "finances" && <Finances />}
          {tab === "workouts" && <Workouts />}
          {tab === "focus" && <Focus />}
        </main>
      </div>

      {toast && (
        <div className="toast-in" style={{ position: "fixed", bottom: 26, left: "50%", transform: "translateX(-50%)", background: toast.type === "gold" ? C.warn : C.accent, color: "#08090a", padding: "11px 22px", borderRadius: 40, fontWeight: 600, fontSize: 14, zIndex: 999, whiteSpace: "nowrap" }}>
          {toast.msg}
        </div>
      )}

      <style>{`
        @media (min-width: 880px) {
          .sidebar { transform: translateX(0) !important; }
          .main-area { margin-left: 232px; }
          .menu-btn { display: none !important; }
        }
      `}</style>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
