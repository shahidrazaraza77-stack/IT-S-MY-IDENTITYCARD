import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { PROFILE, PLANET_INFO, TECH_CATEGORIES } from "../src/data/portfolioData.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const IS_PROD = process.env.NODE_ENV === "production";
const MAX_MESSAGE_LENGTH = 500;
const GROQ_TIMEOUT_MS = 8000;

const VALID_PLANETS = new Set([
  "sun",
  "mercury",
  "venus",
  "earth",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
]);

/* ---------- CORS CONFIGURATION ---------- */

const envOrigins = String(process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const devOrigins = IS_PROD
  ? []
  : ["http://localhost:5173", "http://localhost:4173", "http://127.0.0.1:5173"];

const allowedOrigins = new Set([...envOrigins, ...devOrigins]);

app.disable("x-powered-by");

/* ---------- SECURITY HEADERS ---------- */

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-XSS-Protection", "0");
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server, curl, and health checks with no Origin header
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.has(normalized)) {
        return callback(null, true);
      }
      const err = new Error("Origin not allowed by CORS");
      err.status = 403;
      return callback(err);
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json({ limit: "16kb" }));

/* ---------- RATE LIMITER (/api/chat) ---------- */

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
const rateBuckets = new Map();

function chatRateLimiter(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || "unknown";
  const now = Date.now();
  const entry = rateBuckets.get(ip);

  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return next();
  }

  if (entry.count >= RATE_MAX_REQUESTS) {
    return res.status(429).json({
      success: false,
      message: "Too many requests. Please wait a moment before asking again.",
    });
  }

  entry.count += 1;
  return next();
}

// Periodically prune expired rate-limit entries
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateBuckets.entries()) {
    if (now > entry.resetAt) rateBuckets.delete(ip);
  }
}, RATE_WINDOW_MS).unref();

/* ---------- LOCAL PORTFOLIO ASSISTANT (TRUSTED FALLBACK) ---------- */

function getPortfolioAnswer(message) {
  const q = message.toLowerCase();

  // Specific project: ExamNova AI
  if (q.includes("examnova")) {
    const examnova = PLANET_INFO.earth.projects.find((p) =>
      p.title.toLowerCase().includes("examnova")
    );
    return {
      answer: `${examnova.title} (Status: ${examnova.status}): ${examnova.description} Technologies: ${examnova.tech.join(", ")}.`,
      planet: "earth",
    };
  }

  // Specific project: KnowFlow AI
  if (q.includes("knowflow")) {
    const knowflow = PLANET_INFO.earth.projects.find((p) =>
      p.title.toLowerCase().includes("knowflow")
    );
    return {
      answer: `${knowflow.title} (Status: ${knowflow.status}): ${knowflow.description} Technologies: ${knowflow.tech.join(", ")}.`,
      planet: "earth",
    };
  }

  // Specific project: Predictive Maintenance
  if (q.includes("predictive") || q.includes("maintenance") || q.includes("xgboost") || q.includes("shap")) {
    const pm = PLANET_INFO.earth.projects.find((p) =>
      p.title.toLowerCase().includes("predictive")
    );
    return {
      answer: `${pm.title} (Status: ${pm.status}): ${pm.description} Dataset: ${pm.dataset}. Reported evaluation metrics: Accuracy 98.6%, Precision 83.3%, Recall 73.5%, F1-score 78.1%. Technologies: ${pm.tech.join(", ")}.`,
      planet: "earth",
    };
  }

  // Projects
  if (q.includes("project") || q.includes("work") || q.includes("built")) {
    const details = PLANET_INFO.earth.projects
      .map((p) => `• ${p.title} [${p.status}]: ${p.description}`)
      .join("\n\n");
    return {
      answer: `Here are MD Shahid Raza's projects:\n\n${details}`,
      planet: "earth",
    };
  }

  // Technical Skills
  if (q.includes("skill") || q.includes("technology") || q.includes("tech stack") || q.includes("toolkit")) {
    const summary = TECH_CATEGORIES.map(
      (c) => `${c.name.replace(/_/g, " ")}: ${c.items.join(", ")}`
    ).join("\n");
    return {
      answer: `MD Shahid Raza's technical skills (${PLANET_INFO.mercury.skills.length} unique technologies, with PyTorch currently being learned):\n${summary}`,
      planet: "mercury",
    };
  }

  // Education
  if (q.includes("education") || q.includes("college") || q.includes("school") || q.includes("study") || q.includes("btech") || q.includes("b.tech")) {
    const details = PLANET_INFO.venus.entries
      .map((e) => `• ${e.level} — ${e.place} (${e.year})${e.highlight ? ` · ${e.highlight}` : ""}`)
      .join("\n");
    return {
      answer: `Shahid's education:\n${details}`,
      planet: "venus",
    };
  }

  // Certifications & Job Simulations
  if (q.includes("certificate") || q.includes("certification") || q.includes("simulation") || q.includes("oracle") || q.includes("microsoft") || q.includes("achievement")) {
    return {
      answer:
        "Shahid holds 4 professional certifications (Oracle Cloud Infrastructure 2025 Certified Generative AI Professional, Oracle Agentic AI Certified Foundations Associate [Dec 2026], Microsoft Certified: Fabric Data Engineer Associate [Dec 2026], Oracle Cloud Infrastructure Certified AI Foundations Associate) and has completed 3 job simulations (BCG Data Science, Tata GenAI Powered Data Analytics, Walmart USA Advanced Software Engineering).",
      planet: "jupiter",
    };
  }

  // Future Mission & Career Roadmap
  if (q.includes("mission") || q.includes("roadmap") || q.includes("goal") || q.includes("future") || q.includes("2028") || q.includes("career")) {
    return {
      answer: `Mars — Future Mission & Career Roadmap (Target 2028):\n${PLANET_INFO.mars.points.join("\n")}`,
      planet: "mars",
    };
  }

  // Extracurricular Activities
  if (q.includes("extra") || q.includes("activity") || q.includes("activities") || q.includes("badminton") || q.includes("japanese") || q.includes("jlpt") || q.includes("sport")) {
    return {
      answer:
        "Beyond academics, Shahid achieved Badminton Zonal Selection, enjoys AI/ML technical & creative exploration, collaborative teamwork, and ongoing Japanese language learning (JLPT N5 preparation, not yet certified).",
      planet: "saturn",
    };
  }

  // Contact
  if (q.includes("contact") || q.includes("email") || q.includes("linkedin") || q.includes("github") || q.includes("instagram") || q.includes("reach")) {
    return {
      answer: `You can connect with MD Shahid Raza:\nEmail: ${PROFILE.email}\nLinkedIn: ${PROFILE.linkedin}\nGitHub: ${PROFILE.github}\nInstagram: ${PROFILE.instagram}\nLocation: ${PROFILE.location}`,
      planet: "neptune",
    };
  }

  // About / Profile
  if (q.includes("about") || q.includes("who is") || q.includes("shahid") || q.includes("profile") || q.includes("summary")) {
    return {
      answer: `${PROFILE.name} is an aspiring ${PROFILE.title} based in ${PROFILE.location}, pursuing B.Tech CSE (AI & ML) at TIT Excellence (expected 2028). Career interests: AI Engineering, AIML Engineering, and Forward Deployed Engineering.`,
      planet: "uranus",
    };
  }

  // Greeting
  if (/^(hi|hello|hey|greetings|namaste)\b/i.test(q) || q.includes("welcome")) {
    return {
      answer:
        "Hello! I'm Orbit AI for Shahid's Digital Universe. Ask me about MD Shahid Raza's AI/ML skills, education, projects, certifications, future career roadmap, extracurriculars, or contact details.",
      planet: "sun",
    };
  }

  return {
    answer:
      "I'm Orbit AI for Shahid's Digital Universe. Ask me about MD Shahid Raza's technical skills, education, AI/ML projects, certifications, future 2028 roadmap, extracurricular activities, or contact information.",
    planet: null,
  };
}

/* ---------- OPTIONAL GROQ AI LAYER ---------- */

function buildGroqSystemPrompt() {
  return `You are Orbit AI (Your Personal Portfolio Guide) for MD Shahid Raza's 3D portfolio, "Shahid's Digital Universe".
Answer concisely, accurately, and naturally using ONLY the verified facts below. Never invent facts, marks, percentages, internships, employment, dates, IDs, or URLs.

VERIFIED PROFILE:
- Name: ${PROFILE.name}
- Identity: Aspiring AIML Engineer (interests: AI Engineering, AIML Engineering, Forward Deployed Engineering)
- Location: ${PROFILE.location}
- Education:
  1) B.Tech in Computer Science and Engineering (AI & ML) at TIT Excellence, expected graduation 2028 (currently pursuing).
  2) Class XII at DAV Public School, Sawang, Jharkhand (2023–2024). (Never mention any percentage.)
  3) Class X at St. Paul's Modern School, Bokaro Thermal, Jharkhand (2020–2021).
- Technical Skills: Python, C++, SQL, JavaScript; HTML5, CSS3, React, Vite, Tailwind CSS; FastAPI, Node.js, Express.js, REST APIs; Scikit-learn, XGBoost, SHAP, Feature Engineering, Model Evaluation; Neural Networks, Deep Learning, PyTorch (currently learning); LLMs, RAG, LangChain, LangGraph, Gemini, Groq, AI Agents, Agentic Workflows, Tool Calling, Multi-Agent Systems; ChromaDB, Supabase, MongoDB; Docker, MLflow, Git, Streamlit, Postman.
- Projects:
  1) Intelligent Predictive Maintenance System [Status: DEVELOPED] — ML equipment failure prediction using UCI AI4I 2020 dataset, XGBoost, Isolation Forest, SHAP, FastAPI, Streamlit, MLflow, Docker. Reported evaluation metrics (share only if asked about performance): Accuracy 98.6%, Precision 83.3%, Recall 73.5%, F1-score 78.1%.
  2) KnowFlow AI [Status: ACTIVE PROJECT] — Document intelligence & RAG app using React, TypeScript, Vite, FastAPI, Python, LangChain, ChromaDB, Gemini, Groq.
  3) ExamNova AI [Status: LIVE] — AI-powered placement & examination preparation platform.
- Certifications & Job Simulations:
  - Professional Certifications (4): Oracle Cloud Infrastructure 2025 Certified Generative AI Professional; Agentic AI Certified Foundations Associate (Oracle, Dec 2026); Microsoft Certified: Fabric Data Engineer Associate (Dec 2026); Oracle Cloud Infrastructure Certified AI Foundations Associate.
  - Completed Job Simulations (3): BCG Data Science Job Simulation; Tata GenAI Powered Data Analytics Job Simulation; Walmart USA Advanced Software Engineering Job Simulation.
- Future Goals (Mars, 2028 target): Become an AIML Engineer, master GenAI & Agentic AI, become a Production AI Engineer (MLOps/LLMOps), prepare for AI Engineer / Forward Deployed Engineer roles, graduate in 2028. (Clearly future goals, not past employment.)
- Extracurriculars (Saturn): Badminton Zonal Selection, AI/ML technical & creative learning, collaborative teamwork, ongoing Japanese language learning / JLPT N5 preparation (not certified).
- Contact (Neptune): Email ${PROFILE.email}, LinkedIn ${PROFILE.linkedin}, GitHub ${PROFILE.github}, Instagram ${PROFILE.instagram}.

Respond strictly in valid JSON with this exact shape:
{"reply":"<concise answer>","suggestedPlanet":"<one of: sun, mercury, venus, earth, mars, jupiter, saturn, uranus, neptune, or null>"}`;
}

async function askGroq(message) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 350,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildGroqSystemPrompt() },
          { role: "user", content: message },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const raw = data?.choices?.[0]?.message?.content;
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.reply !== "string" || !parsed.reply.trim()) {
      return null;
    }

    const planet = VALID_PLANETS.has(parsed.suggestedPlanet)
      ? parsed.suggestedPlanet
      : null;

    return { answer: parsed.reply.trim(), planet };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/* ---------- API ROUTES ---------- */

app.get("/", (req, res) => {
  res.json({
    success: true,
    service: "Shahid Digital Universe Orbit AI API",
    status: "running",
    endpoints: {
      health: "/api/health",
      chat: "/api/chat",
    },
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    service: "Shahid Digital Universe Orbit AI API",
    status: "healthy",
  });
});

app.post("/api/chat", chatRateLimiter, async (req, res) => {
  const message = req.body?.message;

  if (message === undefined || message === null) {
    return res.status(400).json({
      success: false,
      message: "Message is required.",
    });
  }

  if (typeof message !== "string") {
    return res.status(400).json({
      success: false,
      message: "Message must be a text string.",
    });
  }

  const trimmed = message.trim();
  if (!trimmed) {
    return res.status(400).json({
      success: false,
      message: "Please enter a question.",
    });
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      success: false,
      message: `Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`,
    });
  }

  try {
    const groqResult = await askGroq(trimmed);
    const result = groqResult || getPortfolioAnswer(trimmed);

    return res.json({
      success: true,
      reply: result.answer,
      suggestedPlanet: result.planet,
    });
  } catch {
    const fallback = getPortfolioAnswer(trimmed);
    return res.json({
      success: true,
      reply: fallback.answer,
      suggestedPlanet: fallback.planet,
    });
  }
});

/* ---------- ERROR HANDLERS ---------- */

app.use((err, req, res, next) => {
  if (err?.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload.",
    });
  }

  if (err?.status === 403) {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed.",
    });
  }

  if (err?.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request payload too large.",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `[Orbit AI API] Listening on 0.0.0.0:${PORT} (${IS_PROD ? "production" : "development"})`
  );
});
