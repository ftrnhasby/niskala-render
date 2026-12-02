// 2D overlay for Episode 003 Scene 1: on-screen text cards per beat (Cinzel).
// 1a "NOVEMBER 30, 2026 · KORAT, THAILAND" | 1b "A LIGHT IN THE SKY" |
// 1d "WHAT WAS IT?" (large, holds to the end).
// NO burned-in subtitles (SRT is separate). NO LemoLab credit anywhere in
// this film (see CREDITS in the project folder). NO music credit on screen.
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
  // 1a — "NOVEMBER 30, 2026 · KORAT, THAILAND" (0.5-6.5 s)
  card('NOVEMBER 30, 2026 · KORAT, THAILAND', '600 56px Cinzel', 880, 10,
    ss(seg(t, .5, 1.1)) * (1 - ss(seg(t, 5.9, 6.5))));
  // 1b — "A LIGHT IN THE SKY" (10.5-12.5 s)
  card('A LIGHT IN THE SKY', '700 84px Cinzel', 860, 14,
    ss(seg(t, 10.5, 11.1)) * (1 - ss(seg(t, 11.9, 12.5))));
  // 1d — "WHAT WAS IT?" (20.0 s to the end, large, centre frame)
  card('WHAT WAS IT?', '700 120px Cinzel', 500, 16,
    ss(seg(t, 20.0, 20.6)));
}
