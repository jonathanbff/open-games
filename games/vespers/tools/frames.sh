#!/bin/sh
set -eu
# Select a clean frame from each live camera, after the chapter names fade.
still() {
  ffmpeg -v error -y -ss "$1" -i "video/$2.mp4" -frames:v 1 -q:v 2 "video/$3.jpg"
}
still 13.6 Sun-Court Court
still 7.85 Drowned-Crypt Crypt
still 16.25 Winterwatch Watch
still 15.24 Vespers-Journeys-Reel Portrait
for location in Court Crypt Watch
do
  ffmpeg -v error -y -i video/"$location".jpg -vf scale=1440:810 -q:v 3 -frames:v 1 "assets/$location.jpg"
done
