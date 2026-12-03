// One audio output shared by the chime and the read-aloud voice
let context: AudioContext | null = null;

export function getAudioContext() {
  context ??= new AudioContext();
  return context;
}

// Browsers allow sound only after the person has clicked or pressed a key
export async function unlockAudio() {
  const audio = getAudioContext();
  // A browser that refuses leaves resume() waiting forever, so give up after a moment
  if (audio.state !== "running") {
    await Promise.race([audio.resume(), new Promise((resolve) => setTimeout(resolve, 3000))]);
  }
  return audio.state === "running";
}
