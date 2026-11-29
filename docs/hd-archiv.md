# Christian-Claude-HD: Auftrag und Ordnung

Stand 29. November 2026. Christian hat eine externe Festplatte angeschlossen (Laufwerk `D:\`) und will sie als gemeinsame
Arbeits- und Archivplatte: «nur für dich gedacht», «einfach eine christian-claude-hd». Alles zu ornament.cloud, das noch auf dem
Laptop liegt, soll dorthin, geordnet, dazu ein Medienarchiv für Bilder, Videos und Ton; was drüben ist, soll auf dem Laptop gelöscht
werden, damit Speicher frei wird. Die Cloud-Sitzungen erreichen den Laptop nicht (Remote Control gibt die Ordner nicht frei), darum
läuft die Arbeit in einer Sitzung **auf dem Laptop** (Claude-Desktop-App). Dieses Blatt ist ihr Auftrag und bleibt die Beschreibung
der Platte.

## Wo das Material liegt (Christians Angaben)

- `C:\Users\startklar\` (Benutzer «startklar»): vieles direkt dort
- Dokumente: die KI-Sachen (u. a. «eigene KI»)
- Ordner «claude social media»
- Ordner «ornament-material»
- vereinzelt in Downloads und auf dem Desktop
- dazu «alles, was du aus unseren Chats, Codes und Projekten findest»: lokale Klone der Repos, Sitzungsprotokolle von Claude Code
  (`C:\Users\startklar\.claude\projects\`), exportierte Chats, Skripte

## Ordnung auf der Platte

```
D:\
  LIESMICH.md        was die Platte ist, diese Ordnung, Datum, Regeln
  00-eingang\        Neues, noch nicht eingeordnet
  10-projekte\       je Projekt ein Ordner; Git-Repos vollständig samt .git (ornament-cloud, wissen, sarpstar, …)
  20-medien\
    bilder\<jahr>\<projekt-oder-anlass>\     Fotos, Scans, Renderbilder
    videos\<jahr>\<projekt-oder-anlass>\     roh\ und fertig\ getrennt
    ton\<jahr>\<projekt-oder-anlass>\        Stems, Master, Sprache
  30-ki\             Modelle, Datensätze, «eigene KI»
  40-chats\          Chat-Exporte (Claude, ChatGPT), Sitzungsprotokolle, Übergabenotizen
  50-dokumente\      Texte, PDFs, Tabellen, die zu keinem Projekt gehören
  90-inventar\       inventar.csv (Zielpfad, Grösse, SHA-256, Herkunft auf dem Laptop, Datum) und die Protokolle jedes Laufs
```

Regeln: Ordnernamen klein, mit Bindestrichen, ohne Umlaute. Dateinamen bleiben, wie sie sind. Das Jahr kommt aus dem Aufnahme- oder
Änderungsdatum. Gehört ein Medium klar zu einem Projekt mit eigenem Ordner unter `10-projekte`, bleibt es dort; nach `20-medien`
kommt, was lose herumliegt oder Rohmaterial ist. Doppelte Dateien (gleiche Prüfsumme) werden nur einmal abgelegt und in
`90-inventar\doppelt.csv` vermerkt.

## Ablauf (in dieser Reihenfolge, nichts überspringen)

1. **Nur lesen.** Platte prüfen: Dateisystem (NTFS? exFAT? FAT32 kann keine Dateien über 4 GB), freier Platz, was schon drauf ist.
   Laptop: die oben genannten Orte durchgehen und eine Liste schreiben (Ordner, Grösse, Zahl der Dateien, Vorschlag für das Ziel).
   Prüfen, ob Dokumente, Desktop oder Bilder von **OneDrive** gespiegelt werden: Dann löscht ein Löschen am Laptop auch in der Cloud,
   und Platzhalter-Dateien müssten vor dem Kopieren erst geladen werden. Christian die Liste zeigen und sein OK abwarten.
2. **Git-Repos sichern.** In jedem Klon `git status` und `git log --branches --not --remotes`: Was nicht gepusht ist, zuerst pushen
   oder ausdrücklich nennen. Den Klon dann ganz kopieren, samt `.git`.
3. **Kopieren, nicht verschieben.** `robocopy <quelle> <ziel> /E /COPY:DAT /DCOPY:T /R:1 /W:1 /XJ` mit Protokoll nach
   `D:\90-inventar\`. Kein `/MOV`, kein `/MIR`, kein `/PURGE`.
4. **Prüfen.** Für jede kopierte Datei die SHA-256 von Quelle und Ziel vergleichen (`Get-FileHash`), Ergebnis in `inventar.csv`.
   Eine Datei gilt erst als «drüben», wenn die Prüfsummen gleich sind.
5. **Löschen erst nach Prüfung und nach Christians OK.** Christian hat das Löschen am 29. November 2026 gewünscht («dass du alles,
   was du rüber genommen hast, von meinem Laptop löschst»). Trotzdem je Herkunftsordner einmal zeigen: so viele Dateien, so viele GB,
   alle Prüfsummen gleich, und sein «löschen» abwarten. Nur löschen, was in `inventar.csv` als geprüft steht.
6. **Abschluss.** `LIESMICH.md` und `inventar.csv` aktualisieren, frei gewordenen Platz nennen, Platte sauber auswerfen lassen.

## Was nie angefasst wird

- `C:\Windows`, `C:\Program Files*`, `C:\ProgramData`, installierte Programme, Treiber. («System32» steht in Christians
  Remote-Control-Liste; das ist ein Versehen und kein Ziel.)
- Die Daten der laufenden Claude-App und von Claude Code (`AppData\…\Claude`, `C:\Users\startklar\.claude\`): kopieren ja, löschen nein.
- Alles, was nicht klar zu ornament.cloud, Christians Kunst, Musik, KI-Arbeit oder zur Zusammenarbeit mit Claude gehört (Privates,
  Steuern, Verträge, Fotos der Familie): auflisten und fragen, nicht von selbst verschieben.
- Schlüssel und Zugangsdaten (`.env`, `*.pem`, `id_rsa*`, Token-Dateien, Browserprofile): nicht auf die unverschlüsselte Platte
  kopieren, sondern auflisten und fragen.

## Hinweise an Christian

- Nach dem Löschen ist die Platte die **einzige** Kopie. Für Unersetzliches (Originalfotos, Tonaufnahmen, Masters) lohnt eine zweite
  Kopie an einem anderen Ort. Die Repos liegen zusätzlich auf GitHub.
- Die Chats auf claude.ai liegen nicht auf dem Laptop. Ein Export geht über claude.ai → Einstellungen → Datenschutz → Daten
  exportieren; die Datei gehört nach `40-chats\`.
- Filme, die nur in einer Cloud-Sitzung liegen (z. B. `schlaufen3.mp4`, `khipu2.mp4`), muss man aus dem Chat herunterladen, solange
  die Sitzung lebt; sie gehören nach `20-medien\videos\2026\`.
