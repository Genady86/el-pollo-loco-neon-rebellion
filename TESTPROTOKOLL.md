# Testprotokoll – El Pollo Loco Neon Rebellion

Stand: 26.11.2026

## Automatisch auf GENAS-DEV geprueft

Die Browserpruefung verwendete ein gesondertes, kurzlebiges Chrome-Profil. Es wurden Zustandswechsel ueber die vorhandenen Funktionen ausgeloest. Das ist kein vollstaendiger menschlicher Leveldurchlauf.

| Pruefung | Ergebnis |
| --- | --- |
| Alle 30 JavaScript-Dateien mit node --check | Bestanden |
| Fehlende lokal referenzierte HTML-, Bild- oder Audio-Dateien | Keine gefunden |
| Git-Diff und CSS-Klammern | Bestanden |
| Startmenue beim Laden sichtbar | Bestanden |
| Spielstart: Welt vorhanden, 100 Leben | Bestanden |
| endGame(true) zeigt SIEG! | Bestanden |
| Neustart-Button setzt neue Runde auf | Bestanden |
| endGame(false) zeigt GAME OVER | Bestanden |
| Startseite-Button zeigt Startmenue | Bestanden |
| Game-active-Klasse bei Start und Startseite | Bestanden |
| Ergebnistext und Neustart bei 1440 x 900 im Viewport | Bestanden |
| Ergebnistext und Neustart bei 800 x 360 im Viewport | Bestanden |
| Ergebnistext und Neustart bei 740 x 360 im Viewport | Bestanden |
| JavaScript-Ausnahmen in diesem Browser-Test | Keine |

## Bereits zuvor manuell berichtet

- Fuenf Tests zur Bildschirmgroesse bestanden.
- Neustart und Startseite am Siegbildschirm bestanden.
- Siegansicht auf Desktop-Screenshots kontrolliert.

## Vor endgueltiger Abgabe noch manuell pruefen

- [ ] Level 1 einmal normal durchspielen (ohne direkten Funktionsaufruf).
- [ ] Laufen, Springen, Kopfsprung auf Gegner und Gegnerkontakt testen.
- [ ] Muenzen und Flaschen einsammeln, werfen und verbrauchen.
- [ ] Schmiede: Mit drei Muenzen zwei Flaschen herstellen.
- [ ] Endboss mit Flaschen treffen und normal besiegen.
- [ ] Sound, Pause, Fortsetzen und Vollbild testen.
- [ ] Game Over, Sieg, Neustart und Startseite nach echter Spielrunde.
- [ ] Samsung Galaxy A41 im Querformat: Steuerung, groessere/kleinere Viewports, keine abgeschnittenen Elemente.
- [ ] Entwicklerkonsole bei einem kompletten Durchlauf auf Fehler pruefen.
- [ ] Vor einer oeffentlichen Veroeffentlichung Impressumsplatzhalter ersetzen und Rechte der 38 PNG-, 4 WEBP-, 6 SVG- und 13 OGG-Dateien nachweisen.
- [ ] Konkrete Kursportal-Abgabevorgaben und Frist selbst abgleichen.

## Hinweis

Bestehende Spielmechaniken wurden nicht fuer den Test umgebaut. Die noch offenen Punkte sind bewusst nicht als bestanden markiert. Kein GitHub-Push wurde bei diesem Abschlusscheck ausgefuehrt.