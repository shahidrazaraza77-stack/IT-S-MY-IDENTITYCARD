import { useEffect, useRef, useState } from "react";
import { TECH_CATEGORIES } from "../data/portfolioData";
import "./Uranus.css";

const SUMMARY = [
  "MD Shahid Raza is a Bachelor of Technology student in Computer Science and Engineering, specializing in Artificial Intelligence and Machine Learning at TIT Excellence. Expected graduation: 2028.",
  "My technical interests span Python, C++, SQL, Machine Learning, Deep Learning, Generative AI, Large Language Models and AI-powered web development. I enjoy combining frontend, backend and AI technologies to develop intelligent applications.",
  "I have developed KnowFlow AI, an AI-powered document intelligence and RAG application, and an Intelligent Predictive Maintenance System using XGBoost, SHAP, FastAPI, MLflow and Docker.",
  "My career direction is focused on AIML Engineering and AI Engineering, with a strong interest in Agentic AI, LLM applications, RAG systems and production-ready intelligent solutions.",
];
const TERMS = /(MD Shahid Raza|TIT Excellence|Artificial Intelligence and Machine Learning|Machine Learning|Deep Learning|Generative AI|Large Language Models|KnowFlow AI|Intelligent Predictive Maintenance System|XGBoost|SHAP|FastAPI|MLflow|Docker|AIML Engineering|AI Engineering|Agentic AI|RAG|Python|C\+\+|SQL)/g;
const CONCEPTS = [
  "Intelligent Applications",
  "AI Integration",
  "AI Agents",
  "Predictive Modelling",
  "Feature Engineering",
  "Model Evaluation",
  "Explainable AI",
  "Large Language Models",
  "Retrieval-Augmented Generation",
  "Prompt Engineering",
  "Agentic AI",
  "REST APIs",
  "Backend Development",
  "Frontend Integration",
  "Application Development",
  "Docker",
  "MLflow",
  "Model Deployment",
  "API Integration",
];

const rand = (min, max) => min + Math.random() * (max - min);

// A new jagged, branching fracture and loose shards around (x, y)
function makeFracture(x, y, size) {
  const paths = [];
  const rays = 5 + Math.floor(rand(0, 4));
  for (let i = 0; i < rays; i++) {
    let angle = (Math.PI * 2 * i) / rays + rand(-0.4, 0.4);
    let px = x, py = y, d = `M${x} ${y}`;
    const length = rand(0.5, 1.4) * size;
    for (let s = 0; s < 3; s++) {
      angle += rand(-0.5, 0.5);
      px += (Math.cos(angle) * length) / 3;
      py += (Math.sin(angle) * length) / 3;
      d += `L${px} ${py}`;
      if (s < 2 && Math.random() < 0.55) {
        const side = angle + (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 1.2);
        paths.push({ d: `M${px} ${py}l${Math.cos(side) * length * 0.25} ${Math.sin(side) * length * 0.25}`, thin: true });
      }
    }
    paths.push({ d });
  }
  const shards = Array.from({ length: 5 }, () => {
    const a = rand(0, 6.28), r = rand(6, size * 0.5), s = rand(3, 8);
    return {
      x: x + Math.cos(a) * r, y: y + Math.sin(a) * r,
      points: `${-s},${-s * 0.4} ${s * 0.3},${-s} ${s},${s * 0.5}`,
      dx: Math.cos(a) * rand(8, 22), dy: Math.sin(a) * rand(8, 22) - 6, turn: rand(-120, 120),
    };
  });
  return { id: Math.random(), paths, shards };
}

function Icicles({ count, height }) {
  const step = 100 / count;
  const d = Array.from({ length: count }, (_, i) => {
    const n = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const x = i * step, w = step * (0.35 + n * 0.55), h = 18 + n * n * 82;
    return `M${x} 0Q${x + w * 0.4} ${h * 0.25} ${x + w / 2} ${h}Q${x + w * 0.6} ${h * 0.25} ${x + w} 0Z`;
  }).join("");
  return (
    <svg className="icicles" style={{ height }} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function IceSurface({ as: Tag = "div", className = "", icicles = 0, drip = 16, size = 45, children, ...rest }) {
  const ref = useRef(null);
  const frame = useRef(0);
  const timer = useRef(0);
  const point = useRef(null);
  const last = useRef({ x: -99, y: -99 });
  const [fractures, setFractures] = useState([]);
  const [healing, setHealing] = useState(false);

  useEffect(() => () => {
    cancelAnimationFrame(frame.current);
    clearTimeout(timer.current);
  }, []);

  const crack = (event) => {
    const rect = ref.current.getBoundingClientRect();
    point.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const { x, y } = point.current;
      if (Math.hypot(x - last.current.x, y - last.current.y) < 24) return;
      last.current = { x, y };
      clearTimeout(timer.current);
      setHealing(false);
      // Keep only the latest few so it stays fast
      setFractures((list) => [...list.slice(-3), makeFracture(x, y, size)]);
    });
  };

  const heal = (wait = 0) => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    last.current = { x: -99, y: -99 };
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setHealing(true);
      timer.current = setTimeout(() => setFractures([]), 900);
    }, wait);
  };

  return (
    <Tag
      {...rest}
      ref={ref}
      className={`ice ${className}`}
      onPointerMove={(e) => e.pointerType === "mouse" && crack(e)}
      onPointerDown={(e) => { if (e.pointerType !== "mouse") { crack(e); heal(900); } }}
      onPointerLeave={(e) => e.pointerType === "mouse" && heal()}
    >
      <span className="ice-skin" aria-hidden="true" />
      {icicles > 0 && <Icicles count={icicles} height={drip} />}
      <svg className={`fractures ${healing ? "is-healing" : ""}`} aria-hidden="true">
        {fractures.map((f) => (
          <g key={f.id}>
            {f.paths.map((p, i) => <path key={i} d={p.d} pathLength="1" className={p.thin ? "thin" : ""} />)}
            {f.shards.map((s, i) => (
              <g key={i} transform={`translate(${s.x} ${s.y})`}>
                <polygon points={s.points} style={{ "--dx": `${s.dx}px`, "--dy": `${s.dy}px`, "--turn": `${s.turn}deg` }} />
              </g>
            ))}
          </g>
        ))}
      </svg>
      {children}
    </Tag>
  );
}

export default function Uranus({ info, onClose, onWarp, onReplay, prevName = "Saturn", nextName = "Neptune" }) {
  const [replayKey, setReplayKey] = useState(0);
  const concepts = TECH_CATEGORIES?.find((c) => c.name === "Core Concepts")?.items || CONCEPTS;

  const replay = () => {
    setReplayKey((k) => k + 1);
    onReplay?.();
  };

  return (
    <main className="uranus-page" key={replayKey}>
      <svg className="ice-defs" aria-hidden="true">
        <defs>
          {[["ice-rough", 14], ["ice-rough-small", 6]].map(([id, scale]) => (
            <filter key={id} id={id} x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="7" />
              <feDisplacementMap in="SourceGraphic" scale={scale} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
          <linearGradient id="icicle-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9fbff" stopOpacity=".85" />
            <stop offset="1" stopColor="#6cc4ea" stopOpacity=".25" />
          </linearGradient>
        </defs>
      </svg>

      <div className="nebula" aria-hidden="true" />
      <div className="snow" aria-hidden="true" />
      <div className="snow far" aria-hidden="true" />
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className="flake" aria-hidden="true" style={{ left: `${(i * 37 + 5) % 96}%`, top: `${(i * 53 + 8) % 92}%`, fontSize: 10 + (i % 4) * 6, animationDelay: `${-i * 2}s` }}>❄</span>
      ))}
      <div className="frost" aria-hidden="true" />

      <div className="uranus-layout">
        <aside className="uranus-side">
          <span className="eyebrow enter" style={{ "--d": ".4s" }}>✦ URANUS · PROFILE</span>
          <div className="title-wrap enter" style={{ "--d": ".7s" }}>
            <h1>SUMMARY</h1>
            <Icicles count={26} height={26} />
          </div>
          <p className="subtitle enter" style={{ "--d": "1.1s" }}>{info?.subtitle || "AIML ENGINEER"}</p>

          <div className="controls enter" style={{ "--d": "1.4s" }}>
            <IceSurface as="button" type="button" className="ice-button" icicles={9} drip={11} size={24} onClick={replay}>
              <span>↻ Replay animation</span>
            </IceSurface>
            <IceSurface as="button" type="button" className="ice-button" icicles={11} drip={11} size={24} onClick={onClose}>
              <span>← Back to Solar System</span>
            </IceSurface>
          </div>

          <div className="planet-nav enter" style={{ "--d": "1.8s" }}>
            <IceSurface as="button" type="button" className="nav-card" icicles={10} drip={24} size={32} onClick={() => onWarp?.("saturn")}>
              <span>◀</span>
              <span className="nav-name"><small>PREVIOUS</small><strong>{prevName}</strong></span>
              <i className="orb saturn" />
            </IceSurface>
            <IceSurface as="button" type="button" className="nav-card" icicles={10} drip={24} size={32} onClick={() => onWarp?.("neptune")}>
              <i className="orb neptune" />
              <span className="nav-name right"><small>NEXT</small><strong>{nextName}</strong></span>
              <span>▶</span>
            </IceSurface>
          </div>
        </aside>

        <section className="panel-wrap">
          <IceSurface className="panel" icicles={34} drip={40} size={75}>
            <div className="panel-content">
              <span className="pill">PROFILE OVERVIEW</span>
              {SUMMARY.map((text, i) => (
                <p key={i} className="enter" style={{ "--d": `${2.6 + i * 0.22}s` }}>
                  {text.split(TERMS).map((part, j) => (j % 2 ? <b key={j}>{part}</b> : part))}
                </p>
              ))}
            </div>
            <div className="concepts">
              <div className="divider"><span className="pill">CORE CONCEPTS</span></div>
              <div className="chips">
                {concepts.map((item, i) => (
                  <div key={item} className="enter" style={{ "--d": `${3.5 + i * 0.08}s` }}>
                    <IceSurface className="chip" icicles={8} drip={10} size={20}><span>✦ {item}</span></IceSurface>
                  </div>
                ))}
              </div>

              <div
                className="enter"
                style={{
                  "--d": "5.1s",
                  marginTop: "18px",
                  display: "grid",
                  gap: "10px",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                }}
              >
                <p
                  style={{
                    margin: 0,
                    padding: "10px 12px",
                    borderLeft: "2px solid rgba(143, 233, 242, 0.55)",
                    background: "rgba(143, 233, 242, 0.05)",
                    borderRadius: "0 10px 10px 0",
                    fontStyle: "italic",
                    fontSize: "12.5px",
                    lineHeight: 1.55,
                    color: "#d8fbff",
                    whiteSpace: "pre-line",
                  }}
                >
                  {"Beyond the limits of what I know,\nI build new dreams and watch them grow.\nWith every challenge, I learn to rise,\nAnd turn my vision into the skies."}
                </p>
                <p
                  style={{
                    margin: 0,
                    padding: "10px 12px",
                    borderLeft: "2px solid rgba(143, 233, 242, 0.55)",
                    background: "rgba(143, 233, 242, 0.05)",
                    borderRadius: "0 10px 10px 0",
                    fontStyle: "italic",
                    fontSize: "12.5px",
                    lineHeight: 1.55,
                    color: "#d8fbff",
                    whiteSpace: "pre-line",
                  }}
                >
                  {"Not just a title, not just a name,\nBut a thousand dreams I wish to frame.\nThrough code and thought, my path I choose,\nBuilding a future with nothing to lose."}
                </p>
              </div>
            </div>
          </IceSurface>
        </section>
      </div>
    </main>
  );
}