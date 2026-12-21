# Methode 0.1

Het doel is steeds dezelfde vraag te kunnen beantwoorden. Waar zag je een uitzonderlijke prestatie, welke tegenstanders vormden de referentie en welke omstandigheden kunnen het verschil verklaren?

## Wat wordt gemeten?

Elke GP houdt zijn eigen uitslag, kwalificatie en startopstelling. Zo kan een gridstraf geen slechte kwalificatie worden en impliceert terugvallen vanaf een uitzonderlijk goede startpositie geen slechte race. Geen van de modellen telt kampioenschappen, punten of aantallen overwinningen op tot een carrièrescore.

De rekenregels en drempels hieronder zijn eerste onderzoekskeuzes. Ze liggen vast in de code zodat een wijziging op het hele archief kan worden getoetst.

### Kwalificatie en teamgenoten

Bij twee coureurs van dezelfde constructeur zoeken we de laatste kwalificatiesessie waarin beiden een geldige tijd hebben. Bij oudere formats gebruiken we de geregistreerde kwalificatietijd. In een los duel toont de rapportage de tijdwinst ten opzichte van de andere coureur. Voor het netwerkmodel is het getekende verschil symmetrisch.

```text
verschil in % = 200 × (tijd B − tijd A) / (tijd A + tijd B)
```

Per coureur schatten we een basisniveau en een afwijking per seizoen. De voorspelde voorsprong op een teamgenoot is het verschil tussen hun twee niveaus in dat seizoen. De kleinste-kwadratenmethode beperkt extreme schattingen bij weinig bewijs met een kwadratische straf van 1 voor het basisniveau en 8 voor de seizoensafwijking. Ook het effect van een verdubbeling van beide waarden staat in de database. Dit is een gevoeligheidstest.

Tijdverschillen boven 3% in absolute waarde vallen weg uit deze eerste schatting. Zulke uitschieters kunnen echt zijn en blijven te bekijken in de brongegevens. Het netwerk telt alleen duo's met twee inschrijvingen voor een constructeur. Teamwissels verbinden coureurs. Twee sterke teamgenoten kunnen beiden hoog uitkomen via duels met andere coureurs. Afzonderlijke netwerken hebben geen gemeenschappelijk nulpunt. Zelfs binnen één netwerk kan een verbinding over veel generaties zwak zijn.

### Hoe sterk was de auto?

We gebruiken voor elke bevestigde finisher het aandeel andere bruikbare finishers dat hij achter zich liet. Een eerste plaats is 100%, de laatste 0%. Dezelfde plaats kan in een groter veld dus meer betekenen. Bij minder dan twee bruikbare finishers vervalt de vergelijking. Gedeelde auto's, onduidelijke identiteiten en uitval blijven buiten deze uitkomstmaat.

1. Verdeel de GP's in vijf groepen via het GP-nummer min één, modulo vijf. Voor elke groep gebruiken we de andere vier om het model te schatten. Een hele GP blijft samen, inclusief de tweede auto.
2. Schat de onderlinge verschillen via teamgenoten met dezelfde constructeur in dezelfde GP. Gebruik voor elk duo het verschil in procentpunten. Bij meerdere teamgenoten telt ieder duel voor één gedeeld door het aantal andere teamgenoten. De straffen voor basisniveau en seizoenseffect zijn 5 en 12.
3. Trek het geschatte coureurseffect af van de behaalde percentages. Bereken daarvan het gemiddelde voor elke constructeur per seizoen. Drie extra waarnemingen op 50% beperken uitschieters in kleine steekproeven. Zonder andere finishes blijft de schatting leeg.
4. Vergelijk bij de apart gehouden races de werkelijke finish met de verwachting voor de auto en met die voor auto plus coureur. De tabel toont beide verschillen in procentpunten.

De eerste controle omvat 15.351 finishes waarvoor beide verwachtingen bestaan. De gemiddelde absolute fout van een vaste verwachting van 50% is 26,82 procentpunt. Bij alleen de constructeur is dat 18,85 en bij constructeur plus coureur 16,30. Dit is een historische vergelijking met gebruik van eerdere én latere seizoenen. Voor toekomstige prestaties is een aparte toets nodig.

De geschatte autowaarde is een seizoensgemiddelde. De werkelijke auto kan per circuit, upgrade en afstelling verschillen. De eigen resultaten van een coureur uit andere races beïnvloeden ook die schatting. Teamgenoten met verschillend materiaal of een verschillende rol kunnen het beeld vertekenen. De lineaire schatting kan buiten het interval van 0 tot 100 vallen.

### Piektempo tijdens de race

Per ronde vergelijken we de geselecteerde coureur met de snelste andere geldige auto op hetzelfde rondenummer. Die referentie kan wisselen. Een positieve waarde betekent dat de coureur sneller was. Met een vaste tegenstander blijven ronden zonder een van beide auto's buiten de berekening.

```text
tijdwinst in % = 100 × (som referentietijden − som eigen tijden) / som referentietijden
```

Het percentage maakt een seconde op een kort circuit vergelijkbaarder met een seconde op een lang circuit. Gelijke rondenummers kunnen door achterblijvers op verschillende tijdstippen zijn gereden.

De automatische zoektocht vergelijkt voor elke coureur alle mogelijke reeksen van vijf en tien opeenvolgende ronden. Er moeten per ronde ten minste vijf geldige andere auto's zijn. Start, geregistreerde pitronde en volgende ronde, bekende SC- en VSC-periodes inclusief beide grensronden, rode vlag en volgende ronde onderbreken de reeks. De beste én slechtste reeks en het aantal kansen blijven bewaard. Geen enkele reeks overbrugt een ontbrekende ronde.

Een extra controle volgt uit de Britse GP van 1997. Daar reed een achterblijver op hetzelfde rondenummer veel sneller dan een plotseling vertraagd veld. Een veldmediaan die ruim 20% boven de mediaan van de omringende ronden ligt, onderbreekt daarom de automatische zoektocht. We kijken hoogstens vier ronden in beide richtingen, met minimaal drie bruikbare buurwaarden en zes auto's per veldmediaan. Ook zware regen kan zo'n verschil veroorzaken. Handmatig blijven die ronden beschikbaar.

De eerste automatische selectie corrigeert niet voor band, verkeer, weer, schade of brandstof. De handmatige vergelijking ondersteunt een filter op compound en leeftijd. Leeftijd is het aantal voltooide ronden bij het begin van de ronde. Bij overlappende, strijdige stints blijft het veld leeg. Een pitregistratie kan ook bij een straf of onderbreking horen.

## Wat kan er nog misgaan?

- Een uitvaller mist een finishvergelijking. Zijn voorafgaande tempo blijft bruikbaar. Eigen fouten en mechanische pech vragen afzonderlijke codering.
- Historische resultaten kunnen meerdere coureurs in dezelfde auto vermelden. De identiteit per uitslagregel blijft bewaard. Deelnames die niet eenduidig via één startnummer te koppelen zijn, blijven buiten de rondevergelijking.
- In Brazilië 1988 en 1989 komen dubbele tijdregistraties voor. Identieke tijden tellen eenmaal, tegenstrijdige tijden tellen niet mee. De oorspronkelijke rijen blijven in `lap_times`.
- De som van de winnaarstijden kan afwijken door een tijdstraf, een ingekorte race of een meetfout. Controleer `timing_audit` voor een individuele race.
- Een beste reeks uit tientallen kansen heeft meer kans op een uitschieter dan een beste reeks uit twee kansen. Meer races of meer beschikbare data mogen straks geen automatische bonus worden.

## Voor een vergelijking van tijdperken

Test eerst of de conclusies overeind blijven met andere vensterlengtes, andere aannames over ontbrekende data en een tweede schatting van autokwaliteit zonder de eigen resultaten van de onderzochte coureur. Vergelijk vervolgens sterke en zwakke auto's per coureur op basis van vergelijkbare kansen en publiceer de onzekerheid. Een allertijdenranglijst kan pas betekenis krijgen als de gevoeligheid voor deze keuzes duidelijk is.
