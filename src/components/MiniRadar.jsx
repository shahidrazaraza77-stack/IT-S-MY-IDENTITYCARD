import { useEffect, useRef } from "react";
import { Vector3 } from "three";
import { PLANETS } from "../data/planetConfig";
import { THEMES } from "../data/planetThemes";
import { planetRegistry } from "../utils/planetRegistry";

const SIZE = 170;
const RANGE = 27;

export default function MiniRadar({ selectedId, onSelect, hidden }) {
  const canvasRef = useRef(null);
  const dots = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const g = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    g.scale(dpr, dpr);

    const v = new Vector3();
    const cx = SIZE / 2;
    const cy = SIZE / 2;
    const sc = (SIZE / 2 - 8) / RANGE;
    let raf = 0;
    let last = 0;

    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 33) return;
      last = now;

      g.clearRect(0, 0, SIZE, SIZE);

      g.strokeStyle = "rgba(143,163,199,0.25)";
      g.lineWidth = 1;
      PLANETS.forEach((p) => {
        const b = p.distance * Math.sqrt(1 - p.ecc * p.ecc);
        g.beginPath();
        g.ellipse(cx - p.distance * p.ecc * sc, cy, p.distance * sc, b * sc, 0, 0, Math.PI * 2);
        g.stroke();
      });

      g.shadowColor = "#ffb35c";
      g.shadowBlur = 10;
      g.fillStyle = "#ffb35c";
      g.beginPath();
      g.arc(cx, cy, 4, 0, Math.PI * 2);
      g.fill();
      g.shadowBlur = 0;

      dots.current = [];
      PLANETS.forEach((p) => {
        const obj = planetRegistry.get(p.id);
        if (!obj) return;
        obj.getWorldPosition(v);
        const x = cx + v.x * sc;
        const y = cy + v.z * sc;
        const accent = THEMES[p.id].accent;
        const isSelected = p.id === selectedId;

        g.shadowColor = accent;
        g.shadowBlur = isSelected ? 12 : 4;
        g.fillStyle = accent;
        g.beginPath();
        g.arc(x, y, isSelected ? 4.5 : 3, 0, Math.PI * 2);
        g.fill();
        g.shadowBlur = 0;

        dots.current.push({ id: p.id, x, y });
      });
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [selectedId]);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * SIZE;
    const y = ((e.clientY - rect.top) / rect.height) * SIZE;
    let best = null;
    let bestD = 14;
    dots.current.forEach((d) => {
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist < bestD) {
        bestD = dist;
        best = d.id;
      }
    });
    if (best) onSelect(best);
  };

  return (
    <div className={`radar ${hidden ? "is-hidden" : ""}`} aria-hidden="true">
      <span className="radar-title">ORBIT RADAR · CLICK A DOT</span>
      <canvas ref={canvasRef} style={{ width: SIZE, height: SIZE }} onClick={handleClick} />
    </div>
  );
}