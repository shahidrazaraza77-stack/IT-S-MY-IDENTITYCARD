
import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { SUN } from "../data/planetConfig";
import { PLANET_INFO } from "../data/portfolioData";
import useSafeTexture from "../hooks/useSafeTexture";
import AtmosphereGlow from "./AtmosphereGlow";
import SolarFlares from "./SolarFlares";
import { planetRegistry } from "../utils/planetRegistry";
import { playHover } from "../audio/soundEngine";

const ACCENT = "#ffb35c";

function HoverLetters({ text }) {
  return (
    <span className="sun-hover-letters">
      {Array.from(text).map((char, index) => (
        <span
          key={`${char}-${index}`}
          className="sun-hover-letter"
          style={{ "--i": index }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

export default function Sun({
  selected = false,
  exploded = false,
  forceGlow = false,
  interactive = true,
  onSelect,
}) {
  const rootRef = useRef();
  const surfaceRef = useRef();
  const bodyRef = useRef();
  const scaleRef = useRef(1);

  const [hovered, setHovered] = useState(false);

  const map = useSafeTexture(SUN.texture);

  const canClick = interactive && !exploded;
  const showHover = hovered && canClick;
  const brighten = (showHover || selected || forceGlow) && !exploded;

  useEffect(() => {
    planetRegistry.set("sun", rootRef.current);

    return () => {
      planetRegistry.delete("sun");
    };
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  useEffect(() => {
    if (!canClick) {
      setHovered(false);
      document.body.style.cursor = "auto";
    }
  }, [canClick]);

  useFrame((_, delta) => {
    if (surfaceRef.current) {
      surfaceRef.current.rotation.y += delta * 0.05;
    }

    const target = exploded ? 0 : 1;

    scaleRef.current +=
      (target - scaleRef.current) *
      (1 - Math.exp(-delta * (exploded ? 16 : 7)));

    if (bodyRef.current) {
      const s = scaleRef.current;

      bodyRef.current.visible = s > 0.01;
      bodyRef.current.scale.setScalar(Math.max(s, 0.0001));
    }
  });

  return (
    <group ref={rootRef}>
      <group
        ref={bodyRef}
        onPointerOver={(e) => {
          if (!canClick) return;

          e.stopPropagation();

          setHovered(true);
          playHover();

          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          if (!canClick) return;

          e.stopPropagation();
          onSelect?.("sun");
        }}
      >
        <mesh ref={surfaceRef}>
          <sphereGeometry args={[SUN.radius, 64, 64]} />

          <meshBasicMaterial
            key={map ? "textured" : "flat"}
            map={map}
            color={map ? "#ffcf94" : "#ffae24"}
            toneMapped={false}
          />
        </mesh>

        {/* Invisible sphere for easier clicking */}
        <mesh>
          <sphereGeometry args={[SUN.radius * 1.08, 24, 24]} />

          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

        <AtmosphereGlow
          size={SUN.radius}
          color="#ff7b1c"
          scale={1.35}
          power={2}
          strength={brighten ? 1.5 : 1}
        />

        <AtmosphereGlow
          size={SUN.radius}
          color="#ff4d00"
          scale={2}
          power={3}
          strength={brighten ? 0.8 : 0.5}
        />

        <SolarFlares radius={SUN.radius} />
      </group>

     
{/* SUN HOVER LABEL */}
<Html
  position={[0, SUN.radius * 1.5 + 0.4, 0]}
  center
  zIndexRange={[20, 0]}
  style={{ pointerEvents: "none" }}
>
  <div
    className={`planet-tag ${showHover ? "is-hovered" : ""}`}
    style={{ "--tag": ACCENT }}
  >
    <strong>
      <HoverLetters text="SUN" />
    </strong>

    <small>
      <HoverLetters text="Welcome & Introduction" />
    </small>

    <em>{PLANET_INFO.sun.teaser}</em>
  </div>
</Html>


      {/* Sun lighting */}
      <pointLight
        color="#fff0d8"
        intensity={3.5}
        decay={0}
      />
    </group>
  );
}
