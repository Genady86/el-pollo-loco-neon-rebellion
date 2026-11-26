# El Pollo Loco – Neon Rebellion

Mein Jump-and-Run-Spiel aus Modul 12 der Developer Akademie.

## Das Spiel

Ich steuere Pico durch Level 1 in Mexiko. Dabei sammle ich Muenzen und Flaschen, springe auf kleine Gegner und besiege den Endboss mit geworfenen Flaschen. An der Neon-Schmiede kann ich drei Muenzen gegen zwei Flaschen tauschen.

## Spielen

1. Projektordner in VS Code oeffnen.
2. `index.html` mit Live Server starten.
3. Im Browser auf **Spielen** klicken.

Das Spiel braucht einen Browser mit JavaScript. Ein Build-Schritt und npm-Pakete sind nicht notwendig.

## Steuerung

| Taste | Aktion |
| --- | --- |
| A / D oder Pfeiltasten links / rechts | Laufen |
| Leertaste oder Pfeil hoch | Springen |
| F | Flasche werfen |
| E | Schmiede benutzen |

Auf kleinen Bildschirmen gibt es auch Schaltflaechen fuer die Steuerung. Smartphones werden im Querformat verwendet.

## Meine Umsetzung

- **HTML:** Seitenstruktur, Startmenue, Spielbereich und Ergebnisbildschirm in `index.html`.
- **CSS:** Design und Anpassungen an verschiedene Bildschirmgroessen in `style.css` und `css/`.
- **JavaScript / OOP:** Klassen, Vererbung und Spielregeln unter `classes/`.
- **Canvas:** Bilder der Spielfiguren und der Spielwelt werden gezeichnet und immer wieder aktualisiert.
- **Browser-Events:** Tastatur, Buttons und mobile Steuerung.

## Wichtige Klassen

| Datei | Aufgabe |
| --- | --- |
| `character.class.js` | Pico bewegen und steuern |
| `chicken.class.js` / `small-chicken.class.js` | Kleine Gegner |
| `endboss.class.js` | Endboss und Lebensenergie |
| `world.class.js` | Spielwelt verbinden und Spielablauf steuern |
| `world-renderer.class.js` | Canvas zeichnen |
| `collision-manager.class.js` | Zusammenstoesse pruefen |
| `projectile-manager.class.js` | Flaschen und Treffer |
| `game-ui.class.js` | Menues, Buttons und Anzeigen |
| `game-state.class.js` | Gemeinsamer Spielstatus |
| `forge.class.js` | Neon-Schmiede |

Der Einstieg ist `script.js`. Die erste Spielwelt wird mit `levels/level1.js` aufgebaut.

## Pruefungen

- JavaScript-Syntax aller JS-Dateien: **bestanden** (26.11.2026).
- Referenzierte lokale Assets und HTML-Dateien: **keine fehlenden Pfade gefunden** (26.11.2026).
- Siegbildschirm: auf einem Desktop-Screenshot sichtbar, Text und Buttons lesbar.
- Neustart und Startseite: zuvor manuell erfolgreich getestet.
- Bildschirmgroessen: fuenf vorherige Tests bestanden.
- Start, Sieg, Game Over, Neustart und Startseite wurden am 26.11.2026 automatisiert in Chrome geprueft. Siehe `TESTPROTOKOLL.md`.
- Ein vollstaendiger neuer Spieltest auf Desktop und Smartphone ist vor der endgueltigen Abgabe weiterhin erforderlich.

## Bekannte offene Kontrollen

- Die sieben Stellen mit `clamp()` und `:has()` wurden am 26.11.2026 durch einfache CSS-Werte und die Klasse `game-active` ersetzt. Die Darstellung muss weiterhin am echten Smartphone geprueft werden.
- Vor Abgabe die Entwicklerkonsole, den kompletten Level-Durchlauf, Mobile-Querformat und Audio erneut kontrollieren.

## Projektziel

Ich nutze dieses Spiel, um objektorientierte Programmierung, Browser-Events und JavaScript zu ueben. Die Funktionsweise des Codes soll fuer mich erklaerbar bleiben.

## Rechtliches

Die Impressumsseite befindet sich unter `templates/impressum.html`. Vor einer oeffentlichen Veroeffentlichung muessen rechtliche Angaben und die Nutzungsrechte aller Bilder und Audiodateien geprueft werden.