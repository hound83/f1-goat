# F1 GOAT 3.0 · Waar komt een cijfer vandaan?

[Vergelijk twee versies](https://hound83.github.io/f1-goat/?v=3.0#analyse) · [Teamgenoten](https://hound83.github.io/f1-goat/?v=3.0#netwerk) · [Backtests](https://hound83.github.io/f1-goat/?v=3.0#toets) · [Simulator](https://hound83.github.io/f1-goat/?v=3.0#simulator)

Versie 3.0 gebruikt hetzelfde archief en dezelfde selectie als [2.9](methode-29.md). De aanpassingen betreffen de schatting van teamgenoten en de beoordeling van races. Een kampioenschap, een bijzondere naam of een verrassende uitslag geeft geen bonus.

## Wat veranderde er?

| Prestatie | 2.9 | 3.0 | Positie 2.9 → 3.0 |
|---|---:|---:|---:|
| Verstappen 2023 | 9,921 | 9,955 | 2 → 1 |
| Verstappen 2021 | 9,778 | 9,773 | 5 → 5 |
| Verstappen 2022 | 9,772 | 9,732 | 6 → 6 |
| Verstappen 2024 | 9,192 | 9,589 | 28 → 9 |
| Schumacher 2002 | 9,292 | 9,168 | 19 → 27 |
| Alonso 2012 | 9,031 | 8,61 | 39 → 48 |
| Hamilton 2019 | 8,33 | 7,48 | 60 → 92 |
| Barrichello, Duitsland 2000 | 9,939 | 9,489 | 1 → 92 |
| Verstappen, São Paulo 2024 | 9,805 | 9,854 | 35 → 4 |
| Verstappen, Brazilië 2016 | 8,82 | 9,002 | 485 → 276 |
| Hamilton, São Paulo 2021 | 9,567 | 9,090 | 87 → 225 |

Bij de standaardinstelling slaan de seizoensposities op 1.281 prestaties en de raceposities op 15.586 prestaties. Een verschil in rang is geen bewijs dat de nieuwe schatting beter is. In het Lab kun je dezelfde vergelijking voor alle coureurs maken, met de twee wijzigingen afzonderlijk en samen. De proeven gebruiken het huidige ijkpunt, de oorspronkelijke kolom gebruikt dat van 2.9.

## De sterkte van een teamgenoot

De [race- en kwalificatienetwerken](../research30/peers.md) werken onafhankelijk. Het netwerk voor het raceduel gebruikt geen kwalificatietijden meer. Een slechte kwalificatiereeks kan nog steeds de eigen kwalificatiescore beïnvloeden. De auto-inschatting gebruikt ook informatie uit de kwalificatie.

Het model schat hoe de onderlinge verschillen bij terugkerende duo’s samenhangen met eerdere starts, langdurige ervaring en een onderbreking. Die verbanden worden per onderdeel geschat op eerdere gegevens tot en met 2013. De rechtstreekse resultaten van het onderzochte duo vallen ook uit die schatting. Voor het individuele cijfer telt het werkelijke duel wel mee.

De Lab-weergave toont per jaar de afwijking van het verwachte onderlinge raceverschil. Voor n vergelijkingen dempen we de gemiddelde afwijking met n/(n+5). Een rijder kan in een bepaald team en jaar uitzonderlijk goed passen bij de auto. We kunnen dat effect met deze vergelijkingen niet zuiver scheiden van de vorm van beide rijders. De afwijking blijft daarom een aanwijzing en levert geen extra punten op.

## De race

De [controle op raceprestaties](../research30/drive.md) onderzoekt drie bronnen van vertekening.

- Een smalle middengroep kon verschillende snelle rijders dezelfde maximale tempowaarde geven. We gebruiken waar beschikbaar het onderliggende verschil op gefilterde ronden en een spreidingsmaat die minder gevoelig is voor één auto. De 11.911 metingen bestrijken 620 GP’s. Buiten deze dekking blijft de eerdere tempoberekening gelden.
- De startplek bepaalt deels hoeveel posities een coureur kan winnen. We berekenen de verwachting vanaf de grid rechtstreeks en verminderen overlap met de opmars. De aanvullende doorkomsten maken zichtbaar hoeveel wisselingen rond een pitstop vielen. Een tijdmeting vertelt niet altijd hoe iemand een positie won.
- Als een teamduel ontbreekt, toetsen we met kunstmatig verborgen duels hoe sterk de overige gegevens de prestatie over- of onderschatten. De nieuwe demping geldt alleen voor de onderzochte combinatie van beschikbare gegevens. De gemiddelde absolute fout daalt, de gemiddelde afwijking wordt iets negatiever.

De gevoeligheid voor een weggelaten tempometing daalde in 94.352 vergelijkingen vanaf 2014 gemiddeld van 0,108 naar 0,069 gestandaardiseerde eenheid. We kunnen niet reconstrueren waar een auto zonder safetycar of schade zou zijn geëindigd. De filters voor eigen fouten, technisch falen, betwiste botsingen en bruikbare deelduels blijven gehandhaafd.

## Autoschatting en tijdperken

De bestaande schatting combineert een blijvend rijdersniveau, een afwijking per seizoen, het team en de ontwikkeling in blokken van drie GP’s met een lokale schatting uit andere weekenden. Elke vijfde GP blijft bij toerbeurt buiten de fit. We vergelijken twee wijzigingen in de lokale schatting. Eerst veranderen we de verhouding tussen de bijdragen van rijders op basis van hun beschikbare informatie van lineair naar de vierkantswortel. Vervolgens verkorten we ook de tijdschaal van vier naar twee races en passen de demping evenredig aan.

| Gemiddelde absolute fout in finishplaatsen | 2.9 | Gelijkere gewichten | Ook sneller reageren |
|---|---:|---:|---:|
| 1982–2013 | 2,060 | 2,060 | 2,060 |
| 2014–2026, 4.550 finishes | 2,411 | 2,412 | 2,418 |
| 2014–2026, 1.425 dicht bij gemiddeld | 2,292 | 2,292 | 2,295 |

De fout vergelijkt de verwachte plaats voor een gemiddelde vervanger met de werkelijke finish, binnen de bekende finishers. In de derde rij is de absolute geschatte rijdersafwijking maximaal 0,25. De werkelijke bestuurder heeft uiteraard invloed. Een alternatief moest in beide latere groepen een kleinere fout opleveren, ook aan de bovengrens van een 95%-interval uit 2.000 trekkingen van kalenderjaren, en de vroegere groep verbeteren. Geen van beide slaagde. We behouden de autokracht en de bijbehorende historische simulaties. Zie de [code](../research30/car.mjs) en [uitkomsten](car30.json).

De spreiding van de geschatte auto- en rijderssterkte verschilt per tijdperk. Historische uitval, datadekking, reglementen en verschillen in de gebruikte schaal maken een oordeel over het absolute gemiddelde talent tussen generaties onzeker. We passen geen tijdperkbonus toe. Modern filtert alleen op 1982 en later.

## Onzekerheid en backtesting

Het Lab toont de invloed van één weggelaten GP en een band van 1.000 herhalingen met telkens blokken van twee opeenvolgende GP’s binnen hetzelfde seizoen. De band betreft de weekenden die in de steekproef terechtkomen. Andere schattingen blijven vast. Bij de netwerkproef kan iedereen een heel duo, één seizoen aan netwerkmetingen, de ervaringscurve of latere waarnemingen uit het netwerk verwijderen. De werkelijke resultaten, autoschattingen en deelnamehistorie blijven daarbij staan.

De toets op ongeziene jaren is strenger. Voor elk testjaar trainen we alleen met eerdere seizoenen. In 2014–2026 voorspelde versie 3.0 de winnaar van 68 van 99 vergelijkbare teamduels. Versie 2.9 had er 71 goed. Het 95%-interval voor het verschil is −9,8 tot +3,8 procentpunt. We kunnen dus geen verbetering in voorspelkracht aantonen. Deze controle betreft de teamgenootschatting. De [simulaties](../research30/sim.md) zijn voorwaardelijke scenario’s. Ze veranderen de cijfers niet.

## Schaal en herhaalbaarheid

De standaardweging blijft 75% race en 25% kwalificatie. Op de oorspronkelijke schaal van [2.9](scale29.mjs) verschuift alleen de waarde bij één standaardafwijking boven het gemiddelde, apart voor race en seizoen. De volledige referentielijsten komen zo beide op 5,00 gemiddeld. Vijf seizoenen en 56 races scoren minstens 9,75. Een perfect seizoen kan 10 halen onder de bestaande controle op compleet bewijs. De beste vijf seizoenen tellen standaard even zwaar. De Top 50 blijft een selectie uit alle profielen.

Gebruik Node.js 24 vanuit de hoofdmap.

1. `node research30/peers.mjs --check` en `node research30/car.mjs --check` herhalen de historische toetsen.
2. `node research30/drive.mjs` test de raceonderdelen met de teamgenoten uit 2.9.
3. `node research30/build.mjs --check` rekent alle vier de varianten door. De eerste moet de volledige seizoensvoorvertoning van 2.9 exact reproduceren. Zonder `--check` bouw je de indexbestanden en de twee vaste schaalpunten opnieuw op.
4. `node tests/release30.mjs` voert het volledige testpakket uit. `node tools/manifest30.mjs` controleert de bestandsinhoud op een kopie zonder conversie van regeleinden.

De [bronvermelding](bronnen.md) en de [herkomst van de extra tempometingen](../research30/drive.md) horen bij de gegevens. De meetbestanden staan in de repository. Voor het opnieuw berekenen van de bronsamenvattingen uit losse ronden zijn ook de oorspronkelijke CSV-bestanden nodig.
