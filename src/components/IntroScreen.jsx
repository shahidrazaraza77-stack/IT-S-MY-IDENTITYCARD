
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./IntroScreen.css";

function createParticles(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    style: {
      "--left": `${Math.random() * 100}%`,
      "--top": `${Math.random() * 100}%`,
      "--size": `${1 + Math.random() * 3}px`,
      "--duration": `${5 + Math.random() * 12}s`,
      "--delay": `${Math.random() * -15}s`,
      "--drift": `${-50 + Math.random() * 100}px`,
      "--glow":
        Math.random() > 0.75
          ? "0 0 10px #f8d99a"
          : "0 0 5px #9ebcff",
    },
  }));
}

export default function IntroScreen({ onDone }) {
  const [phase, setPhase] = useState("play");
  const timers = useRef([]);

  const particles = useMemo(() => createParticles(85), []);

  // Clear all pending timers
  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current = [];
  }, []);

  // Finish intro and reveal solar system
  const finishIntro = useCallback(() => {
    clearTimers();
    setPhase("reveal");

    const timer = setTimeout(() => {
      onDone?.();
    }, 800);

    timers.current.push(timer);
  }, [clearTimers, onDone]);

  // Automatic intro sequence
  useEffect(() => {
    setPhase("play");

    const revealTimer = setTimeout(() => {
      setPhase("reveal");
    }, 3300);

    const doneTimer = setTimeout(() => {
      onDone?.();
    }, 4100);

    timers.current = [revealTimer, doneTimer];

    return () => {
      clearTimers();
    };
  }, [onDone, clearTimers]);

  return (
    <div className={`intro intro--${phase}`}>

      {/* Galaxy background */}
      <div className="intro-galaxy" />
      <div className="intro-stars" />
      <div className="intro-nebula" />

      {/* Moving particles */}
      <div className="intro-particles">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className="intro-particle"
            style={particle.style}
          />
        ))}
      </div>

      {/* Decorative golden frame */}
      <div className="intro-frame">
        <span className="frame-corner corner-tl" />
        <span className="frame-corner corner-tr" />
        <span className="frame-corner corner-bl" />
        <span className="frame-corner corner-br" />
      </div>

      {/* Main introduction */}
      <div className="intro-content">
        <div className="intro-title">
          <span className="intro-name">MD SHAHID</span>
          <span className="intro-name">RAZA</span>
        </div>

        <div className="intro-divider">
          <span />
          <i />
          <span />
        </div>

        <p className="intro-sub">PORTFOLIO</p>
      </div>

      {/* Decorative sparkle */}
      <div className="intro-sparkle"></div>

      {/* Skip button */}
      <button
        className="intro-skip"
        type="button"
        onClick={finishIntro}
      >
        SKIP
      </button>

    </div>
  );
}
