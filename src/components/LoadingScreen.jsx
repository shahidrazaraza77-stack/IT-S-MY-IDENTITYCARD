import { useEffect, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import "./LoadingScreen.css";

export default function LoadingScreen({ onDone }) {
  const { progress, active, total, loaded, item } = useProgress();
  const [shown, setShown] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const live = useRef({ progress, active, total });
  const doneRef = useRef(onDone);
  const finished = useRef(false);
  const startedAt = useRef(performance.now());

  live.current = { progress, active, total };
  doneRef.current = onDone;

  // smooth number
  useEffect(() => {
    let raf;
    const tick = () => {
      if (!finished.current) {
        const target = live.current.progress;
        setShown((p) => {
          const next = p + (target - p) * 0.1;
          return Math.abs(target - next) < 0.2 ? target : next;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // finish when every asset is loaded (with safety timeouts)
  useEffect(() => {
    const id = setInterval(() => {
      if (finished.current) return;
      const { progress: p, active: a, total: t } = live.current;
      const elapsed = performance.now() - startedAt.current;
      const ready = (t > 0 && p >= 100 && !a) || (t === 0 && elapsed > 3000) || elapsed > 15000;
      if (ready && elapsed > 1800) {
        finished.current = true;
        setShown(100);
        setLeaving(true);
        setTimeout(() => doneRef.current?.(), 900);
      }
    }, 150);
    return () => clearInterval(id);
  }, []);

  const pct = Math.round(shown);
  const file = item ? item.split("/").pop().split("?")[0] : "";

  return (
    <div className={`loading ${leaving ? "is-leaving" : ""}`} role="status" aria-live="polite">
      <div className="ld-system" aria-hidden="true">
        <span className="ld-sun" />
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={`ld-orbit ld-o${n}`}>
            <i />
          </span>
        ))}
      </div>

      <h1 className="ld-title">{}</h1>

      <div className="ld-bar">
        <span style={{ width: `${pct}%` }} />
      </div>

      <p className="ld-meta">
        <b>{pct}%</b>
        {total > 0 && (
          <span>
            {loaded} / {total} assets
          </span>
        )}
      </p>
      <p className="ld-file">{file ? `Loading ${file}` : "Preparing the cosmos..."}</p>
    </div>
  );
}