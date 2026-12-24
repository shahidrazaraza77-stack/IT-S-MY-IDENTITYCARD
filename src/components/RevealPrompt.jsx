import { PLANET_INFO } from "../data/portfolioData";
import { THEMES } from "../data/planetThemes";

export default function RevealPrompt({ planet, onReveal, onBack }) {
  const theme = THEMES[planet.id];
  const info = PLANET_INFO[planet.id];
  if (!theme || !info) return null;

  return (
    <div
      className="reveal-prompt"
      key={planet.id}
      style={{ "--accent": theme.accent, "--rgb": theme.rgb }}
    >
      <span className="reveal-eyebrow">{planet.name.toUpperCase()}</span>
      <button className="reveal-btn" onClick={onReveal}>
        <strong>{info.title}</strong>
        <small>{info.teaser}</small>
        <em>Click to reveal ▸</em>
      </button>
      <button className="reveal-back" onClick={onBack}>← Back to Solar System</button>
    </div>
  );
}