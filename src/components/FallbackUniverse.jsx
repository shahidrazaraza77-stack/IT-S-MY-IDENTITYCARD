import { useEffect, useState } from "react";
import { BODIES } from "../data/planetConfig";
import { PLANET_INFO, PROFILE } from "../data/portfolioData";
import { THEMES } from "../data/planetThemes";
import PlanetInfoPanel from "./PlanetInfoPanel";
import "./FallbackUniverse.css";

export default function FallbackUniverse({ reason }) {
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main className="fallback">
      <header className="fb-head">
        <h1>{PROFILE.name.toUpperCase()}</h1>
        <p>{PROFILE.title}</p>
        <small>{reason} Showing the simple version of the universe.</small>
      </header>

      <div className="fb-grid">
        {BODIES.map((b) => {
          const theme = THEMES[b.id];
          const info = PLANET_INFO[b.id];
          return (
            <button
              key={b.id}
              className="fb-card"
              style={{ "--accent": theme.accent, "--rgb": theme.rgb }}
              onClick={() => setOpenId(b.id)}
            >
              <span
                className="fb-orb"
                style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${theme.accent} 45%, #000 135%)` }}
              />
              <strong>{b.name}</strong>
              <em>{info.title}</em>
              <small>{info.teaser}</small>
            </button>
          );
        })}
      </div>

      {openId && (
        <PlanetInfoPanel
          key={openId}
          planetId={openId}
          standalone
          onClose={() => setOpenId(null)}
          onWarp={setOpenId}
        />
      )}
    </main>
  );
}