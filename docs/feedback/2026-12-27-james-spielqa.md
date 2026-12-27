# Götterhand: Spielgefühl, KI und Tastatur-QA (27.12.2026)

Basis: `claude/zen-ramanujan-kbonfr` (`354ace99b36093b9828e1f09cbe636076725348d`) mit Claudes neuer iPhone-Lesekarten-Ansicht und Offline-/Netz-QA. Diese Ergänzung verändert keine Spielregeln, keine Kurztexte und keine Kartenbilder. Der ältere PR #5 wird durch dieses Paket ersetzt, weil Claude inzwischen auf demselben Spielzweig eine erste Offline-Kleinbild-Lösung eingebaut hat.

## Reproduzierbare KI-Messung

Die Originalfunktionen aus `index.html` wurden mit festen Seeds im Node-Lauf benutzt. Wiederholbar mit `node tests/balance.mjs` (Seeds 70000–70119 bzw. 100000–100399, Reihenfolgetest 90814). Startplätze der Schwierigkeitsstufen wechseln; geteilte Siege zählen anteilig. Nach jedem Zug wurde `checkState` geprüft. Es gab in 1.400 vollständig beendeten Partien keine ungültigen Zwischenstände, Abbrüche oder Rundenlimit-Enden. 3.000 zusätzliche Hände (darunter gezielt viele Wild-/Annullierungs-/Verdopplungs-Kombinationen) liefern vorwärts/rückwärts denselben Handwert.

| Gegner / Modus | Partien | Gewinnanteile | Median Züge (gesamt) |
|---|---:|---|---:|
| Leicht/Normal, klassisch | 120 | 30 % / 70 % | 14 |
| Normal/Schwer, klassisch | 120 | 48,3 % / 51,7 % | 14 |
| Leicht/Normal/Schwer, klassisch | 120 | 17,1 % / 39,6 % / 43,3 % | 17 |
| Leicht/Normal/Schwer, Gunst + Wahl, Limit 12 | 120 | 14,2 % / 43,3 % / 42,5 % | 19 |
| 6 × Normal, Gunst + Wahl, Limit 12, letzte Runde zu Ende | 120 | alle 6 KI-Plätze (aggregiert 1/6) | 32 |
| Normal/Schwer, klassisch, unabhängige Seeds | 400 | 46,9 % / 53,1 % | 14 |
| Normal/Schwer, Gunst + Wahl, Limit 12, unabhängige Seeds | 400 | 46,3 % / 53,8 % | 18 |

Leicht ist nachvollziehbar schwächer. Schwer ist nur leicht stärker als Normal; das deckt sich grob mit den bisherigen Kommentaren zur KI. Eine hohe, künstliche Schwierigkeit durch Kenntnis gegnerischer verdeckter Karten wäre unfair. Keine Änderung jetzt: Die schwerere KI soll weiterhin nur aus öffentlich bekannten Karten und der eigenen Hand planen, und ein stärkerer Ansatz muss über neue, unabhängige Seeds erst einen stabilen Vorteil zeigen. Die Zahlen sind Simulationen, keine menschlichen Gewinnwahrscheinlichkeiten.

## Bedienung

**Behoben:** Enter/Leertaste auf einer Hand- oder Ablagekarte wurde zuvor ausdrücklich in einen Maus-Klick umgedeutet; dadurch konnte man als Tastatur- oder assistive Nutzerin eine Karte sofort irreversibel abwerfen statt ihre Verbindungen zu lesen. Nun öffnet diese Aktivierung wie auf Touch zuerst die Karteninfo, mit bewusster Bestätigung. Schnelles Ziehen am Stapel, normale Mausklicks und Touch bleiben wie gehabt.

**Behoben:** Beim Zurückkehren aus einem verschachtelten Detail (z. B. Lexikon → Karte → Escape) wurde der alte Dialog neu gebaut, aber kein Fokus auf den Auslöser zurückgesetzt. Jetzt wird ein stabiler semantischer Schlüssel für das fokussierte Element gespeichert und der Fokus bei Wiederherstellung korrekt gesetzt. Dialoge bekommen über die sichtbare Überschrift einen zugänglichen Namen bzw. einen passenden Fallback. Auch bei fehlendem vorherigen Element wird ein sichtbares Steuerelement fokussiert.

Regression in `tests/browser.cjs` prüft per echter Tastatur den Tutorial-Abwurf, Abbruch, Bestätigung, Lexikon-Navigation, zugängliche Namen und Fokus-Rückkehr. Für den Einzeltest ohne Screenshots: `node tests/browser.cjs "" tastatur`. Vier isolierte Helper-Prüfungen (Fokusschlüssel, Wiederherstellung, aktive Bestätigung, Dialogname/Fallback) und JavaScript-Syntax waren lokal grün. Der lokale Chromium fehlt; echter Browsertest läuft in der bereits vorhandenen PR-CI.

## Bild-Fallback nach Claudes Aktualisierung

Alle 63 Originale und 63 Miniaturen wurden zuvor über exakte Namen, WebP-Header, Dimensionen und Hashes geprüft und visuell als Quadrat plus Detailbeschnitt gesichtet. Die 61 neuen Originale sind 1024 × 1024; Zeus und Hera bleiben bewusst ältere Vorlagen. Miniaturen sind 360 × 360; 0,81 MB insgesamt. Die stilistisch zusammengehörigen Motive sind klar unterscheidbar. Kein erneuter Bild-Upload nötig.

Der neue Claude-Stand versucht bereits bei offline fehlendem Original zunächst die Miniatur. Wenn aber kurzzeitig beide Größen nicht erreichbar sind, sperrt er weiter die gesamte Karten-ID. Der schon geprüfte, lokal pro Bildelement begrenzte Retry aus PR #5 wurde auf den neuen Stand portiert; erneutes Öffnen nach Netzrückkehr funktioniert, mobile Lesekarten bleiben unverändert. `tests/bilder.cjs` und `tests/bilder-browser.cjs` prüfen alle 126 WebP-Dateien und genau diese sichtbaren Ausfallszenarien. Auf dem vorherigen Stand waren beide bereits im echten GitHub-Checkout/Chromium grün; auf dem neuen Stand wird neu geprüft.

## Release-Checkliste

- Nur diesen aktuellen QA-PR nach Freigabe mit dem aktuellen Claude-Stand zusammenführen; der alte PR #5 ist nicht mehr zusätzlich nötig. Der Default-Branch enthält bisher nur README; keine Pages-Veröffentlichung hier.
- Vor öffentlicher Freigabe vollständige Regel-, Browser- und lokale Vermittlertests ausführen; zusätzlich reales iPhone Safari/iPad Safari, Offline-Neustart nach erster vollständiger Online-Cache-Runde und tatsächlicher Raumbeitritt mit zwei Geräten testen.
- Realer Browser-/Gerätetest ist entscheidend für Bedienbarkeit der Online-Optionen. Öffentliches MQTT ist kein Vertraulichkeitsversprechen: keine sensiblen Namen, Daten oder Einsätze.
- Keine Bilder erneut erzeugen und keine Spielparameter ohne nachvollziehbare Messung verändern.
