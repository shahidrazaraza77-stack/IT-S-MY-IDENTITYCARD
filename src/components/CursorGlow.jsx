import { useEffect, useRef } from "react";
import "./CursorGlow.css";

export default function CursorGlow() {
  const glowRef = useRef(null);
  const dotRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return undefined; // skip on touch devices

    const glow = glowRef.current;
    const dot = dotRef.current;
    const layer = layerRef.current;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let gx = tx;
    let gy = ty;
    let raf = 0;
    let lastSpark = 0;
    let shown = false;

    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        glow.style.opacity = "1";
        dot.style.opacity = "1";
      }
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;

      const now = performance.now();
      if (now - lastSpark > 40 && layer.childElementCount < 40) {
        lastSpark = now;
        const s = document.createElement("span");
        s.className = "cursor-spark";
        s.style.left = `${tx + (Math.random() - 0.5) * 14}px`;
        s.style.top = `${ty + (Math.random() - 0.5) * 14}px`;
        s.style.setProperty("--dx", `${(Math.random() - 0.5) * 50}px`);
        s.style.setProperty("--dy", `${10 + Math.random() * 40}px`);
        s.addEventListener("animationend", () => s.remove());
        layer.appendChild(s);
      }
    };

    const onLeave = () => {
      shown = false;
      glow.style.opacity = "0";
      dot.style.opacity = "0";
    };

    const loop = () => {
      gx += (tx - gx) * 0.14;
      gy += (ty - gy) * 0.14;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={glowRef} className="cursor-glow" />
      <div ref={dotRef} className="cursor-dot" />
      <div ref={layerRef} className="cursor-layer" />
    </>
  );
}