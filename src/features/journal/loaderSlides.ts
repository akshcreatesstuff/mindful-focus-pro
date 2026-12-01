export type LoaderSlide = {
  icon: string;
  text: string;
  /** Who said it. Quotations must be real and free to reuse. */
  source?: string;
};

// Shown while the AI is working. Add a slide here and the carousel picks it up.
// Someone may be having a hard time while reading these, so keep every one gentle.
export const loaderSlides: LoaderSlide[] = [
  { icon: "🗓️", text: "January. February. Humbling experience. December." },
  {
    icon: "💫",
    text: "“One must still have chaos in one, to give birth to a dancing star.”",
    source: "Nietzsche, Thus Spake Zarathustra",
  },
  { icon: "🫖", text: "Monday. Tuesday. One deep breath. Somehow, Friday." },
  { icon: "🌱", text: "Nothing in a garden blooms all year. You're allowed a slow season." },
  {
    icon: "🪨",
    text: "Camus saw room for happiness even in Sisyphus, still pushing that rock. Your to-do list sends its regards.",
  },
  {
    icon: "🤍",
    text: "“Amor fati: let that henceforth be my love!”",
    source: "Nietzsche, The Joyful Wisdom",
  },
  { icon: "🍃", text: "Unclench your jaw. Drop your shoulders. The list can wait one breath." },
  { icon: "🧠", text: "47 open tabs in your mind. Let's gently close a few." },
];
