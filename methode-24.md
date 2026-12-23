> Historisch document. Versie 2.5 vervangt deze beoordeling. Bekijk de [gecorrigeerde methode](methode-25.md) en [actuele cijfers](https://hound83.github.io/f1-goat/).

# F1 GOAT 2.4 · van startplek naar raceprestatie

De [site](https://hound83.github.io/f1-goat/?v=2.4#prestaties) toont de race, de kwalificatie en het weekend apart. Voor een volledig weekend tellen de eerste twee standaard voor 75% en 25%. Voor de afzonderlijke lijsten telt alleen de gekozen sessie. Een volledige weekendranglijst vraagt ook een gemeten kwalificatieduel. De schakelaar Modern filtert vanaf 1982. De schaal en de berekening veranderen daarbij niet.

## Dezelfde auto vanaf dezelfde startplek

De basis voor auto en rijder komt uit [2.3](methode-23.md). Bij de autoschatting blijft het beoordeelde weekend buiten de schatting. Voor de beoordeling van de sterkte van een teamgenoot wordt de rechtstreekse combinatie van die twee coureurs apart gehouden. De auto, de rijder en de interactie tussen beide zijn nooit volledig uit uitslagen te scheiden.

Per GP simuleren we met een vaste seed 10.000 uitslagen vanaf de geregistreerde startplekken en 10.000 zonder de startinformatie. Naast de geschatte bezetting vervangen we steeds één coureur door een gemiddelde rijder uit dat seizoen en daarna door een sterke rijder op het 90e percentiel. De overige auto's en de beschikbare finishplaatsen blijven gelijk. De variant met startpositie telt mee. Van 1.172 wedstrijden gebruiken er 1.081 een gewone grid. In 44 races benaderen we startcode nul met een plaats achteraan. In 47 gevallen gebruiken we geen startcorrectie, bijvoorbeeld door gedeelde auto's. Eerdere jaren gebruiken een verband dat op latere data is geschat.

De kans op de zege volgt uit het gewicht van 2.3 tot de macht 0,700 maal de startplaats tot de macht −0,805, genormaliseerd over de finishers. Voor de resterende posities gebruiken we de snelheidsschatting tot de macht 0,546 maal de startplaats tot de macht −0,593 in een Plackett–Luce-volgorde. Zie [de simulatiecode](../tools/sim24.mjs) voor de precieze coëfficiënten en de behandeling van onbekende startplaatsen. Met dezelfde toevalsgetallen vergelijken we de bezetting en de vervangers.

Bij een technische uitval wordt geen fictieve finish voorspeld. De simulatie kent de finishers achteraf en gebruikt andere raceweekenden, ook later in het seizoen. De uitkomst is dus conditioneel. De proef simuleert geen motorpech, regen, bandenkeuze of herstarts. Een lage winkans geeft op zichzelf geen bonus.

## Vijf onderdelen van de race

| Onderdeel | Aandeel | Wat wordt gemeten |
|---|---:|---|
| Uitslag | 30% | Positie tussen finishers en verschil met de gemiddelde vervanger vanaf dezelfde startplek |
| Tempo | 25% | Twee vergelijkbare reeksen van vijf en tien ronden, gecorrigeerd voor auto en zo mogelijk teamgenoot. Bij uiteenlopende reeksen daalt het gewicht van het signaal |
| Teamgenoot | 15% | Het onderlinge verschil met correctie voor resultaten in andere combinaties |
| Opmars | 15% | Winst in de eerste ronde onder finishers, blijvende positiewisselingen en herstel dat standhoudt tot de slotfase |
| Controle | 15% | Posities op opeenvolgende ronden, ten opzichte van verwachting en veld, en aandeel van de ronden aan de leiding |

De schaal voor plaats r bij n finishers is L(r) = ln((n + 0,5 − r) / (r − 0,5)). Het eerste onderdeel is 0,32 L(werkelijk) + 0,63 × (L(werkelijk) − L(verwacht)), begrensd op ±2,65. Zo houdt winnen waarde als de auto goed is. De verwachte plek is een gemiddelde over simulaties. Er is geen aparte aftrek voor een slechte kwalificatie bij de opmars.

Positiewisselingen zijn benaderingen. Het model zoekt wisselingen die meerdere ronden aanhouden en vergelijkt de frequentie op hetzelfde circuit in omliggende jaren. Herstel wordt gemeten vanaf de slechtste positie die gedurende drie ronden standhield tot de gemiddelde positie in de laatste drie ronden. Er is geen volledige historische registratie van de oorzaak. Een pitstop kan enkele plaatsen kosten die daarna worden teruggewonnen. Een rijder die voortdurend voorop ligt en geen gelegenheid heeft om te passeren krijgt voor die opmars een ontbrekende meting.

Van de beschikbare onderdelen berekenen we het gewogen gemiddelde en vermenigvuldigen dat met de wortel van het beschikbare gewicht als fractie van 100. Dit tempert uitschieters bij ontbrekende data. De index wordt daarna met omliggende seizoenen vergeleken zoals in 2.3. Historische vergelijkingen blijven onzekerder bij weinig rondeninformatie. De weging en begrenzingen zijn modelkeuzes. De toets van de winkansen bewijst deze keuzes niet.

## Het seizoen

Het racegedeelte bestaat voor 80% uit het gemiddelde van de raceprestaties met een seizoenscorrectie binnen de duelterm. De winstfractie wordt via een symmetrische Beta(2,2)-prior naar 50% getrokken als er weinig duels zijn. De [onderbouwing](../research24/duels.md) beschrijft de 4.631 duels en de combinatie met de winstmarge.

De overige 20% volgt uit de behaalde GP-punten P, de verwachting A voor de gemiddelde vervanger, de verwachting T voor de sterke vervanger en de som V van diens gesimuleerde puntenvarianties. Bij n bruikbare finishes is M = 25n. We gebruiken 25–18–15–12–10–8–6–4–2–1, zonder sprints, snelste ronden of bijzondere puntentellingen. Dit is een vergelijking over dezelfde finishes. Het officiële WK is een ander overzicht.

- U = (P − A) / (M − A) meet de benutting van de beschikbare ruimte.
- D = P − T meet het verschil met een sterke vervanger. Voor de vergelijking tussen seizoenen delen we D door n en door √(25 + V / n). De extra 25 is een vaste variantievloer van vijf punten in het kwadraat.
- De twee bijdragen zijn 2,4 × U en 1,8 × de geschaalde D, ieder begrensd op ±2,4. Ze wegen even zwaar. De betrouwbaarheid is min(1, A / (2n)) × (M − A) / (M − A + 25). Het restant gebruikt de veldvergelijking. Bij nul beschikbare ruimte valt het volledige deel daarop terug.

Gedocumenteerde eigen uitval wordt apart meegenomen als de gebruiker die optie aan laat. In de herhaalde steekproeven van raceweekenden worden de puntenvergelijkingen opnieuw berekend. De autoschattingen en de correctie voor teamduels blijven vast. Deze steekproeven meten gevoeligheid voor de kalender en omvatten niet alle modelonzekerheid.

## Historische context

Alle GP’s hebben een Wikipedia-pagina en een aanvullende publicatie. Als Wikipedia alleen de uitslag of een beknopte samenvatting geeft, is de tweede link extra nuttig. Elk seizoen heeft een overzicht. [Bronnen en werkwijze](../research24/bronnen.md) geven de dekking en de beperkingen. De context bestaat uit links, trefwoorden per sessie en afzonderlijk gecontroleerde notities. Een trefwoord beïnvloedt nooit een score.

Voor door bronnen bevestigde, onvergelijkbare situaties past 2.4 gerichte regels toe boven op [de bestaande incidenten](incidenten-23.md). Directe teamorders in de race kunnen het duel laten vervallen. Bij aantoonbaar verschillende regencondities in de individuele kwalificatie laten we de getroffen teamvergelijking en de kwalificatiescore weg. Bij een gedocumenteerd technisch probleem in Q3 met eerdere vergelijkbare tijden gebruiken we Q2. Na een gedeelde onderbreking in Q2 met twee bekende tijden blijft het duel bruikbaar zonder de eindpositie. Deze controles veranderen de oorspronkelijke auto-inschatting niet. De [notities met bron](../research24/reviewed.json) zijn selectief en kunnen later worden uitgebreid.

De eenmansconstructeursproef, het aandeel van de teampunten en de WK-simulatie tellen niet mee. De site blijft alle rijders tonen. Voor de GOAT-lijst gelden de bestaande eisen van vijf zeges en vijf bruikbare jaren.
