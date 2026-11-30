import { sampleId } from "./useReadAloud";
import { useReader } from "./useReader";
import VoicePicker from "./VoicePicker";

export default function SidebarVoice() {
  const reader = useReader();

  return (
    <div className="sidebar-voice">
      <div className="nav-section-label">Guide voice</div>
      <VoicePicker
        compact
        choice={reader.choice}
        aiVoices={reader.aiVoices}
        deviceVoices={reader.deviceVoices}
        playing={reader.readingId === sampleId}
        onChoose={reader.choose}
        // The sidebar has no AI consent box, so "Automatic" samples the device voice
        onPlaySample={() => reader.playSample(false)}
        onStop={reader.stop}
      />
      {reader.problem && (
        <p className="nav-email save-error" role="alert">
          {reader.problem}
        </p>
      )}
    </div>
  );
}
