import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { BackSide } from "three";
import { BACKGROUND } from "../data/planetConfig";
import useSafeTexture from "../hooks/useSafeTexture";

export default function StarsBackground() {
  const skyRef = useRef();
  const map = useSafeTexture(BACKGROUND.milkyWay);

  useFrame((_, delta) => {
    if (skyRef.current) skyRef.current.rotation.y += delta * 0.003;
  });

  return (
    <>
      {map && (
        <mesh ref={skyRef} renderOrder={-1}>
          <sphereGeometry args={[400, 48, 48]} />
          <meshBasicMaterial
            map={map}
            side={BackSide}
            color="#808080"
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
      <Stars radius={150} depth={60} count={4000} factor={4} fade speed={1} />
    </>
  );
}