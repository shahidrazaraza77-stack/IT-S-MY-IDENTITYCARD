import { useEffect, useRef } from "react";
import { BODIES } from "../data/planetConfig";
import { THEMES } from "../data/planetThemes";
import "./StarMap.css";

const PLANET_CATEGORIES = {
  sun: "Introduction & Profile",
  mercury: "Technical Skills",
  venus: "Education",
  earth: "Projects",
  mars: "Experience",
  jupiter: "Certifications",
  saturn: "Extra Curricular Activities",
  uranus: "Summary",
  neptune: "Contact",
};

// Camera ko planet tak pahunchne ka time (ms). Turant blast chahiye to 0 karein.
const BLAST_DELAY = 900;

// Screen par "Click to reveal" dhoondh kar us par click karta hai
function clickReveal() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (/click to reveal/i.test(walker.currentNode.textContent)) {
      walker.currentNode.parentElement.click();
      return true;
    }
  }
  return false;
}

export default function StarMap({
  open,
  onToggle,
  activeId,
  onSelect,
  onHover,
}) {
  // Sun is the default visually selected planet
  const selectedId = activeId ?? "sun";
  const blastTimer = useRef(null);

  useEffect(() => () => clearTimeout(blastTimer.current), []);

  const handleClick = (id) => {
    clearTimeout(blastTimer.current); // sirf aakhri selection blast ho
    onHover(null);
    onSelect(id);

    let tries = 0;
    const tryReveal = () => {
      // card aane tak har 200ms me dobara check (max 20 baar)
      if (!clickReveal() && ++tries < 20) {
        blastTimer.current = setTimeout(tryReveal, 200);
      }
    };
    blastTimer.current = setTimeout(tryReveal, BLAST_DELAY);
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        className="starmap-toggle"
        onClick={onToggle}
        aria-expanded={open}
        aria-label="Toggle star map navigation"
      >
        <span>{open ? "✕" : "☰"}</span>
        <b>Star Map</b>
      </button>

      {/* Star Map Sidebar */}
      <nav
        className={`starmap ${open ? "is-open" : ""}`}
        aria-label="Universe navigation"
      >
        <header className="sm-head">
          <span>STAR MAP</span>
          <h3>Explore the Planets</h3>
        </header>

        <ul className="sm-list">
          {BODIES.map((b) => {
            const theme = THEMES[b.id];
            const active = selectedId === b.id;

            return (
              <li
                key={b.id}
                style={{ "--accent": theme.accent, "--rgb": theme.rgb }}
              >
                <button
                  className={`sm-item ${active ? "is-active" : ""}`}
                  onClick={() => handleClick(b.id)}
                  onMouseEnter={() => onHover(b.id)}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onHover(b.id)}
                  onBlur={() => onHover(null)}
                >
                  <span
                    className="sm-orb"
                    style={{
                      background: `radial-gradient(circle at 35% 30%, #fff, ${theme.accent} 45%, #000 135%)`,
                    }}
                  />

                  {/* Stored info bada, planet name chhota */}
                  <span className="sm-text">
                    <em>{PLANET_CATEGORIES[b.id]}</em>
                    <strong>{b.name}</strong>
                  </span>

                  <span className="sm-go">{active ? "OPEN ▸" : "▸"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}