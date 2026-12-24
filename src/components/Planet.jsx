import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { DoubleSide, RingGeometry, Vector3 } from "three";
import useSafeTexture from "../hooks/useSafeTexture";
import AtmosphereGlow from "./AtmosphereGlow";
import { orbitXZ } from "../data/planetConfig";
import { planetRegistry } from "../utils/planetRegistry";
import { playHover } from "../audio/soundEngine";

function SaturnRings({ size, textureUrl }) {
  const map = useSafeTexture(textureUrl);

  const geometry = useMemo(() => {
    const inner = size * 1.3;
    const outer = size * 2.3;
    const geo = new RingGeometry(inner, outer, 128, 1);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const v = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
    }
    return geo;
  }, [size]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2}>
      <meshStandardMaterial
        key={map ? "textured" : "flat"}
        map={map}
        color={map ? "#ffffff" : "#bba17b"}
        side={DoubleSide}
        transparent
        opacity={map ? 1 : 0.7}
        roughness={0.9}
        depthWrite={false}
      />
    </mesh>
  );
}

function Clouds({ size, textureUrl }) {
  const ref = useRef();
  const map = useSafeTexture(textureUrl, false);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.05;
  });

  return (
    <mesh ref={ref} scale={1.015}>
      <sphereGeometry args={[size, 64, 64]} />
      <meshStandardMaterial
        key={map ? "textured" : "flat"}
        color="#ffffff"
        alphaMap={map}
        transparent
        opacity={map ? 1 : 0.1}
        roughness={1}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function Planet({
  id,
  name,
  category,
  teaser,
  color,
  size,
  distance,
  ecc = 0,
  orbitSpeed,
  spinSpeed,
  tilt = 0,
  startAngle = 0,
  texture,
  cloudTexture,
  ringTexture,
  rings = false,
  atmosphere,
  accent = "#ffffff",
  selected = false,
  forceGlow = false,
  exploded = false,
  interactive = true,
  onSelect,
}) {
  const orbitRef = useRef();
  const spinRef = useRef();
  const bodyRef = useRef();
  const angle = useRef(startAngle);
  const speed = useRef(1); // 1 = moving, 0 = frozen (eases smoothly)
  const scaleRef = useRef(1);
  const [hovered, setHovered] = useState(false);
  const map = useSafeTexture(texture);

  const canClick = interactive && !exploded;
  const showHover = hovered && canClick;
  const highlight = (showHover || selected || forceGlow) && !exploded;
  const hitRadius = rings ? size * 2.35 : Math.max(size * 1.4, 0.6);

  useEffect(() => {
    planetRegistry.set(id, orbitRef.current);
    return () => planetRegistry.delete(id);
  }, [id]);

  useEffect(() => () => { document.body.style.cursor = "auto"; }, []);

  useEffect(() => {
    if (!canClick) {
      setHovered(false);
      document.body.style.cursor = "auto";
    }
  }, [canClick]);

  useFrame((_, delta) => {
    // Freeze while hovered or selected, so it is easy to click
    const freeze = selected || (hovered && canClick);
    speed.current += ((freeze ? 0 : 1) - speed.current) * (1 - Math.exp(-delta * 12));

    angle.current += delta * orbitSpeed * speed.current;
    const [x, z] = orbitXZ(distance, ecc, angle.current);
    if (orbitRef.current) orbitRef.current.position.set(x, 0, z);
    if (spinRef.current) spinRef.current.rotation.y += delta * spinSpeed;

    // "Shatter": the body shrinks away when exploded, grows back on restore
    const target = exploded ? 0 : 1;
    scaleRef.current += (target - scaleRef.current) * (1 - Math.exp(-delta * (exploded ? 16 : 7)));
    if (bodyRef.current) {
      const s = scaleRef.current;
      bodyRef.current.visible = s > 0.01;
      bodyRef.current.scale.setScalar(Math.max(s, 0.0001));
    }
  });

  return (
    <group ref={orbitRef}>
      <group
        ref={bodyRef}
        rotation={[0, 0, tilt]}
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
          onSelect?.(id);
        }}
      >
        <mesh ref={spinRef}>
          <sphereGeometry args={[size, 64, 64]} />
          <meshStandardMaterial
            key={map ? "textured" : "flat"}
            map={map}
            color={map ? "#ffffff" : color}
            roughness={0.9}
            metalness={0}
          />
        </mesh>

        {/* bigger invisible sphere = easier to hover and click */}
        <mesh>
          <sphereGeometry args={[hitRadius, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {name === "Earth" && <Clouds size={size} textureUrl={cloudTexture} />}
        {atmosphere && <AtmosphereGlow size={size} color={atmosphere} />}
        {rings && <SaturnRings size={size} textureUrl={ringTexture} />}

        {highlight && (
          <AtmosphereGlow size={size} color={accent} scale={1.22} power={2} strength={1.7} />
        )}
      </group>

      {showHover && (
        <Html
          position={[0, size * 1.4 + 0.3, 0]}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div className="planet-tag" style={{ "--tag": accent }}>
            <strong>{name.toUpperCase()}</strong>
            <small>{category}</small>
            {teaser && <em>{teaser}</em>}
          </div>
        </Html>
      )}
    </group>
  );
}