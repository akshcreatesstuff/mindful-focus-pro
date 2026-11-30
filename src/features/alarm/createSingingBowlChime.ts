import { getAudioContext, unlockAudio } from "../../services/audio";
import type { ChimePlayer } from "./types";

const notes = [523.25, 659.25, 783.99]; // a soft C major chord, one note after another
const repeats = 5;
const gapSeconds = 6;

// One gently struck bowl note: a clear tone, a faint overtone and a long fade
function strike(audio: AudioContext, output: AudioNode, frequency: number, at: number) {
  for (const [ratio, level] of [
    [1, 0.22],
    [2.76, 0.035],
  ]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = "sine";
    tone.frequency.value = frequency * ratio;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(level, at + 0.06);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 3.5);
    tone.connect(volume).connect(output);
    tone.start(at);
    tone.stop(at + 3.6);
  }
}

// Sound is booked on the audio clock in advance, so it is on time even in a background tab
function book(audio: AudioContext, at: number) {
  const output = audio.createGain();
  output.connect(audio.destination);
  for (let round = 0; round < repeats; round++) {
    notes.forEach((note, i) => strike(audio, output, note, at + round * gapSeconds + i * 0.45));
  }
  return output;
}

export function createSingingBowlChime(): ChimePlayer {
  return {
    unlock: unlockAudio,

    watch(onChange) {
      const audio = getAudioContext();
      const report = () => onChange(audio.state === "running");
      audio.addEventListener("statechange", report);
      report();
      return () => audio.removeEventListener("statechange", report);
    },

    schedule(delaySeconds) {
      const audio = getAudioContext();
      let startsAt = audio.currentTime + Math.max(0, delaySeconds);
      let output = book(audio, startsAt);

      return {
        stop: () => output.disconnect(),
        // The audio clock pauses if the computer sleeps, which would delay the chime
        ringNowIfLate() {
          if (startsAt - audio.currentTime > 1.5) {
            output.disconnect();
            startsAt = audio.currentTime;
            output = book(audio, startsAt);
          }
        },
      };
    },
  };
}
