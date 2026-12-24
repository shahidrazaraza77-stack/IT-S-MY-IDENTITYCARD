
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Canvas } from "@react-three/fiber";

import SolarSystem from "./components/SolarSystem";
import ErrorBoundary from "./components/ErrorBoundary";
import IntroScreen from "./components/IntroScreen";
import CursorGlow from "./components/CursorGlow";
import RevealPrompt from "./components/RevealPrompt";
import PlanetInfoPanel from "./components/PlanetInfoPanel";
import VoiceControls from "./components/VoiceControls";
import VoiceCaption from "./components/VoiceCaption";
import StarMap from "./components/StarMap";
import MiniRadar from "./components/MiniRadar";
import FallbackUniverse from "./components/FallbackUniverse";
import AIChat from "./components/AIChat";

import useVoiceAssistant from "./hooks/useVoiceAssistant";
import useSound from "./hooks/useSound";

import { getScript } from "./data/speechScripts";
import { THEMES } from "./data/planetThemes";
import { BODIES } from "./data/planetConfig";

import { hasWebGL } from "./utils/webgl";
import { playBoom, playClick, playWhoosh } from "./audio/soundEngine";

import "./App.css";

const TOUR_ORDER = BODIES.map((body) => body.id);

const BOOM_PITCH = {
  sun: 0.6,
  mercury: 1.4,
  venus: 1.0,
  earth: 1.0,
  mars: 0.9,
  jupiter: 0.6,
  saturn: 0.7,
  uranus: 1.1,
  neptune: 0.8,
};

const isTypingTarget = (target) => {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return Boolean(
    target.isContentEditable ||
    target.closest(
      'input, textarea, select, button, a, [contenteditable="true"], [role="button"], [role="textbox"]'
    )
  );
};

const isScrollable = (element) => {
  if (!(element instanceof HTMLElement)) {
    return false;
  }

  const style = window.getComputedStyle(element);

  const allowsScroll =
    style.overflowY === "auto" ||
    style.overflowY === "scroll" ||
    style.overflowY === "overlay";

  return (
    allowsScroll &&
    element.scrollHeight > element.clientHeight + 2 &&
    element.clientHeight > 0
  );
};

const findScrollableContainer = () => {
  const activeElement = document.activeElement;

  let current = activeElement;

  while (current && current !== document.body) {
    if (isScrollable(current)) {
      return current;
    }

    current = current.parentElement;
  }

  const candidates = Array.from(
    document.querySelectorAll(".info-screen, .info-screen *")
  ).filter((element) => {
    if (!isScrollable(element)) {
      return false;
    }

    const rect = element.getBoundingClientRect();

    return (
      rect.width > 0 &&
      rect.height > 0 &&
      window.getComputedStyle(element).visibility !== "hidden"
    );
  });

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort(
    (a, b) =>
      (b.scrollHeight - b.clientHeight) -
      (a.scrollHeight - a.clientHeight)
  );

  return candidates[0];
};

const scrollPlanetContent = (direction, amount = null) => {
  const container = findScrollableContainer();

  if (!container) {
    return false;
  }

  const distance =
    amount ?? Math.max(180, container.clientHeight * 0.82);

  const maxScroll =
    container.scrollHeight - container.clientHeight;

  const nextPosition = Math.max(
    0,
    Math.min(maxScroll, container.scrollTop + direction * distance)
  );

  if (Math.abs(nextPosition - container.scrollTop) < 1) {
    return false;
  }

  container.scrollTo({
    top: nextPosition,
    behavior: "smooth",
  });

  return true;
};

function App() {
  const webgl = useMemo(() => hasWebGL(), []);

  const [introDone, setIntroDone] = useState(false);
  const [selectedId, setSelectedId] = useState("sun");

  const [stage, setStage] = useState("idle");
  const [replayKey, setReplayKey] = useState(0);
  const [autoOpen, setAutoOpen] = useState(false);
  const [tour, setTour] = useState(false);

  const [navOpen, setNavOpen] = useState(
    () => window.innerWidth >= 1100
  );

  const [navHoverId, setNavHoverId] = useState(null);
  const [homeKey, setHomeKey] = useState(0);

  const voice = useVoiceAssistant();
  const sound = useSound();

  const { speak, stop } = voice;

  const selectedBody =
    BODIES.find((body) => body.id === selectedId) ?? null;

  const handleIntroDone = useCallback(() => {
    setSelectedId("sun");
    setAutoOpen(false);
    setStage("focus");
    setIntroDone(true);
  }, []);

  const selectBody = useCallback((id, auto = false) => {
    setAutoOpen(auto);
    setSelectedId(id);
    setStage("focus");

    playClick();
    playWhoosh();
  }, []);

  const startExplosion = useCallback(() => {
    setAutoOpen(false);
    setReplayKey((key) => key + 1);
    setStage("explode");

    playBoom(BOOM_PITCH[selectedId] ?? 1);
  }, [selectedId]);

  const goBack = useCallback(() => {
    setAutoOpen(false);
    setTour(false);

    if (stage === "explode" || stage === "info") {
      setStage("reform");
    } else if (stage === "focus") {
      setStage("idle");
      setSelectedId(null);
    }
  }, [stage]);

  const handleBodyClick = useCallback(
    (id) => {
      if (id === "sun" && id === selectedId && stage === "idle") {
        setTour(false);
        selectBody("sun", true);
        return;
      }

      if (id === selectedId) {
        if (stage === "focus") {
          startExplosion();
        }
        return;
      }

      setTour(false);
      selectBody(id);
    },
    [selectedId, stage, startExplosion, selectBody]
  );

  const navSelect = useCallback(
    (id) => {
      if (window.innerWidth < 1100) {
        setNavOpen(false);
      }

      setTour(false);

      if (id === "sun") {
        setAutoOpen(false);
        setSelectedId("sun");
        setStage("focus");

        playClick();
        playWhoosh();
        return;
      }

      if (id === selectedId && stage === "focus") {
        startExplosion();
        return;
      }

      if (
        id === selectedId &&
        (stage === "explode" || stage === "info")
      ) {
        return;
      }

      selectBody(id);
    },
    [selectedId, stage, startExplosion, selectBody]
  );

  const warpTo = useCallback(
    (id) => {
      setTour(false);
      selectBody(id, true);
    },
    [selectBody]
  );

  const navigatePlanet = useCallback(
    (direction) => {
      const currentIndex = TOUR_ORDER.indexOf(selectedId);
      const safeIndex = currentIndex < 0 ? 0 : currentIndex;

      const nextIndex =
        (safeIndex + direction + TOUR_ORDER.length) %
        TOUR_ORDER.length;

      const nextId = TOUR_ORDER[nextIndex];

      setTour(false);

      if (stage === "info") {
        warpTo(nextId);
      } else {
        selectBody(nextId);
      }
    },
    [selectedId, stage, warpTo, selectBody]
  );

  const goHome = useCallback(() => {
    if (window.innerWidth < 1100) {
      setNavOpen(false);
    }

    setTour(false);
    setAutoOpen(false);

    if (stage === "idle") {
      setHomeKey((key) => key + 1);
    } else {
      goBack();
    }
  }, [stage, goBack]);

  const startTour = useCallback(() => {
    if (window.innerWidth < 1100) {
      setNavOpen(false);
    }

    setTour(true);
    selectBody(TOUR_ORDER[0], true);
  }, [selectBody]);

  const toggleTour = useCallback(() => {
    if (tour) {
      setTour(false);
      setAutoOpen(false);
    } else {
      startTour();
    }
  }, [tour, startTour]);

  const tourIndex = TOUR_ORDER.indexOf(selectedId);

  useEffect(() => {
    if (!introDone || !tour || stage !== "info") {
      return undefined;
    }

    const advance = () => {
      const nextId = TOUR_ORDER[tourIndex + 1];

      if (nextId) {
        selectBody(nextId, true);
      } else {
        setTour(false);
        setStage("reform");
      }
    };

    const voiceActive = voice.enabled && voice.supported;
    let timer;

    if (voiceActive) {
      if (voice.finishedId === selectedId) {
        timer = setTimeout(advance, 1800);
      }
    } else {
      timer = setTimeout(advance, 14000);
    }

    const guard = setTimeout(advance, 120000);

    return () => {
      clearTimeout(timer);
      clearTimeout(guard);
    };
  }, [
    introDone,
    tour,
    stage,
    selectedId,
    tourIndex,
    voice.enabled,
    voice.supported,
    voice.finishedId,
    selectBody,
  ]);

  useEffect(() => {
    if (!introDone) return undefined;

    if (stage === "focus" && autoOpen) {
      const timer = setTimeout(startExplosion, 1700);

      return () => clearTimeout(timer);
    }

    if (stage === "explode") {
      const timer = setTimeout(() => {
        setStage("info");
      }, 1800);

      return () => clearTimeout(timer);
    }

    if (stage === "reform") {
      const timer = setTimeout(() => {
        setStage("idle");
        setSelectedId(null);
      }, 1400);

      return () => clearTimeout(timer);
    }

    return undefined;
  }, [introDone, stage, autoOpen, startExplosion]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (!introDone) {
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (isTypingTarget(event.target)) {
        if (event.key !== "Escape") {
          return;
        }
      }

      if (event.key === "Escape") {
        event.preventDefault();
        goBack();
        return;
      }

      if (stage === "info") {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          navigatePlanet(1);
          return;
        }

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          navigatePlanet(-1);
          return;
        }

        if (event.key === "ArrowDown") {
          event.preventDefault();
          scrollPlanetContent(1, 75);
          return;
        }

        if (event.key === "ArrowUp") {
          event.preventDefault();
          scrollPlanetContent(-1, 75);
          return;
        }

        if (event.key === "PageDown") {
          event.preventDefault();
          scrollPlanetContent(1);
          return;
        }

        if (event.key === "PageUp") {
          event.preventDefault();
          scrollPlanetContent(-1);
          return;
        }

        if (event.code === "Space" && !event.shiftKey) {
          event.preventDefault();
          scrollPlanetContent(1);
          return;
        }

        if (event.code === "Space" && event.shiftKey) {
          event.preventDefault();
          scrollPlanetContent(-1);
          return;
        }

        return;
      }

      if (stage === "idle" || stage === "focus") {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          navigatePlanet(1);
          return;
        }

        if (event.key === "ArrowUp") {
          event.preventDefault();
          navigatePlanet(-1);
          return;
        }

        if (event.key === "ArrowRight") {
          event.preventDefault();
          navigatePlanet(1);
          return;
        }

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          navigatePlanet(-1);
          return;
        }

        if (
          event.key === "Enter" ||
          (event.code === "Space" && !event.shiftKey)
        ) {
          event.preventDefault();

          if (stage === "focus") {
            startExplosion();
          } else {
            selectBody(selectedId || "sun");
          }

          return;
        }

        if (/^[0-8]$/.test(event.key)) {
          event.preventDefault();

          const id = TOUR_ORDER[Number(event.key)];

          if (id && id !== selectedId) {
            setTour(false);
            selectBody(id);
          }
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [
    introDone,
    stage,
    selectedId,
    goBack,
    navigatePlanet,
    selectBody,
    startExplosion,
  ]);

  useEffect(() => {
    if (introDone) {
      speak(getScript("sun"));
    }
  }, [introDone, speak]);

  useEffect(() => {
    if (!introDone) return;

    if (stage === "info" && selectedId) {
      speak(getScript(selectedId));
    } else if (stage !== "idle") {
      stop();
    }
  }, [
    stage,
    selectedId,
    replayKey,
    introDone,
    speak,
    stop,
  ]);

  const contextScript = useMemo(
    () =>
      getScript(
        stage === "info" && selectedId
          ? selectedId
          : "sun"
      ),
    [stage, selectedId]
  );

  const handlePlay = useCallback(
    () => speak(contextScript, { force: true }),
    [speak, contextScript]
  );

  if (!webgl) {
    return (
      <FallbackUniverse
        reason="3D graphics (WebGL) are not available on this device."
      />
    );
  }

  const voiceTheme =
    THEMES[voice.script.id] ?? THEMES.sun;

  const controlsTheme =
    THEMES[selectedId] ?? THEMES.sun;

  const showHud = introDone && stage === "idle";
  const fullScreenOpen = stage === "info";

  return (
    <main className="universe">
      <Canvas
        camera={{
          position: [0, 74, 112],
          fov: 50,
          near: 0.1,
          far: 2000,
        }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        <Suspense fallback={null}>
          <SolarSystem
            selectedId={selectedId}
            stage={stage}
            interactive={introDone}
            onSelect={handleBodyClick}
            replayKey={replayKey}
            introDone={introDone}
            highlightId={navHoverId}
            homeKey={homeKey}
          />
        </Suspense>
      </Canvas>

      <div
        className={`portfolio-heading ${
          showHud ? "" : "is-hidden"
        }`}
      >
        <h1>THE DIGITAL UNIVERSE</h1>
        <p>MD SHAHID RAZA</p>
      </div>

      <div
        className={`navigation-hint ${
          showHud ? "" : "is-hidden"
        }`}
      />

      {/* RESUME BUTTON */}

     {/* RESUME BUTTON */}

{introDone && (stage === "idle" || stage === "focus") && (
  <div className="resume-top-nav">
    <a
      href="/resume/md-shahid-raza-resume.pdf"
      target="_blank"
      rel="noopener noreferrer"
      className="resume-top-btn"
      aria-label="View Resume"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M8 13h8M8 17h8" />
      </svg>

      <span>Resume</span>
      <span className="resume-download-icon">↗</span>
    </a>
  </div>
)}

      {introDone && (
        <>
          <StarMap
            open={navOpen}
            onToggle={() =>
              setNavOpen((open) => !open)
            }
            hidden={
              stage === "explode" ||
              stage === "info" ||
              stage === "reform"
            }
            activeId={selectedId}
            onSelect={navSelect}
            onHome={goHome}
            onHover={setNavHoverId}
            tourActive={tour}
            onToggleTour={toggleTour}
          />

          <MiniRadar
            selectedId={selectedId}
            onSelect={navSelect}
            hidden={
              window.innerWidth < 768 ||
              stage === "explode" ||
              stage === "info" ||
              stage === "reform"
            }
          />
        </>
      )}

      {selectedBody && stage === "focus" && (
        <RevealPrompt
          planet={selectedBody}
          onReveal={startExplosion}
          onBack={goBack}
        />
      )}

      {selectedBody && fullScreenOpen && (
        <PlanetInfoPanel
          key={`${selectedId}-${replayKey}`}
          planetId={selectedId}
          onClose={goBack}
          onReplay={startExplosion}
          onWarp={warpTo}
          tour={{
            active: tour,
            index: tourIndex,
            total: TOUR_ORDER.length,
          }}
          onStopTour={() => setTour(false)}
        />
      )}

      {introDone && (
        <>
          <VoiceCaption
            voice={voice}
            theme={voiceTheme}
            withPanel={fullScreenOpen}
          />

          <VoiceControls
            voice={voice}
            onPlay={handlePlay}
            theme={controlsTheme}
            sound={sound}
          />
        </>
      )}

      <CursorGlow />

      {introDone && (
        <AIChat
          onNavigate={navSelect}
          onOpenChange={(open) => {
            setNavOpen(!open);
          }}
        />
      )}

      {!introDone && (
        <IntroScreen onDone={handleIntroDone} />
      )}
    </main>
  );
}

export default function AppRoot() {
  return (
    <ErrorBoundary
      fallback={
        <FallbackUniverse
          reason="The 3D scene could not start."
        />
      }
    >
      <App />
    </ErrorBoundary>
  );
}
