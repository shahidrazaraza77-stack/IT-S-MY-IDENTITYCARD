import { useEffect, useRef, useState } from "react";
import "./MarsPage.css";

const MISSIONS = [
  {
    id: "001",
    title: "BECOME AN AIML ENGINEER",
    objective: "Develop strong foundations in Artificial Intelligence and Machine Learning.",
    goals: [
      "Advanced Machine Learning",
      "Deep Learning & Neural Networks",
      "Mathematics, Statistics & Probability",
      "PyTorch, Model Evaluation & Explainable AI",
    ],
    statement:
      "My first mission is to become a well-rounded AIML Engineer with strong theoretical foundations and practical engineering skills.",
  },
  {
    id: "002",
    title: "MASTER GENERATIVE AI & AGENTIC AI",
    objective: "Design advanced LLM-powered applications and autonomous AI systems.",
    goals: [
      "Transformers & LLM Architecture",
      "Prompt Engineering & Advanced RAG",
      "Fine-tuning (LoRA, QLoRA & PEFT)",
      "LangChain, LangGraph, Multi-Agent & Observability",
    ],
    statement:
      "My second mission is to advance from understanding LLMs to designing reliable, intelligent and agentic AI systems.",
  },
  {
    id: "003",
    title: "BECOME A PRODUCTION AI ENGINEER",
    objective: "Take AI systems from development to reliable production environments.",
    goals: [
      "Model Deployment & AI Inference Engineering",
      "Inference Optimization, FastAPI & Scalable APIs",
      "Docker, Containerization, MLOps & LLMOps",
      "MLflow, Monitoring, Cloud & CI/CD Reliability",
    ],
    statement:
      "My third mission is to bridge the gap between AI research and real-world production systems.",
  },
  {
    id: "004",
    title: "PREPARE FOR GLOBAL ENGINEERING CAREERS",
    objective: "Target AI Engineer, AIML Engineer, Forward Deployed Engineer & Applied AI Engineer roles.",
    goals: [
      "DSA, Problem-Solving & CS Fundamentals (OOP, DBMS, SQL, OS, CN)",
      "System Design Fundamentals & Technical Interviews",
      "Communication, Resume, GitHub & Portfolio",
      "Global Product & AI Companies (India, Gulf & International)",
    ],
    statement:
      "My fourth mission is to become industry-ready and pursue meaningful engineering opportunities in global technology companies.",
  },
  {
    id: "005",
    title: "THE 2028 CAREER LAUNCH (FUTURE GOAL)",
    objective: "2028 — B.Tech Graduation and Full-Time Career Launch.",
    goals: [
      "Complete B.Tech in CSE — AI & ML",
      "Strengthen AI, GenAI, Agentic AI & Cloud Skills",
      "Build a Strong Technical Portfolio",
      "Prepare for Campus & Off-Campus AI Engineer / FDE Roles",
    ],
    statement:
      "My final mission is to transform years of learning, experimentation and preparation into a successful engineering career in 2028.",
  },
];

const MARS_SHAYARI =
  "Beyond the horizon, my dreams ignite, a thousand stars are within my sight. Through every challenge, I rise and grow, creating the future I wish to know.\nThe path is long, the mission clear, with every step, my goals draw near. I learn today, I build tomorrow, and turn ambition into tomorrow's glow.";

/* Words → letters. .mg = magnetic pull (cursor) · .rt = 3D rotating wave */
function MagText({ text, as: Tag = "span", className = "", delay = 0 }) {
  let n = 0;
  const words = text.split(" ");
  return (
    <Tag className={`mt ${className}`} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi}>
          <span className="mw" aria-hidden="true">
            {[...w].map((c, ci) => (
              <span className="mg" key={ci}>
                <span
                  className="rt"
                  style={{ "--e": `${delay + n++ * 0.022}s` }}
                >
                  {c}
                </span>
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeBack = (x) => {
  const c1 = 1.05,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const sprite = (s, stops) => {
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d"),
    gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  return c;
};

/* Timeline (seconds): bubbling → pool brightens → card glows under the surface → card rises */
const T_GLOW = 1.0,
  T_SIL = 1.4,
  T_RISE = 2.1,
  D_RISE = 2.0;

function MarsPage({
  info,
  onClose,
  onWarp,
  onReplay,
  prevId,
  nextId,
  tour,
  onStopTour,
}) {
  const [missionIndex, setMissionIndex] = useState(0);
  const rootRef = useRef(null),
    backRef = useRef(null),
    frontRef = useRef(null),
    stageRef = useRef(null);
  const cardRef = useRef(null),
    faceRef = useRef(null);
  const st = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    drag: false,
    ox: 0,
    oy: 0,
    lt: 0,
    mx: null,
    my: null,
    hot: false,
    tx: 0,
    ty: 0,
    phase: "wait",
    bx: 0,
    by: 0,
    rv: 0,
    cleanup: null,
    apply: null,
  });

  const mission = MISSIONS[missionIndex];
  const nextMissionIndex = (missionIndex + 1) % MISSIONS.length;
  const nextMission = MISSIONS[nextMissionIndex];

  useEffect(() => {
    const root = rootRef.current,
      fc = frontRef.current;
    const stage = stageRef.current,
      card = cardRef.current,
      face = faceRef.current;
    /* Martian environment = ONE full-viewport canvas, lowest layer of the full-screen page */
    let host = null;
    for (
      let el = root.parentElement;
      el && el !== document.body && el !== document.documentElement;
      el = el.parentElement
    ) {
      const hr = el.getBoundingClientRect();
      if (hr.width >= innerWidth * 0.95 && hr.height >= innerHeight * 0.95) {
        host = el;
        break;
      }
    }
    const bc = document.createElement("canvas");
    bc.setAttribute("aria-hidden", "true");
    Object.assign(bc.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      zIndex: "-1",
      pointerEvents: "none",
    });
    const prevIso = host ? host.style.isolation : "";
    if (host) {
      host.style.isolation = "isolate";
      host.insertBefore(bc, host.firstChild);
    } else document.body.insertBefore(bc, document.body.firstChild);
    /* any wrapper between this page and the full-screen host must not paint its own box over the storm */
    const cleared = [];
    for (
      let el = root.parentElement;
      el &&
      el !== host &&
      el !== document.body &&
      el !== document.documentElement;
      el = el.parentElement
    ) {
      const cs = getComputedStyle(el);
      if (
        cs.backgroundImage !== "none" ||
        !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(cs.backgroundColor)
      ) {
        cleared.push([
          el,
          el.style.getPropertyValue("background"),
          el.style.getPropertyPriority("background"),
        ]);
        el.style.setProperty("background", "transparent", "important");
      }
    }
    const B = bc.getContext("2d"),
      Fx = fc.getContext("2d");
    /* rain lives on its own fixed, viewport-sized canvas so it covers the WHOLE page, not just this panel */
    const rc = document.createElement("canvas");
    rc.setAttribute("aria-hidden", "true");
    Object.assign(rc.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
     zIndex: "1",
    });
    document.body.appendChild(rc);
    const R = rc.getContext("2d");
    const reduce = !!window.matchMedia?.("(prefers-reduced-motion: reduce)")
      .matches;
    const rnd = Math.random,
      s = st.current;
    const els = [...card.querySelectorAll(".mg")],
      cur = els.map(() => [0, 0, 1]);

    const GLOW = sprite(64, [
      [0, "#fff0c8ff"],
      [0.25, "#ffb347aa"],
      [0.6, "#ff5a1a33"],
      [1, "#ff3a0000"],
    ]);
    const FOG = sprite(256, [
      [0, "#7a2210ff"],
      [0.5, "#5a180c88"],
      [1, "#3a0f0800"],
    ]);
    const STEAM = sprite(32, [
      [0, "#ffd2a0ff"],
      [0.5, "#ff8a4a66"],
      [1, "#ff6a2a00"],
    ]);

    let W = 1,
      H = 1,
      dpr = 1,
      hz = 1,
      cw = 1,
      ch = 1,
      pcx = 0,
      pcy = 0,
      rx = 1,
      ry = 1,
      y0 = 0;
    let PW = 1,
      PH = 1,
      pcyL = 0,
      ox = 0,
      oy = 0,
      ridges = [],
      drops = [],
      dust = [],
      fogs = [],
      splashes = [],
      steam = [],
      sparks = [],
      ripples = [],
      bubbles = [],
      parts = [];
    let T = 0,
      raf = 0,
      last = performance.now(),
      wind = 0.2,
      lipA = 0,
      dripT = 0,
      frameN = 0;
    const F = {
      flash: 0,
      on: false,
      t: 0,
      pulses: [],
      next: 3 + rnd() * 3,
      bolt: null,
      burst: 0,
      burstT: 0,
      nextBurst: 9 + rnd() * 6,
    };

    s.x = 0;
    s.y = 0;
    s.vx = s.vy = 0;
    s.phase = reduce ? "idle" : "wait";
    s.apply = (now = 0) => {
      const bob =
        s.phase === "idle" && !s.drag && !reduce ? Math.sin(now / 900) * 3 : 0;
      card.style.transform = `translate(${s.x}px,${s.y + bob}px) rotate(${clamp(s.vx * 0.4, -10, 10)}deg)`;
    };

    const mk = (init) => {
      const pool = rnd() < 0.2;
      const z = pool ? 0.35 + rnd() * 0.65 : Math.pow(rnd(), 1.5),
        sl = wind + z * 0.05;
      const d = {
        x: 0,
        y: 0,
        z,
        ex: 0,
        sp: 8 + z * 17,
        len: 12 + z * 36,
        big: rnd() < 0.012,
        gy: 0,
      };
      d.trail = d.big || rnd() < 0.06;
      let tx = null;
      if (pool) {
        const a = rnd() * 6.283,
          r = Math.sqrt(rnd());
        tx = pcx + Math.cos(a) * r * rx * 0.92;
        d.gy = pcy + Math.sin(a) * r * ry * 0.85;
      } else d.gy = hz + (H - hz) * (0.03 + 0.95 * z * (0.6 + 0.4 * rnd()));
      d.y = init ? rnd() * d.gy : -40 - rnd() * H * 0.3;
      d.x =
        tx !== null ? tx - (d.gy - d.y) * sl : rnd() * (W + H * 0.6) - H * 0.3;
      return d;
    };

    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      const r = root.getBoundingClientRect();
      PW = Math.max(1, r.width);
      PH = Math.max(1, r.height);
      ox = r.left;
      oy = r.top;
      W = Math.max(1, innerWidth);
      H = Math.max(1, innerHeight);
      hz = H * 0.6;
      bc.width = W * dpr;
      bc.height = H * dpr;
      rc.width = W * dpr;
      rc.height = H * dpr;
      fc.width = PW * dpr;
      fc.height = PH * dpr;
      cw = card.offsetWidth;
      ch = card.offsetHeight;
      rx = Math.min(PW * 0.47, 560);
      ry = Math.max(rx * 0.17, 34);
      pcyL = Math.min(PH - ry - 8, Math.max(PH * 0.82, PH / 2 + ch / 2 + 18));
      pcx = ox + PW / 2;
      pcy = oy + pcyL;
      y0 = pcyL - (PH / 2 - ch / 2) + 8;
      s.bx = Math.max(0, (PW - cw) / 2);
      s.by = Math.max(0, (PH - ch) / 2);
      s.x = clamp(s.x, -s.bx, s.bx);
      if (s.phase === "idle") s.y = clamp(s.y, -s.by, s.by);
      stage.style.clipPath =
        s.phase === "idle"
          ? "none"
          : `inset(0 0 ${Math.max(0, PH - pcyL)}px 0)`;
      ridges = [0, 1].map((k) =>
        Array.from({ length: Math.ceil(W / 40) + 2 }, (_, i) => [
          i * 40,
          hz -
            (k ? 10 : 34) -
            Math.abs(Math.sin(i * 0.7 + k * 3)) * (k ? 18 : 46) -
            rnd() * (k ? 8 : 22),
        ]),
      );
      const small = W < 700;
      const rs = W < 700;
      drops = Array.from(
        {
          length: Math.round(
            Math.min(rs ? 480 : 1100, (W * H) / (rs ? 3400 : 2200)),
          ),
        },
        () => mk(true),
      );
      dust = Array.from({ length: small ? 40 : 90 }, () => ({
        x: rnd() * W,
        y: rnd() * H,
        r: 0.6 + rnd() * 1.6,
        dir: rnd() < 0.5 ? -1 : 1,
        z: rnd(),
        ph: rnd() * 6,
        c: rnd() < 0.5 ? 0 : 1,
      }));
      fogs = Array.from({ length: 7 }, () => ({
        x: rnd() * W,
        y: H * (0.35 + rnd() * 0.5),
        s: W * (0.5 + rnd() * 0.5),
        v: (rnd() < 0.5 ? -1 : 1) * (0.05 + rnd() * 0.12),
        a: 0.08 + rnd() * 0.07,
      }));
      splashes = [];
      steam = [];
      sparks = [];
      ripples = [];
      bubbles = [];
      parts = [];
      if (s.phase === "wait") s.y = y0;
      s.apply(performance.now());
    };

    const glowK = () => {
      if (reduce) return 1.15;
      if (T < T_GLOW) return 0.85 + T * 0.06;
      if (T < T_RISE)
        return 0.95 + 0.75 * clamp((T - T_GLOW) / (T_RISE - T_GLOW), 0, 1);
      return 1.7 - 0.55 * clamp((T - T_RISE - D_RISE) / 3, 0, 1);
    };

    /* ---------------- environment + pool (behind the card) ---------------- */
    const drawBack = (now, dt) => {
      const k = glowK();
      const j = F.burst * 1.3;
      B.setTransform(
        dpr,
        0,
        0,
        dpr,
        Math.sin(now * 0.05) * j * dpr,
        Math.cos(now * 0.043) * j * dpr,
      );
      B.globalCompositeOperation = "source-over";
      B.globalAlpha = 1;
      let g = B.createLinearGradient(0, 0, 0, hz);
      g.addColorStop(0, "#1a0604");
      g.addColorStop(0.55, "#4a140a");
      g.addColorStop(1, "#a8421c");
      B.fillStyle = g;
      B.fillRect(-4, -4, W + 8, hz + 6);
      g = B.createLinearGradient(0, hz, 0, H);
      g.addColorStop(0, "#3a1208");
      g.addColorStop(1, "#120503");
      B.fillStyle = g;
      B.fillRect(-4, hz, W + 8, H - hz + 4);
      ["#3b1209", "#220a05"].forEach((col, i) => {
        B.beginPath();
        B.moveTo(0, hz + 2);
        ridges[i].forEach(([x, y]) => B.lineTo(x, y));
        B.lineTo(W, hz + 2);
        B.fillStyle = col;
        B.fill();
      });
      for (const f of fogs) {
        f.x += f.v * dt * (1 + F.burst * 2);
        if (f.x > W + f.s) f.x = -f.s;
        if (f.x < -f.s) f.x = W + f.s;
        B.globalAlpha = f.a * (1 + F.burst * 0.7);
        B.drawImage(FOG, f.x - f.s / 2, f.y - f.s * 0.3, f.s, f.s * 0.6);
      }

      /* pool light spilling onto the desert */
      B.globalCompositeOperation = "lighter";
      B.save();
      B.translate(pcx, pcy);
      B.scale(1, 0.4);
      g = B.createRadialGradient(0, 0, 0, 0, 0, rx * 1.7);
      g.addColorStop(0, "#ff7a35ff");
      g.addColorStop(1, "#ff7a3500");
      B.globalAlpha = 0.12 + 0.12 * k;
      B.fillStyle = g;
      B.fillRect(-rx * 1.7, -rx * 1.7, rx * 3.4, rx * 3.4);
      B.restore();
      if (s.phase === "idle") {
        const cx = pcx + s.x,
          cy = oy + PH / 2 + s.y,
          rr = Math.max(cw, ch) * 0.9;
        g = B.createRadialGradient(cx, cy, 0, cx, cy, rr);
        g.addColorStop(0, "#ff7a35ff");
        g.addColorStop(1, "#ff7a3500");
        B.globalAlpha = 0.09;
        B.fillStyle = g;
        B.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      }
      B.globalCompositeOperation = "source-over";

      /* pool body */
      B.save();
      B.translate(pcx, pcy);
      B.scale(1, ry / rx);
      g = B.createRadialGradient(0, -rx * 0.05, rx * 0.05, 0, 0, rx * 1.08);
      [
        [0, "#fff0b0"],
        [0.3, "#ffb42e"],
        [0.62, "#e8630f"],
        [0.86, "#9a3208"],
        [0.96, "#4a1608"],
        [1, "#240a04"],
      ].forEach(([o, c]) => g.addColorStop(o, c));
      B.fillStyle = g;
      B.beginPath();
      B.arc(0, 0, rx * 1.06, 0, 6.283);
      B.fill();
      B.globalCompositeOperation = "lighter";
      g = B.createRadialGradient(0, 0, 0, 0, 0, rx * 0.9);
      g.addColorStop(0, "#ffb347ff");
      g.addColorStop(1, "#ffb34700");
      B.globalAlpha = clamp((k - 0.8) * 0.4, 0, 0.55);
      B.fillStyle = g;
      B.beginPath();
      B.arc(0, 0, rx * 0.9, 0, 6.283);
      B.fill();
      B.globalCompositeOperation = "source-over";
      B.beginPath();
      B.arc(0, 0, rx * 0.97, 0, 6.283);
      B.clip();
      B.lineWidth = 2.2;
      for (let i = 0; i < 9; i++) {
        const y = (-0.8 + i * 0.2) * rx;
        B.globalAlpha = 0.12 + 0.08 * Math.sin(i + now * 0.001);
        B.strokeStyle = i % 2 ? "#fff0b0" : "#7a2208";
        B.beginPath();
        for (let x = -rx; x <= rx; x += rx / 18) {
          const yy =
            y +
            Math.sin(x * 0.02 + now * 0.0017 * (1 + i * 0.15) + i) *
              rx *
              0.025 *
              k;
          x === -rx ? B.moveTo(x, yy) : B.lineTo(x, yy);
        }
        B.stroke();
      }
      B.restore();
      B.globalAlpha = 1;

      /* things living on the surface (clipped to the pool) */
      B.save();
      B.beginPath();
      B.ellipse(pcx, pcy, rx * 0.97, ry * 0.97, 0, 0, 6.283);
      B.clip();
      const sa =
        clamp((T - T_SIL) / 1.2, 0, 1) * (1 - clamp((T - T_RISE) / 0.9, 0, 1));
      if (sa > 0.01 && !reduce) {
        B.globalCompositeOperation = "lighter";
        B.globalAlpha = sa * 0.6;
        g = B.createLinearGradient(0, pcy - ry * 0.5, 0, pcy + ry * 0.8);
        g.addColorStop(0, "#ffd08a00");
        g.addColorStop(0.5, "#ffb347ff");
        g.addColorStop(1, "#c2501f00");
        B.fillStyle = g;
        B.fillRect(pcx - cw * 0.46, pcy - ry * 0.5, cw * 0.92, ry * 1.3);
        B.globalCompositeOperation = "source-over";
      }
      const bScale = W < 700 ? 0.6 : 1;
      if (
        !reduce &&
        rnd() < (0.18 + Math.max(0, k - 0.85) * 0.9) * dt * bScale &&
        bubbles.length < 60
      ) {
        const a = rnd() * 6.283,
          r = Math.sqrt(rnd());
        bubbles.push({
          x: pcx + Math.cos(a) * r * rx * 0.85,
          y: pcy + Math.sin(a) * r * ry * 0.8,
          life: 0,
          dur: 0.7 + rnd() * 0.9,
          max: 2.5 + rnd() * 3.5,
        });
      }
      if (reduce && !bubbles.length)
        for (let i = 0; i < 14; i++)
          bubbles.push({
            x: pcx + (rnd() * 2 - 1) * rx * 0.7,
            y: pcy + (rnd() * 2 - 1) * ry * 0.6,
            life: 0.4,
            dur: 99,
            max: 3 + rnd() * 3,
          });
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.life += dt / 60;
        const p = b.life / b.dur;
        if (p >= 1) {
          ripples.push({ x: b.x, y: b.y, r: 1, max: 8 + b.max * 3, a: 0.8 });
          if (sparks.length < 90)
            for (let q = 0; q < 2; q++)
              sparks.push({
                x: b.x,
                y: b.y,
                vx: (rnd() - 0.5) * 1.6,
                vy: -1 - rnd() * 1.6,
                life: 1,
                g: 0.12,
              });
          bubbles.splice(i, 1);
          continue;
        }
        const r = b.max * Math.pow(p, 0.7);
        B.globalCompositeOperation = "lighter";
        B.globalAlpha = 0.6;
        B.drawImage(GLOW, b.x - r * 2.5, b.y - r * 2.5, r * 5, r * 5);
        B.globalCompositeOperation = "source-over";
        B.globalAlpha = 0.85;
        B.strokeStyle = "#ffe9b0";
        B.lineWidth = 1;
        B.beginPath();
        B.ellipse(b.x, b.y, r, r * 0.8, 0, 0, 6.283);
        B.stroke();
      }
      B.strokeStyle = "#ffe2a0";
      B.lineWidth = 1.2;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const p = ripples[i];
        p.r += 0.7 * dt;
        p.a -= 0.012 * dt;
        if (p.a <= 0 || p.r > p.max) {
          ripples.splice(i, 1);
          continue;
        }
        B.globalAlpha = p.a * 0.8;
        B.beginPath();
        B.ellipse(p.x, p.y, p.r * 2.4, p.r * 0.55, 0, 0, 6.283);
        B.stroke();
        if (p.r > 8) {
          B.globalAlpha = p.a * 0.4;
          B.beginPath();
          B.ellipse(p.x, p.y, p.r * 1.6, p.r * 0.36, 0, 0, 6.283);
          B.stroke();
        }
      }
      B.restore();
      B.globalAlpha = 1;
      if (ripples.length > 70) ripples.splice(0, ripples.length - 70);

      /* steam off the liquid */
      if (!reduce && rnd() < 0.25 * dt * k && steam.length < 80)
        steam.push({
          x: pcx + (rnd() * 2 - 1) * rx * 0.8,
          y: pcy + (rnd() * 2 - 1) * ry * 0.5,
          vy: -0.3 - rnd() * 0.5,
          s: 14 + rnd() * 24,
          a: 0.2,
          vx: (rnd() - 0.5) * 0.4,
        });
      if (reduce && !steam.length)
        for (let i = 0; i < 20; i++)
          steam.push({
            x: pcx + (rnd() * 2 - 1) * rx * 0.8,
            y: pcy - rnd() * ry * 3,
            vy: 0,
            s: 20 + rnd() * 30,
            a: 0.12,
            vx: 0,
          });
      for (let i = steam.length - 1; i >= 0; i--) {
        const p = steam[i];
        p.y += p.vy * dt;
        p.x += p.vx * dt;
        p.s += 0.3 * dt;
        p.a -= 0.0025 * dt;
        if (p.a <= 0) {
          steam.splice(i, 1);
          continue;
        }
        B.globalAlpha = p.a;
        B.drawImage(STEAM, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }

      /* dust */
      const dp = [new Path2D(), new Path2D()];
      for (const d of dust) {
        d.x +=
          (d.dir * (0.25 + d.z * 0.7) +
            wind * 2 +
            Math.cos(d.y * 0.006 + now * 0.0004 * (1 + d.ph)) * 0.7) *
          dt;
        d.y += Math.sin(d.x * 0.005 + now * 0.0003 + d.ph) * 0.45 * dt;
        if (d.x > W + 10) d.x = -10;
        if (d.x < -10) d.x = W + 10;
        if (d.y > H + 10) d.y = -10;
        if (d.y < -10) d.y = H + 10;
        dp[d.c].moveTo(d.x + d.r, d.y);
        dp[d.c].arc(d.x, d.y, d.r, 0, 6.283);
      }
      B.globalAlpha = 0.35;
      B.fillStyle = "#ff9a5a";
      B.fill(dp[0]);
      B.globalAlpha = 0.25;
      B.fillStyle = "#c2501f";
      B.fill(dp[1]);

      B.fillStyle = "#ffd9a0";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= 0.025 * dt;
        if (p.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        B.globalAlpha = p.life;
        B.fillRect(p.x, p.y, 1.6, 1.6);
      }

      /* lightning */
      if (F.flash > 0.01) {
        B.globalAlpha = 1;
        B.fillStyle = `rgba(255,150,80,${0.24 * F.flash})`;
        B.fillRect(0, 0, W, H);
        if (F.bolt && F.flash > 0.4) {
          B.globalAlpha = 0.5 * F.flash;
          B.strokeStyle = "#ffd9a0";
          B.lineWidth = 1.6;
          B.lineJoin = "round";
          B.beginPath();
          F.bolt.forEach(([x, y], i) => (i ? B.lineTo(x, y) : B.moveTo(x, y)));
          B.stroke();
        }
      }
      B.globalAlpha = 1;
      g = B.createRadialGradient(
        W / 2,
        H / 2,
        Math.min(W, H) * 0.3,
        W / 2,
        H / 2,
        Math.max(W, H) * 0.75,
      );
      g.addColorStop(0, "#0a020100");
      g.addColorStop(1, "#0a020199");
      B.fillStyle = g;
      B.fillRect(0, 0, W, H);
    };

    /* ---------------- meniscus, splashes and droplets (in front of the card) ---------------- */
    const drawFront = (now, dt) => {
      Fx.setTransform(dpr, 0, 0, dpr, 0, 0);
      Fx.clearRect(0, 0, PW, PH);
      Fx.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
      if (lipA > 0.01) {
        const half = cw / 2 + 50,
          R = half + 60;
        Fx.save();
        Fx.translate(pcx, pcy + 4);
        Fx.scale(1, 26 / R);
        const g = Fx.createRadialGradient(0, 0, 0, 0, 0, R);
        g.addColorStop(0, "#ffb347dd");
        g.addColorStop(0.6, "#ff7a35aa");
        g.addColorStop(1, "#ff5a1a00");
        Fx.globalAlpha = lipA;
        Fx.fillStyle = g;
        Fx.beginPath();
        Fx.arc(0, 0, R, 0, 6.283);
        Fx.fill();
        Fx.restore();
        Fx.globalAlpha = lipA * 0.9;
        Fx.strokeStyle = "#ffe2a0";
        Fx.lineWidth = 2;
        Fx.beginPath();
        for (let x = pcx - half; x <= pcx + half; x += 8) {
          const y = pcy + Math.sin(x * 0.06 + now * 0.005) * 2.2;
          x === pcx - half ? Fx.moveTo(x, y) : Fx.lineTo(x, y);
        }
        Fx.stroke();
      }
      Fx.lineCap = "round";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= 0.004 * dt;
        if ((p.vy > 0 && p.y >= pcy + ry * 0.25 * rnd()) || p.life <= 0) {
          if (p.vy > 0 && ripples.length < 70)
            ripples.push({
              x: p.x,
              y: pcy + (rnd() - 0.3) * ry * 0.5,
              r: 1,
              max: 10 + p.r * 4,
              a: 0.8,
            });
          parts.splice(i, 1);
          continue;
        }
        Fx.globalAlpha = Math.min(1, p.life * 1.5);
        Fx.strokeStyle = "#ffcf7a";
        Fx.lineWidth = p.r * 0.7;
        Fx.beginPath();
        Fx.moveTo(p.x - p.vx * 2, p.y - p.vy * 2);
        Fx.lineTo(p.x, p.y);
        Fx.stroke();
        Fx.globalAlpha = 0.9;
        Fx.drawImage(GLOW, p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4);
      }
      Fx.globalAlpha = 1;
    };

    /* rain fades out shortly after the card has settled */
    const rainLevel = () =>
      reduce ? 1 : 1 - clamp((T - (T_RISE + D_RISE + 0.8)) / 2.2, 0, 1);

    /* ---------------- acid rain over the entire viewport ---------------- */
    const drawRain = (dt) => {
      R.setTransform(dpr, 0, 0, dpr, 0, 0);
      R.clearRect(0, 0, W, H);
      const rk = rainLevel();
      if (rk <= 0.01) {
        splashes.length = 0;
        return;
      }
      const lines = [new Path2D(), new Path2D(), new Path2D()],
        glows = [],
        spK = 1 + F.burst * 0.6;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i],
          sl = wind + d.z * 0.05;
        d.y += d.sp * spK * dt;
        d.x += d.sp * spK * sl * dt;
        if (d.y >= d.gy) {
          const px = d.x,
            py = d.gy;
          if (((px - pcx) / rx) ** 2 + ((py - pcy) / ry) ** 2 < 0.85) {
            if (ripples.length < 70)
              ripples.push({ x: px, y: py, r: 1, max: 10 + d.z * 26, a: 0.85 });
            if (rnd() < 0.2 && sparks.length < 90)
              for (let q = 0; q < 3; q++)
                sparks.push({
                  x: px,
                  y: py,
                  vx: (rnd() - 0.5) * 2.4,
                  vy: -1 - rnd() * 2.2,
                  life: 1,
                  g: 0.14,
                });
          } else if (d.z > 0.12 && splashes.length < 120)
            splashes.push({
              x: d.x,
              y: d.gy,
              r: 1,
              max: 5 + d.z * 20,
              a: 0.9,
              z: d.z,
            });
          drops[i] = mk(false);
          continue;
        }
        const L = lines[d.z < 0.33 ? 0 : d.z < 0.66 ? 1 : 2];
        L.moveTo(d.x - d.len * sl, d.y - d.len);
        L.lineTo(d.x, d.y);
        if (d.trail) glows.push(d);
      }
      R.lineCap = "round";
      [
        ["#c2501f", 0.25, 0.8],
        ["#ff7a35", 0.35, 1.2],
        ["#ffa05a", 0.5, 1.7],
      ].forEach(([c, a, w], i) => {
        R.strokeStyle = c;
        if (i === 2) {
          R.globalAlpha = 0.1 * rk;
          R.lineWidth = 4.2;
          R.stroke(lines[i]);
        }
        R.globalAlpha = a * rk;
        R.lineWidth = w;
        R.stroke(lines[i]);
      });
      for (const d of glows) {
        const sl = wind + d.z * 0.05,
          L = d.len * (d.big ? 2.6 : 1.8);
        const g = R.createLinearGradient(d.x - L * sl, d.y - L, d.x, d.y);
        g.addColorStop(0, "#ffb34700");
        g.addColorStop(1, "#ffcf7aee");
        R.globalAlpha = 0.6 * rk;
        R.strokeStyle = g;
        R.lineWidth = d.big ? 2.4 : 1.4;
        R.beginPath();
        R.moveTo(d.x - L * sl, d.y - L);
        R.lineTo(d.x, d.y);
        R.stroke();
        const sz = d.big ? 16 + d.z * 14 : 8;
        R.globalAlpha = 0.9 * rk;
        R.drawImage(GLOW, d.x - sz / 2, d.y - sz / 2, sz, sz);
      }
      R.lineWidth = 1;
      R.strokeStyle = "#ff8a4a";
      for (let i = splashes.length - 1; i >= 0; i--) {
        const p = splashes[i];
        p.r += (0.5 + p.z) * dt;
        p.a -= 0.035 * dt;
        if (p.a <= 0 || p.r > p.max) {
          splashes.splice(i, 1);
          continue;
        }
        R.globalAlpha = p.a * rk;
        R.beginPath();
        R.ellipse(p.x, p.y, p.r * 2.2, p.r * 0.7, 0, 0, 6.283);
        R.stroke();
      }
      R.globalAlpha = 1;
    };

    /* ---------------- card physics, tilt, magnetic letters ---------------- */
    const stepCard = (now, dt) => {
      const pointer = s.mx !== null && !reduce;
      const rects =
        pointer || s.hot ? els.map((e) => e.getBoundingClientRect()) : null;
      const cr = pointer ? card.getBoundingClientRect() : null;

      if (s.phase === "wait") {
        s.y = y0;
        s.x = 0;
        if (T >= T_RISE - 0.2) card.classList.add("ready");
        if (T >= T_RISE) s.phase = "rise";
      } else if (s.phase === "rise") {
        const p = clamp((T - T_RISE) / D_RISE, 0, 1),
          prev = s.y;
        s.y = y0 * (1 - easeBack(p));
        s.rv = (s.y - prev) / dt;
        lipA = 1;
        card.classList.add("wet");
        const up = Math.max(0, -s.rv);
        for (let n = up * 0.6 * dt; n > 0; n--)
          if (rnd() < Math.min(1, n) && parts.length < 140) {
            const side = rnd() < 0.5 ? -1 : 1;
            parts.push({
              x: pcx + side * (cw / 2 + rnd() * 6),
              y: pcy,
              vx: side * (1 + rnd() * 3.5),
              vy: -(2 + rnd() * 5),
              r: 1.5 + rnd() * 2.5,
              life: 1,
              g: 0.22,
            });
            parts.push({
              x: pcx + (rnd() - 0.5) * cw,
              y: pcy - 2,
              vx: (rnd() - 0.5) * 0.6,
              vy: -(0.5 + rnd() * 1.5),
              r: 1.2 + rnd() * 1.8,
              life: 1,
              g: 0.18,
            });
          }
        if (frameN % 5 === 0)
          ripples.push({
            x: pcx + (rnd() * 2 - 1) * (cw / 2 + 20),
            y: pcy + (rnd() - 0.5) * ry * 0.4,
            r: 2,
            max: 30 + rnd() * 50,
            a: 0.9,
          });
        if (p >= 1) {
          s.phase = "idle";
          s.y = 0;
          s.vx = s.vy = 0;
          stage.style.clipPath = "none";
          dripT = 3;
        }
      } else {
        lipA = Math.max(0, lipA - 0.02 * dt);
        if (dripT > 0) {
          dripT -= dt / 60;
          if (rnd() < 0.18 * dt && parts.length < 140)
            parts.push({
              x: pcx + s.x + (rnd() - 0.5) * cw * 0.8,
              y: oy + PH / 2 + ch / 2 + s.y,
              vx: 0,
              vy: 0.5,
              r: 1.8,
              life: 1,
              g: 0.25,
            });
        } else card.classList.remove("wet");
        if (rnd() < 0.05 * dt)
          ripples.push({
            x: clamp(
              pcx + s.x + (rnd() - 0.5) * cw,
              pcx - rx * 0.8,
              pcx + rx * 0.8,
            ),
            y: pcy + (rnd() * 2 - 1) * ry * 0.5,
            r: 2,
            max: 30 + rnd() * 40,
            a: 0.8,
          });
        if (!s.drag) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          const f = Math.pow(0.92, dt);
          s.vx *= f;
          s.vy *= f;
          if (s.x > s.bx) {
            s.x = s.bx;
            s.vx *= -0.4;
          } else if (s.x < -s.bx) {
            s.x = -s.bx;
            s.vx *= -0.4;
          }
          if (s.y > s.by) {
            s.y = s.by;
            s.vy *= -0.4;
          } else if (s.y < -s.by) {
            s.y = -s.by;
            s.vy *= -0.4;
          }
          if (Math.abs(s.vx) < 0.02) s.vx = 0;
          if (Math.abs(s.vy) < 0.02) s.vy = 0;
        }
      }
      s.apply(now);

      let tgx = 0,
        tgy = 0,
        gx = 50,
        gy = 30,
        over = false;
      if (
        cr &&
        s.mx >= cr.left &&
        s.mx <= cr.right &&
        s.my >= cr.top &&
        s.my <= cr.bottom
      ) {
        const nx = (s.mx - cr.left) / cr.width - 0.5,
          ny = (s.my - cr.top) / cr.height - 0.5;
        tgx = nx * 14;
        tgy = -ny * 10;
        gx = (nx + 0.5) * 100;
        gy = (ny + 0.5) * 100;
        over = true;
      }
      s.tx += (tgx - s.tx) * 0.12;
      s.ty += (tgy - s.ty) * 0.12;
      face.style.transform = `perspective(900px) rotateY(${s.tx}deg) rotateX(${s.ty}deg)`;
      face.style.setProperty("--gx", `${gx}%`);
      face.style.setProperty("--gy", `${gy}%`);
      face.style.setProperty("--ga", over ? 1 : 0);

      if (rects) {
        let hot = false;
        const out = els.map((_, i) => {
          const r = rects[i],
            q = cur[i];
          const cx = r.left + r.width / 2 - q[0],
            cy = r.top + r.height / 2 - q[1];
          let tx = 0,
            ty = 0,
            ts = 1;
          if (pointer) {
            const dx = s.mx - cx,
              dy = s.my - cy,
              d = Math.hypot(dx, dy) || 1;
            if (d < 110) {
              const f = 1 - d / 110;
              tx = (dx / d) * f * 16;
              ty = (dy / d) * f * 16;
              ts = 1 + f * 0.5;
            }
          }
          q[0] += (tx - q[0]) * 0.2;
          q[1] += (ty - q[1]) * 0.2;
          q[2] += (ts - q[2]) * 0.2;
          if (
            Math.abs(q[0]) > 0.05 ||
            Math.abs(q[1]) > 0.05 ||
            Math.abs(q[2] - 1) > 0.005
          )
            hot = true;
          return q;
        });
        els.forEach((e, i) => {
          e.style.transform = `translate(${out[i][0]}px,${out[i][1]}px) scale(${out[i][2]})`;
        });
        s.hot = hot;
      }
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      T += dt / 60;
      frameN++;
      wind =
        0.2 +
        0.12 * Math.sin(now * 0.0003) +
        0.1 * Math.sin(now * 0.0011 + 1) +
        F.burst * 0.4;
      F.next -= dt / 60;
      if (!F.on && F.next < 0) {
        F.on = true;
        F.t = 0;
        F.pulses = [
          { t: 0, i: 1 },
          { t: 0.1, i: 0.6 },
          { t: 0.28, i: 0.9 },
        ];
      }
      if (F.on) {
        F.t += dt / 60;
        for (const p of F.pulses)
          if (!p.done && F.t >= p.t) {
            p.done = true;
            F.flash = Math.max(F.flash, p.i);
            if (!F.bolt) {
              const pts = [];
              let x = rnd() * W,
                y = 0;
              while (y < hz * 0.85) {
                pts.push([x, y]);
                x += (rnd() - 0.5) * 50;
                y += 14 + rnd() * 22;
              }
              F.bolt = pts;
            }
          }
        if (F.pulses.every((p) => p.done) && F.flash < 0.02) {
          F.on = false;
          F.bolt = null;
          F.next = 5 + rnd() * 9;
        }
      }
      F.flash *= Math.pow(0.88, dt);
      F.nextBurst -= dt / 60;
      if (F.nextBurst < 0) {
        F.burstT = rainLevel() > 0.5 ? 3.5 + rnd() * 2.5 : 0;
        F.nextBurst = 14 + rnd() * 14;
      }
      F.burstT -= dt / 60;
      F.burst += ((F.burstT > 0 ? 1 : 0) - F.burst) * 0.03 * dt;
      const rr = root.getBoundingClientRect();
      ox = rr.left;
      oy = rr.top;
      pcx = ox + PW / 2;
      pcy = oy + pcyL;
      stepCard(now, dt);
      drawBack(now, dt);
      drawFront(now, dt);
      drawRain(dt);
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e) => {
      s.mx = e.clientX;
      s.my = e.clientY;
    };
    const onLeave = () => {
      s.mx = s.my = null;
    };

    build();
    if (reduce) {
      T = 99;
      card.classList.add("ready");
    }
    card.classList.add("live");
    const ro = new ResizeObserver(() => {
      build();
      if (reduce) {
        drawBack(performance.now(), 1);
        drawFront(0, 1);
        drawRain(1);
      }
    });
    ro.observe(root);
    window.addEventListener("resize", build);
    if (reduce) {
      drawBack(performance.now(), 1);
      drawFront(0, 1);
      drawRain(1);
    } else {
      raf = requestAnimationFrame(frame);
      window.addEventListener("pointermove", onMove);
      document.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      rc.remove();
      bc.remove();
      if (host) host.style.isolation = prevIso;
      cleared.forEach(([el, v, pr]) =>
        v
          ? el.style.setProperty("background", v, pr)
          : el.style.removeProperty("background"),
      );
      window.removeEventListener("resize", build);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      s.cleanup?.();
      s.apply = null;
    };
  }, []);

  /* Drag in any direction; window listeners keep working when the pointer leaves the card */
  const down = (e) => {
    const s = st.current;
    if (
      s.phase !== "idle" ||
      e.target.closest("button") ||
      e.pointerType === "touch" || /* finger swipe scrolls the page */
      (e.pointerType === "mouse" && e.button !== 0)
    )
      return;
    e.preventDefault();
    const el = e.currentTarget;
    s.drag = true;
    s.ox = e.clientX - s.x;
    s.oy = e.clientY - s.y;
    s.lt = performance.now();
    s.vx = s.vy = 0;
    el.classList.add("dragging");
    const move = (ev) => {
      const nx = clamp(ev.clientX - s.ox, -s.bx, s.bx),
        ny = clamp(ev.clientY - s.oy, -s.by, s.by);
      const now = performance.now(),
        dt = Math.max((now - s.lt) / 16.67, 0.5);
      s.vx = clamp(((nx - s.x) / dt) * 0.6 + s.vx * 0.4, -40, 40);
      s.vy = clamp(((ny - s.y) / dt) * 0.6 + s.vy * 0.4, -40, 40);
      s.x = nx;
      s.y = ny;
      s.lt = now;
      s.apply?.(now);
    };
    const up = () => {
      s.drag = false;
      el.classList.remove("dragging");
      s.cleanup = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    s.cleanup = up;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const heading = "MY NEXT FRONTIER";
  const role = "FUTURE AIML ENGINEER";

  return (
    <main ref={rootRef} className="mars-page mars-hanging-page">
      <nav className="mars-controls" aria-label="Page controls">
        <button type="button" onClick={onClose}>
          ← Solar System
        </button>
        <button type="button" onClick={onReplay}>
          ↻ Replay
        </button>
        <button type="button" onClick={() => onWarp?.(prevId)}>
          ◀ Previous
        </button>
        <button type="button" onClick={() => onWarp?.(nextId)}>
          Next ▶
        </button>
        {tour?.active && (
          <button type="button" onClick={onStopTour}>
            Stop tour ({tour.index + 1}/{tour.total})
          </button>
        )}
      </nav>

      <div ref={stageRef} className="ap-stage">
        <article
          ref={cardRef}
          className="hc-card"
          aria-label="Future mission and career roadmap"
          onPointerDown={down}
        >
          <div ref={faceRef} className="hc-face">
            <div className="hc-top">
              <div className="hc-emblem" aria-hidden="true">
                <span>M</span>
              </div>
              <div className="hc-id">
                <MagText
                  className="hc-label"
                  text="MARS · FUTURE MISSION 001"
                  delay={0.3}
                />
                <MagText
                  as="h1"
                  className="hc-company"
                  text={heading}
                  delay={0.6}
                />
              </div>
              <span className="hc-stamp">
                <MagText text="FUTURE GOAL" delay={2.2} />
                <MagText className="hc-yr" text="2028" delay={2.4} />
              </span>
            </div>

            <p className="hc-role" aria-label={role}>
              <span className="rl rl-base" aria-hidden="true">
                <MagText text={role} delay={1.2} />
              </span>
              <span className="rl rl-inv" aria-hidden="true">
                <MagText text={role} delay={1.2} />
              </span>
            </p>

            <div className="hc-time">
              <div>
                <MagText className="hc-k" text="INSTITUTION" delay={1.6} />
                <MagText className="hc-v" text="TIT Excellence" delay={1.7} />
              </div>
              <div className="hc-line">
                <span>
                  <MagText text="B.Tech CSE (AIML)" delay={1.9} />
                </span>
              </div>
              <div className="hc-end">
                <MagText className="hc-k" text="TARGET" delay={1.8} />
                <MagText className="hc-v" text="2028" delay={1.9} />
              </div>
            </div>

            <dl className="hc-tiles">
              <div>
                <dt>
                  <MagText text="IDENTITY" delay={2.1} />
                </dt>
                <dd>
                  <MagText text="MD SHAHID RAZA" delay={2.2} />
                </dd>
              </div>
              <div>
                <dt>
                  <MagText text="CAREER DIRECTION" delay={2.2} />
                </dt>
                <dd className="ok">
                  <i /> <MagText text="AI ENGINEER | FDE" delay={2.3} />
                </dd>
              </div>
            </dl>

            <div className="hc-foot">
              <div>
                <MagText
                  className="hc-k2"
                  text="MY VISION · MY AMBITION · MY NEXT FRONTIER"
                  delay={2.4}
                />
                <MagText
                  as="p"
                  className="hc-edu"
                  text="Learning today. Engineering tomorrow. Building the future with AI."
                  delay={2.5}
                />
              </div>

              <div
                className="hc-missions"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <div className="hc-mission-tabs" role="tablist" aria-label="Future missions">
                  {MISSIONS.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === missionIndex}
                      className={`hc-mtab ${idx === missionIndex ? "is-active" : ""}`}
                      onClick={() => setMissionIndex(idx)}
                    >
                      {m.id}
                    </button>
                  ))}
                </div>

                <div className="hc-mission-box" role="tabpanel">
                  <p className="hc-mission-title">
                    MISSION {mission.id} — {mission.title}
                  </p>
                  <p className="hc-mission-obj">{mission.objective}</p>
                  <ul className="hc-mission-goals">
                    {mission.goals.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                  <p className="hc-mission-stmt">“{mission.statement}”</p>
                  <p className="hc-mission-poem">{MARS_SHAYARI}</p>
                </div>
              </div>

              <button
                type="button"
                className="hc-btn"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setMissionIndex(nextMissionIndex)}
              >
                <span>
                  NEXT: MISSION {nextMission.id} — {nextMission.title}
                </span>{" "}
                <b>→</b>
              </button>
            </div>
            <div className="hc-glare" />
          </div>
        </article>
      </div>

      <canvas ref={frontRef} className="ap-cv ap-front" aria-hidden="true" />
      <p className="hc-hint">DRAG THE CARD TO EXPLORE</p>
    </main>
  );
}

export default MarsPage;