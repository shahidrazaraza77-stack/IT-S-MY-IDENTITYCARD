import { useSyncExternalStore } from "react";

/* Tiny shared store: VoiceControls and VoiceCaption both read it,
   so no parent component needs to change. Saved in localStorage. */
const KEY = "portfolio-captions-visible";
const listeners = new Set();

let visible = true;
try {
  visible = localStorage.getItem(KEY) !== "0";
} catch {
  /* storage blocked: keep default */
}

export function setCaptionsVisible(next) {
  visible = next;
  try {
    localStorage.setItem(KEY, next ? "1" : "0");
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useCaptionsVisible() {
  const value = useSyncExternalStore(subscribe, () => visible, () => true);
  return [value, setCaptionsVisible];
}