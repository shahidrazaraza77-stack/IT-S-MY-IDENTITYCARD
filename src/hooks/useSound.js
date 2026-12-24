import { useCallback, useEffect, useRef, useState } from "react";
import { loadSoundPreference, setSoundEnabled } from "../audio/soundEngine";

export default function useSound() {
  const [on, setOn] = useState(loadSoundPreference);
  const onRef = useRef(on);

  // If sound was ON last visit, it starts only after the visitor's first click / key press.
  useEffect(() => {
    if (!onRef.current) return undefined;
    const start = () => setSoundEnabled(true);
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, []);

  const toggle = useCallback(() => {
    const next = !onRef.current;
    onRef.current = next;
    setOn(next);
    setSoundEnabled(next);
  }, []);

  return { on, toggle };
}