# Götterhand — James’ Spielreview und Verbesserungsplan

Stand: 23.12.2026 · Getestete Basis: `claude/hopeful-dijkstra-g5wpvc`, Commit `ff44328f015c985b10c52256b66c75d96969a77c`. Main war zu diesem Zeitpunkt noch ein Initial-README. Hier geht es um den wirklichen spielbaren Claude-Stand, nicht um ein neues Spielkonzept. Dieser PR enthält ausschließlich diese Dokumentation; keine Änderungen an Regeln, Bildern oder Live-Website.

## 1. Was bereits gut funktioniert

Götterhand ist ein Mythologie-Kartenspiel für zwei bis sechs Plätze, solo gegen Computer oder lokal am selben Gerät. 63 eigenständige Karten, zehn Kartengattungen; sieben Karten bilden am Ende die gewertete Hand. Man zieht verdeckt vom Stapel oder nimmt eine offen abgelegte Karte; danach wird abgelegt. Das Spiel endet bei einem festgelegten Ablagelimit beziehungsweise nach dem Rundencap. Die zuletzt von der Ablage genommene Karte darf nicht sofort zurückgelegt werden. Anders als bei einem Kampfspiel geht es um Kombinationen, Entscheidungstiefe und Aufmerksamkeit.

Besonders gut:
- Karten sind nicht bloß unterschiedlich stark; Typen, Namen, Bonusbedingungen, Strafen, Kopieren und Aufheben von Effekten greifen ineinander. Die Mythologie trägt diese Interaktionen.
- Ergebnisaufschlüsselung, Kartenverbindungen, Lexikon mit Suche/Filter und Handrechner sind eine starke Lernbasis. Die Abhängigkeiten lassen sich bereits erklären.
- Der Titelbildschirm, die Kartenfächer und die schwarzfigurigen Vasen-SVGs geben dem Spiel eine eigene Bildsprache; der Fallback bleibt spielbar, obwohl 61 Gemälde noch vorgesehen sind.
- Browser-Spiel ohne Build-Schritt; Regelteil und Oberfläche sind in der HTML-Datei abgegrenzt. Der regelbasierte KI-Zug verwendet sinnvolle Handwertvergleiche statt blindem Ziehen.

## 2. Unabhängige Prüfung

| Test | Beobachtung |
|---|---|
| Chromium Desktop 1366×768, 2 Plätze, Ablagelimit 8 | Spiel gestartet, Zug ausgeführt, nach Ziehen gespeichert, Seite neu geladen und exakt mit derselben 8-Karten-Hand fortgesetzt. Ablage aus 8 auf 7, offene Karte aufgenommen und als gesperrt geprüft. Partie beendet; Kassandra 191, eigener Wert 143. Statistik aktualisiert, Speicherstand entfernt, zurück zum Titel. |
| Chromium emuliertes Smartphone 390×844, Touch | Stapel angetippt, Karte geöffnet, explizit abgelegt, nächster Zug korrekt mit sieben Karten. Öffentlich bekannte Gegnerkarten verschwinden bei schmaler Darstellung per CSS. |
| Regelteil separat in Node | 63 eindeutige IDs. 200 zufällig reproduzierbare Hände mit umgekehrter Reihenfolge gleich bewertet. Neun komplette KI-Partien (drei Seeds je 2, 3 und 6 Plätze), insgesamt 1.155 Assertions ohne Fehler: 63 eindeutige Karten erhalten, Handgrößen 7/8 korrekt, Rückablagesperre und vollständiges Ende. |
| Browserfehler | 0 JavaScript-Seitenfehler, 24 verschiedene fehlende Kartenbild-Anfragen im Desktop-Lauf mit funktionierendem vorgesehenen SVG-Fallback; keine anderen lokalen 404. |

Die neun Simulationen liefen bei Limit 10 und endeten über die Ablage. Zahl der einzelnen Züge: 2 Plätze 13–15; 3 Plätze 18–19; 6 Plätze 24–34. Das sind keine menschlichen Spielzeiten und keine belastbare Balance-Statistik. Kein Test auf physischem iPhone/iPad oder Safari, keine vollständige Blindspielprobe mit neuen Spielern.

## 3. Priorisierte Verbesserungen

### P0. Echte Entscheidungen statt eines automatischen Lösungsrechners (James + Claude, M)

Die vorhandene numerische Hilfe berechnet nach dem Ziehen praktisch schon die günstigste Ablage (index.html: `analysis`, `midHTML`, `handHTML`, `store.data.settings.assist`; ca. Zeilen 1615, 1869, 1907). Das ist hervorragend zum Lernen, aber auf Dauer kann man fast ausschließlich auf Zahlen schauen. Man verliert den Reiz, auf ein noch fehlendes Artefakt zu spekulieren oder eine offen liegende Karte zu nehmen, damit sie niemand anders bekommt.

Vorschlag: drei klar unterscheidbare Hilfestufen.
- Einführung: aktuelle Punkte, Kartenverbindungen und auf Wunsch **ein erklärter** Zugtipp („Diese Kombination hebt eine Strafe auf“). Kein blinkender Automatismus.
- Standard: aktueller Handwert und eigene Kartenbedingungen; Vorschau möglicher Ablagen nur bewusst aufklappbar. Empfehlung zur Ablage nicht ungefragt.
- Experte: keine hypothetischen Punkte, die Regeln und das Lexikon bleiben zugänglich. Endwertung immer vollständig erklärt.

James gestaltet die drei Zustände und das Karten-Feedback. Claude trennt Vorschau, Berechnung und Anzeige. **Akzeptanz:** dieselbe Hand und Ablage ergeben in allen Modi dieselbe Punktzahl, Unterschiede betreffen ausschließlich die Hilfe; ein Testspieler kann sich eigenständig bewusst gegen den besten unmittelbaren Zug entscheiden. Bestehende Assistenz-Einstellung sinnvoll migrieren.

### P0. In zwei Zügen ins Spiel kommen (James + Claude, M)

Die Regelansicht ist detailliert, aber 63 Karten und zehn Typen sind für einen Neueinstieg viel. Ein freiwilliger interaktiver Einstieg ist stärker als mehr Regeltext.

Geführte Musterhand:
1. Karte vom verdeckten Stapel ziehen; Spieler sieht sieben zu acht Karten und legt frei eine Karte ab.
2. Offene Karte nehmen; die Rückablage ist gesperrt. Erklären, dass nur ein Stapelzug die Ablage insgesamt anwachsen lässt und ein offener Tausch das Ende hinauszögern kann.
3. Eine vorhandene sinnvolle Kartenkombination aus `CARDS` zeigen; danach reguläre, nicht manipulierte Partie starten.

Keine erfundene neue Regel, keine zusätzliche Pflicht. **Akzeptanz:** ohne zuvor das Regelbuch gelesen zu haben, schafft ein neuer Testspieler in etwa 30–60 Sekunden die beiden geführten Züge; Tutorial überspringbar und wiederholbar; reguläre Rangliste/Statistik bleibt unberührt.

### P0. Mobile Gegnerinformation und Spielende sichtbar halten (James + Claude, S)

Desktop zeigt bekannte öffentliche Aufnahmen von Gegnern; auf Mobile versteckt `@media(max-width:640px) .known {display:none}` diese taktisch wichtige Information (index.html ca. Zeile 124, Darstellung ca. 1861). Im Touch-Test bestätigt. Außerdem verschwinden bei sehr schmalen Breiten Teile der Beschriftung zur Ablage-Fortschrittsanzeige. Mobile-Spielende sollen nicht weniger strategische Informationen bekommen.

Vorschlag: kleine tappbare „Bekannt (n)“-Marke pro Gegner, die ein kompaktes Panel mit ausschließlich öffentlich beobachteten Karten öffnet; daneben Fortschritt „7 / 8 · 1 Stapelzug bis Schluss“ in gut lesbarer Form. An Desktop die vorhandenen Chips beibehalten. Nichts über verborgene Karten verraten. **Akzeptanz:** bei 320/390/768 px ohne horizontales Scrollen zugänglich, gleiche öffentliche Informationen wie Desktop, keine ID aus verdeckten KI-Zügen im Panel. Touch und Tastatur bedienen das Panel.

### P0. Speicherstand nicht versehentlich verlieren (Claude, S–M)

Der Wiedereinstieg funktionierte im realen Browser sehr gut. Risiko im Code: `store.load`/ `renderTitle`/ `resume` (ca. 1481, 1668, 1750) prüfen nur begrenzte Eigenschaften; `startGame` (1740) ersetzt gespeicherten aktiven Zustand beim neuen Spiel. Fehler beim Speichern werden abgefangen, können für Spieler aber unbemerkt bleiben.

Vorschlag: beim tatsächlichen Ersetzen eines vorhandenen Spielstands bestätigen, defekte/alte Speicherstände mit verständlicher Option behandeln, keine stille Löschung. Validierung: bekannte IDs, 63 Karten genau einmal über alle Zonen, passende Spielerzahl und Handgrößen je Phase, gültiger aktiver Platz, gültiges Regelset. Bei Storage-Fehler sichtbar „Speichern nicht möglich“. **Akzeptanz:** Reload direkt zwischen Ziehen/Ablegen bleibt exakt; Abbruch eines neuen Spiels behält alte Partie; manipulierte ungültige Kartendaten führen nicht zum Absturz; Wiedereinstieg nach bewusstem Überschreiben funktioniert.

### P1. Spieltempo, Schlussphase und Fairness je Sitzanzahl (Claude + James, M)

`discardCard` beendet bei 8/10/12 offen abgelegten Karten unmittelbar (ca. 973); feste Grenzwerte gelten für 2–6 Plätze. Weil ein Tausch aus der offenen Ablage den Zähler nicht vergrößert, variiert die Dauer. Größere Runden können einzelnen Spielern merklich weniger Aktionsgelegenheiten geben. Die neun kurzen Tests zeigen diese Streuung, nicht eine feststehende Unfairness. Die bestehende klassische Regel kann bewusst so gewählt sein.

- Klassisches Regelset behalten, Endbedingung im Setup verständlich formulieren. 
- Option „Ausgeglichen“ erst nach Simulation testen: bei Überschreiten des Limits genau bis zum Ende der laufenden Runde, sodass alle gleich viele Züge hatten. Vor Aktivierung prüfen, dass alle Spieler nach regulärer Runde dieselbe Aktionszahl haben und Abschluss zuverlässig bleibt; keine Extra-Runde nach dem Cap.
- Statt pauschal neue Grenzwerte festzulegen, mindestens 200 Seeds pro Sitzanzahl/Schwierigkeitsgrad erfassen: Züge pro Sitz, Median und 90. Perzentil der Spielzüge, Startplatzgewinnrate, Anteil Rundencap. Daraus ggf. Setup-Vorschläge „kurz/normal/lang“ nach Sitzanzahl.
- In `aiTurn` (ca. 1770–1805) getrennte KI-Wartezeiten und Animationen berücksichtigen. Option „Sofort“ sollte keine künstliche Wartezeit hinzufügen; eine überspringbare Animation darf nicht die Zugreihenfolge verändern.

**Akzeptanz:** CLI-Regeltests belegen gleich viele Züge im optionalen Modus; klassischer Modus unverändert; Spieler sehen rechtzeitig den auslösenden nächsten Stapelzug; Schnellmodus und reduzierte Bewegung ohne doppelte KI-Züge, keine überlappenden Eingaben.

### P1. 61 Kartenmotive wie eine zusammenhängende Kunstsammlung (James, L)

Der konkrete Bilderauftrag existiert bereits: `design/AUFTRAG-CHATGPT.md`, `design/bilder-pruefen.py` und die zwei vorhandenen Hera/Zeus-WebPs. Nicht noch ein konkurrierendes Artkonzept erstellen. Die vorhandene Richtung mit historischen Ölgemälden, Typ-Akzenten und definiertem Motivbereich ist überzeugend. Das Auge muss Karten aus dem Fächer schneller verstehen können als über winzige Textzeilen.

Vorgehen: erst fünf Testmotive mit unterschiedlichen Typen und Silhouetten (Gott, Monster, Artefakt, Ort, Naturgewalt) aus der tatsächlichen Auftragsliste für den UI-Zuschnitt prüfen; dann die restlichen Motive nach genau dieser Liste. Keine Schrift im Bild. Einheitliche Lichtführung und erkennbare Silhouette; Typ-Symbole bleiben unabhängig vom Farbton identifizierbar. WebP nach vorgegebenen 1024×1024 und <=400 KB; die mitgelieferte Prüfroutine als Abnahme.

**Akzeptanz:** bei etwa 80 px Kartenbreite noch voneinander unterscheidbar, Detailansicht scharf, entscheidendes Motiv im vorgegebenen sicheren Ausschnitt, exakt zu `CARDS` passende Dateinamen, Prüfroutine erfolgreich, Fallback bei deaktivierten Bildern weiterhin funktional. Bildpaket separat, der Spielcode bleibt unangetastet.

### P1. Besserer Abschluss als bloß Sieg oder Niederlage (James + Claude, M)

Die aktuelle Aufschlüsselung ist schon wertvoll. Doch das Ende kann noch besser erklären, **warum** die Partie so ausgegangen ist. `finish` (1807) speichert derzeit aggregierte Solo-Statistik; die laufende Chronik (`logHTML`, 1942) kann bei Spielende verloren gehen, wenn man zum Titel zurückkehrt.

Vorschlag: Nachwertung mit größter positiver Kombination, stärkster vermiedener bzw. verbliebener Strafe und Punktedifferenz zur besten Hand. Ein „Warum?“ verlinkt auf die vorhandene Detailrechnung. Optional letzte abgeschlossene Partie lokal mit öffentlicher Chronik und Ergebnissen öffnen; kein Konto nötig. Bestwert und Gewinnrate getrennt nach Hilfestufe, Schwierigkeit und Sitzanzahl, sofern dies einfach migrierbar ist. Keine verdeckten Gegnerkarten vor dem Abschluss verraten.

**Akzeptanz:** alle Einzelwerte summieren sich exakt zum Gesamtwert; keine doppelt gezählten Boni; Daten bleiben nach Neustart der Seite lesbar; private Daten bleiben lokal; bei Speicherknappheit nur den ältesten abgeschlossenen Verlauf entfernen.

### P2. Wiederkehrende Herausforderungen statt Progressions-Ballast (Claude + James, M)

`newGame` hat schon einen gesetzten Seed/Shuffle (`rngFrom`, ca. 937), aber die Oberfläche startet mit Zufall und die KI nutzt standardmäßig zusätzlichen Zufall. Eine reproduzierbare Tagespartie bietet mehr Replay-Wert als künstliches Leveln oder Kartenfreischaltung, die den Pool zerstückelt.

Vorschlag: freiwillige „Herausforderung des Tages“ mit fixen Startbedingungen, eingefrorener Regelversion und reproduzierbarem Zufallszustand für Stapel und KI; nur lokale Bestmarke. Später freier Seed zum Teilen und einfache Analyse, noch kein Online-Multiplayer oder Shop. Alle 63 Karten bleiben im normalen Modus verfügbar.

**Akzeptanz:** gleicher Seed und dieselben Aktionen erzeugen dieselben Hände, KI-Aktionen und Endwerte, auch nach Reload; andere Seeds erzeugen Variation. Bei Regelversionwechsel keine unfaire Vermischung von Bestmarken. Offline normal spielbar.

### P0/P1. Technische Sicherung, Bedienbarkeit und Barrierefreiheit (Claude + James, M)

Der abgegrenzte Regelblock in `index.html` (ca. 375–1067) ist gut testbar. Die HTML-Datei ist groß, aber ein Framework-Umbau bringt momentan wenig. Erst automatisierte Regression einführen: Node-Script, das den ohnehin getrennten Regelkern lädt; Browser-Smoke für die getesteten Bedienwege.

Regelfälle: Zeus/Kronos, Hades/Themis mit Aufheben von Strafen, Proteus-Kopie, Ambrosia ohne unzulässige Mehrfachwirkung, Medusa-Bedingung, Kartenreihenfolge und Score-Cache, vollständige Zonenpartition, 7/8-Karten-Phasen, verbotene Rückablage, nicht erlaubte Aktionen ohne Zustandsmutation. Für Grenzfälle erwartete Werte erst aus der Kartenregel manuell festlegen, nicht aus derselben getesteten Funktion generieren.

UI: `openLayer`/`closeLayer` ca. 2070 haben einen Fokuswechsel, jedoch ist kein expliziter Fokus-Trap bzw. inert gesetzter Hintergrund ersichtlich. Nicht als reproduzierter Defekt behauptet; gezielt Tab/Shift-Tab/Escape und Hintergrundaktionen prüfen. Für schmale Displays touchfreundliche Ziele, klarer Fokus und textliche Alternativen zu Typfarben; vorhandene reduzierte Bewegung prüfen.

**Akzeptanz:** CI zeigt Regeln und Browser-Smoke grün, keine fehlenden Nicht-Kunstressourcen; Modale halten Fokus und geben ihn zurück, währenddessen kann kein verdeckter Spielzug ausgelöst werden. Ein erfolgreicher Reload während KI-Zug wird nicht doppelt fortgesetzt.

## 4. Reihenfolge und Zuständigkeit (kein Merge)

1. Claude: Speicher- und Regeltests, öffentliche Gegnerinfo, kontrolliertes Hilfe-/Tutorial-System; James liefert UI-Zustände und Abnahmebeispiele. Quick wins: bekannte Karten und Schlussanzeige auf Mobile, Schutz des Spielstands.
2. Parallel James: vorhandenen Bildauftrag nach Testserie erfüllen, keine neuen widersprüchlichen Dateinamen. 
3. Claude: Tempo- und Sitzplatzsimulation vor Regeländerung; optionaler Modus nur nach Test. James gestaltet Endanzeige und Abschluss.
4. Erst danach Daily Seed bzw. Replay, falls sich die Kernpartie mit neuen Spielern gut anfühlt.

Nicht priorisieren: Storykampagne, 3D-Umstellung, Karten-Booster oder neue Währung. Der stärkste Unterschied zu vielen Kartenspielen ist hier bereits das mythologische Kombinieren einer einzigen Hand. Diese Entscheidungsfreude soll zuerst größer werden.

## 5. Freigabe vor Veröffentlichung

Mindestens drei Menschen, die das Spiel noch nicht kennen, je eine Partie in Standard und Einführung spielen lassen; beim Spielen nicht erklären. Messen: Zeit bis erster selbstständiger Zug, Anzahl Regel-/Lexikonaufrufe, Stellen mit falscher Erwartung, Zeit pro Partie und Wunsch nach einer zweiten Runde. Ergänzend zwei Spieler lokal auf einem Smartphone/Tablet (Gerätewechsel/Sichtschutz) sowie echter Safari-Test. Erst danach zwischen den Vorschlägen zur Regelbalance entscheiden.
