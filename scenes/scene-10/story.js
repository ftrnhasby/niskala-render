// Niskala Episode 003 — Scene 10 (End card / CTA), 8.21 s, 720p 24fps.
// Beats (VO-anchored from 05-voiceover/word_timestamps.json, narration v1):
// 10a 0.00-5.60 lantern boat on a calm night sea, giant moon, seven small
// lights in a row on the water — the seven signals; slow push-in.
// 10b 5.60-8.21 boat scene holds, NISKALA wordmark fades in with
// "EXPLORE THE UNTOLD" beneath it; fade to black in the last 0.4 s
// (VIDEO only — the audio tail is the music going quiet, NOT a
// narration cut). All depictions are pixel-art RECONSTRUCTIONS,
// never real footage. No burned-in subtitles (SRT is separate).
export const DUR = 8.21;
export const SHOTS = [
  { id: 'boat', a: 0, b: 8.21 },
];
export const T = {
  b10a: 0.00,   // lantern boat on a calm night sea, seven lights
  b10b: 5.60,   // end card: wordmark fades in
  voEnd: 7.84,  // last word "channel." ends here
  sceneEnd: 8.21,
};
// VO lines (narration-v1.mp3 slice 240.00-248.21, segment-relative times;
// the mix carries the audio, the overlay carries NO burned-in subtitles).
export const VO = [
  { t: 0.00, text: 'If you want to see what real evidence looks like, start with the seven signals of Flight Three Seven Zero.' },
  { t: 6.00, text: 'The full story is on this channel.' },
];
export const shotAt = t => SHOTS[0];
