# Deployment Guide — Shahid's Digital Universe

This guide covers running **Shahid's Digital Universe** locally and deploying the **Frontend (Vercel)** and **Cosmic Assistant Backend (Render)**.

---

## A. Local Development

### 1. Install Dependencies
From the project root:
```bash
npm install
```
From the `backend/` folder:
```bash
cd backend
npm install
```

### 2. Configure Local Environment Variables
* **Frontend**: `.env.development` is already configured with:
  ```env
  VITE_API_URL=http://localhost:5000
  ```
* **Backend**: Copy `backend/.env.example` to `backend/.env` (never commit `.env`):
  ```env
  PORT=5000
  NODE_ENV=development
  FRONTEND_URL=http://localhost:5173
  # Optional Groq AI integration (kept strictly on backend)
  GROQ_API_KEY=
  GROQ_MODEL=llama-3.1-8b-instant
  ```

### 3. Start Backend & Frontend
Terminal 1 (Backend):
```bash
cd backend
npm start
```
Terminal 2 (Frontend):
```bash
npm run dev
```

### 4. Test Locally
* Health check: `GET http://localhost:5000/api/health`
* Open `http://localhost:5173/`, click the **Cosmic Assistant** robot in the bottom-right corner, and ask a question (e.g. `"Explain his AI/ML projects."`).

---

## B. Render Deployment (Backend)

1. Push your latest code to GitHub (`shahidrazaraza77-stack/IT-S-MY-IDENTITYCARD`).
2. Go to [render.com](https://render.com) → **New +** → **Web Service**.
3. Connect the `IT-S-MY-IDENTITYCARD` repository.
4. Configure the service:
   * **Root Directory**: `backend`
   * **Runtime**: `Node`
   * **Build Command**: `npm install`
   * **Start Command**: `npm start`
5. Add **Environment Variables** in Render:
   | Variable | Value | Purpose |
   | --- | --- | --- |
   | `NODE_ENV` | `production` | Enables production CORS & error handling |
   | `FRONTEND_URL` | `https://your-actual-vercel-domain.vercel.app` | Allowed Vercel origin(s), comma-separated |
   | `GROQ_API_KEY` | *(optional)* | Private Groq API key for LLM replies |
   | `GROQ_MODEL` | `llama-3.1-8b-instant` | Optional Groq model override |
   *(Note: Render automatically provides `PORT`.)*
6. Click **Create Web Service**, inspect the logs for `[Cosmic Assistant API] Listening on 0.0.0.0:...`, and verify `https://<your-render-service>.onrender.com/api/health`.

---

## C. Vercel Deployment (Frontend)

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import `IT-S-MY-IDENTITYCARD`.
2. Configure the build settings:
   * **Root Directory**: `./` (project root)
   * **Framework Preset**: `Vite`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
3. Add **Environment Variable** in Vercel:
   * `VITE_API_URL` = `https://<your-render-service>.onrender.com` *(base URL only — do NOT append `/api/chat`)*
   * **Security**: Never add `GROQ_API_KEY` or any `VITE_` secret to Vercel.
4. Click **Deploy**, open your live `.vercel.app` URL, and test the **Cosmic Assistant** robot.

---

## D. Connect Render and Vercel

1. Copy your live Vercel URL (e.g. `https://your-app.vercel.app`).
2. In **Render → Environment**, set `FRONTEND_URL` to that exact URL (no trailing slash) and save (Render will restart the service).
3. In **Vercel → Settings → Environment Variables**, ensure `VITE_API_URL` is set to your exact Render URL (no trailing `/api/chat`).
4. **Important**: Vite bakes `VITE_*` variables into the bundle at build time—whenever you change `VITE_API_URL`, trigger a **Redeploy** in Vercel.

---

## E. Troubleshooting

* **CORS Errors**: Ensure `FRONTEND_URL` on Render matches the exact browser origin (including `https://`, no trailing `/`). Multiple origins can be comma-separated.
* **Render Cold Starts**: Free Render services sleep after inactivity. The frontend uses an 8-second timeout and automatically falls back to the local portfolio assistant so visitors still receive an accurate answer.
* **API Connection Errors**: Verify `VITE_API_URL` does not include `/api/chat` and that Render `/api/health` returns `{ "success": true }`.
* **Invalid Groq Key / Rate Limits**: If `GROQ_API_KEY` is missing, invalid, or rate-limited, `backend/server.js` automatically falls back to `getPortfolioAnswer()` without crashing.
* **Missing Images / Assets**: Ensure `public/images/ai-assistant.webp` and `public/resume/md-shahid-raza-resume.pdf` are committed to Git.
