# Het WK zonder de andere rijder

De proef stelt een beperkte vraag. Als we één coureur uit alle uitslagen van dat jaar schrappen, wie schuift er op en wie profiteert daarvan? De feitelijke volgorde van alle andere auto's, alle uitval en alle straffen blijven staan. Er verschijnt geen vervanger. Andere bandenkeuzes, teamorders of gevechten zijn dus niet gesimuleerd. De uitkomsten veranderen de GOAT-score niet.

## Twee kanten van dezelfde vergelijking

Voor elke coureur kiezen we de constructeur waarvoor die het vaakst in de GP-uitslag voorkomt. Binnen die constructeur nemen we de andere rijder met de meeste gezamenlijke inschrijvingen. Bij een gelijke stand gaat de voorkeur naar de coureur met meer WK-punten. Vooral in oudere seizoenen kan één constructeur meerdere teams en chassis omvatten.

Voor beide vergelijkingen gebruiken we dezelfde rivaal, de best geklasseerde andere coureur met een andere hoofdconstructeur in de oorspronkelijke eindstand. De rivaal krijgt bij iedere proef zelf ook de punten van de opgeschoven plaatsen. Het verschil wordt tevens uitgedrukt als percentage van het theoretische maximum voor dat seizoen, inclusief beschikbare bonus- en sprintpunten en met toepassing van schrapresultaten.

De werkelijke WK-stand komt uit de laatste ronde in `driver_standings.csv`. Een gesimuleerde plaats telt de strikt hogere puntentotalen. Bij gelijke scores toont de site een gedeelde positie zonder een nieuwe tiebreak te construeren. Een diskwalificatie uit het hele kampioenschap blijft gelden. Als geen geschikte tweede rijder beschikbaar is, verschijnt alleen de werkelijke stand.

## Rekenregels

- Alle 77 seizoenen van 1950 tot en met 2026 gebruiken de historische puntenschaal en kalender, inclusief de Indianapolis 500 in de jaren waarin die meetelde voor het WK. Het racemodel kan Indianapolis apart behandelen.
- Tot en met 1990 tellen de beste resultaten mee volgens de limiet van het seizoen. Van 1967 tot en met 1980 zijn er twee aparte delen. Voor iedere proef wordt opnieuw bepaald welke resultaten vervallen.
- De halve punten in Spanje en Oostenrijk 1975, Monaco 1984, Australië 1991, Maleisië 2009 en België 2021 en de dubbele punten voor Abu Dhabi 2014 blijven van toepassing.
- De bonus voor de snelste ronde van 2019 tot en met 2024 gaat naar de snelste overgebleven rijder als die na doorschuiven in de top tien staat. België 2021 blijft zonder bonus. Sprintuitslagen vanaf 2021 verschuiven apart volgens hun eigen puntenschaal.
- Bij een gedeelde finishpositie of een coureur met meerdere geklasseerde auto's blijft de volledige GP ongewijzigd. De oude snelsterondebonussen vóór 1960 worden niet opnieuw verdeeld. In Monaco 1956 kon Fangio voor twee geklasseerde auto's punten krijgen. De WK-berekening telt zijn hogere resultaat en de snelste ronde zoals in de vastgelegde eindstand.
- De autoverwachting in het paneel gebruikt vanaf 1961 alleen bevestigde finishes met referentiegegevens. We tellen de winstkansen van een gemiddelde rijder in dat materiaal bij elkaar op. Een waarde van 3,4 is een verwachting over die races. De vergelijking in gewone GP-punten gebruikt aan beide kanten de standaardpuntenschaal van dat jaar, zonder bonussen, sprints, schrapresultaten of vermenigvuldiging. Een coureur met tien finishes heeft dus een andere steekproef dan een teamgenoot met twintig. Deze berekening gebruikt geen fictieve finish voor een uitvaller.

## Controle

`python tools/wk.py` haalt vijf bestanden uit de [vastgelegde versie van TracingInsights / RaceData](https://github.com/TracingInsights/RaceData/tree/e3dc87c4862e1cfeb2fbfec758233484defd3bc3/data), verifieert de inhoud met SHA-256 en schrijft `docs/wk-data.mjs`. Gebruik `python tools/wk.py --csv PAD` voor een lokale bronmap. De generator controleert de oorspronkelijke totalen per rijder en per seizoen, met een tolerantie van 0,015 punt voor historische breuken. Hij controleert ook de volgende uitkomsten in beide richtingen.

| Seizoen | Overgebleven rijder | Rivaal | Punten | Verschil |
| --- | --- | --- | ---: | ---: |
| 2016 | Rosberg | Ricciardo | 433–303 | +130 |
| 2016 | Hamilton | Ricciardo | 417–306 | +111 |
| 2019 | Hamilton | Verstappen | 443–313 | +130 |
| 2019 | Bottas | Verstappen | 390–327 | +63 |
| 2023 | Verstappen | Hamilton | 591–263 | +328 |
| 2023 | Pérez | Hamilton | 353–298 | +55 |

Historische toelichting staat bij [RaceFans](https://www.racefans.net/2009/12/22/every-formula-1-points-system-1950-2010/), [de tabel met puntentellingen](https://en.wikipedia.org/wiki/List_of_Formula_One_points_systems) en [Monaco 1956](https://fr.wikipedia.org/wiki/Grand_Prix_automobile_de_Monaco_1956). Zie [bronnen en licenties](bronnen.md). De afgeleide gegevens zijn beschikbaar onder [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

