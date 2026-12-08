---
name: gpu-film
description: Einen Film auf einer gemieteten Grafikkarte bei Runpod rechnen (Blender Cycles, OptiX) – Pod mieten, einrichten, in Teilen rechnen, prüfen, herunterholen, Pod löschen, Kosten notieren. Verwenden bei «GPU mieten», «auf Runpod rechnen», «Blender-Film», neuen Fassungen der Filme in src/videos/src/gpu/ (Khipu, Schlaufen, Impasto, Papier, Stein) oder wenn ein Rendering im Container zu lange dauert.
---

# Film auf gemieteter Grafikkarte

Alles liegt in `src/videos/src/gpu/`. Die Geschichte jedes Films, Christians Urteile und die Lehren stehen in der `README.md` dort.
Zuerst lesen, was es zum gewünschten Film schon gibt.

## Vor dem Mieten

- **Mieten kostet Geld. Nur mit Christians ausdrücklichem OK für diesen Lauf**, mit einer Schätzung (bisher 0.16 bis 1.50 Dollar je
  Film samt Proben). Ein altes OK gilt nicht für einen neuen Film.
- Der Runpod-Schlüssel liegt als Netzwerk-Geheimnis in der Cloud-Umgebung (Host `mcp.runpod.io`), der Proxy setzt ihn ein.
  Er steht nie im Repo und nie im Chat.
- Was ohne Grafikkarte geht, zuerst im Container prüfen: Höhenfelder (`pastos.py`, `vorschau()`), Karten aus dem Browser,
  die Kamerabahn. Auf dem Pod zählt jede Minute.

## Ablauf

1. **Pod mieten** (`create-pod` über `rpmod.rufe`): RTX 4090, COMMUNITY rund 0.34 Dollar je Stunde. Ist keine frei: SECURE, sonst
   A40 (rund 2,7 s je Bild statt 1,6). Abbild `nvidia/cuda:12.4.1-base-ubuntu22.04`, `NVIDIA_DRIVER_CAPABILITIES=all`.
   Die Pod-ID nach `pod.id` schreiben (steht in `.gitignore`) oder `POD=` setzen.
2. **Sofort prüfen, ob Blender die Karte sieht.** Ein COMMUNITY-Pod zeigte die Karte in `nvidia-smi`, Blender fand aber kein OptiX
   («CUDA cuInit: Unknown error»). Dann: Pod löschen, neuen nehmen.
3. **Einrichten** mit `einrichten.sh` (Blender 4.2.3 LTS, Stoffe von Poly Haven), Dateien mit `hoch.py` hinauf.
4. **Probebilder** an drei, vier Stellen des Films mit wenigen Proben. Ansehen, bevor der ganze Film läuft.
5. **Rechnen in Teilen:** `TEILE=3 sh film2.sh <skript.py> <name> <bilder> [proben]`. Befehle über `rpmod.ex`.
6. **Prüfen:** mittlere Helligkeit je Bild (ffmpeg `signalstats`, YAVG) gegen schwarze Stellen; die Kamerahöhe über alle Bilder
   vorher ausrechnen. Die Kurve durch die Stützen schwingt zwischen zwei tiefen Stützen unter sie hinaus.
7. **Herunterholen** mit `runter.py`.
8. **Pod sofort löschen** (`delete-pod`) und nachsehen, dass keiner mehr läuft. Sonst läuft die Rechnung weiter.
9. **Notieren** in der `README.md`: Datum, Karte, Proben, Bilder, Dauer, Kosten, Christians Urteil im Wortlaut, neue Lehren.

## Fallen

- Auf dem Pod nie `pkill -f "<muster>"` über `exec-pod`: Der Befehl enthält das Muster und beendet sich selbst. Prozesse mit
  `ps -eo pid,lstart,args` suchen und per PID beenden.
- Nach jeder Änderung an einem Netz in Python: `update_tag()` und `view_layer.update()`, sonst rechnet Cycles das alte Netz.
- `h ** 1.5` wird in numpy still zu NaN, wenn h knapp unter null liegt: vorher begrenzen.
- Nah am Gegenstand Blende 9 bis 13, sonst ist die Schärfe wenige Millimeter tief.
- Schatten werden blasser mit jedem weiteren Licht: Belichtung senken statt Lichter stärken.

## Abschluss

Der Film gehört nicht ins Repo (das Git-Paket ist schon 820 MB gross). Er geht als Artifact oder Datei an Christian; ins Repo
kommen Skript, Daten und der Eintrag in der `README.md`. Christian sieht ihn am Handy: Format und Dauer in der Meldung nennen.
