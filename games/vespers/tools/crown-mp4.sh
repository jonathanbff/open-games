#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p dist/movie video
if [ "$#" -gt 0 ]; then
  node tools/unpack-film.mjs "$1"
  input="dist/movie/$(basename "$1" .vrec)"
else
  input=dist/movie/Ashen-Crown-Capture
fi
case "$input" in
  *Ashen-Crown-Duel) output=video/Ashen-Crown-Duel.mp4; frames=960;;
  *) output=video/Ashen-Crown-Capture.mp4; frames=2340;;
esac
node -e 'const j=JSON.parse(require("node:fs").readFileSync(process.argv[1])); if(j.frames!==Number(process.argv[2])||j.width!==1920||j.height!==1080||j.fps!==60)throw Error("Unexpected recording format")' "$input.json" "$frames"
ffmpeg -nostdin -hide_banner -f f32le -ar 48000 -ac 2 -i "$input.pcm" -af ebur128=peak=true -f null - 2>&1 | tail -15 >dist/movie/crown-levels.txt
# The real-time WebCodecs profile uses no B-frames. Preserve the GPU output
# without another lossy pass. The bitstream filter specifies square pixels.
ffmpeg -nostdin -hide_banner -loglevel error -y -fflags +genpts -r 60 -i "$input.h264" -f f32le -ar 48000 -ac 2 -i "$input.pcm" \
  -map 0:v:0 -map 1:a:0 -af "volume=8.5dB,alimiter=limit=0.83:attack=5:release=82:level=false:latency=true" \
  -c:v copy -bsf:v "h264_metadata=sample_aspect_ratio=1/1" \
  -c:a aac -ar 48000 -b:a 224k -movflags +faststart -metadata title="The Ashen Crown" "$output"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,channels:format=duration,size -of json "$output"
