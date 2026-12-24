import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./EarthPage.css";

/* ------------------------------------------------------------------
   Project data
   Used ONLY when portfolioData.js (info.projects) is missing a field.
------------------------------------------------------------------ */
const FALLBACK_PROJECTS = [
  {
    title: "Intelligent Predictive Maintenance System",
    status: "DEVELOPED",
    subtitle: "Machine Learning-Based Industrial Equipment Failure Prediction",
    description:
      "An intelligent predictive maintenance system that uses machine learning to predict potential industrial equipment failures using operational sensor data. It combines supervised failure prediction, anomaly detection and explainable AI to help understand equipment health and maintenance risks.",
    tech: ["Python", "Scikit-learn", "XGBoost", "SHAP", "Isolation Forest", "FastAPI", "Streamlit", "MLflow", "Docker"],
    live: "https://predictive-maintenance-streamlit.onrender.com",
    github: "https://github.com/shahidrazaraza77-stack/INTELLIGENCE-PREDICTIVE-MAINTENANCE",
  },
  {
    title: "KnowFlow AI",
    status: "ACTIVE",
    subtitle: "AI-Powered Document Intelligence and Retrieval-Augmented Generation",
    description:
      "An AI-powered document intelligence application designed to help users upload documents, retrieve relevant information and interact with their knowledge base through conversational AI.",
    tech: ["React", "TypeScript", "Vite", "FastAPI", "Python", "LangChain", "ChromaDB", "Gemini / Groq"],
    github: "https://github.com/shahidrazaraza77-stack/KNOW-FLOW-AI-",
  },
  {
    title: "ExamNova AI",
    status: "ACTIVE",
    subtitle: "AI-Powered Placement and Examination Preparation Platform",
    description:
      "Full-stack AI-powered placement preparation platform offering AI-assisted resume feedback, personalized aptitude and DSA practice, Google OAuth authentication, and Supabase/PostgreSQL data persistence.",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "Gemini"],
    live: "https://exam-nova-six.vercel.app/",
    github: "https://github.com/shahidrazaraza77-stack/EXAM-NOVA-",
  },
];

/* ------------------------------------------------------------------
   PROJECT IMAGES (auto slideshow in the preview box)
   Screenshots go in  public/images/earth/
------------------------------------------------------------------ */
const PROJECT_IMAGES = {
  "Intelligent Predictive Maintenance System": [
    "/images/earth/predictive-maintenance.jpg",
  ],
  "KnowFlow AI": [
    "/images/earth/knowflow-ai.jpg",
  ],
  "ExamNova AI": [
    "/images/earth/examnova.jpg",
  ],
};

const SLIDE_INTERVAL = 3500; // ms per image
const AUTO_SPEED = 60; // auto scroll speed (pixels / second). Badhao = tez
const JUMP_OFFSET = 70; // jump karne par box ke upar kitni jagah chhode (px)

const BIRDS = [
  { top: 14, size: 34, dur: 22, delay: -2 },
  { top: 20, size: 26, dur: 26, delay: -9 },
  { top: 11, size: 22, dur: 30, delay: -14 },
  { top: 27, size: 30, dur: 24, delay: -18 },
  { top: 17, size: 20, dur: 34, delay: -5 },
  { top: 24, size: 24, dur: 28, delay: -22 },
];

/* clouds: top = height (%), w = width (vw), dur = ek taraf se doosri tak (s), x = reduced-motion mein jagah */
const CLOUDS = [
  { top: 8,  w: 22, dur: 120, delay: -20, op: 0.95, x: 8 },
  { top: 22, w: 30, dur: 160, delay: -90, op: 0.8,  x: 55 },
  { top: 34, w: 18, dur: 100, delay: -50, op: 0.85, x: 30 },
  { top: 14, w: 26, dur: 140, delay: -120, op: 0.7, x: 78 },
  { top: 44, w: 24, dur: 180, delay: -30, op: 0.6,  x: 15 },
  { top: 52, w: 16, dur: 130, delay: -75, op: 0.55, x: 68 },
];

const pick = (...values) =>
  values.find((v) => v !== undefined && v !== null && v !== "");

const toList = (t) =>
  Array.isArray(t) ? t : String(t || "").split(",").map((s) => s.trim()).filter(Boolean);

/* Prefer portfolioData.js; fill any missing field from the brief. */
function normalizeProjects(list) {
  const source = Array.isArray(list) && list.length > 0 ? list : FALLBACK_PROJECTS;

  return source.map((p, i) => {
    const name = String(p.title || p.name || "").toLowerCase();
    const fb = FALLBACK_PROJECTS.find((f) => f.title.toLowerCase() === name);

    const title = pick(p.title, p.name, fb?.title, `Project ${i + 1}`);
    const fromData = [pick(p.images, p.screenshots, p.gallery, p.image, p.screenshot, p.preview)]
      .flat()
      .filter((s) => typeof s === "string" && s);

    return {
      title,
      status: pick(p.status, fb?.status, ""),
      dataset: pick(p.dataset, ""),
      images: fromData.length ? fromData : PROJECT_IMAGES[title] || [],
      subtitle: pick(p.subtitle, p.tagline, p.type, fb?.subtitle, ""),
      description: pick(p.description, p.summary, fb?.description, ""),
      tech: toList(pick(p.tech, p.stack, p.technologies, fb?.tech, [])),
      live: pick(p.live, p.liveUrl, p.link, p.url, p.demo, fb?.live, ""),
      features: [pick(p.features, p.highlights, p.points)].flat().filter(
        (x) => typeof x === "string" && x
      ),
      source: pick(p.github, p.repo, p.source, p.code, fb?.github),
      role: pick(p.role),
      duration: pick(p.duration, p.period),
    };
  });
}

const TECH_ROLE = {
  python: "Core AI/ML language",
  "scikit-learn": "Machine learning toolkit",
  xgboost: "Gradient boosting classifier",
  shap: "Explainable AI (XAI)",
  "isolation forest": "Anomaly detection",
  fastapi: "High-performance Python API",
  streamlit: "Interactive ML dashboard",
  mlflow: "Experiment tracking & model registry",
  docker: "Containerized deployment",
  react: "Frontend UI library",
  typescript: "Typed JavaScript",
  vite: "Frontend build tool",
  langchain: "LLM orchestration framework",
  chromadb: "Vector database for RAG",
  "gemini / groq": "LLM inference providers",
  "next.js": "Full-stack React framework",
  "tailwind css": "Utility-first CSS framework",
  supabase: "Auth & PostgreSQL backend",
  gemini: "Generative AI model",
};

const hostOf = (url) => {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* the element that actually scrolls (falls back to window) */
function findScroller(el) {
  for (let n = el?.parentElement; n && n !== document.body; n = n.parentElement) {
    const oy = getComputedStyle(n).overflowY;
    if (oy === "auto" || oy === "scroll" || oy === "overlay") return n;
  }
  return window;
}

/* ------------------------------------------------------------------
   SKY BACKDROP: sunrise -> afternoon -> evening -> night (scroll driven)
------------------------------------------------------------------ */
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const mixRGB = (a, b, t) => a.map((v, i) => Math.round(mix(v, b[i], t)));
const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

/* p = scroll progress (0 top ... 1 bottom) */
const SKY_STOPS = [
  { p: 0,    top: [52, 58, 140],  mid: [255, 128, 108], bot: [255, 205, 105] }, // sunrise
  { p: 0.2,  top: [40, 130, 235], mid: [120, 196, 252], bot: [255, 226, 170] }, // morning
  { p: 0.45, top: [24, 118, 240], mid: [96, 188, 255],  bot: [196, 232, 255] }, // afternoon
  { p: 0.68, top: [80, 84, 176],  mid: [255, 150, 96],  bot: [255, 196, 90]  }, // evening
  { p: 0.8,  top: [66, 36, 120],  mid: [226, 70, 96],   bot: [255, 120, 50]  }, // sunset
  { p: 0.9,  top: [18, 20, 68],   mid: [56, 36, 108],   bot: [140, 52, 96]   }, // dusk
  { p: 1,    top: [2, 6, 22],     mid: [5, 14, 40],     bot: [10, 26, 56]    }, // night
];

function skyAt(p) {
  let i = 0;
  while (i < SKY_STOPS.length - 2 && p > SKY_STOPS[i + 1].p) i++;
  const a = SKY_STOPS[i];
  const b = SKY_STOPS[i + 1];
  const t = smooth(0, 1, (p - a.p) / (b.p - a.p));
  return {
    top: rgb(mixRGB(a.top, b.top, t)),
    mid: rgb(mixRGB(a.mid, b.mid, t)),
    bot: rgb(mixRGB(a.bot, b.bot, t)),
  };
}

function paintSky(el, p) {
  const s = el.style;
  const c = skyAt(p);
  s.setProperty("--sky-top", c.top);
  s.setProperty("--sky-mid", c.mid);
  s.setProperty("--sky-bot", c.bot);

  /* sun travels left -> right over an arc, sets at p ~ 0.86 */
  const run = clamp01(p / 0.86);
  const h = Math.sin(Math.PI * run);
  s.setProperty("--sun-x", `${10 + 80 * run}%`);
  s.setProperty("--sun-y", `${86 - 68 * h}%`);
  s.setProperty("--sun-scale", (1 + (1 - h) * 0.45).toFixed(3));
  s.setProperty("--sun-core", rgb(mixRGB([255, 150, 70], [255, 246, 205], smooth(0, 0.7, h))));
  s.setProperty("--sun-op", (1 - smooth(0.84, 0.9, p)).toFixed(3));

  /* clouds: din mein safed, shaam ko gulabi/orange, raat ko halke neele */
  const base = mixRGB([255, 214, 190], [255, 255, 255], smooth(0, 0.3, p));
  const warm = mixRGB(base, [255, 170, 140], smooth(0.5, 0.8, p));
  const tint = mixRGB(warm, [70, 82, 135], smooth(0.8, 1, p));
  s.setProperty("--cloud-tint", rgb(tint));
  s.setProperty("--cloud-op", (0.92 - 0.72 * smooth(0.8, 1, p)).toFixed(3));

  /* birds: subah / dopahar mein, shaam tak gayab */
  s.setProperty("--bird-op", (1 - smooth(0.3, 0.6, p)).toFixed(3));

  /* moon + stars fade in at night */
  const m = smooth(0.8, 0.97, p);
  s.setProperty("--moon-op", m.toFixed(3));
  s.setProperty("--moon-y", `${44 - 30 * m}%`);
  s.setProperty("--star-op", smooth(0.76, 0.95, p).toFixed(3));
}

/* fixed pseudo-random stars (same every render) */
const STARS = Array.from({ length: 110 }, (_, i) => {
  const r = (n) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: r(1) * 100,
    top: r(2) * 72,
    size: 0.8 + r(3) * 2,
    delay: r(4) * 4,
    dur: 2 + r(5) * 3,
  };
});

function SkyBackdrop() {
  const anchorRef = useRef(null);
  const skyRef = useRef(null);
  const [host, setHost] = useState(null);

  /* sky ko .info-screen ke andar render karo (poori screen + content ke peeche) */
  useEffect(() => {
    setHost(anchorRef.current?.closest(".info-screen") || document.body);
  }, []);

  useEffect(() => {
    const el = skyRef.current;
    const anchor = anchorRef.current;
    if (!host || !el || !anchor) return undefined;

    const scroller = findScroller(anchor);

    let target = 0;
    let cur = -1;
    let raf = 0;

    const frame = () => {
      raf = 0;
      cur = cur < 0 ? target : cur + (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.0004) cur = target;
      paintSky(el, cur);
      if (cur !== target) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    /* top -> 0 (sunrise), bottom -> 1 (night). Upar scroll karo to ulta chalega */
    const measure = () => {
      const isWin = scroller === window;
      const top = isWin ? window.scrollY : scroller.scrollTop;
      const max = isWin
        ? document.documentElement.scrollHeight - window.innerHeight
        : scroller.scrollHeight - scroller.clientHeight;
      target = max > 1 ? clamp01(top / max) : 0;
      kick();
    };

    scroller.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    measure();

    return () => {
      scroller.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [host]);

  const sky = (
    <div className="earth-sky" ref={skyRef} aria-hidden="true">
      <div className="earth-sky-gradient" />

      <div className="earth-stars">
        {STARS.map((st, i) => (
          <i
            key={i}
            style={{
              left: `${st.left}%`,
              top: `${st.top}%`,
              width: st.size,
              height: st.size,
              animationDelay: `${st.delay}s`,
              animationDuration: `${st.dur}s`,
            }}
          />
        ))}
        <span className="earth-shoot s1" />
        <span className="earth-shoot s2" />
      </div>

      <div className="earth-moon" />

      <div className="earth-sun">
        <span />
      </div>

      <div className="earth-clouds">
        {CLOUDS.map((c, i) => (
          <span
            key={i}
            className="cloud-drift"
            style={{
              top: `${c.top}%`,
              width: `${c.w}vw`,
              opacity: c.op,
              "--cx": `${c.x}%`,
              animationDuration: `${c.dur}s`,
              animationDelay: `${c.delay}s`,
            }}
          >
            <svg className="cloud" viewBox="0 0 200 80">
              <ellipse cx="100" cy="58" rx="92" ry="18" />
              <circle cx="32" cy="54" r="16" />
              <circle cx="58" cy="44" r="25" />
              <circle cx="98" cy="31" r="31" />
              <circle cx="140" cy="43" r="25" />
              <circle cx="170" cy="54" r="16" />
            </svg>
          </span>
        ))}
      </div>

      <div className="earth-birds">
        {BIRDS.map((b, i) => (
          <span
            key={i}
            className="bird-fly"
            style={{
              top: `${b.top}%`,
              width: b.size,
              animationDuration: `${b.dur}s`,
              animationDelay: `${b.delay}s`,
            }}
          >
            <svg className="bird" viewBox="0 0 40 20">
              <path className="wing l" d="M20 12 Q10 0 0 6 Q10 6 20 12Z" />
              <path className="wing r" d="M20 12 Q30 0 40 6 Q30 6 20 12Z" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <span ref={anchorRef} hidden />
      {host && createPortal(sky, host)}
    </>
  );
}

/* ------------------------------------------------------------------
   Melting heading
------------------------------------------------------------------ */
function MeltLine({ text, offset = 0, className = "" }) {
  return (
    <span className={`earth-melt-line ${className}`} aria-hidden="true">
      {Array.from(text).map((ch, i) => {
        const n = offset + i;
        return (
          <span
            className="earth-letter"
            key={i}
            style={{ "--i": n, "--v": ((n * 7) % 5) / 4 }}
          >
            <span className="earth-glyph">{ch === " " ? "\u00A0" : ch}</span>
          </span>
        );
      })}
    </span>
  );
}

/* ------------------------------------------------------------------
   Project-themed preview placeholders (pure CSS, no image files)
------------------------------------------------------------------ */
function PreviewMock({ kind, host }) {
  return (
    <div className={`earth-mock earth-mock-${kind}`} aria-hidden="true">
      <div className="earth-mock-bar">
        <i />
        <i />
        <i />
        <span>{host || "live preview"}</span>
      </div>

      <div className="earth-mock-body">
        {kind === "shop" && (
          <>
            <div className="mk-row">
              <b className="mk-logo" />
              <span className="mk-grow" />
              <b className="mk-cart" />
            </div>
            <div className="mk-hero" />
            <div className="mk-grid">
              {[0, 1, 2, 3].map((n) => (
                <div className="mk-tile" key={n}>
                  <span className="mk-img" />
                  <span className="mk-line" />
                  <span className="mk-line mk-short" />
                  <b className="mk-price" />
                </div>
              ))}
            </div>
          </>
        )}

        {kind === "auth" && (
          <div className="mk-auth">
            <span className="mk-shield">
              <i />
            </span>
            <span className="mk-input" />
            <span className="mk-input" />
            <span className="mk-btn" />
            <span className="mk-line mk-short" />
          </div>
        )}

        {kind === "github" && (
          <>
            <div className="mk-row">
              <span className="mk-search" />
              <b className="mk-btn-sm" />
            </div>
            <div className="mk-profile">
              <span className="mk-avatar" />
              <div className="mk-col">
                <span className="mk-line" />
                <span className="mk-line mk-short" />
                <div className="mk-stats">
                  <b />
                  <b />
                  <b />
                </div>
              </div>
            </div>
            <div className="mk-repos">
              <span />
              <span />
              <span />
            </div>
          </>
        )}

        {kind === "generic" && (
          <>
            <span className="mk-hero" />
            <span className="mk-line" />
            <span className="mk-line mk-short" />
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   Auto slideshow inside the preview box
------------------------------------------------------------------ */
function Slideshow({ images, title, host, kind, playing }) {
  const [failed, setFailed] = useState([]);
  const [current, setCurrent] = useState(0);
  const [hold, setHold] = useState(false);
  const reduce = useMemo(prefersReducedMotion, []);

  const list = images.filter((s) => !failed.includes(s));
  const count = list.length;

  useEffect(() => {
    if (count < 2 || !playing || hold || reduce) return undefined;
    const t = setInterval(() => setCurrent((n) => (n + 1) % count), SLIDE_INTERVAL);
    return () => clearInterval(t);
  }, [count, playing, hold, reduce]);

  useEffect(() => {
    if (current >= count) setCurrent(0);
  }, [count, current]);

  if (count === 0) return <PreviewMock kind={kind} host={host} />;

  const go = (n) => setCurrent((n + count) % count);

  return (
    <div
      className="earth-mock earth-slides"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${title} screenshots`}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <div className="earth-mock-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{host || "live preview"}</span>
      </div>

      <div className="earth-slides-stage" aria-live={hold ? "polite" : "off"}>
        {list.map((src, n) => (
          <img
            key={src}
            src={src}
            alt={`${title} screenshot ${n + 1} of ${count}`}
            className={n === current ? "is-current" : ""}
            loading={n === 0 ? "eager" : "lazy"}
            draggable={false}
            onError={() => setFailed((f) => [...f, src])}
          />
        ))}

        {count > 1 && (
          <>
            <button
              type="button"
              className="earth-slide-arrow earth-slide-prev"
              onClick={() => go(current - 1)}
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              type="button"
              className="earth-slide-arrow earth-slide-next"
              onClick={() => go(current + 1)}
              aria-label="Next image"
            >
              ›
            </button>

            <div className="earth-slide-dots">
              {list.map((src, n) => (
                <button
                  type="button"
                  key={src}
                  className={n === current ? "is-current" : ""}
                  onClick={() => go(n)}
                  aria-label={`Show image ${n + 1}`}
                  aria-current={n === current ? "true" : undefined}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const MOCK_KINDS = ["generic", "generic", "generic"];
/* sabhi boxes ka layout pehle box jaisa (is-split) = barabar size */
const LAYOUTS = ["is-split"];

/* ------------------------------------------------------------------
   Page
------------------------------------------------------------------ */
function EarthPage({ info, onReplay, onClose, onWarp, prevId, nextId }) {
  const projects = useMemo(() => normalizeProjects(info?.projects), [info]);

  const mainRef = useRef(null);
  const projectRefs = useRef([]);

  const [ready, setReady] = useState(false); // JS is running -> enable reveal
  const [revealed, setRevealed] = useState([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState([]);
  const [auto, setAuto] = useState(false);
  const [dockHost, setDockHost] = useState(null);

  const toggle = (i) =>
    setOpen((prev) => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });

  /* dock ko .info-screen mein render karo, taaki hamesha screen par fixed rahe */
  useEffect(() => {
    setDockHost(mainRef.current?.closest(".info-screen") || document.body);
  }, []);

  /* ---------- ONE-CLICK JUMP: kisi bhi project box (ya top) par turant ---------- */
  const goTo = (index) => {
    setAuto(false);
    const main = mainRef.current;
    if (!main) return;

    const sc = findScroller(main);
    const isWin = sc === window;
    const cur = isWin ? window.scrollY : sc.scrollTop;
    const base = isWin ? 0 : sc.getBoundingClientRect().top;

    let y = 0;
    if (index >= 0) {
      const box = projectRefs.current[index];
      if (!box) return;
      // offsetTop transform se prabhavit nahi hota (box chhota hone par bhi sahi jagah)
      y = cur + (main.getBoundingClientRect().top - base) + box.offsetTop - JUMP_OFFSET;
    }
    y = Math.max(0, y);

    const behavior = prefersReducedMotion() ? "auto" : "smooth";
    if (isWin) window.scrollTo({ top: y, behavior });
    else sc.scrollTo({ top: y, behavior });
  };

  /* ---------- AUTO SCROLL: wheel / touch / key dabate hi manual ---------- */
  useEffect(() => {
    if (!auto) return undefined;

    const sc = findScroller(mainRef.current);
    const isWin = sc === window;
    const read = () => (isWin ? window.scrollY : sc.scrollTop);
    const maxOf = () =>
      isWin
        ? document.documentElement.scrollHeight - window.innerHeight
        : sc.scrollHeight - sc.clientHeight;
    const write = (v) => (isWin ? window.scrollTo(0, v) : (sc.scrollTop = v));

    const root = isWin ? document.documentElement : sc;
    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    let pos = read();
    if (pos >= maxOf() - 2) {
      pos = 0; // neeche pahunch chuke the to upar se shuru
      write(0);
    }

    let last = performance.now();
    let raf = 0;
    const step = (now) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      pos += AUTO_SPEED * dt;
      const max = maxOf();
      if (pos >= max) {
        write(max);
        setAuto(false);
        return;
      }
      write(pos);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    const stop = () => setAuto(false);
    const onPointer = (e) => {
      if (e.target === sc) stop(); // scrollbar drag
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    if (!isWin) sc.addEventListener("pointerdown", onPointer);

    return () => {
      cancelAnimationFrame(raf);
      root.style.scrollBehavior = prevBehavior;
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
      if (!isWin) sc.removeEventListener("pointerdown", onPointer);
    };
  }, [auto]);

  /* Reveal-on-scroll (chhota -> original size, har baar) + active box tracking */
  useEffect(() => {
    const boxes = projectRefs.current.filter(Boolean);
    setReady(true);

    if (typeof IntersectionObserver === "undefined") {
      setRevealed(boxes.map(() => true));
      return undefined;
    }

    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const i = Number(e.target.dataset.index);
          setRevealed((prev) => {
            if (!!prev[i] === e.isIntersecting) return prev;
            const next = [...prev];
            next[i] = e.isIntersecting;
            return next;
          });
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );

    /* a thin band across the middle of the screen decides the active card */
    const track = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const i = Number(e.target.dataset.index);
          if (e.isIntersecting) {
            setActive(i);
          } else if (i === 0 && e.boundingClientRect.top > window.innerHeight * 0.5) {
            setActive(-1); // pehle box ke upar (hero) wapas aa gaye
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    boxes.forEach((b) => {
      reveal.observe(b);
      track.observe(b);
    });

    return () => {
      reveal.disconnect();
      track.disconnect();
    };
  }, [projects.length]);

  return (
    <main ref={mainRef} className={`earth-projects ${ready ? "is-ready" : ""}`}>
      {/* top-right controls (stay visible while scrolling) */}
      <div className="earth-controls">
        <button
          type="button"
          className={auto ? "is-on" : ""}
          aria-pressed={auto}
          onClick={() => setAuto((v) => !v)}
        >
          {auto ? "⏸ Auto Scroll: ON" : "▶ Auto Scroll"}
        </button>
        <button type="button" onClick={() => onReplay?.()}>
          ↻ Replay Animation
        </button>
        <button type="button" onClick={() => onClose?.()}>
          ← Back to Solar System
        </button>
        <button type="button" onClick={() => prevId && onWarp?.(prevId)}>
          ◀ Previous
        </button>
        <button type="button" onClick={() => nextId && onWarp?.(nextId)}>
          Next ▶
        </button>
      </div>

      {/* ONE-CLICK project navigation dock */}
      {dockHost &&
        createPortal(
          <nav className="earth-dock" aria-label="Project navigation">
            <button
              type="button"
              className={active < 0 ? "is-active" : ""}
              onClick={() => goTo(-1)}
              aria-label="Go to top"
              data-tip="Top"
            >
              ↑
            </button>
            {projects.map((p, i) => (
              <button
                type="button"
                key={p.title}
                className={active === i ? "is-active" : ""}
                onClick={() => goTo(i)}
                aria-label={`Go to ${p.title}`}
                aria-current={active === i ? "true" : undefined}
                data-tip={p.title}
              >
                {String(i + 1).padStart(2, "0")}
              </button>
            ))}
          </nav>,
          dockHost
        )}

      <SkyBackdrop />

      {/* ============ 1. CINEMATIC INTRO ============ */}
      <section className="earth-project-hero">
        <div className="earth-hero-content">
          <h1 className="earth-melting-title" aria-label="MD SHAHID RAZA'S PROJECTS">
            <MeltLine text="MD SHAHID RAZA'S" className="earth-name-line" />
            <MeltLine
              text="PROJECTS"
              offset={15}
              className="earth-projects-line"
            />
          </h1>
        </div>
      </section>

      {/* ============ PROJECT CARDS ============ */}
      <div className="earth-body">
        <div className="earth-project-list">
          {projects.map((project, index) => {
            const num = String(index + 1).padStart(2, "0");
            const host = hostOf(project.live);
            const isLast = index === projects.length - 1;

            return (
              <article
                key={project.title}
                id={`earth-project-${index + 1}`}
                data-index={index}
                ref={(el) => {
                  projectRefs.current[index] = el;
                }}
                className={[
                  "earth-project-box",
                  LAYOUTS[index % LAYOUTS.length],
                  revealed[index] ? "is-visible" : "",
                  active === index ? "is-active" : "",
                  open[index] ? "is-open" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div className="earth-project-topline">
                  <span>PROJECT / {num}</span>
                  <span>{project.status ? `STATUS: ${project.status}` : "EARTH ARCHIVE"}</span>
                </div>

                <div className="earth-project-content">
                  <div
                    className="earth-project-details"
                    onClick={(e) => {
                      if (e.target.closest("a, button")) return;
                      toggle(index);
                    }}
                  >
                    <span className="earth-project-number">{num}</span>
                    <h2>{project.title}</h2>
                    {project.subtitle && <h3>{project.subtitle}</h3>}
                    <p>{project.description}</p>

                    {project.tech.length > 0 && (
                      <ul className="earth-project-tech" aria-label="Technology stack">
                        {project.tech.map((t) => (
                          <li className="earth-tech-chip" key={t}>
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="earth-project-actions">
                      {project.live && (
                        <a
                          className="earth-live-button"
                          href={project.live}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span className="earth-live-label">Live Project</span>
                          <span className="earth-live-arrow" aria-hidden="true">
                            ↗
                          </span>
                        </a>
                      )}

                      <button
                        type="button"
                        className="earth-more-toggle"
                        aria-expanded={!!open[index]}
                        aria-controls={`earth-more-${index + 1}`}
                        onClick={() => toggle(index)}
                      >
                        {open[index] ? "Hide details" : "Full details"}
                        <span className="earth-more-icon" aria-hidden="true">
                          +
                        </span>
                      </button>

                      {/* ek click: agle project par (aakhri par: wapas top) */}
                      <button
                        type="button"
                        className="earth-more-toggle earth-next-btn"
                        onClick={() => goTo(isLast ? -1 : index + 1)}
                      >
                        {isLast ? "Back to top" : "Next project"}
                        <span className="earth-next-icon" aria-hidden="true">
                          {isLast ? "↑" : "↓"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="earth-project-visual">
                    <Slideshow
                      images={project.images}
                      title={project.title}
                      host={host}
                      kind={MOCK_KINDS[index] || "generic"}
                      playing={!!revealed[index]}
                    />
                    <span className="earth-visual-number" aria-hidden="true">
                      {num}
                    </span>
                  </div>
                </div>

                {/* EXPANDED: full information */}
                <div className="earth-project-more" id={`earth-more-${index + 1}`}>
                  <div className="earth-more-inner">
                    <div className="earth-more-grid">
                      <section>
                        <h4>Technology stack · {project.tech.length}</h4>
                        <ul className="earth-stack-list">
                          {project.tech.map((t) => (
                            <li key={t}>
                              <b>{t}</b>
                              {TECH_ROLE[t.toLowerCase()] && (
                                <span>{TECH_ROLE[t.toLowerCase()]}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </section>

                      <section>
                        <h4>Project facts</h4>
                        <dl className="earth-facts">
                          <div>
                            <dt>Project</dt>
                            <dd>{`${num} of ${String(projects.length).padStart(2, "0")}`}</dd>
                          </div>
                          {project.status && (
                            <div>
                              <dt>Status</dt>
                              <dd>{project.status}</dd>
                            </div>
                          )}
                          {project.subtitle && (
                            <div>
                              <dt>Type</dt>
                              <dd>{project.subtitle}</dd>
                            </div>
                          )}
                          {project.dataset && (
                            <div>
                              <dt>Dataset</dt>
                              <dd>{project.dataset}</dd>
                            </div>
                          )}
                          {project.role && (
                            <div>
                              <dt>Role</dt>
                              <dd>{project.role}</dd>
                            </div>
                          )}
                          {project.duration && (
                            <div>
                              <dt>Duration</dt>
                              <dd>{project.duration}</dd>
                            </div>
                          )}
                          {host && (
                            <div>
                              <dt>Live site</dt>
                              <dd>{host}</dd>
                            </div>
                          )}
                        </dl>
                      </section>

                      {project.features.length > 0 && (
                        <section>
                          <h4>Highlights</h4>
                          <ul className="earth-highlights">
                            {project.features.map((f) => (
                              <li key={f}>{f}</li>
                            ))}
                          </ul>
                        </section>
                      )}
                    </div>

                    {project.source && (
                      <a
                        className="earth-source-link"
                        href={project.source}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View source code ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default EarthPage;