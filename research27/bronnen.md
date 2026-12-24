# Wat is onderzocht in 2.7?

[Zoek een seizoen of wedstrijd op](https://hound83.github.io/f1-goat/bronnen27.html) · [Gevolgen voor de scores](vergelijking.md) · [Methode](../docs/methode-27.md)

Deze inventarisatie van 24 december 2026 omvat de Engelse Wikipedia-pagina's van alle 77 WK-seizoenen en 1.172 wedstrijden van 1950 tot en met 2026. De elf Indianapolis 500-edities staan in de inventaris. Voor de F1-ranglijsten blijven 1.161 GP’s over.

**Van 30.479 aangetroffen vermeldingen leverden 5.803 rechtstreeks tekst op en bij 8.968 vonden we leesbare tekst via een mogelijke titelmatch. Voor 15.708 vermeldingen blijft de tekst onbevestigd of ontbreekt hij.** De bronbrowser toont de status en verwijst naar de betreffende artikelversie. Het gaat om een geautomatiseerde inventarisatie met gerichte inhoudelijke controle. Het zou onjuist zijn om alle achterliggende publicaties als gelezen te tellen.

| Type artikel | Pagina’s | Vermeldingen | Direct | Titelmatch | Open |
|---|---:|---:|---:|---:|---:|
| Seizoen | 77 | 5.343 | 0 | 2.089 | 3.254 |
| Wedstrijd | 1.172 | 25.136 | 5.803 | 6.879 | 12.454 |

## Wat betekenen de statussen?

We hebben de beschikbare tekstregels van de artikelen uitgelezen. Voor verwijzingen gebruiken we genummerde regels en opsommingen in onder meer References, Notes, Bibliography, Further reading en External links. Een regel kan meerdere links bevatten, zoals een origineel en een archiefkopie. Dubbelen tellen bij elk artikel opnieuw mee. Ook boeken, toelichtingen en enkele regels zonder zelfstandige online bron staan ertussen. Links in de lopende tekst buiten de bronrubrieken, andere talen en verwijzingen van de aangehaalde publicaties zelf blijven buiten de telling.

- **Direct** betekent dat de gekoppelde pagina of een gekoppelde archiefkopie ten minste drie niet-lege tekstregels teruggaf zonder herkenbare foutmelding. Bij 69 vermeldingen kwam slechts een deel van de door de lezer gemelde regels terug. Ook een volledig teruggegeven weergave kan ingekort zijn of alleen navigatie bevatten.
- **Titelmatch** betekent dat zoeken met de uitgelezen titel een overeenkomstige zoekresultaattitel en leesbare tekst opleverde. Bij 1.628 vermeldingen ging het om een fragment. Een titel kan op meerdere sites voorkomen. Vooral bij korte titels, tabellen en herdrukken kan dit een andere publicatie zijn. De uitlezing van de seizoenartikelen gaf in de betreffende rubrieken geen direct volgbare bronlinks terug. Daarom staan er voor deze artikelen uitsluitend titelmatches en open vermeldingen.
- **Open** omvat 2.976 vermeldingen met een niet bruikbare directe link zonder leesbaar alternatief, 12.589 zonder leesbare titelmatch en 143 met onvoldoende zoekgegevens. Hieruit volgt niet dat de oorspronkelijke bron onbereikbaar is voor een lezer met andere toegang.
- In de browser verwijst de jaar- of GP-link naar de gecontroleerde Wikipedia-revisie. Bij bekende sport- en archiefwebsites tonen we waar mogelijk ook de bronlink zelf. Bij andere adressen blijft alleen de hostnaam staan. De links in het artikel blijven leidend. Sommige onderzoeken werden gedaan met een andere taalversie van een afzonderlijk wedstrijdverslag.

## Hoe kwamen we van verslag naar meting?

Voor iedere GP zijn race- en kwalificatiepassages afzonderlijk doorzocht. We combineerden naamsvermeldingen met de uitslag en trefwoorden voor schade, uitval, technisch falen, teamorders en afgebroken kwalificatiepogingen. De automatische selectie herkende bij 967 artikelen mogelijke racepassages en bij 453 kwalificatiepassages. Alleen een kop of tabel is soms te weinig. De controle leverde 4.357 combinaties van een rijder en een wedstrijd met ten minste één tekstsignaal op. Hierbij zitten ook toevallige naamsvermeldingen. Een tekstsignaal geeft nooit zelfstandig een score of aftrek.

De nieuwe gerichte controle op uitval omvatte 107 oudere en 42 modernere gevallen. We legden de toedracht naast een aanvullende bron. Een tweede website kan op dezelfde oorspronkelijke beschrijving teruggaan.

| Onderzoek | Fout onderbouwd | Onzeker | Tegenspraak |
|---|---:|---:|---:|
| [1954–2004](old-check.json) | 28 | 72 | 7 |
| [Vanaf 2005](modern-check.json) | 27 | 12 | 3 |
| Samen | 55 | 84 | 10 |

Alle 94 onzekere of tegengesproken gevallen blijven zonder nieuwe schuldaftrek. Zo beschrijft [Motor Sport](https://www.motorsportmagazine.com/archive/article/march-1995/54/one-race-wonder/) dat de transmissie van Hermann Lang blokkeerde in Duitsland 1954. Een spin alleen vertelt weinig over de oorzaak. Buiten deze eerste selectie leverden de [verklaringen van Hamilton en Dennis na China 2007](https://www.grandprix.com/races/chinese-gp-2007-sunday-team-quotes.html) nog een erkende fout bij de ingang van de pits op.

Het [historische register](oldfacts.json) en de [verdere aanvullingen](facts.json) bevatten samen 201 observaties, ook over schade tijdens doorrijden, contact, teamorders en kwalificaties. Een registratie is geen garantie dat er nog een bruikbaar duel, een racecijfer of een nieuwe aftrek uit volgt. Vooral schade bij finishers is onvolledig gedocumenteerd. De voorbereiding van 2.7 omvat geen tweede inhoudelijke lezing van alle al in oudere versies verwerkte bronnen.

## Welke gegevens kwamen erbij?

- **637 aanvullende links bij 392 wedstrijden** ontsluiten onder andere eerder gevonden verslagen van Motor Sport en Formula One History, naast de bestaande verwijzingen. Deze links kunnen eerder in het project gebruikt zijn. Een losse bron bevat soms slechts uitslagen of een kort overzicht.
- **[Historische doorkomsten](history.md)** zijn er nu bij alle 346 F1-races vóór 1982. Voor 345 bestrijkt de leiderstabel de hele afstand. Drie tabellen geven uitsluitend de leider. De 22.912 waargenomen ronden tonen 880 leiderswisselingen tussen doorkomsten. Een doorkomst is geen tijdmeting.
- **[Rondetijden en strategie](pace.md)**. De basis bevat tijdreeksen voor 815 GP's vanaf 1982. Voor 195 recente wedstrijden is bij 213.768 ronden de tijd op de milliseconde gekoppeld aan bandentype en bandenleeftijd. Dit verrijkt bestaande metingen, met mogelijke overlap in de oorspronkelijke tijdwaarneming. Het aantal GP’s met tijden blijft 815. De [dekkingslijst](pace-sources.json) geeft de koppelingen per race.
- **[Inschrijvers](entrants.md)** komen uit 77 seizoensbestanden en 758 aanvullende inschrijflijsten. Het chassistype is bekend voor 25.046 van de 25.614 startregels, inclusief afzonderlijke vermeldingen bij gedeelde auto's.

## Controle van de wedstrijdafstand

Bij de vier in 2.6 gesignaleerde verschillen geeft de F1-website een andere afstand dan de uitslag in het archief. De tabellen van STATS F1 en de wedstrijdartikelen komen hier met het archief overeen. We hebben de bestaande classificaties behouden.

| Wedstrijd | Formula 1 | STATS F1 en deze versie |
|---|---:|---:|
| Spanje 1989 | [72](https://www.formula1.com/es-ES/results/1989/races/556/spain/race-result) | [73](https://www.statsf1.com/en/1989/espagne/classement.aspx) |
| Australië 1992 | [82](https://www.formula1.com/en/results/1992/races/589/australia/race-result) | [81](https://www.statsf1.com/en/1992/australie/classement.aspx) |
| Argentinië 1995 | [71](https://www.formula1.com/en/results/1995/races/622/argentina/race-result) | [72](https://www.statsf1.com/en/1995/argentine/classement.aspx) |
| Canada 1995 | [69](https://www.formula1.com/fr-FR/results/1995/races/626/canada/race-result) | [68](https://www.statsf1.com/en/1995/canada/classement.aspx) |

[Canada 1995](https://en.wikipedia.org/wiki/1995_Canadian_Grand_Prix) illustreert het verschil tussen gereden en geklasseerde afstand. Na de finish betraden toeschouwers de baan. De uitslag werd teruggezet naar de vorige doorkomst.

## Controle per seizoen

Elke rij omvat het seizoensartikel en alle wedstrijdartikelen van dat jaar. Klik op een jaar om door te gaan naar de afzonderlijke verwijzingen.

| Jaar | Wedstrijden | Vermeldingen | Direct | Titelmatch | Open |
|---|---:|---:|---:|---:|---:|
| [2026](https://hound83.github.io/f1-goat/bronnen27.html#2026) | 23 | 1321 | 183 | 693 | 445 |
| [2025](https://hound83.github.io/f1-goat/bronnen27.html#2025) | 24 | 970 | 334 | 275 | 361 |
| [2024](https://hound83.github.io/f1-goat/bronnen27.html#2024) | 24 | 1042 | 372 | 299 | 371 |
| [2023](https://hound83.github.io/f1-goat/bronnen27.html#2023) | 22 | 1033 | 272 | 411 | 350 |
| [2022](https://hound83.github.io/f1-goat/bronnen27.html#2022) | 22 | 1200 | 257 | 536 | 407 |
| [2021](https://hound83.github.io/f1-goat/bronnen27.html#2021) | 22 | 1774 | 142 | 886 | 746 |
| [2020](https://hound83.github.io/f1-goat/bronnen27.html#2020) | 17 | 976 | 171 | 415 | 390 |
| [2019](https://hound83.github.io/f1-goat/bronnen27.html#2019) | 21 | 653 | 333 | 126 | 194 |
| [2018](https://hound83.github.io/f1-goat/bronnen27.html#2018) | 21 | 633 | 238 | 156 | 239 |
| [2017](https://hound83.github.io/f1-goat/bronnen27.html#2017) | 20 | 462 | 148 | 110 | 204 |
| [2016](https://hound83.github.io/f1-goat/bronnen27.html#2016) | 21 | 784 | 123 | 272 | 389 |
| [2015](https://hound83.github.io/f1-goat/bronnen27.html#2015) | 19 | 1071 | 129 | 376 | 566 |
| [2014](https://hound83.github.io/f1-goat/bronnen27.html#2014) | 19 | 1088 | 41 | 386 | 661 |
| [2013](https://hound83.github.io/f1-goat/bronnen27.html#2013) | 19 | 576 | 80 | 151 | 345 |
| [2012](https://hound83.github.io/f1-goat/bronnen27.html#2012) | 20 | 983 | 93 | 291 | 599 |
| [2011](https://hound83.github.io/f1-goat/bronnen27.html#2011) | 19 | 627 | 106 | 147 | 374 |
| [2010](https://hound83.github.io/f1-goat/bronnen27.html#2010) | 19 | 895 | 57 | 252 | 586 |
| [2009](https://hound83.github.io/f1-goat/bronnen27.html#2009) | 17 | 598 | 83 | 128 | 387 |
| [2008](https://hound83.github.io/f1-goat/bronnen27.html#2008) | 18 | 901 | 59 | 326 | 516 |
| [2007](https://hound83.github.io/f1-goat/bronnen27.html#2007) | 17 | 512 | 74 | 96 | 342 |
| [2006](https://hound83.github.io/f1-goat/bronnen27.html#2006) | 18 | 291 | 70 | 22 | 199 |
| [2005](https://hound83.github.io/f1-goat/bronnen27.html#2005) | 19 | 277 | 82 | 46 | 149 |
| [2004](https://hound83.github.io/f1-goat/bronnen27.html#2004) | 18 | 309 | 123 | 44 | 142 |
| [2003](https://hound83.github.io/f1-goat/bronnen27.html#2003) | 16 | 775 | 149 | 192 | 434 |
| [2002](https://hound83.github.io/f1-goat/bronnen27.html#2002) | 17 | 1660 | 0 | 480 | 1180 |
| [2001](https://hound83.github.io/f1-goat/bronnen27.html#2001) | 17 | 1507 | 0 | 424 | 1083 |
| [2000](https://hound83.github.io/f1-goat/bronnen27.html#2000) | 17 | 1403 | 0 | 373 | 1030 |
| [1999](https://hound83.github.io/f1-goat/bronnen27.html#1999) | 16 | 193 | 103 | 27 | 63 |
| [1998](https://hound83.github.io/f1-goat/bronnen27.html#1998) | 16 | 197 | 78 | 29 | 90 |
| [1997](https://hound83.github.io/f1-goat/bronnen27.html#1997) | 17 | 204 | 64 | 49 | 91 |
| [1996](https://hound83.github.io/f1-goat/bronnen27.html#1996) | 16 | 197 | 59 | 40 | 98 |
| [1995](https://hound83.github.io/f1-goat/bronnen27.html#1995) | 17 | 471 | 76 | 61 | 334 |
| [1994](https://hound83.github.io/f1-goat/bronnen27.html#1994) | 16 | 235 | 85 | 23 | 127 |
| [1993](https://hound83.github.io/f1-goat/bronnen27.html#1993) | 16 | 145 | 66 | 25 | 54 |
| [1992](https://hound83.github.io/f1-goat/bronnen27.html#1992) | 16 | 205 | 75 | 18 | 112 |
| [1991](https://hound83.github.io/f1-goat/bronnen27.html#1991) | 16 | 115 | 30 | 22 | 63 |
| [1990](https://hound83.github.io/f1-goat/bronnen27.html#1990) | 16 | 111 | 35 | 23 | 53 |
| [1989](https://hound83.github.io/f1-goat/bronnen27.html#1989) | 16 | 150 | 32 | 34 | 84 |
| [1988](https://hound83.github.io/f1-goat/bronnen27.html#1988) | 16 | 67 | 24 | 17 | 26 |
| [1987](https://hound83.github.io/f1-goat/bronnen27.html#1987) | 16 | 109 | 67 | 13 | 29 |
| [1986](https://hound83.github.io/f1-goat/bronnen27.html#1986) | 16 | 114 | 39 | 18 | 57 |
| [1985](https://hound83.github.io/f1-goat/bronnen27.html#1985) | 16 | 118 | 41 | 19 | 58 |
| [1984](https://hound83.github.io/f1-goat/bronnen27.html#1984) | 16 | 139 | 75 | 14 | 50 |
| [1983](https://hound83.github.io/f1-goat/bronnen27.html#1983) | 15 | 153 | 86 | 15 | 52 |
| [1982](https://hound83.github.io/f1-goat/bronnen27.html#1982) | 16 | 271 | 51 | 45 | 175 |
| [1981](https://hound83.github.io/f1-goat/bronnen27.html#1981) | 15 | 113 | 35 | 20 | 58 |
| [1980](https://hound83.github.io/f1-goat/bronnen27.html#1980) | 14 | 88 | 42 | 10 | 36 |
| [1979](https://hound83.github.io/f1-goat/bronnen27.html#1979) | 15 | 87 | 38 | 16 | 33 |
| [1978](https://hound83.github.io/f1-goat/bronnen27.html#1978) | 16 | 112 | 41 | 19 | 52 |
| [1977](https://hound83.github.io/f1-goat/bronnen27.html#1977) | 17 | 129 | 48 | 19 | 62 |
| [1976](https://hound83.github.io/f1-goat/bronnen27.html#1976) | 16 | 154 | 47 | 25 | 82 |
| [1975](https://hound83.github.io/f1-goat/bronnen27.html#1975) | 14 | 124 | 40 | 15 | 69 |
| [1974](https://hound83.github.io/f1-goat/bronnen27.html#1974) | 15 | 93 | 26 | 18 | 49 |
| [1973](https://hound83.github.io/f1-goat/bronnen27.html#1973) | 15 | 119 | 39 | 28 | 52 |
| [1972](https://hound83.github.io/f1-goat/bronnen27.html#1972) | 12 | 70 | 23 | 18 | 29 |
| [1971](https://hound83.github.io/f1-goat/bronnen27.html#1971) | 11 | 67 | 20 | 14 | 33 |
| [1970](https://hound83.github.io/f1-goat/bronnen27.html#1970) | 13 | 105 | 39 | 27 | 39 |
| [1969](https://hound83.github.io/f1-goat/bronnen27.html#1969) | 11 | 79 | 26 | 23 | 30 |
| [1968](https://hound83.github.io/f1-goat/bronnen27.html#1968) | 12 | 100 | 37 | 17 | 46 |
| [1967](https://hound83.github.io/f1-goat/bronnen27.html#1967) | 11 | 76 | 33 | 16 | 27 |
| [1966](https://hound83.github.io/f1-goat/bronnen27.html#1966) | 9 | 70 | 23 | 21 | 26 |
| [1965](https://hound83.github.io/f1-goat/bronnen27.html#1965) | 10 | 65 | 31 | 16 | 18 |
| [1964](https://hound83.github.io/f1-goat/bronnen27.html#1964) | 10 | 72 | 35 | 21 | 16 |
| [1963](https://hound83.github.io/f1-goat/bronnen27.html#1963) | 10 | 60 | 23 | 22 | 15 |
| [1962](https://hound83.github.io/f1-goat/bronnen27.html#1962) | 9 | 70 | 22 | 18 | 30 |
| [1961](https://hound83.github.io/f1-goat/bronnen27.html#1961) | 8 | 61 | 18 | 16 | 27 |
| [1960](https://hound83.github.io/f1-goat/bronnen27.html#1960) | 10 | 83 | 25 | 20 | 38 |
| [1959](https://hound83.github.io/f1-goat/bronnen27.html#1959) | 9 | 77 | 22 | 14 | 41 |
| [1958](https://hound83.github.io/f1-goat/bronnen27.html#1958) | 11 | 103 | 22 | 26 | 55 |
| [1957](https://hound83.github.io/f1-goat/bronnen27.html#1957) | 8 | 85 | 20 | 12 | 53 |
| [1956](https://hound83.github.io/f1-goat/bronnen27.html#1956) | 8 | 82 | 21 | 11 | 50 |
| [1955](https://hound83.github.io/f1-goat/bronnen27.html#1955) | 7 | 93 | 28 | 12 | 53 |
| [1954](https://hound83.github.io/f1-goat/bronnen27.html#1954) | 9 | 74 | 29 | 12 | 33 |
| [1953](https://hound83.github.io/f1-goat/bronnen27.html#1953) | 9 | 120 | 34 | 14 | 72 |
| [1952](https://hound83.github.io/f1-goat/bronnen27.html#1952) | 8 | 104 | 37 | 14 | 53 |
| [1951](https://hound83.github.io/f1-goat/bronnen27.html#1951) | 8 | 101 | 41 | 9 | 51 |
| [1950](https://hound83.github.io/f1-goat/bronnen27.html#1950) | 7 | 128 | 33 | 20 | 75 |

## Controlebestanden

[coverage.json](coverage.json) bevat per artikel de URL, revisie, regeltellingen en de statussen in de volgorde van de uitgelezen regels. De nummers in `at` horen bij de tekstweergave op het moment van de controle. In `status` staan D en T voor direct en titelmatch, kleine letters voor de gerapporteerde fragmenten. X, S en N zijn de drie open categorieën in bovenstaande volgorde. `screen` bevat per race de aantallen mogelijke racepassages, kwalificatiepassages en betrokken rijders. De [bronbrowser](../docs/bronnen27.mjs) koppelt dit aan het [compacte register](../docs/bronnen-27.json.gz). De [controle](../tests/sources27.mjs) doorloopt alle artikelen en filters. Dit is een momentopname. Webpagina’s en zoekresultaten kunnen veranderen.

