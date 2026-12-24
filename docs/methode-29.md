# F1 GOAT 2.9 · Van prestatie naar cijfer

[Top 50](https://hound83.github.io/f1-goat/?v=2.9#goat) · [Onderliggend model](methode-28.md) · [Omrekening](scale29.mjs) · [Controles](../tests/scale29.mjs)

Versie 2.9 verandert de schaal en presentatie. De selectie, auto-inschatting, teamduels, correcties voor incidenten en rangorde zijn gelijk aan 2.8. De 50 beste coureurs die aan de voorwaarden voldoen komen in de hoofdlijst. Daarmee blijven alle 52 gekwalificeerde profielen beschikbaar. Een kortere selectie wordt niet met ongekwalificeerde coureurs aangevuld. De 867 profielen vind je onder Alle coureurs. De werkelijke wereldtitels tellen alleen mee binnen het gekozen tijdperk en leveren geen bonus op.

## Het gemiddelde en de top

De neutrale prestatie krijgt een 5. Ook het rekenkundig gemiddelde van de 1.281 toegelaten seizoenen en dat van de 15.586 beoordeelde races komen elk op 5 uit. Deze referentie geldt voor alle tijden met de standaardinstellingen. Bij filteren, een andere weging of nieuwe wedstrijden blijven de ijkpunten vast. Bij een deels beoordeeld weekend blijven de ontbrekende onderdelen buiten de weging.

| Reeks | 2.8 | 2.9 |
|---|---:|---:|
| Gemiddeld seizoen | 5,9084 | 5,0000 |
| Gemiddelde race | 5,5320 | 5,0000 |
| Seizoenen vanaf 9,75 | 6 | 6 |
| Raceprestaties vanaf 9,75 | 415 | 62 |
| Verschil tussen seizoen 1 en 6 | 0,0836 | 0,1602 |
| Verschil tussen GOAT-positie 1 en 2 | 0,0481 | 0,1211 |

Bij de GOAT-lijst worden de onderliggende cijfers van 2.8 eerst gemiddeld. Daarna wordt dat gemiddelde eenmalig omgezet. De vijf nieuwe seizoenscijfers op het scherm middelen kan een ander antwoord geven. De nieuwe schaal is namelijk niet lineair. Zo zouden 34 van de 52 coureurs een andere plaats krijgen als je de nieuwe cijfers eerst per seizoen zou berekenen en daarna zou middelen. Het getoonde aantal decimalen is rekenprecisie. De betrouwbaarheid van het model verandert daarmee niet.

## Formule

We zoeken bij de oude waarde de bijbehorende index via de inverse van de gebruikte functie grade26. Voor een afzonderlijk seizoen ligt aan die waarde de gewogen prestatie-index ten grondslag, standaard 75% race en 25% kwalificatie. Voor een losse race geldt alleen de race-index. We rekenen met x = (index − 5.000) × 0,0006 en interpoleren lineair tussen opeenvolgende punten van de betreffende kolom. Een lege cel geeft geen extra ijkpunt. Het ijkpunt bij x = 1 is per kolom één keer op het gemiddelde van de oorspronkelijke reeks bepaald.

| x | Seizoenen en loopbanen | Losse races en weekenden |
|---:|---:|---:|
| −3 | 1 | 1 |
| −1 | 2 | 2 |
| 0 | 5 | 5 |
| 1 | 6,306687026 | 7,688335904 |
| 1,5 | 9 | |
| 1,95 | 9,75 | |
| 2 | | 9 |
| 2,2 | 9,95 | |
| 2,4 | | 9,75 |
| 3 | 9,99 | 10 |

De grens voor seizoenen is bewust tussen de huidige plaatsen 6 en 7 gezet. De grens voor losse races houdt een ongeveer even klein deel van de veel grotere reeks over. Beide keuzes bepalen de verdeling, zonder een quotum voor toekomstige prestaties in te stellen.

## Wanneer is een seizoen een 10?

Alle kalenderwedstrijden buiten de Indianapolis 500 moeten zijn gestart en op eigen kracht gewonnen, met elke pole en het snelste vergelijkbare racetempo in elke GP. Alle gemeten teamduels zijn gewonnen, er is minstens één meetbaar duel en er is geen aantoonbare eigen fout met gevolgen. Een coureur die vooraan rijdt hoeft niemand in te halen. De snelste losse ronde is onvoldoende bewijs voor het beste racetempo.

De gegevens over poles, beste tempo en zeges zonder hulp moeten apart bevestigd zijn. Een ontbrekend gegeven kan geen tien opleveren. In de huidige reeks voldoet geen seizoen al aan de eerste voorwaarde van een volledig gewonnen kalender. Een synthetisch seizoen van 21 uit 21 met volledig bewijs krijgt precies 10. Onder de oude demping en omzetting was de bovengrens bij 21 beoordeelde races en kwalificaties 9,9718.

## Controle

Gebruik Node.js 24 vanaf de hoofdmap. De controles lezen de lokale gegevens en hebben geen extra pakketten nodig.

```sh
node tools/manifest29.mjs
node tests/scale29.mjs
node tests/ui29.mjs --all
node tests/release29.mjs
```

[Bronnen en licenties](bronnen.md) · [Losse proef voor de volgende racebeoordeling](../research29/races.md)
