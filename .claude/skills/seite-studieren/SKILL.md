---
name: seite-studieren
description: Eine fremde oder eigene Website genau studieren – Aufbau, Schrift, Raster, und vor allem Bewegung (Scroll-Flug, Einblenden, angeheftete Szenen, weiches Scrollen) – um das Prinzip in eigenem Stil nachzubauen, nicht die Seite zu kopieren. Verwenden bei «Wie macht die Seite das?», «studier diese Referenz», «so einen Scroll-Effekt will ich auch», Vorbildseiten für Epsilon, Gamma, Neubau oder Maltherapie.
---

# Seite studieren

Ziel ist Verständnis, nicht eine Kopie. Am Ende steht ein kurzer Bericht: **was die Seite tut, wodurch es ausgelöst wird, mit welchen Werten** – und wie man das Prinzip in ornament.cloud (reines HTML/CSS/JS, kein Build, kein CDN) umsetzt.

## Grenzen (immer zuerst)

- Fremde Texte, Fotos, Videos, Logos, Illustrationen und Schriftdateien **nicht übernehmen** – sie gehören den Urhebern (Urheber- und Markenrecht). Übernommen werden nur Prinzipien und Masse: Raster, Abstände, Kurven, Dauer, Ablauf.
- Kein Nachbau «1:1 mit anderem Logo». Das Ergebnis folgt Christians Gestaltung (ruhig, fein; Neubau-Schriften und -Farben), nicht der Vorlage.
- Ausnahme: eigene Seiten von ornament.cloud dürfen vollständig untersucht und übernommen werden.
- Ist die Seite aus dem Container nicht erreichbar (Netzsperre), das sagen und um Bildschirmaufnahmen oder eine Freigabe der Domain bitten.

## 1. Erst schauen

Mit Playwright (vorinstalliert, `require('playwright')`) die ganze Seite in **1440 px und 390 px** durchgehen. Ganz nach unten scrollen, damit nachgeladene Bilder und angeheftete Szenen erscheinen, dann Menüs, Reiter, Karussells, Hover und wichtige Links bedienen. Bilder beschriften mit Breite, Scrollposition und Zustand. Ein grosser DOM-Auszug ersetzt das Anschauen nicht.

Breite in Schritten ändern (390 → 768 → 1024 → 1440 → 1920): wo kippt das Layout, wo greift eine Höchstbreite? Auch die **Fensterhöhe** variieren – viele Scroll-Szenen rechnen in `vh`.

## 2. Bewegung einordnen

Jede Veränderung hat einen Auslöser. Zuerst klären, welchen – eine Klick-Imitation einer Scroll-Szene ist ein anderes Produkt.

| Auslöser | Woran erkennbar | Typische Umsetzung (bei uns) |
|---|---|---|
| Zeit | läuft auch ohne Scrollen, Schleife, Pause | CSS-`@keyframes`, Video, `requestAnimationFrame` |
| Einblenden beim Scrollen | springt einmal beim Eintritt, rückwärts evtl. wieder | `IntersectionObserver` + CSS-Klasse |
| Scroll-Fortschritt | bewegt sich genau mit dem Rad, stoppt mit ihm | Fortschritt 0–1 → CSS-Variable; oder `animation-timeline: scroll()/view()` |
| Angeheftete Szene | Abschnitt bleibt stehen, Inhalt wechselt | `position: sticky` in hohem Elternblock (Höhe = Scrollstrecke) |
| Klick/Hover | erst nach Eingabe | Zustand + CSS-Übergang |
| Zeiger/Leinwand | folgt Maus, WebGL/Canvas | eigener Renderer; ehrlich als Annäherung benennen |

Immer **vorwärts und rückwärts** scrollen und am Handy prüfen. Bei angehefteten Szenen die Scrollstrecke messen (Start, Ende, Loslassen), nicht nur `sticky` notieren.

Mit **echter Eingabe** scrollen (`page.mouse.wheel`), nicht mit `window.scrollTo` – weiches Scrollen hängt am Rad und wird sonst übersprungen.

## 3. Werte lesen statt schätzen

Ein Bild ist eine Stichprobe; gesucht ist die Regel. Berechnete Werte auslesen:

- Schrift: Familie, Gewicht, Grösse, Zeilenhöhe, Laufweite (`getComputedStyle`), tatsächlich geladene Schriften (`document.fonts`)
- Geometrie: `getBoundingClientRect()`, Höchstbreite, Spalten, Abstände, `gap`, `padding`, Radius
- Bewegung: `transform`, `opacity`, `transition`, `animation`, `animation-timeline`, CSS-Variablen auf `:root` und Abschnitten, die sich beim Scrollen ändern
- Seitenweite Skripte: Lenis (`html.lenis`, `window.lenis` – Optionen `lerp`, `duration`, `easing` auslesen), GSAP/ScrollTrigger (`window.gsap`, `ScrollTrigger.getAll()` → `start`, `end`, `pin`, `scrub`), Locomotive, Barba, Swup, three.js (`window.THREE`, `<canvas>`)
- Framer-Seiten: doppelte Desktop-/Handy-Varianten, nur die **sichtbare** auswerten; `data-framer-name` benennt Abschnitte, Klassen sind generiert. Framer-Weichscrollen ist Lenis.
- Bilder/Video: `currentSrc`, Zuschnitt (`object-fit`, `object-position`), Video autoplay/loop/muted, Seitenverhältnis. Eine `.png`-Adresse kann AVIF liefern.

Das Hilfsskript macht das für Scroll-Szenen in einem Lauf:

```bash
NODE_PATH=$(npm root -g) node .claude/skills/seite-studieren/messen.mjs <url> [ausgabeordner] [--breite 390]
```

Es erkennt Lenis/GSAP/three.js, scrollt mit dem Rad in Schritten, macht pro Schritt ein Bild und schreibt `messung.json` mit allen Elementen, deren `transform`, `opacity`, `clip-path`, `filter` oder Position sich beim Scrollen ändert, samt Scrollbereich. Daraus liest man Start, Ende und Kurve einer Szene ab.

## 4. Bericht

Kurz, auf Deutsch (Schweizer Schreibweise), als Datei unter `/mnt/project-files/studien/<seite>/bericht.md` mit den beschrifteten Bildern daneben:

1. **Was passiert** – Abschnitte in Reihenfolge, je ein Satz
2. **Wodurch** – Auslöser nach der Tabelle oben, mit gemessenen Werten (Scrollstrecke, Dauer, Kurve, Lenis-Optionen)
3. **Wie bei uns** – Umsetzung in reinem HTML/CSS/JS, was mit CSS allein geht, was Skript braucht, Aufwand, Risiken am Handy (WebGL-Verlust, Leistung, `prefers-reduced-motion`)
4. **Was wir bewusst nicht übernehmen** – Inhalte, Bilder, Schriften, Markenelemente

Erst nach Christians OK bauen. Beim Bauen gelten die Regeln aus `CLAUDE.md` (Versionsmarken, Handybreite, dunkel, Leinwand-Regeln).

## Herkunft

Beobachtungsregeln angepasst aus `clone-website` in [JCodesMore/ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template) (MIT, © 2025 JCodesMore). Umgebaut von «kopieren» auf «studieren», für reines HTML ohne Next.js.
