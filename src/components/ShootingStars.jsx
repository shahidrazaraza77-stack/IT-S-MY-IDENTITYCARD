import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, Color, Quaternion, Vector3 } from "three";
import { getSprite } from "../utils/sprite";

const POOL = 3;
const TRAIL = 30;

export default function ShootingStars() {
  const camera = useThree((s) => s.camera);
  const groups = useRef([]);
  const mats = useRef([]);
  const clock = useRef(0);
  const nextAt = useRef(3);
  const sprite = useMemo(() => getSprite(), []);

  const slots = useRef(
    Array.from({ length: POOL }, () => ({
      active: false,
      t: 0,
      dur: 1,
      speed: 80,
      start: new Vector3(),
      dir: new Vector3(),
    }))
  );

  const tmp = useMemo(
    () => ({
      fwd: new Vector3(),
      right: new Vector3(),
      up: new Vector3(),
      worldUp: new Vector3(0, 1, 0),
      x: new Vector3(1, 0, 0),
    }),
    []
  );

  const trail = useMemo(() => {
    const pos = new Float32Array(TRAIL * 3);
    const col = new Float32Array(TRAIL * 3);
    const head = new Color("#ffffff");
    const tail = new Color("#7fb8ff");
    const c = new Color();
    for (let i = 0; i < TRAIL; i++) {
      const t = i / (TRAIL - 1);
      pos[i * 3] = -t * TRAIL * 0.28;
      c.copy(head).lerp(tail, t).multiplyScalar(Math.pow(1 - t, 1.4));
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { pos, col };
  }, []);

  const spawn = () => {
    const i = slots.current.findIndex((s) => !s.active);
    if (i < 0) return;
    const s = slots.current[i];

    camera.getWorldDirection(tmp.fwd);
    tmp.right.crossVectors(tmp.fwd, tmp.worldUp).normalize();
    tmp.up.crossVectors(tmp.right, tmp.fwd).normalize();

    const side = Math.random() < 0.5 ? -1 : 1;
    s.start
      .copy(camera.position)
      .addScaledVector(tmp.fwd, 70)
      .addScaledVector(tmp.right, (Math.random() - 0.5) * 100)
      .addScaledVector(tmp.up, 8 + Math.random() * 35);

    s.dir
      .set(0, 0, 0)
      .addScaledVector(tmp.right, side * (0.6 + Math.random() * 0.4))
      .addScaledVector(tmp.up, -(0.2 + Math.random() * 0.4))
      .addScaledVector(tmp.fwd, (Math.random() - 0.5) * 0.2)
      .normalize();

    s.speed = 70 + Math.random() * 35;
    s.dur = 0.9 + Math.random() * 0.5;
    s.t = 0;
    s.active = true;

    const g = groups.current[i];
    if (g) {
      g.quaternion.setFromUnitVectors(tmp.x, s.dir);
      g.position.copy(s.start);
    }
  };

  useFrame((_, delta) => {
    clock.current += delta;
    if (clock.current > nextAt.current) {
      spawn();
      nextAt.current = clock.current + 2.5 + Math.random() * 5;
    }

    slots.current.forEach((s, i) => {
      const g = groups.current[i];
      const mat = mats.current[i];
      if (!g || !mat) return;
      if (!s.active) {
        g.visible = false;
        return;
      }
      s.t += delta;
      const p = s.t / s.dur;
      if (p >= 1) {
        s.active = false;
        g.visible = false;
        return;
      }
      g.visible = true;
      g.position.copy(s.start).addScaledVector(s.dir, s.speed * s.t);
      mat.opacity = Math.sin(p * Math.PI);
    });
  });

  return (
    <group>
      {Array.from({ length: POOL }, (_, i) => (
        <group key={i} ref={(el) => (groups.current[i] = el)} visible={false}>
          <points frustumCulled={false}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[trail.pos, 3]} />
              <bufferAttribute attach="attributes-color" args={[trail.col, 3]} />
            </bufferGeometry>
            <pointsMaterial
              ref={(el) => (mats.current[i] = el)}
              map={sprite}
              size={0.55}
              vertexColors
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