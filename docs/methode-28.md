# Zo berekent F1 GOAT 2.8 de cijfers

[Seizoenen bekijken](https://hound83.github.io/f1-goat/?v=2.8#seizoenen) · [Vergelijking met 2.7](../research28/vergelijking.md) · [Bronnen en dekking](../research27/bronnen.md)

**Hoe goed reed de coureur met het materiaal dat hij had?** We vergelijken zijn prestatie met die van het veld, met wat een gemiddelde rijder in dezelfde auto zou kunnen doen en met zijn teamgenoot. Standaard telt de race voor **75%** en de kwalificatie voor **25%**. Je kunt die verhouding aanpassen onder **Meer**.

Een overwinning blijft waardevol als de auto favoriet was. De winnaar krijgt ook waardering voor de behaalde positie zelf. Hoeveel extra hij uit de auto haalde, hangt onder meer af van zijn tempo en het verschil met zijn teamgenoot. Een coureur die de hele race leidt, hoeft niemand in te halen.

[Racecijfer](#hoe-ontstaat-het-racecijfer) · [Kwalificatie](#kwalificatie) · [Seizoenscijfer](#van-weekend-naar-seizoen) · [Ranglijsten](#ranglijsten-en-onzekerheid)

## Wat verandert in 2.8?

- Als meerdere kwalificatiesessies vergelijkbaar zijn, telt hun gemiddelde één keer mee. De uitgebreide kwalificatiegegevens worden gebruikt voor de coureur. De schatting van de auto blijft op de eerder getoetste invoer.
- Bij 423 teamduels uit 282 GP’s geeft de finishmarge informatie over de grootte van het verschil. Waar gemeten rondetempo beschikbaar is, houdt dat voorrang.
- We tonen trainingstijden, weerwaarnemingen, gridstraffen en tijdstraffen naast de officiële uitslag. Geen extra beloning voor een regensignaal of automatische schuldaftrek voor een straf.
- Bijzondere startstatussen zijn nagelopen aan de hand van de inschrijving, de uitslag en de werkelijk gereden ronden. Zie de [startcontrole](../research28/startcontrole.md).

[Vergelijk per seizoen en race](https://hound83.github.io/f1-goat/controle28.html) · [Afzonderlijke proeven](../research28/vergelijking.md)

## Overgenomen uit 2.7

| Onderdeel | Wat merk je ervan? |
|---|---|
| Inschrijver en chassis | Privéteams die dezelfde auto kochten als een fabrieksteam krijgen een eigen vergelijking. Je ziet het ingeschreven chassistype als dat bekend is. |
| Tempo van teamgenoten | Ronden met verschillende banden of verkeer voor één van beide rijders wegen minder zwaar. Je kunt het tijdverschil vóór en na weging vergelijken. |
| Niveau van de teamgenoot | Ieder volgend duel met dezelfde tegenstander voegt minder gewicht toe aan de schatting. Het profiel laat zien op welke andere coureurs de schatting vooral steunt. |
| Kwaliteit van de metingen | Bij een onvolledige tijdreeks kunnen tempo en opmars vervallen. Verslagen helpen bepalen welke delen van een weekend nog bruikbaar zijn. |
| Oudere races | Waar mogelijk zie je de posities bij de doorkomsten en het aantal ronden aan de leiding. Die informatie helpt de race te begrijpen en levert geen extra punten op. |

Het [onderzoek naar de wijzigingen](../research27/vergelijking.md) geeft de uitkomsten van de controles. In het [bronnenoverzicht](../research27/bronnen.md) staat voor hoeveel wedstrijden gegevens beschikbaar zijn. Een gevonden verslag kan een incident onvermeld laten. Vooral bij oude wedstrijden blijft daardoor onzekerheid bestaan.

## Eerst bepalen wat vergelijkbaar is

We beoordelen de race en de kwalificatie apart. Vóór de autoschatting bepalen we per coureur welke gegevens bruikbaar zijn. Een geregistreerde overwinning of start blijft in de historische telling staan, ook als het bijbehorende cijfer ontbreekt. Voor iedere coureur gelden dezelfde rekenregels.

| Situatie | Gevolg voor de beoordeling |
|---|---|
| Spin waarna de rijder doorgaat | Geen afzonderlijke aftrek. Werkelijk verloren tijd en plaatsen kunnen wel meetellen. |
| Uitval door een aantoonbare eigen fout | Beperkte aftrek op het raceonderdeel van het seizoen. De uitvaller krijgt geen fictieve finishplaats. |
| Aanrijding, betwiste schuld of technisch probleem | Geen schuldaftrek. De getroffen raceprestatie vervalt wanneer de finish onvergelijkbaar is. |
| Beperkte schade | Een bruikbare finish kan meetellen. Het verstoorde tempo en het gewone teamduel vervallen. |
| Teamorder | Het getroffen duel vervalt. Bij een beslissende ingreep vervalt ook de getroffen finishmeting. |
| Verstoorde kwalificatie | Het getroffen deel en de onvergelijkbare eindpositie vervallen. Eerdere vergelijkbare tijden kunnen behouden blijven. |

Voor aftrek bij uitval is een bron nodig die de toedracht voldoende duidelijk maakt. De uitslagcode *Accident* of *Spun off* alleen volstaat niet. Een rijder kan ook door een defect of contact van de baan zijn geraakt. Bij twijfel blijft de schuldvraag open. Onder **Meer** kun je de aftrek uitschakelen. De selectie van bruikbare metingen blijft dan gelijk.

### Wie reed voor hetzelfde team?

In Zandvoort in 1969 reden Jo Siffert, Graham Hill en Jochen Rindt met een Lotus 49B. Siffert reed voor Rob Walker. Alleen Hill en Rindt waren teamgenoten. Dit onderscheid werkt door in de autoschatting, de duels en de simulaties.

We splitsen een constructeur op als verschillende teams tegelijk inschreven. Sponsorvarianten van één technische organisatie kunnen bij elkaar blijven. Een afwijkend ingeschreven chassis staat als toelichting bij de race. Dat type geeft op zichzelf geen correctie, want de feitelijke uitvoering of reserveauto kan afwijken. Een gedeelde auto kan als één tegenstander meetellen in het veld. De betrokken rijders krijgen daarvoor geen individueel racecijfer of rechtstreeks teamduel. [Controle van de inschrijvingen](../research27/entrants.md)

## Hoe sterk was de auto?

We verdelen de GP’s over vijf groepen. Voor de schatting van een bepaalde GP blijft de hele groep van dat weekend buiten de berekening. Zo kan een overwinning de autoschatting voor diezelfde race niet rechtstreeks verhogen. Ook latere weekenden kunnen helpen om de vorm van een team te reconstrueren.

De [autoschatting](fit.mjs) combineert twee berekeningen met gelijk gewicht. De eerste schat de sterkte van auto en coureur samen uit de volgorde in race, kwalificatie en tempo en uit kwalificatieduels. De vorm van de auto kan per blok van drie GP’s veranderen. De tweede kijkt naar de prestaties van de teamrijders in omliggende GP’s, gecorrigeerd voor hun geschatte niveau. Dichterbij gelegen weekenden wegen zwaarder.

De gemiddelde vervanger komt uit het veld van dat seizoen, gewogen naar starts. In [10.000 simulaties per GP](../tools/sim24.mjs) vervangen we steeds één rijder en houden we de groep finishers vast. Waar de startopstelling bruikbaar is, nemen we die mee. Een geregistreerde start uit de pitstraat behandelen we dan als een start achteraan.

Voor het racecijfer gebruiken we de verwachte finishplaats van de gemiddelde vervanger. De vergelijking met een toprijder uit het 90e percentiel van dat veld, de gesimuleerde punten, de WK-marge, het aandeel in de teampunten en de proef waarin één team met één auto rijdt blijven aparte vergelijkingen. De simulaties reconstrueren uitval, strategie en weersverloop niet opnieuw. Een kleine kans op een bepaald aantal zeges laat zich daardoor niet rechtstreeks omrekenen naar een rapportcijfer.

## Hoe sterk was de teamgenoot?

Om bijvoorbeeld Pérez als teamgenoot van Verstappen te beoordelen, verwijderen we **alle onderlinge duels** uit de schatting van zijn niveau, ook uit andere seizoenen. We kijken hoe Pérez tegen andere teamgenoten reed en hoe zij zich weer tot hun teamgenoten verhielden. In de schatting voor kwalificaties tellen alleen kwalificatieduels mee. De bredere schatting gebruikt zowel kwalificatieduels als vergelijkbare finishes.

- We kijken maximaal negen jaar terug en negen jaar vooruit. Het gewicht halveert per drie jaar afstand. Een seizoen drie jaar vóór de ontmoeting telt dus even zwaar als een seizoen drie jaar erna.
- Bij meerdere teamgenoten verdelen we het gewicht over de mogelijke tegenstanders. Voor elk duo tellen we het gewogen aantal bruikbare kwalificatie- en raceduels op tot `W`. Vanaf 2.7 vermenigvuldigen we hun gewichten met `54 / (30 + W)`. Bij 24 blijft het gewicht gelijk. Een duo met 60 gewogen vergelijkingen krijgt zo samen een gewicht van 36.
- Het profiel toont waar mogelijk hoeveel van het directe vergelijkingsgewicht bij de belangrijkste andere teamgenoot ligt. Een groot aandeel wijst op afhankelijkheid van dat duo. Het percentage beschrijft de onderliggende duels en is geen kans dat de schatting klopt. We berekenen ook wat er gebeurt als alle metingen van één andere directe koppeling vervallen. Daarbij houden we de spreiding van de kwalificatietijden en de ervaringscorrectie vast. Bij een verandering van minstens 0,05 in het geschatte niveau benoemen we de meest invloedrijke koppeling en de richting van het verschil. Dit is een toelichting en geeft geen extra punten.
- Zonder bruikbare duels met anderen ontbreekt een onafhankelijke niveauschatting. In het raceduel blijft dan 70% van het gemeten verschil over. Met zo’n schatting telt het volledige verschil mee, plus 68% van het geschatte niveau van de teamgenoot.

De [berekening van het niveau](peers23.mjs) houdt ook rekening met ervaring en een eventuele terugkeer. Voor `E` tellen we de eerdere seizoenen op naar het aandeel van de kalender dat de rijder startte. Twee halve seizoenen tellen samen als één. `G` is het aantal volledige tussenjaren sinds de laatste actieve jaargang, bij een debutant nul.

De verwachte verschuiving is `−1/(1+E) − 0,4 × begrens((E−10)/6) − 0,3 × begrens(G/2)`. Begrenzen houdt de waarde tussen nul en één. We trekken per jaar het naar starts gewogen gemiddelde af. We verwijderen het verwachte ervaringsverschil uit eerdere en latere duels en voegen de verschuiving voor het onderzochte jaar weer toe. Deze gemiddelde ontwikkeling levert geen rechtstreekse bonus of aftrek op. Een individuele loopbaan kan anders verlopen.

## Hoe ontstaat het racecijfer?

| Onderdeel | Gewicht | Wat vergelijken we? |
|---|---:|---|
| Resultaat | 30 | De positie tussen de finishers én het verschil met de verwachte positie van de gemiddelde vervanger. |
| Tempo tegenover het veld | 25 | Het gemeten tempo ten opzichte van andere rijders, met een correctie voor de auto. |
| Teamduel | 15 | Het onderlinge tijdsverschil, of bij gebrek aan vergelijkbare ronden de finishmarge of de volgorde. |
| Opmars | 0 tot 15 | Positiewinst en -verlies, met filters voor pitstops en herhaalde wisselingen tegen dezelfde tegenstander. |

Dit zijn **onderlinge gewichten**. Het gewicht van opmars daalt evenredig met het aandeel ronden aan de leiding. Bij de helft van de race aan kop is het 7,5. Als het teamduel ontbreekt, vervalt het bijbehorende gewicht volledig. Bij ontbrekend tempo of ontbrekende opmars delen we de gewogen som door de wortel van het product van aanwezig en mogelijk gewicht. Zo heeft een gedeeltelijke meting minder invloed.

Voor de positie `p` in een veld van `N` finishers gebruiken we `ln((N + 0,5 − p) / (p − 0,5))`. Daarmee weegt één plaats verschil aan kop zwaarder dan midden in het veld. Noem de omgerekende werkelijke positie `A` en de omgerekende verwachting `V`. Het resultaatonderdeel is `0,32 × A + 0,63 × (A − V)`, begrensd tussen −2,65 en 2,65. Wie volgens verwachting wint, houdt dus de positieve bijdrage van de eerste plaats. [Berekening van de raceonderdelen](performance25.mjs)

### Welke ronden vergelijken we?

Een tijdsduel vereist minstens acht gezamenlijke bruikbare ronden. We verwijderen onder meer de eerste twee ronden, in- en uitrijronden, gemarkeerde neutralisaties en extreme tijden. Per ronde berekenen we `200 × (tijd teamgenoot − eigen tijd) / (tijd teamgenoot + eigen tijd)`. Een positieve uitkomst betekent dat de gekozen rijder sneller was.

1. Bij een ander bandentype of meer dan zeven ronden verschil in bandenleeftijd halveert het gewicht. Ontbreken de bandengegevens, dan vergelijken we het aantal ronden sinds de laatste geregistreerde stop.
2. Volgt slechts één rijder bij het begin van de ronde een andere auto op hetzelfde rondenummer binnen 1,5 seconde, dan halveert het gewicht opnieuw. Beide omstandigheden samen geven dus een kwart van het gewone gewicht.
3. We nemen de gewogen mediaan van de verschillen. Beide rijders krijgen dezelfde ronden en gewichten. Het teken van het verschil is tegengesteld.

De referentie is het mediane absolute tijdsverschil in de drie voorgaande seizoenen. Bij minder dan 90 vergelijkingen gebruiken we 0,4%. Grote verschillen vlakken vanaf 2.7 geleidelijk af. De banden- en verkeersweging geldt voor het onderlinge tijdsduel. Het tempo tegenover het hele veld heeft een eigen berekening.

Bij minder dan 90% dekking van de gereden afstand kunnen het volledige veldtempo en de opmars vervallen. We controleren ook of de reeks voorbij de officiële afstand loopt. Een apart gecontroleerd gedeelte kan nog bruikbaar zijn. [Details, grenswaarden en toetsing van de tempometing](../research27/pace.md)

### Wat blijft er over vóór schade of uitval?

Als het begin van de verstoring bekend is, stoppen we bij de eerste getroffen ronde. Ook de drie voltooide ronden direct ervoor vallen af. Bij plotselinge uitval door een ongeval, spin of botsing kan de uitslag de tijdgrens aangeven. Een technisch defect met onbekend begin geeft geen veilige grens.

Zijn er nog minstens acht vergelijkbare ronden over, dan kunnen beide rijders het tijdsverschil in hun profiel zien. Alleen bij een geldige individuele race kan dat eerdere duel meetellen in het racecijfer. Het levert geen extra finishzege op.

### Wanneer vervangt tijd de finishplaatsen?

Een volledige gemeten tempometing of bruikbare reeks vóór een incident gaat voor. Alleen voor een bestaand geldig finishduel zonder geschikte rondetijden mag de finishmarge de positievergelijking vervangen. De coureurs moeten de volledige afstand afleggen voor dezelfde inschrijver met hetzelfde bekende chassistype. De tijden, ronden en volgorde moeten over de gekoppelde uitslagen overeenkomen. Gedeelde auto's, bekende neutralisaties, verstoorde duels, tijdstraffen en signalen voor onder meer teamorders sluiten deze tijdvergelijking uit. De bestaande uitsluitingen voor het hele duel blijven gelden.

De eerdere finisher krijgt een positief verschil. De andere rijder krijgt exact het tegengestelde. Deel de marge door de racetijd van de winnaar en vermenigvuldig met 100. Om dit verschil op dezelfde schaal als de bestaande positiebijdrage te zetten gebruiken we de twee op 1994–2013 geschatte factoren, 0,83475723 gedeeld door 0,33672761. Het maximum blijft 1,85 per richting. De correctie voor het niveau van de teamgenoot en het gewicht van een teamduel veranderen niet. De marge wordt uitsluitend in deze vervangende bijdrage gebruikt.

In het verleden kunnen pitstops, schade en ongedocumenteerde teamorders de tijd beïnvloeden. Voor 418 van de 423 gebruikte duels hebben we geen directe validatie met vergelijkbare rondetijden uit hetzelfde tijdperk. De [gevoeligheidsproef](../research28/vergelijking.md) laat zien wat de methode verandert en hoe een ruimere selectie uitpakt.

### Wat als we alleen de doorkomsten kennen?

Voor GP’s van 1950 tot en met 1981 buiten Indianapolis tonen we waar mogelijk de eerste, beste en laatste gemeten positie en de ronden aan de leiding. Het netto positieverschil vergelijkt de volgorde na ronde één met die bij de finish binnen dezelfde groep van minstens drie vergelijkbare finishers. Zo levert het uitvallen van een ander geen plaatswinst op. Pitstops kunnen nog wel meespelen.

De doorkomsten geven geen rondeduur. In een [controle met modernere races](../research27/history.md) hielp het historische positieverschil maar weinig om de opmars met pitstopgegevens te benaderen. Daarom blijft het bij toelichting.

Bij een geldig finishduel zonder opmarsmeting gebruiken we de [correctie voor beperkte informatie](centre26.mjs) uit 2.6. We middelen de beschikbare racewaarde met een schatting uit races waarin we delen van de gegevens hebben weggelaten. De schatting is afgeleid uit 1994–2013 en gecontroleerd op 2014–2025. Met `F` voor resultaat, `D` voor finishduel en `T` voor veldtempo gelden deze formules.

- Zonder tempo gebruiken we `−0,004948 + 0,560765 × F + 0,091371 × D`.
- Met tempo gebruiken we `0,041420 + 0,358530 × F + 0,393469 × T + 0,120542 × D`.

Bij een ontbrekend duel blijft de gewone berekening gelden. We vullen geen rondetijden in.

## Kwalificatie

Bij twee of drie bruikbare sessies berekenen we per sessie 200 maal het tijdverschil gedeeld door de som van beide tijden. Het gemiddelde van die percentages vormt één duel. Hiervoor moeten beide rijders bij dezelfde inschrijver en hetzelfde chassistype horen, zijn toegelaten en zonder kwalificatieverstoring kunnen worden vergeleken. We gebruiken dit voor 1980–1995, 2003–2004 en vanaf 2006.

Bij meer dan 2% verandering tussen opeenvolgende eigen sessietijden, een verschil van meer dan 4% tussen de rijders of een ontbrekende tijd blijft de oude, gefilterde vergelijking gelden. Een sessie die eerder al is afgekeurd kan langs deze weg geen punten opleveren. Voor de oude dubbelingen moet de tijd uit het archief tot op de milliseconde aansluiten op het destijds geldende resultaat. De [validatie](../research28/qual.md) beschrijft de afzonderlijke controle op de volgende GP en op Q3.

Het onderlinge kwalificatieverschil weegt gewoonlijk voor 76% mee. De overige 24% komt uit de positie tegenover het veld, vergeleken met de kwalificatieverwachting voor de auto uit andere GP’s. Als alleen het onderlinge tijdsverschil bruikbaar is, telt dat volledig. Als de coureur wel een kwalificatietijd heeft maar geen bruikbaar duel, gebruiken we 45% van het verschil tussen positie en verwachting.

Een technisch probleem, een tekort aan brandstof of een door een andere rijder veroorzaakte rode vlag kan een poging verstoren. We kijken of de betreffende rijder daadwerkelijk een poging of sessie verloor. Bij een verloren slotpoging gebruiken we eerdere tijden uit diezelfde sessie voor het duel alleen als de beperking voor beide rijders geldt. Anders gaan we terug naar de vorige gedeelde geldige sessie. Soms valt de hele kwalificatie weg.

Een uitzonderlijke terugval ten opzichte van de rest van het veld kan ook aanleiding zijn om voor het duel een sessie terug te gaan. In dat geval blijft de eindpositie meetellen en daalt het aandeel van het duel naar 45%. Een historische kwalificatiepositie of startplaats zonder tijd kan als zwakke aanwijzing dienen. Voor toelating tot de seizoenslijst telt alleen een werkelijk gemeten kwalificatieduel. [Selectie van metingen](selection25.mjs) · [Controle van tijden](qualifying.mjs)

## Van weekend naar seizoen

Per GP gebruiken we hoogstens één meting per onderdeel. Bij minstens drie racecijfers vlakken sterke afwijkingen aan beide kanten van de seizoensmediaan geleidelijk af. Tot 0,75 interne eenheid blijft het verschil gelijk. Voor een grotere absolute afwijking `d` gebruiken we `0,75 + 0,5 × tanh(2 × (d − 0,75))`, met behoud van het teken. Daarna middelen we. Voor kwalificaties gebruiken we het gewone gemiddelde.

We vergelijken GP’s en seizoenen afzonderlijk met hun tijdgenoten, tot drie jaar aan weerszijden. Voor het raceonderdeel van het seizoen combineren we de lokale spreiding met die over het hele archief. Voor de kwalificatie gebruiken we de lokale spreiding. De gestandaardiseerde waarden vlakken vanaf twee eenheden boven of onder het midden geleidelijk af richting drie.

Een kort seizoen geeft minder zekerheid over het niveau. Bij `n` metingen gebruiken we daarom de factor `n/(n+2)` voor races en `n/(n+2,2)` voor kwalificaties. Het profiel vergelijkt het racegewicht met dat van 24 metingen en stopt bij 100%.

| Beoordeelde races | Relatief gewicht |
|---:|---:|
| 3 | 65% |
| 18 | 97,5% |
| 21 | 98,9% |
| 24 | 100% |

De interne index heeft 5.000 als midden en 5.000/3 per eenheid. Bij `f` gedocumenteerde eigen fouten met uitval en minstens één racemeting gaat `1.000 × f / (n + f + 2)` afgerond van de race-index af. Het aantal metingen blijft gelijk.

### Wat betekent een 9?

Eerst combineren we de beschikbare race- en kwalificatie-index naar de gekozen verhouding. Is er maar één bruikbaar onderdeel met positief gewicht, dan telt alleen dat onderdeel. Daarna rekenen we de afwijking `z` van het midden om met de vaste formule `1 + 9 × Φ(z)`. Hier is `Φ` de standaardnormale verdelingsfunctie.

Het midden krijgt **5,50**. Eén eenheid erboven geeft ongeveer **8,57** en twee eenheden ongeveer **9,80**. Een 9 betekent dus dat een prestatie ver boven het midden ligt. Je kunt daaruit geen percentage gemiste prestaties afleiden. Een kampioenschap of eerste plaats op een ranglijst geeft geen automatisch minimumcijfer. [Berekening en schaal](calibration26.mjs)

## Ranglijsten en onzekerheid

- **Seizoenen** vereisen starts in minstens twee derde van de GP’s, drie individuele racemetingen en drie gemeten kwalificatieduels.
- **GOAT** vereist minstens vijf zeges en standaard vijf bruikbare seizoenen. Bij de beste vijf, tien of vijftien jaren telt elk gekozen jaar even zwaar en moet de rijder dat aantal bruikbare seizoenen hebben. Voor de hele loopbaan zijn vijf bruikbare jaren vereist en wegen alle gemeten jaren mee naar dekking.
- **Alle coureurs** toont ook rijders die de GOAT-drempel missen. Bij gebrek aan individuele metingen is 5,50 een neutrale startwaarde. Rijders met minstens vijf zeges en drie of vier bruikbare jaren vormen een afzonderlijke groep.
- **Modern** filtert op 1982 en later. De afzonderlijke jaarcijfers blijven gelijk. De Indianapolis 500 heeft een eigen referentiegroep en telt niet mee voor het gewone GOAT-klassement.

Het bereik bij een seizoen laat zien hoe de rangpositie verandert als we telkens één weekend van die coureur weglaten. De toelating, andere rijders, autoschattingen en referenties blijven vast. Dit bereik is geen betrouwbaarheidsinterval. De afzonderlijke loopbaancontrole stelt elk seizoen 600 keer opnieuw samen uit blokken van drie opeenvolgende GP’s en kiest telkens de beste jaren opnieuw.

[Model](model.mjs) · [Ranglijsten](ranking.mjs) · [Aanvullende feiten per weekend](feiten27.json) · [Eerdere incidenten](incidents26.mjs) · [Kwalificatiebronnen](qfacts25.mjs)

