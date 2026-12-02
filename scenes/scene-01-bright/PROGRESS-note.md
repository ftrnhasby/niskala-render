# Scene 1 (Hook) — VPS lane — PROGRESS NOTE
Date: 2026-12-01. Builder: VPS-lane subagent (Scene 1 only).
Status: DONE — final file delivered, QC passed (see defects below).

## Deliverable
- `ufo-ep003-scene-01.mp4` — 3,238,302 bytes, md5 `072d24956b216185df759f37ed9ddcaf`
- Duration 21.833 s (524 frames @ 24 fps), 1280x720, H.264 yuv420p bt709 + AAC 48 kHz stereo
- Loudness: -14.2 LUFS integrated, LRA 3.6 LU, peak -1.6 dBFS (mux.sh loudnorm -14 / TP -1.2 + limiter -1.6)
- Poster: `poster.jpg` (18,870 bytes, frame t=8, the flash)
- Mix: `mix-21.82s.wav` (4,189,484 bytes, md5 `325568628cacf23598dc88ced0f4af14`), exactly 21.820 s
- Video-only: `out/video_21.82s.mp4` (4,729,081 bytes, md5 `4514cf4b08bdd89b77837e0993a724f6`)

## Build
- Template: MH370 v4 Scene 1 copied (never modified the original); set rebuilt as
  `plaza.js` (night stargazing plaza, Korat: 7 telescopes, 14 crowd silhouettes,
  lantern posts, pavilion blocks, single warm flash, 22 phone screens).
  `story.js` / `ui.js` / `main.js` / `index.html` / `CREDITS` / `TREATMENT.md` /
  `build.sh` rewritten for Episode 003. Old `airport.js` and MH370 `mix_scene01.py`
  removed from the copy. No LemoLab credit on screen; banned whoosh NOT used;
  no burned-in subtitles; flash is a pixel-art reconstruction, not Thairath footage.
- Mix (shared `mix_ep003.py`): VO narration-v1.mp3 0.00-21.82 + Precipice bed +
  soft chime at 8.0 s. Tail (21.32-21.82) quiet in the mix: mean -39.0 dB, max -23.8 dB.
- Render: 1 attempt, no VM kill. Started 10:57:00 WIB, `done` 11:40:46 WIB —
  524 frames in 2545 s (~42.5 min, ~9.7 s/frame, workers 2, ss=1, tilt=1).
  First 60-frame progress line only at ~583 s (shader compile + first-frame
  screenshot stall); pace then steady ~9.7 s/frame.
- Mux: `LEMO_COLOR=bt709 sh core/render/mux.sh` (with `< /dev/null`), ~35 s.

## Stills check (before render)
- `core/render/still.mjs` itself FAILED twice: Playwright screenshot default
  30 s timeout vs SwiftShader ReadPixels taking ~20-55 s/frame on this VM.
  Used a custom script (`/tmp/stills-ep003.mjs`, same openDemo + 180 s screenshot
  timeout) to capture t=2/8/11/14/20.5 — all read and compared to the beat table.
- Round 1 defects FIXED: (a) scene too dark — hemi 1.25->2.0, moon 1.3->1.7,
  ground ramp + silhouette materials brightened, lantern lights 5->7;
  (b) flash NOT in frame at t=8 (camera look lagged) — added CAM keyframe at
  t=8.05 looking at the flash, raised t=7 look; (c) tilt band too narrow —
  tiltAmt 17->13, tiltW .075->.11, DOF aper 380->220, maxCoc 24->18.
- Round 2 (t=2/8/11): t=2 plaza + telescopes + crowd + title card read;
  t=8 single warm flash bright and centred; t=11 "A LIGHT IN THE SKY" + small
  steady light. Approved, render started.

## QC on the FINAL mp4 (frames extracted from ufo-ep003-scene-01.mp4, in qc/)
- ffprobe: 1280x720, 24/1 fps, H.264 yuv420p bt709, AAC 48 kHz stereo, 21.833 s. PASS.
- ebur128: I -14.2 LUFS, LRA 3.6 LU (low -16.9 / high -13.3), threshold -24.8.
  (This ffmpeg's ebur128 summary prints no True Peak section; mux limiter caps
  peak at -1.6 dBFS.)
- blackdetect (d=0.1, pix_th=0.10): no black frames. Decode check clean.
  (The 0.4 s fade-to-black is a ramp to 0 at the very last frame, not a black hold.)
- t=2: plaza, telescope row, crowd silhouettes, lantern, pavilion windows,
  "NOVEMBER 30, 2026 · KORAT, THAILAND". PASS.
- t=8: single warm flash, bright, centred — one point, not a star field. PASS.
- t=14: phone screens glowing across the darkened sky + warm flash disc. PASS.
- t=20.5: "WHAT WAS IT?" gold, small light above it. PASS.
- t=21.7 (extra): fade-to-black ramp working (~20% brightness left). PASS.
- Audio tail on the FINAL file (loudnorm gain +~14 dB vs the mix): 21.32-21.50
  mean -22.0 / max -10.1 dB; 21.50-21.65 mean -25.8 / max -14.6 dB;
  21.65-21.82 mean -31.4 / max -19.8 dB. The bed fades steadily to near-silence;
  the last word "it?" (ends 21.32) is never cut. NOT the MH370 Scene 1 defect
  (that tail was mean -10.7 / max -1.6 dB across the whole tail).

## Honest defects / notes
- Stars render as small dotted discs (DOF blur + Bayer dither on the point
  sprites) — reads as stylised pixel stars, but they are discs, not points.
- The flash glow halo is slightly square-edged (radial glow sprite through
  the DOF/bloom chain). Only visible on the t=8 close tracking.
- Beat 1a lower half is still dark by design (night plaza, vignette) — the
  crowd reads as silhouettes, per the beat table, not as detailed figures.
- Audio tail is audible at its start (bed at full level right after "it?",
  max -10.1 dB) and only reaches near-silence in the last ~0.3 s — the fade
  is continuous, but "near-silence by t=21.5" in the beat table is met only
  approximately (21.50-21.65 mean -25.8 dB).
- SRTs (EN/ID) were NOT generated for this scene — the task's build steps did
  not include them; the VO cue times are in story.js if a later lane needs them.
- NOT uploaded anywhere. Intro C v2 untouched. MH370 template folder untouched.
