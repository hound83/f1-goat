# Wat meet F1 GOAT 2.3?

Een zege in de beste auto kan een grootse prestatie zijn. De vraag is hoeveel van de mogelijkheden een rijder benut, hoe vaak hij dat doet en hoeveel zijn teamgenoot en de rest van het veld daar tegenover zetten.

[Open de lijst](https://hound83.github.io/f1-goat/?v=2.3#goat) · [Verschillen met 2.2 en gevoeligheid](validatie-23.md) · [Toets van de winkansen](terugtest-23.md) · [Toets van het puntenaandeel](dueltest-23.md)

## Van uitslag naar seizoenscijfer

| Onderdeel | Aandeel bij de standaardinstelling | Vraag |
|---|---:|---|
| Veld | 30% | Op welke plaats eindigde de coureur tussen de andere teams en wat mocht je van de auto verwachten? |
| Benutting | 20% | Hoeveel van de punten boven de verwachting wist de coureur nog te pakken? |
| Teamduel | 15% | Hoe groot was het verschil met een teamgenoot en hoe sterk was die in andere duels? |
| Uitvoering | 10% | Wat laten tempo en langdurige positiewisselingen zien? |
| Kwalificatie | 25% | Hoe snel was de coureur ten opzichte van zijn teamgenoot en het veld? |

De eerste vier gewichten vormen samen het ruwe racecijfer. Dat krijgt na kalibratie een gewicht van 75%. De percentages geven dus de gekozen weging weer. Ze zijn geen uitsplitsing van de oorzaken van een eindresultaat. Bij het ontbreken van bruikbare duels of rondetijden neemt de veldvergelijking hun gewicht over. Bij het ontbreken van de hele race- of kwalificatiemeting telt alleen het beschikbare deel.

### Voorbeeld uit 2023

Op de vaste GP-schaal haalde Max Verstappen 521 van 550 mogelijke punten. De gemiddelde vervanger komt in diezelfde 22 races op ongeveer 303. Verstappen benutte dus ongeveer 218 van de 247 extra punten die nog te verdienen waren, ofwel **88,3%**. Naast die uitkomst laat zijn profiel zien wat de tweede Red Bull deed. In 20 GP’s haalden beide coureurs individueel de finish. In Jeddah verstoorde een defect de kwalificatie. Daardoor blijven er 19 vergelijkbare duels over, waarvan Verstappen er 18 won.

[Verstappen 2023](https://hound83.github.io/f1-goat/?v=2.3#coureur?id=max_verstappen&jaar=2023) · [Pérez 2023](https://hound83.github.io/f1-goat/?v=2.3#coureur?id=perez&jaar=2023) · [Bronnen over de balans van de Red Bull](incidenten-23.md)

## Eerst de auto en de tegenstand schatten

1. We schatten de sterkte van een rijder en diens seizoen samen met die van de constructeur per seizoen en per blok van drie GP’s. Een Plackett–Luce-model gebruikt de volgorde van de finishers, kwalificatie en tempo. De waarnemingen van een race vormen één rangorde. Verschillen tussen teamgenoten helpen de bijdrage van de auto te scheiden van die van de coureur.
2. Daarnaast kijken we naar beide auto's in omliggende GP’s, met correctie voor de geschatte sterkte van de rijders. Verder weg gelegen races tellen minder zwaar. De gezamenlijke schatting en deze lokale schatting krijgen elk de helft van het gewicht. Een veranderende auto kan hierdoor binnen een seizoen stijgen of zakken.
3. De autoschatting voor een GP laat die GP en elk vijfde weekend in hetzelfde deel van de steekproef weg. De terugtest laat juist aaneengesloten blokken weg. De uitslagen van latere GP’s mogen bij deze terugblik meehelpen. De finishers staan vast. Dit levert geen voorspelling vooraf van uitval of van de uitslag.
4. Een gemiddelde vervanger heeft het gemiddelde geschatte rijdersniveau van dat seizoen, gewogen naar starts. De twee sterkere referenties liggen op het 75e en 90e percentiel. Het model verdeelt de winstkans eerst onder teams en daarna onder hun auto's. De verdeling vanaf P2 volgt uit de relatieve sterkte van de overgebleven auto's.
5. Bij de individuele puntenverwachting krijgt de teamgenoot een sterkte uit zijn vergelijkingen met andere coureurs. Bij gebrek aan informatie valt die sterkte terug naar het seizoensgemiddelde. De losse vergelijking van winkansen op het profiel gebruikt de geschatte bezetting van het hele veld. Die twee vragen hebben dus iets andere uitgangspunten.

Een auto die voor verschillende coureurs anders aanvoelt is moeilijk te identificeren aan de hand van de uitslagen. De vormgrafiek, de prestaties van de tweede auto, dubbele podiumplaatsen, één-twees en vergelijkingen met eerdere en latere teamgenoten kunnen deze uitleg ondersteunen. De uitspraken over Singapore en Suzuka in 2023 en de terugblik van Adrian Newey zijn context voor beide rijders. De berekening kent geen vooraf gekozen omslagdatum, coureursbonus of straf op grond van een contractbeslissing.

## De vijf onderdelen in detail

**Veld.** We halen de andere auto's van het eigen team uit de vergelijking van posities. Voor plek r in een veld van N auto's is L(r) = ln((N + 0,5 − r) / (r − 0,5)). De ruwe meting is 0,36 × L(werkelijk) + 0,62 × (L(werkelijk) − L(verwacht)), begrensd op ±2,65. Een eerste plaats houdt daardoor eigen waarde, ook als het team vooraf sterk wordt ingeschat.

**Benutting.** Alle jaren gebruiken 25, 18, 15, 12, 10, 8, 6, 4, 2 en 1 punt. Alleen meetellende individuele GP-finishes doen mee, zonder sprintpunten of bonussen. Voor n finishes, P behaalde punten en E verwachte punten is de beschikbare ruimte R = 25n − E. De benutting is (P − E) / R. We vermenigvuldigen die verhouding met 2,4 en begrenzen de uitkomst op ±2,4. Het gewicht binnen dit onderdeel is min(1, E / (2n)) × R / (R + 25). Het restant gaat terug naar de veldvergelijking. Dit dempt zowel kleine verwachtingen achterin als een bijna onhaalbaar kleine resterende ruimte vooraan. Bij R = 0 gebruiken we alleen de veldvergelijking. Voor een losse GP gebruiken we 3 in plaats van 25 als demping. Een ander weekend kan de benutting voor een losse GP dus niet rechtstreeks verhogen. In het seizoenscijfer gebruiken we de totalen.

**Teamduel.** Voor de onafhankelijke inschatting van de teamgenoot verwijderen we alle directe duels tussen het tweetal, ook in andere jaren en bij andere teams. De overige duels lopen van negen jaar eerder tot negen jaar later. Iedere drie jaar halveert het gewicht. Een geregulariseerde kleinste-kwadratenschatting met strafgewicht 4 dempt uitschieters wanneer weinig andere tegenstanders beschikbaar zijn. In het raceonderdeel telt 0,76 maal het verschil in logposities, begrensd op ±1,85, plus 0,68 maal de geschatte sterkte van de teamgenoot. Zonder onafhankelijke schatting gebruiken we 70% van de onderlinge meting. Bij meerdere teamgenoten nemen we het gemiddelde van de bruikbare metingen. De correctie ondervangt een deel van de cirkelredenering. De gezamenlijke autoschatting gebruikt wel beide rijders.

**Uitvoering.** We vergelijken reeksen van vijf en tien ronden met het veld en waar mogelijk de teamgenoot. Voor positiewisselingen kijken we naar twee opeenvolgende auto's die van volgorde wisselen en die volgorde vier meetpunten vasthouden. We corrigeren voor de geschatte sterkte, verloren plaatsen in de kwalificatie en de frequentie van wisselingen op hetzelfde circuit in omliggende jaren. De factor voor circuitmoeilijkheid is maximaal 1,6. De verkeersbijdrage is maximaal ±0,308 op de ruwe temposchaal. Een rijder die voortdurend op P1 ligt, mist daardoor geen verplicht aantal inhaalacties. Pitstops, neutralisaties en strategie zijn niet volledig te onderscheiden. De meting is een benadering en geen telling van inhaalacties op de baan.

**Kwalificatie.** Alleen kwalificatiegegevens bepalen het geschatte niveau van de teamgenoot en de kwalificatiereferentie voor de auto. We nemen de laatste gezamenlijke bruikbare sessie en begrenzen extreme gaps geleidelijk. Een tijd uit een eerdere ronde mag bruikbaar blijven na een defect. Het [overzicht van kwalificatiecorrecties](kwalificatie.md) beschrijft de regels.

## Welke resultaten blijven staan?

Technische uitval krijgt geen fictieve finish. Gedeelde auto's tellen eenmaal mee als tegenstander. Bij een gedocumenteerde eigen fout met uitval is de ruwe waarde −1,85. Bij een afzonderlijk geregistreerde spin zonder andere toedracht is die −1,15. Beide correcties kun je uitzetten. Een botsing alleen is onvoldoende om schuld toe te wijzen. Voor [teamorders, schade en onvergelijkbare races](incidenten-23.md) is afzonderlijk vastgelegd of het racecijfer of alleen het duel vervalt. Het overzicht is handmatig en onvolledig.

De standaardisatie vergelijkt met tijdgenoten binnen drie jaar aan weerszijden van het seizoen. Het racecijfer per seizoen gebruikt het gemiddelde van de lokale spreidingsmaat en een over alle jaren gedeelde spreidingsmaat met lokale schaal. Bij weinig gegevens krimpt een cijfer naar 5. Boven twee standaardafwijkingen loopt de schaal geleidelijk af richting 10, met een symmetrische ondergrens richting 0. Er is geen minimum voor een wereldkampioen.

### Wat telt één keer?

De uitslag, benutting en het teamduel hangen onderling samen. Door het eigen team weg te laten uit de veldpositie, de teamgenoot via anderen te schatten en vaste gewichten te gebruiken beperken we de overlap. Ze verdwijnt niet volledig. Daarom tellen de volgende zaken alleen als toelichting.

- Het aandeel in de GP-punten naast de teamgenoot en de schatting voor een gemiddelde vervanger. Alleen gezamenlijke, vergelijkbare finishes met voldoende externe informatie worden getoond.
- De WK-marge, de invloed van de teamgenoot en de historische [WK-herberekening](wk-uitleg.md). Het historische WK volgt andere regels dan de vaste GP-schaal.
- De proef met één auto. Eerst wordt de uitgangspositie op de 25-puntenschaal bepaald. Daarna blijft telkens één rijder bij het betreffende team over. Iedereen achter een verwijderde auto schuift op. Elk scenario herberekent de andere teams. Alleen een exact behouden positie in de top vier geldt als bijzonder resultaat. De seizoenslijst toont vanaf 1958 alleen complete vergelijkingen. Strategie en raceverloop blijven gelijk.

## Van seizoenen naar GOAT

Alle rijders blijven vindbaar. Een bruikbaar jaar vereist starts in twee derde van de GP’s en minstens drie individuele finishes en drie gemeten kwalificatieduels. Indianapolis valt buiten de GOAT-selectie. Er zijn minstens vijf overwinningen en vijf bruikbare jaren nodig. Van hoog naar laag wegen de vijf beste jaren voor 15%, 25%, 25%, 20% en 15%. Bij tien of vijftien jaar gelden die gewichten per groep van twee of drie. Een lange loopbaan levert op zichzelf geen bonus op. De loopbaanstand gebruikt alle gemeten jaren met correctie voor dekking. Korte carrières met vijf zeges en drie of vier bruikbare jaren hebben een eigen lijst.

Modern filtert de jaren vóór 1982 weg. De onderliggende metingen blijven gelijk. De stabiliteitscontrole trekt 600 keer blokken van drie opeenvolgende weekends met teruglegging. Iedere rijder in dat seizoen krijgt dezelfde getrokken blokken. We berekenen de benutting en selectie van de beste jaren opnieuw. De parameters, toelating en schaal blijven vast. Dit meet de gevoeligheid voor de geselecteerde GP’s. Het interval bevat dus niet alle onzekerheid over de historische volgorde.
