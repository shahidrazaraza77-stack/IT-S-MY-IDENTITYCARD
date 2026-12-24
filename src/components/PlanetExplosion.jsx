import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, DoubleSide } from "three";
import { planetRegistry } from "../utils/planetRegistry";
import { getSprite } from "../utils/sprite";

// reach = how far particles fly (in planet radii). drag = how fast they slow down.
// swirl = spin around the axis. flatten = squash into a disc (small = flat ring).
const STYLES = {
  sun: { reach: [4, 10], drag: 0.7, swirl: 1.0, flatten: 1, wave: 0, ring: false },
  mercury: { reach: [5, 12], drag: 0.8, swirl: 0, flatten: 1, wave: 0, ring: false },
  venus: { reach: [3, 7], drag: 0.5, swirl: 1.6, flatten: 0.7, wave: 0, ring: false },
  earth: { reach: [4, 9], drag: 0.6, swirl: 0.7, flatten: 1, wave: 0, ring: false },
  mars: { reach: [4, 10], drag: 1.0, swirl: 0, flatten: 0.6, wave: 0, ring: false },
  jupiter: { reach: [3, 8], drag: 0.6, swirl: 1.2, flatten: 0.25, wave: 0, ring: false, bands: true },
  saturn: { reach: [3, 9], drag: 0.5, swirl: 2.0, flatten: 0.04, wave: 0, ring: true },
  uranus: { reach: [3, 8], drag: 0.5, swirl: 1.6, flatten: 0.06, wave: 0, ring: true },
  neptune: { reach: [5, 11], drag: 0.7, swirl: 0.5, flatten: 1, wave: 0.004, ring: false },
};

const PALETTES = {
  sun: ["#ffb35c", "#ff7b1c", "#fff1c4", "#ff4d00"],
  mercury: ["#d9d9de", "#9a9aa3", "#ffffff", "#ffb36b"],
  venus: ["#f5c27a", "#e8a24b", "#fff0c4", "#d9843b"],
  earth: ["#2e8bff", "#1fbf8f", "#ffffff", "#6fd0ff"],
  mars: ["#d65a36", "#a63d22", "#ff9a5c", "#6e2d1c"],
  jupiter: ["#e6d2b5", "#d9915a", "#a8683c", "#f4ead8", "#c9a27a"],
  saturn: ["#e8d4a0", "#c9b07a", "#f7ebc8", "#a58c5a"],
  uranus: ["#8fe9f2", "#c9fbff", "#5bc7d4", "#ffffff"],
  neptune: ["#3a5cff", "#6f8cff", "#1c2fa8", "#8fe3ff"],
};

const WAVE_COLORS = {
  sun: "#ffd9a0", mercury: "#ffd2a0", venus: "#ffd9a0", earth: "#6fd0ff", mars: "#ff9a5c",
  jupiter: "#f4e6cf", saturn: "#f7ebc8", uranus: "#c9fbff", neptune: "#7ff0ff",
};

export default function PlanetExplosion({ planet, phase, count = 2400 }) {
  const style = STYLES[planet.id] ?? STYLES.earth;
  const palette = PALETTES[planet.id] ?? PALETTES.earth;

  const pointsRef = useRef();
  const matRef = useRef();
  const waveRef = useRef();
  const flashRef = useRef();
  const st = useRef({ t: 0, rt: 0 });
  const sprite = useMemo(() => getSprite(), []);

  const origin = useMemo(() => {
    const o = planetRegistry.get(planet.id);
    return o ? o.position.toArray() : [0, 0, 0];
  }, [planet.id]);

  const data = useMemo(() => {
    const home = new Float32Array(count * 3);
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const swirlK = new Float32Array(count);
    const colors = palette.map((c) => new Color(c));

    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const nx = r * Math.cos(th);
      const ny = u;
      const nz = r * Math.sin(th);
      const ix = i * 3;

      home[ix] = pos[ix] = nx * planet.size;
      home[ix + 1] = pos[ix + 1] = ny * planet.size;
      home[ix + 2] = pos[ix + 2] = nz * planet.size;

      let dx = nx, dy = ny * style.flatten, dz = nz;
      const len = Math.hypot(dx, dy, dz) || 1;
      dx /= len; dy /= len; dz /= len;

      const reach = style.reach[0] + Math.random() * (style.reach[1] - style.reach[0]);
      const speed = reach * planet.size * style.drag;
      vel[ix] = dx * speed;
      vel[ix + 1] = dy * speed;
      vel[ix + 2] = dz * speed;

      let band = 0;
      if (style.bands) {
        band = Math.min(colors.length - 1, Math.floor((ny * 0.5 + 0.5) * colors.length));
      }
      const c = style.bands ? colors[band] : colors[Math.floor(Math.random() * colors.length)];
      col[ix] = c.r; col[ix + 1] = c.g; col[ix + 2] = c.b;
      swirlK[i] = style.bands ? (band % 2 ? 1 : -1) : 1;
    }
    return { home, pos, vel, col, swirlK };
  }, [planet.id, planet.size, count]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = st.current;
    const { pos, vel, home, swirlK } = data;

    if (phase === "reform") {
      s.rt += dt;
      const k = 1 - Math.exp(-dt * 5.5);
      for (let i = 0; i < count * 3; i++) pos[i] += (home[i] - pos[i]) * k;
      if (matRef.current) {
        matRef.current.opacity = s.rt > 1.0 ? Math.max(0, 1 - (s.rt - 1.0) * 3) : 1;
      }
    } else {
      s.t += dt;
      const damp = Math.exp(-style.drag * dt);
      const a = style.swirl * dt;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        let vx = vel[ix];
        let vz = vel[ix + 2];
        if (style.swirl) {
          const ss = sn * swirlK[i];
          const nx = vx * c - vz * ss;
          const nz = vx * ss + vz * c;
          vx = nx;
          vz = nz;
        }
        vx *= damp;
        const vy = vel[ix + 1] * damp;
        vz *= damp;
        vel[ix] = vx;
        vel[ix + 1] = vy;
        vel[ix + 2] = vz;
        pos[ix] += vx * dt;
        pos[ix + 1] += vy * dt;
        pos[ix + 2] += vz * dt;
        if (style.wave) pos[ix + 1] += Math.sin(s.t * 5 + pos[ix] * 1.5) * style.wave;
      }
      if (pointsRef.current) pointsRef.current.rotation.y += dt * 0.08;
    }

    if (pointsRef.current) pointsRef.current.geometry.attributes.position.needsUpdate = true;

    if (waveRef.current) {
      const p = Math.min(s.t / 1.6, 1);
      waveRef.current.scale.setScalar(planet.size * (1 + p * 9));
      waveRef.current.material.opacity = phase === "reform" ? 0 : (1 - p) * 0.7;
    }
    if (flashRef.current) {
      const p = Math.min(s.t / 0.45, 1);
      flashRef.current.scale.setScalar(planet.size * (1.1 + p * 1.6));
      flashRef.current.material.opacity = phase === "reform" ? 0 : (1 - p) * 0.9;
    }
  });

  const pointSize = 0.05 + planet.size * 0.08;

  return (
    <group position={origin}>
      <group rotation={[0, 0, style.ring ? planet.tilt : 0]}>
        <points ref={pointsRef} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
            <bufferAttribute attach="attributes-color" args={[data.col, 3]} />
          </bufferGeometry>
          <pointsMaterial
            ref={matRef}
            map={sprite}
            size={pointSize}
            vertexColors
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            sizeAttenuation
          />
        </points>
      </group>

      <mesh ref={waveRef} rotation-x={-Math.PI / 2} raycast={() => null}>
        <ringGeometry args={[0.92, 1, 64]} />
        <meshBasicMaterial
          color={WAVE_COLORS[planet.id] ?? "#ffffff"}
          transparent
          opacity={0}
          side={DoubleSide}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>

      <mesh ref={flashRef} raycast={() => null}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}