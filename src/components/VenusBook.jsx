import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./VenusBook.css";

/* Education data (same verified data as before, nothing invented) */
const SPREADS = [
  {
    id: "university",
    chapter: "The Beginning of My Engineering Journey",
    title: "TIT Excellence",
    image: "/images/tit-excellence.jpg",
    imageAlt: "TIT Excellence",
    heading: "Bachelor of Technology (B.Tech)",
    details: [
      ["Department", "Computer Science and Engineering"],
      ["Specialization", "Artificial Intelligence & Machine Learning"],
      ["Institution", "TIT Excellence"],
      ["Status", "Currently Pursuing"],
      ["Expected Graduation", "2028"],
    ],
    description:
      "I am pursuing a Bachelor of Technology in Computer Science and Engineering, specializing in Artificial Intelligence and Machine Learning. My academic journey is focused on understanding intelligent systems, developing technical expertise and building practical solutions using modern technologies.",
    poem: "Not just a degree, but a dream taking flight,\nA thousand possibilities waiting in sight.\nWith every line of code, a new vision I see,\nThe future of intelligence begins with me.",
  },
  {
    id: "class-twelve",
    chapter: "The Foundation of My Dreams",
    title: "DAV Public School, Sawang",
    image: "/images/class-xii.jpg",
    imageAlt: "DAV Public School, Sawang",
    heading: "Higher Secondary Education",
    details: [
      ["Qualification", "Class XII"],
      ["Institution", "DAV Public School, Sawang"],
      ["Location", "Jharkhand, India"],
      ["Academic Year", "2023–2024"],
    ],
    description:
      "My higher secondary education was an important chapter in my life. It helped shape my academic foundation and encouraged me to continue exploring the world of knowledge and technology.",
    poem: "Every foundation begins unseen,\nWith little dreams and a heart so keen.\nThose early pages helped me grow,\nAnd planted the seeds of all I know.",
  },
  {
    id: "class-ten",
    chapter: "Where the Journey Took Shape",
    title: "St. Paul's Modern School",
    image: "/images/class-x.jpg",
    imageAlt: "St. Paul's Modern School",
    heading: "Secondary Education",
    details: [
      ["Qualification", "Class X"],
      ["Institution", "St. Paul's Modern School"],
      ["Location", "Bokaro Thermal, Jharkhand, India"],
      ["Academic Year", "2020–2021"],
    ],
    description:
      "This chapter represents the beginning of my academic journey, where curiosity, learning and determination started shaping my future ambitions.",
    poem: "Before the world could know my name,\nI learned to rise, to try again.\nThe smallest steps, though often slow,\nCan lead to dreams we never know.",
  },
  {
    id: "academic-focus",
    chapter: "The World of Artificial Intelligence",
    title: "Areas of Academic Interest",
    image: "/images/academic-focus.jpg",
    imageAlt: "AI & Computing — Academic Specialization",
    heading: "My Academic Specialization",
    details: [
      ["Core AI", "Artificial Intelligence, Machine Learning, Deep Learning"],
      ["Generative AI", "Generative AI, Large Language Models"],
      ["Engineering", "Software Development, Intelligent Applications"],
    ],
    description:
      "My interests extend beyond traditional education. I am passionate about exploring Artificial Intelligence, Machine Learning and modern software technologies. I enjoy transforming theoretical knowledge into practical applications through projects and continuous learning.",
    poem: "From human thought to machines that learn,\nThere are endless horizons for minds that yearn.\nWith knowledge as my wings and innovation as my art,\nI build the future, one idea at heart.",
  },
];

const N = SPREADS.length; // 4 spreads
const SHEETS = N + 1; // cover + 4 leaves
const PW = 470; // page width  (design px, scaled to fit screen)
const PH = 620; // page height

const AUTO_OPEN_DELAY = 2500;
const READ_TIME = 900; // short pause AFTER the pen finishes, then the page turns
const FLIP_MS = 1300;
const STAGGER = 110;
const WRITE_MS = 30; // one letter every 30ms

const prefersReduced = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ---------- PEN WRITING ---------- */

function useWriter(total, run, reduced, onDone) {
  const [n, setN] = useState(0);
  const doneRef = useRef(false);
  const cb = useRef(onDone);
  cb.current = onDone;

  useEffect(() => {
    if (!run) return undefined;

    if (doneRef.current || reduced) {
      doneRef.current = true;
      setN(total);
      cb.current();
      return undefined;
    }

    let c = 0;
    setN(0);
    const id = setInterval(() => {
      c += 1;
      setN(c);
      if (c >= total) {
        clearInterval(id);
        doneRef.current = true;
        cb.current();
      }
    }, WRITE_MS);

    return () => clearInterval(id);
  }, [run, total, reduced]);

  return n;
}

function Pen() {
  return (
    <span className="venus-pen" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="34" height="34">
        <path d="M2 38 L9 24 L16 31 Z" fill="#2e1608" />
        <path d="M9 24 L30 3 L37 10 L16 31 Z" fill="#d6a647" stroke="#6b4416" strokeWidth="1" />
        <path d="M30 3 L33 0 L40 7 L37 10 Z" fill="#7a1f1a" />
      </svg>
    </span>
  );
}

function RightPage({ spread, index, run, onDone }) {
  const reduced = prefersReduced();

  const lines = [
    { cls: "venus-ink-title", text: spread.title },
    { cls: "venus-ink-heading", text: spread.heading },
    ...spread.details.map(([l, v]) => ({ cls: "venus-ink-row", text: `${l}: ${v}`, label: l.length + 1 })),
    { cls: "venus-ink-desc", text: spread.description },
    ...(spread.poem ? [{ cls: "venus-ink-poem", text: spread.poem, isPoem: true }] : []),
  ];
  const total = lines.reduce((s, l) => s + l.text.length, 0);
  const n = useWriter(total, run, reduced, onDone);

  const writing = run && n < total;

  return (
    <div className="venus-paper venus-face-r">
      <div className="venus-page-topline">
        <span>Chapter {index + 1}</span>
        <span>{spread.chapter}</span>
      </div>

      <div className="venus-page-content">
        {lines.map((l, i) => {
          const start = lines.slice(0, i).reduce((sum, x) => sum + x.text.length, 0);
          const take = Math.max(0, Math.min(n - start, l.text.length));
          const active = writing && n >= start && n < start + l.text.length;
          const shown = l.text.slice(0, take);
          const lab = l.label ? shown.slice(0, l.label) : "";
          const rest = l.label ? shown.slice(l.label) : shown;

          return (
            <div key={i}>
              <p
                className={`venus-ink ${l.cls}`}
                style={
                  l.isPoem
                    ? {
                        fontStyle: "italic",
                        fontSize: "11px",
                        lineHeight: 1.45,
                        whiteSpace: "pre-line",
                        marginTop: "8px",
                        paddingLeft: "10px",
                        borderLeft: "2px solid rgba(168, 108, 36, 0.45)",
                        color: "#5b391a",
                      }
                    : undefined
                }
              >
                <span className="venus-ghost" aria-hidden="true">{l.text}</span>
                <span className="venus-live" aria-label={l.text}>
                  {lab && <em>{lab}</em>}
                  {rest}
                  {active && <Pen />}
                </span>
              </p>
              {i === 0 && <div className="venus-page-divider"><span>♀</span></div>}
            </div>
          );
        })}
      </div>

      <div className="venus-page-footer">
        <span>MD Shahid Raza</span>
        <span>{index + 1}</span>
      </div>
    </div>
  );
}

function LeftPage({ spread, index, run }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="venus-paper venus-face-l">
      <div className="venus-page-topline">
        <span>Venus Archives</span>
        <span>{String(index + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</span>
      </div>

      <figure className="venus-photo-frame">
        <i className="venus-corner c1" /><i className="venus-corner c2" />
        <i className="venus-corner c3" /><i className="venus-corner c4" />
        {failed ? (
          <div className="venus-photo-missing">
            <b>♀</b>
            <span>Photograph to be added</span>
          </div>
        ) : (
          <img
            className={`venus-photo ${run ? "is-in" : ""}`}
            src={spread.image}
            alt={spread.imageAlt}
            draggable="false"
            onError={() => setFailed(true)}
          />
        )}
        <figcaption>{spread.imageAlt}</figcaption>
      </figure>

      <div className="venus-page-footer">
        <span>The journey of learning</span>
        <span />
      </div>
    </div>
  );
}

function Endpaper() {
  return (
    <div className="venus-paper venus-face-l venus-endpaper">
      <b>♀</b>
      <span>End of the archive</span>
      <p
        style={{
          fontStyle: "italic",
          fontSize: "11.5px",
          lineHeight: 1.55,
          whiteSpace: "pre-line",
          textAlign: "center",
          marginTop: "14px",
          opacity: 0.85,
          maxWidth: "300px",
        }}
      >
        {"The book may close, but dreams remain,\nEach new horizon calls again.\nFor knowledge has no final page,\nAnd every tomorrow begins a new age."}
      </p>
    </div>
  );
}

/* ---------- THE BOOK ---------- */

export default function VenusBook({ onReplay, onClose, onWarp, prevId, nextId }) {
  const [flipped, setFlipped] = useState(0); // 0 = closed, 1..4 = spread 1..4 visible
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [move, setMove] = useState(null);
  const [written, setWritten] = useState({});
  const [epoch, setEpoch] = useState(0);
  const [scale, setScale] = useState(0.8);

  const stageRef = useRef(null);
  const anchorRef = useRef(null);
  const [host, setHost] = useState(null);
  const flippedRef = useRef(0);
  const busyRef = useRef(false);
  const turnTimer = useRef(null);
  const openTimer = useRef(null);

  const cur = flipped - 1; // current spread index, -1 when closed
  const isOpen = flipped > 0;

  /* render inside the planet screen itself so it is never hidden behind it */
  useEffect(() => {
    setHost(anchorRef.current?.closest(".info-screen") || document.body);
  }, []);

  /* fit the book to the full-screen stage */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !host) return undefined;
    const calc = () => {
      const byW = (stage.clientWidth - 16) / (PW * 2 + 40);
      const byH = stage.clientHeight / (PH + 36);
      setScale(Math.max(0.3, Math.min(2.2, byW, byH)));
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [host]);

  const go = useCallback((target, { manual = false, force = false } = {}) => {
    if (target < 0 || target > N || target === flippedRef.current) return;
    if (busyRef.current && !force) return;

    const from = flippedRef.current;
    const count = Math.abs(target - from);

    busyRef.current = true;
    setBusy(true);
    setMove({ lo: Math.min(from, target), hi: Math.max(from, target), back: target < from });

    flippedRef.current = target;
    setFlipped(target);
    if (manual) setPlaying(false);

    clearTimeout(turnTimer.current);
    turnTimer.current = setTimeout(() => {
      busyRef.current = false;
      setBusy(false);
      setMove(null);
    }, FLIP_MS + (count - 1) * STAGGER + 80);
  }, []);

  const markWritten = useCallback((k) => {
    setWritten((w) => (w[k] ? w : { ...w, [k]: true }));
  }, []);

  const openBook = useCallback(() => {
    clearTimeout(openTimer.current);
    if (flippedRef.current > 0) return;
    setWritten({});
    go(1, { force: true });
    setPlaying(true);
  }, [go]);

  const closeBook = useCallback(() => {
    clearTimeout(openTimer.current);
    setPlaying(false);
    go(0, { force: true });
  }, [go]);

  const nextPage = useCallback(() => {
    if (flippedRef.current >= 1) go(flippedRef.current + 1, { manual: true });
  }, [go]);

  const previousPage = useCallback(() => {
    if (flippedRef.current >= 2) go(flippedRef.current - 1, { manual: true });
  }, [go]);

  const pauseBook = useCallback(() => setPlaying(false), []);

  const playBook = useCallback(() => {
    if (flippedRef.current >= 1 && flippedRef.current < N) setPlaying(true);
  }, []);

  const restartBook = useCallback(() => {
    clearTimeout(openTimer.current);
    setWritten({});
    setEpoch((e) => e + 1);
    if (flippedRef.current === 0) {
      go(1, { force: true });
    } else if (flippedRef.current > 1) {
      go(1, { force: true });
    }
    setPlaying(true);
  }, [go]);

  /* open by itself after a short delay */
  useEffect(() => {
    openTimer.current = setTimeout(() => {
      setWritten({});
      go(1);
      setPlaying(true);
    }, AUTO_OPEN_DELAY);
    return () => clearTimeout(openTimer.current);
  }, [go]);

  /* autoplay: wait for the pen to finish, give reading time, then turn */
  useEffect(() => {
    if (!playing || busy || cur < 0) return undefined;

    if (cur >= N - 1) {
      setPlaying(false); // stop on the last spread, no looping
      return undefined;
    }
    if (!written[cur]) return undefined;

    const t = setTimeout(() => go(flippedRef.current + 1), READ_TIME);
    return () => clearTimeout(t);
  }, [playing, busy, cur, written, go]);

  /* keyboard */
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      if (t?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName || "")) return;
      if (flippedRef.current === 0) {
        if (e.key === "Enter") openBook();
        return;
      }
      if (e.key === "ArrowRight") { e.preventDefault(); nextPage(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); previousPage(); }
      if (e.key === "Escape") closeBook();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openBook, nextPage, previousPage, closeBook]);

  useEffect(
    () => () => {
      clearTimeout(turnTimer.current);
      clearTimeout(openTimer.current);
    },
    []
  );

  const page = (
    <div className="venus-book-experience">
      <div className="venus-top-controls">
        <button type="button" onClick={onReplay}>↻ Replay animation</button>
        <button type="button" onClick={onClose}>← Back to Solar System</button>
        <button type="button" onClick={() => onWarp?.(prevId)}>◀ Previous</button>
        <button type="button" onClick={() => onWarp?.(nextId)}>Next ▶</button>
      </div>

      <div className="venus-book-atmosphere" aria-hidden="true">
        <span className="venus-book-glow venus-glow-one" />
        <span className="venus-book-glow venus-glow-two" />
        <span className="venus-book-stars" />

        {/* water level follows the pages: 0 when closed, full after the last spread */}
        <div
          className="venus-water"
          style={{ height: `${(flipped / N) * 100}%`, opacity: flipped ? 1 : 0 }}
        >
          {["a", "b"].map((id) => (
            <svg key={id} className={`venus-wave venus-wave-${id}`} viewBox="0 0 1200 40" preserveAspectRatio="none">
              <path d="M0 20 Q150 0 300 20 T600 20 T900 20 T1200 20 V40 H0 Z" />
            </svg>
          ))}
        </div>
      </div>

      <div className="venus-book-heading">
        <h3>My Educational Journey</h3>
        <p
          style={{
            fontStyle: "italic",
            fontSize: "12px",
            lineHeight: 1.45,
            opacity: 0.82,
            margin: "4px auto 0",
            maxWidth: "660px",
            color: "#ffd9a0",
          }}
        >
          “Between the pages of time, my dreams take flight · Each lesson a star, each challenge a light · I walk through knowledge, with courage as my guide · Building tomorrow, with curiosity by my side.”
        </p>
      </div>

      <div className="venus-book-stage" ref={stageRef}>
        <div
          className={`venus-book ${isOpen ? "is-open" : ""}`}
          style={{
            transform: `scale(${scale}) translateX(${isOpen ? 0 : -PW / 2}px) rotateX(6deg)`,
          }}
        >
          <span className="venus-base venus-base-l" aria-hidden="true" />
          <span className="venus-base venus-base-r" aria-hidden="true" />
          <span className="venus-stack venus-stack-l" aria-hidden="true" />
          <span className="venus-stack venus-stack-r" aria-hidden="true" />

          {Array.from({ length: SHEETS }, (_, i) => {
            const isFlipped = i < flipped;
            const z = isFlipped ? i : SHEETS - i;
            const moving = !!move && i >= move.lo && i < move.hi;
            const delay = moving && move.back ? (move.hi - 1 - i) * STAGGER : 0;

            return (
              <div
                key={i}
                className={`venus-sheet ${moving ? "is-moving" : ""}`}
                style={{
                  zIndex: z + 1,
                  transform: `translateZ(${z * 0.6}px) rotateY(${isFlipped ? -180 : 0}deg)`,
                  transitionDelay: `${delay}ms`,
                  "--d": `${delay}ms`,
                }}
              >
                <div className="venus-leaf">
                  <div className="venus-face venus-face-front">
                    {i === 0 ? (
                      <div
                        className="venus-cover"
                        role={flipped === 0 ? "button" : undefined}
                        tabIndex={flipped === 0 ? 0 : -1}
                        aria-label="Open education book"
                        onClick={flipped === 0 ? openBook : undefined}
                      >
                        <div className="venus-cover-frame">
                          <span className="venus-cover-top">Venus · Education</span>
                          <span className="venus-cover-emblem">♀</span>
                          <span className="venus-cover-title">
                            The Book of
                            <strong>Knowledge</strong>
                          </span>
                          <span className="venus-cover-line" />
                          <span className="venus-cover-bottom">MD SHAHID RAZA</span>
                          <span
                            style={{
                              fontSize: "10px",
                              letterSpacing: "0.08em",
                              opacity: 0.85,
                              marginTop: "6px",
                              textAlign: "center",
                              lineHeight: 1.4,
                              color: "inherit",
                            }}
                          >
                            B.Tech CSE — Artificial Intelligence &amp; Machine Learning
                          </span>
                          <span
                            style={{
                              fontSize: "9.5px",
                              fontStyle: "italic",
                              opacity: 0.72,
                              marginTop: "6px",
                              textAlign: "center",
                              color: "inherit",
                            }}
                          >
                            “Every great journey begins with a single page.”
                          </span>
                        </div>
                      </div>
                    ) : (
                      <RightPage
                        key={`r-${i}-${epoch}`}
                        spread={SPREADS[i - 1]}
                        index={i - 1}
                        run={flipped === i && !busy}
                        onDone={() => markWritten(i - 1)}
                      />
                    )}
                  </div>

                  <div className="venus-face venus-face-back">
                    {i < N ? (
                      <LeftPage spread={SPREADS[i]} index={i} run={flipped === i + 1 && !busy} />
                    ) : (
                      <Endpaper />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <span className="venus-book-shadow" aria-hidden="true" />
      </div>

      <div className="venus-book-controls">
        {!isOpen ? (
          <button type="button" className="venus-control-btn venus-control-primary" onClick={openBook} disabled={busy}>
            Open Book
          </button>
        ) : (
          <>
            <div className="venus-book-navigation">
              <button type="button" onClick={previousPage} disabled={flipped < 2 || busy}>
                ← Previous
              </button>

              <span className="venus-spread-count">
                {String(Math.max(cur, 0) + 1).padStart(2, "0")}
                <i>/</i>
                {String(N).padStart(2, "0")}
              </span>

              <button type="button" onClick={nextPage} disabled={flipped >= N || busy}>
                Next →
              </button>
            </div>

            <div className="venus-book-playback">
              {playing ? (
                <button type="button" className="venus-control-btn" onClick={pauseBook}>
                  Ⅱ Pause
                </button>
              ) : (
                <button
                  type="button"
                  className="venus-control-btn venus-control-primary"
                  onClick={playBook}
                  disabled={flipped >= N || busy}
                >
                  ▶ Resume
                </button>
              )}
              <button type="button" className="venus-control-btn" onClick={restartBook}>
                ↻ Restart
              </button>
              <button type="button" className="venus-control-btn" onClick={closeBook}>
                Close Book
              </button>
            </div>
          </>
        )}
      </div>

      <p className="venus-book-hint">
        {!isOpen
          ? "The book opens by itself · or click the cover"
          : playing
          ? "Pages turn on their own · Pause anytime to read"
          : flipped >= N
          ? "You have reached the last page"
          : "Turn the page to continue"}
      </p>
    </div>
  );

  return (
    <>
      <span ref={anchorRef} hidden />
      {host && createPortal(page, host)}
    </>
  );
}