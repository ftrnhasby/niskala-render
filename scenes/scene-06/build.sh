#!/bin/sh
# One command: build Episode 003 Scene 6 (The world is looking up, 19.12 s, 720p, 24 fps).
#   sh build.sh
# Scene 6 ONLY (Beats 6a-6c). Scenes 1-5 and 7-10 are NOT built here.
# Needs: the Lemo-Opuscar library at $LIB (default below) with the core tier
# installed; ffmpeg 7+ on PATH. Does NOT re-download fonts or music — both
# are already in this project folder (fonts/ OFL, music/src/sb_precipice.mp3
# CC BY 4.0, see CREDITS). VO is narration-v1.mp3 slice 135.88-155.00
# (the shared mix script mix_ep003.py builds the mix).
# GitHub Actions lane: the same render + mux commands run in the
# render-scene.yml workflow; the mux step runs on the VPS after the
# silent video comes back from GitHub.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/workspace/lemo-opuscar-upstream}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder" >&2; exit 1; }
PY="$LIB/.venv/bin/python"
FPS=24
mkdir -p "$HERE/out" "$HERE/stills"
cd "$LIB"

# 1. mix (exactly 19.120 s): VO 135.88-155.00 + Precipice bed, tail quiet
#    after the last word "question." (18.58 s segment-relative).
#    The mix is prebuilt and shipped in the GitHub upload; re-mix only if
#    it is missing (mix_ep003.py lives in the episode's 06-segments/ folder).
if [ ! -f "$HERE/mix-19.12s.wav" ]; then
  "$PY" "$HERE/../mix_ep003.py" "$HERE/../../05-voiceover/narration-v1.mp3" 135.88 19.12 18.58 "$HERE/music/src/sb_precipice.mp3" "$HERE/mix-19.12s.wav"
fi
# 2. picture: 459 frames, 24 fps, tilt-shift cut, ss=1 (ss=2 times out in SwiftShader on this VM)
# --size 1280x720 is REQUIRED: video.mjs defaults the viewport to 1920x1080,
# and without it the 1280x720 scene is captured in the top-left corner with
# black bars (this bit the intro C v2 render, 2026-12-01).
node core/render/video.mjs "$HERE" --fps $FPS --workers 2 --q 'tilt=1&ss=1' --size 1280x720 --out "$HERE/out/video_19.12s.mp4"
# 3. master: -14 LUFS, grain 0 (the < /dev/null is REQUIRED: ffmpeg in mux.sh
#    would otherwise swallow the script lines on stdin)
LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video_19.12s.mp4" "$HERE/mix-19.12s.wav" "$HERE/ufo-ep003-scene-06.mp4" $FPS 0 < /dev/null
# 4. poster: frame at t = 11 s (big screen + "100,000" counter, mid-beat 6b)
ffmpeg -v error -y -ss 11 -i "$HERE/ufo-ep003-scene-06.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/ufo-ep003-scene-06.mp4"
