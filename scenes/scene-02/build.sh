#!/bin/sh
# One command: build Episode 003 Scene 2 (What we know, 22.98 s, 720p, 24 fps).
#   sh build.sh
# Scene 2 ONLY (Beats 2a-2d). Scenes 1 and 3-10 are NOT built here.
# Needs: the Lemo-Opuscar library at $LIB (default below) with the core tier
# installed; ffmpeg 7+ on PATH. Does NOT re-download fonts or music — both
# are already in this project folder (fonts/ OFL, music/src/sb_precipice.mp3
# CC BY 4.0, see CREDITS). VO is narration-v1.mp3 slice 21.82-44.80
# (the shared mix script mix_ep003.py builds the mix).
# Colab lane: the same render + mux commands run in the Colab notebook
# (colab-ep003-scene02-test.ipynb) with LEMO_ANGLE=swiftshader; the mux
# step runs on the VPS after the silent video comes back from Colab.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/workspace/lemo-opuscar-upstream}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder" >&2; exit 1; }
PY="$LIB/.venv/bin/python"
FPS=24
mkdir -p "$HERE/out" "$HERE/stills"
cd "$LIB"

# 1. mix (exactly 22.980 s): VO 21.82-44.80 + Precipice bed, tail quiet
#    after the last word "prove." (22.34 s segment-relative).
#    The mix is prebuilt and shipped in the Colab zip; re-mix only if it
#    is missing (mix_ep003.py lives in the episode's 06-segments/ folder).
if [ ! -f "$HERE/mix-22.98s.wav" ]; then
  "$PY" "$HERE/../mix_ep003.py" "$HERE/../../05-voiceover/narration-v1.mp3" 21.82 22.98 22.34 "$HERE/music/src/sb_precipice.mp3" "$HERE/mix-22.98s.wav"
fi
# 2. picture: 552 frames, 24 fps, tilt-shift cut, ss=1 (ss=2 times out in SwiftShader on this VM)
# --size 1280x720 is REQUIRED: video.mjs defaults the viewport to 1920x1080,
# and without it the 1280x720 scene is captured in the top-left corner with
# black bars (this bit the intro C v2 render, 2026-12-01).
node core/render/video.mjs "$HERE" --fps $FPS --workers 2 --q 'tilt=1&ss=1' --size 1280x720 --out "$HERE/out/video_22.98s.mp4"
# 3. master: -14 LUFS, grain 0 (the < /dev/null is REQUIRED: ffmpeg in mux.sh
#    would otherwise swallow the script lines on stdin)
LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video_22.98s.mp4" "$HERE/mix-22.98s.wav" "$HERE/ep003-scene-02.mp4" $FPS 0 < /dev/null
# 4. poster: frame at t = 9 s (telescope row, mid-beat 2b)
ffmpeg -v error -y -ss 9 -i "$HERE/ep003-scene-02.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/ep003-scene-02.mp4"
