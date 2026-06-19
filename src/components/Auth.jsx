import React, { useState } from "react";
import { useApp } from "../lib/store";
import { C, Icon, icons } from "../lib/ui";

export default function Auth() {
  const { t, update } = useApp();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function submit(e) {
    e.preventDefault();
    setError("");
    if (!email || !password) return setError(t.auth.errFields);
    if (mode === "signup" && !name) return setError(t.auth.errName);

    const users = JSON.parse(localStorage.getItem("modopro_users") || "[]");
    if (mode === "login") {
      const found = users.find((u) => u.email === email && u.password === password);
      if (!found) return setError(t.auth.errCreds);
      update({ user: { name: found.name, email: found.email } });
    } else {
      if (users.find((u) => u.email === email)) return setError(t.auth.errExists);
      const u = { id: Date.now(), name, email, password };
      localStorage.setItem("modopro_users", JSON.stringify([...users, u]));
      update({ user: { name, email } });
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 380 }} className="fade-in">
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, borderRadius: 13, background: C.accent, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
            <Icon d={icons.bolt} size={26} color="#08090a" sw={2} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.4 }}>Modo Pro</h1>
          <p style={{ color: C.text3, fontSize: 14, marginTop: 4 }}>{t.tagline}</p>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 20 }}>
            {mode === "login" ? t.auth.welcome : t.auth.create}
          </h2>
          <form onSubmit={submit}>
            {mode === "signup" && (
              <div style={{ marginBottom: 14 }}>
                <label>{t.auth.name}</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Héctor" />
              </div>
            )}
            <div style={{ marginBottom: 14 }}>
              <label>{t.auth.email}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
            </div>
            <div style={{ marginBottom: 18 }}>
              <label>{t.auth.password}</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            {error && <p style={{ color: C.danger, fontSize: 13, marginBottom: 14 }}>{error}</p>}
            <button type="submit" className="btn-accent" style={{ width: "100%", justifyContent: "center", padding: "11px" }}>
              {mode === "login" ? t.auth.signIn : t.auth.signUp}
            </button>
          </form>
          <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}
            style={{ background: "transparent", border: "none", color: C.accent, fontSize: 13, cursor: "pointer", width: "100%", marginTop: 16, fontWeight: 500 }}>
            {mode === "login" ? t.auth.toSignup : t.auth.toLogin}
          </button>
        </div>

        <div style={{ textAlign: "center", marginTop: 18 }}>
          <LangSelect />
        </div>
      </div>
    </div>
  );
}

function LangSelect() {
  const { state, update } = useApp();
  return (
    <select value={state.lang} onChange={(e) => update({ lang: e.target.value })}
      style={{ width: "auto", background: C.surface, color: C.text2, fontSize: 13, padding: "7px 12px", display: "inline-block" }}>
      <option value="es">🇲🇽 Español</option>
      <option value="en">🇺🇸 English</option>
      <option value="pt">🇧🇷 Português</option>
    </select>
  );
}
