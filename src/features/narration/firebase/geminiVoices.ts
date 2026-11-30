// A selection of Gemini's prebuilt voices, with Google's one-word description of each
const voices: [string, string][] = [
  ["Sulafat", "warm"],
  ["Vindemiatrix", "gentle"],
  ["Achernar", "soft"],
  ["Aoede", "breezy"],
  ["Callirrhoe", "easy-going"],
  ["Despina", "smooth"],
  ["Autonoe", "bright"],
  ["Leda", "youthful"],
  ["Achird", "friendly, male"],
  ["Algieba", "smooth, male"],
  ["Enceladus", "breathy, male"],
  ["Umbriel", "easy-going, male"],
];

export const geminiVoices = voices.map(([name, style]) => ({ name, label: `${name} (${style})` }));

export const defaultAiVoice = "Sulafat";
