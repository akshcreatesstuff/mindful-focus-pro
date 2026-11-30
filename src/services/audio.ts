// One audio output shared by the chime and the read-aloud voice
let context: AudioContext | null = null;

export function getAudioContext() {
  context ??= new AudioContext();
  return context;
}

// Browsers allow sound only after the person has clicked or pressed a key
export async function unlockAudio() {
  const audio = getAudioContext();
  if (audio.state !== "running") await audio.resume();
  return audio.state === "running";
}
