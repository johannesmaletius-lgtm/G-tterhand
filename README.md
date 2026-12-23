# Götterhand

Ein Kartenspiel der griechischen Mythologie für 2 bis 6 Plätze, allein gegen den Computer oder gemeinsam an einem Gerät. Wer am Ende die stärkste Hand aus sieben Karten hält, gewinnt.

**Spielen:** `index.html` im Browser öffnen. Es gibt keine Installation und keinen Bauschritt.

| Ort | Inhalt |
|---|---|
| `index.html` | das ganze Spiel: Regeln, gezeichnete Motive, Oberfläche |
| `bilder/` | Kartenbilder, Dateiname ist die Karten-ID, z. B. `zeus.webp`. Fehlt eines, erscheint das gezeichnete Motiv. |
| `design/AUFTRAG-CHATGPT.md` | Auftrag, nach dem die Kartenbilder entstanden sind |
| `design/bilder-pruefen.py` | prüft Namen, Format und Größe der Bilder |
| `tests/regeln.mjs` | Regeltests: `node tests/regeln.mjs`, mit `--sim 600 normal 10` Statistik zu Tempo und Startplatz |
| `tests/browser.cjs` | Browsertest: `NODE_PATH="$(npm root -g)" node tests/browser.cjs [bildordner]` (braucht Playwright) |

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
