# Hoe goed schatten we de auto als we een coureur weglaten?

**Besluit voor 2.8.** Behoud de autoschatting van 2.7. Gebruik de extra kwalificatiesessies bij de beoordeling van de rijder. Toon de trainingstijden als context. De uitslag van de teamgenoot vertelt achteraf veel over het weekend, maar dezelfde aankomst nogmaals inzetten om de auto te schatten kan een teamduel dubbel laten meetellen.

## Wat gebeurt er met de verwachte finishplaats van de gemiddelde vervanger?

Deze controle sluit het nauwst aan op de website. Voor elke geselecteerde finisher gebruiken we de verwachte positie die de kansverdeling van het model aan een gemiddelde rijder in die auto geeft. De fit laat telkens het te beoordelen weekend en alle andere weekenden in dezelfde vijfde groep buiten de schatting. De feitelijke groep finishers is bekend. We vergelijken de verwachting met de werkelijk behaalde plaats. Er is geen waarneming van een andere coureur die tegelijkertijd in exact dezelfde auto zou hebben gereden. Het blijft een benadering.

| Toetsgroep | Starts | Fout 2.7 in plaatsen | Met alle kwalificatietijden ook in de autoschatting | Verandering in fout |
|---|---:|---:|---:|---:|
| 2000–2009 | 2.201 | 2,1941 | 2,2002 | +0,28% |
| 2010–2025 | 5.125 | 2,4153 | 2,4241 | +0,36% |
| 2010–2025, geschat niveau dicht bij het veldgemiddelde | 1.070 | 2,2772 | 2,2773 | vrijwel gelijk |

De fout is de gemiddelde absolute afwijking. De 95%-band voor de toename in 2010–2025 loopt van 0,29% tot 0,44%. Herhaal de proef met de overige nieuwe invoer van 2.8 en de oude kwalificatiemaat alleen voor de autoschatting. De verandering krimpt dan tot minder dan 0,001%. Dat lokaliseert het verschil. Voor het individuele kwalificatieoordeel geldt de afzonderlijke tijdentoets.

### Levert de eerste vrije training iets extra’s op?

We vergelijken de FP1-positie van de teamgenoot met wat de schatting vooraf op basis van andere GP’s verwacht. Beide maten zijn het aandeel verslagen rijders van andere teams met een gekoppelde trainingstijd. De te beoordelen rijder en diens eigen trainingstijd zitten niet in die vergelijking. We vermenigvuldigen de kracht van de auto met de exponent van dit verschil maal een factor. De factor is gekozen uit 0, 0,25, 0,5, 0,75, 1, 1,25, 1,5 en 2 op basis van de kleinste absolute fout in de voorafgaande beschikbare jaren vanaf 1988. Beide perioden kiezen 0,5. De rivalen blijven ongewijzigd.

| Autoschatting in 2010–2025 | Starts | Zonder extra FP1 | Met extra FP1 | Foutreductie en 95%-band |
|---|---:|---:|---:|---:|
| 2.7, gebruikt voor de auto | 5.125 | 2,4153 | 2,4107 | 0,19% (−0,11 tot 0,49%) |
| 2.7, rijders dicht bij gemiddeld | 1.076 | 2,2986 | 2,2946 | 0,18% (−0,51 tot 0,82%) |
| 2.7, vorig jaar geen start bij deze inschrijver | 1.946 | 2,3525 | 2,3508 | 0,07% (−0,40 tot 0,53%) |
| 2.8 met de experimentele autoschatting | 5.125 | 2,4241 | 2,4191 | 0,20% (−0,10 tot 0,51%) |
| Experimenteel, rijders dicht bij gemiddeld | 1.070 | 2,2773 | 2,2704 | 0,30% (−0,38 tot 0,98%) |

De drempel voor de controle op een rijder rond het gemiddelde is een absolute `levelDelta` van maximaal 0,15. Die groep kan per fit licht verschillen. In de rechtstreekse vergelijking van beide versies staat de groepsindeling van de experimentele fit vast. Kalenderjaren na een naamswijziging van de inschrijver kunnen als nieuw team meetellen. De 95%-banden gebruiken 5.000 trekkingen van hele GP’s met teruglegging. De verbetering is te klein en te onzeker om FP1 rechtstreeks aan de autoschatting toe te voegen.

## Wat als de rijder in de hele vergelijking ontbreekt?

In deze zwaardere controle verwijderen we telkens precies één rijder uit de invoer voor de fit. We herberekenen de veldvolgorde en de paren zonder deze rijder, ook in andere GP’s binnen hetzelfde kalenderdecennium. De indeling in decennia beperkt de rekentijd en houdt de perioden voor afstemming en toetsing uit elkaar. De rangen van veldtempo, kwalificatie en aankomst zijn opnieuw bepaald op de beschikbare deelnemers. De primaire metingen en incidentselectie blijven gebaseerd op het oorspronkelijke archief. De schatting behoudt de vijfdeling van 2.7. Ook de andere auto heeft daardoor geen uitslag van de doelwedstrijd in de basisfit.

We meten nu het aandeel beoordeelbare finishers van andere teams dat de weggelaten rijder versloeg. De meeteenheid verschilt van die hierboven. Alle varianten binnen een periode gebruiken dezelfde wedstrijden en een lineaire ijking op oudere jaren. Schattingen worden begrensd tussen nul en één. De uitkomsten zijn terugblikkende controles. De basisfit mag ook andere, latere weekends uit dezelfde vergelijkingsperiode gebruiken.

Bij 4.314 rijdersuitslagen uit 326 GP’s in 2010–2025 zijn beide teamgenoten gefinisht en is de FP1-tijd van de teamgenoot gekoppeld. De ijking gebruikt 2.797 oudere rijdersuitslagen uit 1988–2009.

| Variant | Fout in procentpunten | Relatieve foutreductie |
|---|---:|---:|
| Autoschatting zonder de te beoordelen coureur | 14,91 | Referentie |
| Alleen uitslag teamgenoot en eerder niveau | 15,42 | −3,40% |
| Basis en lokale verandering | 14,88 | 0,22% |
| Basis en FP1 van teamgenoot | 14,60 | 2,12% |
| Basis, FP1 en eerder niveau teamgenoot | 14,56 | 2,32% |
| Basis, uitslag en eerder niveau teamgenoot | 13,64 | 8,54% |
| Alle signalen samen | 13,54 | 9,16% |

Het eerdere niveau is het aandeel gewonnen onderlinge raceduels in eerdere seizoenen, met vijf fictieve zeges en vijf nederlagen als neutraal startpunt. Alle ontmoetingen met de weggelaten rijder zijn uitgesloten. De lokale verandering vergelijkt de gemiddelde kwalificatiepositie op een omgezette rangschaal binnen drie GP’s van de doelwedstrijd met die van het hele seizoen, na verwijdering van de betreffende testgroep. Twee finishers en de bekende uitslag van de ander maken de laatste twee varianten specifiek voor terugblikken. Gebruik hiervan in de beoordeling zou alleen bij dubbele finishes extra informatie geven en hangt bovendien samen met het teamduel zelf.

### Controle inclusief uitval van de teamgenoot

| Meetperiode | Starts | Extra signaal | Relatieve foutreductie en 95%-band |
|---|---:|---|---:|
| 1990–2003 | 2.666 | Warm-up | 0,74% (−0,84 tot 2,18%) |
| 2000–2009 | 2.198 | FP1 | 1,07% (0,11 tot 2,00%) |
| 2010–2025 | 5.125 | FP1 | 1,97% (1,39 tot 2,56%) |
| 2010–2025 | 5.125 | FP1 en eerder niveau | 2,11% (1,53 tot 2,69%) |

FP1 helpt vooral als we alle andere resultaten van de rijder tijdens de schatting verbergen. Zodra het model de gebruikelijke informatie uit andere wedstrijden mag gebruiken, is de winst op de relevante verwachte finishpositie onzeker. Warm-up, brandstof, banden en testprogramma kunnen bovendien per auto verschillen.

Voor 1960–1981 zijn er 962 geschikte waarnemingen met twee finishers en slechts 58 voorbeelden uit de jaren vijftig voor ijking. Een extra uitkomst van de teamgenoot en diens eerdere niveau leiden daar samen met de basis tot 2,74% meer fout. In 1980–1999 levert die combinatie juist 6,69% minder fout op bij 1.860 waarnemingen. Deze overlappende perioden dienen als gevoeligheidscontrole. De 95%-banden bij de proeven met een volledig weggelaten rijder trekken 2.000 maal hele GP’s met teruglegging. Zij bevatten geen nieuwe schatting van de gewichten en geen correctie voor herhaalde rijders door het seizoen heen.

## Bronnen en herhaling

- [F1DB van Marcel Overdijk en de F1DB-bijdragers](https://github.com/f1db/f1db/tree/93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2/src/data/seasons) onder [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). De 720 FP1-bestanden en 324 warm-upbestanden leverden 14.740 en 7.637 tijden voor starters. Seizoen, ronde en rijder-ID bepalen de koppeling. Een invaller neemt de plaats van een vaste coureur in deze telling niet over.
- `auto-training.json` bewaart de bronmap, bestandsnamen, rijdercodes en tijden in milliseconden. Elke sleutel bij `times` heeft de vorm jaar-ronde. De volgorde binnen de twee lijsten voor FP1 en warm-up volgt de uitslagregels in het archief. Een ontbrekende tijd blijft leeg.
- `auto-masked.json.gz` bevat 12.719 waarnemingen, waarvan 9.152 met twee bruikbare finishers. De negen velden zijn jaar, ronde, rijder, teamgenoot, aandeel verslagen rivalen, verwachting uit de fit, aandeel verslagen rivalen door de teamgenoot, eerder niveau van de teamgenoot en lokale verandering.
- Voer `node research28/auto-toets.mjs` en `node research28/auto-vervanger.mjs` uit in de hoofdmap van het project. De eerste controle gebruikt het archief met de weggelaten rijders. De tweede leest beide fits en herberekent de experimentele variant zonder de vernieuwde kwalificatiemaat.
- Voor een volledige herberekening van het bestand met weggelaten rijders gebruikt `node research28/auto-fit.mjs PAD_NAAR_27` een afzonderlijke [ongewijzigde kopie van versie 2.7](https://github.com/hound83/f1-goat/tree/b0e585f9bfdf7487db222e7dbe261f87aad18c22). De bestanden blijven in de onderzoeksmap. Er worden geen nieuwe gegevens opgehaald.

