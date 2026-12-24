import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color } from "three";
import { getSprite } from "../utils/sprite";

export default function CosmicDust({ count = 1800 }) {
  const ref = useRef();
  const sprite = useMemo(() => getSprite(), []);

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const warm = new Color("#ffd9a8");
    const cool = new Color("#9fc4ff");
    const c = new Color();
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.pow(Math.random(), 0.8) * 40;
      const a = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6 * (0.4 + Math.random());
      positions[i * 3 + 2] = Math.sin(a) * r;
      c.copy(Math.random() < 0.6 ? warm : cool).multiplyScalar(0.25 + Math.random() * 0.5);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { positions, colors };
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.004;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        size={0.12}
        vertexColors
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}