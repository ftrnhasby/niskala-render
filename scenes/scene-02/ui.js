// 2D overlay for Episode 003 Scene 2: on-screen text cards per beat.
// 2a "NAKHON RATCHASIMA · THAILAND" (Cinzel gold) | 2b no text |
// 2c "SUSPECTED UFO" + "TV REPORT" | 2d "RECONSTRUCTION" (Cormorant italic).
// Short fades to black cover the hard cuts between the three sets
// (map → plaza at 6.8 s, plaza → TV at 15.4 s); both fall in VO pauses.
// NO burned-in subtitles (SRT is separate). NO LemoLab credit anywhere in
// this film (see CREDITS in the project folder). NO music credit on screen.
// Sikhio is NOT named on screen (unverified location, fact-check 2026-12-01).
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
function fadeBlack(t, a, b, c, d) {
  // Fade to black over [a,b], hold, fade back over [c,d].
  const v = ss(seg(t, a, b)) * (1 - ss(seg(t, c, d)));
  if (v <= 0) return;
  g.save(); g.globalAlpha = v; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.restore();
}

export function drawOverlay(t, shot) {
  g.clearRect(0, 0, W, H);
  // 2a — "NAKHON RATCHASIMA · THAILAND" (0.5-6.0 s)
  card('NAKHON RATCHASIMA · THAILAND', '600 56px Cinzel', 880, 10,
    ss(seg(t, .5, 1.0)) * (1 - ss(seg(t, 5.5, 6.0))));
  // 2b — no on-screen text (the telescopes are the shot).
  // 2c — "SUSPECTED UFO" + "TV REPORT" (16.0-18.8 s)
  const c = ss(seg(t, 16.0, 16.5)) * (1 - ss(seg(t, 18.3, 18.8)));
  card('SUSPECTED UFO', '700 76px Cinzel', 830, 12, c);
  card('TV REPORT', '600 34px Cinzel', 900, 8, c);
  // 2d — "RECONSTRUCTION" (19.5 s to the end, Cormorant italic)
  card('RECONSTRUCTION', 'italic 500 44px "Cormorant Garamond"', 900, 4,
    ss(seg(t, 19.5, 20.0)));
  // Set-change fades (both fall in VO pauses): map→plaza, plaza→TV.
  fadeBlack(t, 6.5, 6.8, 6.8, 7.1);
  fadeBlack(t, 15.1, 15.4, 15.4, 15.7);
}
