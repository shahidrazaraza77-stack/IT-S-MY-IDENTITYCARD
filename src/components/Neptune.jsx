import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PROFILE } from "../data/portfolioData";
import "./Neptune.css";

/* All contact data comes from PROFILE (no duplicated details). */
const CONTACTS = [
  { id: "email", label: "Email", value: PROFILE.email, href: `mailto:${PROFILE.email}`, copy: true },
  { id: "linkedin", label: "LinkedIn", value: "md-shahid-raza-0a3913297", href: PROFILE.linkedin },
  { id: "github", label: "GitHub", value: "shahidrazaraza77-stack", href: PROFILE.github },
  { id: "instagram", label: "Instagram", value: "@al_shahid_786_", href: PROFILE.instagram },
];

/* ---------- brand icons (24x24) ---------- */

const ICONS = {
  email: (
    <svg className="neptune-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M3.5 19H6V9.4L2 6.4v11.1A1.5 1.5 0 0 0 3.5 19z" />
      <path fill="#34A853" d="M18 19h2.5a1.5 1.5 0 0 0 1.5-1.5V6.4l-4 3z" />
      <path fill="#FBBC04" d="M18 5.7v3.7l4-3v-.9c0-1.9-2.2-2.9-3.7-1.7z" />
      <path fill="#EA4335" d="M6 9.4V5.7l6 4.5 6-4.5v3.7l-6 4.5z" />
      <path fill="#C5221F" d="M2 5.5v.9l4 3V5.7l-.3-.9C4.2 3.6 2 4.6 2 5.5z" />
    </svg>
  ),
  linkedin: (
    <svg className="neptune-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z" />
    </svg>
  ),
  github: (
    <svg className="neptune-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  ),
  instagram: (
    <svg className="neptune-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  ),
};

const OPEN_ICON = (
  <svg className="neptune-open-ico" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

/* candle: wax body, wick, brass dish and a flame point the fire canvas tracks */
function Candle({ x, h }) {
  return (
    <span className="nt-candle" style={{ left: `${x}%`, "--h": `${h}px` }}>
      <i className="nt-wick" />
      <i className="nt-flame-pt" data-flame="candle" />
      <i className="nt-dish" />
    </span>
  );
}

/* ---------- realistic candle fire: flame body, glow, soft particles ---------- */

const KINDS = {
  candle: { w: 2, rise: 1.1, life: 30, size: 4.2, conv: 0.035, count: 0.9, glow: 520, ga: 0.36, sway: 0.2, ember: 0 },
};

const COLOR_STOPS = [
  [0, 255, 252, 225],
  [0.22, 255, 222, 120],
  [0.5, 255, 150, 45],
  [0.8, 215, 66, 18],
  [1, 100, 22, 8],
];

function flameColor(t) {
  for (let i = 1; i < COLOR_STOPS.length; i += 1) {
    const b = COLOR_STOPS[i];
    if (t <= b[0]) {
      const a = COLOR_STOPS[i - 1];
      const k = (t - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
    }
  }
  return [100, 22, 8];
}

function Fire() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const root = canvas.parentElement;
    const els = Array.from(root.querySelectorAll("[data-flame]"));
    const sources = els.map((el, i) => ({ el, kind: el.dataset.flame, seed: i * 2.37 + 1, x: 0, y: 0, wind: 0, acc: 0 }));

    let w = 0;
    let h = 0;
    let sc = 1;
    let raf = 0;
    let last = performance.now();
    let time = 0;
    const parts = [];
    const motes = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00006,
      vy: -(0.00002 + Math.random() * 0.00006),
      s: 0.8 + Math.random() * 1.6,
      ph: Math.random() * 6.28,
    }));

    const resize = () => {
      const r = root.getBoundingClientRect();
      w = r.width || 1;
      h = r.height || 1;
      sc = Math.max(0.7, w / 1400);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const readSources = () => {
      const cr = canvas.getBoundingClientRect();
      const kx = cr.width ? w / cr.width : 1;
      const ky = cr.height ? h / cr.height : 1;
      sources.forEach((s) => {
        const r = s.el.getBoundingClientRect();
        s.x = (r.left - cr.left + r.width / 2) * kx;
        s.y = (r.top - cr.top + r.height / 2) * ky;
      });
    };

    const step = (dt) => {
      time += dt / 60;
      readSources();

      sources.forEach((s) => {
        const k = KINDS[s.kind];
        s.wind = Math.sin(time * 1.9 + s.seed) * 0.5 + Math.sin(time * 5.1 + s.seed * 1.7) * 0.25;

        s.acc += k.count * dt;
        while (s.acc >= 1) {
          s.acc -= 1;
          parts.push({
            s,
            k,
            x: s.x + (Math.random() - 0.5) * k.w * sc,
            y: s.y + (Math.random() - 0.5) * 2,
            sx: s.x,
            vx: (Math.random() - 0.5) * 0.4,
            vy: k.rise * sc * (0.7 + Math.random() * 0.6),
            age: 0,
            life: k.life * (0.7 + Math.random() * 0.6),
            size: k.size * sc * (0.65 + Math.random() * 0.7),
            a: 0.5 + Math.random() * 0.3,
            ph: Math.random() * 6.28,
          });
        }
      });

      for (let i = parts.length - 1; i >= 0; i -= 1) {
        const p = parts[i];
        p.age += dt;
        const t = p.age / p.life;
        if (t >= 1) {
          parts.splice(i, 1);
          continue;
        }
        p.vx += (p.sx - p.x) * p.k.conv * dt * (0.4 + t);
        p.x += (p.vx + p.s.wind * t * p.k.sway * 2 + Math.sin(time * 5 + p.ph) * 0.25 * t * p.k.sway * 3) * dt;
        p.y -= p.vy * dt;
        p.vy *= 1 - 0.008 * dt;
      }

      motes.forEach((m) => {
        m.x += m.vx * dt * 16;
        m.y += m.vy * dt * 16;
        if (m.y < -0.02) m.y = 1.02;
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      /* warm light thrown on the walls, flickering */
      sources.forEach((s) => {
        const k = KINDS[s.kind];
        const f =
          0.82 +
          0.1 * Math.sin(time * 9 + s.seed) +
          0.06 * Math.sin(time * 23 + s.seed * 3) +
          0.04 * Math.sin(time * 41 + s.seed * 5);
        const R = k.glow * sc * (0.95 + 0.1 * f);
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, R);
        g.addColorStop(0, `rgba(255,170,80,${k.ga * f})`);
        g.addColorStop(0.35, `rgba(255,120,40,${k.ga * f * 0.45})`);
        g.addColorStop(1, "rgba(255,90,20,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, R, 0, 6.2832);
        ctx.fill();
      });

      /* ambient dust drifting in the light */
      motes.forEach((m) => {
        const a = 0.1 + 0.1 * Math.sin(time * 1.5 + m.ph);
        ctx.fillStyle = `rgba(190,215,255,${a})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.s, 0, 6.2832);
        ctx.fill();
      });

      /* realistic candle flame body */
      sources.forEach((s) => {
        const f = 0.85 + 0.1 * Math.sin(time * 11 + s.seed) + 0.05 * Math.sin(time * 27 + s.seed * 3);
        const H = 30 * sc * f;
        const W = 6.5 * sc;
        const lean = s.wind * 3.2 * sc;
        const x = s.x;
        const y = s.y + 2;

        const body = (hh, ww, l) => {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x - ww, y - hh * 0.2, x - ww * 0.55, y - hh * 0.72, x + l, y - hh);
          ctx.bezierCurveTo(x + ww * 0.55, y - hh * 0.72, x + ww, y - hh * 0.2, x, y);
          ctx.closePath();
        };

        /* outer orange */
        let g = ctx.createLinearGradient(x, y, x, y - H);
        g.addColorStop(0, "rgba(255,140,40,.85)");
        g.addColorStop(0.5, "rgba(255,190,80,.8)");
        g.addColorStop(1, "rgba(255,120,30,.15)");
        ctx.fillStyle = g;
        body(H, W, lean);
        ctx.fill();

        /* bright inner core */
        g = ctx.createLinearGradient(x, y, x, y - H * 0.7);
        g.addColorStop(0, "rgba(255,255,235,.95)");
        g.addColorStop(1, "rgba(255,225,140,.2)");
        ctx.fillStyle = g;
        body(H * 0.68, W * 0.5, lean * 0.6);
        ctx.fill();

        /* blue base near the wick */
        const bg = ctx.createRadialGradient(x, y - 2 * sc, 0, x, y - 2 * sc, 4.5 * sc);
        bg.addColorStop(0, "rgba(110,150,255,.55)");
        bg.addColorStop(1, "rgba(110,150,255,0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(x, y - 2 * sc, 4.5 * sc, 0, 6.2832);
        ctx.fill();
      });

      /* flame particles */
      parts.forEach((p) => {
        const t = p.age / p.life;
        const [r, g, b] = flameColor(t);
        const a = p.a * Math.pow(1 - t, 1.3);
        const rad = p.size * (1 - t * 0.78) * 1.7;
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        grd.addColorStop(0, `rgba(${r | 0},${g | 0},${b | 0},${a})`);
        grd.addColorStop(0.5, `rgba(${r | 0},${g | 0},${b | 0},${a * 0.45})`);
        grd.addColorStop(1, `rgba(${r | 0},${g | 0},${b | 0},0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, 6.2832);
        ctx.fill();
      });

      ctx.globalCompositeOperation = "source-over";
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 16.67, 2.5);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };

    resize();
    for (let i = 0; i < 90; i += 1) step(1); /* start with fire already burning */

    if (reduce) {
      draw();
    } else {
      raf = requestAnimationFrame(frame);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(root);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="nt-fire" />;
}

/* ---------- moonlit blue temple (rendered into the panel background) ---------- */

function Backdrop() {
  return (
    <div className="neptune-backdrop" aria-hidden="true">
      <div className="nt-wall" />
      <div className="nt-moon" />
      <div className="nt-lintel" />

      <div className="nt-pillar is-left" />
      <div className="nt-pillar is-right" />

      <div className="nt-floor">
        <div className="nt-floor-grid" />
      </div>

      {/* only two candles in the whole temple */}
      <div className="nt-ledge is-left">
        <Candle x={50} h={78} />
      </div>
      <div className="nt-ledge is-right">
        <Candle x={50} h={66} />
      </div>

      <div className="nt-vignette" />
      <Fire />
    </div>
  );
}

function CopyButton({ value }) {
  const [status, setStatus] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied!");
    } catch {
      setStatus("Copy failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 1800);
  };

  return (
    <button type="button" className={`neptune-action ${status ? "is-done" : ""}`} onClick={copy} aria-label="Copy email address">
      <span role="status">{status || "⧉ Copy"}</span>
    </button>
  );
}

export default function Neptune() {
  const anchor = useRef(null);
  const [host, setHost] = useState(null);

  /* the page background layer belongs to the panel, so the temple is portalled into it */
  useEffect(() => {
    setHost(anchor.current?.closest(".info-screen")?.querySelector(".info-bg") ?? null);
  }, []);

  return (
    <>
      <span ref={anchor} hidden />
      {host && createPortal(<Backdrop />, host)}

      <section className="neptune-contact" aria-label="Contact">
        <p className="neptune-location">
          <svg className="neptune-pin" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
            <circle cx="12" cy="10" r="2.4" />
          </svg>
          {PROFILE.location}
        </p>

        <div className="neptune-intro">
          <p>
            I&apos;m MD Shahid Raza, an aspiring AIML Engineer passionate about Artificial Intelligence, Machine Learning, Generative AI and building intelligent applications.
          </p>
          <p>
            I&apos;m always interested in connecting with developers, AI enthusiasts, recruiters and technology professionals to exchange ideas, explore opportunities and collaborate on meaningful technical work. Feel free to reach out. I&apos;d be happy to connect.
          </p>
        </div>

        <div className="neptune-grid">
          {CONTACTS.map((c, i) => {
            const external = c.copy ? {} : { target: "_blank", rel: "noopener noreferrer" };
            return (
              <div key={c.id} className={`neptune-slot neptune-${c.id}`} style={{ "--i": i }}>
                <article className="neptune-env">
                  <span className={`neptune-medal is-${c.id}`} aria-hidden="true">
                    {ICONS[c.id]}
                  </span>

                  <a className="neptune-info" href={c.href} {...external}>
                    <small>{c.label}</small>
                    <strong>{c.value}</strong>
                  </a>

                  {c.copy ? (
                    <CopyButton value={c.value} />
                  ) : (
                    <a className="neptune-action neptune-round" href={c.href} {...external} aria-label={`Open ${c.label}`}>
                      {OPEN_ICON}
                    </a>
                  )}
                </article>
              </div>
            );
          })}
        </div>

        {/* view the resume in a new tab (no download) */}
        <a className="neptune-resume" href={PROFILE.resume} target="_blank" rel="noopener noreferrer">
          <svg className="neptune-dl" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          View My Resume
        </a>
      </section>
    </>
  );
}