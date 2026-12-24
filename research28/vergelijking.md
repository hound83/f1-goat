# F1 GOAT 2.8 · Wat verandert er?

[Vergelijk alle cijfers](https://hound83.github.io/f1-goat/controle28.html) · [Berekening](../docs/methode-28.md) · [Bronregister](../docs/bronnen.md) · [Herstel](herstel.md)

Het onderlinge verschil is in 2.8 bij meer duels meetbaar. De standaardweging blijft 75% race en 25% kwalificatie. Voor de autoschatting blijft de bestaande, buiten het eigen weekend geschatte referentie in gebruik. De proef met alle nieuwe kwalificatiegegevens in die autoschatting vergrootte de fout met 0,36% op 5.125 uitslagen. De 10.000 simulaties per GP blijven gekoppeld aan dezelfde autoschatting.

## Welke aanpassingen doorstaan de toets?

| Onderdeel | Controle | Gevolg voor de score |
|---|---|---|
| Kwalificatie | 6,15% minder absolute fout bij het schatten van de volgende onderlinge kwalificatiemarge op 3.276 duels. De 95%-band loopt van 4,83% tot 7,49%. | Eén gemiddelde van vergelijkbare sessies vervangt de laatste geldige tijd bij 3.864 duels in 626 GP’s. |
| Finishmarge | 28,51% minder absolute fout op 265 duels zonder bekende neutralisatie. Bij een late neutralisatie nam de fout met 7,11% toe. | Tijd vervangt het verschil in posities bij 423 duels in 282 GP’s. |
| Startstatus | De zeven opvallende gevallen en alle 156 diskwalificatieregels zijn nagelopen. | Zes starts erbij en acht eraf. Niemand krijgt hierdoor een extra finish. |
| Eerste vrije training | 0,19% minder fout in verwachte finishpositie. De 95%-band van −0,11% tot +0,49% omvat geen effect. | Tijden tonen bij de race. De training wijzigt de autoschatting niet. |
| Regen | Alleen eerdere ronden bij hetzelfde regensignaal gebruiken gaf 15,31% meer fout bij 200 latere rondemetingen in 36 duels. | Uitsplitsing op de racepagina. Geen afzonderlijk gewicht. |

De kolom controle meet steeds één specifieke voorspelopgave. De percentages meten geen verbetering van de ranglijst als geheel. Extra gegevens uit de eerste vrije training, warm-up en de prestatie van de teamgenoot zijn ook getoetst door de beoordeelde coureur buiten de schatting te houden. Het toevoegen van de uitslag van de andere auto achteraf heeft een risico op dubbel tellen. De [autoproef](auto.md) legt alle varianten en hun toetsgroepen naast elkaar.

## Van bron naar selectie

De [onderzoeksgegevens](proef/LEESMIJ.md) leggen de situatie vóór de startcorrecties vast. In 2.6 en 2.7 waren er 6.530 van 25.614 startregels met minstens twee kwalificatietijden (25,49%). De gekoppelde sessies leverden 6.634 aanvullende regels op, samen 13.164 (51,39%). Bij 62 andere gevallen weken de tijden af. Ook de gekoppelde sessies zijn gefilterd. Onder meer 167 combinaties met minstens 30% onderling verschil gaan niet zomaar de berekening in.

Los van de startcorrecties gaat het om 3.863 vernieuwde duels. De toegelaten start van Felipe Massa in Brazilië 2015 maakt één extra kwalificatievergelijking mogelijk. De diskwalificatie in de race blijft staan. Er resteren 25.612 toegelaten startregels. Door een bevestigde start in Zwitserland voldoet Lance Macklin 1952 nu aan de seizoenstoets. Het aantal toegelaten rijdersseizoenen stijgt van 1.280 naar 1.281. De GOAT-lijst telt 52 coureurs, alle 867 profielen zijn beschikbaar.

De historische proef leverde 526 vergelijkingen met finishmarges. Zonder late neutralisaties blijven er 516 over. Voor 459 hiervan is hetzelfde chassistype bevestigd. Zonder enige bekende neutralisatie resteren 430. Aanvullende signalen uit de wedstrijdcontext voor onder meer teamorders of een onderbreking laten 423 geldige paren over. De ruimere testvariant laat eerdere neutralisaties toe en telt 446 paren. Bij 27 seizoenen scheelt die keuze minstens 0,010 punt. De bron kan onvolledig zijn, zeker bij oudere teamorders of doorrijden met schade.

## Hoe goed is de nieuwe finishmaat?

In de oorspronkelijke proef zonder bovengrens daalde de fout op 913 achtergehouden duels met 14,97%. De website behoudt het maximale gewicht van de oude positiebijdrage. Met deze begrenzing op 1,85 levert dezelfde test de volgende uitkomsten. De fout is de gemiddelde absolute afwijking ten opzichte van het gemeten onderlinge racetempo, in procentpunten. De deelgroepen overlappen.

| Toetsgroep 2014–2025 | Duels | Posities | Begrensde tijd | Minder fout |
|---|---:|---:|---:|---:|
| Alle duels | 913 | 0,27423 | 0,23469 | 14,42% |
| Geen late neutralisatie | 840 | 0,26985 | 0,22487 | 16,67% |
| Wel late neutralisatie | 73 | 0,32466 | 0,34772 | −7,11% |
| Geen bekende neutralisatie | 265 | 0,24652 | 0,17623 | 28,51% |

In de twaalf testjaren neemt de fout zonder late neutralisatie elk jaar af. De eindvolgorde blijft gelijk. De methode verbetert de schatting van de grootte van het tempoverschil. Van de 423 gebruikte historische duels dateren er 418 van vóór 1994. Voor die groep ontbreekt rechtstreekse validatie met vergelijkbare rondetijden. Dat blijft de belangrijkste onzekerheid. Bij ontbrekende of afgekeurde marges geldt de bestaande selectie voor de eindposities.

## Verandert de invloed van één weekend?

Per geldig seizoen laten we elk weekend een keer weg. We houden de autoschatting en de referentieschaal vast en berekenen de maximale verandering van het cijfer. De tabel toont het gemiddelde van die maxima per tijdperk, berekend op alle per versie toegelaten seizoenen.

| Tijdperk | Finishduels met marge | Kwalificatieduels met meerdere sessies | Invloed 2.7 | Invloed 2.8 |
|---|---:|---:|---:|---:|
| 1950–1981 | 267 | 164 | 0,60672 | 0,60646 |
| 1982–1993 | 151 | 983 | 0,50233 | 0,50186 |
| 1994–2005 | 5 | 379 | 0,39459 | 0,39353 |
| 2006–2017 | 0 | 1.292 | 0,28099 | 0,27804 |
| 2018–2026 | 0 | 1.046 | 0,24274 | 0,24114 |

De stabiliteitswinst is klein. Voor de 1.280 gemeenschappelijke seizoenen daalt het gemiddelde van 0,43158 naar 0,43070 punt. De invloed daalt bij 713 seizoenen. Bij de gevoeligste seizoenen stijgt het 95e percentiel van 0,90746 naar 0,91390. Een kort seizoen blijft gevoeliger dan een lang seizoen.

## Voorbeelden met de standaardweging

| Coureur en seizoen | 2.7 | 2.8 | Plaats 2.7 → 2.8 |
|---|---:|---:|---:|
| Ascari 1952 | 9,677 | 9,683 | 11 → 10 |
| Fangio 1957 | 9,530 | 9,542 | 26 → 21 |
| Clark 1963 | 9,723 | 9,720 | 8 → 8 |
| Rindt 1970 | 9,682 | 9,681 | 10 → 11 |
| Schumacher 1994 | 9,797 | 9,802 | 4 → 4 |
| Schumacher 1995 | 9,819 | 9,818 | 3 → 3 |
| Schumacher 2002 | 9,582 | 9,577 | 19 → 19 |
| Alonso 2012 | 9,453 | 9,420 | 35 → 39 |
| Hamilton 2019 | 9,242 | 9,240 | 63 → 60 |
| Verstappen 2020 | 9,648 | 9,618 | 15 → 17 |
| Verstappen 2021 | 9,794 | 9,788 | 5 → 5 |
| Verstappen 2022 | 9,783 | 9,784 | 6 → 6 |
| Verstappen 2023 | 9,862 | 9,863 | 2 → 2 |
| Verstappen 2024 | 9,531 | 9,522 | 25 → 28 |
| Verstappen 2025 | 9,867 | 9,867 | 1 → 1 |

Bij Verstappen 2024 verklaart de nieuwe kwalificatievergelijking de daling. Zijn raceoverwicht blijft zichtbaar. Hij won alle 14 meetellende finishduels met Pérez. Over de beste vijf blijft Verstappen eerste met 9,784 en Schumacher tweede met 9,736. Hamilton en Senna wisselen plaats, met slechts ongeveer één duizendste verschil. Die volgorde is gevoelig voor kleine methodekeuzes.

| Raceprestatie | 2.7 | 2.8 | Plaats 2.7 → 2.8 |
|---|---:|---:|---:|
| Barrichello, Japan 2003 | 9,810 | 9,810 | 280 → 277 |
| Verstappen, Brazilië 2016 | 9,719 | 9,717 | 488 → 485 |
| Verstappen, São Paulo 2024 | 9,949 | 9,949 | 35 → 35 |

Plaatsen worden vóór afronding bepaald. Een kwalificatie kan de schatting van het niveau van een teamgenoot wijzigen en daarmee indirect ook een racescore. De [vergelijkingspagina](https://hound83.github.io/f1-goat/controle28.html) geeft de afzonderlijke wijzigingen voor alle 15.586 beoordeelde raceprestaties, rijdersseizoenen en GOAT-cijfers. Alle wijzigingen gebruiken dezelfde regels voor iedere coureur.

[Broncontrole starts](startcontrole.md) · [Kwalificatie](qual.md) · [Autoschatting](auto.md) · [Weer](weer.md) · [Toetsuitkomsten](controle.json) · [Berekening](compare.mjs)

