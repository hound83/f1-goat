# F1 GOAT · Onderzoek voor 2.8

24 december 2026 · De gepubliceerde site gebruikt 2.7. Deze bestanden bevatten de onderzoeksselectie en de uitkomsten van de proef. Er zijn geen nieuwe rijdersscores vastgesteld.

## Uitvoeren

Pak de map uit. Voer met Node.js 18 of recenter in die map `node controle.mjs` uit. Het programma werkt offline, controleert de aangeleverde tabellen en schrijft de resultaten als JSON naar de terminal. De laatste decimalen van een berekende factor kunnen afwijken door afronding van de proefdata. De toets begint bij de gekoppelde rijen. Een volledige herimport van externe bronbestanden valt buiten dit pakket.

## Bestanden

- proefdata.json bevat 1.789 paren met een bekende tempometing, 516 kandidaatduels uit 1950–1997 en 6.634 aanvullende kwalificatieregels. De kolommen, varianten van namen en F1DB-paden staan in hetzelfde bestand. Een GP-sleutel bestaat uit het jaar en het wedstrijdnummer. De eerste rijder van een paar finishte eerder. Een positief gemeten verschil geeft aan dat die rijder op de vergelijkbare ronden sneller was.
- chassis.json geeft per paar in dezelfde volgorde beide chassistypen en de status. Ontbrekend bewijs van een type wordt apart gehouden. Hetzelfde type sluit verschillen in updates en afstelling niet uit.
- grands-prix.json bevat de koppeling van 1.161 F1-GP’s aan baanvariant, baanlengte, richting, kwalificatieformat, afstand in ronden en bronmap.
- seizoenen.json bevat de tellers van het HTML-rapport voor 1950–2026. De elf Indianapolis 500-wedstrijden vallen buiten de analyse. De 25.614 startregels volgen de inschrijvingen. Een coureur met meer dan één inschrijving in een race telt één keer in de 25.550 unieke modelstarts.
- weer.json bevat actieve meetmomenten en een regenindicator per sessie. De lijst bevat alle 195 aangetroffen sessies. Gebruik voor de strenge selectie de 189 rijen met ok gelijk aan true. De tijd in seconden is gerekend vanaf t0 van de sessie. Bij de veldnaam allMessages telt de hele sessie mee, ook de onderbrekingen. De teksten van de berichten zijn niet opgenomen.
- projectlinks.json bevat de 22 oorspronkelijke projectlinks en de beoordeling van hun bruikbaarheid.
- bestandscontrole.json legt de twee gecontroleerde Git-revisies en de Git-objectcodes van de 227 bestanden op main vast. Voor de 87 gepubliceerde bestanden staat er de corresponderende code op gh-pages naast. Hiermee kan een later verkregen kopie worden vergeleken. Voor herstel blijven de eigenlijke bestanden nodig.
- controle.mjs controleert onder meer de aantallen per jaar, de berekening van de tijdverschillen, de sessiekoppeling, chassistypen en de opgeslagen Git-vergelijking. De controle haalt geen nieuwe GitHub-versie op.

## Definities bij seizoenen.json

- gp, starts en chassis tellen wedstrijden, startregels en regels met een bekend type. qBase, qNew en q28 zijn het bestaande aantal, de toevoeging en de nieuwe totale dekking. Starts geeft rijen met minstens twee kwalificatietijden. GP vereist twee starters van dezelfde inschrijver met elk minstens twee tijden. qRejected telt niet sluitende tijden. De nieuwe tijden moeten exact aansluiten op de beste tijd in 1980–1995 of de tweede tijd in 2003–2004.
- fp1GP en warmupGP vereisen een paar van dezelfde inschrijver met tijden. gridPenalty en timePenalty registreren gebeurtenissen inclusief eventuele niet-starters. Ze meten geen volledigheid. fastestTimeGP vereist een snelste tijd, fastestWithLapGP minstens één bijbehorend rondenummer.
- finishBaseGP telt de GP’s met een meetellend teamduel op eindpositie in 2.7. finishPair telt paren met een controleerbaar verschil in finishtijd. finishNoLate sluit een bekende neutralisatie in de laatste vijf ronden uit. finishClean sluit alle bekende neutralisaties uit. matched vergt bovenop finishNoLate ook bevestigd gelijk chassistype. strict doet dit bovenop finishClean. Het achtervoegsel GP telt wedstrijden met minstens één paar.
- study verwijst naar de toets op paren waarvoor de werkelijke tempometing beschikbaar is. De jaargemiddelden van de fout zijn per duel gewogen. Gebruik voor de onzekerheidsband de gezamenlijke herberekening in controle.mjs.
- prev en current zijn herberekend volgens 2.6 en 2.7. n telt unieke modelstarts, src GP’s met een individuele contextbron, pace GP’s met gemeten veldtempo. duel, cl, time, q en r tellen respectievelijk rijdersregels met teamduel in de race, alle vier raceonderdelen, een tijdmeting in het raceduel, een getimed kwalificatieduel en een racescore. source telt individuele rijdersregels met een bron, fp rijdersregels met gemeten veldtempo en move rijdersregels met een resultaat voor de positiewijziging. old.fl en old.fln verwijzen naar de eerdere externe inventarisatie van snelste ronden en bijbehorende rondenummers. old.change telt de verbeteringen van de snelste tijd vanaf ronde twee.
- sessions, weather en wet geven respectievelijk gevonden weerreeksen, gekoppelde reeksen met eindsignaal en overeenkomstig rondenaantal en het aantal daarvan met minstens één actieve regenmeting.

## Interpretatie

Beide schatters worden op 1994–2013 afgestemd. De toets op 2014–2025 gebruikt 913 andere duels. Het doel is het gemeten verschil in racetempo op vergelijkbare ronden in 2.7. De 95%-banden gebruiken 10.000 trekkingen van gehele GP’s met teruglegging en vaste coëfficiënten. De vroege gevoeligheidsproef leert op 1998–2013 en toetst op 1994–1997. De proef schat geen oorzakelijk rijderseffect. De deelgroepen zijn verkennend. Vóór 1994 ontbreekt deze directe validatie.

## Bronnen en bewerkingen

- F1DB, Marcel Overdijk en de F1DB-bijdragers. https://github.com/f1db/f1db/tree/93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2 · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/ . De gegevens zijn geselecteerd, genormaliseerd, aan eigen rijdercodes en inschrijvers gekoppeld en tot tijdverschillen, controles en seizoenstellingen bewerkt. Gebruik src/data/seasons en de mappen in proefdata.json voor race-results.yml, qualifying-1-results.yml en qualifying-2-results.yml.
- F1 GOAT 2.7, hound83. https://github.com/hound83/f1-goat/tree/b0e585f9bfdf7487db222e7dbe261f87aad18c22 . De invoer en bronvermeldingen staan in docs, tools en research27. De 2.6-cijfers zijn gebaseerd op de lokale projectversie 2.6.
- TracingInsights. https://github.com/TracingInsights/ . De negen Git-revisies staan in weer.json. Per jaar en GP zijn de bestanden Race/weather.json, Race/session_info.json en Race/rcm.json gekoppeld. De indicators en tellingen zijn voor deze analyse afgeleid.
- De aanvullende projectlinks zijn beoordeeld als vindplaats, technisch voorbeeld of vergelijkingsmethode. Er is geen onafhankelijke extra telling gemaakt van gegevens die daar ook uit F1DB afkomstig zijn.

