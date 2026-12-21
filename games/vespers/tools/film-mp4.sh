#!/bin/sh
set -eu
mkdir -p video
for take in Reel Walk
do
  input="dist/movie/Vespers-$take"
  output="video/Vespers-$take.mp4"
  frames=$(node -p "require('./$input.json').frames")
  end=$(node -p "($frames-17)/30")
  audioEnd=$(node -p "($frames-37)/30")
  ffmpeg -hide_banner -loglevel error -y -r 30 -i "$input.h264" -f f32le -ar 48000 -ac 2 -i "$input.pcm" \
    -map 0:v:0 -map 1:a:0 -vf "setsar=1,fade=t=out:st=$end:d=0.5" \
    -af "volume=10dB,afade=t=in:st=0:d=0.26,afade=t=out:st=$audioEnd:d=1.2" \
    -c:v libx264 -preset fast -crf 16.5 -profile:v high -pix_fmt yuv420p -g 60 -threads 8 \
    -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 \
    -c:a aac -b:a 192k -ar 48000 -movflags +faststart -metadata title="Vespers — The Three Vigils" "$output"
  ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,channels:format=duration,size -of json "$output"
done
