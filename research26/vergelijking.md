# Wat verandert er aan de uitslag in 2.6?

[Seizoenen op de site](https://hound83.github.io/f1-goat/?v=2.6#seizoenen) · [Berekening stap voor stap](../docs/methode-26.md) · [Bronversie 2.5](https://github.com/hound83/f1-goat/tree/28d935b0552b05608128fe48239df47680338c9c)

Het grootste meetbare voordeel is de betere schatting van de teamgenoot. Het belangrijkste voorbehoud is dat juist deze correctie ook bij één coureur veel verschil kan maken. Bij Verstappen 2024 scheelt het tien plaatsen. De tabel gebruikt alle tijden en de standaardweging van 75% race en 25% kwalificatie. De cijferschaal is veranderd, dus vergelijken we vooral de posities.

| Coureur en jaar | Plek 2.5 | Plek 2.6 | Cijfer 2.6 | Bereik bij weglaten van één weekend |
|---|---:|---:|---:|---:|
| Verstappen 2025 | 2 | 1 | 9,87 | 1–2 |
| Verstappen 2023 | 1 | 2 | 9,86 | 1–2 |
| Schumacher 1995 | 6 | 3 | 9,81 | 3–4 |
| Schumacher 1994 | 3 | 4 | 9,80 | 3–6 |
| Verstappen 2021 | 4 | 5 | 9,78 | 5–6 |
| Verstappen 2022 | 5 | 6 | 9,77 | 4–7 |
| Ascari 1952 | 12 | 9 | 9,71 | 12–15 |
| Rindt 1970 | 11 | 12 | 9,67 | 11–21 |
| Verstappen 2020 | 10 | 14 | 9,66 | 11–16 |
| Fangio 1957 | 16 | 18 | 9,58 | 17–35 |
| Verstappen 2024 | 13 | 23 | 9,54 | 16–32 |
| Alonso 2012 | 47 | 34 | 9,45 | 31–43 |
| Senna 1988 | 56 | 43 | 9,36 | 31–56 |
| Hamilton 2019 | 75 | 54 | 9,26 | 46–74 |

Het bereik varieert alleen het seizoen van de gekozen coureur. Een kort seizoen kan bij elke weglating lager eindigen, omdat de bewijskracht ook afneemt. Ascari is daarvan een voorbeeld. De oorspronkelijke score hoeft dus niet binnen het bereik te liggen.

## Verstappen 2023, 2024 en 2025

**2023 heeft het hoogste racecijfer van de drie** met 9,90. In 2025 is dat 9,86. De kwalificatie is in 2025 sterker volgens het model, 9,89 tegen 9,67 in 2023. De onderliggende waarden worden vóór omzetting gecombineerd. Uiteindelijk bedraagt het verschil 0,006 punt. Beide jaren kunnen eerste of tweede worden als er een enkel weekend wegvalt.

**2024 telt 14 gewonnen finishduels uit 14.** De gemelde vloerschade in Miami sluit het volledige tempoduel uit. Eerdere ronden in Oostenrijk, Azerbeidzjan en Qatar zijn afzonderlijk beschikbaar. Bij Oostenrijk telt het tijdverschil voor Verstappen alleen als informatie omdat zijn eigen race door contact werd verstoord. In Bakoe was Pérez over de 41 behouden ronden sneller. In Qatar was Verstappen over de 30 behouden ronden sneller. Het tijdsverschil in het profiel en de telling van gewonnen finishes hebben dus een andere noemer.

De nieuwe ervaringscurve brengt de schatting van Pérez op basis van andere teamgenoten in 2024 van +0,283 naar −0,036 interne eenheden, dicht bij het midden. Hetzelfde experiment brengt Albon 2020 van +0,485 naar +0,349. Dit zijn veranderingen binnen de 2.6-selectie. Deze getallen drukken de modelinschatting uit en bewijzen geen individuele vormdaling. De curve kan in specifieke gevallen de fase van iemands loopbaan verkeerd inschatten.

| Eén wijziging tegelijk uitzetten | Verstappen 2024 | Alonso 2012 | Hamilton 2019 |
|---|---:|---:|---:|
| Volledige 2.6 | 23 | 34 | 54 |
| Zonder ervaringscurve | 13 | 46 | 71 |
| Zonder historische correctie | 24 | 34 | 55 |
| Gewone racegemiddelden | 19 | 31 | 53 |

Deze verschillen zijn niet optelbaar. Ook de andere seizoenen bewegen. De correctie voor de loopbaanfase verandert de beoordeling van het teamduel en de kwalificatie. De autoschatting en de deelnemers blijven bij deze afzonderlijke proeven gelijk.

## Vier controles

### 1. Teamgenoten

In een retrospectieve toets halen we alle directe confrontaties van twee coureurs uit de niveauschatting. Wie komt volgens hun andere teamgenoten als sterkste uit de bus? We vergelijken twee versies op precies dezelfde meetbare duels. Zowel de oude als de nieuwe aanpak kan latere seizoenen gebruiken. Dat is een terugblik, geen voorspelling voorafgaand aan de GP.

| Toets 2005–2025 | Aantal duels | Zonder curve | Met curve | Brier-score zonder → met |
|---|---:|---:|---:|---:|
| Race | 2.489 | 56,69% | 61,83% | 0,23771 → 0,23062 |
| Kwalificatie | 3.690 | 58,37% | 62,55% | 0,23409 → 0,22722 |

De Brier-score is de gemiddelde gekwadrateerde fout bij dezelfde omzetting naar een kans. Lager is beter. De 2.489 races betreffen 146 verschillende koppels. Duels van hetzelfde tweetal zijn onderling afhankelijk. Voor 374 andere raceduelen en 554 kwalificatieduels ontbreekt voldoende onafhankelijke informatie. In de eerdere vergelijkingsperiode 1996–2004 daalt de kwalificatietrefkans iets, van 68,28 naar 67,94%, terwijl de Brier-score verbetert. De toets meet de kwaliteit van één onderdeel. Hij bewijst de precieze historische rang van een coureur niet.

### 2. Eerdere ronden en broncontrole

In het archief zijn 419 extra tijdvergelijkingen gereconstrueerd. Bij 386 is er een beoordeelbare finisher bij wie dit duel meetelt. De overige 33 verschijnen alleen als informatie. Bij een controle met 3.645 volledige duels was in 66,4% van de gevallen dezelfde rijder sneller in de eerste en tweede helft. Dat is een toets op herhaalbaarheid. Een onopgemerkt technisch probleem kan de vroege ronden nog steeds hebben beïnvloed.

De nieuwe versie bevat 63 [aanvullende gebeurtenissen](../docs/incidents26.mjs), 18 bevindingen uit [tien opeenvolgende edities van Monaco](early.md) en vijf [extra kwalificatienotities](qualifying.json). Een toevoeging kan een eerder vastgelegd incident verfijnen. De extra controle in Zandvoort 2022 omvat beide Mercedessen en Tsunoda. In Canada 2023 verloor Gasly zijn laatste poging in Q1. Een tussentijdse hindering waarna een coureur alsnog ongestoord kon kwalificeren leidt niet automatisch tot uitsluiting. We hebben een verstoring met bron voor 97 kwalificatievermeldingen. Van 25 uitvalbeurten is eigen schuld onderbouwd. Het archief telt veel meer ongevallen. Onbekende schuld geeft geen aftrek.

### 3. Historische dekking en invloed van uitschieters

Voor de proef met beperkte gegevens hebben we in recente races de aanvullende metingen afgeschermd. Op 3.548 individuele prestaties met een bruikbaar duel uit 1994–2013 pasten we een lineair verband toe. Op de 3.506 vergelijkbare prestaties uit 2014–2025 vergeleken we de uitkomst met de volledige racewaarde. De onderstaande gemiddelde absolute fouten zijn in interne race-eenheden.

| Beschikbare vergelijking | Basis | Halve correctie |
|---|---:|---:|
| Finishduel zonder tempo of opmars | 0,2578 | 0,2468 |
| Finishduel met tempo, zonder opmars | 0,1601 | 0,1511 |

Zonder duel bevestigde de controle geen consistente winst. Daar blijft de basiswaarde gelden. Bij de sterkste veldresultaten zonder tempo verslechterde de gemiddelde absolute fout licht van 0,2537 naar 0,2565. De kalibratie kan niet alle verschillen tussen tijdperken opheffen. Ze raakt 3.513 individuele metingen. Er is geen vaste bonus voor een kalenderjaar.

Bij de robuuste racegemiddelden daalt de gemiddelde maximale invloed van één weekend op het ruwe seizoensgemiddelde in 2014–2025 van 0,07360 naar 0,06644, ongeveer 9,7%. De gemiddelde absolute fout bij het schatten van de volgende gemeten race uit de eerdere races van het seizoen stijgt heel licht van 0,46660 naar 0,46678. De keuze is gericht op stabiliteit. Voor kwalificaties behouden we het gewone gemiddelde. Bij deze proef liggen de onderliggende autoschattingen en de oorspronkelijke toelating vast.

### 4. Schaal en bediening

Bij het verzetten van het racegewicht van 75% naar 76% schoven in 2.5 nog 259 seizoenen ten minste tien plaatsen. Nu zijn dat er 48. De grootste verschuiving is 18 plaatsen in plaats van 67. De technische breuk op exact 75% is weg. Kleine verschillen tussen dicht bij elkaar liggende seizoenen kunnen nog verschuivingen geven.

De site bevat 867 profielen, 1.326 geklasseerde seizoenen en 15.591 afzonderlijke racecijfers buiten de Indianapolis 500. De 1.172 GP-pagina’s bevatten ook de 11 Indy-edities. Alle tests zijn vanuit de [projectmap](../README.md) te draaien.

[Vergelijking met 2.5](compare.mjs) · [Eén wijziging tegelijk](../tests/scale26.mjs) · [Teamgenoten](peers.mjs) · [Historische dekking](history.mjs) · [Robuust gemiddelde](robust.mjs) · [Rondeselectie](../tools/partials26.mjs)
