# UX-Paket 01 – James, 23.12.2026

Basis: Claude `ff44328f015c985b10c52256b66c75d96969a77c`, eigene UI-Version. Keine Regeln, KI, Punktberechnung, Speicherung der Spielzüge oder Bilder verändert. Regelkern SHA-256 vor/nach: `8b9150341b957debd81fd938cd28b3dc39009e07e56164454e9ab22f1aee982b`.

## Bedienung
- Titel: „Kurz einspielen“ – fünf freiwillige interaktive Schritte mit echten Karten, separate Demo ohne tatsächliche Spielzug-/Statistikänderung.
- Setup/Menü: **Erklären** (auf Wunsch konkrete Verbindung), **Hinweis** (Standard; Vergleich bewusst einschalten), **Experte** (keine live berechneten Handwerte bis zum Ende). Der bestehende boolesche Assistenzwert bleibt kompatibel; alte deaktivierte Hilfe wird als Expertenmodus interpretiert. Die Vergleichsanzeige endet nach jeder Aktion durch den UI-Zugschlüssel, kein Speicherformatwechsel.
- Kleinere Bildschirme: öffentliche bekannte Gegnerkarten über Panel; kein Zugriff auf unbekannte Karten. Fortschritt und Rundenzahl bleiben lesbar. Keine neue Endregel.

## Abnahme auf echtem Spiel
Chromium, 1366×768: Tutorial komplett; alle drei Hilfestufen gewählt; expliziten Vergleich in 8-Karten-Hand ein-/ausgeschaltet, Experte ohne numerische Badges und Handwert, Erklärdialog geöffnet. Reale Zieh-/Ablegezüge und KI-Wechsel geprüft. Emuliertes Touch bei 390×844: echte Züge; KI nahm offen Atlas, „Bekannt (1)“ öffnete korrekt öffentliche Information. Topbar bei 390 und 320 px ohne horizontalen Überlauf. 0 JavaScript-Seitenfehler. Keine tatsächliche iOS/Safari-Prüfung. Screenshots lokal überprüft. `git diff --check` und JavaScript-Syntaxprüfung bestanden.

Offen: weitere Abnahme mit Erstspielenden, insbesondere 6 Plätze und kleine Höhen. Speicherstandvalidierung, Regeltests CI, Balance, Langzeitstatistik sind separate Claude-Aufgaben. Der Bildauftrag ist separat. Nicht automatisch veröffentlichen.
