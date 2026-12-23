# Auftrag an ChatGPT: 61 Kartenbilder für Götterhand

Götterhand ist ein Kartenspiel mit 63 Karten der griechischen Mythologie. Zeus und Hera haben schon ein Gemälde. Für die übrigen 61 Karten malst du je ein Bild und legst es in diesem Repo ab. Am Spiel selbst änderst du nichts.

**Vor dem ersten Bild ansehen:**

1. [referenz/zeus.png](referenz/zeus.png) und [referenz/hera.png](referenz/hera.png): Das ist der Stil. Gib beide bei jedem Bild als Referenz mit.
2. [bildaufbau.png](bildaufbau.png): So schneidet das Spiel dein Bild zu.

## So lieferst du

| | |
|---|---|
| Ordner | `bilder/` |
| Dateiname | genau wie in der Liste unten: klein, ohne Umlaute, z. B. `bilder/poseidon.webp` |
| Format | WebP, Qualität etwa 85, ohne Transparenz |
| Größe | genau 1024 × 1024 Pixel, höchstens 400 KB |

- Eine Karte, ein Bild, eine Datei. Keine Varianten, keine Sammelbilder.
- Liegt die Datei richtig, zeigt das Spiel sie von selbst. Fehlt sie, bleibt das gezeichnete Motiv stehen.
- Nur `bilder/` und die Häkchen in dieser Datei ändern. `index.html`, `bilder/zeus.webp` und `bilder/hera.webp` bleiben, wie sie sind.
- Nach jedem Paket prüfen: `python3 design/bilder-pruefen.py`. Liegen PNG oder JPG in `bilder/`, macht `python3 design/bilder-pruefen.py --umwandeln` daraus passende WebP-Dateien.
- Kannst du nicht direkt ins Repo schreiben, gib jedes Paket als ZIP mit genau diesen Dateinamen aus.

**Reihenfolge:** Erst nur Paket A. Zeig die fünf Bilder und warte auf ein Okay. Danach B bis G der Reihe nach, ohne Zwischenfragen.

## Stil, für jedes Bild gleich

Diesen Text stellst du jedem Bild voran:

> Quadratisches Ölgemälde, 1:1. Klassische Historienmalerei des 19. Jahrhunderts, realistisch und würdevoll. Sichtbare Leinwand, feine Craquelé-Risse, leichte Körnung, vereinzelte Goldpartikel. Gedämpfte Farben: tiefes Blaugrau, Umbra, gebrochenes Weiß. Warmes goldenes Licht von links oben, dunkler bewölkter Hintergrund mit wenig Detail. Ein einziges großes Hauptmotiv mit klarer Silhouette. Bis an den Rand gemalt. Keine Schrift, keine Zahlen, kein Rahmen, keine Karte, kein Logo, keine Signatur.

Dazu kommt **ein** Farbakzent je Kartentyp, sparsam in Stoff, Licht oder Hintergrund:

| Typ | Akzent | Stimmung |
|---|---|---|
| Olympier | Gold `#bf9530` | hoher Himmel, Wolken, Marmor |
| Titan | Rostrot `#8f4a2a` | Urzeit, Fels, Glut, riesige Maßstäbe |
| Unterwelt | Violett `#5b3a84` | Nebel, fahles kaltes Licht |
| Held | Karminrot `#a62e29` | Umhang oder Tuch, Staub, Abendlicht |
| Zauberin | Blaugrün `#1d7c70` | Dampf, Kräuter, Schein von unten |
| Monster | Moosgrün `#55782a` | Höhle, Sumpf, nasser Stein |
| Artefakt | Kupfer `#b27034` | Stillleben auf dunklem Stein, ohne Menschen |
| Ort | Schieferblau `#63788f` | weite Landschaft, ohne Menschen im Vordergrund |
| Naturgewalt | Tiefblau `#2c6cb4` | reine Elemente, ohne Menschen |
| Schicksal | Purpur `#9b4482` | Traum, Rauch, Dämmerung |

## Bildaufbau

- **Kleine Karte:** zeigt fast das ganze Quadrat, auf dem Handy nur etwa 50 bis 85 Pixel breit.
- **Große Karte:** zeigt nur den Streifen von 9 % bis 64 % der Höhe.
- Gesicht oder Hauptmotiv liegt deshalb zwischen **12 % und 60 % der Höhe** (Pixel 120 bis 615) und zwischen 10 % und 90 % der Breite.
- Zeus und Hera sind Vorbild für den Stil, nicht für die Lage: Ihre Köpfe sitzen zu hoch, bei Zeus ist die Krone angeschnitten.
- Bei Figuren: Kopf vollständig im Streifen, Augen bei etwa 25 bis 30 % der Höhe, Figur ab Knie oder Hüfte sichtbar. Das kennzeichnende Attribut ragt mit in den Streifen.
- Unterhalb von 64 % nur Ruhiges: Gewand, Fels, Nebel, Wasser. Dort darf nichts Wichtiges liegen.
- Probe: Bild auf 80 × 80 Pixel verkleinern. Ist es dann nicht sofort erkennbar, das Motiv größer und einfacher malen.

## Regeln

- Keine zwei Karten dürfen sich verwechseln lassen. Wo Verwechslung droht, steht es beim Motiv.
- Alle Figuren sind erwachsen und bekleidet. Kein sichtbares Blut, keine abgetrennten Körperteile.
- Gesichter frei erfinden, keine Ähnlichkeit mit echten Personen oder Filmfiguren.
- Griechische Antike: keine römischen Rüstungen, keine Wikingerhelme, keine Fantasy-Waffen.
- Hände, Finger, Augen, Flügel und Tierbeine nachzählen. Stimmt etwas nicht, das Bild neu machen.

## Paket A: Probe (5)

- [x] `poseidon.webp` **Poseidon** (Olympier): kräftiger Mann mit nassem, dunklem Vollbart und Algenkrone, blickt frontal. Hält einen bronzenen Dreizack senkrecht, die drei Zinken neben dem Kopf. Hinter ihm bricht eine hohe Welle.
- [x] `athene.webp` **Athene** (Olympier): junge Frau mit wachem Blick, hochgeschobener korinthischer Helm, Brustpanzer über hellem Gewand, Speer. Eine kleine Eule sitzt groß erkennbar auf ihrer Schulter.
- [x] `hades.webp` **Hades** (Unterwelt): blasser, ernster Mann mit schwarzem Bart und dunkler Zackenkrone auf einem Thron aus schwarzem Stein. Zweizack in der Hand, violetter Nebel, weiße Asphodelusblüten. Ruhig, nicht teuflisch, keine Hörner, kein Feuer.
- [x] `medusa.webp` **Medusa** (Monster): nur Kopf und Schultern, frontal, sehr groß. Schönes, starres Gesicht, hellgrün leuchtende Augen, dichtes Haar aus lebenden Schlangen, die nach allen Seiten ausgreifen.
- [x] `leier.webp` **Leier** (Artefakt): eine einzelne antike Leier mit Schildpattkorpus und zwei geschwungenen Hörnern, aufrecht, groß in der Mitte. Saiten glänzen golden. Keine Person, keine Hand.

## Paket B: Olympier und Titanen (10)

- [ ] `ares.webp` **Ares** (Olympier): grimmiger Krieger in Bronzerüstung, korinthischer Helm mit rotem Rosshaarbusch, Gesicht im Schatten des Helms, Speer schräg vor dem Körper. Rauch eines Schlachtfelds. Athene trägt den Helm hochgeschoben, er trägt ihn geschlossen.
- [ ] `aphrodite.webp` **Aphrodite** (Olympier): Frau mit langem goldblondem Haar und Perlen, vollständig in fließendes helles Gewand gehüllt, vor einer riesigen, aufgefächerten Muschelschale. Zwei weiße Tauben. Meer im Abendlicht.
- [ ] `apollon.webp` **Apollon** (Olympier): bartloser junger Mann mit Lorbeerkranz, goldene Kithara im Arm. Die Sonnenscheibe steht als großer Strahlenkranz direkt hinter dem Kopf.
- [ ] `artemis.webp` **Artemis** (Olympier): Jägerin mit gespanntem Bogen im Profil, Haar zurückgebunden, kurzer Chiton. Große Mondsichel hinter ihr, Kopf eines Hirsches neben ihr, Nachtwald.
- [ ] `hephaistos.webp` **Hephaistos** (Olympier): breiter, bärtiger Schmied mit Lederschürze, hebt den Hammer über einen Amboss mit glühendem Metall. Funken und Glut beleuchten sein Gesicht von unten.
- [ ] `kronos.webp` **Kronos** (Titan): riesenhafter alter Mann mit wildem grauem Bart, große gebogene Sichel über der Schulter, Augen im Schatten. Hinter ihm Sterne und glühender Fels. Kein verschlungenes Kind zeigen.
- [ ] `atlas.webp` **Atlas** (Titan): gewaltiger Mann, gebeugt, trägt die dunkle Himmelskugel mit goldenen Sternbildern auf Schultern und Händen. Kugel und Gesicht liegen beide im sichtbaren Streifen. Kleine Berge zu seinen Füßen.
- [ ] `prometheus.webp` **Prometheus** (Titan): bärtiger Mann, hebt einen brennenden Fenchelstängel als Fackel. Eine gerissene Kette hängt an seinem Handgelenk. Fels des Kaukasus, die Flamme ist die hellste Stelle.
- [ ] `gaia.webp` **Gaia** (Titan): ruhiges, riesiges Frauengesicht und Schultern, die aus einem bewaldeten Hügel herauswachsen. Haar aus Laub, Wurzeln und Blüten, Augen offen.
- [ ] `themis.webp` **Themis** (Titan): strenge Frau mit offenen Augen, ohne Augenbinde, hält eine große bronzene Balkenwaage auf Kopfhöhe. Beide Waagschalen im sichtbaren Streifen.

## Paket C: Unterwelt und Zauberinnen (8)

- [ ] `persephone.webp` **Persephone** (Unterwelt): junge Frau mit Blütenkranz, hält einen aufgebrochenen Granatapfel mit leuchtend roten Kernen. Linke Bildhälfte Frühlingsblüten, rechte Hälfte dunkler Nebel.
- [ ] `charon.webp` **Charon** (Unterwelt): hagerer Fährmann mit Kapuze steht aufrecht in schmalem Kahn und hält eine lange Stange. Laterne am Bug, schwarzes Wasser, Nebel. Die Person ist das Hauptmotiv, der Fluss nur Umgebung.
- [ ] `kerberos.webp` **Kerberos** (Monster und Unterwelt): schwarzer Hund mit genau drei Köpfen, alle drei nebeneinander im sichtbaren Streifen, gefletschte Zähne, bronzenes Halsband. Dahinter ein dunkles Felsentor mit violettem Licht.
- [ ] `thanatos.webp` **Thanatos** (Unterwelt): stiller junger Mann mit großen schwarzen Flügeln und gesenktem Blick, hält eine umgedrehte, erloschene Fackel. Kein Skelett, keine Sense.
- [ ] `styx.webp` **Styx** (Ort und Unterwelt): schwarzer Fluss zwischen steilen Felswänden, violetter Schein auf dem Wasser, fahle Nebelgestalten am Ufer. Kein Boot, kein Fährmann.
- [ ] `medea.webp` **Medea** (Zauberin): dunkelhaarige Frau mit hartem Blick hinter einem bronzenen Kessel, aus dem blaugrüner Dampf steigt. In der Hand ein Kräuterbündel, im Gürtel ein Dolch.
- [ ] `circe.webp` **Circe** (Zauberin): lächelnde Frau mit kupferrotem Haar, reicht eine goldene Trinkschale und hält einen Zauberstab. Neben ihr ein Schwein mit auffallend menschlichem Blick.
- [ ] `hekate.webp` **Hekate** (Zauberin): eine Frau mit drei Gesichtern: eines frontal, je eines im Profil nach links und rechts. In jeder Hand eine brennende Fackel, Neumond, Wegkreuzung bei Nacht.

## Paket D: Helden (9)

- [ ] `herakles.webp` **Herakles** (Held): muskulöser bärtiger Mann, der Löwenkopf des Fells liegt als Kapuze über seinem Haar. Große Keule auf der Schulter, roter Stoff.
- [ ] `perseus.webp` **Perseus** (Held): junger Mann mit geflügeltem Helm und Sichelschwert, hebt einen spiegelblank polierten Rundschild. Im Schild spiegelt sich schemenhaft ein Schlangenhaupt.
- [ ] `odysseus.webp` **Odysseus** (Held): wettergegerbter Mann mit Bart und spitzer Filzkappe (Pilos) am Steuerruder, Tau um den Arm. Dahinter ein geblähtes Segel und Meer.
- [ ] `achilles.webp` **Achilles** (Held): blonder Krieger in glänzender Bronzerüstung, großer reich verzierter Rundschild neben ihm auf Brusthöhe, Speer, roter Umhang, Helm unter dem Arm. Kein Pfeil im Bild.
- [ ] `theseus.webp` **Theseus** (Held): junger Mann mit kurzem Schwert in einem engen steinernen Gang, in der anderen Hand ein roter Faden, der ins Dunkel führt. Kein Minotaurus zu sehen.
- [ ] `jason.webp` **Jason** (Held): junger Anführer am Bug des Schiffs Argo, eine Hand zeigt nach vorn, nur eine Sandale. Große Galionsfigur neben ihm. Das Goldene Vlies nicht zeigen, es hat eine eigene Karte.
- [ ] `orpheus.webp` **Orpheus** (Held): zarter junger Mann mit geschlossenen Augen, spielt und singt, Leier an der Brust. Hinter ihm der dunkle Höhleneingang zur Unterwelt. Die Person ist groß, die Leier zweitrangig.
- [ ] `bellerophon.webp` **Bellerophon** (Held): Krieger mit langem Speer im Ansturm, blickt nach unten, Wind im roten Umhang, hoch über den Wolken. Von seinem Pferd nur Mähne und ein Stück weißer Flügel am unteren Rand.
- [ ] `ikarus.webp` **Ikarus** (Held): junger Erwachsener im Flug, Arme ausgebreitet, große Flügel aus Federn und Wachs an Lederriemen. Einzelne Federn lösen sich, grelle Sonne oben, Meer tief unten.

## Paket E: Monster (7)

- [ ] `minotaurus.webp` **Minotaurus** (Monster): massiger Mann mit Stierkopf, frontal, breite Hörner, Dampf aus den Nüstern. Dunkle Steinwände. Kopf und Hörner vollständig im sichtbaren Streifen.
- [ ] `hydra.webp` **Hydra** (Monster): sumpfgrünes Schlangenwesen mit genau sieben Köpfen, die fächerförmig aus einem Leib wachsen. Köpfe klar getrennt vor hellem Nebel.
- [ ] `chimaera.webp` **Chimära** (Monster): Löwe im Dreiviertelprofil, aus dem Rücken wächst ein Ziegenkopf, der Schwanz endet in einem Schlangenkopf. Der Löwe speit Feuer. Alle drei Köpfe im sichtbaren Streifen.
- [ ] `skylla.webp` **Skylla** (Monster): Ungeheuer in einer Meeresklippe, sechs lange Hälse mit Hundeköpfen schießen aus einer Felshöhle über tosendem Wasser. Kein Frauenkörper.
- [ ] `sphinx.webp` **Sphinx** (Monster): sitzende Löwin mit Flügeln und dem Kopf einer Frau, griechisch, nicht ägyptisch, ohne Kopftuch. Rätselhafter Blick zum Betrachter, Felsen vor Dämmerung.
- [ ] `zyklop.webp` **Zyklop** (Monster): riesiger bärtiger Kopf und Schultern, genau ein großes Auge mittig über der Nase, keine weiteren Augen oder Augenhöhlen. Höhle, Feuerschein von der Seite.
- [ ] `pegasus.webp` **Pegasus** (Monster): weißes Pferd mit zwei weit geöffneten Flügeln, steigt aus den Wolken, Kopf und Flügel im sichtbaren Streifen. Kein Reiter, kein Horn.

## Paket F: Artefakte (8)

- [ ] `blitzbuendel.webp` **Blitzbündel** (Artefakt): goldene geschmiedete Waffe des Zeus, an beiden Enden in gezackte Spitzen gespalten, in der Mitte mit rotem Leder umwickelt, liegt schräg auf dunklem Stein. Kleine Funken. Ein Gegenstand, kein Wetter.
- [ ] `vlies.webp` **Goldenes Vlies** (Artefakt): leuchtend goldenes Widderfell mit Kopf und gedrehten Hörnern über einem Eichenast. Im Hintergrund schwach der schlafende Drache.
- [ ] `faden.webp` **Ariadnes Faden** (Artefakt): großes Knäuel aus leuchtend rotem Garn auf Steinboden, der Faden läuft in einen dunklen Gang. Keine Person.
- [ ] `pfeil.webp` **Pfeil des Paris** (Artefakt): ein einzelner Pfeil mit Bronzespitze und roter Befiederung, groß und diagonal, daneben eine lederne Sandale mit Fersenriemen auf Stein. Keine Person, kein Fuß.
- [ ] `fluegel.webp` **Flügel** (Artefakt): das leere Flügelpaar des Dädalus auf einer Werkbank, Federn, Wachs, Lederriemen, Holzgestell, ruhiges Fensterlicht. Keine Person, keine Sonne.
- [ ] `loewenfell.webp` **Löwenfell** (Artefakt): das Fell des Nemeischen Löwen über einem Felsblock, mächtiger Löwenkopf mit Mähne nach vorn. Keine Person.
- [ ] `ambrosia.webp` **Ambrosia** (Artefakt): flache goldene Schale mit zwei Henkeln, gefüllt mit honigfarbenem, leuchtendem Trank, zarter goldener Dampf, daneben einige Früchte.
- [ ] `pferd.webp` **Trojanisches Pferd** (Artefakt): riesiges Pferd aus Holzbalken auf Rädern, im Profil, bei Nacht am Strand. Eine kleine Luke im Bauch steht offen, warmes Licht dringt heraus. Die Stadt nicht zeigen.

## Paket G: Orte, Naturgewalten, Schicksal (14)

- [ ] `olymp.webp` **Olymp** (Ort): schneebedeckter Gipfel über den Wolken, darauf ein heller Säulentempel, goldener Lichtstrahl. Der Tempel ist groß genug, um klein noch erkennbar zu sein.
- [ ] `labyrinth.webp` **Labyrinth** (Ort): steinernes Labyrinth schräg von oben, klare Gänge füllen das Bild, in der Mitte ein schwarzer Schacht. Keine Figuren.
- [ ] `troja.webp` **Troja** (Ort): mächtige Stadtmauer mit zwei Türmen und hohem Tor im Abendlicht, Rauchsäulen dahinter. Kein Holzpferd.
- [ ] `meer.webp` **Das Meer** (Ort): weite tiefblaue See mit ruhiger Dünung, zwei Delfine springen groß in der Bildmitte, heller Horizont. Friedlich, ohne Schiff. Gegenstück zum Sturm.
- [ ] `blitz.webp` **Blitz** (Naturgewalt): ein einziger gewaltiger, verzweigter Blitz schlägt aus schwarzen Wolken in einen Berg. Kein Gegenstand, keine Person.
- [ ] `sturm.webp` **Sturm** (Naturgewalt): wirbelnde Gewitterwolken, peitschender Regen, haushohe Wellen, darin ein winziges Segelschiff in Schräglage. Kein Blitz, der hat eine eigene Karte.
- [ ] `feuer.webp` **Feuer** (Naturgewalt): eine große lodernde Flamme füllt das Bild, orange und gelb vor Schwarz, tiefblauer Kern am Grund. Keine Fackel, keine Hand.
- [ ] `sonnenwagen.webp` **Sonnenwagen** (Naturgewalt): goldener Streitwagen mit vier weißen Pferden bricht durch die Wolken, die Sonne als flammende Scheibe direkt dahinter. Kein Lenker zu erkennen.
- [ ] `nyx.webp` **Nyx** (Naturgewalt): die Nacht selbst: riesige verhüllte Frauengestalt aus tiefblauem Himmel, der Mantel voller Sterne breitet sich über schlafendes Land. Einzige Naturgewalt mit Figur.
- [ ] `orakel.webp` **Delphisches Orakel** (Schicksal): verschleierte Priesterin auf einem hohen bronzenen Dreifuß, Lorbeerzweig in der Hand, Rauch steigt aus einem Felsspalt.
- [ ] `hybris.webp` **Hybris** (Schicksal): eine große goldene Krone, gesprungen und gekippt, stürzt durch dunkle Wolken, Edelsteine lösen sich. Keine Person.
- [ ] `moiren.webp` **Moiren** (Schicksal): drei verhüllte Frauen nebeneinander, jung, reif und alt. Die erste spinnt, die zweite misst, die dritte hält die Schere an denselben goldenen Faden. Drei Köpfe im sichtbaren Streifen.
- [ ] `proteus.webp` **Proteus** (Schicksal): alter Meergreis mitten in der Verwandlung: das Gesicht menschlich, der Bart wird zu Wasser, die Schulter zu Löwenmähne, der Arm zu Schlangenleib.
- [ ] `pandora.webp` **Pandoras Büchse** (Schicksal): großer verzierter Tonkrug mit angehobenem Deckel, dunkle Schwaden mit angedeuteten Fratzen quellen heraus, am Rand ein einzelnes kleines helles Licht: die Hoffnung. Keine Person.

## Fertig, wenn

- [ ] alle 61 Dateien mit genau diesen Namen in `bilder/` liegen,
- [ ] `python3 design/bilder-pruefen.py` keine Fehler meldet,
- [ ] jedes Bild neben Zeus und Hera wie aus derselben Hand aussieht,
- [ ] jedes Motiv bei 80 × 80 Pixeln erkennbar ist.
