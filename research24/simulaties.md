# Wat verandert er als je de startpositie meeneemt?

Deze proef hoort bij het onderzoek voor F1 GOAT 2.4. De gepubliceerde ranglijst van 2.3 blijft gelijk. De simulaties stellen twee vragen. Hoe zou de race kunnen verlopen met de bekende finishers vanaf de geregistreerde startposities? En hoe verandert dat als één coureur zijn zitje afstaat aan een gemiddelde of sterke vervanger?

## Drie opvallende vergelijkingen

| Grand Prix | Uitslag | Verwachte plek van de rijder | Verwachte plek van een gemiddelde vervanger | Winstkans rijder | Winstkans gemiddelde vervanger |
|---|---:|---:|---:|---:|---:|
| Japan 2003 · Barrichello | P1 | 2,34 | 2,92 | 47,1% | 34,0% |
| Japan 2003 · Schumacher | P8 | 5,42 | 7,24 | 10,9% | 3,7% |
| Brazilië 2016 · Verstappen | P3 | 4,81 | 5,44 | 3,9% | 2,2% |
| São Paulo 2024 · Verstappen | P1 | 6,44 | 8,75 | 4,3% | 1,3% |
| São Paulo 2024 · Pérez | P11 | 9,37 | 8,49 | 0,6% | 1,2% |
| São Paulo 2025 · Verstappen | P3 | 6,10 | 8,52 | 4,2% | 1,0% |

De referentie voor Barrichello vertrekt van pole. De vervanger van Verstappen in 2024 begint op P17. De resultaten laten zien hoe sterk de uitgangspositie ertoe doet. Een kleine geschatte winkans levert geen automatische bonus op. De inschatting gebruikt de rijdersterkte uit andere weekends, de auto en het startveld. De simulatie kent geen raceverslagen, weersomslag, pitstops of herstarts.

Brazilië 2016 illustreert de beperking. Een simulatie vanaf P4 tot P3 ziet de terugval en de daaropvolgende inhaalrace niet. In São Paulo 2025 gebruikt het archief startplek 19 als benadering voor het vertrek uit de pitstraat. Een aparte regel voor een lekke band ontbreekt. Zulke gevallen vereisen aanvullende gegevens over het raceverloop.

## Wat de seizoenen laten zien

De proef hieronder geeft de vervanger telkens dezelfde startpositie en dezelfde auto als de beoordeelde coureur. P90 betekent dat het geschatte niveau van de vervanger op het 90e percentiel van de coureurs uit dat seizoen ligt. Het interval laat de middelste 90% van de gesimuleerde puntentotalen van die vervanger zien.

| Seizoen | GP’s | Werkelijk | Gemiddelde vervanger | P90-vervanger | 5e–95e percentiel voor P90 |
|---|---:|---:|---:|---:|---:|
| Verstappen 2023 | 22 | 521 | 357,6 | 412,7 | 365–459 |
| Pérez 2023 | 20 | 258 | 195,4 | 242,7 | 196–291 |
| Verstappen 2024 | 22 | 388 | 251,6 | 305,1 | 254–358 |
| Pérez 2024 | 19 | 137 | 136,4 | 174,3 | 129–222 |
| Hamilton 2019 | 21 | 407 | 344,3 | 388,6 | 344–432 |
| Bottas 2019 | 18 | 309 | 261,0 | 299,7 | 257–342 |
| Alonso 2012 | 18 | 278 | 142,9 | 198,1 | 150–248 |
| Massa 2012 | 19 | 122 | 112,9 | 164,1 | 116–215 |

Verstappen 2024 en Alonso 2012 komen elk ongeveer 80 punten boven de verwachting voor een P90-vervanger uit. Bij Hamilton 2019 is het verschil ongeveer 18 punten. Pérez 2024 eindigt binnen één punt van de gemiddelde vervanger vanaf zijn eigen startplekken. Dat laatste is relevant voor de vraag wat hij op zondag uit die uitgangspositie haalde. Als de vervanger zelf had moeten kwalificeren, had hij elders kunnen starten.

De aantallen per teamgenoot verschillen. Voor het individuele totaal tellen alleen beschikbare individuele finishes mee, met de bestaande uitsluitingen voor de race in 2.3. We kennen per plek respectievelijk 25, 18, 15, 12, 10, 8, 6, 4, 2 en 1 punt toe. Uitval, sprints en bonussen blijven buiten deze vergelijking. Uitgesloten finishes blijven wél als tegenstander aanwezig. Het verschil tussen twee rijen is daardoor geen rechtstreeks onderling duel.

### Gevoeligheid voor de startpositie

| Seizoen | P90 met dezelfde startpositie | P90 zonder startvariabele |
|---|---:|---:|
| Verstappen 2023 | 412,7 | 421,0 |
| Verstappen 2024 | 305,1 | 286,0 |
| Pérez 2024 | 174,3 | 225,5 |
| Hamilton 2019 | 388,6 | 414,0 |
| Alonso 2012 | 198,1 | 215,9 |

De tweede berekening gebruikt het kansmodel van 2.3 voor de finishers zonder startvariabele. De sterkte van de andere auto’s blijft die van hun ingeschreven rijders. Dit wijkt af van de puntenbenutting op het profiel, waar de sterkte van de teamgenoot apart uit zijn overige duels wordt geschat. Het getal zonder startvariabele is geen simulatie van een nieuwe kwalificatie. Ook de kalibratie van de kansen verandert tussen beide berekeningen. Het verschil is geen zuivere schatting van het effect van één gridplaats.

## Bereik en beperkingen

- Voor alle 1.172 wedstrijden van 1950 tot en met 2026 zijn 10.000 gezamenlijke uitslagen per variant getrokken. Dat omvat 11 edities van de Indianapolis 500, apart gehouden van het gewone F1-seizoen. Er zijn 15.882 auto’s in de eindvelden.
- In 1.081 gevallen hebben de finishers afzonderlijke positieve startplekken. Bij 44 races krijgen geregistreerde nullen als benadering een positie achter de laatste bekende startplek. Bij 47 races ontbreken bruikbare gegevens, overlappen startplekken of is een auto gedeeld. Daar is de berekening zonder startpositie in beide varianten gebruikt.
- De aanvullende coëfficiënten voor de startpositie zijn bepaald op de seizoenen 1982–2002. Toepassing vóór 1982 is extrapolatie. Ook het materiaal en de regels verschillen tussen tijdperken.
- De simulatie herschikt de finishers. Eventuele gaten in hun officiële klasseringen blijven staan. In 188 wedstrijden is er minstens één gat, bijvoorbeeld door een geklasseerde uitvaller. Dezelfde gaten gelden voor alle scenario’s.
- De race wordt steeds opnieuw getrokken met dezelfde geschatte parameters en dezelfde finishers. Het interval zegt iets over variatie in de volgorde binnen dat model. Onzekerheid over de auto, de rijders, incidenten, strategie en de parameters zelf komt daar nog bij. De seizoenstrekkingen veronderstellen dat race-uitkomsten bij vaste parameters onafhankelijk zijn.
- Bij 10.000 trekkingen is de standaardfout door toeval voor een geschatte winstkans hoogstens 0,5 procentpunt. Bij zeldzame kansen is de relatieve onzekerheid groter. Een uitkomst van nul zeges in de simulatie betekent niet dat winnen onmogelijk was.

## Berekening en herhaalbaarheid

Voor P1 krijgen de bestaande winkansen uit 2.3 een macht van 0,700. Vermenigvuldig per auto met de startpositie tot de macht −0,805 en normaliseer over het veld. Voor P2 en verder gebruiken we de Plackett–Luce-volgorde met gewichten gelijk aan rijder- en autosterkte samen tot de macht 0,546 maal de startpositie tot de macht −0,593. Zonder startvariabele blijven de bestaande winkansen en sterktes van 2.3 ongewijzigd.

Per trekking wijzen we één winnaar aan. Alle overige auto's krijgen een onderling gekoppelde volgorde door per auto een onafhankelijke exponentieel verdeelde tijd te trekken en deze door het gewicht te delen. De kortste tijd van de overige auto's hoort bij P2. Voor iedere individuele vervanging berekenen we de winkansen van het hele veld opnieuw en voegen we de gewijzigde auto op de juiste plek in de volgorde in. We gebruiken dezelfde toevalsgetallen in de verschillende scenario’s om de vergelijking stabieler te maken. De basisuitslag is één klassement. Iedere vervanging is een eigen hypothetische race. De verwachtingen van alle vervangers samen vormen daarom geen geldig gezamenlijk klassement.

De simulatie gebruikt seed 24032026 en per GP een vaste afleiding uit jaar en ronde. De implementatie controleert per scenario de gesimuleerde winkans en, bij aaneengesloten klasseringen, de gemiddelde plaats tegen de analytische verwachting. De afzonderlijke tests controleren onder meer de punten per veld, de seizoenstotalen en de snelle vervanging tegenover een volledige nieuwe simulatie met dezelfde toevalsgetallen.

Voer in de hoofdmap met Node.js 20 of hoger de volgende controles uit.

```sh
node tests/sim24.mjs
node tools/sim24.mjs --check
```

De tweede opdracht simuleert alle races opnieuw en vergelijkt de resultaten met de opgeslagen uitvoer. Met `node tools/sim24.mjs` maak je de onderzoeksbestanden opnieuw.

## Bestanden

- [Simulaties per Grand Prix](sim-races.json.gz) bevat gecomprimeerde JSON met een veldbeschrijving. Elke regel geeft jaar, ronde, gridmethode en auto’s. Per auto geeft de code 0 een individuele finish aan, 1 een uitgesloten racebeoordeling en 2 een gedeelde of gewisselde auto. Elke reeks bevat de winstkans en podiumkans tussen 0 en 1, de verwachte plek, het 5e, 50e en 95e percentiel van de positie en de gemiddelde punten.
- [Uitkomsten per rijder en jaar](sim-seasons.csv) bevat 2.397 regels voor individuele rijderseizoenen met minstens één bruikbare finish, inclusief afzonderlijke Indy-uitslagen. De kolom `aboveMean` telt de keren dat het werkelijke puntenaantal boven de afgeronde gemiddelde verwachting vanaf dezelfde startplek uitkwam. De kolommen `rearRaces` en `noGridRaces` beschrijven het hele finishveld van de betreffende GP’s. De aanduidingen `fitted`, `average` en `p90` zijn respectievelijk de werkelijke bezetting, de gemiddelde vervanger en de vervanger op het 90e percentiel.
- [Code](../tools/sim24.mjs), [tests](../tests/sim24.mjs) en [racearchief](../docs/archive.json.gz).

