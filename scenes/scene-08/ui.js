// 2D overlay for Episode 003 Scene 8: on-screen text cards per beat (Cinzel).
// 8a "KORAT · ONE VIDEO" (1.5-5.0) | 8b "TIC TAC · RADAR · CAMERA · PILOT"
// (6.0-12.5) | 8c "EVIDENCE, NOT BELIEF" (13.5-16.0). 8d has no card ·
// the checklist itself carries the text (in-scene Cinzel labels).
// Cards sit low (y=920) so they clear the phone, the three right panels,
// and the scale. NO burned-in subtitles (SRT is separate). NO LemoLab
// credit anywhere in this film (see CREDITS in the project folder).
// NO music credit on screen.
import { T } from './story.js';

const cv = document.getElementById('ov'), g = cv.getContext('2d');
const W = 1920, H = 1080;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };

export async function overlayReady() {
  await Promise.all(['500 40px Cinzel', '700 40px Cinzel', 'italic 500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '500 40px "Cormorant Garamond"'].map(f => document.fonts.load(f)));
  await (await fetch('voices/dur.json')).json();   // required by the overlay contract; empty here (no burned-in subtitles)
}
export const CREDIT = { music: '' };   // NOT shown on screen; see CREDITS + video description
// End credits: no on-screen credits in this film. No team credit either.
const SHOW_TEAM = false;
CREDIT.team = '';

function spaced(text, x, y, sp) {   // letter spacing
  const ws = [...text].map(c => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  let cx = x - tot / 2; [...text].forEach((c, i) => { g.fillText(c, cx + ws[i] / 2, y); cx += ws[i] + sp; });
}
function glowText(fn, col, blur) { g.save(); g.shadowColor = col; g.shadowBlur = blur; fn(); g.restore(); fn(); }
function goldFill(y0, y1) {
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#fff0c0'); gr.addColorStop(.55, '#ffc05a'); gr.addColorStop(1, '#c07a28');
  return gr;
}
function card(text, font, y, sp, a) {
  if (a <= 0) return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.globalAlpha = a; g.font = font; g.fillStyle = goldFill(y - 60, y + 60);
  glowText(() => spaced(text, W / 2, y, sp), 'rgba(255,190,100,.55)', 36);
  g.restore();
}

export function drawOverlay(t, shot) {
  g.clearRect(0, 0, W, H);
  // 8a · "KORAT · ONE VIDEO" (1.5-5.0 s)
  card('KORAT · ONE VIDEO', '600 56px Cinzel', 920, 10,
    ss(seg(t, 1.5, 2.0)) * (1 - ss(seg(t, 4.5, 5.0))));
  // 8b · "TIC TAC · RADAR · CAMERA · PILOT" (6.0-12.5 s)
  card('TIC TAC · RADAR · CAMERA · PILOT', '600 52px Cinzel', 920, 8,
    ss(seg(t, 6.0, 6.5)) * (1 - ss(seg(t, 12.0, 12.5))));
  // 8c · "EVIDENCE, NOT BELIEF" (13.5-16.0 s)
  card('EVIDENCE, NOT BELIEF', '700 64px Cinzel', 920, 10,
    ss(seg(t, 13.5, 14.0)) * (1 - ss(seg(t, 15.5, 16.0))));
  // 8d · no card (the checklist labels are the text).
}
