#!/usr/bin/env bash
# Contact sheet, per-beat stills, and probe/loudness checks for the rendered MP4.
set -uo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
mp4="${1:-$here/out/repoman-explainer-16x9.mp4}"
qa="$here/out/qa"
fail=0

if [ ! -f "$mp4" ]; then
  echo "qa: no render at $mp4" >&2
  exit 1
fi
if ! mkdir -p "$qa"; then
  echo "qa: cannot create $qa" >&2
  exit 1
fi

if ! probe=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$mp4"); then
  echo "qa: ffprobe video failed" >&2
  exit 1
fi
if [ "$probe" != "1920,1080,30/1" ]; then
  echo "FAIL video stream is $probe, want 1920,1080,30/1"
  fail=1
fi

if ! dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$mp4"); then
  echo "qa: ffprobe duration failed" >&2
  exit 1
fi
if ! awk -v d="$dur" 'BEGIN { exit !(d > 39.9 && d < 40.1) }'; then
  echo "FAIL duration $dur, want 40 +/- 0.1"
  fail=1
fi

if ! astreams=$(ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 "$mp4"); then
  echo "qa: ffprobe audio failed" >&2
  exit 1
fi
if [ "$astreams" != "aac" ]; then
  echo "FAIL audio stream '$astreams', want aac"
  fail=1
fi

if ! ffmpeg -v error -y -i "$mp4" -vf "fps=24/40,scale=480:-1,tile=6x4" -frames:v 1 "$qa/sheet.png"; then
  echo "qa: contact sheet failed" >&2
  exit 1
fi

# One still per beat, at each beat's midpoint.
i=1
for t in 1.5 4.5 8.5 13.5 18.5 23 26 29.5 36; do
  if ! ffmpeg -v error -y -ss "$t" -i "$mp4" -frames:v 1 "$qa/beat-0$i.png"; then
    echo "qa: still at $t failed" >&2
    exit 1
  fi
  i=$((i + 1))
done

# Integrated loudness of a window (whole file when no window is given).
loudness() {
  local out
  if ! out=$(ffmpeg -v info -nostats "$@" -i "$mp4" -af ebur128 -f null - 2>&1); then
    return 1
  fi
  out=$(printf '%s\n' "$out" | awk '/^ *I:/ { v = $2 } END { print v }')
  [ -n "$out" ] || return 1
  printf '%s' "$out"
}

if ! lufs=$(loudness); then
  echo "qa: loudness measure failed" >&2
  exit 1
fi
echo "integrated loudness: $lufs LUFS"
if ! awk -v l="$lufs" 'BEGIN { exit !(l > -16 && l < -12) }'; then
  echo "FAIL integrated loudness $lufs, want about -14"
  fail=1
fi

# Per-beat comparisons use ungated RMS: R128 gating discards silent blocks,
# so a near-silent window with one click would read as loud.
rms() {
  local out
  if ! out=$(ffmpeg -v info -nostats -ss "$1" -t "$2" -i "$mp4" -af astats=metadata=0:reset=0 -f null - 2>&1); then
    return 1
  fi
  out=$(printf '%s\n' "$out" | awk '/Overall/ { o = 1 } o && /RMS level dB/ { print $NF; exit }')
  [ -n "$out" ] || return 1
  printf '%s' "$out"
}

if ! b1=$(rms 0 3) || ! b3=$(rms 6 5) || ! b7=$(rms 25 2) || ! b8=$(rms 27 5); then
  echo "qa: per-beat RMS failed" >&2
  exit 1
fi
echo "RMS dB  beat 1: $b1   beat 3: $b3   beat 7: $b7   beat 8: $b8"
# The cold open is a quiet build; it must not out-shout the program beats.
if ! awk -v a="$b1" -v c="$b3" 'BEGIN { exit !(a < c) }'; then
  echo "FAIL want beat 1 (cold open) quieter than beat 3"
  fail=1
fi
if ! awk -v a="$b7" -v b="$b8" -v c="$b3" 'BEGIN { exit !(a < c && b > c) }'; then
  echo "FAIL want beat 7 quieter and beat 8 louder than beat 3"
  fail=1
fi

echo "sheet: $qa/sheet.png"
exit "$fail"
