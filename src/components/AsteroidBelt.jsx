import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Object3D } from "three";

export default function AsteroidBelt({ inner = 10.2, outer = 11.8, count = 1200 }) {
  const meshRef = useRef();
  const groupRef = useRef();

  const rocks = useMemo(
    () =>
      Array.from({ length: count }, () => {
        const r = inner + Math.random() * (outer - inner);
        const a = Math.random() * Math.PI * 2;
        const s = 0.025 + Math.pow(Math.random(), 3) * 0.1;
        return {
          pos: [Math.cos(a) * r, (Math.random() - 0.5) * 0.5, Math.sin(a) * r],
          rot: [Math.random() * 6, Math.random() * 6, Math.random() * 6],
          scale: [s * (0.7 + Math.random() * 0.6), s, s * (0.7 + Math.random() * 0.6)],
          light: 0.3 + Math.random() * 0.3,
        };
      }),
    [count, inner, outer]
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new Object3D();
    const color = new Color();

    rocks.forEach((rock, i) => {
      dummy.position.set(...rock.pos);
      dummy.rotation.set(...rock.rot);
      dummy.scale.set(...rock.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.setHSL(0.08, 0.15, rock.light);
      mesh.setColorAt(i, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [rocks]);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.02;
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[null, null, count]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={1} metalness={0} flatShading />
      </instancedMesh>
    </group>
  );
}