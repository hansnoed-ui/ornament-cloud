# Film auf dem Pod rechnen und kodieren: [BILDER=1-1320] sh film.sh <skript.py> <name> [proben] [weitere argumente …]
S=$1; N=$2; P=${3:-160}; shift 3 2>/dev/null; MEHR="$*"
mkdir -p /w/$N
./blender-4.2.3-linux-x64/blender -b -P $S -- --bilder ${BILDER:-1-900} --proben $P $MEHR --aus /w/$N/f > $N.log 2>&1
ffmpeg -y -loglevel error -framerate 30 -start_number 1 -i /w/$N/f%04d.jpg -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -movflags +faststart /w/$N.mp4 && echo MP4FERTIG >> $N.log
