#!/usr/bin/env bash
# Silent looping GIF of a rendered MP4 for the README.
# The loop starts at --start seconds (default 2, once the opening headline has
# settled) and the skipped head is appended at the end, so the frame order
# around the loop is unchanged but static previews show the headline.
set -uo pipefail

usage() {
  echo "usage: bash tools/gif.sh <in.mp4> <out.gif> [--start S] [--width PX] [--fps N]" >&2
  exit 2
}

[ $# -ge 2 ] || usage
in="$1"
out="$2"
shift 2
start=2
width=800
fps=10
while [ $# -gt 0 ]; do
  [ $# -ge 2 ] || usage
  case "$1" in
    --start) start="$2" ;;
    --width) width="$2" ;;
    --fps) fps="$2" ;;
    *) usage ;;
  esac
  shift 2
done

if [ ! -f "$in" ]; then
  echo "gif: no input at $in" >&2
  exit 1
fi
if ! dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in"); then
  echo "gif: ffprobe failed on $in" >&2
  exit 1
fi
if ! awk -v s="$start" -v d="$dur" 'BEGIN { exit !(s >= 0 && s < d) }'; then
  echo "gif: --start $start is outside the ${dur}s input" >&2
  exit 1
fi

# A zero start has no head to move, so skip the split and concat.
if awk -v s="$start" 'BEGIN { exit !(s == 0) }'; then
  rotate="[0:v]null[r]"
else
  rotate="[0:v]split[x][y];[x]trim=start=$start,setpts=PTS-STARTPTS[t];[y]trim=end=$start,setpts=PTS-STARTPTS[h];[t][h]concat=n=2:v=1[r]"
fi
graph="$rotate;[r]fps=$fps,scale=$width:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle"

if ! ffmpeg -v error -y -i "$in" -filter_complex "$graph" "$out"; then
  echo "gif: ffmpeg failed writing $out" >&2
  exit 1
fi
if ! size=$(du -h "$out" | cut -f1); then
  echo "gif: wrote $out but could not read its size" >&2
  exit 1
fi
echo "ok: $out ($size)"
