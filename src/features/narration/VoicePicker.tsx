import type { VoiceChoice, VoiceOption } from "./types";
import { choiceValue, parseChoice } from "./voicePreference";

type Props = {
  choice: VoiceChoice | null;
  aiVoices: VoiceOption[];
  deviceVoices: VoiceOption[];
  playing: boolean;
  onChoose: (choice: VoiceChoice | null) => void;
  onPlaySample: () => void;
  onStop: () => void;
  /** Smaller layout for the sidebar. */
  compact?: boolean;
};

export default function VoicePicker(props: Props) {
  const groups = [
    { source: "ai", title: "Natural AI voices (Gemini)", voices: props.aiVoices },
    { source: "device", title: "Voices on this device", voices: props.deviceVoices },
  ];

  return (
    <>
      <select
        className="input"
        aria-label="Read-aloud voice"
        value={choiceValue(props.choice)}
        onChange={(e) => props.onChoose(parseChoice(e.target.value))}
      >
        <option value="">Automatic</option>
        {groups.map((group) => (
          <optgroup key={group.source} label={group.title}>
            {group.voices.map((voice) => (
              <option key={voice.name} value={`${group.source}:${voice.name}`}>
                {voice.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <div className={props.compact ? undefined : "journal-actions"}>
        <button
          type="button"
          className={props.compact ? "nav-link" : "btn"}
          onClick={props.playing ? props.onStop : props.onPlaySample}
        >
          {props.playing ? "Stop sample" : "Play sample"}
        </button>
      </div>
      {props.compact ? (
        <p className="nav-email">AI voices send spoken messages to Google's Gemini.</p>
      ) : (
        <p className="why">
          Choosing an AI voice sends each spoken message to Google's Gemini when it plays,
          including for older entries. Automatic uses the AI voice only while the AI box is
          ticked, and your device's voice otherwise. Device voices vary between browsers.
        </p>
      )}
    </>
  );
}
