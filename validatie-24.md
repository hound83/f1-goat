> Historisch document. Versie 2.5 vervangt deze beoordeling. Bekijk de [gecorrigeerde methode](methode-25.md) en [actuele cijfers](https://hound83.github.io/f1-goat/).

# Wat verandert er in 2.4?

De resultaten hieronder gebruiken alle tijden, standaardweging en de standaardinstelling voor eigen uitval. De rangorde van een seizoen staat los van de lengte van de GOAT-selectie. De GP-ranglijst van 2.3 vermengde race en kwalificatie. Daarom tonen we ook wat het oude model alleen voor de race gaf.

## Seizoenen

| Coureur | Jaar | Plaats 2.3 | Plaats 2.4 | Cijfer 2.4 | Behaalde punten | Gemiddelde vervanger | Sterke vervanger |
|---|---:|---:|---:|---:|---:|---:|---:|
| Verstappen | 2022 | 12 | 10 | 8,61 | 397 | 279,7 | 320,1 |
| Verstappen | 2023 | 1 | 1 | 9,24 | 521 | 357,6 | 412,7 |
| Verstappen | 2024 | 18 | 18 | 8,34 | 388 | 251,6 | 305,1 |
| Alonso | 2012 | 75 | 47 | 7,71 | 278 | 142,9 | 198,1 |
| Hamilton | 2019 | 83 | 79 | 7,29 | 407 | 344,3 | 388,6 |

De punten gelden voor meegetelde finishes op één GP-schaal. Een uitgesloten race, technische uitval, sprint of snelste ronde levert hier geen punten op. De sterke vervanger ligt op het 90e percentiel van zijn jaar. De [volledige tabel](../research24/sim-seasons.csv) bevat ook de uitkomsten zonder startinformatie.

**Verstappen 2024** wint alle 17 bruikbare duels. Hij haalt 82,9 punten meer dan de sterke vervanger. Toch daalt zijn racecijfer van 8,48 naar 8,22. De kwalificatie stijgt van 8,67 naar 8,71. Het duel is één van vijf raceonderdelen. De veldscore, het tempo over vijf en tien ronden, de opmars en de controle over de race zijn gemiddeld lager dan in 2023. De drie laagste racecijfers komen uit Abu Dhabi, Monaco en Azerbeidzjan. Zijn plaats blijft gelijk terwijl het totaalcijfer van 8,53 naar 8,34 gaat.

**Alonso 2012** wint alle 16 bruikbare onderlinge races. Hij scoort 79,9 punten boven de sterke vervanger. De seizoensscore groeit door een betere racebeoordeling en door de kwalificatie. In Monza gebruikt het model het Q2-duel vanwege het gemelde probleem in Q3. De kwalificatie blijft met 7,00 achter bij de race met 7,95.

**Hamilton 2019** wint 12 van de 18 bruikbare duels. Hij haalt 18,4 punten meer dan de sterke vervanger. Het verschil met die referentie is kleiner dan in de andere voorbeelden. Het cijfer van 7,42 daalt naar 7,29 terwijl zijn plaats verbetert. De kwalificatie blijft op 6,93. Een titel garandeert geen minimumcijfer.

## Individuele races

| Race | GP-lijst 2.3 | Alleen race met 2.3 | Alleen race met 2.4 | Racecijfer 2.4 |
|---|---:|---:|---:|---:|
| Barrichello, Japan 2003 | 1 | 47 | 663 | 7,99 |
| Verstappen, Brazilië 2016 | 2.258 | 2.023 | 1.281 | 7,41 |
| Verstappen, Brazilië 2019 | 57 | 114 | 206 | 8,51 |
| Verstappen, São Paulo 2024 | 268 | 15 | 1 | 9,63 |
| Verstappen, São Paulo 2025 | 2.241 | 1.726 | 924 | 7,73 |

- [Suzuka 2003](https://hound83.github.io/f1-goat/?v=2.4#archief?id=barrichello&gp=2003-16) geeft een gemiddelde vervanger vanaf pole een winstkans van 34,0% en een gemiddelde finish van 2,92. Het tijdsverschil met Schumacher ontstond bij veranderende regen. Het onderlinge duel en de kwalificatiescore vervallen. Het uitvallen van Montoya en Alonso staat in de toelichting. Het model kent de resterende tegenstanders al en voorspelt hun uitval niet. [Startopstelling](https://www.formula1.com/en/results/2003/races/752/japan/starting-grid) · [Verslag](https://www.grandprix.com/races/japanese-gp-2003.html)
- [São Paulo 2024](https://hound83.github.io/f1-goat/?v=2.4#archief?id=max_verstappen&gp=2024-21) geeft een gemiddelde vervanger vanaf P17 een winstkans van 1,25% en een gemiddelde finish van 8,75. Verstappen scoort hoog op alle vijf onderdelen. De rode vlag leverde ook een strategisch voordeel op. De beschikbare cijfers kennen aan dat voordeel geen tijdwinst toe. [FIA-verslag](https://www.fia.com/news/f1-vestappen-takes-stunning-sao-paulo-win-p17-grid-alpine-score-double-podium)
- [Interlagos 2016](https://hound83.github.io/f1-goat/?v=2.4#archief?id=max_verstappen&gp=2016-20) blijft een beperking. De berekening ziet herstel na de bandenwissel. De moeilijkheid van afzonderlijke acties op de natte baan komt maar gedeeltelijk terug. Een achterstand goedmaken na een pitstop kan ook door de bandenkeuze komen. [Verslag per ronde](https://www.statsf1.com/fr/2016/bresil.aspx)

## Wat is getoetst?

- Het archief levert 1.172 GP’s, 77 seizoenen en 867 rijders. Er zijn 15.768 meetellende individuele finishes inclusief de aparte Indy-groep. Daarvan hebben 11.814 een temposignaal en 11.795 een meting van het wedstrijdverloop. De algemene lijst bevat 15.608 raceprestaties buiten Indy.
- In de [controle van de winkansen](../research24/validatie.md) daalt de Brier-score over 475 GP’s van 0,6621 naar 0,5485. De favoriet wint 299 keer tegenover 217 keer in 2.3 en 280 keer met alleen de startvolgorde als referentie. In 2022 verslechtert de Brier-score iets ten opzichte van 2.3. De evaluatie houdt de finishers vast.
- De [controle van het model](../tests/model-24.mjs) draait de raceweergave voor het hele archief en controleert de grenzen, gewichtstoekenning en selectie. De [herhalingstest](../tests/evidence24.mjs) reproduceert 2.691 niet-Indy-seizoenen met start en weekendrecords wanneer ieder weekend één keer meetelt.
- [Verslagcontrole](../research24/bronnen.md) geeft twee publicaties per race. Bij de Wikipedia-extractie zijn 967 langere teksten, 195 korte beschrijvingen en 10 pagina's zonder aantoonbaar raceverhaal onderscheiden. Voor 48 races zijn in totaal 87 notities expliciet aan bronnen getoetst. Deze selectie is niet representatief voor het hele archief.

De voorbeelden waren al bekend bij het ontwerp. Het zijn controles op uitlegbaarheid. Ze bewijzen geen objectieve rangorde van de beste races of seizoenen uit de geschiedenis.
