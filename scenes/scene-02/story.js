// Niskala Episode 003 — Scene 2 (What we know), 22.98 s, 720p 24fps.
// Beats (VO-anchored from 05-voiceover/word_timestamps.json, narration v1):
// 2a 0.00-6.82 map of Thailand + Korat marker, dissolves into the plaza;
// 2b 6.82-15.06 telescope row at the stargazing event;
// 2c 15.78-18.60 the television report ("suspected UFO");
// 2d 19.18-22.34 "all anyone can prove" — frozen flash frame.
// Map rule (skill §14 + beat table): Thailand landmass + marker ONLY —
// NO country borders drawn. Sikhio is NOT named (unverified, removed in
// fact-check 2026-12-01). All depictions are pixel-art RECONSTRUCTIONS,
// never real footage. No burned-in subtitles (SRT is separate).
export const DUR = 22.98;
export const SHOTS = [
  { id: 'map', a: 0, b: 6.8 },
  { id: 'plaza', a: 6.8, b: 15.4 },
  { id: 'tv', a: 15.4, b: 22.98 },
];
export const T = {
  b2a: 0.00,    // map of Thailand, marker on Korat
  b2b: 6.82,    // telescope row at the stargazing plaza
  b2c: 15.78,   // the television report
  b2d: 19.18,   // frozen flash frame — "all anyone can prove"
  voEnd: 22.34, // last word "prove." ends here
  sceneEnd: 22.98,
};
// VO lines (narration-v1.mp3 slice 21.82-44.80, segment-relative times;
// the mix carries the audio, the overlay carries NO burned-in subtitles).
export const VO = [
  { t: 0.00, text: 'The video was filmed at a stargazing event in Nakhon Ratchasima — Korat — in the northeast of Thailand.' },
  { t: 6.82, text: 'The national astronomy institute runs free public stargazing nights in the province, and that night the telescopes were pointed at the stars.' },
  { t: 15.78, text: 'The television report called it a suspected UFO.' },
  { t: 19.18, text: 'And that, so far, is all anyone can prove.' },
];
export const shotAt = t => SHOTS.find(s => t < s.b) ?? SHOTS[SHOTS.length - 1];
