# 🚀 AI Skill Enhancer

> **AI-powered learning platform** that analyzes your skills, detects knowledge gaps, generates personalized learning paths, and provides an AI mentor chatbot — all with a stunning futuristic UI.

![Tech Stack](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Tailwind-blue)
![Backend](https://img.shields.io/badge/Backend-Flask%20%2B%20Python-green)
![Database](https://img.shields.io/badge/Database-Supabase%20PostgreSQL-orange)
![AI](https://img.shields.io/badge/AI-OpenAI%20%2F%20Gemini%20%2B%20LangChain-purple)

---

## 📐 Architecture

```
┌──────────────────────────────────────────────────────────────┐
│              React Frontend  (Vite + TypeScript)             │
│  Dashboard │ AI Chatbot │ Learning │ Analytics │ Achievements │
│  Three.js BG │ Framer Motion │ GSAP │ Recharts │ Tailwind v4  │
└────────────────────────┬─────────────────────────────────────┘
                         │  HTTPS REST API
┌────────────────────────▼─────────────────────────────────────┐
│                  Flask Backend (Python)                       │
│  Auth │ Skills │ Chatbot │ Learning │ Analytics │ ML Routes   │
│  JWT Middleware │ Rate Limiting │ CORS │ Supabase Admin       │
└──────────────┬───────────────────────────┬────────────────────┘
               │                           │
┌──────────────▼──────────┐     ┌──────────▼──────────────────┐
│   Supabase PostgreSQL   │     │       ML Engine             │
│  12 Tables + RLS RLS    │     │  Scikit-learn │ PyTorch      │
│  Auth │ Storage         │     │  LangChain │ OpenAI/Gemini   │
│  Real-time Subscriptions│     │  Auto-training Pipeline      │
└─────────────────────────┘     └─────────────────────────────┘
```

---

## 🗂️ Project Structure

```
AI-Skill Enhancer/
├── frontend/                  # React + TypeScript + Vite
│   ├── src/
│   │   ├── pages/             # Dashboard, Chat, Learning, Analytics, Achievements, Profile
│   │   ├── components/
│   │   │   ├── layout/        # Sidebar, Topbar, AppLayout
│   │   │   └── three/         # Three.js interactive background
│   │   ├── store/             # Zustand state (auth, skills, chat, UI)
│   │   ├── api/               # Axios API client
│   │   └── index.css          # Global styles + utility classes
│   ├── Dockerfile
│   ├── vite.config.ts
│   └── package.json
│
├── backend/                   # Flask Python API
│   ├── app.py                 # Application factory
│   ├── config.py              # Supabase client configuration
│   ├── routes/                # auth, skills, chatbot, learning, analytics, ml, achievements
│   ├── services/              # SkillAnalyzer, ChatbotService, LearningPathService
│   ├── requirements.txt
│   └── Dockerfile
│
├── ml_engine/                 # Machine Learning pipeline
│   ├── training_pipeline.py   # Full auto-training pipeline
│   ├── recommendation_engine.py
│   ├── data_processor.py
│   └── evaluation.py
│
├── database_schema/           
│   ├── schema.sql             # Full Supabase schema (12 tables + RLS + indexes)
│   └── seed.sql               # Seed data (20 skills + modules + challenges)
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## ⚡ Quick Start

### 1. Clone & Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Fill in your keys in .env:
# - SUPABASE_URL (already set: https://bzuzrfydwpvqaeimpalb.supabase.co)
# - SUPABASE_ANON_KEY
# - SUPABASE_SERVICE_ROLE_KEY
# - OPENAI_API_KEY (or GEMINI_API_KEY)
```

### 2. Set Up Database

Run `database_schema/schema.sql` then `database_schema/seed.sql` in your **Supabase SQL Editor**.

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### 4. Start Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
python app.py
# → http://localhost:5000
```

### 5. Run ML Pipeline (Optional)

```bash
cd ml_engine
python training_pipeline.py
```

### 6. Docker (All Services)

```bash
docker-compose up --build
```

---

## 🌟 Features

| Feature | Description |
|---|---|
| **AI Skill Analysis** | Auto-analyzes quiz/project/chat results to detect knowledge gaps |
| **AI Mentor Chatbot** | GPT-4 powered chatbot with context memory and exercise generation |
| **Personalized Learning Paths** | AI-generated roadmaps based on your current skills and goals |
| **Skill Analytics Dashboard** | Radar charts, progress graphs, proficiency breakdowns |
| **Gamification** | XP system, levels, achievement badges (common → legendary) |
| **Career Recommendations** | AI matches your skills to best-fit career roles |
| **Three.js Background** | Interactive particle system with mouse tracking |
| **ML Auto-Training** | Scikit-learn pipeline that retrains on user data automatically |

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS v4** — CSS-first utility framework
- **Framer Motion** — Smooth page & component animations
- **Three.js** — Interactive 3D particle background
- **Recharts** — Skill radar, progress area, bar charts
- **Zustand** — Global state management
- **React Router v6** — Client-side routing

### Backend
- **Flask 3.0** — REST API framework
- **Supabase** — Auth, PostgreSQL, real-time, storage
- **OpenAI / Gemini** — LLM for chatbot and skill analysis
- **LangChain** — AI orchestration layer
- **Flask-JWT-Extended** — JWT token authentication
- **Flask-Limiter** — API rate limiting

### ML Engine
- **Scikit-learn** — Skill gap detection (Gradient Boosting)
- **PyTorch** — Deep learning components
- **Pandas / NumPy** — Data processing

---

## 🗄️ Database Schema (12 Tables)

| Table | Purpose |
|---|---|
| `users` | User profiles, XP, levels, streak |
| `skills` | Skill definitions (20 pre-seeded) |
| `user_skills` | Per-user skill proficiency scores |
| `assessments` | Quiz & evaluation results |
| `learning_modules` | Course content library |
| `practice_challenges` | Coding & design challenges |
| `learning_progress` | Progress tracking per user |
| `ai_feedback` | AI-generated skill analysis records |
| `chatbot_conversations` | Chat history with session memory |
| `achievements` | Gamification badges |
| `career_recommendations` | AI career path matches |
| `learning_paths` | AI-generated personalized roadmaps |

---

## 🔐 Security

- ✅ Supabase Row Level Security (RLS) on all user tables
- ✅ JWT tokens for backend authentication
- ✅ Service role key never exposed to frontend
- ✅ API rate limiting (60 req/hour per IP)
- ✅ Input validation on all endpoints
- ✅ CORS restricted to frontend domains

---

## 🚀 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/health` | GET | Health check |
| `/api/auth/register` | POST | Create account |
| `/api/auth/login` | POST | Sign in (returns JWT) |
| `/api/auth/me` | GET | Get current user |
| `/api/skills/analyze` | POST | AI skill gap analysis |
| `/api/skills/gaps` | GET | Get latest skill gaps |
| `/api/chat/message` | POST | Send message to AI mentor |
| `/api/chat/history` | GET | Get conversation history |
| `/api/learning/path/generate` | POST | Generate AI learning path |
| `/api/analytics/dashboard` | GET | Full dashboard metrics |
| `/api/analytics/skill-radar` | GET | Radar chart data |
| `/api/achievements/list` | GET | All achievements + status |
| `/api/ml/retrain` | POST | Trigger ML retraining (admin) |

---

## 📝 License

MIT License — Built with ❤️ by [Raj](https://github.com/Raj957999)
#   A I - S k i l l - E n h a n c e r  
 #   A I - S k i l l - E n h a n c e r  
 