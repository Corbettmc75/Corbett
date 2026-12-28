#!/bin/bash
# make.sh <recording or video with the sound> <work dir> [flower_s=126 portal_s=.. harmony_s=..]    -> film-1080p.mp4, film-iphone.mp4
set -euo pipefail; H=$(cd "$(dirname "$0")"; pwd); A=$1; mkdir -p "$2"; O=$(cd "$2"; pwd); shift 2; FPS=30; W=${W:-1920}; HT=${HT:-1080}
clang++ -std=c++17 -O3 -ffast-math -march=native -mprefer-vector-width=512 -Wno-psabi "$H/film.cpp" -o "$O/film" -lpthread
python3 "$H/analyze.py" "$A" $FPS "$O/f.bin" "$O/story.txt" "$@"; N=$(( $(stat -c %s "$O/f.bin") / 48 ))
# the picture is made in pieces, so an interruption loses at most one
for ((i=0;i<N;i+=600)); do p=$(printf "$O/part-%05d.mp4" $i); [ -s "$p" ] && continue; e=$((i+600<N?i+600:N))
 "$O/film" "$O/f.bin" "$O/story.txt" $W $HT $FPS $i $e 2>/dev/null | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s ${W}x$HT -r $FPS -i - -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 18 -maxrate 24M -bufsize 48M -profile:v high -f mp4 "$p.tmp"; mv "$p.tmp" "$p"; done
ls "$O"/part-*.mp4 | sed "s/.*/file '&'/" > "$O/list.txt"
C=copy; case $(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$A") in aac|mp3|alac) ;; *) C=alac;; esac # uncompressed sound goes in losslessly
ffmpeg -v error -y -f concat -safe 0 -i "$O/list.txt" -i "$A" -map 0:v -map 1:a:0 -c:v copy -c:a $C -map_metadata -1 -movflags +faststart "$O/film-1080p.mp4"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O/film-1080p.mp4"); AB=$(ffmpeg -v error -i "$A" -map 0:a:0 -c:a $C -f data - 2>/dev/null | wc -c || true)
VB=$(python3 -c "print(max(140,int((14.2e6-$AB)*8/$D/1000)))"); SM="scale=${SW:-854}:-2:flags=lanczos,hqdn3d=1.5:1.5:4:4"
for P in 1 2; do ffmpeg -v error -y -i "$O/film-1080p.mp4" -map 0:v $([ $P = 2 ] && echo "-map 0:a -c:a copy" || echo "-an") -vf "$SM" -c:v libx264 -preset veryslow -b:v ${VB}k -pass $P -passlogfile "$O/2p" -profile:v high -level 4.0 -pix_fmt yuv420p -movflags +faststart $([ $P = 1 ] && echo "-f null /dev/null" || echo "$O/film-iphone.mp4"); done
echo "check: decoded sound of source and both films"; for f in "$A" "$O/film-1080p.mp4" "$O/film-iphone.mp4"; do ffmpeg -v error -i "$f" -map 0:a:0 -f md5 -; done
for f in "$O/film-1080p.mp4" "$O/film-iphone.mp4"; do ffmpeg -v error -xerror -i "$f" -f null - && echo "plays through: $f $(stat -c %s "$f") bytes, $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height,duration -of csv=p=0 "$f")"; done
