# Strafte versie 2.0 dominante seizoenen te hard af?

**Iedere gemeten zege scoorde boven het gemiddelde. De vergelijking tussen generaties was scheef.** Vooral in de jaren vijftig vielen veel incidentele deelnemers weg uit de groep waarmee een prestatie werd vergeleken. Ook schommelden seizoensgemiddelden sterker op korte kalenders.

We herhalen hier de berekening van **v2.0 voor Alle tijden** met incidenten aan, 65% race en 35% kwalificatie. De uitkomsten zijn een nulmeting. De [controle van v2.1](validatie.md) laat zien wat de wijzigingen doen.

## Wat leverde een overwinning op?

Alle 1.157 overwinningen met een individuele racemeting kregen een racecijfer boven de 5, het referentiegemiddelde. Bij alle 321 vergelijkbare dubbelzeges kreeg de winnaar ook een hoger racecijfer dan de teamgenoot op P2. Vier zeges zonder individuele racemeting vallen buiten deze toets. Drie waren gedeeld. In Duitsland 1953 hadden winnaar Farina (Ferrari) en uitvaller Claes (Connaught) in het archief hetzelfde startnummer. Versie 2.0 zag die twee inschrijvingen ten onrechte als één auto. Indianapolis valt buiten de hele analyse.

We noemen een seizoen hier dominant als een rijder minstens de helft van zijn starts won en zijn seizoen aan de eisen voor de seizoenslijst voldeed. Dat gebeurde 33 keer. 26 keer had die rijder het hoogste totaalcijfer van het jaar. Alle 33 eindigden bij de eerste drie.

| Autokracht volgens het model | Seizoenen | Aandeel zeges | Teamduels gewonnen | Seizoenscijfer |
|---|---:|---:|---:|---:|
| Bij elke start het sterkste team | 18 | 61% | 80% | 7,86 |
| Overige dominante jaren | 15 | 60% | 93% | 8,66 |

De eerste groep scoort lager bij een vergelijkbaar winstpercentage. Daar staat tegenover dat de tweede groep de eigen teamgenoot vaker versloeg. De auto en de sterkte van de teamgenoot zijn zelf schattingen uit grotendeels dezelfde uitslagen. Dit verschil bewijst dus geen automatische straf voor een sterke auto.

De grootte van de kloof hangt ook af van waar je de grens trekt. Bij minstens 40% zeges is het verschil 0,61 punt (50 seizoenen). Bij minstens 60% zeges is het verschil 0,18 punt (13 seizoenen).

## Waarom stond Fangio elfde?

Van zijn zeven bruikbare seizoenen eindigde Fangio vijf keer op de eerste en twee keer op de tweede plaats in de jaarlijst. Toch stond hij over zijn vijf beste jaren pas op plek 11. Zijn lage cijfer voor [1956](fangio.md) viel buiten die selectie. In 1954 won hij zes van zijn acht starts en kreeg hij voor het raceonderdeel 7,29.

Versie 2.0 vergeleek elk seizoen met de drie jaren ervoor, hetzelfde jaar en de drie jaren erna. Een coureur telde voor de referentie alleen mee in de jaren waarin hij minstens drie individuele finishmetingen had. In de jaren vijftig viel zo bijna de helft van de metingen af.

| Periode | Finishes in de seizoensvergelijking | Finishes per opgenomen seizoen | Spreiding van de seizoensgemiddelden |
|---|---:|---:|---:|
| 1951–1957 | 248 van 469 (53%) | 4,1 | 0,77 |
| 1998–2004 | 1.465 van 1.480 (99%) | 9,5 | 0,37 |
| 2016–2022 | 2.394 van 2.408 (99%) | 16,6 | 0,38 |

Neem Fangio in 1954 en Schumacher in 2001. Vóór omzetting naar een rapportcijfer haalden ze op de interne raceschaal respectievelijk 1,62 en 1,40. De losse finishes van alle rijders rond beide seizoenen hadden bijna hetzelfde gemiddelde (0,31 en 0,32). **Door de grens van drie finishes steeg dat gemiddelde rond Fangio naar 0,65. Rond Schumacher bleef het 0,32.**

Vervolgens telde ieder opgenomen seizoen één keer mee, ongeacht het aantal finishes. Zo werd de norm voor Fangio 0,57 en voor Schumacher 0,26. Ook de spreiding was voor Fangio ruim twee keer zo groot. Daardoor stak hij veel minder ver boven de norm uit. Zijn racecijfer werd 7,29, dat van Schumacher 9,63. De ruwe getallen zijn geen bewijs dat de ene coureur beter was dan de andere.

## Hoe zwaar telt één uitslag?

We laten om de beurt één race weg uit het seizoensgemiddelde, zonder de auto of de tegenstand opnieuw te schatten. Voor Fangio in 1954 is het bereik dan 7,00–7,69. Voor Schumacher in 2001 is het bereik 9,48–9,79. Hamilton in 2019 krijgt 7,19 met alle races en 6,88–7,76 na weglating van één race. Deze proef laat zien hoeveel één resultaat kan uitmaken. Het bereik is geen statistisch betrouwbaarheidsinterval.

Een eerlijkere vergelijking vraagt om een referentiegroep die ook op korte kalenders het hele veld vertegenwoordigt. Alleen kampioenen of winnaars extra punten geven lost dit probleem niet op.

<details>
<summary>Definities en herhaling</summary>

De percentages en rapportcijfers in de eerste tabel zijn gemiddelden per rijderseizoen. Elk seizoen telt één keer mee. De overwinningen volgen het archief, inclusief gedeelde zeges. Het teamduel gebruikt de directe vergelijking van v2.0 als beide rijders finishten. Bij meer dan twee inschrijvingen gebruikte v2.0 voor deze telling de eerste vergelijkbare teamgenoot. Het team met de hoogste geschatte autokracht is per start bepaald. Het kan een gedeelde eerste plaats hebben.

De spreiding is de populatiestandaardafwijking van de ruwe seizoensgemiddelden in het betreffende zevenjaarsvenster. Voor deze referentie gebruikt v2.0 uitsluitend individuele finishmetingen. Spins en eigen fouten tellen wel mee voor de coureur zelf. De weglatingsproef houdt de referentiegroep, teamduels en alle losse racebeoordelingen vast. De drie onderzochte seizoenen blijven ook na weglating boven de grens voor volledige weging.

Voer vanuit de hoofdmap met Node.js 20 of hoger `node tools/dominantie.mjs --check` uit. Het script gebruikt de vastgezette [rekenregels](../tests/fixtures/model-v20.mjs) en [rangschikking](../tests/fixtures/ranking-v20.mjs). Zonder de optie schrijft het de analyse opnieuw.

</details>
