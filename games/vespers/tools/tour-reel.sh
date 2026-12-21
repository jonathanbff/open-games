#!/bin/sh
set -eu
input="dist/movie/${1:-Vespers-Journeys-Portrait}"
output="video/Vespers-Journeys-Reel.mp4"
test "$(node -p "require('./$input.json').frames")" -eq 900
ffmpeg -nostdin -v error -y -r 30 -i "$input.h264" -f f32le -ar 48000 -ac 2 -i "$input.pcm" \
  -map 0:v:0 -map 1:a:0 -vf setsar=1 -af "loudnorm=I=-16:TP=-1.6:LRA=10" \
  -c:v libx264 -preset fast -crf 17 -profile:v high -pix_fmt yuv420p -g 60 -threads 8 \
  -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -metadata title="Vespers — Three Journeys" "$output"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,channels:format=duration,size -of json "$output"
