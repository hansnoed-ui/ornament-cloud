# Pod einrichten (Blender 4.2.3 LTS, ffmpeg, Rotunde); läuft im Hintergrund, schreibt FERTIG ins Protokoll
set -e
export DEBIAN_FRONTEND=noninteractive
mkdir -p /w/stoff && cd /w
apt-get update -qq && apt-get install -y -qq wget xz-utils libx11-6 libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 libxkbcommon0 libsm6 libice6 libegl1 ffmpeg >/dev/null
wget -q https://download.blender.org/release/Blender4.2/blender-4.2.3-linux-x64.tar.xz && tar xf blender-4.2.3-linux-x64.tar.xz && rm blender-4.2.3-linux-x64.tar.xz
wget -q -P stoff https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/sepulchral_chapel_rotunda_4k.hdr
echo FERTIG
