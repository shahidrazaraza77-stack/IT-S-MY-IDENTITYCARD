# Shahid's Digital Universe — 3D Interactive Solar System Portfolio

![Shahid's Digital Universe — 3D Solar System Portfolio](public/images/solar-system-preview.jpg)

An immersive **3D Interactive Solar System Portfolio** built for **MD Shahid Raza** (Aspiring AIML Engineer), where the Sun and eight orbiting planets represent distinct chapters of his engineering journey—complete with custom particle explosions, procedural Web Audio, synchronized voice narration, a guided tour, and **Orbit AI** (an interactive portfolio assistant).

---

## Solar System Architecture (Planet Mapping)

| Celestial Body | Portfolio Section | Highlights |
| --- | --- | --- |
| **Sun** | Welcome & Introduction | Illustrated portrait with hover pencil-sketch effect, intro, and stats |
| **Mercury** | Technical Skills | Interactive macOS-style terminal showcasing 41 unique AI/ML & web technologies |
| **Venus** | Education | 5-sheet 3D flipbook (*The Book of Knowledge*) with custom campus illustrations & Shayari |
| **Earth** | Projects | AI/ML showcase: *Intelligent Predictive Maintenance System*, *KnowFlow AI*, *ExamNova AI* |
| **Mars** | Future Mission & Roadmap | Draggable 3D holographic card with 5-mission 2028 career roadmap |
| **Jupiter** | Certifications & Achievements | 4 Oracle/Microsoft certifications & 3 job simulations with certificate viewer |
| **Saturn** | Extra Curricular Activities | Playable 15×15 interactive Ludo board with 3D dice & personal growth zones |
| **Uranus** | Professional Profile | Interactive cracking/healing ice surfaces, core concepts & AIML career vision |
| **Neptune** | Contact Center | Moonlit temple with real-time canvas candle flames, Email copy, LinkedIn, GitHub, Instagram & Resume |

---

## Key Features

* **Real-Time 3D Solar System**: Elliptical planetary orbits (`orbitXZ`), 2K equirectangular textures, Earth cloud layer, Saturn rings, 1,200-asteroid belt, comet with dual ion/dust tails, cosmic dust, and shooting stars.
* **5-Stage Camera & Particle Lifecycle**: `idle` → `focus` → `explode` → `info` → `reform` with smooth camera tracking and per-planet particle physics.
* **Orbit AI (Portfolio Guide)**: Express + optional Groq LLM backend with strict input validation, rate limiting, `Explore <planet>` 3D camera warping, and a 9-planet local fallback.
* **Procedural Web Audio & Voice Narration**: Zero-asset Web Audio space ambience & SFX, Web Speech API narration with live captions, and a synchronized Guided Tour across all 9 bodies.
* **Resilience & Accessibility**: Full keyboard navigation (`0–8`, arrows, `Enter`, `Space`, `C`, `Escape`), mobile responsiveness, and a 2D `FallbackUniverse` when WebGL is unavailable.

---

## Tech Stack

* **Frontend**: React 19, Vite 6, Three.js, `@react-three/fiber`, `@react-three/drei`, GSAP, CSS3
* **Audio & Speech**: Web Audio API (`AudioContext`), Web Speech API (`speechSynthesis`)
* **Backend**: Node.js, Express 5, CORS, `dotenv`, optional Groq LLM API (`GROQ_API_KEY`)
* **Deployment**: Vercel (Frontend) & Render (Backend) — see [DEPLOYMENT.md](DEPLOYMENT.md)

---

## Project Structure

```text
├── backend/                # Express 5 API (/api/health, /api/chat) for Orbit AI
├── public/
│   ├── images/             # Portrait, campus illustrations, project previews
│   ├── resume/             # Resume PDF
│   └── textures/           # 2K planetary & Milky Way textures
├── src/
│   ├── audio/              # Procedural Web Audio engine
│   ├── components/         # 3D Solar System, planet pages, HUD, Orbit AI
│   ├── data/               # Centralized planet config, themes, portfolio data & scripts
│   ├── hooks/              # Voice assistant, sound & safe texture hooks
│   └── utils/              # Planet registry, sprite generator & WebGL detector
├── DEPLOYMENT.md           # Step-by-step Vercel & Render deployment guide
└── package.json            # Frontend dependencies & Vite scripts
```

---

## Local Development

```bash
# 1. Install frontend dependencies & start Vite dev server
npm install
npm run dev

# 2. Install backend dependencies & start Orbit AI API (in a separate terminal)
cd backend
npm install
npm start
```

For full production deployment instructions on **Render** and **Vercel**, see [DEPLOYMENT.md](DEPLOYMENT.md).

---

## Connect

* **Email**: [shahidrazaraza77@gmail.com](mailto:shahidrazaraza77@gmail.com)
* **LinkedIn**: [linkedin.com/in/md-shahid-raza-0a3913297](https://www.linkedin.com/in/md-shahid-raza-0a3913297/)
* **GitHub**: [github.com/shahidrazaraza77-stack](https://github.com/shahidrazaraza77-stack)
* **Instagram**: [@al_shahid_786_](https://www.instagram.com/al_shahid_786_/)
