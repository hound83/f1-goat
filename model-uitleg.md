# F1 GOAT 2.1 · hoe de cijfers ontstaan

De index schat prestaties ten opzichte van tijdgenoten. Dezelfde berekening geldt voor alle geregistreerde coureurs, vanaf één deelname. De selectie voor de GOAT-lijst volgt pas na het berekenen van de scores. De namen van favoriete coureurs, titels en vooraf gewenste posities spelen geen rol in de formules.

## Eén beoordeling per Grand Prix

**Alle tijden** en **Modern** gebruiken beide 65% raceresultaat en 35% kwalificatie. Modern filtert na de berekening op seizoenen vanaf 1982. Dezelfde gekozen weging blijft staan. Als een onderdeel ontbreekt, telt alleen het andere mee. Een beoordeling op grond van alleen een kwalificatie zegt weinig over de race. Zonder bruikbare metingen tonen we de neutrale startwaarde 5,00.

### Wie reed in vergelijkbaar materiaal?

We koppelen coureurs via hun teamgenoten. Van ieder paar gebruiken we het procentuele tijdverschil in de laatste gezamenlijke kwalificatiesessie en het onderlinge verschil in finishpositie als beiden gefinisht zijn. Bij meerdere teamgenoten krijgt ieder paar minder gewicht. Gedeelde auto's en meervoudige deelnames van dezelfde rijder in één GP vervallen voor deze duels.

Een finishende auto is één tegenstander. Bij gedeelde ritten gebruiken we een combinatie van constructeur, startnummer en positie om de rijders van dezelfde auto samen te nemen. Het gewicht van die tegenstander is het gemiddelde van hun geschatte sterktes op de kansschaal. Een rijder of auto die meerdere keren in een GP voorkomt krijgt geen individuele finishmeting bij zo’n overname. Gedeelde zeges blijven wel onderdeel van het officiële palmares. Bij gelijke startnummers met een andere constructeur of een teruggetrokken inschrijving gebruiken we de bevestigde finish uit de bronstatus waar de oudere export een individueel resultaat heeft overgeslagen. In [de analyse van Fangio](fangio.md) staan voorbeelden en bronnen.

Eén constructeur kan meerdere onafhankelijke teams hebben geleverd. Als concreet gedocumenteerde uitzondering zijn de March-inschrijvers van 1970 apart gezet. De fabrieksauto's van Amon en Siffert worden zo niet als de teamauto's van Stewart behandeld. Zie [Motor Sport over de March 701](https://www.motorsportmagazine.com/archive/article/march-1971/34/rumblings-march-1971/). Elders gebruiken we de constructeur als benadering. Chassis, motor, upgrades en teamorders kunnen binnen zo'n groep verschillen.

We schatten een langdurig niveau en een afwijking per seizoen tegelijk met geregulariseerde kleinste kwadraten. De straf op het kwadraat van de afwijking bedraagt 4 voor het loopbaanniveau en 11 voor het seizoenseffect. Daardoor kan een uitschieter tegen één teamgenoot het netwerk minder beïnvloeden. Een groep zonder verbindingen met andere teams blijft onzeker. De schatting is retrospectief en gebruikt ook latere ontmoetingen. Indianapolis 1950–1960 heeft een eigen netwerk en referentiegroep.

### Hoe sterk was de auto?

Voor ieder team bepalen we per weekend een maat voor de concurrentiekracht uit finishplaats (47%), kwalificatieplaats (41%) en beschikbare temporeeksen (12%). De plaatscijfers gebruiken de logaritme van de verhouding tussen het aantal achterliggende en voorliggende deelnemers, met een halve deelnemer aan beide kanten om de eerste en laatste plek te kunnen waarderen. We trekken het geschatte niveau van de coureur af. De metingen worden begrensd en slechts gedeeltelijke bezetting krijgt minder gewicht.

Voor de doelrace zelf tellen alleen **andere weekenden** van datzelfde team in het seizoen mee. Per vier GP's afstand daalt het gewicht tot ongeveer 37%. Met weinig bewijs ligt de schatting dichter bij een gemiddelde auto. Bij Indianapolis vergelijken we dezelfde constructeur over verschillende edities. De rijdersterkte uit het teamnetwerk kan nog wel door de doelrace beïnvloed zijn. Dit is dus geen onafhankelijke voorspelling vooraf.

### Hoe bijzonder was het resultaat?

Voor een gemiddelde coureur in deze auto schatten we een kansverdeling over de beschikbare finishplaatsen. Voor de tegenstanders telt ook hun geschatte rijdersterkte mee. Het model van Plackett en Luce kent elke deelnemer een positief gewicht toe, via de exponent van 1,55 maal de geschatte rijdersterkte plus 1,55 maal de autokracht. Voor de minder complete autogegevens vóór 1982 gebruiken we 1,20 als factor voor de auto. De winstkans is het eigen gewicht gedeeld door de som van alle gewichten. De verwachte plaats is één plus de som van de kansen om achter iedere tegenstander te eindigen.

De verdeling geldt **onder de bevestigde finishers**. Voor een uitvaller die zelf geen finishscore heeft, tonen we wat de auto tussen die finishers naar verwachting had kunnen bereiken. Het is geen kans op winst met pech, ongevallen en uitval al ingecalculeerd. Daarom hoeven de getoonde winstkansen over de verschillende referentierijders niet tot 100% op te tellen. Voor de veldvergelijking gebruiken we de rang onder de finishende auto's. Op de site blijft de officiële klassering zichtbaar. Die kan afwijken doordat ook een laat uitgevallen auto geklasseerd kan zijn.

Een zege is altijd de beste mogelijke uitslag bij gelijkblijvende tegenstand. De prestatie hangt af van hoe vaak een referentierijder even goed of beter zou eindigen. De helft van de kans op exact dezelfde positie telt mee in deze vergelijking. Het model berekent dit numeriek via twaalf integratiepunten.

We beoordelen diezelfde uitslag op twee schalen die elk voor de helft meewegen. De eerste is de logaritme van de kansverhouding op een slechtere versus betere positie, met de halve kans op gelijkspel aan elke kant. Deze krijgt factor 0,56 en grenzen ±2,2. De tweede geeft extra betekenis aan de voorste plaatsen. Bij een finish op positie r is de waarde 1/r. Het verschil tussen P1 en P2 weegt zo zwaarder dan tussen P16 en P17. We trekken het gemiddelde van 1/r voor de referentierijder af, delen door de wortel van de variantie plus 0,12² en begrenzen op ±2,8. De extra spreiding voorkomt dat een onzekere kansverdeling tot een extreem cijfer leidt. Deze keuzes zijn aannames over wat een prestatie waardevol maakt. Er is geen afzonderlijke premie voor een titel of zege.

De twee schalen samen vormen 80% van de veldvergelijking. De overige 20% waardeert de uitslag zelf, ook wanneer een goede auto de kans op winst groot maakt. Voor rang r onder N finishende auto’s is dit 0,56 × ln((N + 0,5 − r) / (r − 0,5)), begrensd tussen −2,2 en 2,2. Deze keuze geeft de voorste plaatsen extra gewicht. De precieze verhouding is een modelkeuze. [De controles](validatie.md) tonen ook het effect van weglaten.

De racecomponent combineert de uitkomst voor het hele veld (75%) met het directe verschil ten opzichte van de teamgenoot, gecorrigeerd voor diens sterkte (25%). Bij meerdere teamgenoten middelen we die verschillen. Het getoonde aantal gewonnen duels vergelijkt per GP met de best gefinishte andere teamauto. Zonder onderling duel blijft alleen de veldvergelijking over. Boven verwachting presteren met een auto buiten de beste drie teams is apart zichtbaar en levert geen dubbele bonus op.

De schatting is aan de hand van historische uitslagen ontwikkeld en niet onafhankelijk op een toekomstig seizoen getoetst. De winstkansen zijn indicatief. Het model kan lang niet altijd onderscheiden of de auto, de coureur of de strategie beslissend was.

Vanaf 1961 kan de WK-analyse bovendien de punten per finishplaats wegen met de geschatte kansen op die posities. Het gaat om de normale GP-puntenschaal bij volledige afstand, exclusief snelste ronden, sprints en schrapresultaten.

## Wat zeggen de andere onderdelen?

- **Kwalificatie.** Het relatieve tijdverschil wordt afgezet tegen het mediane absolute verschil tussen teamgenoten in hetzelfde jaar. Het duel inclusief de geschatte sterkte van de teamgenoot telt voor 76% en de voor de auto gecorrigeerde veldpositie voor 24%. Zonder duel is de bijdrage van de veldpositie gedempt. Als tijden ontbreken, kan alleen een zwak signaal overblijven uit de bekende kwalificatieplek, een historische startplek vóór 1982 of een gemiste kwalificatie. Zo'n schatting telt nooit als een gemeten tijdsduel.
- **Tempo, alleen ter toelichting.** De [bestaande filters](methode.md) leveren de beste reeksen over vijf en tien ronden. Per lengte moeten minstens zes rijders een geldige reeks hebben. We vergelijken iedere reeks met de mediaan van het veld, schalen naar de spreiding en middelen de twee lengtes. Een correctie voor de auto en een vergelijking met de andere rijder in die auto beperken de invloed van het materiaal. Het gaat nog steeds om twee sterke reeksen per race. Verschillen in verkeer, banden, brandstof en vrije lucht zijn daarmee niet volledig weggenomen.
- **Controle, alleen ter toelichting.** Vanaf ronde vier volgen we per vier ronden hoeveel plaatsen iemand wint of behoudt. De laatste ronde vervalt. Per periode tellen hooguit twee plaatsen winst of verlies. Een positie vasthouden boven het niveau dat de auto doet verwachten weegt extra. Er moeten minstens drie intervallen en voldoende ronden beschikbaar zijn. Deze benadering meet positiebehoud. Zij ziet geen inhaalacties binnen dezelfde ronde en kan pitstops, neutralisaties en tactische beslissingen niet volledig onderscheiden. Er is geen losse bonus voor de winstmarge.

## Uitval en incidenten

Een uitvalbeurt levert normaal gesproken geen finishscore op. Bruikbare eerdere ronden en kwalificatie blijven beschikbaar. Voor uitval door een expliciet gedocumenteerde eigen fout gebruiken we één negatieve racemeting van −1,85 vóór standaardisatie. Bij de bronstatus *Spun off* zonder aanvullend incidentverslag is dat −1,15. Dat laatste is een aanname over de aanleiding van de spin. Contact, een defect of een onduidelijke oorzaak impliceert op zichzelf geen schuld. Een fout die al in een bevestigde finish is verwerkt wordt niet nog eens bestraft. Bij gedeelde ritten en meervoudige starts kennen we geen individuele fout op grond van deze gegevens toe.

De [incidenten met bron en toelichting](incidenten.json) zijn een beperkte selectie, geen uitputtende reconstructie. Met de schakelaar kunnen zowel de handmatige correcties als de spincorrectie worden uitgeschakeld. De referentieverdeling en de autoschattingen blijven gelijk. Vergelijk beide standen bij veelbesproken coureurs.

## Van race naar seizoen

We middelen per onderdeel de ruwe metingen per GP en standaardiseren pas daarna de seizoenswaarden. De referentie gebruikt het gekozen jaar en drie jaren ervoor en erna. Aan het begin en einde van het archief is dit venster korter. Een seizoenscijfer is dus geen gemiddelde van de afgeronde GP-cijfers.

**Voor de race** gebruiken we als midden het gemiddelde van alle bruikbare afzonderlijke finishmetingen in dat venster, vóór incidentcorrecties. Vroeger moest een rijder minstens drie finishes hebben om in de referentiegroep te komen. Bij korte seizoenen selecteerde dat vooral rijders die vaker dan anderen de finish haalden. [Het onderzoek naar dominantie](dominantie.md) laat zien hoe sterk die selectie kon uitpakken.

De spreiding van de seizoensgemiddelden is een gelijk gewogen combinatie van twee schattingen. De eerste is de lokale standaardafwijking van de seizoenprestaties met ten minste drie finishmetingen. De tweede gaat uit van de standaardafwijking van alle losse finishes in het lokale venster. We vermenigvuldigen die met één factor die over alle F1-jaren is geschat. Daarvoor nemen we per seizoen met minstens drie finishes de afwijking van het seizoensgemiddelde ten opzichte van het lokale midden, gedeeld door de lokale spreiding per finish. De factor is de wortel van het gemiddelde van de kwadraten van deze afwijkingen. Dit begrenst de invloed van kleine steekproeven uit korte kalenders. De combinatie is een aanname. Beide uitersten zijn apart getoetst in de [validatie](validatie.md).

**Voor kwalificaties** blijven de seizoenen met minstens drie metingen in het tijdvenster de referentie. Dit onderdeel hangt niet af van het halen van de finish. De losse GP-cijfers gebruiken per onderdeel losse metingen in hetzelfde venster. Indianapolis vormt een eigen referentiegroep.

Het referentiegemiddelde krijgt 5,00. Binnen twee standaardafwijkingen levert één standaardafwijking 1,667 punt op. Daarbuiten naderen de waarden geleidelijk de grenzen van 0 en 10. Voor een absolute afwijking z boven twee gebruiken we 2 + tanh(z − 2) en behouden we het oorspronkelijke teken. De berekening werkt intern in duizendsten.

Bij minder dan 45% van de kalender aan metingen (ondergrens drie) trekken we de afwijking van 5,00 gedeeltelijk terug met de wortel van de dekkingsfractie. Een kwalificerend seizoen vereist starts in minimaal twee derde van de Grands Prix, ten minste drie bevestigde finishes en drie gemeten kwalificatieduels. Indianapolis telt alleen voor de eigen afzonderlijke beoordelingen. Het oorspronkelijke archief bevat ook incidentele dubbelen en gedeelde auto's. Voor de seizoensmeting telt een coureur maximaal één keer per ronde van het kampioenschap.

## Van seizoen naar ranglijst

Voor beide tijdperken gelden dezelfde voorwaarden. Er zijn minstens vijf GP-zeges binnen de gekozen periode nodig. De beste vijf bruikbare jaren tellen van hoog naar laag voor 15%, 25%, 25%, 20% en 15%. Bij tien of vijftien jaar zijn er evenveel bruikbare seizoenen nodig en gelden de gewichten voor groepen van twee of drie seizoenen. De jaren mogen verspreid liggen. De optie voor korte carrières toont vijf of meer zeges en drie of vier bruikbare jaren apart, op basis van het rekenkundig gemiddelde van de beste drie.

Bij de hele loopbaan zijn er ten minste vijf bruikbare jaren nodig voor toelating. De score verwerkt vervolgens elk gemeten jaar binnen de periode. Het gewicht per seizoen is het aantal starts of, indien groter, het aantal racemetingen of kwalificatieduels, met een ondergrens van één, gedeeld door het maximum van drie en 60% van de kalender. Het gewicht kan nooit boven één uitkomen. Het rijdersarchief gebruikt deze loopbaanbeoordeling ook buiten de GOAT-selectie.
Alle gewichten zijn onderzoekskeuzes. Het verschil tussen twee nabije posities hoeft sportief weinig te betekenen. De oorsprong en licenties van de gegevens staan in [Bronnen en hergebruik](bronnen.md).
