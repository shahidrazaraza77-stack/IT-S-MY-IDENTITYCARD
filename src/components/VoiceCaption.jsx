import "./VoiceUI.css";
import { useCaptionsVisible } from "./captionPrefs";

export default function VoiceCaption({ voice, theme, withPanel }) {
  const [captionsOn, setCaptionsOn] = useCaptionsVisible();
  const { script, index, status } = voice;
  const current = script.sentences[index];

  if (status === "idle" || !current) return null;

  /* captions hidden: a small pill lets the visitor bring them back */
  if (!captionsOn) {
    return (
      <button
        type="button"
        className="vc-show"
        style={{ "--accent": theme.accent, "--rgb": theme.rgb }}
        onClick={() => setCaptionsOn(true)}
        title="Show captions (C)"
      >
        💬 Show captions
      </button>
    );
  }

  const prev = script.sentences[index - 1];
  const next = script.sentences[index + 1];
  const percent = ((index + 1) / script.sentences.length) * 100;

  return (
    <div
      className={`voice-caption ${withPanel ? "voice-caption--panel" : ""}`}
      style={{ "--accent": theme.accent, "--rgb": theme.rgb }}
      aria-live="polite"
    >
      <button
        type="button"
        className="vc-close"
        onClick={() => setCaptionsOn(false)}
        aria-label="Hide captions"
        title="Hide captions (voice keeps playing)"
      >
        ✕
      </button>

      <span className="vc-tag">{status === "paused" ? "PAUSED" : "NOW SPEAKING"}</span>
      <p className="vc-line vc-prev">{prev ? prev.text : "\u00A0"}</p>
      <p className="vc-line vc-current" key={index}>{current.text}</p>
      <p className="vc-line vc-next">{next ? next.text : "\u00A0"}</p>
      <div className="vc-progress">
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}