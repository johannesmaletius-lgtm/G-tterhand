# Götterhand: Bild- und Release-QA (27.12.2026)

Basis: `claude/zen-ramanujan-kbonfr` (`495c6c73e5735cb47efcd2d5ee8a7eceaa9f4b78`).

## Bereits fertig

- PR #3 (Kartenpaket A–G) wurde bereits in Claudes Spielzweig übernommen; ein erneuter Bild-Upload ist unnötig.
- `bilder/`: alle 63 Karten als unterschiedliche WebP-Bilder (9,65 MB gesamt). Die 61 neuen Bilder sind 1024 × 1024, die beiden bewusst unveränderten Vorlagen Hera (596 × 570) und Zeus (608 × 634) kleiner. Jedes Bild ist unter 400 KiB.
- `bilder-klein/`: alle 63 Karten als unterschiedliche WebP-Dateien (360 × 360, 0,81 MB gesamt), exakt dieselben Karten-IDs. Keine fehlende Karte und keine doppelten Datei-Hashes in den beiden Ordnern. Alle 126 RIFF/WebP-Header, Dimensionen, Dateilängen und referenzierten Git-Blob-SHAs sind geprüft; keine Transparenz laut Header.
- 27 vorhandene Regeltests mit der exakten Spielquelle sind grün. Dazu gehören gespeicherte Spielstände, Handberechnung, Gunst und Kartenwahl, Reihenfolge und verdeckte Karten.

## Gezielte Korrektur

Vorher blieb nach einem fehlgeschlagenen großen Bild (z. B. ohne Internet, weil der Service Worker nur die Miniaturen vorlädt) die ganze Karten-ID dauerhaft als fehlend markiert. Dadurch verschwand auch das zuvor verfügbare kleine Gemälde bis zum Neuladen. Jetzt wird für jedes konkrete Bildelement höchstens die alternative Auflösung versucht, erst dann das gezeichnete Emblem. Ein späteres Öffnen versucht das Bild wieder. Karten-, Punkte- und Netzwerkregeln bleiben unverändert.

Die DOM-Event-Funktionen haben einen eigenständigen Regressionstest bestanden (in beiden Richtungen, beide Dateien fehlen, erneutes Öffnen). Alle eingebetteten Skripte und neuen Tests sind syntaktisch geprüft.

## Dauerhafte Tests

- `node tests/bilder.cjs`: vollständige exakte Namensliste, tatsächliche RIFF/WebP-Größe, Abmessungen, Dateigrößen, keine Transparenz, eindeutige Hashes, Fallback.
- `node tests/bilder-browser.cjs` (nach Playwright/Chromium-Installation): öffnet das echte Kartenlexikon in der Handyansicht, simuliert gezielte 404-Ausfälle der beiden Bildgrößen und prüft die tatsächliche sichtbare Darstellung, Wiederöffnung und Fehlerfreiheit.
- Beide stehen in der bestehenden PR-CI. Lokal war das Chromium-Programm in dieser Umgebung nicht vorhanden; der neue Browsertest und der komplette Online-Duelltest sind daher noch nicht real im Browser bestätigt. Der Bildformat-/Hash-Check wurde über GitHub-Ressourcen durchgeführt, nicht als lokaler Checkout-Lauf des kombinierten Tests.

## Veröffentlichung

Der Default-Branch `main` enthält zum Prüfzeitpunkt nur die README; GitHub Pages ist für dieses Repo nicht aktiviert. Die Spielversion mit vollständigen Grafiken liegt in Claudes neuestem Spielzweig. Erst nach QA (inklusive Browsertest, Netztest mit eigenem Vermittler und echten iOS-Safari-Checks) in einem freigegebenen Release-Schritt in main/Pages übernehmen. Keine Veröffentlichung oder Änderung an main in diesem Paket.

Optional vor einer Veröffentlichung: öffentlicher Raumcode ist nur ein kurzer Einladungscode; öffentliche Vermittler können Verbindungsdaten sehen, und ein gemeinsam abgeleiteter Schlüssel allein garantiert nicht die Vertraulichkeit gegenüber Personen mit Raumcode. Kein Versprechen sicherer oder nicht protokollierter Kommunikation geben, keine sensiblen Daten in Raumname/Einsatz eintragen. Real erreichbare öffentliche Broker sind nicht geprüft.
