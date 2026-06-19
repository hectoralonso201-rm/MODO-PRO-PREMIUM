# Modo Pro

**Activa tu mejor versión** — App de productividad que reúne hábitos, finanzas, tareas y entrenos en un solo sistema, con gamificación (XP/niveles), gráficas y multiidioma (ES/EN/PT).

---

## Qué incluye

- **Inicio (Dashboard):** balance del mes, alertas inteligentes, gráficas de flujo de efectivo, distribución de gastos, progreso de peso y consistencia de hábitos.
- **Tareas:** vista Lista y vista Tablero (Kanban), con prioridades.
- **Hábitos:** rachas, mejor racha, check-in diario.
- **Finanzas:** resumen, presupuesto por categoría con alertas de sobregiro, metas de ahorro.
- **Entrenos:** rutinas, sesiones en vivo, historial.
- **Enfoque:** temporizador Pomodoro configurable.
- **Gamificación:** XP por cada acción, niveles, racha global.
- **Multiidioma:** Español, Inglés, Portugués.
- Los datos se guardan en el navegador del usuario (localStorage).

---

## Cómo correrlo en tu computadora (opcional)

Requiere Node.js instalado.

```bash
npm install
npm run dev
```

Abre la URL que aparezca (normalmente http://localhost:5173).

---

## Cómo publicarlo en internet (Vercel) — paso a paso

### 1. Subir el código a GitHub
1. Crea un repositorio nuevo en github.com (botón **New**)
2. Nombre sugerido: `modo-pro`
3. Sube todos estos archivos al repositorio

### 2. Conectar con Vercel
1. Entra a vercel.com e inicia sesión con tu cuenta de GitHub
2. Clic en **Add New… → Project**
3. Selecciona el repositorio `modo-pro`
4. Vercel detecta Vite automáticamente — no cambies nada
5. Clic en **Deploy**

En ~1 minuto tendrás una URL pública (ejemplo: `modo-pro.vercel.app`) lista para compartir y vender.

### 3. Dominio propio (opcional, recomendado para vender)
1. Compra un dominio (~$200 MXN/año) en Namecheap, GoDaddy, etc.
2. En Vercel: **Settings → Domains → Add** y sigue las instrucciones

---

## Estructura del proyecto

```
modo-pro/
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── src/
    ├── main.jsx
    ├── App.jsx              ← navegación y estructura
    ├── index.css            ← estilos y tokens de diseño
    ├── lib/
    │   ├── store.jsx        ← estado y guardado de datos
    │   ├── i18n.js          ← traducciones ES/EN/PT
    │   └── ui.jsx           ← íconos y paleta de colores
    └── components/
        ├── Auth.jsx
        ├── Dashboard.jsx
        ├── Tasks.jsx
        ├── Habits.jsx
        ├── Finances.jsx
        ├── Workouts.jsx
        └── Focus.jsx
```

---

## Notas técnicas

- Hecho con React + Vite + Recharts.
- Los datos viven en el navegador (localStorage). Para vender acceso multidispositivo en el futuro, se necesitaría conectar una base de datos (ej. Supabase) — ese es el siguiente nivel.
