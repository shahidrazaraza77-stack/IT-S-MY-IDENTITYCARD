
import { useEffect, useState } from "react";
import "./VoiceUI.css";
import { useCaptionsVisible } from "./captionPrefs";

export default function VoiceControls({ voice, onPlay, theme, sound }) {
  const {
    supported,
    enabled,
    status,
    blocked,
    pause,
    resume,
    stop,
    toggleEnabled,
  } = voice;

  const [captionsOn, setCaptionsOn] = useCaptionsVisible();
  const [expanded, setExpanded] = useState(false);

  const style = {
    "--accent": theme.accent,
    "--rgb": theme.rgb,
  };

  const active = status !== "idle";

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const t = e.target;

      if (
        t &&
        (t.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      ) {
        return;
      }

      if (e.key === "c" || e.key === "C") {
        setCaptionsOn(!captionsOn);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [captionsOn, setCaptionsOn]);

  const soundButton = (
    <button
      className={`vc-btn ${sound.on ? "is-on" : ""}`}
      onClick={sound.toggle}
      aria-pressed={sound.on}
      title="Space ambience and sound effects"
    >
      <span className="vc-ico">{sound.on ? "🎵" : "🔈"}</span>
      <span className="vc-label">
        {sound.on ? "Sound on" : "Sound off"}
      </span>
    </button>
  );

  if (!supported) {
    return (
      <div className="voice-controls" style={style}>
        <span className="vc-label">
          Voice is not supported in this browser.
        </span>
        {soundButton}
      </div>
    );
  }

  return (
    <div
      className={`voice-controls ${expanded ? "is-expanded" : ""}`}
      style={style}
      role="group"
      aria-label="Voice assistant controls"
    >
      {blocked && enabled && (
        <div className="vc-hint">
          Tap anywhere to hear the welcome voice
        </div>
      )}

      <div className="vc-mobile-main">
        <button
          className={`vc-btn ${enabled ? "is-on" : ""}`}
          onClick={toggleEnabled}
          aria-pressed={enabled}
          title={enabled ? "Turn voice off" : "Turn voice on"}
        >
          <span className="vc-ico">{enabled ? "🔊" : "🔇"}</span>
          <span className="vc-label">
            {enabled ? "Voice on" : "Voice off"}
          </span>
        </button>

        <button
          className="vc-expand-btn"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-label={expanded ? "Collapse voice controls" : "Expand voice controls"}
          title={expanded ? "Collapse controls" : "More voice controls"}
        >
          {expanded ? "⌄" : "⌃"}
        </button>
      </div>

      <div className="vc-extra-controls">
        <span className="vc-divider" />

        {status === "paused" ? (
          <button
            className="vc-btn"
            onClick={resume}
            disabled={!enabled}
            title="Resume"
          >
            <span className="vc-ico">▶</span>
            <span className="vc-label">Resume</span>
          </button>
        ) : (
          <button
            className="vc-btn"
            onClick={onPlay}
            disabled={!enabled || status === "speaking"}
            title="Play"
          >
            <span className="vc-ico">▶</span>
            <span className="vc-label">Play</span>
          </button>
        )}

        <button
          className="vc-btn"
          onClick={pause}
          disabled={!enabled || status !== "speaking"}
          title="Pause"
        >
          <span className="vc-ico">❚❚</span>
          <span className="vc-label">Pause</span>
        </button>

        <button
          className="vc-btn"
          onClick={stop}
          disabled={!enabled || !active}
          title="Stop"
        >
          <span className="vc-ico">■</span>
          <span className="vc-label">Stop</span>
        </button>

        <button
          className="vc-btn"
          onClick={onPlay}
          disabled={!enabled}
          title="Repeat from the start"
        >
          <span className="vc-ico">↻</span>
          <span className="vc-label">Repeat</span>
        </button>

        <span className={`vc-eq ${status === "speaking" ? "is-active" : ""}`}>
          <i />
          <i />
          <i />
          <i />
        </span>

        <span className="vc-divider" />

        <button
          className={`vc-btn ${captionsOn ? "is-on" : ""}`}
          onClick={() => setCaptionsOn(!captionsOn)}
          aria-pressed={captionsOn}
          title={captionsOn ? "Hide captions" : "Show captions"}
        >
          <span className="vc-ico">💬</span>
          <span className="vc-label">
            {captionsOn ? "Captions on" : "Captions off"}
          </span>
        </button>

        {soundButton}
      </div>
    </div>
  );
}
