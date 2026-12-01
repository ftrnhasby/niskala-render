// Niskala Episode 003 — Scene 8 (Contrast), 26.22 s, 720p 24fps.
// Beats (VO-anchored from 02-script/beat-table-v1-scene08.md):
// 8a 0.00-5.60  the shaky video — left half: jittering handheld phone view
//    of the night sky with one flash (Korat reconstruction, labelled);
//    right half stays dark. "KORAT — ONE VIDEO" on screen 1.5-5.0
// 8b 5.60-13.00 the military encounter — right half lights up with three
//    small panels: radar sweep, FLIR frame (drawn RECONSTRUCTION, never
//    presented as real footage), pilot silhouette; left panel dims.
//    "TIC TAC — RADAR · CAMERA · PILOT" on screen 6.0-12.5
// 8c 13.00-16.20 the difference — both halves dim; a balance scale in the
//    centre tips toward the right (evidence). The scale stays LIT so the
//    transition never reads as a black frame (Scene 4 lesson: the 4d
//    transition dipped to near-black for ~0.8 s). "EVIDENCE, NOT BELIEF"
//    on screen 13.5-16.0
// 8d 16.20-26.22 what Korat would need — a checklist of three items
//    lighting up one by one, each with an EMPTY box (not yet checked):
//    "SECOND WITNESS", "RECORDED TRACK", "SATELLITE + FLIGHT CHECK".
// All depictions are pixel-art RECONSTRUCTIONS, never real footage.
// The comparison is an editorial ARGUMENT, not a new factual claim.
export const DUR = 26.22;
export const SHOTS = [
  { id: 'contrast', a: 0, b: 26.22 },
];
export const T = {
  b8a: 0.00,    // the shaky video (Korat, one flash)
  flash: 2.60,  // the single flash in the phone view
  b8b: 5.60,    // the military encounter (right panels light up)
  b8c: 13.00,   // the difference (balance scale tips right)
  b8d: 16.20,   // what Korat would need (checklist)
  item1: 18.00, // "SECOND WITNESS" lights up
  item2: 21.00, // "RECORDED TRACK" lights up
  item3: 23.50, // "SATELLITE + FLIGHT CHECK" lights up
  voEnd: 25.78, // last word "night."
  sceneEnd: 26.22,
};
// VO lines (narration-v1.mp3 196.04-222.26; the mix carries the audio,
// the overlay carries NO burned-in subtitles — SRT is separate).
export const VO = [
  { t: 0.00, text: 'Compare the two.' },
  { t: 1.36, text: 'One shaky video, one flash, no second angle, no data.' },
  { t: 5.64, text: 'And one military encounter, with radar, with a camera, with a pilot\'s testimony, confirmed by the Pentagon.' },
  { t: 13.06, text: 'The difference is not belief.' },
  { t: 15.02, text: 'It is evidence.' },
  { t: 16.24, text: 'For Korat to rise to that level, it would need what Tic Tac had: a second witness, a recorded track, a check against every satellite and flight that night.' },
];
export const shotAt = t => SHOTS[0];
