# F1 GOAT 2.6

[Seizoenen](https://hound83.github.io/f1-goat/?v=2.6#seizoenen) · [Controle van de wijzigingen](../research26/vergelijking.md) · [Rekenregels](model.mjs) · [Bronnen en licenties](bronnen.md)

Een cijfer beschrijft de prestatie die uit vergelijkbare metingen valt af te leiden. Historische uitslagen blijven behouden. De telling van overwinningen op de profielpagina kan daardoor ook races omvatten die geen individueel cijfer krijgen.

## Van het weekend naar een cijfer

1. **Selectie per onderdeel.** Voor de autoschatting bepalen we welke kwalificatietijden, finishes, onderlinge duels en rondetijden bruikbaar zijn. Incidenten zijn feiten met een bron. We gebruiken één set rekenregels voor het hele archief.
2. **De auto.** De betreffende GP en elke vijfde GP in dezelfde groep blijven buiten de training. Om de vorm van de auto te schatten gebruiken we wel omliggende GP’s, inclusief latere weekenden. Het model combineert uitslagen, kwalificatie, tempo en teamduels. De kracht van een gemiddelde vervanger komt uit het veld van het betreffende jaar.
3. **De race.** De basisschaal gebruikt 30 voor het resultaat tegenover het veld en de verwachting, 25 voor tempo, 15 voor het teamduel en maximaal 15 voor opmars. Het opmarsgewicht daalt evenredig met het aandeel ronden aan de leiding. Bij een onbruikbaar duel wordt het gewicht van het duel weggelaten. Bij ontbrekend tempo of ontbrekende opmars delen we de gewogen som door de wortel van het product van aanwezig en mogelijk gewicht. Voor twee vormen van beperkte informatie volgt nog de hieronder beschreven correctie.
4. **De kwalificatie.** Het verschil tussen teamgenoten in de laatste vergelijkbare sessie is de belangrijkste meting. De positie tegenover de rest van het veld telt mee waar die representatief is. Een teamduel telt voor de toelating uitsluitend als er een geldige tijdvergelijking is.
5. **Het seizoen.** Elk weekend levert hoogstens één meting per onderdeel. Per GP en per seizoen standaardiseren we apart tegenover omliggende jaren, maximaal drie jaar aan weerszijden. De racescore van het seizoen gebruikt zowel lokale spreiding als de spreiding over het hele archief. De kwalificatie gebruikt lokale spreiding.

In de simulaties rijden de geregistreerde finishers 10.000 keer met dezelfde startposities waar beschikbaar. De verwachte finish van de gemiddelde vervanger telt mee. Risico op uitval, strategie en weersverloop worden niet opnieuw gesimuleerd. De WK-marge, het aandeel in de teampunten en de proef met één auto blijven afzonderlijke vergelijkingen.

## Welke delen van een race blijven over?

| Situatie | Behandeling |
|---|---|
| Herstelde spin | Geen afzonderlijke aftrek. Werkelijk verloren tijd en posities kunnen wel doorwerken. |
| Aangetoonde eigen fout met uitval | Beperkte aftrek op het raceonderdeel van het seizoen. Nooit een fictieve finish. |
| Contact, betwiste schuld of technisch probleem | Geen schuldaftrek. Een onvergelijkbare finish vervalt. |
| Beperkte schade | Een bruikbare finish kan meetellen. De verstoorde tempometing en het reguliere teamduel vervallen. |
| Teamorder | Het getroffen duel vervalt. Bij een beslissende ingreep vervalt ook de getroffen finishmeting. |
| Verstoorde kwalificatie | Het getroffen deel en de onvergelijkbare eindpositie vervallen. De race blijft apart beoordeelbaar. |

Voor een volledig teamduel vergelijken we dezelfde ronden. We nemen de mediaan van 200 × (tijd teamgenoot − eigen tijd) / (tijd teamgenoot + eigen tijd). Zonder vergelijkbare tijden kunnen twee bruikbare finishplaatsen een duel vormen. De schaaleenheid volgt uit de mediane absolute tijdsverschillen uit de drie eerdere seizoenen, met 0,4% bij minder dan 90 vergelijkingen. De vaste factor 0,701659 stemt de spreiding af op de eerdere finishmaat.

**Vóór schade of uitval** kunnen we ten minste acht gezamenlijke schone ronden behouden. We stoppen bij de eerste gedocumenteerde verstoring of bij een plotselinge uitval door ongeval, spin of botsing. De drie voltooide ronden direct ervoor vallen ook af. Een technisch defect met onbekend begin geeft geen veilige grens. Verder vervallen onder meer pit- en uitrijronden, gemarkeerde neutralisaties en extreme tijden. Een statuscode kan een tijdgrens geven en bewijst op zichzelf geen schuld.

Beide rijders zien het tijdsverschil in hun profiel. Alleen bij een geldige individuele race kan het eerdere duel in het racecijfer terechtkomen. Het levert nooit een extra finishzege op. Het getoonde gemiddelde tempo is het rekenkundig gemiddelde van de percentages per GP, inclusief de goedgekeurde gedeelten. Verkeer, bandenkeuze en verborgen schade blijven mogelijke verstoringen.

Bij een verloren slotpoging houden we eerdere tijden uit die sessie voor het onderlinge duel alleen als de beperking voor beide teamgenoten geldt. Anders gebruiken we de vorige gedeelde geldige sessie. Een rode vlag op zichzelf volstaat niet. Bij een kwalificatie uit één deel kan de hele meting wegvallen.

## Teamgenoten op het moment van hun ontmoeting

Voor de niveauschatting sluiten we alle rechtstreekse ontmoetingen van het onderzochte duo uit, ook in andere jaren. De overige duels tellen maximaal negen jaar aan weerszijden mee. Het gewicht halveert per drie jaar. Voor kwalificaties gebruikt de schatting uitsluitend kwalificatiegegevens.

Een gedeelde ervaringscurve beschrijft hoe het verwachte niveau in de carrière kan veranderen. E is de som van eerdere seizoensaandelen, elk berekend als starts gedeeld door kalenderlengte. G is het aantal volledige tussenjaren sinds het vorige actieve jaar. Bij een debutant is G nul. De verschuiving is

`h = −1/(1+E) − 0,4 × begrens((E−10)/6) − 0,3 × begrens(G/2)`

Begrenzen betekent hier tussen nul en één houden. We centreren h per jaar naar het aantal starts. Bij het schatten van de blijvende niveauverschillen verwijderen we het verwachte ervaringsverschil uit eerdere en latere duels. Voor het te beoordelen jaar voegen we de verschuiving van dat jaar weer toe. Dit geeft geen rechtstreekse bonus of aftrek op het cijfer van de coureur. Zonder externe duels ontbreekt de individuele schatting. De vorm van de curve is een modelkeuze. Een coureur kan zich anders ontwikkelen.

## Als historische metingen ontbreken

We hebben recente races herhaald met bepaalde gegevens weggelaten. Het doel was de volledig gemeten racewaarde zo dicht mogelijk te benaderen. De schatting is getraind op 1994–2013 en gecontroleerd op 2014–2025. De auto en de simulaties blijven in beide situaties gelijk.

Alleen bij een geldig **finishduel zonder opmarsmeting** nemen we het gemiddelde van de bestaande beperkte racewaarde en de volgende schatting. F is het onderdeel veldresultaat, D het finishduel en T de tempometing.

- Zonder tempo gebruiken we −0,004948 + 0,560765 × F + 0,091371 × D.
- Met tempo gebruiken we 0,041420 + 0,358530 × F + 0,393469 × T + 0,120542 × D.

Deze halve correctie beperkt de afhankelijkheid van moderne verhoudingen. Bij races zonder duel verbeterde de schatting onvoldoende en blijft de basisberekening gelden. Er wordt geen rondetijd bij verzonnen.

## Van gemiddelden naar rapportcijfers

Bij ten minste drie racemetingen vlakken grote afwijkingen vanaf 0,75 interne eenheid boven en onder de mediaan geleidelijk af. Voor een absolute afwijking d boven die grens gebruiken we 0,75 + 0,5 × tanh(2 × (d − 0,75)), met behoud van het teken. Daarna middelen we. Kwalificaties behouden het gewone gemiddelde. Deze keuze beperkt hoeveel één uitzonderlijk weekend het gemiddelde kan verschuiven.

De gestandaardiseerde waarden vlakken boven twee eenheden in beide richtingen geleidelijk af richting drie. Bij n metingen vermenigvuldigen we het seizoen met n/(n+2) voor races en n/(n+2,2) voor kwalificaties. Het getoonde relatieve racegewicht deelt de eerste factor door 24/26 en stopt op 100%. Dat geeft 65% bij drie, 97,5% bij achttien en 98,9% bij 21 races. Het is geen betrouwbaarheidskans.

De interne index gebruikt 5.000 als midden en 5.000/3 per eenheid. Bij f gedocumenteerde eigen fouten met uitval trekken we 1.000 × f/(n+f+2) afgeronde indexeenheden af van het raceonderdeel. Er komt geen waarneming bij. Onder **Meer** kan de aftrek worden uitgezet.

Bij elke weging combineren we eerst de beschikbare onderliggende indexwaarden, standaard 75% race en 25% kwalificatie. Bij slechts één bruikbaar onderdeel met positief gewicht telt alleen dat onderdeel. De score is **1 + 9 × Φ(z)**, met z gelijk aan de gecombineerde afwijking van het midden in gestandaardiseerde eenheden. Φ is de standaardnormale verdelingsfunctie. Dit is een vaste manier om verschillen op een schaal te tonen. Het cijfer is geen kans of fractie van theoretische perfectie. Een unieke nummer één krijgt geen voorgeschreven cijfer.

## Ranglijst en onzekerheid

De seizoenslijst vraagt starts in minstens twee derde van de GP’s, drie individuele racemetingen en drie gemeten kwalificatieduels. De GOAT-lijst vraagt vijf zeges en standaard vijf bruikbare jaren. De beste vijf, tien of vijftien jaren tellen ieder even zwaar. Wie de hele loopbaan kiest, ziet de gemeten jaren naar rato van de dekking. Profielen zonder individuele informatie hebben 5,50 als neutrale startwaarde. Modern filtert op 1982 en later. De Indianapolis 500 heeft een afzonderlijke referentiegroep.

Het bereik op een profiel laat steeds één gemeten weekend van de gekozen coureur weg. De toelating, andere deelnemers, autoschattingen en referenties blijven vast. Het is geen betrouwbaarheidsinterval. De aparte loopbaancontrole trekt 600 keer blokken van drie weekenden en kiest de beste jaren opnieuw.

[Validatie en beperkingen](../research26/vergelijking.md) · [Geregistreerde voorvallen](incidents26.mjs) · [Aanvullende feiten](feiten26.json) · [Kwalificatiebronnen](qfacts25.mjs) · [Monaco 1972–1981](../research26/early.md)
