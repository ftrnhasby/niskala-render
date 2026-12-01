// Niskala Episode 003 — Scene 6 (The world is looking up), 19.12 s, 720p 24fps.
// Beats (VO-anchored from 05-voiceover/word_timestamps.json, narration v1):
// 6a 0.00-8.20 row of glowing screens in night cities + vintage 1940s frame;
// 6b 8.20-14.80 one screen grows, counter ticks to "100,000";
// 6c 14.80-19.12 wide night sky, telescopes pointed up.
// Set cuts fall in VO pauses (7.90-8.52 and 14.38-15.04) — the overlay
// fades to black there, so no narration is ever cut (assembly rule,
// owner 2026-12-01). All depictions are pixel-art RECONSTRUCTIONS,
// never real footage; the screens show abstract glowing rectangles / a
// drawn vintage frame — no readable real channel names. No burned-in
// subtitles (SRT is separate).
export const DUR = 19.12;
export const SHOTS = [
  { id: 'screens', a: 0, b: 8.2 },
  { id: 'counter', a: 8.2, b: 14.8 },
  { id: 'sky', a: 14.8, b: 19.12 },
];
export const T = {
  b6a: 0.00,    // row of glowing screens in night cities
  b6b: 8.20,    // one screen grows, counter ticks to 100,000
  b6c: 14.80,   // wide night sky, telescopes pointed up
  voEnd: 18.58, // last word "question." ends here
  sceneEnd: 19.12,
};
// VO lines (narration-v1.mp3 slice 135.88-155.00, segment-relative times;
// the mix carries the audio, the overlay carries NO burned-in subtitles).
export const VO = [
  { t: 0.00, text: 'It is not only Thailand.' },
  { t: 1.34, text: 'This week, a documentary about UFOs in the Second World War broke every record on its small channel.' },
  { t: 8.52, text: 'A video about discoveries that experts cannot explain passed a hundred thousand views in a single day.' },
  { t: 15.04, text: 'The world is looking up again — and asking the same question.' },
];
export const shotAt = t => SHOTS.find(s => t < s.b) ?? SHOTS[SHOTS.length - 1];
