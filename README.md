<div align="center">

# 🧠 CodeMaster AI

### A calm, focused LeetCode-style coding studio with an AI mentor.

Practice DSA, run & submit code in 5 languages, ask **Mahi AI** for hints, join contests, and watch your real progress — XP, streaks, and levels — accumulate in one place.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white&style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white&style=for-the-badge)
![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white&style=for-the-badge)
![Zustand](https://img.shields.io/badge/Zustand-5-8b5cf6?style=for-the-badge)
![Monaco](https://img.shields.io/badge/Monaco%20Editor-4.7-1E90FF?style=for-the-badge)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white&style=for-the-badge)
![Groq](https://img.shields.io/badge/Groq%20AI-LLM-F55036?logo=groq&logoColor=white&style=for-the-badge)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20DB-3ECF8E?logo=supabase&logoColor=white&style=for-the-badge)

</div>

---

## ✨ Features

| | |
|---|---|
| 🧩 **20 curated DSA problems** | Easy → Hard, with topics, company tags, acceptance rates, frequency, hints, and editorial solutions |
| 💻 **In-browser Monaco editor** | Write & run **Python, JavaScript, C++, C, and Java** with syntax highlighting and starter code per language |
| ✅ **Run & Submit** | Auto-builds a judge wrapper around your function and runs it against the official example test cases — no boilerplate needed |
| 🤖 **Mahi AI mentor** | Streaming, problem-aware AI chat (Groq LLM) that gives hints, dry runs, complexity analysis, and code reviews *without spoiling the solution* |
| 📊 **Progress tracking** | XP, levels, streaks, solved/attempted stats, submissions history, and an activity feed |
| 🗺️ **Learning roadmap** | A guided learning atlas across arrays, graphs, dynamic programming, and more |
| 🏆 **Contests** | Browse, register for, and track contests with ratings, prizes, and participant counts |
| 🔖 **Bookmarks & sharing** | Save problems and share them with a one-click link |
| 🎨 **Calm design language** | A soft, paper-toned "Mahi" UI with Framer Motion micro-interactions — built to reduce noise and keep you focused |

---

## 🧱 Tech Stack

**Frontend**

| Technology | Purpose |
|---|---|
| [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) | UI & type safety |
| [Vite 7](https://vitejs.dev/) | Build tool & dev server |
| [Tailwind CSS 4](https://tailwindcss.com/) | Styling |
| [Zustand](https://zustand.docs.pmnd.rs/) | Global state |
| [Monaco Editor](https://microsoft.github.io/monaco-editor/) | Code editor |
| [Framer Motion](https://www.framer.com/motion/) | Animations |
| [React Router 7](https://reactrouter.com/) | Routing |
| [Lucide](https://lucide.dev/) | Icons |

**Backend** (`backend/`)

| Technology | Purpose |
|---|---|
| [Express](https://expressjs.com/) | API server |
| [Groq SDK](https://console.groq.com/) | Streaming AI chat (`llama-3.1-8b-instant`) |
| Node.js child processes | Local code execution for Python / JS / C++ / C / Java |

**Database** — [Supabase](https://supabase.com/) (Postgres + Auth)

> `profiles` · `submissions` · `solved_problems` · `user_activity` · `bookmarked_problems` · `contests` · `contest_registrations` — all protected by Row Level Security.

---

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js 18+** (LTS recommended)
- **Supabase project** (free tier is fine) — [supabase.com](https://supabase.com/)
- **Groq API key** for AI chat — [console.groq.com](https://console.groq.com/)
- A **Python / Node / g++ / gcc / JDK** install for local code execution (only for the languages you want to run)

### 2. Clone & install

```bash
git clone https://github.com/bezawadamahidhar20-droid/codemaster-ai.git
cd codemaster-ai

# Frontend
npm install

# Backend
cd backend
npm install
cd ..
```

### 3. Environment variables

Create `.env` in the **project root** (copy from `.env.example`):

```env
VITE_BACKEND_URL=http://localhost:3001

# Optional — leave blank to run in demo mode (no auth / progress persistence)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Create `backend/.env` (copy from `backend/.env.example`):

```env
PORT=3001
GROQ_API_KEY=your_new_groq_api_key_here
CORS_ORIGIN=http://localhost:5173
```

> ⚠️ Never commit real `.env` files — they're gitignored.

### 4. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com/).
2. Open **SQL Editor** and run the entire [`supabase/schema.sql`](supabase/schema.sql) script. It is **idempotent** — safe to re-run.
3. Copy your project URL and anon key into the root `.env`.
4. Enable the auth providers you want (Email, Google, GitHub) under **Authentication → Providers**.

The schema sets up every table, Row Level Security policy, and a trigger that **auto-creates a profile** when a new user signs up.

### 5. Run it 🎉

```bash
# Frontend only (http://localhost:5173)
npm run dev

# Backend only (http://localhost:3001)
npm run backend

# Both at once
npm run dev:all
```

Open **http://localhost:5173**, sign in, and start solving.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check with provider, model, and safety limits |
| `GET` | `/models` | Current AI provider & model |
| `POST` | `/run-code` | Execute code (`language`, `code`, `input`) and return stdout/stderr + runtime |
| `POST` | `/chat` | Streaming AI chat (Server-Sent Events), aware of the open problem |
| `DELETE` | `/chat/:id` | Clear a conversation |

---

## 📁 Project Structure

```
codemaster-ai/
├── backend/                  # Express API + Groq AI + local code runner
│   ├── server.js             # All routes, safety checks, language runners
│   └── .env.example
├── src/
│   ├── components/           # Navbar, AuthModal, AIChat, FloatingAIButton…
│   ├── data/problems.ts      # The 20-problem DSA library (descriptions, examples, solutions)
│   ├── lib/supabase.ts       # Supabase client (graceful demo-mode fallback)
│   ├── pages/                # Home, Problems, Editor, Dashboard, Contests, Roadmap, Profile
│   ├── store/useStore.ts     # Zustand global state
│   └── types/                # Shared TypeScript types
├── supabase/
│   └── schema.sql            # Idempotent schema + RLS + signup trigger
├── .env.example
└── package.json
```

---

## 🔒 Safety & Security

The `/run-code` endpoint is designed for **local development and controlled demos**. It includes:

- ⏱️ Per-language execution & compile timeouts (`5s` / `10s`)
- 🔢 Rate limiting (20 req / 10s window) and payload size caps
- 🚫 Regex-based blocking of dangerous imports & system calls (file, network, subprocess, env access…)
- 🧹 Temp-directory isolation + error-message sanitization (no absolute user paths leaked)

> **Before exposing `/run-code` to untrusted public users, wrap it in a real sandbox** (Docker / Firecracker / isolated workers). See the notes in [`backend/README.md`](backend/README.md).

---

## ☁️ Deployment

**Backend → Render / Railway**

- Root directory: `backend`
- Build: `npm install` · Start: `npm start`
- Env: `GROQ_API_KEY`, `CORS_ORIGIN` (your deployed frontend URL)

**Frontend → Vercel / Netlify**

- Build: `npm run build` · Output: `dist`
- Env: `VITE_BACKEND_URL=https://your-backend-url`, plus Supabase vars

A full walkthrough is in [`DEPLOY_FAST.md`](DEPLOY_FAST.md).

---

## 🤝 Contributing

Pull requests are welcome! If you have ideas for new problems, languages, or features:

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Commit your changes
4. Open a pull request

---

## 📄 License

This project is for learning and demonstration purposes. All problem statements and examples are inspired by classic coding-interview questions.

---

<div align="center">

**Built with 💜 and a calm mind.** — Created by Mahi

</div>
