import { useMemo } from "react";
import { Line, OrbitControls } from "@react-three/drei";
import Sun from "./Sun";
import Planet from "./Planet";
import AsteroidBelt from "./AsteroidBelt";
import StarsBackground from "./StarsBackground";
import CameraController from "./CameraController";
import PlanetExplosion from "./PlanetExplosion";
import Comet from "./Comet";
import ShootingStars from "./ShootingStars";
import CosmicDust from "./CosmicDust";
import { THEMES } from "../data/planetThemes";
import { PLANET_INFO } from "../data/portfolioData";
import { ASTEROID_BELT, BODIES, PLANETS, orbitXZ } from "../data/planetConfig";

function OrbitPath({ distance, ecc }) {
  const points = useMemo(
    () =>
      Array.from({ length: 181 }, (_, i) => {
        const [x, z] = orbitXZ(distance, ecc, (i / 180) * Math.PI * 2);
        return [x, 0, z];
      }),
    [distance, ecc]
  );

  return <Line points={points} color="#8fa3c7" lineWidth={0.6} transparent opacity={0.35} />;
}

export default function SolarSystem({
  selectedId = null,
  stage = "idle",
  interactive = true,
  onSelect,
  replayKey = 0,
  introDone = false,
  highlightId = null,
  homeKey = 0,
}) {
  const small = useMemo(() => window.innerWidth < 768, []);
  const asteroidCount = small ? 500 : 1200;
  const particleCount = small ? 1300 : 2600;
  const dustCount = small ? 700 : 1800;

  const selected = BODIES.find((b) => b.id === selectedId);
  const exploding = Boolean(selected) && ["explode", "info", "reform"].includes(stage);

  return (
    <>
      <color attach="background" args={["#02030a"]} />

      <StarsBackground />
      <CosmicDust count={dustCount} />
      <ambientLight intensity={0.08} />

      <Sun
        selected={selectedId === "sun"}
        exploded={selectedId === "sun" && exploding}
        forceGlow={highlightId === "sun"}
        interactive={interactive}
        onSelect={onSelect}
      />

      {PLANETS.map((planet) => (
        <group key={planet.id}>
          <OrbitPath distance={planet.distance} ecc={planet.ecc} />
          <Planet
            {...planet}
            teaser={PLANET_INFO[planet.id].teaser}
            accent={THEMES[planet.id].accent}
            selected={selectedId === planet.id}
            forceGlow={highlightId === planet.id}
            exploded={selectedId === planet.id && exploding}
            interactive={interactive}
            onSelect={onSelect}
          />
        </group>
      ))}

      {exploding && (
        <PlanetExplosion
          key={`${selectedId}-${replayKey}`}
          planet={selected}
          phase={stage === "reform" ? "reform" : "burst"}
          count={particleCount}
        />
      )}

      <AsteroidBelt inner={ASTEROID_BELT.inner} outer={ASTEROID_BELT.outer} count={asteroidCount} />
      <Comet />
      <ShootingStars />

      <OrbitControls makeDefault enableZoom enableRotate minDistance={1.5} maxDistance={80} />
      <CameraController selectedId={selectedId} introDone={introDone} homeKey={homeKey} />
    </>
  );
}