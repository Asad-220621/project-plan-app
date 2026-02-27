# 🚀 IT Project Plan — Collaborative App

A real-time collaborative project plan app with login, live sync via WebSockets, and a SQLite database.

---

## ✅ Features
- **Login system** — username + password (JWT auth, 7-day sessions)
- **Real-time sync** — any update by any team member instantly appears on all screens (WebSockets)
- **Activity log** — full audit trail of who changed what and when
- **Admin panel** — create/delete users, manage roles
- **All original features** — Gantt, KPI dashboard, risks, milestones, all editable
- **Quick Status button** — one-click status + progress update per row

---

## 🌐 Deploy to Render (Free — Recommended for Global Teams)

> **Total time: ~5 minutes. No credit card needed.**

### Step 1 — Create a GitHub repo
1. Go to [github.com](https://github.com) → New repository → name it `project-plan-app`
2. Upload all files from this folder into the repo (drag & drop works)

### Step 2 — Deploy on Render
1. Go to [render.com](https://render.com) → Sign up free
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub account and select your `project-plan-app` repo
4. Render will auto-detect `render.yaml` — just click **"Apply"**
5. Wait ~2 minutes for the build to finish
6. Copy your live URL (e.g. `https://project-plan-app.onrender.com`)

### Step 3 — Share with team
- Send the URL to all team members
- **First login:** `admin` / `admin123`
- **⚠️ Change the admin password immediately** after first login

---

## 👤 Managing Users (Admin)

1. Log in as admin
2. Click the **"👤 Users"** tab in the navigation
3. Click **"＋ Add User"** to create accounts for each team member
4. Each person gets their own username and password
5. **Roles:**
   - `editor` — can update all deliverables, risks, milestones
   - `admin` — can also manage users and page settings

---

## 🖥️ Run Locally (Optional)

```bash
# Install Node.js from https://nodejs.org (v18+)
npm install
npm start
# Open http://localhost:3000
```

---

## 🔄 How Real-Time Sync Works

- Every change (status update, edit, add, delete) is instantly broadcast via **WebSocket** to all connected users globally
- The **green "Live sync" dot** in the top bar confirms you're connected
- If someone else updates a row while you're viewing, it flashes blue and updates automatically — no refresh needed
- The **Activity Log** tab shows a full history: who, what, when

---

## 🔐 Security Notes

- JWT tokens expire after 7 days
- Passwords are hashed with bcrypt (never stored in plain text)
- The `JWT_SECRET` environment variable is auto-generated on Render
- For production use, consider upgrading to Render's paid plan for persistent disk (free tier sleeps after inactivity)

---

## 📁 File Structure

```
project-plan-app/
├── server.js          # Express backend + WebSocket server
├── package.json       # Dependencies
├── render.yaml        # Render deployment config
├── .gitignore
├── db/                # SQLite database (auto-created)
│   └── project.db
└── public/
    └── index.html     # Full frontend app
```
