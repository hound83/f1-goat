# F1 GOAT · hoe de cijfers ontstaan

De index schat prestaties ten opzichte van tijdgenoten. Dezelfde berekening geldt voor alle geregistreerde coureurs, vanaf één deelname. De selectie voor de GOAT-lijst volgt pas na het berekenen van de scores. De namen van favoriete coureurs, titels en vooraf gewenste posities spelen geen rol in de formules.

## Eén beoordeling per Grand Prix

Voor **Alle tijden** tellen het raceresultaat (65%) en de kwalificatie (35%) mee. **Modern** begint in 1982 en combineert race (55%), kwalificatie (25%), tempo (12%) en controle (8%). Bij een ontbrekend onderdeel worden de resterende gewichten naar verhouding verdeeld. Een beoordeling op grond van alleen een kwalificatie zegt weinig over de race. Als er geen bruikbare metingen zijn, tonen we de neutrale startwaarde 5.000. Die geeft alleen aan waar de schatting begint.

### Wie reed in vergelijkbaar materiaal?

We koppelen coureurs via hun teamgenoten. Van ieder paar gebruiken we het procentuele tijdverschil in de laatste gezamenlijke kwalificatiesessie en het onderlinge verschil in finishpositie als beiden gefinisht zijn. Bij meerdere teamgenoten krijgt ieder paar minder gewicht. Gedeelde auto's en meervoudige deelnames van dezelfde rijder in één GP vervallen voor deze duels.

Eén constructeur kan meerdere onafhankelijke teams hebben geleverd. Als concreet gedocumenteerde uitzondering zijn de March-inschrijvers van 1970 apart gezet. De fabrieksauto's van Amon en Siffert worden zo niet als de teamauto's van Stewart behandeld. Zie [Motor Sport over de March 701](https://www.motorsportmagazine.com/archive/article/march-1971/34/rumblings-march-1971/). Elders gebruiken we de constructeur als benadering. Chassis, motor, upgrades en teamorders kunnen binnen zo'n groep verschillen.

We schatten een langdurig niveau en een afwijking per seizoen tegelijk met geregulariseerde kleinste kwadraten. De straf op het kwadraat van de afwijking bedraagt 4 voor het loopbaanniveau en 11 voor het seizoenseffect. Daardoor kan een uitschieter tegen één teamgenoot het netwerk minder beïnvloeden. Een groep zonder verbindingen met andere teams blijft onzeker. De schatting is retrospectief en gebruikt ook latere ontmoetingen. Indianapolis 1950–1960 heeft een eigen netwerk en referentiegroep.

### Hoe sterk was de auto?

Voor ieder team bepalen we per weekend een maat voor de concurrentiekracht uit finishplaats (47%), kwalificatieplaats (41%) en beschikbare temporeeksen (12%). De plaatscijfers gebruiken de logaritme van de verhouding tussen het aantal achterliggende en voorliggende deelnemers, met een halve deelnemer aan beide kanten om de eerste en laatste plek te kunnen waarderen. We trekken het geschatte niveau van de coureur af. De metingen worden begrensd en slechts gedeeltelijke bezetting krijgt minder gewicht.

Voor de doelrace zelf tellen alleen **andere weekenden** van datzelfde team in het seizoen mee. Per vier GP's afstand daalt het gewicht tot ongeveer 37%. Met weinig bewijs ligt de schatting dichter bij een gemiddelde auto. Bij Indianapolis vergelijken we dezelfde constructeur over verschillende edities. De rijdersterkte uit het teamnetwerk kan nog wel door de doelrace beïnvloed zijn. Dit is dus geen onafhankelijke voorspelling vooraf.

### Hoe bijzonder was het resultaat?

Voor een gemiddelde coureur in deze auto schatten we een kansverdeling over de beschikbare finishplaatsen. Voor de tegenstanders telt ook hun geschatte rijdersterkte mee. Het model van Plackett en Luce kent elke deelnemer een positief gewicht toe, via de exponent van 1,55 maal de geschatte rijdersterkte plus 1,55 maal de autokracht. Voor de minder complete autogegevens vóór 1982 gebruiken we 1,20 als factor voor de auto. De winstkans is het eigen gewicht gedeeld door de som van alle gewichten. De verwachte plaats is één plus de som van de kansen om achter iedere tegenstander te eindigen.

De verdeling geldt **onder de bevestigde finishers**. Voor een uitvaller die zelf geen finishscore heeft, tonen we wat de auto tussen die finishers naar verwachting had kunnen bereiken. Het is geen kans op winst met pech, ongevallen en uitval al ingecalculeerd. Daarom hoeven de getoonde winstkansen over de verschillende referentierijders niet tot 100% op te tellen.

Een zege is altijd de beste mogelijke uitslag bij gelijkblijvende tegenstand. De prestatie hangt af van hoe vaak een referentierijder even goed of beter zou eindigen. De helft van de kans op exact dezelfde positie telt mee in deze vergelijking. Het model berekent dit numeriek via twaalf integratiepunten.

We beoordelen diezelfde uitslag op twee schalen die elk voor de helft meewegen. De eerste is de logaritme van de kansverhouding op een slechtere versus betere positie, met de halve kans op gelijkspel aan elke kant. Deze krijgt factor 0,56 en grenzen ±2,2. De tweede geeft extra betekenis aan de voorste plaatsen. Bij een finish op positie r is de waarde 1/r. Het verschil tussen P1 en P2 weegt zo zwaarder dan tussen P16 en P17. We trekken het gemiddelde van 1/r voor de referentierijder af, delen door de wortel van de variantie plus 0,12² en begrenzen op ±2,8. De extra spreiding voorkomt dat een onzekere kansverdeling tot een extreem cijfer leidt. Deze keuzes zijn aannames over wat een prestatie waardevol maakt. Er is geen afzonderlijke premie voor een titel of zege.

De racecomponent combineert de uitkomst voor het hele veld (75%) met het directe verschil ten opzichte van de teamgenoot, gecorrigeerd voor diens sterkte (25%). Zonder onderling duel blijft alleen de veldvergelijking over. Boven verwachting presteren met een auto buiten de beste drie teams is apart zichtbaar en levert geen dubbele bonus op.

De verdeling is verkend op historische uitslagen. Vergeleken met een eerste versie met factor 0,91 voor zowel auto als rijder daalde het gemiddelde logverlies voor de winnaar in 1950–1981 van 1,69 naar 1,51, in 1982–2013 van 1,61 naar 1,35 en vanaf 2014 van 1,69 naar 1,37. Ook het gemiddelde verlies per finishplaats daalde in alle drie tijdvakken. Hierbij gebruikten we de eigen rijdersterkte van alle finishers, alleen GP's waar de winnaar een bevestigde finish had. Het is een controle op dezelfde steekproef die voor de schatting is gebruikt. Het model onderschat in de recentste periode nog steeds het aandeel overwinningen van het sterkst geschatte team. De winstkansen zijn indicatief.

Vanaf 1961 kan de WK-analyse bovendien de punten per finishplaats wegen met de geschatte kansen op die posities. Het gaat om de normale GP-puntenschaal bij volledige afstand, exclusief snelste ronden, sprints en schrapresultaten.

## Wat zeggen de andere onderdelen?

- **Kwalificatie.** Het relatieve tijdverschil wordt afgezet tegen het mediane absolute verschil tussen teamgenoten in hetzelfde jaar. Het duel inclusief de geschatte sterkte van de teamgenoot telt voor 76% en de voor de auto gecorrigeerde veldpositie voor 24%. Zonder duel is de bijdrage van de veldpositie gedempt. Als tijden ontbreken, kan alleen een zwak signaal overblijven uit de bekende kwalificatieplek, een historische startplek vóór 1982 of een gemiste kwalificatie. Zo'n schatting telt nooit als een gemeten tijdsduel.
- **Tempo.** De [bestaande filters](methode.md) leveren de beste reeksen over vijf en tien ronden. Per lengte moeten minstens zes rijders een geldige reeks hebben. We vergelijken iedere reeks met de mediaan van het veld, schalen naar de spreiding en middelen de twee lengtes. Een correctie voor de auto en een vergelijking met de andere rijder in die auto beperken de invloed van het materiaal. Het gaat nog steeds om twee sterke reeksen per race. Verschillen in verkeer, banden, brandstof en vrije lucht zijn daarmee niet volledig weggenomen.
- **Controle.** Vanaf ronde vier volgen we per vier ronden hoeveel plaatsen iemand wint of behoudt. De laatste ronde vervalt. Per periode tellen hooguit twee plaatsen winst of verlies. Een positie vasthouden boven het niveau dat de auto doet verwachten weegt extra. Er moeten minstens drie intervallen en voldoende ronden beschikbaar zijn. Deze benadering meet positiebehoud. Zij ziet geen inhaalacties binnen dezelfde ronde en kan pitstops, neutralisaties en tactische beslissingen niet volledig onderscheiden. Er is geen losse bonus voor de winstmarge.

## Uitval en incidenten

Een uitvalbeurt levert normaal gesproken geen finishscore op. Bruikbare eerdere ronden en kwalificatie blijven beschikbaar. Voor uitval door een expliciet gedocumenteerde eigen fout gebruiken we één negatieve racemeting van −1,85 vóór standaardisatie. Bij de bronstatus *Spun off* zonder aanvullend incidentverslag is dat −1,15. Dat laatste is een aanname over de aanleiding van de spin. Contact, een defect of een onduidelijke oorzaak impliceert op zichzelf geen schuld. Een fout die al in een bevestigde finish is verwerkt wordt niet nog eens bestraft.

De [incidenten met bron en toelichting](incidenten.json) zijn een beperkte selectie, geen uitputtende reconstructie. Met de schakelaar kunnen zowel de handmatige correcties als de spincorrectie worden uitgeschakeld. De referentieverdeling en de autoschattingen blijven gelijk. Vergelijk beide standen bij veelbesproken coureurs.

## Van race naar seizoen

We middelen per onderdeel de ruwe metingen per GP en standaardiseren pas daarna de seizoenswaarden. De referentie bestaat uit rijderseizoenen met minstens drie metingen in hetzelfde jaar en drie jaren ervoor en erna. Aan het begin en einde van het archief is dit venster korter. Binnen twee standaardafwijkingen levert één standaardafwijking 1.667 indexpunten op. Het referentiegemiddelde krijgt 5.000. Grotere afwijkingen naderen geleidelijk de grenzen van 0 en 10.000. Voor een absolute afwijking z boven twee gebruiken we 2 + tanh(z − 2) en behouden we het oorspronkelijke teken. Voor afzonderlijke races gebruiken we dezelfde schaal met losse GP-metingen als referentie. Een seizoenscijfer is daardoor geen gemiddelde van de afgeronde GP-cijfers.

Bij minder dan 45% van de kalender aan metingen (ondergrens drie) trekken we de afwijking van 5.000 gedeeltelijk terug met de wortel van de dekkingsfractie. Een kwalificerend seizoen vereist starts in minimaal twee derde van de Grands Prix, ten minste drie bevestigde finishes en drie gemeten kwalificatieduels. Modern vereist daarnaast drie bruikbare tempometingen. Indianapolis telt alleen voor de eigen afzonderlijke beoordelingen. Het oorspronkelijke archief bevat ook incidentele dubbelen en gedeelde auto's. Voor de seizoensmeting telt een coureur maximaal één keer per ronde van het kampioenschap.

Alle gewichten zijn onderzoekskeuzes. Het verschil tussen twee nabije posities hoeft sportief weinig te betekenen. De oorsprong en licenties van de gegevens staan in [Bronnen en hergebruik](bronnen.md).
