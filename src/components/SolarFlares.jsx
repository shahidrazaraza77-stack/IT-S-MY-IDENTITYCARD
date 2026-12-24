import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Matrix4, Quaternion, Vector3 } from "three";
import { getSprite } from "../utils/sprite";

const COUNT = 5;
const POINTS = 46;

export default function SolarFlares({ radius }) {
  const groups = useRef([]);
  const mats = useRef([]);
  const sprite = useMemo(() => getSprite(), []);

  const flares = useRef(
    Array.from({ length: COUNT }, (_, i) => ({
      t: -(i * 1.4 + Math.random() * 2), // negative = waiting to start
      dur: 3.5,
      w: 0.5,
      h: 0.9,
    }))
  );

  const arc = useMemo(() => {
    const pos = new Float32Array(POINTS * 3);
    for (let i = 0; i < POINTS; i++) {
      const s = (i / (POINTS - 1)) * Math.PI;
      pos[i * 3] = Math.cos(s);
      pos[i * 3 + 1] = Math.sin(s);
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.12;
    }
    return pos;
  }, []);

  const tmp = useMemo(
    () => ({
      n: new Vector3(),
      t: new Vector3(),
      z: new Vector3(),
      m: new Matrix4(),
      q: new Quaternion(),
    }),
    []
  );

  const respawn = (f, g) => {
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    tmp.n.set(r * Math.cos(th), u, r * Math.sin(th));
    tmp.t.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).cross(tmp.n).normalize();
    tmp.z.crossVectors(tmp.t, tmp.n);
    tmp.m.makeBasis(tmp.t, tmp.n, tmp.z);
    tmp.q.setFromRotationMatrix(tmp.m);
    g.position.copy(tmp.n).multiplyScalar(radius * 0.98);
    g.quaternion.copy(tmp.q);
    f.t = 0;
    f.dur = 3.2 + Math.random() * 2;
    f.w = 0.35 + Math.random() * 0.4;
    f.h = 0.7 + Math.random() * 0.9;
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    flares.current.forEach((f, i) => {
      const g = groups.current[i];
      const mat = mats.current[i];
      if (!g || !mat) return;

      f.t += dt;
      if (f.t < 0) {
        g.visible = false;
        return;
      }
      if (f.t === dt || f.t >= f.dur) {
        if (f.t >= f.dur || !g.userData.placed) {
          respawn(f, g);
          g.userData.placed = true;
        }
      }

      const p = f.t / f.dur;
      const grow = Math.min(1, p * 3);
      const shrink = p > 0.7 ? (1 - p) / 0.3 : 1;
      const k = Math.max(0, grow * shrink);
      g.visible = k > 0.01;
      g.scale.set(f.w * k, f.h * k, f.w * k);
      mat.opacity = k * 0.95;
    });
  });

  return (
    <group>
      {Array.from({ length: COUNT }, (_, i) => (
        <group key={i} ref={(el) => (groups.current[i] = el)} visible={false}>
          <points frustumCulled={false} raycast={() => null}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[arc, 3]} />
            </bufferGeometry>
            <pointsMaterial
              ref={(el) => (mats.current[i] = el)}
              map={sprite}
              color="#ffa24a"
              size={0.22}
              transparent
              opacity={0}
              depthWrite={false}
              blending={AdditiveBlending}
              sizeAttenuation
            />
          </points>
        </group>
      ))}
    </group>
  );
}