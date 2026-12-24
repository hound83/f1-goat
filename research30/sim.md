# Kampioenschappen simuleren in 3.0

De [simulator](https://hound83.github.io/f1-goat/?v=3.0#simulator) staat los van de beoordeling. Hij laat zien wat de geschatte verschillen tussen coureurs en auto's betekenen als je dezelfde wedstrijd vele malen laat rijden. Een titel in de proef levert geen bonus op de ranglijst op.

## Vier experimenten

| Keuze | Startveld | Niveau van de rijder | Autoverschil |
| --- | --- | --- | --- |
| Top 50 | Maximaal 50 toegelaten coureurs, 24 races | Vijf beste seizoenen per coureur | Geen |
| Historisch seizoen | Werkelijke starters per GP | Het gekozen jaar | Geschat per GP of gelijk |
| Coureur vervangen | Hetzelfde jaar, met één wissel | Piek van de vervanger tegenover het seizoen van de oorspronkelijke rijder | Geschat per GP |
| Drie titelteams | Ferrari 2000–04, Mercedes 2014–21 en Red Bull 2021–24 | Afzonderlijk het piekniveau van Schumacher, Hamilton en Verstappen | Geschat per GP |

De piek gebruikt de vijf beste geldige jaren volgens de standaardweging van 75% race en 25% kwalificatie. Ook voor het eigen team in de vierde proef geldt het vijfjaarsgemiddelde. De fictieve meervoudig kampioen is per steekproef de mediaan van de piekprofielen met minstens twee titels, vijf zeges en vijf geldige seizoenen. Het model trekt geen willekeurige naam uit die groep.

## Hoe de wissel werkt

De vervanger neemt alle starts van de gekozen coureur in dat jaar over. Wie al op de deelnemerslijst staat, laat een auto vrij. De oorspronkelijke coureur verhuist dan naar die stoel met zijn niveau uit het gekozen kalenderjaar. Een coureur komt nooit twee keer in dezelfde race voor. Als je de huidige coureur zelf kiest, vergelijk je zijn piek met zijn jaarprestatie.

De optie voor één auto verwijdert de overige inschrijvingen van die renstal bij starts van de gekozen rijder. Dat gebeurt ook in de referentierun. De originele wedstrijdvolgorde ligt niet vast. Alle deelnemers dingen opnieuw mee naar de punten.

Beide versies gebruiken dezelfde toevalstrekkingen per stoel. “Meer punten” geeft het aandeel proeven waarin de vervanger met ditzelfde weekendgeluk hoger scoort dan de oorspronkelijke rijder in de referentierun. Twee los van elkaar gelote seizoenen kunnen een andere verdeling geven. Een overstap kan ook de concurrentie veranderen doordat er een andere coureur tegenover de vervanger staat.

## Berekening per start

1. Neem de onderliggende race- en kwalificatie-index vóór de omzetting naar een rapportcijfer. Centreer op 5.000 en vermenigvuldig het verschil met 0,0006. Gebruik alleen de beschikbare discipline als de andere ontbreekt en nul bij volledig ontbrekende informatie.
2. Schat twee gewichten met een logistisch model op paren vergelijkbare finishers met elk minstens vier starts in het jaar. De uitkomst is de onderlinge volgorde. De invoer bestaat uit het verschil tussen de autowaarden en het verschil tussen de rijdersindices. Laat het betreffende weekend weg uit de berekening van beide jaarprestaties. De bestaande autoschattingen en referentieschalen blijven staan. De kwadratische straf op de twee coëfficiënten heeft gewicht één.
3. De sterkte van een deelnemer is de som van beide gewogen termen. Bij gelijke auto's vervalt de autoterm. Bij een historische auto gebruiken we de afzonderlijke sterkte per renstal en GP uit het model, vóór toevoeging van de oorspronkelijke coureur.
4. Genereer voor iedere start een uniforme trekking U tussen nul en één. Sorteer oplopend op `−ln(U) × exp(−sterkte)`. Dit is een Plackett–Luce-volgorde. Iedere finishpositie komt per GP precies één keer voor.
5. Tel de gekozen GP-punten op. Bij een gelijke stand wint de coureur met de meeste zeges, daarna de meeste tweede plaatsen en zo verder. Een volledig gelijk resultaat wordt geloot.

De omzetting naar wedstrijdsterkte is een beschrijvende kalibratie met het hele archief. Referentieschalen en onderliggende schattingen kunnen gegevens uit latere jaren bevatten. Gebruik de afzonderlijke historische toets voor uitspraken over voorspelkracht.

## Wat de spreiding betekent

Per jaar trekken we 400 keer een volledige kalender met teruglegging. Dezelfde selectie van weekenden geldt voor alle coureurs uit dat jaar. We houden race en kwalificatie samen, berekenen beide jaarindices opnieuw en centreren de spreiding op de gemeten jaarwaarde. Het bereik blijft begrensd tot −3 en +3. Voor piekprofielen middelen we de vijf geselecteerde jaren per trekking. De selectie van de vijf seizoenen ligt vast.

Per proef rijden we 2.000 of 10.000 kampioenschappen. De 400 steekproeven worden daarbij even vaak gebruikt. Per GP en stoel komt er steeds een nieuwe toevalstrekking bij. Een vast startgetal per kalender maakt de reeks herhaalbaar. De drie titelteams gebruiken 2.000 kampioenschappen per combinatie, dus 102.000 in totaal. De rij met verwachte titels telt de afzonderlijke jaarkansen op.

Het interval onder het gemiddelde loopt van het 5e tot het 95e percentiel van de gesimuleerde eindtotalen. Dat is een spreiding binnen de gekozen aannames. De proef schat geen extra onzekerheid over de historische autowaarden, datadekking, modelcoëfficiënten, teamorders of de vraag of een rijder aan een andere auto zou wennen. Een percentage van 100 betekent dat alle getrokken seizoenen dezelfde winnaar hadden.

## Spelregels

- Iedereen finisht, of alleen de stoelen die daadwerkelijk finishten doen mee. De tweede keuze houdt dus ook bij een rijderswissel de uitval van de oorspronkelijke auto vast.
- GP-punten zijn naar keuze 25–18–15–12–10–8–6–4–2–1, 10–6–4–3–2–1 of alleen één punt voor winst. Sprints, snelste ronden, halve punten en schrapresultaten vervallen.
- De Indianapolis 500, gedeelde auto's en dubbele starts van dezelfde coureur vallen buiten de simulatie. De aantallen bij de uitkomst maken de selectie zichtbaar.
- De historische kampioen wordt ter vergelijking getoond. De proef kan een andere winnaar aanwijzen, ook met de oorspronkelijke deelnemers en geschatte auto's.

## Zelf controleren

Voer `node tests/sim30.mjs` uit vanuit de hoofdmap voor reproduceerbaarheid, puntentotalen, symmetrie, gesplitste stoelen en vervanging. Met `node tests/sim30.mjs --full` doorloopt de test ook alle historische jaren, de twee piekvelden, de eenmansproef en de 51 combinaties van de titelteams.

De [rekenmodule](../docs/sim30-engine.mjs) ontvangt een compacte kopie van het model. De [worker](../docs/sim30-worker.mjs) draait op het apparaat van de bezoeker. De [weergave](../docs/sim30.mjs) kan de berekening bij een gewijzigde keuze of navigatie beëindigen.
