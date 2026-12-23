# Götterhand – James' Review und Verbesserungsplan

**23. Dezember 2026 · Vorabkonzept, kein Review eines bereits spielbaren Builds**  
Repository: `johannesmaletius-lgtm/G-tterhand`. Diese Datei enthält nur einen Arbeitsvorschlag. Sie ändert keine Spielmechanik, keinen Produktivstand und kein Deployment.

## 1. Was ich im Repository tatsächlich gefunden habe

| Prüfung | Beobachtung |
|---|---|
| Hauptbranch | `main` auf Commit `0346f183cd13f45f395b4f13138463c70e32d46b`, Initial commit vom 23.12.2026 |
| Vollständiger Git-Tree | Nur `README.md`, Inhalt `# G-tterhand` |
| Branches / Pull Requests | Zum Prüfzeitpunkt ausschließlich main, keine Pull Requests |
| Releases / Actions | Keine Releases, keine Workflow-Runs |
| Spielcode, Assets, Build, Anleitung | Nicht vorhanden |

Quellen: [Commit und Tree](https://github.com/johannesmaletius-lgtm/G-tterhand/tree/0346f183cd13f45f395b4f13138463c70e32d46b), [README](https://github.com/johannesmaletius-lgtm/G-tterhand/blob/0346f183cd13f45f395b4f13138463c70e32d46b/README.md).

Ein Browser-Smoke-Test ist hier **nicht möglich**: Es gibt keinen Spiel-Einstiegspunkt, keine Assets, kein Startskript und keine belegte spielbare Version in diesem Repository. Daher wären Aussagen wie „Kampf dauert zu lange“, „die aktuelle Grafik ist zu klein“ oder „Save lädt falsch“ erfunden. Auch die Genreannahme ist offen. Der Titel ist allerdings stark: Er verspricht Einfluss und Macht. Diesen USP würde ich nicht in einem generischen Spiel verlieren.

**Stärke des Ist-Stands:** Das Repository ist frisch und frei von Altlasten. James und Claude können zuerst einen klaren Spielvertrag definieren und unabhängig zusammenarbeiten. **Schwachstelle:** Ohne konkretes Ziel, Regeln, Plattform und kleinsten spielbaren Abschnitt können wir Qualität nicht messen oder voneinander unabhängige Änderungen sauber planen.

Falls bereits ein Spielstand auf einem anderen Gerät oder Branch existiert, bitte zunächst dortigen Commit identifizieren und hochladen. Dann dieses Dokument mit einem echten Review ersetzen/ergänzen. Bis dahin sind die folgenden Ideen ausdrücklich Alternativen, keine behauptete Bestandsmechanik.

## 2. Drei eigenständige Richtungen für „Götterhand“

Kein zweites T-Slay und keine bloße Kopie eines bekannten Götterspiels. Drei plausible Konzepte, die alle den Namen nutzen:

| Option | Wie die Götterhand spielt | Reiz / Risiko |
|---|---|---|
| **A · Indirektes Welträtsel (meine Empfehlung, falls noch kein Grundkonzept feststeht)** | Eine kleine autonome Welt läuft ab. Der Spieler greift mit begrenzten Eingriffen ein: Wind umlenken, Stein anheben, Wasser umleiten. Dadurch werden Menschen, Tiere oder Versorgung indirekt gerettet; ein Ziel lässt sich auf mehreren Wegen lösen. | Starke visuelle Identität, kurze aber überraschend kombinatorische Levels. Risiko: Unkontrollierbare Physik wirkt willkürlich. Daher einfache, deterministische Regeln und sichere Vorschau. |
| **B · Götterrat als rundenbasierte Weltsimulation** | Mehrere Siedlungen/Biome konkurrieren um knappe Ressourcen; jede Runde genau zwei Eingriffe, z. B. Regen, Ernte, Schutz. Eine gute Entscheidung an einem Ort hat anderswo absehbare Konsequenzen. | Mehr strategische Langzeitwirkung und moralische Abwägungen. Risiko: Tabellen und starrer Zahlenaufbau. Wirtschaft und Zeit am Anfang stark begrenzen. |
| **C · Götterhand als Arcade-Roguelite** | Eine Hand beschützt eine wandernde kleine Gruppe vor physikalischen Gefahren und wählt nach Etappen zwischen drei neuen Gaben mit klaren Trade-offs. Der Trail verändert sich pro Seed. | Schneller Einstieg und starke Wiederholbarkeit. Risiko: Reaktionsgeschwindigkeit statt überlegen. Klare Warnphasen, keine Pflicht zu perfekter Motorik. |

Ich favorisiere A, weil der Titel dadurch wortwörtlich spielbar wird: Nicht selbst als Spielfigur laufen, kämpfen oder handeln, sondern **mit gezielten Eingriffen die Welt zu einer Lösung bewegen**, die ohne diese Eingriffe anders verlaufen wäre. Option C kann später einen schnellen Modus daraus machen. Option B lohnt erst, wenn die kleinen Eingriffe schon wirklich Spaß machen.

## 3. Konkrete Ausgestaltung für Option A (nur als Startvorschlag)

Das erste spielbare Level soll ohne längere Erklärung zeigen, was „Götterhand“ bedeutet:

- Ein trockener Bach, eine kleine Siedlung und ein bedrohtes Vorratslager auf einer einzigen Bildschirmfläche. Ein autonomer Trupp läuft erkennbar entlang eines Weges.
- Die Hand hat **drei Eingriffe pro Durchlauf**. Beispiel: Ein Flussbett drehen; einen Stein zu einer Brücke verschieben; einen Windstoß auslösen. Es dürfen nur Gegenstände beeinflusst werden, deren Wirkung vorher angezeigt wird.
- Jede Macht hat eine andere logische Rolle: Führung von Wasser, Veränderung von Gelände, Bewegung loser Objekte. Nicht alle drei sind in jedem Rätsel nötig. Keine versteckte Zufallsentscheidung über Reichweite oder Erfolg.
- Ziel: Der Trupp erreicht das Lager sicher. Mögliche Nebenwertung: alle Personen, Restwasser, Zahl der benutzten Eingriffe. Die Hauptlösung benötigt kein perfektes Ergebnis.
- Zwei sinnvolle Lösungswege: eine direkte Schutzbrücke bauen oder den gefährlichen Strom zuerst umleiten und danach den alten Weg nutzen. Wind kann bei einem alternativen Aufbau Hindernisse verlagern. Dies sind Designbeispiele, nicht schon physikalisch geprüfte Puzzles.
- Ein Knopf pausiert oder lässt die Welt langsam laufen, sodass Touchpad und Mobilgeräte keine Reaktionsprüfung sein müssen. Solange eine Macht angewählt wird, zeigt eine Geistervorschau ihren Einfluss; eine zweite bewusste Aktion bestätigt den Eingriff. Abbrechen kostet nichts.
- Fehler dürfen Konsequenzen haben, aber ein sofortiger Neustart desselben Levels ist kostenlos und schnell. Bei komplizierteren Situationen ein einzelner Rückgängig-Schritt statt kompletter Rückspulfunktion. Wiedergabe: „Was hast du wann entschieden?“ und optional andere Lösung ausprobieren.

**Leitwerte für den ersten Test (Arbeitsziele, keine gemessenen Zeiten):** Eingreifen innerhalb von 20 Sekunden nach Start; Runde 2–5 Minuten; keine Einleitung länger als 10 Sekunden; Neustart unter 2 Sekunden; erster Erfolg ohne externes Tutorial. Die erste Runde fragt nur nach einer einfachen Anforderung, weitere Runden kombinieren schrittweise zwei Kräfte.

## 4. Priorisierte Arbeitsvorschläge

S = klein, M = mehrere zusammenhängende Änderungen, L = größerer Funktionskomplex. Nicht alles im ersten Build gleichzeitig.

| Prio | Verbesserung / Arbeitspaket | Zuständig / Umfang | Abnahme |
|---|---|---|---|
| **P0.1** | Spielvertrag in README festlegen: Genre, Ziel, Plattform, Steuerung, drei zentrale Regeln, was ein Sieg bzw. Fehler ist. Jo wählt A/B/C oder bestätigt sein existierendes Konzept. | Jo + James/Claude, S | Ein Erstleser kann nach 1 Minute erklären, welche Entscheidung er trifft, womit die Runde endet und wie man startet. Kein falscher Genre-Umbau. |
| **P0.2** | Ein vollständiges kleines Level statt vieler unfertiger Systeme. UI nur Start, Spielfläche, Rest-Eingriffe, Ziel, Ergebnis, Neustart. Klare Eingangs-/Endzustände. | Claude, M | Start → Eingriff → Erfolg/Fehlschlag → Neustart funktioniert in 10 aufeinanderfolgenden Versuchen. Mindestens zwei Lösungswege, alle drei Kräfte einmal demonstrierbar. |
| **P0.3** | Ein unverwechselbares Bildkonzept: Miniaturwelt wie ein Diorama, große Hand nur als Schatten/Silhouette, Körper nicht im Weg; lebende Figuren klar kleiner als Eingriffsbereiche. Einfarbige Geistervorschau mit Kontur und Symbol statt Farbcodierung allein. | James, M | Spieler unterscheidet Welt, beeinflussbare Objekte und Gefahr ohne Hilfe. Sichtbar bei Laptop 1366×768 und Mobil 390×844; Trefferflächen ≥44 CSS-Pixel, keine Eingabe durch überlagerte Bilder. |
| **P1.1** | Sichere Planung: ausgewählte Kraft, Reichweite, betroffenes Objekt, Vorschau von beabsichtigtem Weg/Wasserfluss, bestätigen/abbrechen. Berührung, Ziehen und schlichte Klickalternative; kein Zwang zu externer Maus. | James UX + Claude Engine, M | Preview kostet keine Aktion; Abbruch verändert nichts; Eingriff nur auf gültigen Treffer; Pointer/Touch-/Tastaturpfade verwenden dieselbe Logik. 20 ungültige Klicks führen nicht zu Verlust/Fehler. |
| **P1.2** | Progression durch neue Situationen statt Zahleninflation: drei handgebaute Levels – Brücke, Wasserleitung, kombinierte Rettung – dann erst neue Mächte. Weggabelungen verlangen echte Entscheidungen. | James Level/Story + Claude Engine, M | Jede Runde fragt etwas anderes, die ersten drei Levels sind ohne Anleitung verständlich. Kein Hindernis verlangt eine später freigeschaltete Kraft. |
| **P1.3** | Wiederholung spannend machen: optionales Ziel pro Level, z. B. weniger Eingriffe, zweite Gruppe retten oder anderes Gelände nutzen; nach normalem Sieg jederzeit wählbar. Kein Zwang zu perfekter Sternezahl für Hauptfortschritt. | James UX + Claude Fortschritt, M | Normalsieg schaltet nächstes Level frei; Nebenwertung meldet nachvollziehbar, was fehlt. Jeder Seed kann identisch wiederholt werden. |
| **P1.4** | Animationssprache für Eingriffe: kurze Handgeste, sichtbarer Impuls, Reaktion, dann wieder Ruhe. Keine Filmsequenz für Kleinstaktionen. Zielpfad und Konsequenz bleiben nach Bewegung sichtbar. Reduced-Motion bietet statische Alternative. | James Motion + Claude, M | Macht reagiert sofort nach Bestätigung; nach 0,3–0,8 s ist die nächste Entscheidung möglich, sofern Weltzustand bereit. Keine Eingabe-/Kollisionsänderung durch Animation. |
| **P2.1** | Reproduzierbare Simulation und Replay: ein deterministischer Seed, serialisierte Eingriffe (Zeitpunkt/Art/Ziel), Snapshot an stabilen Rundenpunkten, Wiedergabe ohne neue Zufallsziehungen. Nicht mit einem Video-Recorder verwechseln. | Claude, L | Gleicher Seed + gleiche Eingriffe erzeugen denselben Endzustand; Replay zeigt identische Lösung. Speichern/Neuladen mitten in Runde führt zu genau demselben Ergebnis. |
| **P2.2** | Testbare Build-Basis (falls Browser): einfache statische Web-App oder Vite/TypeScript, getrenntes Regelmodell/Renderer/Inputs, vorhandene UI-Prinzipien aus anderen Projekten statt unnötigem Framework. Keine komplexe Physikbibliothek, bevor eine deterministische Raster-/Vektorvariante widerlegt ist. | Claude, M | `npm ci`, Start-Befehl, Build und Tests dokumentiert; frischer Checkout startet ohne geheime Schlüssel oder lokale Pfade. CI prüft Regeln und Build bei PRs, kein Live-Deploy ohne Freigabe. |

## 5. Zusammenarbeit und technische Leitplanken

Wenn Jo Richtung A bestätigt, wäre ein schlanker Aufbau:

- `src/core/world.ts`: einzige Quelle für Weltzustand und feste Bewegungsschritte; reine Funktionen für gültigen Eingriff, nächsten Tick, Ziel erreicht/gescheitert. Zufall ausschließlich aus persistiertem Seed.
- `src/core/interventions.ts`: drei Machtdefinitionen und Vorschau auf einem Clone des gleichen Modells. Keine Regelentscheidung ausschließlich im DOM oder in einer Animation.
- `src/content/levels.ts`: handgebaute Levels mit Startzustand, legalen Eingriffen, Ziel, optionalem Ziel; Inhalt lässt sich von James abstimmen, Claude schützt Schema.
- `src/ui/game.ts`: Eingabe, HUD, Anzeigen, Pause/Schritt, Ergebnis. Die tatsächliche Engine bestimmt den Outcome; Visuals erklären ihn.
- `src/assets/`: nur originale Szenen und UI mit gemeinsamem Namensschema und kleinem Manifest. James erstellt Designstudien und tatsächliche Assets separat, Claude entscheidet Einbindung.
- `tests/`: Bewegung, Grenzwerte, Abbruch, gleicher Seed, Erfolg, Niederlage, Neustart, Save/Replay. Browser-Smoke zuerst 1 guter Durchlauf + 1 absichtlich schlechter Durchlauf + Reload; dann echte 2–3 Blindtests. Diese Pfade sind **vorgeschlagen**, im derzeitigen Repository existieren sie nicht.

James sollte bis zum geklärten Spielvertrag **keine dutzenden Bilder erzeugen**. Die sinnvollste erste Designabnahme wäre eine Bildschirmstudie des ersten Levels plus eine kleine Interaktionsskizze mit Maus/Trackpad; danach ein zusammenhängendes Asset-Paket statt massenhafter Cover. Claude baut bis dahin nur die minimale Regelsimulation mit Platzhaltern. Beide dokumentieren Änderungen am selben Spielvertrag; getrennte Arbeitsbranches, keine ungefragte Live-Veröffentlichung.

## 6. Erste Abnahmereihenfolge

1. **Spielbasis bestätigen/hochladen.** Wenn bereits Quelle existiert, aktuelle Commit-ID, Startanleitung und einen echten Gameplay-Screenshot erfassen und anschließend einen tatsächlichen technischen/UX-Review durchführen.
2. **Erster gemeinsam beschlossener Spielvertrag.** Ein Stichwort für den zentralen Spielreiz, eine klare Zielplattform, maximal drei Mächte.
3. **Vertikale Scheibe**: genau ein Level mit Start/Interaktion/Sieg/Fehlschlag/Neustart. James testet die Lesbarkeit, Claude korrigiert Regeln. Kein Marketingbild anstelle eines Spiels.
4. **Drei echte Kurztests mit Menschen**, die das Spiel ohne externe Erklärung beginnen. Zeiten bis zum ersten Eingriff, Fehlklicks, Anzahl der Neustarts, Verstehen des Ziels und Lust auf einen zweiten Versuch notieren.
5. **Erst danach** weitere Levels, optionale Ziele, deterministische Wiederholung, neue Modi, Veröffentlichung.

**Meine Top-3-Prioritäten:** (1) spielbaren Ausgangsstand bzw. Genre eindeutig bestätigen, (2) den Namen in eine konkrete, überraschende Interaktion statt weltfremdes UI übersetzen, (3) sehr schneller sichtbarer Erfolg/Fehler mit unmittelbarem Neustart. Das macht einen späteren echten Review aussagekräftig.

Status dieses Dokuments: bereit zur Durchsicht. Es wurden ausschließlich GitHub-Metadaten/Dateien geprüft; kein Gameplay- oder Browser-Test vorgetäuscht.
