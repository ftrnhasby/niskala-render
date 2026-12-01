// 2D overlay for Episode 003 Scene 6: on-screen text cards per beat.
// 6a "THE WORLD IS LOOKING UP" (Cinzel gold) | 6b pixel counter ticking
// to "100,000" + "VIEWS IN A SINGLE DAY" | 6c "THE SAME QUESTION".
// Short fades to black cover the hard cuts between the three sets
// (screens → counter at 8.2 s, counter → sky at 14.8 s); both fall in
// VO pauses. NO burned-in subtitles (SRT is separate). NO LemoLab
// credit anywhere in this film (see CREDITS in the project folder).
// NO music credit on screen. The counter is drawn in the overlay so it
// reads crisply at any frame; it reaches "100,000" at t=10.8 and holds,
// so the t=11 QC frame shows the full number.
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

// Counter value: ticks 0 → 100,000 over 8.6–10.8 s (ease-out), then holds.
function counterAt(t) {
  if (t < 8.6) return 0;
  const u = 1 - Math.pow(1 - seg(t, 8.6, 10.8), 2);
  return Math.floor(100000 * u);
}

export function drawOverlay(t, shot) {
  g.clearRect(0, 0, W, H);
  // 6a — "THE WORLD IS LOOKING UP" (0.5-7.0 s)
  card('THE WORLD IS LOOKING UP', '600 56px Cinzel', 880, 10,
    ss(seg(t, .5, 1.0)) * (1 - ss(seg(t, 6.5, 7.0))));
  // 6b — the counter (8.6-14.8 s): ticks up, reads "100,000" from t=10.8.
  const ca = ss(seg(t, 8.6, 9.1)) * (1 - ss(seg(t, 14.3, 14.8)));
  card(counterAt(t).toLocaleString('en-US'), '700 110px Cinzel', 850, 8, ca);
  card('VIEWS IN A SINGLE DAY', '600 34px Cinzel', 930, 8, ca);
  // 6c — "THE SAME QUESTION" (15.5-18.5 s)
  card('THE SAME QUESTION', '600 56px Cinzel', 880, 10,
    ss(seg(t, 15.5, 16.0)) * (1 - ss(seg(t, 18.0, 18.5))));
  // Set-change fades (both fall in VO pauses): screens→counter, counter→sky.
  fadeBlack(t, 7.9, 8.2, 8.2, 8.5);
  fadeBlack(t, 14.5, 14.8, 14.8, 15.1);
}
