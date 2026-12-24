import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { BODIES } from "../data/planetConfig";
import { planetRegistry } from "../utils/planetRegistry";

const START_POS = new Vector3(0, 74, 112); // far away at the start, then it sweeps in
const HOME_POS = new Vector3(0, 26, 42);
const HOME_TARGET = new Vector3(0, 0, 0);
const UP = new Vector3(0, 1, 0);
const BY_ID = Object.fromEntries(BODIES.map((b) => [b.id, b]));

export default function CameraController({ selectedId, introDone, homeKey = 0 }) {
  const controls = useThree((s) => s.controls);
  const camera = useThree((s) => s.camera);
  const ready = useRef(false);
  const sweep = useRef("wait"); // wait -> go -> done
  const returning = useRef(false);
  const prevSelected = useRef(null);
  const tmp = useRef({ p: new Vector3(), pos: new Vector3(), dir: new Vector3() }).current;

  // "Explore Universe" pressed while nothing is selected -> fly back to the home view
  useEffect(() => {
    if (homeKey > 0 && !selectedId) returning.current = true;
  }, [homeKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    if (!controls) return;

    if (!ready.current) {
      camera.position.copy(START_POS);
      controls.target.set(0, 0, 0);
      controls.update();
      controls.enabled = false;
      ready.current = true;
    }

    if (!introDone) {
      controls.enabled = false;
      return;
    }

    if (sweep.current === "wait") {
      sweep.current = "go";
      returning.current = true;
    }

    const k = 1 - Math.exp(-delta * (sweep.current === "go" ? 1.6 : 2.6));

    if (prevSelected.current !== selectedId) {
      if (!selectedId) returning.current = true;
      prevSelected.current = selectedId;
    }

    if (selectedId) {
      returning.current = false;
      if (sweep.current === "go") sweep.current = "done";

      const obj = planetRegistry.get(selectedId);
      const cfg = BY_ID[selectedId];
      if (!obj || !cfg) return;

      obj.getWorldPosition(tmp.p);
      tmp.dir.set(-tmp.p.x, 0, -tmp.p.z);
      if (tmp.dir.lengthSq() < 1e-4) tmp.dir.set(0, 0, 1); // the Sun sits at the centre
      tmp.dir.normalize().applyAxisAngle(UP, 1.3);

      const d = cfg.focusDistance ?? cfg.size * 6.5 + 1.8;
      tmp.pos.copy(tmp.p).addScaledVector(tmp.dir, d);
      tmp.pos.y += d * 0.28;

      controls.enabled = false;
      camera.position.lerp(tmp.pos, k);
      controls.target.lerp(tmp.p, k);
      controls.update();
    } else if (returning.current) {
      controls.enabled = false;
      camera.position.lerp(HOME_POS, k);
      controls.target.lerp(HOME_TARGET, k);
      controls.update();

      const near = sweep.current === "go" ? 1.0 : 0.25;
      if (camera.position.distanceTo(HOME_POS) < near && controls.target.length() < 0.05) {
        returning.current = false;
        controls.enabled = true;
        sweep.current = "done";
      }
    }
  });

  return null;
}