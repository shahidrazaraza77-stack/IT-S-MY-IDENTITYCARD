import { useEffect, useMemo, useRef, useState } from "react";
import { BODIES } from "../data/planetConfig";

import { THEMES } from "../data/planetThemes";
import "./PlanetInfoPanel.css";
import "./SunPage.css";
import VenusBook from "./VenusBook";
import "./EarthPage.css";
import EarthPage from "./EarthPage";
import MarsPage from "./MarsPage";
import Jupiter from "./Jupiter";
import Saturn from "./Saturn";
import Uranus from "./Uranus";
import Neptune from "./Neptune";
import {
  PLANET_INFO,
  PROFILE,
  TECH_CATEGORIES,
} from "../data/portfolioData";



import { createPortal } from "react-dom";

const delay = (i, step = 70) => ({
  animationDelay: `${i * step}ms`,
});

/* ---------- SMALL HELPERS ---------- */

/* ---------- TEXT SCRAMBLE / DECODE ---------- */

const SCRAMBLE_SET = "!<>-_\\/[]{}=+*^?#%&0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const randChar = () => SCRAMBLE_SET[(Math.random() * SCRAMBLE_SET.length) | 0];
const maskText = (s) =>
  Array.from(s).map((c) => (c === " " ? c : randChar())).join("");

/* Returns the text as it is at this moment of the decode:
   random symbols first, then each letter locks in left -> right. */
function useScramble(text, { startAt = 0, duration, active = true } = {}) {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [out, setOut] = useState(() => (reduce || !active ? text : maskText(text)));

  useEffect(() => {
    if (reduce || !active) {
      setOut(text);
      return undefined;
    }

    const chars = Array.from(text);
    const total = duration ?? Math.min(1800, 500 + chars.length * 40);
    const lockAt = chars.map((_, i) => (i / chars.length) * total + Math.random() * 300);
    let timer = 0;

    setOut(maskText(text));

    const t0 = setTimeout(() => {
      const t = performance.now();
      timer = setInterval(() => {
        const el = performance.now() - t;
        let done = true;
        const next = chars
          .map((c, i) => {
            if (c === " " || el >= lockAt[i]) return c;
            done = false;
            return randChar();
          })
          .join("");
        setOut(done ? text : next);
        if (done) clearInterval(timer);
      }, 40);
    }, startAt);

    return () => {
      clearTimeout(t0);
      clearInterval(timer);
    };
  }, [text, startAt, duration, active, reduce]);

  return out;
}

function ScrambleText({ text, startAt = 0, active = true, duration, className = "" }) {
  const shown = useScramble(text, { startAt, active, duration });
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

function Counter({ to, decimals = 0 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf;
    const start = performance.now();
    const duration = 1400;

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setValue(to * (1 - Math.pow(1 - p, 3)));

      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);

  return <>{value.toFixed(decimals)}</>;
}

function CopyButton({ value }) {
  const [state, setState] = useState("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("fail");
    }

    setTimeout(() => setState("idle"), 1800);
  };

  return (
    <button type="button" className="copy-btn" onClick={copy}>
      {state === "done"
        ? "Copied ✓"
        : state === "fail"
        ? "Press Ctrl+C"
        : "Copy"}
    </button>
  );
}

function Typewriter({ text, startDelay = 900, speed = 42 }) {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [count, setCount] = useState(reduce ? text.length : 0);

  useEffect(() => {
    if (reduce) return undefined;
    let timer;
    const t0 = setTimeout(() => {
      timer = setInterval(() => {
        setCount((c) => {
          if (c + 1 >= text.length) clearInterval(timer);
          return Math.min(c + 1, text.length);
        });
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(t0);
      clearInterval(timer);
    };
  }, [text, startDelay, speed, reduce]);

  return (
    <span aria-label={text}>
      <span aria-hidden="true" className={count < text.length ? "sun-type-caret" : ""}>
        {text.slice(0, count)}
        {count < text.length ? maskText(text.slice(count, count + 4)) : ""}
      </span>
    </span>
  );
}

/* Heading typewriter: letters one by one with a caret.
   The full text stays invisible so the space is reserved (no layout shift). */
function TitleTypewriter({ text, startDelay = 300, speed = 75 }) {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [count, setCount] = useState(reduce ? text.length : 0);

  useEffect(() => {
    if (reduce) {
      setCount(text.length);
      return undefined;
    }

    setCount(0);
    let timer;
    const t0 = setTimeout(() => {
      timer = setInterval(() => {
        setCount((c) => {
          if (c + 1 >= text.length) clearInterval(timer);
          return Math.min(c + 1, text.length);
        });
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(t0);
      clearInterval(timer);
    };
  }, [text, startDelay, speed, reduce]);

  return (
    <span className="tw-title" aria-label={text}>
      <span className="tw-ghost" aria-hidden="true">{text}</span>
      <span className="tw-live" aria-hidden="true">
        {text.slice(0, count)}
        <span className="tw-caret" />
      </span>
    </span>
  );
}

function HoverLetters({ text, className = "" }) {
  return (
    <span className={className}>
      {Array.from(text).map((char, index) => (
        <span
          className="sun-hover-letter"
          key={index}
          style={{ "--letter-index": index }}
          aria-hidden="true"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
      <span className="sr-only">{text}</span>
    </span>
  );
}

/* name: every letter is its own span so it can stretch on its own */
function StretchText({ text, startAt = 0 }) {
  const shown = useScramble(text, { startAt, duration: 800 });

  return (
    <span className="fx-elastic" aria-label={text}>
      {Array.from(shown).map((char, i) => (
        <span
          className="sun-stretch-letter"
          key={i}
          style={{ "--li": i }}
          aria-hidden="true"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

/* effect: "rot3d" (3D rotation letters) | "domino" (falling domino letters) */
function KineticText({
  text,
  className = "",
  mode = "letters",
  effect = "rot3d",
  startAt = 0,
  active = true,
}) {
  const shown = useScramble(text, { startAt, active });
  const cls = effect === "domino" ? "sun-domino" : "sun-rot3d";
  const charCls = effect === "domino" ? "sun-domino-char" : "sun-rot3d-char";

  if (mode === "words") {
    return (
      <span className={`sun-kinetic-text ${className}`} aria-label={text}>
        {shown.split(" ").map((word, i) => (
          <span className="sun-kinetic-word" key={i}>
            <span style={{ "--char-delay": `${i * 90}ms` }} aria-hidden="true">
              {word}
            </span>{" "}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className={`${cls} ${className}`} aria-label={text}>
      {Array.from(shown).map((char, i) => (
        <span
          className={charCls}
          key={i}
          style={{ "--char-delay": `${i * (effect === "domino" ? 70 : 45)}ms` }}
          aria-hidden="true"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

/* ---------- SUN: ember particles (burst from the centre, then drift) ---------- */

const EMBER_COLORS = ["255,179,92", "255,224,160", "255,130,50", "255,244,224"];

function SunEmbers() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let particles = [];

    const spawn = (burst) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? 5 + Math.random() * 11 : 0;
      return {
        x: burst ? w * 0.5 : Math.random() * w,
        y: burst ? h * 0.45 : Math.random() * h,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        // gentle ambient drift (mostly upward, like rising embers)
        dx: (Math.random() - 0.5) * 0.25,
        dy: -(0.12 + Math.random() * 0.4),
        r: 0.6 + Math.random() * 2.2,
        c: EMBER_COLORS[(Math.random() * EMBER_COLORS.length) | 0],
        a: 0.35 + Math.random() * 0.6,
        tw: 0.6 + Math.random() * 1.8,
        ph: Math.random() * Math.PI * 2,
      };
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = reduce ? 0 : Math.min(130, Math.max(50, Math.round((w * h) / 14000)));
    particles = Array.from({ length: count }, () => spawn(true));

    const frame = (now) => {
      const dt = Math.min((now - last) / 16.67, 2.5);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        // burst velocity fades into the slow drift
        p.vx += (p.dx - p.vx) * 0.025 * dt;
        p.vy += (p.dy - p.vy) * 0.025 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) {
          // recycle as a calm ambient ember from the bottom
          particles[i] = { ...spawn(false), y: h + 10 };
          continue;
        }

        const alpha = p.a * (0.55 + 0.45 * Math.sin(t * p.tw + p.ph));
        ctx.fillStyle = `rgba(${p.c}, ${alpha * 0.18})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${p.c}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(frame);
    };

    if (!reduce) raf = requestAnimationFrame(frame);

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="sun-embers" aria-hidden="true" />;
}

/* ---------- SUN: CINEMATIC WELCOME ---------- */

const PORTRAIT_SRC = "/images/shahid-portrait.jpg";

/* where each planet "flies in" from (px offset from its final position) */
const FLY_FROM = [
  ["-140px", "-220px"],
  ["90px", "-260px"],
  ["-60px", "-200px"],
  ["150px", "-240px"],
  ["-110px", "-210px"],
  ["60px", "-270px"],
  ["-150px", "-230px"],
  ["110px", "-250px"],
];

/* ms when line k of card i appears — mirrors --stride 1.5s, --draw 1.1s, --step .16s in the CSS */
const cardAt = (i, k) =>
  (i * 1.5 + (0.85 + (i % 4) * 0.1) + 1.1) * 1000 + k * 160;

const rise = (seconds) => ({ "--d": `${seconds}s` });

function SunView({ info, onWarp }) {
  const gridRef = useRef(null);
  const stageRef = useRef(null);
  const [live, setLive] = useState(false);

  /* cursor on the photo -> whole page turns black & white */
  const setMono = (on) =>
    stageRef.current?.closest(".info-screen")?.classList.toggle("is-mono", on);

  useEffect(() => {
    const screen = stageRef.current?.closest(".info-screen");
    return () => screen?.classList.remove("is-mono");
  }, []);

  /* keyboard shortcuts: 1-8 jump to a planet */
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const n = Number(e.key);
      if (n >= 1 && n <= info.legend.length) onWarp(info.legend[n - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [info.legend, onWarp]);

  /* card tilt + cursor spotlight (mouse only) */
  const onCardMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - py) * 10).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };

  const onCardLeave = (e) => {
    e.currentTarget.style.removeProperty("--rx");
    e.currentTarget.style.removeProperty("--ry");
  };

  /* One observer: start the planet sequence once, when the grid scrolls into view.
     Remounting SunView (Replay) resets `live` and creates a fresh observer. */
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setLive(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLive(true);
          observer.disconnect();
        }
      },
      {
        root: grid.closest(".info-content"),
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.1,
      }
    );

    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sun-universe">
      {/* LEFT: PORTRAIT (hover = pencil sketch) */}

      <div className="sun-portrait-side">
        <div className="sun-portrait-glow" />

        <div
          className="sun-portrait-stage"
          ref={stageRef}
          onPointerEnter={() => setMono(true)}
          onPointerLeave={() => setMono(false)}
          onFocus={() => setMono(true)}
          onBlur={() => setMono(false)}
          tabIndex={0}
          aria-label={`${PROFILE.name} — hover or focus to see a pencil sketch`}
        >
          <img
            className="sun-photo sun-photo-base"
            src={PORTRAIT_SRC}
            alt={PROFILE.name}
            draggable={false}
          />

          <div className="sun-sketch" aria-hidden="true">
            <img
              className="sun-photo sun-sketch-gray"
              src={PORTRAIT_SRC}
              alt=""
              draggable={false}
            />
            <img
              className="sun-photo sun-sketch-lines"
              src={PORTRAIT_SRC}
              alt=""
              draggable={false}
            />
          </div>
        </div>

        <div className="sun-portrait-overlay" />

        <span className="sun-portrait-label"></span>
      </div>

      {/* RIGHT: PROFILE */}

      <div className="sun-profile-side">
        <div className="sun-profile-content">
          <span className="sun-welcome sun-rise" style={rise(0.3)}>
            <KineticText text="Welcome to Shahid's Digital Universe" startAt={500} />
          </span>

          <div className="sun-name-reveal sun-rise" style={rise(0.6)}>
            <StretchText text="MD SHAHID RAZA" startAt={700} />
          </div>

          <h2 className="sun-role-reveal sun-rise" style={rise(0.8)}>
            <Typewriter text={PROFILE.title} />
          </h2>

          <p className="sun-location sun-rise" style={rise(0.95)}>
            ◉ <ScrambleText text={PROFILE.location} startAt={1000} />
          </p>

          <p className="sun-intro-reveal sun-rise" style={rise(1.1)}>
            <KineticText text={info.intro} mode="words" startAt={1150} />
          </p>

          <div className="sun-stat-grid">
            {info.stats.map((stat, index) => (
              <div
                className="sun-stat-card"
                key={stat.label}
                style={{ "--item-index": index }}
              >
                <strong style={stat.isText ? { fontSize: "clamp(15px, 1.35vw, 19px)", lineHeight: 1.3 } : undefined}>
                  {typeof stat.value === "number" ? (
                    <>
                      <Counter to={stat.value} decimals={stat.decimals || 0} />
                      {stat.suffix || ""}
                    </>
                  ) : (
                    <ScrambleText text={String(stat.value)} startAt={1250 + index * 130} />
                  )}
                </strong>

                <span>
                  <ScrambleText text={stat.label} startAt={1300 + index * 130} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FULL-WIDTH PLANET SHOWCASE */}

      <section className={`sun-explore ${live ? "is-live" : ""}`}>
        <div className="sun-section-heading">
          <span></span>
          <h2>
            <KineticText text="Explore My Universe" active={live} />
          </h2>
          <span></span>
        </div>

        <p className="sun-section-subtitle">
          <ScrambleText text="Eight planets · Eight chapters of my journey" active={live} />
        </p>

        <div className="sun-planet-grid" ref={gridRef}>
          {info.legend.map((planet, index) => {
            const body = BODIES.find((item) => item.id === planet.id);
            const [fx, fy] = FLY_FROM[index % FLY_FROM.length];
            const texture = body?.texture;

            return (
              <button
                type="button"
                key={planet.id}
                className={`sun-planet-card sun-card-${planet.id}`}
                style={{
                  "--i": index,
                  "--move": `${(0.85 + (index % 4) * 0.1).toFixed(2)}s`,
                  "--fx": fx,
                  "--fy": fy,
                  "--planet-color": THEMES[planet.id]?.accent || body?.color,
                  ...(texture ? { "--planet-texture": `url("${texture}")` } : {}),
                }}
                onClick={() => onWarp(planet.id)}
                onPointerMove={onCardMove}
                onPointerLeave={onCardLeave}
                aria-keyshortcuts={String(index + 1)}
              >
                <span className="sun-planet-orb" aria-hidden="true">
                  <span className="sun-planet-body">
                    {planet.id === "saturn" && (
                      <span className="sun-planet-ring sun-ring-back" />
                    )}
                    <span className="sun-planet-core" />
                    {planet.id === "saturn" && (
                      <span className="sun-planet-ring sun-ring-front" />
                    )}
                  </span>
                </span>

                <span className="sun-planet-num">
                  <ScrambleText
                    text={`PLANET ${String(index + 1).padStart(2, "0")}`}
                    startAt={cardAt(index, 0)}
                    active={live}
                  />
                </span>

                <strong className="sun-planet-name">
                  <KineticText
                    text={planet.name}
                    effect="domino"
                    startAt={cardAt(index, 1)}
                    active={live}
                  />
                </strong>

                <span className="sun-planet-cat">
                  <ScrambleText
                    text={String(planet.stores || body?.category || "")}
                    startAt={cardAt(index, 2)}
                    active={live}
                  />
                </span>

                {planet.description && (
                  <span className="sun-planet-desc">
                    <ScrambleText
                      text={planet.description}
                      startAt={cardAt(index, 3)}
                      active={live}
                    />
                  </span>
                )}

                <span className="sun-planet-arrow">
                  <ScrambleText text="EXPLORE ↗" startAt={cardAt(index, 4)} active={live} />
                </span>
              </button>
            );
          })}
        </div>

        <p className="sun-footer-text">
          <ScrambleText
            text="SELECT A PLANET TO DISCOVER MORE · OR PRESS 1–8"
            startAt={14400}
            active={live}
          />
        </p>
      </section>
    </div>
  );
}

/* ---------- MERCURY: skill logos + cursor ripples ---------- */

const DEVICON = (slug) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${slug}/${slug}-original.svg`;

const SIMPLEICON = (slug, color) =>
  `https://cdn.simpleicons.org/${slug}/${color}`;

/* [match, icon url or devicon slug, short label / custom SVG key, dark icon needs inverting] */
const SKILL_ICON_MAP = [
  [/^python/i, DEVICON("python"), "PY"],
  [/^c\+\+/i, DEVICON("cplusplus"), "C++"],
  [/^sql$/i, null, "SQL"],
  [/^javascript/i, DEVICON("javascript"), "JS"],
  [/^html/i, DEVICON("html5"), "H5"],
  [/^css/i, DEVICON("css3"), "C3"],
  [/^react/i, DEVICON("react"), "Re"],
  [/^vite/i, DEVICON("vitejs"), "Vi"],
  [/^tailwind/i, DEVICON("tailwindcss"), "Tw"],
  [/^fastapi/i, DEVICON("fastapi"), "FA"],
  [/^node/i, DEVICON("nodejs"), "No"],
  [/^express/i, DEVICON("express"), "Ex", true],
  [/^rest/i, null, "API"],
  [/^ai-powered/i, null, "AIW"],
  [/^ai-assisted/i, null, "AIC"],
  [/^scikit/i, DEVICON("scikitlearn"), "SK"],
  [/^xgboost/i, null, "XG"],
  [/^shap/i, null, "SH"],
  [/^feature/i, null, "FE"],
  [/^model/i, null, "ME"],
  [/^neural/i, null, "NN"],
  [/^deep/i, null, "DL"],
  [/^pytorch/i, DEVICON("pytorch"), "PT"],
  [/^large language/i, null, "LLM"],
  [/^retrieval/i, null, "RAG"],
  [/^langchain/i, SIMPLEICON("langchain", "2dd4bf"), "LC"],
  [/^langgraph/i, SIMPLEICON("langgraph", "60a5fa"), "LG"],
  [/^gemini/i, SIMPLEICON("googlegemini", "8E75B2"), "Gm"],
  [/^groq/i, null, "Gq"],
  [/^ai agents/i, null, "AI"],
  [/^agentic workflows/i, null, "AW"],
  [/^tool calling/i, null, "TC"],
  [/^multi-agent/i, null, "MA"],
  [/^supabase/i, DEVICON("supabase"), "Sb"],
  [/^mongo/i, DEVICON("mongodb"), "Mo"],
  [/^chromadb/i, null, "DB"],
  [/^docker/i, DEVICON("docker"), "Dk"],
  [/^mlflow/i, SIMPLEICON("mlflow", "0194E2"), "ML"],
  [/^git$/i, DEVICON("git"), "Git"],
  [/^streamlit/i, DEVICON("streamlit"), "St"],
  [/^postman/i, DEVICON("postman"), "Pm"],
];

const CUSTOM_SKILL_SVGS = {
  SQL: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" fill="#38bdf8" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="1.7" />
      <path d="M4.5 5.5v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.5" stroke="#38bdf8" strokeWidth="1.7" />
      <path d="M4.5 12v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V12" stroke="#38bdf8" strokeWidth="1.7" />
    </svg>
  ),
  API: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 8l-4 4 4 4M17 8l4 4-4 4" stroke="#f59e0b" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.5 5.5l-3 13" stroke="#fbbf24" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  ),
  XG: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3l6.5 6.5h-4L19 16h-4.5v5h-5v-5H5l4.5-6.5h-4L12 3z" fill="#10b981" fillOpacity="0.25" stroke="#10b981" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  ),
  SH: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="13" width="4" height="7" rx="1" fill="#a855f7" />
      <rect x="10" y="5" width="4" height="15" rx="1" fill="#c084fc" />
      <rect x="16.5" y="9" width="4" height="11" rx="1" fill="#7e22ce" />
    </svg>
  ),
  FE: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" stroke="#fb923c" strokeWidth="1.8" />
      <path d="M12 3.5v2.2M12 18.3v2.2M4.6 7.8l1.9 1.1M17.5 15.1l1.9 1.1M4.6 16.2l1.9-1.1M17.5 8.9l1.9-1.1" stroke="#fb923c" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  ME: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="#22d3ee" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="4.5" stroke="#67e8f9" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="1.8" fill="#22d3ee" />
    </svg>
  ),
  NN: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l6 6m-6 6l6-6m0-6l6 6m-6 6l6-6M6 6l6-6m0 12l6 6" stroke="#f472b6" strokeWidth="1.3" strokeOpacity="0.7" />
      <circle cx="5.5" cy="6" r="2" fill="#ec4899" />
      <circle cx="5.5" cy="18" r="2" fill="#ec4899" />
      <circle cx="12" cy="6" r="2" fill="#f472b6" />
      <circle cx="12" cy="12" r="2" fill="#f472b6" />
      <circle cx="12" cy="18" r="2" fill="#f472b6" />
      <circle cx="18.5" cy="12" r="2.2" fill="#fbcfe8" />
    </svg>
  ),
  DL: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3L3.5 7.5 12 12l8.5-4.5L12 3z" fill="#8b5cf6" fillOpacity="0.35" stroke="#a78bfa" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M3.5 12L12 16.5l8.5-4.5" stroke="#8b5cf6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3.5 16.5L12 21l8.5-4.5" stroke="#7c3aed" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  LLM: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3l2.1 5.6L19.5 11l-5.4 2.4L12 19l-2.1-5.6L4.5 11l5.4-2.4L12 3z" fill="#facc15" fillOpacity="0.28" stroke="#facc15" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="18.5" cy="5.5" r="1.3" fill="#fde047" />
    </svg>
  ),
  RAG: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="9" height="12" rx="1.6" stroke="#34d399" strokeWidth="1.6" fill="#34d399" fillOpacity="0.18" />
      <path d="M6.5 8h4M6.5 11h3" stroke="#6ee7b7" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16.5" cy="15.5" r="3.5" stroke="#34d399" strokeWidth="1.6" />
      <path d="M19 18l2 2" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  LC: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9.5 14.5l-1.8 1.8a3.2 3.2 0 01-4.5-4.5l2.8-2.8a3.2 3.2 0 014.5 0" stroke="#2dd4bf" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M14.5 9.5l1.8-1.8a3.2 3.2 0 014.5 4.5l-2.8 2.8a3.2 3.2 0 01-4.5 0" stroke="#5eead4" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M9 15l6-6" stroke="#2dd4bf" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  LG: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 7h10v10H7z" stroke="#60a5fa" strokeWidth="1.4" strokeDasharray="2.5 2" />
      <circle cx="7" cy="7" r="2.4" fill="#3b82f6" />
      <circle cx="17" cy="7" r="2.4" fill="#60a5fa" />
      <circle cx="17" cy="17" r="2.4" fill="#93c5fd" />
      <circle cx="7" cy="17" r="2.4" fill="#3b82f6" />
    </svg>
  ),
  Gm: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.5C12 8.2 15.8 12 21.5 12 15.8 12 12 15.8 12 21.5 12 15.8 8.2 12 2.5 12 8.2 12 12 8.2 12 2.5z" fill="#60a5fa" stroke="#a78bfa" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  ),
  Gq: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M13 3L5.5 13h6L10.5 21 18.5 11h-6L13 3z" fill="#f97316" fillOpacity="0.3" stroke="#fb923c" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  ),
  AI: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="7" width="14" height="11" rx="3" stroke="#38bdf8" strokeWidth="1.7" fill="#38bdf8" fillOpacity="0.16" />
      <circle cx="9.5" cy="12" r="1.4" fill="#7dd3fc" />
      <circle cx="14.5" cy="12" r="1.4" fill="#7dd3fc" />
      <path d="M12 3.5v3.5M9.5 15.5h5" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  DB: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="12" r="5" fill="#f43f5e" fillOpacity="0.55" />
      <circle cx="15" cy="12" r="5" fill="#38bdf8" fillOpacity="0.55" />
      <circle cx="12" cy="8.5" r="4.5" fill="#fbbf24" fillOpacity="0.55" />
    </svg>
  ),
  AIW: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="#38bdf8" strokeWidth="1.6" />
      <path d="M3.8 12h16.4M12 3.5c2.4 2.6 2.4 14.4 0 17M12 3.5c-2.4 2.6-2.4 14.4 0 17" stroke="#38bdf8" strokeWidth="1.4" />
      <circle cx="17.5" cy="6.5" r="2.2" fill="#facc15" />
    </svg>
  ),
  AIC: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 7l-4.5 5L8 17M16 7l4.5 5L16 17" stroke="#a78bfa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 5.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5z" fill="#facc15" />
    </svg>
  ),
  AW: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="4.5" width="6" height="5" rx="1.2" stroke="#38bdf8" strokeWidth="1.6" />
      <rect x="14.5" y="4.5" width="6" height="5" rx="1.2" stroke="#34d399" strokeWidth="1.6" />
      <rect x="9" y="14.5" width="6" height="5" rx="1.2" stroke="#a78bfa" strokeWidth="1.6" />
      <path d="M9.5 7h5M6.5 9.5l4 5M17.5 9.5l-4 5" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  TC: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.1-3.1a5 5 0 01-6.9 6.9l-6.4 6.4a1.8 1.8 0 01-2.5-2.5l6.4-6.4a5 5 0 016.9-6.9l-3.6 2.6z" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  MA: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="6.5" r="2.5" stroke="#38bdf8" strokeWidth="1.6" fill="#38bdf8" fillOpacity="0.2" />
      <circle cx="6" cy="17" r="2.5" stroke="#a78bfa" strokeWidth="1.6" fill="#a78bfa" fillOpacity="0.2" />
      <circle cx="18" cy="17" r="2.5" stroke="#34d399" strokeWidth="1.6" fill="#34d399" fillOpacity="0.2" />
      <path d="M10.5 8.8l-3.2 5.8M13.5 8.8l3.2 5.8M8.5 17h7" stroke="#94a3b8" strokeWidth="1.4" />
    </svg>
  ),
  ML: (
    <svg className="t-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 16c2.5-6 5-9 8-9s5.5 3 8 9" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" />
      <circle cx="4" cy="16" r="2" fill="#38bdf8" />
      <circle cx="12" cy="7" r="2" fill="#7dd3fc" />
      <circle cx="20" cy="16" r="2" fill="#0ea5e9" />
    </svg>
  ),
};

function skillIcon(name) {
  const hit = SKILL_ICON_MAP.find(([re]) => re.test(name));
  if (!hit) return { name, src: null, short: name.slice(0, 2), dark: false };
  const [, src, short, dark] = hit;
  return { name, src: src || null, short, dark: !!dark };
}

/* Logo that sits in front of every skill name in the terminal */
function SkillIcon({ name }) {
  const d = useMemo(() => skillIcon(name), [name]);
  const [failed, setFailed] = useState(false);

  if ((!d.src || failed) && CUSTOM_SKILL_SVGS[d.short]) {
    return CUSTOM_SKILL_SVGS[d.short];
  }

  if (!d.src || failed) {
    return (
      <span className="t-ico t-ico-text" aria-hidden="true">
        {d.short}
      </span>
    );
  }

  return (
    <img
      className={`t-ico ${d.dark ? "is-dark" : ""}`}
      src={d.src}
      alt=""
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

/* Wherever the cursor moves, soft water ripples spread across the background.
   They sit behind the content, so everything stays readable. */
function RippleTrail() {
  const anchor = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const screen = anchor.current?.closest(".info-screen");
    if (!screen || reduce) return undefined;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none";

    /* sit right after the background, and lift the content above the ripples */
    const layout = screen.querySelector(".info-layout");
    const liftLayout = layout && getComputedStyle(layout).position === "static";
    if (layout) {
      screen.insertBefore(canvas, layout);
      if (liftLayout) {
        layout.style.position = "relative";
        layout.style.zIndex = "1";
      }
    } else {
      screen.appendChild(canvas);
    }

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rgb = getComputedStyle(screen).getPropertyValue("--rgb").trim() || "255, 255, 255";

    const DUR = 1600; // ms one ring takes to spread and vanish
    const RINGS = 3; // rings per ripple
    const GAP = 150; // ms between rings
    const MAX_R = 95; // px
    const ripples = [];
    let w = 0;
    let h = 0;
    let raf = 0;

    const resize = () => {
      const r = screen.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const frame = (now) => {
      ctx.clearRect(0, 0, w, h);

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        const age = now - rp.born;

        if (age > DUR + GAP * RINGS) {
          ripples.splice(i, 1);
          continue;
        }

        for (let k = 0; k < RINGS; k += 1) {
          const t = age - k * GAP;
          if (t < 0 || t > DUR) continue;

          const p = t / DUR;
          const ease = 1 - Math.pow(1 - p, 3); // fast start, gentle finish
          const r = 6 + ease * (MAX_R - k * 16);
          const fade = (1 - p) * (1 - p);

          if (k === 0) {
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${0.06 * fade})`;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
          ctx.lineWidth = 0.6 + 2 * (1 - p);
          ctx.strokeStyle = `rgba(${rgb}, ${(0.55 - k * 0.14) * fade})`;
          ctx.stroke();

          /* thin bright edge on the leading ring only */
          if (k === 0) {
            ctx.lineWidth = 0.7;
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 * fade})`;
            ctx.stroke();
          }
        }
      }

      if (ripples.length) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
        ctx.clearRect(0, 0, w, h);
      }
    };

    let lastX = -999;
    let lastY = -999;
    let lastT = 0;

    const onMove = (e) => {
      const now = performance.now();
      const r = screen.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (Math.hypot(x - lastX, y - lastY) < 45 || now - lastT < 30) return;
      lastX = x;
      lastY = y;
      lastT = now;

      ripples.push({ x, y, born: now });
      if (ripples.length > 14) ripples.shift();
      if (!raf) raf = requestAnimationFrame(frame);
    };

    screen.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      screen.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      canvas.remove();
      if (layout && liftLayout) {
        layout.style.position = "";
        layout.style.zIndex = "";
      }
    };
  }, []);

  return <span ref={anchor} hidden />;
}

/* ---------- MERCURY: TERMINAL ---------- */

/* stagger index -> CSS variable (the CSS turns it into a delay) */
const k = (n) => ({ "--k": n });

function MercuryView({ info }) {
  const stageRef = useRef(null);
  const termRef = useRef(null);

 const groups = TECH_CATEGORIES.filter(
  (c) => c.name !== "Core Concepts"
);

  /* measure the real box so the arrows match its width / height exactly */
  useEffect(() => {
    const stage = stageRef.current;
    const term = termRef.current;
    if (!stage || !term) return undefined;

    const measure = () => {
      stage.style.setProperty("--bl", `${term.offsetLeft}px`);
      stage.style.setProperty("--bt", `${term.offsetTop}px`);
      stage.style.setProperty("--bw", `${term.offsetWidth}px`);
      stage.style.setProperty("--bh", `${term.offsetHeight}px`);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(term);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      <RippleTrail />

      <div className="mx-stage" ref={stageRef}>
        {/* two arrows overlap on the bottom border; one sweeps like a clock hand */}
        <div className="mx-arrows" aria-hidden="true">
          <span className="mx-arm mx-arm-a" />
          <span className="mx-arm mx-arm-b" />
          <span className="mx-pivot" />
          {/* live angle readout: 0° -> 90°, then hides */}
          <span className="mx-deg" />
        </div>

        <div className="term" ref={termRef}>
          <div className="term-bar">
            <i />
            <i />
            <i />
            <span></span>
          </div>

          <div className="term-body">
            <p className="t-cmd" style={k(0)}>$ load --all-skills</p>

            <p className="t-out" style={k(1)}>
              &gt; Loading AIML Engineering toolkit... ({info.skills.length} modules)
            </p>

            <p className="t-out" style={k(2)}>
              &gt; Programming, Web Development, Machine Learning, Deep Learning and Generative AI modules loaded successfully.
            </p>

            {groups.map((g, gi) => (
              <div className="t-group" key={g.name}>
                <p className="t-cmd" style={k(3 + gi * 6)}>
                  $ ls {g.name.toLowerCase()}/
                </p>

                <div>
                  {g.items.map((s, i) => (
                    <span className="t-chip" key={s} style={k(4 + gi * 6 + i)}>
                      <SkillIcon name={s} />
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            <p className="t-cmd t-end" style={k(64)}>
              $ <span className="t-cursor" />
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- VENUS: EDUCATION ---------- */

function VenusView(props) {
  return <VenusBook {...props} />;
}
/* ---------- EARTH: PROJECTS ---------- */


/* ---------- EARTH: PROJECTS ---------- */

function EarthView(props) {
  return <EarthPage {...props} />;
}
/* ---------- JUPITER: ACHIEVEMENTS ---------- */

/* ---------- JUPITER: ACHIEVEMENT COMMAND CENTER ---------- */

function JupiterView({ onClose, onWarp, prevId, nextId }) {
  const nameOf = (id) => BODIES.find((b) => b.id === id)?.name;

  return (
    <Jupiter
      onBack={onClose}
      onPrevious={() => onWarp(prevId)}
      onNext={() => onWarp(nextId)}
      prevName={nameOf(prevId)}
      nextName={nameOf(nextId)}
    />
  );
}
/* ---------- SATURN: EXTRA CURRICULAR ACTIVITIES ---------- */

function SaturnView({ onClose, onWarp, prevId, nextId }) {
  const nameOf = (id) => BODIES.find((b) => b.id === id)?.name;

  return (
    <Saturn
      onBack={onClose}
      onPrevious={() => onWarp(prevId)}
      onNext={() => onWarp(nextId)}
      prevName={nameOf(prevId)}
      nextName={nameOf(nextId)}
    />
  );
}

/* ---------- URANUS: FROZEN ICE PROFILE ---------- */

function UranusView({ info, onClose, onWarp, onReplay, prevId, nextId }) {
  const nameOf = (id) => BODIES.find((b) => b.id === id)?.name;

  return (
    <Uranus
      info={info}
      onClose={onClose}
      onWarp={onWarp}
      onReplay={onReplay}
      prevName={nameOf(prevId)}
      nextName={nameOf(nextId)}
    />
  );
}



/* ---------- VIEW MAPPING ---------- */

const VIEWS = {
  sun: SunView,
  mercury: MercuryView,
  venus: VenusView,
  earth: EarthView,
  mars: MarsPage,
  jupiter: JupiterView,
  saturn: SaturnView,
  uranus: UranusView,
  neptune: Neptune,
};
/* ---------- MAIN PANEL ---------- */

export default function PlanetInfoPanel({
  planetId,
  onClose,
  onReplay,
  onWarp,
  tour,
  onStopTour,
  standalone = false,
}) {
  /* hooks first (before any early return) */
  const contentRef = useRef(null);
  const [sunReplay, setSunReplay] = useState(0);

  const info = PLANET_INFO[planetId];
  const theme = THEMES[planetId];
  const View = VIEWS[planetId];

  if (!info || !theme || !View) return null;

  const idx = BODIES.findIndex((b) => b.id === planetId);
  const body = BODIES[idx];

  const prev = BODIES[(idx - 1 + BODIES.length) % BODIES.length];
  const next = BODIES[(idx + 1) % BODIES.length];

  /* Sun: restart the page's own entrance + planet sequence (by remounting
     the view), then run the app-level replay exactly as before. */
  const handleReplay = () => {
      if (planetId === "sun" || planetId === "venus" || planetId === "earth" || planetId === "mars") {
      contentRef.current?.scrollTo({ top: 0 });
      setSunReplay((n) => n + 1);
    }
    onReplay?.();
  };

  return (
    <section
      className={`info-screen theme-${planetId} ${
        standalone ? "is-standalone" : ""
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={info.title}
      style={{
        "--accent": theme.accent,
        "--accent2": theme.accent2,
        "--rgb": theme.rgb,
        "--font": theme.font,
        "--panel-bg": theme.bg,
      }}
    >
      {/* BACKGROUND */}

      <div className="info-bg" aria-hidden="true">
        <span className="info-watermark">{body.name.toUpperCase()}</span>
        {planetId === "sun" && <SunEmbers key={sunReplay} />}
      </div>

      {/* CLOSE BUTTON */}

      <button className="info-close" onClick={onClose} aria-label="Close">
        ×
      </button>

      {/* SUN CONTROLS */}

      {planetId === "sun" && (
        <div className="sun-top-controls">
          <button className="btn" onClick={handleReplay}>
            ↻ Replay Animation
          </button>

          <button className="btn" onClick={onClose}>
            ← Back to Solar System
          </button>

          <button className="btn" onClick={() => onWarp(prev.id)}>
            ◀ Previous
          </button>

          <button className="btn" onClick={() => onWarp(next.id)}>
            Next ▶
          </button>
        </div>
      )}

      {/* MAIN LAYOUT */}

      <div
  className={`info-layout ${
    planetId === "jupiter" ? "is-jupiter-layout" : ""
  }`}
>
                {planetId !== "sun" && planetId !== "venus" &&   planetId !== "earth" && planetId !== "jupiter" &&  planetId !== "uranus" && planetId !== "mars" && (
          <aside className="info-hero">
            <span className="info-eyebrow">{theme.tag}</span>

            <h2>
              {planetId === "mercury" ? (
                <TitleTypewriter key={`${planetId}-${info.title}`} text={info.title} />
              ) : (
                info.title
              )}
            </h2>

            <p className="info-sub">{info.subtitle}</p>

            {tour?.active && (
              <div className="tour-banner">
                <span>
                  Guided tour · {tour.index + 1} / {tour.total}
                </span>
                <button onClick={onStopTour}>Stop tour</button>
              </div>
            )}

            <div className="info-actions">
              {onReplay && (
                <button className="btn" onClick={handleReplay}>
                  ↻ Replay animation
                </button>
              )}

              <button className="btn" onClick={onClose}>
                ← Back to Solar System
              </button>
            </div>

            <div className="warp">
              <button className="warp-btn" onClick={() => onWarp(prev.id)}>
                <b>◀</b>
                <span>
                  <small>Previous</small>
                  {prev.name}
                </span>
              </button>

              <button className="warp-btn warp-next" onClick={() => onWarp(next.id)}>
                <span>
                  <small>Next</small>
                  {next.name}
                </span>
                <b>▶</b>
              </button>
            </div>
          </aside>
        )}

        <div className="info-content" ref={contentRef}>
          <div
            className="info-content-inner"
                       key={planetId === "sun" || planetId === "venus" || planetId === "earth" || planetId === "mars" ? `${planetId}-${sunReplay}` : planetId}
          >
            <View
              info={info}
              onWarp={onWarp}
              onClose={onClose}
              onReplay={handleReplay}
              prevId={prev.id}
              nextId={next.id}
              tour={tour}
              onStopTour={onStopTour}
            />
          </div>
        </div>
      </div>
    </section>
  );
}