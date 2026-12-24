# Kwalificatie in 2.8

De officiële kwalificatiepositie blijft staan. Het tijdsverschil voor één onderling duel is voortaan het gemiddelde van de vergelijkbare sessieverschillen als de selectie hieronder slaagt. Twee of drie sessies leveren samen één onderling duel op. Een weekend met meer sessies krijgt geen extra gewicht.

## Selectie vóór de berekening

De twee starters hebben dezelfde inschrijver en hetzelfde bekende chassistype. De vergelijking vervalt terug op de bestaande gefilterde methode bij een gedeelde auto, genegeerde eindpositie, onderbroken poging of gemarkeerde sessie. Een eerder uitgesloten duel kan nooit opnieuw meetellen door de extra gegevens.

- In 1980–1995 moet de snelste van twee sessietijden gelijk zijn aan de eerder gebruikte tijd. Dit klopt voor 6.008 startregels. In 2003–2004 moet de tweede tijd overeenkomen. Dat lukt voor 626 startregels. Samen zijn dit 6.634 koppelingen. Bij 62 extra kandidaten klopte de overeenkomst niet.
- Vanaf 2006 vergelijken we Q1 met Q1 en Q2 met Q2. Als beiden Q3 reden, komt Q3 tegen Q3 erbij. De afwijkende formats van 2005 blijven bij de bestaande berekening.
- Per sessie is het verschil 200 maal het tijdverschil gedeeld door de som van beide tijden. Een positieve waarde betekent dat de eerste rijder sneller was. Alle gemeenschappelijke sessies moeten geldige tijden bevatten. Verandert de tijd van één rijder meer dan 2% tussen opvolgende sessies of verschilt het tempo binnen één sessie meer dan 4%, dan blijft de bestaande vergelijking gelden. Dit zijn praktische grenzen, ontleend aan de eerdere controle op grote veranderingen in kwalificatietijden. Ze garanderen geen gelijke baancondities.
- Een gekoppelde tijd is nog geen bruikbare meting. In 167 historische rijen is de traagste tijd minstens 30% langer dan de snelste en 68 tijden duren minstens vijf minuten. Zie bijvoorbeeld [Laffite, Argentinië 1980](https://github.com/f1db/f1db/blob/93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2/src/data/seasons/1980/races/01-argentina/qualifying-2-results.yml). De bron registreert voor hem 13:02.480 in de tweede sessie. Een dergelijk verschil geeft op zichzelf geen aanwijzing over schuld.

## Toets op de volgende kwalificatie

De berekening gebruikt uitsluitend de tijden van het betreffende weekend. Voor de toets vergelijken we beide schattingen met de bestaande, gefilterde kwalificatiemarge van hetzelfde paar bij dezelfde inschrijver in de direct volgende GP van hetzelfde seizoen. Ook bij die volgende race moeten de twee rijders een bekend en onderling gelijk chassistype hebben. De volgende GP levert uitsluitend de toetswaarde en komt nooit in de score van de vorige GP terecht.

| Periode | Duels met nieuwe berekening | Getoetst | Gemiddelde absolute fout oud | Nieuw | Foutreductie | 95%-band |
|---|---:|---:|---:|---:|---:|---:|
| 1980–1995 | 1.349 | 1.073 | 0,9163 | 0,8897 | 2,90% | 0,84 tot 4,89% |
| 2003–2004 | 177 | 141 | 1,3370 | 1,2405 | 7,22% | 2,74 tot 13,39% |
| 2006–2026 | 2.337 | 2.062 | 0,5805 | 0,5303 | 8,66% | 6,83 tot 10,55% |
| Totaal | 3.863 | 3.276 | 0,7231 | 0,6786 | 6,15% | 4,83 tot 7,49% |

De fout staat in procentpunten onderling tempo. De telling geldt voor de afzonderlijke wijziging op de invoer van 2.7. De 3.863 duels vallen in 626 GP’s. In een aanvullende toets hielden we Q3 apart en schatten die marge met alleen Q2 of met Q1 en Q2 samen. Bij 1.329 duels in 389 GP’s vanaf 2006 daalde de fout van 0,3883 naar 0,3693 procentpunt, een afname van 4,90% met een 95%-band van 2,01 tot 7,70%.

De 95%-band gebruikt 10.000 trekkingen van gehele GP’s met teruglegging. De grenzen en perioden zijn verkend op deze gegevens. De band houdt geen rekening met de keuze van de grenzen, afhankelijkheid tussen opeenvolgende wedstrijden of veranderingen in brandstof en baancondities. Het effect is onzeker in kleine deelgroepen. Voor 1980–1987 loopt de band voor de volgende GP van −0,57 tot 5,50%. De toets meet de voorspelbaarheid van een onderling tijdsverschil. Hoeveel de GOAT-rangorde verbetert volgt hier niet uit.

## Bron en reproduceerbaarheid

[F1DB](https://github.com/f1db/f1db/tree/93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2/src/data/seasons) van Marcel Overdijk en de F1DB-bijdragers, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Uit de bestanden `qualifying-1-results.yml` en `qualifying-2-results.yml` zijn tijden omgezet in milliseconden, gekoppeld op seizoen, ronde en rijder en vergeleken met de bestaande tijd. De resulterende sessieparen staan in [qrows28.mjs](../docs/qrows28.mjs). De moderne sessietijden komen uit het bestaande racearchief.

Met `node research28/qual-check.mjs --check` controleer je de 6.634 koppelingen en de [toetsresultaten per periode](qual-validation.json) offline met de opgeslagen invoer van 2.7. Met `node research28/qual-build.mjs PAD_NAAR_PROEFDATA_JSON --check` kun je de koppelingen bovendien controleren tegen het bestand uit de onderzoeksbundel van 2.8.

