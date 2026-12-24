import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color } from "three";
import { getSprite } from "../utils/sprite";

const A = 28; // orbit size
const E = 0.7; // how stretched the orbit is
const P = A * (1 - E * E);
const SPEED = 0.15;
const N = 170; // tail particles

export default function Comet() {
  const headRef = useRef();
  const tailRef = useRef();
  const theta = useRef(Math.random() * Math.PI * 2);
  const sprite = useMemo(() => getSprite(), []);

  const data = useMemo(() => {
    const positions = new Float32Array(N * 3);
    const colors = new Float32Array(N * 3);
    const offsets = new Float32Array(N * 3);
    const dust = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      offsets[i * 3] = r * Math.cos(th);
      offsets[i * 3 + 1] = u;
      offsets[i * 3 + 2] = r * Math.sin(th);
      dust[i] = Math.random() < 0.4 ? 1 : 0;
    }
    return { positions, colors, offsets, dust, ion: new Color("#8fd4ff"), dustColor: new Color("#ffe2b0") };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const f = 1 + E * Math.cos(theta.current);
    theta.current += SPEED * f * f * dt; // faster near the Sun
    const r = P / (1 + E * Math.cos(theta.current));
    const hx = r * Math.cos(theta.current);
    const hz = r * Math.sin(theta.current);
    if (headRef.current) headRef.current.position.set(hx, 0, hz);

    const dx = hx / r;
    const dz = hz / r;
    const length = Math.max(2.5, 22 - r * 0.5);
    const { positions, colors, offsets, dust, ion, dustColor } = data;

    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const dist = t * length;
      const isDust = dust[i] === 1;
      const spread = dist * (isDust ? 0.16 : 0.05) + 0.02;
      const curve = isDust ? dist * 0.12 : 0;
      const ix = i * 3;

      positions[ix] = hx + dx * dist + offsets[ix] * spread - dz * curve;
      positions[ix + 1] = offsets[ix + 1] * spread;
      positions[ix + 2] = hz + dz * dist + offsets[ix + 2] * spread + dx * curve;

      const fade = Math.pow(1 - t, 1.6) * (isDust ? 0.7 : 1);
      const c = isDust ? dustColor : ion;
      colors[ix] = c.r * fade;
      colors[ix + 1] = c.g * fade;
      colors[ix + 2] = c.b * fade;
    }

    if (tailRef.current) {
      tailRef.current.geometry.attributes.position.needsUpdate = true;
      tailRef.current.geometry.attributes.color.needsUpdate = true;
    }
  });

  return (
    <group rotation={[0.55, 0.9, 0]}>
      <group ref={headRef}>
        <mesh>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshBasicMaterial color="#e8f6ff" toneMapped={false} />
        </mesh>
        <sprite scale={[1.6, 1.6, 1]}>
          <spriteMaterial
            map={sprite}
            color="#9fd8ff"
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </sprite>
      </group>

      <points ref={tailRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[data.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={sprite}
          size={0.22}
          vertexColors
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  );
}