# GOAT-index 0.4

De index loopt van **0 tot 10.000 punten**. Het referentiegemiddelde per onderdeel is 5.000. Een coureur met het maximum op alle meetellende onderdelen krijgt 10.000 punten. De grenzen staan vast, ook wanneer de nummer één wisselt. Versie 0.4 verdubbelt de punten van versie 0.3 vóór afronding. De gewichten en rangorde blijven gelijk. Deel de score door 1.000 om hem te lezen als een cijfer op 10.

Eén score per coureur, met de mogelijkheid om dezelfde berekening onder andere aannames te bekijken. De uitkomst is een schatting van relatieve prestaties ten opzichte van tijdgenoten. De afstand tussen generaties is niet rechtstreeks te meten.

## Starten

Met de bestaande SQLite-database van versie 0.1 is geen nieuwe download nodig. Draai vanuit de projectmap de volgende opdracht met Python 3.11 of hoger.

```bash
python -m f1goat index --html f1-index.html --csv f1-index.csv --top 20
```

Open het HTML-bestand in de browser. Kies een naam voor de onderbouwing van zijn score en een tweede coureur voor een vergelijking. Vanuit de voorbeelden kun je de betreffende GP openen. De CSV bevat de basisranglijst met de vier deelscores, aantallen en posities bij de alternatieve wegingen.

## Deelname en dekking

De database bevat 1.172 WK-races van 1950 tot en met 2026. De elf Indianapolis 500-edities hebben een grotendeels losstaand deelnemersveld. Ze blijven in het archief en vallen buiten de vier indexberekeningen. De overige 1.161 GP's vormen de basis.

De index geeft 189 van de 867 coureurs een rang. De ondergrens is vijftien bevestigde finishes met een autoschatting verdeeld over minstens drie seizoenen en tien GP’s met een kwalificatieduel. Alle namen blijven doorzoekbaar. De ondergrenzen zijn keuzes om een handvol spectaculaire resultaten niet de hele lijst te laten bepalen.

| Onderdeel | Basisgewicht | Wat wordt gemeten? | Minimum | Beschikbaar bij gerangschikte coureurs |
| --- | ---: | --- | ---: | ---: |
| Race | 40% | Gemiddelde afwijking van de geschatte auto in procentpunten | 15 finishes | 189 |
| Kwalificatie | 25% | Snelheid in de laatste gezamenlijke kwalificatiesessie, rekening houdend met de tegenstander | 10 GP's | 189 |
| Piektempo | 20% | Beste vijfde deel van de races per seizoen op basis van reeksen van vijf én tien ronden | 10 GP's | 129 |
| Mindere auto | 15% | Afwijking van de auto bij een geschatte constructeur buiten de top drie | 6 finishes | 175 |

Als een onderdeel onvoldoende gegevens heeft, verdelen we dat gewicht naar verhouding over de beschikbare onderdelen. Een gemeten nul telt wel mee. Bij uitsluitend ontbrekende onderdelen volgt geen rang. De variant **Gelijke basis** gebruikt voor iedereen uitsluitend race en kwalificatie, de twee breedst beschikbare onderdelen.

## De vier berekeningen

### 1. Race

De rekenregels uit het [finishmodel](methode.md) blijven van toepassing. De index schat het model opnieuw zonder Indianapolis. We groeperen volledige GP's in vijf groepen via het GP-nummer min één, modulo vijf. Voor elke groep gebruiken we de vier andere om de samenhang tussen teamgenoten en de verwachte resultaten van een constructeur met een gemiddelde coureur te schatten. Dat voorkomt dat het te voorspellen resultaat zelf als bewijs voor de auto geldt.

We berekenen het percentage andere bevestigde finishers dat de coureur achter zich liet, minus de geschatte waarde voor die auto en dat seizoen. De seizoenswaarde is het gemiddelde van die verschillen. Een rijder kan ook zonder finishende teamgenoot een waarde krijgen. De wagen kan binnen het seizoen veranderen. De eigen resultaten in andere races beïnvloeden de autoschatting en de correctie voor materiaal is onvolledig.

### 2. Kwalificatie

Versie 0.1 sloeg een constructeur met meer dan twee inschrijvingen over. Voor de index nemen we alle bruikbare paren mee. Bij verschillende bekende motorleveranciers binnen een constructeur en GP groeperen we ook op motorleverancier. Een coureur met drie vergelijkbare teamgenoten levert per duel een derde van het gewicht van een gewoon tweemansduel. Privéteams en verschillende chassis kunnen restverschillen veroorzaken.

We vergelijken de laatste sessie waarin beiden een geldige tijd hebben. Een tijd buiten de sessiemediaan gedeeld of vermenigvuldigd met 1,5 geldt als onbruikbaar. Het getekende verschil is 200 × (tijd B − tijd A) / (tijd A + tijd B). De rapportage per seizoen laat het gemiddelde van deze gemeten verschillen zien.

Voor het rekenmodel delen we elk verschil door de gewogen mediaan van de absolute verschillen binnen drie jaar aan weerszijden van het seizoen, met een ondergrens van 0,1 procentpunt. We begrenzen de uitkomst op ±3,5. [Het kwalificatienetwerk](../f1goat/index_quali.py) schat een basisniveau en een afwijking per seizoen met kwadratische straffen van 1 en 8. Zo telt de sterkte van een teamgenoot mee. Het model gebruikt ook latere jaren. Zwakke verbindingen en losse groepen blijven een bron van onzekerheid.

### 3. Piektempo

De 357 WK-races van 1950 tot en met 1981 hebben geen individuele rondetijden in dit archief. [TracingInsights](https://tracinginsights.com/changelog) vermeldt voor deze metingen 1982 als beginjaar. Losse historische tijdverschillen kunnen een inhaalrace beschrijven, maar onthullen zelden de snelste andere auto in elke ronde. Het rapport vermeldt bij een ontbrekende score of de timing ontbreekt of te weinig GP’s aan de voorwaarden voldoen. In de CSV staan de aantallen GP’s met rondetijden en met bruikbare temporeeksen apart.

De [selectie van geldige reeksen](methode.md) sluit onder meer de start, bekende pitstops, hun uitronden, gemelde neutralisaties en plotselinge veldbrede vertragingen uit. De referentie is steeds de snelste andere geldige auto op hetzelfde rondenummer. Die auto kan per ronde wisselen. Voor uitvallers blijven eerder gereden ronden bruikbaar.

Per GP en lengte vergelijken we de beste procentuele tijdwinst van iedere rijder met de mediaan van alle geldige beste reeksen van deze lengte in die GP. We vereisen minstens zes coureurs. We delen de afwijking door het maximum van 0,35 procentpunt en 1,4826 maal de mediane absolute afwijking. Begrens de uitkomst op ±4. De twee lengtes wegen gelijk. Beide moeten aanwezig zijn. Overlappende reeksen leveren zo slechts één waarneming per coureur en GP.

Het beste vijfde deel per seizoen bepaalt de seizoenswaarde. Een deel van een race telt naar evenredigheid als de grens tussen twee waarnemingen ligt. Het rapport toont daarnaast de opvallendste voorbeelden over de gehele carrière. Deze pieken zijn gevoelig voor autokwaliteit, vrije lucht, banden, regen, schade en het aantal beschikbare reeksen. De automatische berekening maakt geen volledige correctie hiervoor. Met het aparte commando `compare --max-age-gap` kun je voor ondersteunde races de banden gelijkzetten.

### 4. Mindere auto

Schat voor iedere groep apart de volgorde van de constructeurs van hetzelfde seizoen. Gebruik het gemiddelde van de gecorrigeerde autowaarde en het ruwe finishgemiddelde. Beide worden met drie extra waarnemingen naar 50% getrokken. Vereis minimaal drie echte finishes in de trainingsgroepen. Ook een team dat in de weggelaten races geen finisher heeft, kan op basis van die andere races tot de sterkste auto's behoren.

Bij een geschatte vierde plek of lager herhalen we de raceberekening over alleen die finishes. Zulke uitslagen krijgen hiermee bewust extra gewicht. De grens tussen derde en vierde en het gewicht van dit onderdeel zijn onderzoeksaannames. De classificatie is geen historische uitspraak over de exacte snelheid van een specifieke auto op een specifieke zondag.

## Van seizoenen naar punten

1. Bepaal voor elk onderdeel en seizoen het gemiddelde en de populatiestandaardafwijking van coureur-seizoenen met minstens drie waarnemingen, in een venster van drie jaar vóór tot drie jaar na het betreffende seizoen. Aan het begin en einde van het archief is dit venster korter. Er zijn minstens tien referentiewaarden en een positieve spreiding nodig.
2. Geef het gemiddelde 5.000 punten. Elke standaardafwijking komt overeen met 1.666⅔ punten. Drie standaardafwijkingen onder of boven het gemiddelde leveren de minimumscore van 0 of de maximumscore van 10.000 punten op. Meetwaarden buiten die grenzen houden de betreffende grensscore. De index drukt relatieve prestaties uit. Een dubbel puntenaantal betekent dus geen dubbele snelheid.
3. Het gewicht van een seizoen is het aantal geldige waarnemingen gedeeld door de helft van de kalenderlengte, met minimaal drie in de noemer en maximaal één als gewicht. Zo krijgen korte deelnames minder invloed en leveren extra races boven de drempel geen nieuw seizoensgewicht op.
4. Neem per onderdeel het gewogen gemiddelde over alle seizoenen. Voor de topvorm verkleinen we het verschil met dit gemiddelde bij onvolledige seizoenen door het te vermenigvuldigen met het seizoensgewicht. Gebruik daarna het beste derde deel van het totale seizoensgewicht. Neem een grensseizoen naar rato mee.
5. Meng standaard 60% loopbaangemiddelde en 40% topvorm per onderdeel. De beste seizoenen mogen per onderdeel verschillen. De eindscore is het gewogen gemiddelde van de beschikbare onderdelen. De lijst gebruikt de scores vóór afronding voor weergave.

| Scenario | Race | Kwalificatie | Piektempo | Mindere auto |
| --- | ---: | ---: | ---: | ---: |
| Basis | 40% | 25% | 20% | 15% |
| Gelijke basis | 60% | 40% | 0% | 0% |
| Piektempo | 30% | 15% | 45% | 10% |
| Kwalificatie | 30% | 50% | 10% | 10% |
| Mindere auto | 30% | 20% | 10% | 40% |

Het getoonde bereik geeft de beste en laagste plaats in deze vijf scenario’s bij 40% topvorm. Het is geen statistisch betrouwbaarheidsinterval. De scenario’s veranderen alleen de gewichten. Ze testen dus niet alle onzekerheid over de historische gegevens, de ondergrenzen of de aannames in de modellen.

## Grenzen

Een uitvalbeurt ontbreekt in het finishmodel. Een coureur die vaak uitvalt kan daardoor flatterend scoren. Eigen fouten en defecten worden nog onvoldoende onderscheiden. De kwalificatie- en racemodellen leunen op dezelfde verbindingen tussen teamgenoten. Het tijdperk bepaalt mede wat meetbaar is en de sterkte van het deelnemersveld kan over generaties veranderen. De uitkomst hangt daarom af van de gekozen definitie van de beste coureur.

Zie [bronnen en licenties](bronnen.md) voor de vastgelegde bestanden en hun herkomst.
