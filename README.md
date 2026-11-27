# El Pollo Loco - Neon Rebellion

Mein Jump-and-Run-Spiel aus Modul 12 der Developer Akademie.

## Worum geht es?

Ich steuere Pico durch ein Level in Mexiko.
Ich sammle Münzen und Flaschen und springe auf Gegner.
Mit Flaschen kann ich den Endboss besiegen.
An der Schmiede kann ich 3 Münzen gegen 2 Flaschen tauschen.

## Meine zusätzlichen Ideen

- Neon-Schmiede: Aus 3 Münzen werden 2 Flaschen.
- Neon-Farben, ein eigenes Favicon und passende Spielmusik.
- Pico kann nach einer Weile tanzen und schlafen.
- Kleine Partikeleffekte bei Treffern und beim Werfen.
- Touch-Buttons für Smartphones und Tablets im Querformat.

## So starte ich das Spiel

1. Den Projektordner in VS Code öffnen.
2. `index.html` mit Live Server öffnen.
3. Im Browser auf **Spielen** klicken.

## Steuerung

| Taste | Das passiert |
| --- | --- |
| A / D oder Pfeiltasten | Pico läuft |
| Leertaste oder Pfeil hoch | Pico springt |
| F | Flasche werfen |
| E | Schmiede benutzen |

Auf dem Handy gibt es eigene Buttons. Das Spiel ist für das Querformat gedacht.

## Wo finde ich was?

- `index.html`: Die Seite mit den Buttons und dem Spielfeld.
- `style.css` und `css/`: Das Aussehen des Spiels.
- `script.js`: Hier wird das Spiel vorbereitet.
- `levels/level1.js`: Gegner, Münzen und Flaschen im Level.
- `classes/character.class.js`: Pico kann laufen, springen und Schaden bekommen.
- `classes/chicken.class.js`: Die normalen und kleinen Gegner.
- `classes/endboss.class.js`: Der Endboss.
- `classes/world.class.js`: Verbindet die Teile des Spiels.
- `classes/game-ui.class.js`: Startmenü, Buttons und Anzeigen.
- `classes/audio-manager.class.js`: Musik und Geräusche.
- `img/` und `audio/`: Bilder und Sounds.

## Was habe ich dabei gelernt?

Ich habe mit HTML die Seite aufgebaut, mit CSS gestaltet und mit JavaScript das Spiel programmiert.
Dabei übe ich Klassen, Funktionen, Tastatureingaben und das Zeichnen im Canvas.

## Vor der Abgabe

Das Spiel sollte einmal bis zum Sieg durchgespielt werden.
Auch Ton und Steuerung auf einem echten Handy sollten geprüft werden.

Das Impressum liegt unter `templates/impressum.html`.
Vor einer öffentlichen Veröffentlichung prüfe ich die Rechte an Bildern und Sounds.