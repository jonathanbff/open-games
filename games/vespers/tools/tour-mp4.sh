#!/bin/sh
set -eu
mkdir -p video
input="dist/movie/${1:-Vespers-Journeys}"
output="video/Vespers-Journeys.mp4"
test "$(node -p "require('./$input.json').frames")" -eq 2700
cat >dist/movie/chapters.txt <<'META'
;FFMETADATA1
title=Vespers — Three Journeys
[CHAPTER]
TIMEBASE=1/1000
START=0
END=30000
title=The Sun Court
[CHAPTER]
TIMEBASE=1/1000
START=30000
END=60000
title=The Drowned Crypt
[CHAPTER]
TIMEBASE=1/1000
START=60000
END=90000
title=Winterwatch
META
# One constant gain per environment keeps peaks and quiet tails intact.
for n in 0 1 2
do
  start=$((n*30))
  ffmpeg -hide_banner -ss "$start" -f f32le -ar 48000 -ac 2 -i "$input.pcm" -t 30 -af ebur128=peak=true -f null - 2>&1 | tail -15 >"dist/movie/levels$n.txt"
  gain=$(awk '/I:.*LUFS/{lufs=$2}/Peak:/{peak=$2}END{a=-16-lufs;b=-1.8-peak;print (a<b?a:b)}' "dist/movie/levels$n.txt")
  echo "Chapter $n, gain $gain dB"
  ffmpeg -nostdin -loglevel error -y -ss "$start" -f f32le -ar 48000 -ac 2 -i "$input.pcm" -t 30 -af "volume=${gain}dB" -f f32le "dist/movie/part$n.pcm"
done
cat dist/movie/part0.pcm dist/movie/part1.pcm dist/movie/part2.pcm >dist/movie/journey-mix.pcm
ffmpeg -nostdin -hide_banner -loglevel error -y -r 30 -i "$input.h264" -f f32le -ar 48000 -ac 2 -i dist/movie/journey-mix.pcm -f ffmetadata -i dist/movie/chapters.txt \
  -map 0:v:0 -map 1:a:0 -map_metadata 2 -map_chapters 2 -vf setsar=1 \
  -c:v libx264 -preset fast -crf 17 -profile:v high -pix_fmt yuv420p -g 60 -force_key_frames 30,60 -threads 8 \
  -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$output"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,channels:format=duration,size -show_chapters -of json "$output"
n=0
for chapter in Sun-Court Drowned-Crypt Winterwatch
do
  ffmpeg -nostdin -v error -y -ss $((30*n)) -i "$output" -ss $((30*n)) -f f32le -ar 48000 -ac 2 -i dist/movie/journey-mix.pcm -t 30 -map 0:v:0 -map 1:a:0 -map_chapters -1 -c:v copy -bsf:v "noise=drop='gte(n,900)'" -c:a aac -b:a 192k -movflags +faststart -metadata title="Vespers — $chapter" "video/$chapter.mp4"
  n=$((n+1))
done
