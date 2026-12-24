
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./Jupiter.css";

/* ================= ACHIEVEMENT DATA ================= */

const RAW_ACHIEVEMENTS = [
  {
    title: "Oracle Cloud Infrastructure 2025 Certified Generative AI Professional",
    org: "Oracle",
    category: "Generative AI",
    type: "Professional Certification",
    issued: "November 01, 2025",
    expires: "November 01, 2027",
    credentialId: "103052681OCI25GAIOCP",
    status: "CERTIFIED",
  },
  {
    title: "Agentic AI Certified Foundations Associate",
    org: "Oracle",
    category: "Agentic AI",
    type: "Professional Certification",
    issued: "December 2026",
    credentialId: "103052681AAI26OFA",
    status: "CERTIFIED",
  },
  {
    title: "Microsoft Certified: Fabric Data Engineer Associate",
    org: "Microsoft",
    category: "Data Engineering",
    type: "Professional Certification",
    issued: "December 2026",
    expires: "December 2027",
    credentialId: "581767E131CD33DA",
    status: "CERTIFIED",
  },
  {
    title: "Oracle Cloud Infrastructure Certified AI Foundations Associate",
    org: "Oracle",
    category: "Artificial Intelligence",
    type: "Professional Certification",
    issued: "July 05, 2026",
    credentialId: "103052681OCI26AICFA",
    status: "CERTIFIED",
  },
  {
    title: "BCG: Data Science Job Simulation",
    org: "Boston Consulting Group (BCG)",
    category: "Data Science",
    type: "Job Simulation",
    issued: "December 2026",
    credentialId: "6b171efbb1b4fbc538e328b4",
    status: "COMPLETED",
  },
  {
    title: "Tata: GenAI Powered Data Analytics Job Simulation",
    org: "Tata Group",
    category: "Generative AI & Data Analytics",
    type: "Job Simulation",
    issued: "June 2026",
    credentialId: "B8ijJTi7bF2i82Rnc",
    status: "COMPLETED",
  },
  {
    title: "Walmart USA: Advanced Software Engineering Job Simulation",
    org: "Walmart",
    category: "Software Engineering",
    type: "Job Simulation",
    issued: "June 2026",
    credentialId: "dnC4Rk9WKqxTB4ZF3",
    status: "COMPLETED",
  },
  {
    title: "Deloitte: Data Analytics Job Simulation",
    org: "Deloitte",
    category: "Data Analytics",
    type: "Job Simulation",
    issued: "June 26, 2026",
    credentialId: "691f7621d0bc3ccda464248a",
    status: "COMPLETED",
  },
];

const ACHIEVEMENTS = RAW_ACHIEVEMENTS.map((item, index) => {
  const metaParts = [
    item.issued ? `Issued: ${item.issued}` : null,
    item.expires ? `Expires: ${item.expires}` : null,
    item.credentialId ? `ID: ${item.credentialId}` : null,
  ].filter(Boolean);

  return {
    ...item,
    n: String(index + 1).padStart(2, "0"),
    sub: metaParts.length ? metaParts.join(" · ") : null,
  };
});

const TOTAL = ACHIEVEMENTS.length;
const CERT_COUNT = ACHIEVEMENTS.filter((a) => a.status === "CERTIFIED").length;
const SIM_COUNT = ACHIEVEMENTS.filter((a) => a.status === "COMPLETED").length;

/* ================= CERTIFICATE FILES ================= */

const FOUND_FILES = import.meta.glob(
  "../assets/certificates/*.{png,jpg,jpeg,webp,avif,pdf}",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

// Verified certificate files mapped by milestone number ("01"–"08").
const CERTIFICATE_FILES = {
  "01": "oracle-genai-2025.jpg",
  "02": "oracle-agentic-ai.jpg",
  "03": "microsoft-fabric.png",
  "04": "oracle-ai-foundations.jpg",
  "05": "bcg-data-science.jpg",
  "06": "tata-data-viz.jpg",
  "07": "walmart-swe.jpg",
  "08": "deloitte-data-analytics.jpg",
};

const CERT_MAP = Object.fromEntries(
  Object.entries(CERTIFICATE_FILES).map(([number, filename]) => {
    const found = Object.entries(FOUND_FILES).find(
      ([path]) => path.split("/").pop() === filename
    );

    return [number, found?.[1] || null];
  })
);

const isPdf = (url) => /\.pdf(\?|#|$)/i.test(url || "");

/* PARTICLES*/

const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  x: `${(i * 37 + 11) % 100}%`,
  s: `${2 + ((i * 5) % 3)}px`,
  t: `${16 + ((i * 7) % 14)}s`,
  dl: `${-((i * 3) % 17)}s`,
  dx: `${((i % 5) - 2) * 36}px`,
}));

/*CERTIFICATE VIEWER*/

const ZOOM_MIN = 1;
const ZOOM_MAX = 4;
const ZOOM_STEP = 0.5;

function CertificateViewer({ index, onClose, onChange }) {
  const item = ACHIEVEMENTS[index];
  const url = CERT_MAP[item.n];
  const pdf = isPdf(url);

  const [zoom, setZoom] = useState(1);
  const [failed, setFailed] = useState(false);

  const closeRef = useRef(null);

  useEffect(() => {
    setZoom(1);
    setFailed(false);
  }, [index]);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const go = useCallback(
    (step) => {
      onChange((index + step + TOTAL) % TOTAL);
    },
    [index, onChange]
  );

  const zoomBy = useCallback((step) => {
    setZoom((current) =>
      Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, current + step))
    );
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;

      if (
        target &&
        (target.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      ) {
        return;
      }

      const key = event.key;

      if (
        ![
          "Escape",
          "ArrowLeft",
          "ArrowRight",
          "+",
          "=",
          "-",
          "_",
          "0",
        ].includes(key)
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      if (key === "Escape") onClose();
      else if (key === "ArrowLeft") go(-1);
      else if (key === "ArrowRight") go(1);
      else if (key === "+" || key === "=") zoomBy(ZOOM_STEP);
      else if (key === "-" || key === "_") zoomBy(-ZOOM_STEP);
      else if (key === "0") setZoom(1);
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [go, zoomBy, onClose]);

  const available = Boolean(url) && !failed;
  const canZoom = available && !pdf;

  return createPortal(
    <div
      className="jupiter-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`Certificate: ${item.title}`}
    >
      <div
        className="jupiter-viewer-backdrop"
        onClick={onClose}
      />

      <div className="jupiter-viewer-panel">
        <header className="jupiter-viewer-head">
          <div className="jupiter-viewer-titles">
            <p className="jupiter-viewer-tag">
              CERTIFICATE {item.n} / {String(TOTAL).padStart(2, "0")}
            </p>

            <h2>{item.title}</h2>

            <p className="jupiter-viewer-org">
              {item.org}
              {item.sub ? ` · ${item.sub}` : ""}
            </p>
          </div>

          <button
            ref={closeRef}
            type="button"
            className="jupiter-viewer-close"
            onClick={onClose}
            aria-label="Close certificate viewer"
          >
            ×
          </button>
        </header>

        <div className="jupiter-viewer-stage">
          {available && pdf && (
            <iframe
              className="jupiter-viewer-pdf"
              src={url}
              title={`${item.title} certificate`}
            />
          )}

          {available && !pdf && (
            <img
              className={`jupiter-viewer-img ${
                zoom > 1 ? "jupiter-is-zoomed" : ""
              }`}
              style={
                zoom > 1
                  ? { width: `${zoom * 100}%` }
                  : undefined
              }
              src={url}
              alt={`${item.title} — ${item.org}`}
              draggable={false}
              onError={() => setFailed(true)}
              onDoubleClick={() =>
                setZoom((current) => (current > 1 ? 1 : 2))
              }
            />
          )}

          {!available && (
            <div className="jupiter-viewer-empty">
              <span aria-hidden="true">◌</span>

              <strong>
                Certificate preview is not available yet
              </strong>

              <p>
                The file for this achievement hasn&apos;t been added
                to the portfolio or could not be loaded.
              </p>
            </div>
          )}
        </div>

        <footer className="jupiter-viewer-foot">
          <button
            type="button"
            className="jupiter-viewer-btn"
            onClick={() => go(-1)}
          >
            ◀ PREVIOUS
          </button>

          <div
            className="jupiter-viewer-zoom"
            role="group"
            aria-label="Zoom"
          >
            <button
              type="button"
              className="jupiter-viewer-btn"
              onClick={() => zoomBy(-ZOOM_STEP)}
              disabled={!canZoom || zoom <= ZOOM_MIN}
              aria-label="Zoom out"
            >
              −
            </button>

            <span className="jupiter-viewer-level">
              {pdf && available
                ? "PDF"
                : `${Math.round(zoom * 100)}%`}
            </span>

            <button
              type="button"
              className="jupiter-viewer-btn"
              onClick={() => zoomBy(ZOOM_STEP)}
              disabled={!canZoom || zoom >= ZOOM_MAX}
              aria-label="Zoom in"
            >
              +
            </button>

            <button
              type="button"
              className="jupiter-viewer-btn"
              onClick={() => setZoom(1)}
              disabled={!canZoom || zoom === 1}
            >
              FIT
            </button>
          </div>

          <button
            type="button"
            className="jupiter-viewer-btn"
            onClick={() => go(1)}
          >
            NEXT ▶
          </button>
        </footer>
      </div>
    </div>,
    document.body
  );
}

/*  HEADING*/

const HEADING = ["Certifications &", "Achievements"];

/*  HANGING LAMP */

function HangingLamp({ on, onToggle }) {
  return (
    <div className="jupiter-lamp">
      <div className="jupiter-lamp-hang">
        <span className="jupiter-lamp-wire" aria-hidden="true" />

        <svg
          className="jupiter-lamp-svg"
          viewBox="0 0 120 140"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id="jl-shade" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#07090c" />
              <stop offset="0.22" stopColor="#1b1f25" />
              <stop offset="0.38" stopColor="#4a515b" />
              <stop offset="0.52" stopColor="#20252c" />
              <stop offset="0.8" stopColor="#0a0c0f" />
              <stop offset="1" stopColor="#050607" />
            </linearGradient>

            <linearGradient id="jl-metal" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#14171b" />
              <stop offset="0.45" stopColor="#7a828d" />
              <stop offset="1" stopColor="#14171b" />
            </linearGradient>

            <linearGradient id="jl-rim" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#2c3138" />
              <stop offset="1" stopColor="#090b0e" />
            </linearGradient>

            <radialGradient id="jl-inner-off" cx="0.5" cy="0.5" r="0.6">
              <stop offset="0" stopColor="#4a3524" />
              <stop offset="1" stopColor="#14100c" />
            </radialGradient>

            <radialGradient id="jl-inner-on" cx="0.5" cy="0.5" r="0.6">
              <stop offset="0" stopColor="#fff3c4" />
              <stop offset="0.55" stopColor="#ffb35c" />
              <stop offset="1" stopColor="#d85b32" />
            </radialGradient>

            <radialGradient id="jl-bulb-off" cx="0.4" cy="0.35" r="0.75">
              <stop offset="0" stopColor="#9aa0a8" />
              <stop offset="0.5" stopColor="#3d4248" />
              <stop offset="1" stopColor="#15181c" />
            </radialGradient>

            <radialGradient id="jl-bulb-on" cx="0.5" cy="0.45" r="0.6">
              <stop offset="0" stopColor="#fffbe8" />
              <stop offset="0.4" stopColor="#ffe3a0" />
              <stop offset="1" stopColor="#ffb35c" />
            </radialGradient>

            <radialGradient id="jl-halo" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffc880" stopOpacity="0.6" />
              <stop offset="0.45" stopColor="#ff9a55" stopOpacity="0.22" />
              <stop offset="1" stopColor="#ff9a55" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle
            className="jupiter-lamp-halo"
            cx="60"
            cy="118"
            r="72"
            fill="url(#jl-halo)"
          />

          <rect x="53" y="0" width="14" height="16" rx="2.5" fill="url(#jl-metal)" />
          <path d="M53 5h14M53 9h14" stroke="#000" strokeOpacity="0.5" strokeWidth="0.8" />
          <rect x="50" y="14" width="20" height="8" rx="2" fill="url(#jl-metal)" />
          <rect x="52" y="22" width="16" height="8" fill="url(#jl-metal)" />

          <path
            d="M60 26 C34 26 16 64 9 112 H111 C104 64 86 26 60 26 Z"
            fill="url(#jl-shade)"
          />

          <path
            d="M41 42 C29 60 23 83 20 104"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.22"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          <path
            d="M82 48 C88 64 92 82 94 100"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.07"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          <ellipse cx="60" cy="112" rx="51" ry="7" fill="url(#jl-rim)" />

          <ellipse
            cx="60"
            cy="113"
            rx="46"
            ry="5"
            fill="url(#jl-inner-off)"
            className="jupiter-lamp-off"
          />

          <ellipse
            cx="60"
            cy="113"
            rx="46"
            ry="5"
            fill="url(#jl-inner-on)"
            className="jupiter-lamp-on"
          />

          <path
            className="jupiter-lamp-rimlit"
            d="M9 112 A51 7 0 0 0 111 112"
            fill="none"
            stroke="#ffb35c"
            strokeWidth="1.6"
          />

          <circle
            cx="60"
            cy="116"
            r="12"
            fill="url(#jl-bulb-off)"
            className="jupiter-lamp-off"
          />

          <circle
            cx="60"
            cy="116"
            r="12"
            fill="url(#jl-bulb-on)"
            className="jupiter-lamp-on"
          />

          <path
            d="M55 110 L55 115 Q60 123 65 115 L65 110"
            fill="none"
            stroke="#ffcf8a"
            strokeWidth="1"
            className="jupiter-lamp-on"
          />
        </svg>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Toggle hanging lamp"
        className="jupiter-lamp-switch"
        onClick={onToggle}
      >
        <span className="jupiter-lamp-knob" aria-hidden="true" />

        <span className="jupiter-lamp-label" aria-hidden="true">
          {on ? "ON" : "OFF"}
        </span>
      </button>
    </div>
  );
}

/* JUPITER COMPONENT */

export default function Jupiter({
  onBack,
  onPrevious,
  onNext,
  prevName,
  nextName,
}) {
  const [cycle, setCycle] = useState(0);
  const [viewer, setViewer] = useState(null);
  const [lightOn, setLightOn] = useState(false);

  const openerRef = useRef(null);

  const toggleLight = useCallback(() => {
    setLightOn((current) => !current);
  }, []);

  const replay = useCallback(() => {
    setCycle((current) => current + 1);
  }, []);

  const openViewer = useCallback((index, trigger) => {
    openerRef.current = trigger || null;
    setViewer(index);
  }, []);

  const closeViewer = useCallback(() => {
    setViewer(null);

    const opener = openerRef.current;

    if (opener) {
      requestAnimationFrame(() => {
        opener.focus?.();
      });
    }
  }, []);

  const prevLabel = (prevName || "MARS").toUpperCase();
  const nextLabel = (nextName || "SATURN").toUpperCase();

  return (
    <main
      className={`jupiter-page ${
        lightOn ? "jupiter-lit" : ""
      }`}
      aria-label="Jupiter — Certifications and Achievements"
    >
      {/* BACKGROUND  */}

      <div
        className="jupiter-bg"
        aria-hidden="true"
        key={`bg-${cycle}`}
      >
        <div className="jupiter-grid" />

        <div className="jupiter-planet" />

        <svg
          className="jupiter-orbits"
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <ellipse
            cx="760"
            cy="300"
            rx="620"
            ry="190"
            transform="rotate(-14 760 300)"
          />

          <ellipse
            cx="760"
            cy="300"
            rx="520"
            ry="150"
            transform="rotate(-14 760 300)"
          />

          <ellipse
            cx="760"
            cy="300"
            rx="420"
            ry="112"
            transform="rotate(-14 760 300)"
          />

          <path d="M-40 470 C 220 420, 520 520, 1040 430" />
          <path d="M-40 520 C 260 470, 560 570, 1040 490" />
        </svg>

        <div className="jupiter-particles">
          {PARTICLES.map((particle, index) => (
            <span
              key={index}
              className="jupiter-particle"
              style={{
                "--x": particle.x,
                "--s": particle.s,
                "--t": particle.t,
                "--dl": particle.dl,
                "--dx": particle.dx,
              }}
            />
          ))}
        </div>

        <span className="jupiter-frame jupiter-f-tl" />
        <span className="jupiter-frame jupiter-f-tr" />
        <span className="jupiter-frame jupiter-f-bl" />
        <span className="jupiter-frame jupiter-f-br" />
      </div>

      {/* MAIN STAGE  */}

      <div className="jupiter-stage" key={cycle}>
        {/* LEFT COLUMN */}

        <section className="jupiter-left">
          <p className="jupiter-eyebrow"></p>

          <h1 className="jupiter-title">
            {HEADING.map((line, index) => (
              <span className="jupiter-line" key={line}>
                <span data-text={line}>
                  {index === 0
                    ? "Certifications &"
                    : "Achievements"}
                </span>
              </span>
            ))}
          </h1>

          <p className="jupiter-sub">
            LEARNING MILESTONES &amp; RECOGNITION
          </p>

          <div className="jupiter-actions">
            <button
              type="button"
              className="jupiter-btn"
              onClick={replay}
            >
              <span aria-hidden="true">↻</span>
              REPLAY ANIMATION
            </button>

            <button
              type="button"
              className="jupiter-btn"
              onClick={onBack}
              disabled={!onBack}
            >
              <span aria-hidden="true">←</span>
              BACK TO SOLAR SYSTEM
            </button>
          </div>

          <nav
            className="jupiter-nav"
            aria-label="Planet navigation"
          >
            <button
              type="button"
              className="jupiter-navcard jupiter-is-prev"
              onClick={onPrevious}
              disabled={!onPrevious}
            >
              <span className="jupiter-arrow" aria-hidden="true" />

              <span className="jupiter-navtext">
                <small>PREVIOUS</small>
                <strong>{prevLabel}</strong>
              </span>
            </button>

            <button
              type="button"
              className="jupiter-navcard jupiter-is-next"
              onClick={onNext}
              disabled={!onNext}
            >
              <span className="jupiter-navtext">
                <small>NEXT</small>
                <strong>{nextLabel}</strong>
              </span>

              <span className="jupiter-arrow" aria-hidden="true" />
            </button>
          </nav>

          <p className="jupiter-coords" aria-hidden="true"></p>
        </section>

        {/* RIGHT COLUMN */}

        <section
          className="jupiter-right"
          aria-label="Achievement records"
        >
          <header className="jupiter-listhead" aria-hidden="true">
            <span>
              {String(CERT_COUNT).padStart(2, "0")} PROFESSIONAL CERTIFICATIONS ·{" "}
              {String(SIM_COUNT).padStart(2, "0")} JOB SIMULATIONS
            </span>

            <span>
              {String(TOTAL).padStart(2, "0")} VERIFIED LEARNING MILESTONES
            </span>
          </header>

          <ol className="jupiter-list">
            {ACHIEVEMENTS.map((achievement, index) => (
              <li
                className="jupiter-card"
                key={achievement.n}
                style={{ "--i": index }}
              >
                <div className="jupiter-card-inner">
                  <span className="jupiter-corner jupiter-c-tl" />
                  <span className="jupiter-corner jupiter-c-tr" />
                  <span className="jupiter-corner jupiter-c-bl" />
                  <span className="jupiter-corner jupiter-c-br" />

                  <div className="jupiter-badge">
                    <span className="jupiter-hex">
                      <b>{achievement.n}</b>
                    </span>
                  </div>

                  <div className="jupiter-card-body">
                    <p className="jupiter-tag">
                      MILESTONE {achievement.n} /{" "}
                      {String(TOTAL).padStart(2, "0")} ·{" "}
                      {achievement.type.toUpperCase()} ·{" "}
                      {achievement.category.toUpperCase()}
                    </p>

                    <h2 className="jupiter-card-title">
                      {achievement.title}
                    </h2>

                    <p className="jupiter-org">
                      {achievement.org}
                    </p>

                    {achievement.sub && (
                      <p className="jupiter-org-sub">
                        {achievement.sub}
                      </p>
                    )}
                  </div>

                  <div className="jupiter-card-side">
                    <span className="jupiter-status">
                      <i aria-hidden="true" />
                      {achievement.status}
                    </span>

                    <button
                      type="button"
                      className="jupiter-view-btn"
                      onClick={(event) =>
                        openViewer(index, event.currentTarget)
                      }
                      aria-label={`View certificate: ${achievement.title}`}
                    >
                      <span aria-hidden="true">▣</span>
                      VIEW CERTIFICATE
                    </button>
                  </div>

                  <span className="jupiter-sweep" aria-hidden="true" />
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/*AMBIENT LIGHT  */}

      <div className="jupiter-light" aria-hidden="true" />

      {/* HANGING LAMP  */}

      <HangingLamp
        on={lightOn}
        onToggle={toggleLight}
      />

      {/*  CERTIFICATE VIEWER */}

      {viewer !== null && (
        <CertificateViewer
          index={viewer}
          onClose={closeViewer}
          onChange={setViewer}
        />
      )}
    </main>
  );
}
