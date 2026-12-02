#!/bin/sh
# One command: build Episode 003 Scene 1 (Hook, 21.82 s, 720p, 24 fps).
#   sh build.sh
# Scene 1 ONLY. Scenes 2-10 are NOT built here. Intro C v2 plays AFTER
# this scene and is NOT touched here.
# Needs: the Lemo-Opuscar library at $LIB (default below) with the core tier
# installed; ffmpeg 7+ on PATH. Does NOT re-download fonts or music — both
# are already in this project folder (fonts/ OFL, music/src/sb_precipice.mp3
# CC BY 4.0, see CREDITS). VO is narration-v1.mp3 slice 0.00-21.82 s.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/workspace/lemo-opuscar-upstream}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder" >&2; exit 1; }
PY="$LIB/.venv/bin/python"
FPS=24
mkdir -p "$HERE/out" "$HERE/stills"
cd "$LIB"

# 1. mix (exactly 21.820 s): VO 0-21.82 s + Precipice bed + soft chime at 8.0 s
#    (shared Episode 003 mix script; tail goes quiet after the last word 21.32 s)
"$PY" "$HERE/../mix_ep003.py" "$HERE/../../05-voiceover/narration-v1.mp3" 0.00 21.82 21.32 "$HERE/music/src/sb_precipice.mp3" "$HERE/mix-21.82s.wav" --chime 8.0
# 2. picture: 524 frames, 24 fps, tilt-shift cut, ss=1 (ss=2 times out in SwiftShader on this VM)
# --size 1280x720 is REQUIRED: video.mjs defaults the viewport to 1920x1080,
# and without it the 1280x720 scene is captured in the top-left corner with
# black bars (this bit the intro C v2 render, 2026-12-01).
node core/render/video.mjs "$HERE" --fps $FPS --workers 2 --q 'tilt=1&ss=1' --size 1280x720 --out "$HERE/out/video_21.82s.mp4"
# 3. master: -14 LUFS, grain 0 (the < /dev/null is REQUIRED: ffmpeg in mux.sh
#    would otherwise swallow the script lines on stdin)
LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video_21.82s.mp4" "$HERE/mix-21.82s.wav" "$HERE/ufo-ep003-scene-01.mp4" $FPS 0 < /dev/null
# 4. poster: frame at t = 8 s (the flash)
ffmpeg -v error -y -ss 8 -i "$HERE/ufo-ep003-scene-01.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/ufo-ep003-scene-01.mp4"
