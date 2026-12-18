# Pod einrichten (Blender 4.2.3 LTS, ffmpeg, scipy und Pillow für Blenders Python); schreibt FERTIG ins Protokoll
set -e
export DEBIAN_FRONTEND=noninteractive
mkdir -p /w && cd /w
# apt manchmal unvollständig (16.12.2026: «Some index files failed to download», danach fehlte wget): bis zu fünfmal versuchen
for i in 1 2 3 4 5; do
  apt-get update -qq || true
  apt-get install -y -qq wget xz-utils libx11-6 libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 libxkbcommon0 libsm6 libice6 libegl1 ffmpeg >/dev/null && break
  sleep 20; done
D=blender-4.2.3-linux-x64.tar.xz
for U in https://download.blender.org/release/Blender4.2 https://ftp.halifax.rwth-aachen.de/blender/release/Blender4.2 https://mirrors.ocf.berkeley.edu/blender/release/Blender4.2; do
  wget -q --tries=3 --timeout=60 -O $D $U/$D && xz -t $D && break; rm -f $D; done
tar xf $D && rm $D
PY=/w/blender-4.2.3-linux-x64/4.2/python/bin/python3.11
$PY -m ensurepip >/dev/null 2>&1 || true
$PY -m pip install -q scipy pillow
echo FERTIG
