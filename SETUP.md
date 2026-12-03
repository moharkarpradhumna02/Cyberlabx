# 🛡️ CYBERLAB X — Setup & Quickstart Guide

This guide walks you through setting up and running **CYBERLAB X** locally in under 5 minutes.

---

## ⚡ Quick Start (Local Run)

### 1. Install Dependencies
```bash
# Frontend
cd cyberlab-x/frontend
npm install

# Backend
cd ../backend
npm install
```

### 2. Configure Environment Variables
- `frontend/.env` (default values provided for local testing):
  ```env
  VITE_SUPABASE_URL=https://your-project.supabase.co
  VITE_SUPABASE_ANON_KEY=your-anon-key
  VITE_API_BASE_URL=http://localhost:3001
  ```
- `backend/.env`:
  ```env
  PORT=3001
  SUPABASE_URL=https://your-project.supabase.co
  SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
  FRONTEND_ORIGIN=http://localhost:5173
  ```

### 3. Run Database Migrations
Copy the contents of `supabase/migrations/001_initial_schema.sql` and execute them in your Supabase project's **SQL Editor**. This will:
- Enable `uuid-ossp`
- Create `profiles`, `security_reports`, `scan_history`, and `learning_progress` tables
- Set up automated trigger `handle_new_user` on auth signups
- Apply strict **Row Level Security (RLS)** policies

### 4. Start Development Servers
In two separate terminals:

```bash
# Terminal 1 — Backend (Express API)
cd cyberlab-x/backend
npm run dev
# Running on http://localhost:3001

# Terminal 2 — Frontend (Vite + React)
cd cyberlab-x/frontend
npm run dev
# Running on http://localhost:5173
```

---

## 🔒 Security Best Practices Implemented

1. **Zero-Knowledge Password Handling**:
   - Passwords tested in the **Password Analyzer** are evaluated purely client-side.
   - Raw passwords are NEVER sent to the backend, NEVER logged, and NEVER stored in the database.
   - Reports only store calculated scores, entropy bits, pattern warnings, and recommendations.

2. **Fictional Attack Simulations**:
   - The **Attack Simulator** operates strictly on locally generated fictional targets.
   - No external network requests, login endpoints, or real authentication accounts are ever targeted.

3. **WebUSB Sandboxing**:
   - Requires explicit user consent via the standard browser permission prompt (`navigator.usb.requestDevice`).
   - Educational disclaimers highlight Android lock-screen isolation and iOS limitations.
   - Includes a **Simulated Mode** so hardware is not required to explore device descriptors.

4. **Role-Based Authorization (RBAC)**:
   - Backend routes `/api/admin/*` verify the user's role directly from the PostgreSQL `profiles` table using Supabase Admin service key.
   - Frontend role claims are never trusted for authorization decisions.
