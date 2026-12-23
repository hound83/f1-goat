# F1 GOAT 2.5

[Open de index](https://hound83.github.io/f1-goat/) · [Seizoenen](https://hound83.github.io/f1-goat/#seizoenen) · [Methode in de website](https://hound83.github.io/f1-goat/#methode)

Versie 2.5 vervangt 2.4. De uitkomst van een GP blijft historisch intact. Per onderdeel bepalen de beschikbare gegevens en gedocumenteerde omstandigheden of de prestatie vergelijkbaar is. Dezelfde selectie wordt gebruikt bij de schatting van de auto, de vergelijking met teamgenoten en het rapportcijfer.

## Wat telt mee?

| Situatie | Behandeling |
|---|---|
| Een spin waarna de coureur doorrijdt | Geen afzonderlijke aftrek. Een werkelijk geleden tijd- of positieverlies kan wel zichtbaar blijven. |
| Eigen fout met uitval, onderbouwd door een bron | Beperkte aftrek op het raceonderdeel van het seizoen. De uitval levert geen fictieve finish op. |
| Onderling contact, betwiste schuld of technische uitval | Geen straf. Bij geregistreerd contact, ernstige schade of uitval vervalt de betreffende racebeoordeling. Een geldige kwalificatie blijft staan. |
| Teamorder | Het getroffen duel vervalt. Bij een beslissende ingreep in de uitslag vervalt ook de getroffen finishmeting. |
| Beperkte schade | Verstoord tempo en het duel vervallen. Een bruikbare finish kan meetellen. |
| Externe hinder in de kwalificatie | De eindpositie en het verstoorde deel vervallen. Een eerder vergelijkbaar deel van de kwalificatie kan blijven staan. Dit blokkeert geen raceduel. |

De status *Spun off* of *Accident* bewijst op zichzelf geen schuld. Bij een botsing met een andere auto is de contactregel doorslaggevend, ook als een bron een schuldige noemt. De schakelaar voor eigen fouten wijzigt uitsluitend de seizoensaftrek. Het veld schuift niet door als een meting vervalt.

## Wat als de laatste poging verloren gaat?

Bij een technisch defect of onderbreking zonder representatieve tijd gebruiken we de laatste eerdere vergelijkbare sessie. Valt alleen de laatste poging weg, dan blijven de bestaande tijden beschikbaar. Voor een duel in die sessie moeten beide teamgenoten dezelfde beperking hebben. Bij een eenzijdige verstoring gaan we terug naar de vorige gemeenschappelijke sessie. Bij onvoldoende bewijs ontbreekt het cijfer. Een rode vlag op zichzelf is geen algemene vrijstelling.

- [Singapore 2022](https://hound83.github.io/f1-goat/#archief?id=max_verstappen&gp=2022-17) — Red Bull moest brandstof overhouden voor de controle. Voor het duel met Pérez gebruiken we Q2. De race blijft een zelfstandige meting.
- [São Paulo 2024](https://hound83.github.io/f1-goat/#archief?id=max_verstappen&gp=2024-21) — beide Red Bulls misten hun laatste poging. De eerdere Q2-tijden blijven vergelijkbaar.
- [Hongarije 2022](https://hound83.github.io/f1-goat/#archief?id=max_verstappen&gp=2022-13) — Verstappen herstelde zijn spin en won. Daarvoor volgt geen extra straf.
- [Monaco 2016](https://hound83.github.io/f1-goat/#archief?id=max_verstappen&gp=2016-6) — zijn gedocumenteerde eigen crash beëindigde de race. Die telt mee in het seizoen.

## Van race naar seizoen

We schatten de auto uit resultaten, kwalificaties, de onderlinge vergelijkingen en waar mogelijk tempo. Voor elke schatting blijft een groep races, waaronder de te beoordelen GP, buiten de training. De vervangers rijden in 10.000 simulaties per GP met dezelfde finishers en waar mogelijk dezelfde startplekken. Uitvalrisico en hypothetische strategieën worden niet opnieuw gesimuleerd.

| Onderdeel van de race | Basisgewicht | Wat wordt gemeten? |
|---|---:|---|
| Uitslag | 30 | Finishpositie en verschil met de gemiddelde vervanger vanaf dezelfde startplek |
| Tempo | 25 | Tempo ten opzichte van het veld, gecorrigeerd voor de auto |
| Teamduel | 15 | Vergelijkbare ronden of, bij onvoldoende timing, finishplaatsen |
| Opmars | 15 | Positiewisselingen, met afnemend gewicht naarmate de coureur langer leidt |

Voor het duel vergelijken we minimaal acht bruikbare ronden met hetzelfde rondenummer. We filteren onder meer stops, uitrijronden, gemarkeerde neutralisaties en extreme tijden. Per GP gebruiken we de mediaan van 200 × (tijd teamgenoot − eigen tijd) / (tijd teamgenoot + eigen tijd). We schalen die ten opzichte van de drie voorgaande jaren, met 0,4% bij minder dan 90 vergelijkingen. De vaste factor 0,701659 stemt de spreiding af op de eerdere finishmaat in 1994–2013. De inschatting van de teamgenoot berust op andere koppels. De tempovergelijking met het veld bevat geen extra teamduel.

Het effectieve gewicht van opmars is 15 × (1 − aandeel ronden aan de leiding). We delen de gewogen som door de wortel van het product van beschikbaar en mogelijk gewicht. Ontbrekend tempo of ontbrekende informatie over opmars vermindert de bewijskracht. Een ontbrekend teamduel valt uit beide gewichten. Wedstrijdcontrole, WK-punten en het eenmansconstructeursexperiment zijn afzonderlijke informatie.

## Hoe zwaar telt één fout?

Bij n gemeten races en f gedocumenteerde eigen uitvalbeurten bedraagt de aftrek op de racecomponent f / (n + f + 2) punt vóór omzetting naar een rapportcijfer, afgerond op duizendsten. Bij 18 metingen en één fout is dat 0,048 punt. Als er geen raceprestatie meetbaar is, geven we geen racecijfer. Deze beperkte aftrek is een modelkeuze. Extra fouten vergroten de bewijskracht nooit.

## Bewijskracht en rang

De score voor een seizoen komt uit de gemiddelde onderliggende prestatie per onderdeel, vergeleken met omliggende jaren. Extreme afwijkingen vlakken geleidelijk af. De afwijking krijgt bij races een factor n / (n + 2) en bij kwalificaties n / (n + 2,2). Het getoonde percentage voor races deelt deze factor door 24 / 26, met 100% als maximum. Het geeft aan hoe zwaar de gemeten prestaties relatief meetellen. Het is geen kans dat het oordeel klopt.

| Gemeten races | Relatief gewicht |
|---:|---:|
| 3 | 65,0% |
| 12 | 92,9% |
| 18 | 97,5% |
| 21 | 98,9% |
| 24 | 100% |

De standaardweging is 75% race en 25% kwalificatie. De rang van de onderliggende combinatie bepaalt het rapportcijfer. Voor percentiel p, halverwege eventuele gelijke waarden, is dit boven de mediaan 10 − 4,5 × √(2 × (1 − p)) en eronder 1 + 4,5 × √(2 × p). Race, kwalificatie en weekend hebben elk hun eigen referentieverdeling. Een afwijkende weging combineert de afzonderlijke rapportcijfers direct.

Het seizoensklassement vraagt minimaal twee derde van de starts, drie meetbare individuele finishes en drie rechtstreekse kwalificatieduels. Een kwalificatie met alleen een veldpositie kan informatie geven zonder als rechtstreeks duel te tellen. Voor de GOAT-lijst gelden vijf overwinningen en standaard vijf bruikbare seizoenen. Het gemiddelde van de gekozen beste jaren geeft ieder jaar hetzelfde gewicht. Bij de hele loopbaan blijft de dekking per seizoen meewegen. Modern filtert op 1982 en later en berekent de overgebleven seizoenen niet opnieuw.

## Grenzen en controle

Het archief bevat 867 coureurs en 1.172 wedstrijden inclusief 11 edities van de Indianapolis 500. De gewone GP-vergelijking laat die elf weg. Er zijn 1.326 geklasseerde seizoenen en 15.599 gemeten individuele raceprestaties. Timing voor gekoppelde ronden is beschikbaar bij 620 GP’s. In oudere jaren vallen we vaker terug op finishes. Strategie, verkeer, bandenslijtage en niet-gemelde schade blijven bronnen van onzekerheid.

De selectie gebruikt [aanvullende feiten](feiten25.json), [kwalificatiebronnen](qfacts25.mjs), [wedstrijdmeldingen](events23.mjs), [incidenten](incidenten.json) en gecontroleerde verslagnotities. De nieuwe lijst bevat 48 feiten bij 33 GP’s. In het hele archief zijn 18 uitvalbeurten als aantoonbare eigen fout aangemerkt. Dat is een ondergrens. We hebben geen volledige historische inventaris van schuld, schade of afgebroken kwalificatieronden. Automatische trefwoorden uit verslagen geven geen bonus of straf.

De data en code voor controle staan in [de repository](https://github.com/hound83/f1-goat). De oorspronkelijke 2.4-berekening blijft reproduceerbaar op [de oude revisie](https://github.com/hound83/f1-goat/tree/2a1683f5ac5dab38c1fe405804245269fd4050a3).

