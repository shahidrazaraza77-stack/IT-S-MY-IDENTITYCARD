import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "solar-voice-enabled";

const supported =
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  "SpeechSynthesisUtterance" in window;

function pickVoice(voices) {
  const english = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
  if (!english.length) return voices[0] ?? null;

  const score = (v) => {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    let s = 0;

    // Strongly prefer natural / neural / Google female voices so desktop & phone match closely
    if (name.includes("natural") || name.includes("online")) s += 8;
    if (name.includes("google")) s += 5;

    // Boost known female voice names & Android Google TTS female voice IDs
    if (
      /(aria|jenny|neerja|zira|samantha|libby|sonia|karen|moira|tessa|natasha|female|en-in-x-ene|en-in-x-ena|en-us-x-sfg|en-us-x-tpf|en-gb-x-gba|en-gb-x-fis)/.test(
        name
      )
    ) {
      s += 6;
    }

    // Penalize known male voice names & Android Google TTS male voice IDs
    if (
      /(male|david|mark|daniel|rishi|alex|fred|george|ryan|guy|christopher|eric|roger|steffan|en-in-x-end|en-in-x-enc|en-us-x-iom|en-us-x-iol|en-gb-x-rjs|en-gb-x-gbd)/.test(
        name
      )
    ) {
      s -= 12;
    }

    if (lang === "en-in") s += 2;
    else if (lang === "en-us" || lang === "en-gb") s += 2;

    if (v.localService) s += 0.5;
    return s;
  };

  return [...english].sort((a, b) => {
    const diff = score(b) - score(a);
    return diff !== 0 ? diff : a.name.localeCompare(b.name);
  })[0];
}

export default function useVoiceAssistant() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      return true;
    }
  });
  const [status, setStatus] = useState("idle"); // idle | speaking | paused
  const [script, setScript] = useState({ id: null, sentences: [] });
  const [index, setIndex] = useState(-1);
  const [blocked, setBlocked] = useState(false);
  const [finishedId, setFinishedId] = useState(null);

  const enabledRef = useRef(enabled);
  const sessionRef = useRef(0);
  const timerRef = useRef(null);
  const utteranceRef = useRef(null);
  const voiceRef = useRef(null);
  const localVoiceRef = useRef(null);
  const pendingRef = useRef(null);

  useEffect(() => {
    if (!supported) return undefined;
    const synth = window.speechSynthesis;
    synth.cancel();

    const load = () => {
      const voices = synth.getVoices();
      if (!voices.length) return;
      voiceRef.current = pickVoice(voices);
      localVoiceRef.current = pickVoice(voices.filter((v) => v.localService));
      if (voiceRef.current) console.info("[Voice] Using:", voiceRef.current.name, voiceRef.current.lang);
    };

    load();
    synth.addEventListener("voiceschanged", load);
    const stopOnLeave = () => synth.cancel();
    window.addEventListener("beforeunload", stopOnLeave);

    return () => {
      synth.removeEventListener("voiceschanged", load);
      window.removeEventListener("beforeunload", stopOnLeave);
      sessionRef.current += 1;
      clearTimeout(timerRef.current);
      synth.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    sessionRef.current += 1;
    clearTimeout(timerRef.current);
    pendingRef.current = null;
    if (supported) {
      const synth = window.speechSynthesis;
      synth.cancel();
      synth.resume();
    }
    utteranceRef.current = null;
    setStatus("idle");
    setIndex(-1);
    setBlocked(false);
    setFinishedId(null);
  }, []);

  const speak = useCallback((nextScript, { force = false } = {}) => {
    if (!supported || !nextScript?.sentences?.length) return;

    if (force && !enabledRef.current) {
      enabledRef.current = true;
      setEnabled(true);
      try {
        window.localStorage.setItem(STORAGE_KEY, "on");
      } catch {
        /* ignore */
      }
    }
    if (!enabledRef.current) return;

    const synth = window.speechSynthesis;
    sessionRef.current += 1;
    const session = sessionRef.current;
    clearTimeout(timerRef.current);
    pendingRef.current = null;
    synth.cancel();
    synth.resume();

    setScript(nextScript);
    setIndex(-1);
    setStatus("speaking");
    setBlocked(false);
    setFinishedId(null);

    const sentences = nextScript.sentences;

    const say = (i) => {
      if (session !== sessionRef.current) return;
      if (i >= sentences.length) {
        utteranceRef.current = null;
        setStatus("idle");
        setIndex(-1);
        setFinishedId(nextScript.id); // spoken to the end (the guided tour waits for this)
        return;
      }

      const item = sentences[i];
      const u = new SpeechSynthesisUtterance(item.say ?? item.text);
      if (!voiceRef.current) {
        const loaded = synth.getVoices();
        if (loaded.length) {
          voiceRef.current = pickVoice(loaded);
          localVoiceRef.current = pickVoice(loaded.filter((v) => v.localService));
        }
      }
      const voice = voiceRef.current;
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else {
        u.lang = "en-US";
      }
      u.rate = 0.95;
      u.pitch = 1.02;
      u.volume = 1;

      u.onstart = () => {
        if (session !== sessionRef.current) return;
        setIndex(i);
        setStatus((s) => (s === "paused" ? s : "speaking"));
      };
      u.onend = () => {
        if (session !== sessionRef.current) return;
        say(i + 1);
      };
      u.onerror = (e) => {
        if (session !== sessionRef.current) return;
        const code = e.error;
        if (code === "interrupted" || code === "canceled") return;

        if (code === "not-allowed") {
          pendingRef.current = nextScript;
          setStatus("idle");
          setIndex(-1);
          setBlocked(true);
          return;
        }

        if (voiceRef.current && localVoiceRef.current && voiceRef.current !== localVoiceRef.current) {
          voiceRef.current = localVoiceRef.current;
          say(i);
          return;
        }
        say(i + 1);
      };

      utteranceRef.current = u;
      synth.speak(u);
    };

    timerRef.current = setTimeout(() => say(0), 80);
  }, []);

  useEffect(() => {
    if (!blocked) return undefined;
    const onGesture = () => {
      const pending = pendingRef.current;
      pendingRef.current = null;
      setBlocked(false);
      if (pending && enabledRef.current) speak(pending);
    };
    window.addEventListener("pointerdown", onGesture, { once: true });
    window.addEventListener("keydown", onGesture, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
  }, [blocked, speak]);

  const pause = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setStatus((s) => (s === "speaking" ? "paused" : s));
  }, []);

  const resume = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.resume();
    setStatus((s) => (s === "paused" ? "speaking" : s));
  }, []);

  const toggleEnabled = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      /* ignore */
    }
    if (!next) stop();
  }, [stop]);

  return {
    supported, enabled, status, script, index, blocked, finishedId,
    speak, pause, resume, stop, toggleEnabled,
  };
}