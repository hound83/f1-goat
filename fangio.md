# Waarom stond Juan Manuel Fangio elfde?

In versie 2.0 was Fangio in **elk van zijn zeven volledige seizoenen eerste of tweede** onder de coureurs met voldoende gegevens. Toch kwam hij over zijn beste vijf jaren uit op 7,66 en P11. Dat verschil is deels te verklaren door een fout in de verwerking van gedeelde auto's en deels door de manier waarop korte seizoenen met elkaar werden vergeleken.

Hier onderzoeken we de [oorspronkelijke berekening van versie 2.0](https://github.com/hound83/f1-goat/tree/0a75cd404ceb4c3a82608837aee94fcf1c24ca48/docs) bij de standaardinstellingen voor Alle tijden. De [validatie van 2.1](validatie.md) geeft de nieuwe uitkomsten. De historische uitslagen zijn te controleren via de links bij de jaartallen.

## Twee races die de fout zichtbaar maken

**Argentinië 1955.** Fangio won. De [officiële uitslag](https://www.formula1.com/en/results/1955/races/135/argentina/race-result) bevat zeven geklasseerde auto's. In vijf daarvan wisselden de coureurs elkaar af. Versie 2.0 liet die auto's ook weg als tegenstanders van Fangio. Daardoor bleef alleen Roberto Mieres over, de nummer vijf op vijf ronden achterstand. De racescore voor Fangio's overwinning was 5,52.

Hoeveel scheelt dat? In een rekenproef houden we alle geschatte auto- en rijderssterktes gelijk. We voeren de vijf ontbrekende auto's elk één keer op, met per auto het gemiddelde van de concurrentiegewichten van de rijders. De geschatte winstkans van een gemiddelde rijder in Fangio's Mercedes onder de geklasseerde auto's zakt dan van **58% naar 11%**. Als we uitsluitend deze ene veldvergelijking aanpassen, stijgt het cijfer voor 1955 van 7,22 naar 7,62. De verdeling van de rijtijd is onbekend. Die 11% is een gevoeligheidstest.

**Duitsland 1953.** De fout kon ook in Fangio's voordeel werken. Het bronbestand gaf Nino Farina in zijn Ferrari en Johnny Claes in een Connaught allebei nummer 12. Farina werd daardoor als gedeelde inschrijving behandeld. De [officiële uitslag](https://www.formula1.com/en/results/1953/races/123/germany/race-result) geeft Farina nummer 2 en de overwinning. Fangio eindigde als tweede. Doordat de winnaar ontbrak in het vergelijkingsveld, beoordeelde het model Fangio daar als eerste.

In 31 van de 56 WK-races van 1950 tot en met 1957 buiten Indianapolis telde versie 2.0 minder individuele finishers dan er geklasseerde posities waren. Het onderscheid tussen auto's en coureurs is essentieel. Een gedeelde auto is één tegenstander. Wie welk deel van dat resultaat verdiende blijft een aparte vraag.

## Welke jaren bepaalden zijn plaats?

Fangio won [vijf titels in zeven volledige WK-seizoenen](https://www.formula1.com/en/information/drivers-hall-of-fame-juan-manuel-fangio.6SSng3B5E6j6pxPNbyqQIv). Vetgedrukte jaren tellen mee voor zijn score in versie 2.0. De laatste kolom vergelijkt alleen coureurs met een bruikbaar seizoen volgens die versie.

| Jaar | Zeges uit starts | Individuele finishes in de berekening | Seizoenscijfer | Rang binnen dat seizoen |
|---|---:|---:|---:|---:|
| [1950](https://www.formula1.com/en/results/1950/drivers/JUAFAN01/juan-manuel-fangio) | 3 uit 6 | 3 | 6,91 | 1 van 5 |
| **[1951](https://www.formula1.com/en/results/1951/drivers/JUAFAN01/juan-manuel-fangio)** | 3 uit 7 | 5 | 7,07 | 1 van 8 |
| **[1953](https://www.formula1.com/en/results/1953/drivers/JUAFAN01/juan-manuel-fangio)** | 1 uit 8 | 4 | 7,86 | 2 van 8 |
| **[1954](https://www.formula1.com/en/results/1954/drivers/JUAFAN01/juan-manuel-fangio)** | 6 uit 8 | 8 | 7,48 | 1 van 8 |
| **[1955](https://www.formula1.com/en/results/1955/drivers/JUAFAN01/juan-manuel-fangio)** | 4 uit 6 | 5 | 7,22 | 1 van 5 |
| [1956](https://www.formula1.com/en/results/1956/drivers/JUAFAN01/juan-manuel-fangio) | 3 uit 7 | 3 | 6,33 | 2 van 5 |
| **[1957](https://www.formula1.com/en/results/1957/drivers/JUAFAN01/juan-manuel-fangio)** | 4 uit 7 | 6 | 8,84 | 1 van 8 |

**1954 verdient extra aandacht.** Alle acht uitslagen telden mee. Fangio won tweemaal voor Maserati en viermaal voor Mercedes. In alle acht races versloeg hij elke vergelijkbare finisher van dezelfde constructeur. Het model schatte Mercedes in alle zes races als sterkste constructeur. Dat verkleinde de waardering voor een zege. De vierde plaats in Groot-Brittannië en de derde in Spanje leverden racescores van 5,21 en 5,06 op. In [Spanje kampte de Mercedes met ernstig olieverlies](https://www.motorsportmagazine.com/archive/article/november-1954/32/viii-gran-premio-de-espana-and-xii-gran-premio-pena-rhin/). Het model zag alleen de eindpositie. De lage score van 1954 is dus ook een vraagstuk van autokracht, pech en de schaal waarop een heel seizoen wordt gewaardeerd.

**De 6,33 van 1956 drukte zijn GOAT-cijfer niet.** Het jaar viel buiten zijn beste vijf. De gedeelde zege in [Argentinië](https://www.formula1.com/en/results/1956/races/142/argentina/race-result) en de gedeelde tweede plaatsen in [Monaco](https://www.formula1.com/en/results/1956/races/143/monaco/race-result) en [Italië](https://www.formula1.com/en/results/1956/races/149/italy/race-result) ontbraken in de individuele racescore. Na uitval in België bleven twee zeges en één vierde plaats over. Die vierde plaats in Frankrijk woog dus voor een derde mee in de racecomponent, ondanks [een gescheurde brandstofleiding](https://www.motorsportmagazine.com/archive/article/august-1956/20/the-42nd-grand-prix/).

## Hoe hard telt technische pech?

In België 1951 reed Fangio aan de leiding toen hij naar de pits ging. Een achterwiel zat vast, zoals het [wedstrijdverslag van Motor Sport](https://www.motorsportmagazine.com/database/races/1951-belgian-grand-prix/) beschrijft. Hij [finishte als negende](https://www.formula1.com/en/results/1951/races/103/belgium/race-result). Die uitslag kreeg een 1,76 voor de race. De [zege in Frankrijk met Luigi Fagioli](https://www.formula1.com/en/results/1951/races/104/france/race-result) leverde geen individuele racemeting op.

Een tweede rekenproef laat alleen de Belgische racemeting weg. Zijn kwalificatie, de geschatte autokracht en de referentiegroep blijven staan. Het seizoenscijfer stijgt dan van **7,07 naar 8,00** en de GOAT-score van 7,66 naar 7,87. Dat laat de invloed van één uitslag zien. We weten niet waar hij zonder de reparatie zou zijn geëindigd. Alleen bij beroemde rijders zulke pech wegpoetsen zou andere coureurs benadelen.

## Waren de jaren vijftig strenger?

We vergelijken alle bruikbare seizoenen met winst in minstens de helft van de starts. Beide groepen gebruiken precies dezelfde formule uit versie 2.0, met 65% race en 35% kwalificatie.

| Tijdvak | Seizoenen met minstens 50% zeges | Gemiddeld aandeel zeges | Gemiddeld cijfer |
|---|---:|---:|---:|
| 1950–1957 | 8 | 64% | 7,57 |
| 1982–2026 | 19 | 59% | 8,32 |

De vroege groep krijgt lagere cijfers ondanks het hogere winstpercentage. Vier van de acht waarnemingen zijn van Fangio. De groepen zijn klein, verschillen in autokracht en kennen meerdere jaren van dezelfde rijders. Het verschil is een aanwijzing voor een probleem met de vergelijkbaarheid, geen bewijs voor een vaste compensatie per tijdperk.

De oude berekening vergelijkt een seizoensgemiddelde met de spreiding van de seizoensgemiddelden om dat jaar heen. Met weinig finishes kan één uitschieter dat gemiddelde sterk veranderen. Daardoor liggen seizoensgemiddelden in de jaren vijftig veel verder uiteen. Een sterke prestatie krijgt op zo'n brede schaal minder snel een hoog cijfer.

<details>
<summary>Controle van de schaal en de gevoeligheid</summary>

Voor de racecomponent gebruikt de [kalibratie in 2.0](https://github.com/hound83/f1-goat/blob/0a75cd404ceb4c3a82608837aee94fcf1c24ca48/docs/model.mjs) per jaar een venster van maximaal drie jaar ervoor en erna. De referentie bestaat uit rijderseizoenen met minimaal drie geldige ruwe racemetingen vóór de incidentcorrectie. Voor 1954 waren dat 61 rijderseizoenen. Fangio's ruwe gemiddelde van 1,62 lag ongeveer 1,37 standaardafwijkingen boven het referentiegemiddelde van 0,57. Dat levert een 7,29 voor de racecomponent op. Samen met de 7,83 voor kwalificatie wordt dit een 7,48.

Over de volledige twee tijdvakken ter controle, buiten Indianapolis, bedroeg de standaardafwijking van die ruwe seizoensgemiddelden 0,77 in 1950–1957 en 0,43 in 1982–2026. De gemiddelde aantallen individuele finishes per referentieseizoen waren respectievelijk 4,1 en 11,2. Deze cijfers beschrijven de tijdvakken en vervangen de zevenjaarsvensters niet.

In beide losse rekenproeven hierboven blijft de referentieverdeling van 2.0 vast. Voor Argentinië 1955 vervangen we één ruwe racemeting door de uitkomst van de veldvergelijking met alle zes geklasseerde tegenstanders. Voor België 1951 laten we één ruwe racemeting weg. Daarna berekenen we per proef het seizoen en selecteren we de vijf beste jaren opnieuw. De uitkomsten zijn onafhankelijk en mogen niet worden opgeteld.

</details>

## Grenzen van de vergelijking

Ook een hoge score kan misleiden. In Duitsland 1957 gold in het model iedere Maserati als teamgenoot. De [inschrijvingen voor de Nürburgring](https://www.statsf1.com/en/1957/allemagne/engages.aspx) laten zien dat Masten Gregory voor Scuderia Centro Sud reed en Bruce Halford als privérijder. Wie alle Maserati's bij elkaar zet kan de fabrieksauto te laag inschatten en het onderlinge voordeel van de fabrieksrijder overschatten.

De betrouwbaarste aanpak is om geklasseerde auto's als tegenstanders te behouden, een gedeeld resultaat apart te markeren, de schaal ook bij korte seizoenen te controleren en technische hinder zichtbaar te maken. Een vaste titelbonus of een handmatige verhoging voor Fangio zou de oorzaken verhullen.

