// 2D overlay for Episode 003 Scene 10: end card / CTA.
// 10a "THE SEVEN SIGNALS" (Cinzel gold) | 10b NISKALA wordmark +
// "EXPLORE THE UNTOLD" (Cormorant italic) + "WATCH: MH370 · WHAT
// HAPPENED TO FLIGHT 370?" (Cinzel gold). Fade to black in the last
// 0.4 s (video only — the audio tail is the music going quiet, NOT a
// narration cut). NO burned-in subtitles (SRT is separate). NO LemoLab
// credit anywhere in this film (see CREDITS in the project folder).
// NO music credit on screen. NOTE (anti-slop R-02, owner order
// 2026-12-01): the beat table writes the WATCH line with an em dash;
// new viewer-facing text must not contain one, so the dash is a middle
// dot here — "WATCH: MH370 · WHAT HAPPENED TO FLIGHT 370?".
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
function fadeBlack(t, a, b) {
  // Fade to black over [a,b] and hold to the end of the scene.
  const v = ss(seg(t, a, b));
  if (v <= 0) return;
  g.save(); g.globalAlpha = v; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.restore();
}

export function drawOverlay(t, shot) {
  g.clearRect(0, 0, W, H);
  // 10a — "THE SEVEN SIGNALS" (1.0-5.0 s)
  card('THE SEVEN SIGNALS', '600 56px Cinzel', 880, 10,
    ss(seg(t, 1.0, 1.5)) * (1 - ss(seg(t, 4.5, 5.0))));
  // 10b — end card: NISKALA wordmark + tagline (fade in 5.6-6.2 s, hold
  // to the final fade; the fade to black covers the last 0.4 s).
  const wm = ss(seg(t, 5.6, 6.2));
  card('NISKALA', '700 150px Cinzel', 430, 22, wm);
  card('EXPLORE THE UNTOLD', 'italic 500 54px "Cormorant Garamond"', 530, 8, wm);
  // 10b — "WATCH: MH370 · WHAT HAPPENED TO FLIGHT 370?" (6.0-8.1 s)
  card('WATCH: MH370 · WHAT HAPPENED TO FLIGHT 370?', '600 44px Cinzel', 880, 6,
    ss(seg(t, 6.0, 6.4)) * (1 - ss(seg(t, 7.7, 8.1))));
  // Fade to black in the last 0.4 s (7.81-8.21 s), video only.
  fadeBlack(t, 7.81, 8.21);
}
