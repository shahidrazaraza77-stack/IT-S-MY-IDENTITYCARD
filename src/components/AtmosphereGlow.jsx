import { useMemo } from "react";
import { AdditiveBlending, BackSide, Color } from "three";

const vertexShader = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform float uPower;
  uniform float uStrength;
  uniform float uSil;
  varying vec3 vNormal;
  void main() {
    float f = clamp(-vNormal.z / uSil, 0.0, 1.0);
    float a = pow(f, uPower) * uStrength;
    gl_FragColor = vec4(uColor, a);
  }
`;

export default function AtmosphereGlow({
  size,
  color = "#ffffff",
  scale = 1.12,
  power = 3,
  strength = 0.9,
}) {
  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(color) },
      uPower: { value: power },
      uStrength: { value: strength },
      uSil: { value: Math.sqrt(1 - 1 / (scale * scale)) },
    }),
    [color, power, strength, scale]
  );

  return (
    <mesh scale={scale} raycast={() => null}>
      <sphereGeometry args={[size, 48, 48]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        side={BackSide}
      />
    </mesh>
  );
}