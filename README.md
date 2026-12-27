# Götterhand

Ein Kartenspiel der griechischen Mythologie für 2 bis 6 Plätze: zusammen auf mehreren Handys, gemeinsam an einem Gerät oder allein gegen den Computer. Wer am Ende die stärkste Hand aus sieben Karten hält, gewinnt.

**Spielen:** `index.html` im Browser öffnen. Es gibt keine Installation und keinen Bauschritt. Für mehrere Handys muss die Seite über `https` im Netz liegen, zum Beispiel mit GitHub Pages.

## Zusammen auf zwei Handys

1. Auf einem Handy „Zusammen auf zwei Handys“ und „Raum öffnen“ wählen.
2. Mit dem anderen Handy den QR-Code scannen oder den fünfstelligen Raumcode eingeben.
3. Spielart, Serie und Einsatz wählen („Wer verliert, holt die nächste Runde Kaffee“), los.

Jede Person sieht nur ihre eigene Hand. Es geht mit bis zu sechs Plätzen, freie füllt der Computer. Fällt eine Verbindung aus, macht die Partie Pause und geht danach weiter; zur Not springt der Computer ein.

**Verbindung:** Es gibt keinen eigenen Server und keine Anmeldung. Die Handys tauschen Nachrichten über öffentliche MQTT-Vermittler aus (`mqtt.eclipseprojects.io`, `broker.emqx.io`, `broker.hivemq.com`, `test.mosquitto.org`), über alle gleichzeitig, damit ein Ausfall nicht stört. Nur der erste nutzt den Standardport 443; sperrt ein WLAN die übrigen Ports, helfen mobile Daten. Die Nachrichten sind mit einem Schlüssel aus dem Raumcode verschlüsselt (AES-GCM), die Vermittler sehen Zeitpunkt und Größe, aber keinen Inhalt. Das Handy mit dem Raum rechnet die Partie und schickt jedem Platz nur, was er sehen darf. Der Raumcode ist kurz: Er schützt vor Zufallsgästen, nicht vor einem gezielten Angriff.

## Spielarten und Hilfe

| Spielart | Unterschied |
|---|---|
| Klassisch | sieben Karten austeilen, los |
| Mit Göttergunst | dazu zwei Götterkräfte pro Person, jede einmal |
| Große Wahl | zuerst wählt ihr eure Starthand aus wandernden Päckchen, dazu Göttergunst |

Dazu Best of 3 oder 5 und ein Einsatz. Die Hilfe stellt jede Person für sich ein: „Mit Tipps“ (Punkte an jeder Karte), „Nur Summe“ (Standard) oder „Ohne Punkte“. Bei „Ohne Punkte“ rechnet ihr selbst, die Wertung kommt erst am Ende.

**Handy hochkant:** Jede Handkarte zeigt Name, Typ, Grundwert und die ganze Wirkung in Kurzform (`KURZ` in `index.html`). `sizeLese()` wählt je Karte die größte Schrift, die passt. Der volle Text steht nach dem Antippen da.

| Ort | Inhalt |
|---|---|
| `index.html` | das ganze Spiel: Regeln, gezeichnete Motive, Verbindung, Oberfläche |
| `bilder/` | Kartenbilder, Dateiname ist die Karten-ID, z. B. `zeus.webp`. Fehlt eines, erscheint das gezeichnete Motiv. |
| `bilder-klein/` | dieselben Bilder 360 Pixel breit für den Tisch, erzeugt mit `design/bilder-klein.py`; nach jedem neuen Bild neu erzeugen |
| `fonts/` | Alegreya, Marcellus und Marcellus SC, SIL Open Font License (Texte liegen dabei) |
| `symbole/`, `manifest.webmanifest` | Symbol und Name für den Home-Bildschirm |
| `sw.js` | legt Seite, Schriften und kleine Bilder ab, danach geht das Spiel gegen den Computer auch ohne Netz. Wird ein vorhandenes Bild ausgetauscht, dort die Nummer in `LAGER` erhöhen. |
| `design/AUFTRAG-CHATGPT.md` | Auftrag, nach dem die Kartenbilder entstanden sind |
| `design/bilder-pruefen.py` | prüft Namen, Format und Größe der Bilder |

## Tests

| Befehl | prüft |
|---|---|
| `node tests/regeln.mjs` | Regeln, Göttergunst, Kartenwahl, Kurztexte; mit `--sim 600 normal 10` Statistik zu Tempo und Startplatz |
| `node tests/netz.mjs` | Verbindung, Verschlüsselung, Ausfall eines Vermittlers; mit `--echt` über die öffentlichen Vermittler |
| `node tests/browser.cjs [bildordner] [teil]` | Oberfläche an einem Gerät, dazu die Lesbarkeit aller 63 Karten auf iPhone-Größen (`lesbar`) |
| `node tests/duell.cjs [bildordner] [teil]` | ganze Partien auf zwei bis drei Handys, Abbruch, Rückkehr, ohne Netz |

Die beiden Browsertests brauchen Playwright: `NODE_PATH="$(npm root -g)"` davor setzen, wenn es global installiert ist.

## Tempo und Startplatz

600 Partien je Zeile, nur Computer der Stufe Normal, Ende bei 10 Karten. Die Siege stehen in der Reihenfolge der Sitze ab Startplatz.

| Plätze | sofort Schluss: Züge gesamt, Siege | letzte Runde zu Ende: Züge gesamt, Siege |
|---|---|---|
| 2 | 14, 54/47 % | 14, 50/51 % |
| 3 | 18, 34/34/33 % | 18, 29/34/37 % |
| 4 | 21, 26/27/27/21 % | 24, 21/24/28/28 % |
| 5 | 24, 22/24/21/17/16 % | 25, 17/20/22/20/21 % |
| 6 | 27, 16/16/19/17/16/15 % | 30, 12/14/17/18/20/19 % |

Gleich viele Züge heißt nicht gleiche Chancen: Zu zweit gleicht „zu Ende“ den Startplatz aus, zu sechst schadet es ihm. Darum bleibt „sofort Schluss“ der Standard. Zu fünft oder sechst ist ein Limit von 12 die bessere Wahl, dort kommt jede Person etwa fünf statt vier Mal dran und die Siege verteilen sich gleichmäßiger. Das Rundenlimit wurde nie erreicht. Mit Menschen am Tisch ist das nicht gemessen. Die Zahlen stammen aus der Zeit, bevor Löwenfell und Pandoras Büchse stärker wurden.
