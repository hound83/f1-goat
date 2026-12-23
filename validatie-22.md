# Controle van F1 GOAT 2.2

De toets laat telkens een aaneengesloten vijfde van ieder seizoen weg uit de schatting van rijder, team, rondetempo en vorm. Dezelfde uitslagen en finishers worden beoordeeld in beide versies. De kalibratie en modelkeuze zijn ontwikkeld met dit archief. Dit is een retrospectieve controle, geen onafhankelijke voorspelling van toekomstige races.

## De uitslag van de test

Log loss meet hoe klein het model de kans op de echte winnaar maakt. Brier telt de gekwadrateerde kansfouten over alle finishers op. Volgorde is de gemiddelde log loss per beslissende plaats tot en met de voorlaatste, eerst per GP en dan over de GP’s. Voor alle drie geldt dat lager beter is. De laatste kolommen vergelijken de gemiddelde winstkans van de modelfavoriet met het aandeel echt gewonnen races.

| Periode | GP’s | Versie | Log loss | Brier | Volgorde | Kans favoriet | Wint |
|---|---:|---|---:|---:|---:|---:|---:|
| 1950–2026 | 1161 | 2.1 | 1,482 | 0,683 | 1,527 | 36,2% | 47,6% |
| 1950–2026 | 1161 | 2.2 | 1,402 | 0,666 | 1,508 | 46,8% | 46,6% |
| 1950–1981 | 346 | 2.1 | 1,591 | 0,713 | 1,529 | 32,2% | 50,7% |
| 1950–1981 | 346 | 2.2 | 1,503 | 0,689 | 1,511 | 42,4% | 48,4% |
| 1982–2026 | 815 | 2.1 | 1,435 | 0,670 | 1,527 | 37,9% | 46,3% |
| 1982–2026 | 815 | 2.2 | 1,359 | 0,657 | 1,507 | 48,6% | 45,8% |
| 1982–1993 | 191 | 2.1 | 1,335 | 0,653 | 1,417 | 41,0% | 46,6% |
| 1982–1993 | 191 | 2.2 | 1,275 | 0,647 | 1,394 | 51,8% | 46,1% |
| 1994–2005 | 202 | 2.1 | 1,292 | 0,616 | 1,387 | 42,8% | 55,4% |
| 1994–2005 | 202 | 2.2 | 1,202 | 0,596 | 1,370 | 53,5% | 55,4% |
| 2006–2013 | 147 | 2.1 | 1,685 | 0,745 | 1,634 | 30,7% | 35,4% |
| 2006–2013 | 147 | 2.2 | 1,614 | 0,734 | 1,597 | 40,8% | 34,0% |
| 2014–2020 | 138 | 2.1 | 1,399 | 0,675 | 1,555 | 36,5% | 44,2% |
| 2014–2020 | 138 | 2.2 | 1,283 | 0,659 | 1,544 | 48,0% | 43,5% |
| 2021–2026 | 137 | 2.1 | 1,556 | 0,688 | 1,742 | 35,3% | 46,0% |
| 2021–2026 | 137 | 2.2 | 1,510 | 0,677 | 1,735 | 46,0% | 46,0% |
| 2022–2024 | 68 | 2.1 | 1,424 | 0,608 | 1,753 | 38,2% | 63,2% |
| 2022–2024 | 68 | 2.2 | 1,315 | 0,550 | 1,733 | 50,1% | 64,7% |
| 2014–2026 | 275 | 2.1 | 1,477 | 0,682 | 1,648 | 35,9% | 45,1% |
| 2014–2026 | 275 | 2.2 | 1,396 | 0,668 | 1,639 | 47,0% | 44,7% |

## Wie wint bij verwachte dominantie?

De teamfavoriet heeft de grootste totale winstkans. De interne favoriet is de coureur met het grootste aandeel in de kans van het winnende team. De onderlinge test vereist precies twee gefinishte auto’s zonder gedeelde rit. De grensgroepen volgen uit de geschatte kansen, niet uit de werkelijke uitslag.

| Tijdvak | Vergelijking | GP’s | Verwacht | Werkelijk |
|---|---|---:|---:|---:|
| 1950–1981 | Team | 346 | 53,8% | 55,8% |
| 1950–1981 | Team vanaf 60% | 109 | 74,9% | 68,8% |
| 1950–1981 | Rijder binnen team | 150 | 79,5% | 84,0% |
| 1950–1981 | Rijder vanaf 75% | 93 | 89,9% | 92,5% |
| 1982–2013 | Team | 540 | 61,1% | 60,2% |
| 1982–2013 | Team vanaf 60% | 269 | 75,3% | 72,1% |
| 1982–2013 | Rijder binnen team | 371 | 74,5% | 72,2% |
| 1982–2013 | Rijder vanaf 75% | 201 | 84,8% | 85,6% |
| 2014–2026 | Team | 275 | 61,5% | 62,9% |
| 2014–2026 | Team vanaf 60% | 143 | 74,3% | 76,9% |
| 2014–2026 | Rijder binnen team | 243 | 74,9% | 71,6% |
| 2014–2026 | Rijder vanaf 75% | 114 | 88,2% | 88,6% |
| 1982–2026 | Team | 815 | 61,2% | 61,1% |
| 1982–2026 | Team vanaf 60% | 412 | 74,9% | 73,8% |
| 1982–2026 | Rijder binnen team | 614 | 74,7% | 72,0% |
| 1982–2026 | Rijder vanaf 75% | 315 | 86,1% | 86,7% |

## Dezelfde selectie, andere cijfers

De standaardlijst gebruikt de beste vijf losse jaren en 65% race. De rangorde is een uitkomst van deze keuzes. De vijf jaar mogen ook binnen zeven actieve seizoenen vallen in de afzonderlijke controle op het profiel.

| Coureur | 2.1 | 2.2 | Plaats 2.1 | Plaats 2.2 | Jaren in volgorde van score |
|---|---:|---:|---:|---:|---|
| Michael Schumacher | 8,957 | 8,929 | 1 | 1 | 1994, 2000, 1995, 2004, 2001 |
| Max Verstappen | 8,873 | 8,881 | 2 | 2 | 2025, 2023, 2020, 2024, 2021 |
| Jim Clark | 8,574 | 8,590 | 3 | 3 | 1963, 1965, 1964, 1962, 1967 |
| Ayrton Senna | 8,557 | 8,530 | 4 | 4 | 1986, 1993, 1991, 1989, 1985 |
| Stirling Moss | 8,267 | 8,217 | 6 | 5 | 1961, 1959, 1956, 1958, 1957 |
| Juan Manuel Fangio | 8,279 | 8,138 | 5 | 6 | 1957, 1953, 1954, 1955, 1950 |
| Jackie Stewart | 7,980 | 8,032 | 7 | 7 | 1972, 1971, 1969, 1970, 1965 |
| Fernando Alonso | 7,840 | 7,927 | 11 | 8 | 2006, 2012, 2010, 2005, 2013 |
| Alain Prost | 7,850 | 7,898 | 9 | 9 | 1988, 1985, 1990, 1986, 1981 |
| Lewis Hamilton | 7,842 | 7,849 | 10 | 10 | 2014, 2015, 2016, 2018, 2021 |
| Sebastian Vettel | 7,951 | 7,821 | 8 | 11 | 2013, 2011, 2015, 2017, 2012 |
| Graham Hill | 7,466 | 7,418 | 12 | 12 | 1965, 1964, 1962, 1963, 1968 |
| Nico Rosberg | 7,235 | 7,349 | 15 | 13 | 2010, 2016, 2014, 2011, 2013 |
| Nigel Mansell | 7,294 | 7,249 | 14 | 14 | 1992, 1987, 1991, 1990, 1989 |
| Jack Brabham | 7,350 | 7,222 | 13 | 15 | 1960, 1959, 1966, 1967, 1970 |
| James Hunt | 7,090 | 7,205 | 18 | 16 | 1976, 1975, 1977, 1974, 1978 |
| Niki Lauda | 7,207 | 7,148 | 16 | 17 | 1977, 1978, 1982, 1976, 1975 |
| Ronnie Peterson | 7,118 | 7,061 | 17 | 18 | 1971, 1973, 1974, 1972, 1978 |
| Charles Leclerc | 6,975 | 6,990 | 20 | 19 | 2020, 2025, 2024, 2023, 2026 |
| Emerson Fittipaldi | 7,030 | 6,974 | 19 | 20 | 1972, 1974, 1975, 1973, 1971 |
| Kimi Räikkönen | 6,923 | 6,903 | 22 | 21 | 2013, 2009, 2005, 2007, 2006 |
| Nelson Piquet | 6,926 | 6,891 | 21 | 22 | 1983, 1984, 1990, 1985, 1987 |
| Daniel Ricciardo | 6,787 | 6,891 | 25 | 23 | 2016, 2014, 2017, 2018, 2020 |
| Carlos Reutemann | 6,891 | 6,762 | 23 | 24 | 1974, 1980, 1973, 1981, 1978 |
| John Surtees | 6,877 | 6,723 | 24 | 25 | 1966, 1964, 1961, 1963, 1965 |
| Alan Jones | 6,667 | 6,606 | 26 | 26 | 1980, 1979, 1981, 1977, 1976 |
| Keke Rosberg | 6,534 | 6,555 | 27 | 27 | 1984, 1983, 1982, 1985, 1986 |
| Jody Scheckter | 6,485 | 6,512 | 28 | 28 | 1974, 1976, 1979, 1975, 1978 |
| Jenson Button | 6,369 | 6,461 | 30 | 29 | 2011, 2006, 2004, 2005, 2010 |
| Mika Häkkinen | 6,190 | 6,436 | 35 | 30 | 1994, 1998, 1995, 2000, 1996 |
| Lando Norris | 6,219 | 6,434 | 34 | 31 | 2026, 2022, 2024, 2023, 2021 |
| George Russell | 6,353 | 6,401 | 31 | 32 | 2024, 2025, 2022, 2023, 2019 |
| Rubens Barrichello | 6,277 | 6,367 | 33 | 33 | 2003, 2002, 2004, 2000, 1999 |
| Mario Andretti | 6,413 | 6,341 | 29 | 34 | 1978, 1977, 1979, 1976, 1981 |
| Gerhard Berger | 6,335 | 6,298 | 32 | 35 | 1994, 1987, 1992, 1988, 1995 |
| Denny Hulme | 6,130 | 6,090 | 36 | 36 | 1967, 1970, 1972, 1968, 1971 |
| Jacques Laffite | 6,101 | 6,039 | 37 | 37 | 1981, 1979, 1975, 1980, 1985 |
| Damon Hill | 5,991 | 6,029 | 38 | 38 | 1994, 1996, 1993, 1995, 1998 |
| Jacky Ickx | 5,960 | 5,960 | 39 | 39 | 1969, 1971, 1972, 1970, 1973 |
| Mark Webber | 5,832 | 5,884 | 40 | 40 | 2006, 2010, 2005, 2012, 2008 |
| John Watson | 5,785 | 5,842 | 41 | 41 | 1981, 1977, 1983, 1979, 1982 |
| Felipe Massa | 5,722 | 5,820 | 42 | 42 | 2008, 2006, 2007, 2017, 2005 |
| Valtteri Bottas | 5,649 | 5,780 | 45 | 43 | 2014, 2017, 2016, 2015, 2019 |
| Ralf Schumacher | 5,713 | 5,712 | 43 | 44 | 2000, 2004, 1999, 2001, 2006 |
| Riccardo Patrese | 5,673 | 5,695 | 44 | 45 | 1978, 1981, 1989, 1986, 1991 |
| Michele Alboreto | 5,646 | 5,615 | 46 | 46 | 1985, 1982, 1984, 1983, 1986 |
| Juan Pablo Montoya | 5,571 | 5,611 | 47 | 47 | 2003, 2004, 2002, 2005, 2001 |
| Jacques Villeneuve | 5,509 | 5,538 | 48 | 48 | 1997, 2000, 1998, 1996, 2002 |
| David Coulthard | 5,092 | 5,290 | 52 | 49 | 2001, 2000, 1997, 2002, 1995 |
| Clay Regazzoni | 5,154 | 5,238 | 50 | 50 | 1971, 1977, 1972, 1978, 1973 |
| Tony Brooks | 5,122 | 5,238 | 51 | 51 | 1959, 1958, 1957, 1961, 1960 |
| Sergio Pérez | 5,166 | 5,141 | 49 | 52 | 2020, 2022, 2012, 2016, 2013 |
| René Arnoux | 4,772 | 4,916 | 53 | 53 | 1986, 1982, 1983, 1980, 1987 |

## Grenzen van de controle

Dezelfde coureurs en teams keren terug in meerdere jaren. Een seizoen met veel GP’s weegt zwaarder mee in deze tabellen. De periodes overlappen en kunnen niet worden opgeteld. Indianapolis blijft apart. De test gaat over de klassering van echte finishers. Een fictieve vervanger, het aandeel van een coureur in een titel of een GOAT-positie is hiermee niet rechtstreeks gevalideerd. Bekijk ook de uitsplitsingen per tijdvak. Een vooruitgang over het hele archief kan samengaan met achteruitgang in een korter tijdvak.

[Lees de methode en aannames](methode-22.md).
