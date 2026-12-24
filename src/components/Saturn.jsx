import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PLANET_INFO } from "../data/portfolioData";
import "./Saturn.css";

// Order = entrance and turn order: top-left, top-right, bottom-right, bottom-left
const ZONES = [
  {
    name: "Sports & Discipline",
    tone: "red",
    player: "Red",
    icon: "badminton",
    items: ["Badminton Zonal Selection", "Practice & Perseverance"],
    description:
      "Sports have taught me discipline, patience and the importance of consistent effort. My badminton zonal selection represents my dedication to practice, competition and personal improvement.",
    poem: "Victory begins before the race,\nWith endless effort and quiet grace.\nThe strongest spirit learns to stand,\nAnd turns each challenge into a chance.",
  },
  {
    name: "Technical & Creative",
    tone: "blue",
    player: "Blue",
    icon: "✧",
    items: [
      "AI & ML Projects",
      "AI-Powered Apps",
      "Generative AI Lab",
      "New Frameworks",
    ],
    description:
      "I enjoy turning ideas into practical applications. Through AI, Machine Learning and software development, I continuously explore creative ways to solve real-world problems.",
  },
  {
    name: "Teamwork & Participation",
    tone: "green",
    player: "Green",
    icon: "✦",
    items: [
      "Collaborative Projects",
      "Team Problem-Solving",
      "Technical Idea Sharing",
      "Academic Activities",
    ],
    description:
      "I believe meaningful achievements are often built through collaboration. Working with others helps me exchange ideas, solve problems and develop stronger communication and teamwork skills.",
  },
  {
    name: "Learning & Personal Growth",
    tone: "yellow",
    player: "Yellow",
    icon: "⚡",
    items: [
      "Japanese Learning",
      "JLPT N5 Preparation",
      "Continuous AI Study",
      "Programming Practice",
    ],
    description:
      "Learning is a continuous journey. Alongside engineering and AI, I am exploring the Japanese language and developing the discipline to grow beyond my comfort zone.",
    poem: "Each language learned, each skill I gain,\nAdds another window to my brain.\nFor life is more than what we know,\nIt's all the ways we choose to grow.",
  },
];

const MAIN_POEM =
  "Beyond the stars of what I know, lie countless paths for me to grow. With every fall, I rise once more, and find new dreams beyond the shore.";

const ENDING_POEM =
  "Not every star is meant to shine the same, not every journey seeks a name. But every step, however small, can build a future beyond it all.";

const rotate = ([r, c], n) => (n ? rotate([c, 14 - r], n - 1) : [r, c]);
const QUARTER = [[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8]];
const TRACK = [0,1,2,3].flatMap((q) => QUARTER.map((cell) => rotate(cell, q)));
const LANES = [0,1,2,3].flatMap((p) => [1,2,3,4,5].map((c) => ({ p, cell: rotate([7, c], p) })));
const SAFE = [0, 8, 13, 21, 26, 34, 39, 47];
const at = ([r, c]) => ({ gridRow: r + 1, gridColumn: c + 1 });

// progress: -1 home, 0–50 shared track, 51–55 home lane, 56 finished
const trackIndex = (p, progress) => (p * 13 + progress) % 52;
const cellOf = (p, progress) =>
  progress < 0 ? rotate([0.2, 0.2], p)
  : progress <= 50 ? TRACK[trackIndex(p, progress)]
  : progress < 56 ? rotate([7, progress - 50], p)
  : rotate([7, 6.3], p);

const newGame = () => ({ pos: [-1, -1, -1, -1], turn: 0, dice: null, rolls: 0, phase: "idle", left: 0, winner: null, arrival: null, faces: [{ v: 5, n: 0 }, { v: 5, n: 0 }], msg: "Red starts. Roll a 6 to leave home." });

function endTurn(game, text) {
  const turn = game.dice === 6 ? game.turn : (game.turn + 1) % 4;
  const next = game.dice === 6 ? `${ZONES[turn].player} rolls again.` : `${ZONES[turn].player}'s turn.`;
  return { ...game, phase: "idle", left: 0, turn, msg: `${text} ${next}` };
}

// One step of the game. All rules live here.
function advance(game) {
  const { turn: p, dice, phase, left } = game;
  const name = ZONES[p].player;
  const now = game.pos[p];

  if (phase === "rolling") {
    if (now < 0 && dice !== 6) return endTurn(game, `${name} rolled a ${dice}. A 6 is needed.`);
    if (now >= 0 && now + dice > 56) return endTurn(game, `${name} rolled a ${dice}. An exact number is needed to finish.`);
    return { ...game, phase: "moving", left: now < 0 ? 1 : dice, msg: `${name} rolled a ${dice}` };
  }
  if (left > 0) {
    const pos = game.pos.map((v, i) => (i === p ? v + 1 : v));
    return { ...game, pos, left: left - 1 };
  }
  if (now === 56) return { ...game, phase: "idle", winner: p, msg: `${name} wins the game!` };
  if (now > 50) return endTurn(game, `${name} is on the home path.`);

  const landed = trackIndex(p, now);
  let captured = null;
  const pos = game.pos.map((v, i) => {
    if (i === p || v < 0 || v > 50 || SAFE.includes(landed) || trackIndex(i, v) !== landed) return v;
    captured = ZONES[i].player;
    return -1;
  });
  const zone = Math.floor(landed / 13);
  const text = `${name} reached ${ZONES[zone].name}.${captured ? ` ${captured} was captured!` : ""}`;
  return endTurn({ ...game, pos, arrival: { zone } }, text);
}

const DICE_TOP = { 1: [90, 0], 2: [0, 0], 3: [0, -90], 4: [0, 90], 5: [180, 0], 6: [-90, 0] };
const DOTS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
// Which die each player uses: 0 = left, 1 = right
const SIDE = [0, 1, 1, 0];

// Without a callback prop, press the matching button that the page already has.
function pressExisting(pattern) {
  [...document.querySelectorAll("button, a")]
    .find((el) => !el.closest(".saturn-page") && pattern.test(el.textContent.trim()))
    ?.click();
}

function Die({ face, tone, rolling, disabled, onRoll }) {
  const [rx, rz] = DICE_TOP[face.v];
  return (
    <div className={`dice-station ${tone ? `is-turn turn-${tone}` : ""}`}>
      <div className={`die-hop ${rolling ? "is-rolling" : ""}`}>
        <div className="die-tilt">
          <div className="die" style={{ transform: `rotateY(${face.n * 720}deg) rotateX(${face.n * 1080 + rx}deg) rotateZ(${face.n * 360 + rz}deg)` }}>
            {[1,2,3,4,5,6].map((n) => (
              <div key={n} className={`die-face face-${n}`}>
                {DOTS[n].map((d) => <i key={d} style={{ gridArea: `${Math.ceil(d / 3)} / ${((d - 1) % 3) + 1}` }} />)}
              </div>
            ))}
          </div>
        </div>
      </div>
      <button className="roll" onClick={onRoll} disabled={disabled}>ROLL DICE</button>
    </div>
  );
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function tilt(e) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`);
  e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
}

export default function Saturn({ onBack, onPrev, onNext }) {
  const data = PLANET_INFO?.saturn?.categories || [];
  const zones = ZONES.map((z) => ({
    ...z,
    items: z.items,
    description: data.find((d) => d.name === z.name)?.description || z.description,
  }));

  // step: -1 leaving, 0 empty, 1–4 cards, 5 board, 6 playing
  const [step, setStep] = useState(0);
  const [game, setGame] = useState(newGame);
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    if (step === 6) return;
    if (calm()) { setStep(6); return; }
    const wait = step === -1 ? 450 : step === 0 ? 150 : step === 5 ? 2100 : 1200;
    const timer = setTimeout(() => setStep(step === -1 ? 0 : step + 1), wait);
    return () => clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    if (game.phase === "idle") return;
    const delay = calm() ? 120 : game.phase === "rolling" ? 1250 : 330;
    const timer = setTimeout(() => setGame(advance), delay);
    return () => clearTimeout(timer);
  }, [game]);

  useEffect(() => {
    if (game.arrival) setSelected(game.arrival.zone);
  }, [game.arrival]);

  const ready = step === 6;
  const canRoll = ready && game.phase === "idle" && game.winner === null;

  const roll = () => {
    if (!canRoll) return;
    const dice = 1 + Math.floor(Math.random() * 6);
    setGame((g) => ({
      ...g, dice, phase: "rolling", msg: "Rolling…",
      faces: g.faces.map((f, i) => (i === SIDE[g.turn] ? { v: dice, n: f.n + 1 } : f)),
    }));
  };
  const resetGame = () => { setGame(newGame()); setSelected(null); };
  const replayAll = () => { resetGame(); setStep(-1); };

  const die = (side) => (
    <Die face={game.faces[side]} onRoll={roll}
      tone={SIDE[game.turn] === side ? ZONES[game.turn].tone : null}
      rolling={game.phase === "rolling" && SIDE[game.turn] === side}
      disabled={!canRoll || SIDE[game.turn] !== side} />
  );

  return createPortal(
    <main className="saturn-page">
      <div className="saturn-dust" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 43) % 100}%`, top: `${(i * 67) % 100}%`, animationDelay: `${-i}s` }} />)}
      </div>

      <header className="saturn-header">
        <div className="saturn-title-wrap">
          <h1> Extra Curricular Activities </h1>
          <p className="saturn-motto">
            <strong>Every Achievement Begins With A Step</strong> · Discipline builds character, curiosity creates possibilities, teamwork strengthens ideas, and learning shapes the future.
          </p>
        </div>
        <nav>
          <button onClick={replayAll} disabled={!ready}>↻ Replay animation</button>
          <button onClick={onBack || (() => pressExisting(/back to solar/i))}>← Back to Solar System</button>
          <button onClick={onPrev || (() => pressExisting(/^\W*previous/i))}>‹ Previous</button>
          <button onClick={onNext || (() => pressExisting(/^\W*next/i))}>Next ›</button>
        </nav>
      </header>

      <div className="saturn-table">
        {die(0)}

        <div className="saturn-stage">
          <div className={`ludo-board ${step >= 5 ? "is-built" : ""}`}>
            {zones.map((z, i) => (
              <article
                key={z.name}
                className={`zone-card ${z.tone} card-${i} ${step > i ? "is-in" : ""} ${step === -1 ? "is-out" : ""} ${selected === i ? "is-selected" : ""} ${hovered === i ? "is-hover" : ""}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                onPointerLeave={() => setHovered(null)}
                onPointerMove={tilt}
              >
                <button className="card-face" onClick={() => setSelected(i)} aria-pressed={selected === i}>
                  <strong>
                    {z.icon === "badminton" ? (
                      <svg className="saturn-badminton-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                        <path d="M16 4l4 4-6.5 6.5-4-4L16 4z" stroke="#ffe7b4" strokeWidth="1.6" strokeLinejoin="round" />
                        <path d="M9.5 10.5l-4.5 7 3.5-1.5 1 3.5 4-5" stroke="#f0d292" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="5.5" cy="18.5" r="1.5" fill="#ffe7b4" />
                      </svg>
                    ) : null}
                    {z.name}
                  </strong>
                  {z.items.map((item) => <span key={item}>{item}</span>)}
                </button>
              </article>
            ))}

            {step >= 5 && (
              <>
                {TRACK.map((cell, i) => (
                  <div key={i} style={{ ...at(cell), animationDelay: `${i * 18}ms` }}
                    className={`tile ${i % 13 === 0 ? `solid ${ZONES[i / 13].tone}` : ""}`}>{SAFE.includes(i) ? "✧" : ""}</div>
                ))}
                {LANES.map(({ p, cell }, i) => (
                  <div key={cell.join("-")} style={{ ...at(cell), animationDelay: `${600 + i * 25}ms` }} className={`tile solid ${ZONES[p].tone}`} />
                ))}
                <div className="emblem" aria-label="Saturn"><i /></div>
              </>
            )}

            {ready && game.pos.map((progress, p) => {
              const [row, col] = cellOf(p, progress);
              return (
                <div key={p} className={`pawn ${ZONES[p].tone} ${game.turn === p ? "is-current" : ""}`}
                  style={{ "--row": row, "--col": col, "--dx": `${(p - 1.5) * (progress < 0 ? 0 : 3)}px` }}
                  aria-label={`${ZONES[p].player} pawn`}>
                  <div key={progress} className="pawn-body"><i /><i /></div>
                </div>
              );
            })}
          </div>
        </div>

        {die(1)}
      </div>

      <p className="saturn-status" role="status">
        {ready ? game.msg : "Setting up the board…"}
        {game.winner !== null && <button onClick={resetGame}>Play again</button>}
      </p>

      <div className="saturn-poetry-bar">
        {selected !== null && zones[selected] ? (
          <>
            <p className="saturn-zone-desc">
              <strong>{zones[selected].name}:</strong> {zones[selected].description}
            </p>
            <p className="saturn-poem">
              “{(zones[selected].poem || ENDING_POEM).replace(/\n/g, " · ")}”
            </p>
          </>
        ) : (
          <p className="saturn-poem">
            “{MAIN_POEM}”
          </p>
        )}
      </div>
    </main>,
    document.body
  );
}