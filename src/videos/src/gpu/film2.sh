# Film in mehreren Teilen gleichzeitig rechnen, dann kodieren: [TEILE=3] [EXTRA='--fassung schatten'] sh film2.sh <skript.py> <name> <bilder> [proben]
S=$1; N=$2; B=$3; P=${4:-128}; T=${TEILE:-2}
mkdir -p /w/$N
for k in $(seq 1 $T); do
  ./blender-4.2.3-linux-x64/blender -b -P $S -- --bilder $(( (k - 1) * B / T + 1 ))-$(( k * B / T )) --proben $P $EXTRA --aus /w/$N/f > $N-$k.log 2>&1 &
done
wait
ffmpeg -y -loglevel error -framerate 30 -start_number 1 -i /w/$N/f%04d.jpg -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -movflags +faststart /w/$N.mp4 && echo MP4FERTIG >> $N-1.log
