# Vergelijkbaar racetempo in F1 GOAT 2.7

We gebruiken de rondetijden van twee teamgenoten om hun snelheid te vergelijken. Een meetpunt krijgt minder invloed als slechts één rijder vlak achter een andere auto zit, de banden verschillen of de stints sterk in lengte uiteenlopen.

## Welke gegevens zijn toegevoegd?

De [RaceData-tabellen](https://github.com/TracingInsights/RaceData/tree/main/data) bevatten rondetijden voor 815 GP’s vanaf 1982. Voor 620 GP’s hebben we ook de pitstopgegevens die nodig zijn voor de uitgebreide vergelijking. De vaste bestandsversies staan in [de bronlijst van het eerdere model](../tools/metingen25.mjs).

Daarbovenop zijn de tijdtabellen voor de race uit de jaararchieven van TracingInsights van 2018 tot en met 2026 onderzocht. Van de 196 GP’s in die periode vallen er 195 ook binnen de uitgebreide vergelijking. Spa 2021 levert geen bruikbare race onder groene vlag op.

We hebben **213.768 van de 216.358 regels** in deze 195 aanvullende sessietabellen gekoppeld aan een auto, ronde en tijd tot op de milliseconde, inclusief een herkenbaar bandentype en positieve bandenleeftijd. Pas na die koppeling volgen de gebruikelijke filters op pitstops, neutralisaties en vergelijkbaarheid. Het aantal gebruikte duels ligt dus lager. De tijdtabellen kunnen op dezelfde oorspronkelijke tijdwaarneming berusten.

- [Bestandsversies en aantal gekoppelde ronden per GP](pace-sources.json). De sleutel is jaar en ronde. De vier velden zijn de naam van de GP-map, het Git-object, het aantal geslaagde koppelingen en het aantal bronregels.
- [Voorbeeld van een sessietabel](https://github.com/TracingInsights/2024/blob/main/Abu%20Dhabi%20Grand%20Prix/Race/session_laptimes.json).
- De bronnen blijven bij de oorspronkelijke rechthebbenden. Het gepubliceerde [overzicht](../docs/paceRows27.mjs) bevat uitsluitend afgeleide metingen.

## Welke ronden wegen mee?

Eerst handhaven we de selectie van 2.6. Een vergelijking vereist minstens acht gezamenlijke bruikbare ronden. We verwijderen onder meer in- en uitrijronden, de eerste twee ronden, neutralisaties en extreme tijden. Bij een gedeeltelijke vergelijking vóór schade of uitval gelden dezelfde grenzen als in 2.6. Een meting mag nooit doorlopen tot na de gekozen afkapronde.

Per overgebleven ronde berekenen we het verschil als `200 × (tijd B − tijd A) / (tijd B + tijd A)`. Een positieve waarde betekent dat A sneller was. Het gewicht begint bij één.

1. Bij een ander bandentype of meer dan zeven ronden verschil in bandenleeftijd halveert het gewicht. Als een van beide bandengegevens ontbreekt, vergelijken we het aantal ronden sinds de laatste geregistreerde stop, met dezelfde grens van zeven. Een stop hoeft geen bandenwissel te betekenen.
2. Bij een drukke baan voor slechts één van de twee rijders halveert het gewicht opnieuw. We leiden dit af uit het tijdverschil bij de **start** van de ronde met de dichtstbijzijnde auto ervoor op hetzelfde rondenummer. De grens is 1,5 seconde. Bij ontbrekende tussentijden trekken we geen conclusie. Een achterblijver op een ander rondenummer blijft buiten beeld. Deze benadering bewijst geen tijdverlies.
3. Het onderlinge tempo is de gewogen mediaan. Beide rijders krijgen dezelfde ronden en gewichten, met tegengesteld teken voor hun verschil. Bij een exacte helft nemen we het gemiddelde van de twee aangrenzende waarden.

De grenswaarden zijn modelkeuzes. In 2.7 verandert alleen de weging van het **onderlinge** tijdsverschil. Voor tempo tegenover het hele veld gelden de eerdere filters, aangevuld met de controle op onvolledige reeksen. Strategie, brandstof en bandenmanagement worden niet volledig gereconstrueerd.

Een ontbrekend eerder duo kan alleen worden aangevuld als beide geldige finishers dezelfde inschrijver hebben, geen andere koppeling bestaat en alle behouden ronden van beide rijders overeenkomen met de aanvullende tijdtabel. Hierdoor komen er drie duels bij tussen Bearman en Câmara in 2026, met 57, 45 en 46 gemeenschappelijke ronden.

## Controle op onvolledige reeksen

We vergelijken het grootste rondenummer met de afstand van de winnaar en het aantal unieke geldige tijden per rijder met zijn eigen afgelegde afstand. Als minder dan 90% van de ronden beschikbaar is, vervallen de volledige tempometing en de opmars voor die rijder. Een geldig finishduel blijft mogelijk. Een afzonderlijk geverifieerd eerder gedeelte kan wel bruikbaar zijn.

- In Zuid-Afrika 1985 eindigt de reeks bij 40 van 75 ronden. Het veldtempo vervalt voor de hele GP. De [snelste ronde](https://www.formula1.com/en/results/1985/races/496/south-africa/fastest-laps) werd in ronde 74 gereden.
- In China 2014 bevat het bestand 56 ronden bij een [officiële afstand van 54](https://www.autosport.com/f1/news/chinese-gp-chequered-flag-error-means-race-declared-on-lap-54-4472192/4472192/). De nieuwe onderlinge vergelijking stopt bij de officiële afstand. Oudere samenvattingen van veldtempo en opmars vervallen omdat ze de extra ronden kunnen bevatten.

De controle detecteert een afwijking in 32 GP’s. Dit omvat ook rijders die al waren uitgevallen en daardoor geen volledig racecijfer kregen. De controle garandeert geen volledige reconstructie van ieder meetpunt.

## Geleidelijke afvlakking

Om een extreme waarneming te begrenzen gebruiken we een vloeiende functie. Tot een absolute waarde `a` blijft de waarde onveranderd. Daarboven wordt de absolute waarde `a + b × d / (b + d)`, met `d = |x| − a`. Het teken blijft behouden. Deze functie blijft stijgen, ook bij grote verschillen.

Voor het tijdsverschil gedeeld door de referentiemediaan van de voorgaande drie seizoenen geldt `a = 1,75` en `b = 1,25`. De bestaande factor 0,701659 blijft behouden. Na de inschatting van de teamgenoot vlakken we het totale tijdsduel nog af met `a = 1,85` en `b = 0,5`. Voor een zuiver finishduel blijven de bestaande grenzen gelden.

## Controle op andere races

De vergelijkingsgroep is vastgezet met de [selectie uit versie 2.6](https://github.com/hound83/f1-goat/tree/c01f19afb746d56a1c1906885d227d527dab0117). Binnen één seizoen vergelijken we het gemeten verschil met de gewone mediaan bij het volgende bruikbare finishduel van precies hetzelfde tweetal. Dit hoeft niet de eerstvolgende GP te zijn. Bij een gelijke tijd telt een halve treffer. Beide varianten gebruikten alleen geclassificeerde ronden.

| Periode | Opeenvolgende duels | Zelfde snelste, oud | Gewogen | Absolute fout oud | Gewogen |
|---|---:|---:|---:|---:|---:|
| 1994–2013 | 1.481 | 61,04% | 61,44% | 0,61854 | 0,60958 |
| 2014–2025 | 1.605 | 60,56% | 61,59% | 0,47397 | 0,46583 |

De absolute fout staat in procentpunten. De overeenkomst met de **finishvolgorde van de huidige race** daalt in 2014–2025 van 76,61% naar 76,07%. De correctie helpt hier dus vooral bij de herhaalbaarheid. Er is geen bewijs dat elk afzonderlijk duel nu beter is beoordeeld.

Voor de afvlakking houden we de nieuwe gewogen mediaan vast. We gebruiken als controle een logistische omzetting van alleen de geschaalde tempoverschillen naar een kans op de snelste tijd in het volgende bruikbare duel. In 2014–2025 daalt de gemiddelde kwadratische fout van 0,23806 met de oude harde grens naar 0,23738 met de nieuwe afvlakking. De winst is klein. Dit is een vergelijking binnen de historische steekproef, zonder garantie voor andere perioden. Duels van hetzelfde tweetal zijn onderling afhankelijk.

## Zelf controleren

Voer `node research27/pace-test.mjs` uit vanuit de projectmap. De test controleert de aangeleverde tabellen, de afvlakking, de symmetrie van beide rijders, de afkapronde en de immutabiliteit van de oorspronkelijke metingen.

Voor een volledige herbouw staan de vijf genoemde RaceData-bestanden in één map. De aanvullende sessies staan onder `<sessies>/<jaar>/<GP-map>/Race/session_laptimes.json`. Gebruik de bestandsversies uit de bronlijsten.

```sh
node tools/pace27.mjs <CSV-map> <sessies> --check
node research27/pace-test.mjs <CSV-map> <sessies> <map-met-versie-2.6> --check
```

Zonder `--check` schrijft het eerste commando de tabel met afgeleide metingen opnieuw. De tweede test leest een aparte kopie van versie 2.6 en bepaalt de vergelijkingsgroep opnieuw.
