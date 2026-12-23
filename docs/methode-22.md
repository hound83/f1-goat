# F1 GOAT 2.2

[Open de lijst](https://hound83.github.io/f1-goat/?v=2.2#goat) · [Controle op 1.161 GP’s](validatie-22.md) · [Kwalificatiecorrecties](kwalificatie.md) · [Bronnen en licenties](bronnen.md)

Een dominante auto maakt veel zeges mogelijk. Wat maakt de prestatie van één coureur dan bijzonder? We bekijken de prestaties van beide auto’s, de kwaliteit van hun rijders en het hele veld. Op een profiel zie je eerst welke seizoenen meetellen. De uitleg en de modelproeven staan eronder.

## Voorbeeld met Red Bull

In 2023 won Verstappen 19 van de 22 GP’s. Pérez won er twee. Bij de vergelijking over alle 22 finishes van Verstappen zit Pérez nog in de andere auto wanneer hij finisht. Een vervanger op het gemiddelde niveau van de coureurs uit 2023 komt op 5,47 verwachte zeges. Op de grens van de beste tien procent wordt dat 10,33.

Dat is een ander scenario dan twee gemiddelde coureurs bij Red Bull. Daarvoor nemen we alleen de 20 races waarin beide auto’s finishten. De tegenstand is nu voor beide stoeltjes gelijk. De uitkomst is een modelverwachting. Door de aanname van dezelfde finishers, strategie en omstandigheden kun je het verschil niet lezen als een bewezen aantal zeges dat de rijder persoonlijk toevoegde.

## De gezamenlijke schatting

We houden steeds een vijfde van de raceweekenden buiten de schatting. Voor het cijfer van een race laten we de GP zelf en de weekenden op intervallen van vijf wedstrijden buiten de trainingsgroep. Hierdoor kunnen de GP’s ervoor en erna wel informatie over de auto geven. Dit is een terugblik. Bij de strengere controle in het rapport laten we aaneengesloten blokken weg.

Twee modellen leveren elk de helft van de logaritmische sterkte. De keuze volgt uit de terugtest. Het gezamenlijke model benut de hele volgorde. Het lokale model reageert op veranderingen in de vorm van een team. Afzonderlijk leverden ze minder evenwichtige resultaten over winnaar en finishvolgorde.

1. **Gezamenlijk model.** Voor een auto met rijder is de logsterkte de som van het langetermijnniveau van de rijder, de afwijking in het seizoen, de sterkte van het team dat jaar en een afwijking per drie GP’s. Een Plackett–Luce-model schat de kans op de volledige finishvolgorde. Elke volgende plaats wordt verdeeld over de overgebleven auto’s. De gewichten van finishvolgorde, kwalificatievolgorde en beschikbare temporeeksen zijn 1, 0,42 en 0,12. Tijdverschillen tussen teamgenoten krijgen een robuuste verliesfunctie. Dezelfde GP levert dus geen reeks onafhankelijke overwinningen op.
2. **Lokale schatting.** Het netwerk van teamgenoten uit [2.1](model-uitleg.md) schat het niveau van een rijder en diens seizoen. Van de voor het veld geschaalde prestaties van beide rijders trekken we hun afzonderlijke niveaus af. Finish, kwalificatie en tempo wegen bij beschikbare data 47, 41 en 12 procent. Nabije weekenden wegen zwaarder, met een exponentiële afname over vier GP’s. De juiste vragen zijn hoe sterk iemand normaal rijdt en welk deel van de prestatie beide auto’s gemeen hebben.

De eerste schatting gebruikt een maximum van de posterior met normale priors. De precisies van niveau, jaar, teamjaar en teamfase zijn 1,3, 4, 0,35 en 2,4. Aangrenzende rijdersjaren en teamfasen worden gekoppeld met precisies 1,25 en 2. Dat dempt uitschieters wanneer er weinig bewijs is. Dit is een puntschatting. Een afzonderlijke parameter voor hoe goed één rijder bij één specifieke auto past is te lastig te onderscheiden van vorm en teamkwaliteit en zit daarom niet als losse term in het cijfer.

Gedeelde ritten tellen in de verwachting één keer als tegenstander en krijgen geen individuele finishmeting. Voor oude klantenteams geldt de constructeur meestal als benadering. Indianapolis heeft een aparte groep en telt niet mee voor de GOAT-selectie. De schatting van een team met weinig andere deelnames is onzeker.

## Van teamkans naar individuele winstkans

Noem de sterktes van de auto’s met hun rijder s. Tel binnen elk team de sterktes op. Voor de eerste plaats rekenen we in twee stappen.

1. Verhef elke teamsom tot de macht 1,35. Deel door de som van die waarden over de teams.
2. Verdeel deze kans binnen het team naar verhouding van de individuele sterktes tot de macht 1,55. Vóór 1982 gebruiken we 2,0 voor de onderlinge verdeling. Die tijdvakken verschillen in teamgrootte, betrouwbaarheid en beschikbaarheid van gegevens.

Het product is de individuele winstkans. Alle echte finishers samen krijgen 100 procent. Na P1 geldt de gewone Plackett–Luce-verdeling voor de rest. Twaalfpuntskwadratuur geeft de plaatskansen voor de vergelijking met een vervanger. De machten zijn afgeronde kalibratiekeuzes op het historische archief. De vroege en recente periode worden afzonderlijk gecontroleerd. De teamkans omvat ook de twee rijders en is geen zuivere meting van het chassis.

De referenties gebruiken het gemiddelde, het 75e en het 90e percentiel van de geschatte logniveaus van de starters in hetzelfde seizoen. Elke start telt één keer. Een vaste rijder weegt dus zwaarder dan een incidentele invaller. Dit zijn relatieve niveaus, geen aanspraak op gelijke absolute rijkwaliteit door de decennia. Bij elke vervanging veranderen het veld en de noemer opnieuw. De kansen van verschillende vervangers hoeven samen geen 100 procent te zijn.

## Waar komt het cijfer vandaan?

- **Race.** De verwachte plaats, kans op minstens zo’n resultaat en het extra gewicht van de voorste posities volgen uit de nieuwe plaatsverdeling. De ruwe veldscore weegt voor 80% de afwijking van de referentie en voor 20% de bereikte positie zelf. Is er een vergelijkbare teamgenoot, dan weegt de veldscore voor 75% en het onderlinge verschil gecorrigeerd voor diens sterkte voor 25%. In een weekend met een gedocumenteerde kwalificatieonderbreking laten we de aparte duelterm voor het betrokken paar weg. De uitslag blijft onderdeel van de veldvergelijking en de beschrijvende dueltelling. Een reguliere startplek levert geen afzonderlijke inhaalbonus op.
- **Kwalificatie.** Normaal telt het laatste geldige gezamenlijke tijdsverschil voor 76% en de voor de auto gecorrigeerde veldpositie voor 24%. Het tijdsverschil wordt robuust begrensd. Bij een zeer afwijkende sessie zonder bevestigde oorzaak weegt een eerder duel 45% en de officiële klassering 55%. Bij een gedocumenteerd technisch probleem vervallen de getroffen sessie, latere sessies en de eindrang als bewijs. De bronlijst is onvolledig en dekt vooral de jaren met meerdere sessies.
- **Uitval.** Technische uitval is geen finishverlies. Alleen gedocumenteerde eigen fouten en ongecorrigeerde spins krijgen de bestaande eenmalige negatieve meting. Dit is uit te zetten. De precieze oorzaak van een botsing is vaak onbekend. Teamorders, de invloed van een safetycar, schade en prestaties op regen- of stratencircuits zijn niet systematisch gecorrigeerd.
- **Van weekend naar seizoen.** We middelen de ruwe metingen per onderdeel en gebruiken de lokale referenties uit 2.1. Bij n waarnemingen uit N races beperken we het gewicht bovendien tot de wortel van n(N+1) gedeeld door N(n+1). Een volledig seizoen behoudt zijn gewicht. De weging is standaard 65% race en 35% kwalificatie, genormaliseerd over beschikbare onderdelen. Tempo en positiebehoud staan apart ter toelichting. Er is geen minimum voor kampioenen, geen vaste bonus voor een zege en geen Elo-piek in de score.

## Selectie en controles op het profiel

Alle 867 coureurs zijn vindbaar. Voor 21 ontbreekt een bruikbare meting en blijft de neutrale startwaarde 5,00 staan. Voor de GOAT-lijst vragen we vijf overwinningen en standaard vijf geldige seizoenen. Een seizoen vereist deelname aan twee derde van de GP’s, drie individuele finishes en drie tijdsduels. De vijf beste seizoenen wegen in volgorde 15, 25, 25, 20 en 15 procent. Er zijn ook 10, 15 en de hele loopbaan. Drie of vier geldige jaren met minimaal vijf zeges krijgen een eigen lijst. Modern is uitsluitend een filter vanaf 1982.

- **Tweede auto.** Verwijder bij elk team de hoogst geklasseerde auto. Wie blijft er vooraan? Vergelijk dat met het aantal dubbele podiums en 1–2’s. Beide rijders zitten al in de modelschatting. De indicatoren leveren geen extra punten op.
- **Uitzonderlijke seizoenen.** We berekenen de volledige verdeling van het aantal zeges exact met de Poisson-binomiale verdeling. Dit vermijdt toevalsruis van een beperkt aantal simulaties. De races zijn hierbij onafhankelijk bij vaste kansen, bekende finishers en gelijke omstandigheden. De band is geen volledige onzekerheidsmarge voor uitval of autokwaliteit.
- **Kampioenschap.** De [WK-herberekening](wk-uitleg.md) schuift uitslagen door. Bij een volledig gezamenlijk seizoen vergelijken we de twee marges tegenover dezelfde externe rivaal, steeds zonder de andere teamgenoot. Dit beperkt het gedeelde teamvoordeel, maar corrigeert niet volledig voor betrouwbaarheid of kwaliteit van de teamgenoot. De proef verandert het cijfer niet.
- **Andere wedstrijden.** Bij 600 herhalingen trekken we per jaar aaneengesloten blokken van drie GP’s met teruglegging. De kalender loopt bij het einde door vanaf het begin. Hetzelfde blok geldt voor alle deelnemers. We kiezen telkens de beste jaren opnieuw. De fit, toelating en schaal blijven vast. Ontbreekt een onderdeel in een trekking volledig, dan behouden we het oorspronkelijke onderdeel. De percentages meten gevoeligheid voor wedstrijdselectie. Een langere loopbaan kan meer kansen op vijf topjaren geven. Daarom tonen we ook het resultaat binnen zeven actieve jaren en zonder het sterkste seizoen.
- **Andere teamgenoten.** Een afzonderlijke controle past een regulier netwerk van directe race- en kwalificatieverschillen toe, met één niveau per rijder en kwadratische straf 4. We verwijderen alle onderlinge metingen tussen de rijder en zijn zwaarst vertegenwoordigde teamgenoot, ook in andere jaren. Als er geen indirecte verbinding overblijft melden we dat. Deze controle wijzigt de hoofdscore niet.

De code staat in [fit.mjs](fit.mjs), [model.mjs](model.mjs), [context.mjs](context.mjs) en [evidence.mjs](evidence.mjs). De tests en reproduceerbare berekeningen staan in de [repository](https://github.com/hound83/f1-goat).
