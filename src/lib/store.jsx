import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { translations } from "./i18n";

export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export const XP_PER_LEVEL = 200;

const INITIAL = {
  user: null,
  lang: "es",
  xp: 0,
  streak: 12,
  tasks: [],
  habits: [],
  finances: [],
  budgets: [],
  savingsGoals: [],
  workouts: [],
  workoutSessions: [],
  weightLog: [],
  focusSessions: 0,
};

function load() {
  try {
    const s = localStorage.getItem("modopro_state");
    return s ? { ...INITIAL, ...JSON.parse(s) } : INITIAL;
  } catch {
    return INITIAL;
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(load);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem("modopro_state", JSON.stringify(state));
  }, [state]);

  const update = useCallback((partial) => {
    setState((prev) => ({ ...prev, ...(typeof partial === "function" ? partial(prev) : partial) }));
  }, []);

  const showToast = useCallback((msg, type = "xp") => {
    setToast({ msg, type, id: Date.now() });
    setTimeout(() => setToast(null), 2400);
  }, []);

  const addXP = useCallback((amount) => {
    setState((prev) => {
      const prevLvl = Math.floor(prev.xp / XP_PER_LEVEL);
      const newXP = prev.xp + amount;
      const newLvl = Math.floor(newXP / XP_PER_LEVEL);
      const t = translations[prev.lang] || translations.es;
      if (newLvl > prevLvl) {
        const name = t.levels[Math.min(newLvl, t.levels.length - 1)];
        setToast({ msg: `${t.gam.levelUp} · ${name}`, type: "gold", id: Date.now() });
      } else {
        setToast({ msg: `+${amount} ${t.gam.xp}`, type: "xp", id: Date.now() });
      }
      setTimeout(() => setToast(null), 2400);
      return { ...prev, xp: newXP };
    });
  }, []);

  const t = translations[state.lang] || translations.es;

  const value = { state, update, addXP, showToast, t, toast };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
