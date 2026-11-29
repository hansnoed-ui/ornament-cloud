# Film in zwei Hälften gleichzeitig rechnen, dann kodieren: sh film2.sh <skript.py> <name> <bilder> [proben]
S=$1; N=$2; B=$3; P=${4:-128}; H=$((B / 2))
mkdir -p /w/$N
./blender-4.2.3-linux-x64/blender -b -P $S -- --bilder 1-$H --proben $P --aus /w/$N/f > $N.log 2>&1 &
./blender-4.2.3-linux-x64/blender -b -P $S -- --bilder $((H + 1))-$B --proben $P --aus /w/$N/f > $N-b.log 2>&1 &
wait
ffmpeg -y -loglevel error -framerate 30 -start_number 1 -i /w/$N/f%04d.jpg -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -movflags +faststart /w/$N.mp4 && echo MP4FERTIG >> $N.log
