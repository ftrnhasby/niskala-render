// Niskala Episode 003 — Scene 1 (Hook), 21.82 s, 720p 24fps.
// Beats (VO-anchored from 02-script/beat-table-v1-scene01.md):
// 1a 0.00-7.00 stargazing night, plaza + crowd, "NOVEMBER 30, 2026 · KORAT, THAILAND"
// 1b 7.00-12.80 the flash (t≈8.0, single warm point, blinks twice), "A LIGHT IN THE SKY"
// 1c 12.80-18.50 one camera / a quarter of a million — phone screens light up one by one
// 1d 18.50-21.82 the question — "WHAT WAS IT?", fade to black in the last 0.4 s (video only).
// After Scene 1 the official intro C v2 plays (channel rule: intro after the hook).
// The flash is a pixel-art RECONSTRUCTION, not the Thairath footage.
// Tone: calm, curious, not sensational. Nothing here claims the light is alien.
export const DUR = 21.82;
export const SHOTS = [
  { id: 'plaza', a: 0, b: 21.82 },
];
export const T = {
  b1a: 0.00,    // stargazing night
  flash: 8.0,   // the single light flashes (soft chime in the mix, same time)
  b1b: 7.00,    // "And then, something flashed back."
  b1c: 12.80,   // phone screens / the video spreading
  b1d: 18.50,   // the question
  voEnd: 21.32, // last word "it?"
  sceneEnd: 21.82,
};
// VO lines (narration-v1.mp3 0.00-21.82; the mix carries the audio,
// the overlay carries NO burned-in subtitles — SRT is separate).
export const VO = [
  { t: 0.00, text: 'On the night of November the 30th, hundreds of people in Thailand were looking up — through telescopes, at the stars.' },
  { t: 7.62, text: 'And then, something flashed back.' },
  { t: 10.16, text: 'A single light, blinking in the dark.' },
  { t: 13.12, text: 'One camera caught it.' },
  { t: 14.94, text: 'Within a day, a quarter of a million people had watched it.' },
  { t: 18.78, text: 'The question is simple.' },
  { t: 20.64, text: 'What was it?' },
];
export const shotAt = t => SHOTS[0];
