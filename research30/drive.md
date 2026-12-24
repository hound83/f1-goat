# Racebeoordeling 3.0

De controlevraag is of de gemeten prestatie overeind blijft wanneer één andere auto, één teamduel of één race ontbreekt. Dit onderzoek houdt de auto en de teamgenootschatting van 2.9 vast. De volledige 3.0 combineert de onderdelen en kan daardoor andere plaatsen geven. Er zijn geen uitzonderingen voor individuele races of coureurs toegevoegd.

## Waarom Hockenheim zo hoog eindigde

In Duitsland 2000 lag Barrichello op bruikbare ronden volgens de veldmeting circa 1,281% voor op de referentie. Häkkinen, Coulthard en Frentzen kwamen op 2,301%, 2,177% en 1,367%. Toch kregen alle vier de maximale temposcore van 3 vóór de autocorrectie. De middelste groep reed daar zo dicht bij elkaar dat de spreidingsmaat de snellere groep nauwelijks uit elkaar hield.

Het filter had de safetycar al meegenomen. Ronden 25–28 en 30–31 vielen buiten de meting. Zes gewonnen positiewisselingen op de baan bleven over, naast drie gewonnen en drie verloren posities rond stops. Dat zegt nog niets over de waarde van de tijd die de safetycar uitwiste. We reconstrueren geen fictieve finish zonder die onderbreking.

In São Paulo 2024 had Verstappen het hoogste gemeten veldtempo. Zijn ruwe voorsprong van 1,295% leverde voorheen 1,862 op. In 3.0 worden die gestandaardiseerde waarden 1,455 voor Barrichello en 2,086 voor Verstappen, telkens vóór de autocorrectie. Het gaat om tempo op geselecteerde ronden, los van de snelste afzonderlijke ronde.

## Een stabielere maat voor tempo

De meting begint bij de 11.911 gefilterde waarden uit 620 GP’s van 1994 tot en met 2026. Per ronde vergelijkt de bron de logaritme van de rondetijd met die van de overige auto's. Per rijder blijft de mediaan van die verschillen over. De oorspronkelijke filters op pitstops, neutralisaties en afwijkende tijden blijven van kracht.

Voor de spreiding binnen een race gebruikt 3.0 de wortel uit het gemiddelde van de gekwadrateerde afwijkingen van de mediaan. Alleen bij het berekenen van die spreiding telt de grootste absolute afwijking ten hoogste als de op één na grootste. De ondergrens blijft 0,35 procentpunt. Dit beperkt de invloed van één uitschieter en houdt ook rekening met een snelle groep die ver van het midden rijdt. De oude begrenzing op drie standaardeenheden blijft gelden. Bij de autocorrectie loopt de bijdrage geleidelijk naar het maximum van 2,35. Een geblokkeerde of ontbrekende tempometing wordt nooit via dit bestand hersteld. Races zonder deze bron behouden de eerdere tempoberekening.

We verwijderen per keer één tempowaarde en herberekenen de standaardisatie voor alle overige rijders. Er moeten minimaal zes waarden overblijven. Eén race valt hierdoor buiten deze proef. De onderstaande verschillen zijn gemiddelde absolute verschuivingen in gestandaardiseerde veldtempo’s. Kleinere waarden zijn stabieler.

| Periode | GP’s | Vergelijkingen | Iedereen 2.9 → 3.0 | Snelste overgebleven rijder 2.9 → 3.0 | GP’s met gedeelde hoogste waarde |
|---|---:|---:|---:|---:|---:|
| 1994–2013 | 345 | 125.620 | 0,0983 → 0,0640 | 0,1468 → 0,0793 | 19 → 0 |
| 2014–2026 | 274 | 94.352 | 0,1080 → 0,0685 | 0,1724 → 0,0873 | 38 → 0 |

Binnen een GP zijn de vergelijkingen afhankelijk. De ruwe ronden, autocorrectie en teamgenoten blijven hier gelijk. De uitkomst toetst de gevoeligheid van één stap. Bij twee extreme afwijkingen aan dezelfde kant kan de spreiding nog steeds omhooggaan.

## Uitslag, start en opmars

De gemiddelde finishplaats komt rechtstreeks uit de kansverdeling waarmee de oude simulatie rekende. We berekenen voor elke tegenstander de kans dat die voor de gemiddelde vervanger finisht, gegeven wie de winnaar is. Eén plus de som van die kansen is de verwachte plek tussen de finishers. Zo volgt de berekening veranderingen aan de autoschatting en verdwijnt steekproefruis uit de startcorrectie. Voor een onduidelijke startvolgorde blijft de verwachting zonder startpositie gelden. Een start uit de pitstraat komt achter het veld. Gedeelde auto's krijgen geen individuele score. De oude simulatie bij de bronnen blijft een afzonderlijke historische proef.

Het uitslagdeel gebruikt dezelfde weging als voorheen en nadert het maximum 2,65 geleidelijk. Voor de opmars geldt hetzelfde met een grens van 2,50. Vanaf een halve eenheid onder de grens wordt het resterende stuk berekend met een hyperbolische tangens. De oude afkapping liet verschillende prestaties exact dezelfde waarde bereiken. Uit de bron konden we 106 opmarsmetingen boven de oude absolute grens herstellen. Wanneer een verstoring vergelijking met de teamgenoot verhindert, blijft alleen de eerdere externe meting gelden.

De opmars telt de start en duurzame wisselingen tussen doorkomsten. Herhaald passeren van dezelfde tegenstander levert in dezelfde richting geen extra bijdrage. De racepagina toont aantallen waargenomen wisselingen, inclusief herhalingen. Wisselingen in de pitronde en de ronde erna van één van beide rijders tellen apart. Ook grote terugvallen, ontbrekende vervolgmetingen en bekende neutralisaties worden uitgefilterd. De filter kan een strategisch voordeel of een inhaalactie binnen dezelfde ronde missen.

Een start achterin schept meer mogelijkheden. Voor de opmars nemen we daarom de startplek tussen de finishers minus de verwachte finishplek. Op 5.000 metingen uit 1994–2013 schatten we via kleinste kwadraten door de oorsprong een gebruikelijke verandering van 0,0943 eenheid per positie. We halen die overlap alleen weg als de gemeten verandering dezelfde richting heeft, hoogstens tot nul. Een leider die zijn positie houdt krijgt dus geen aftrek. Het gewicht van de opmars daalt nog steeds met het aandeel ronden aan de leiding.

In 4.539 metingen vanaf 2014 daalt de correlatie tussen startmogelijkheden en opmars van 0,200 naar 0,046. Bij de 267 winnaars gaat die van 0,490 naar 0,382. Er blijft overlap mogelijk. De methode voegt geen bonus toe voor regen, pech of de reputatie van een circuit.

## Ontbrekend teamduel

In 3.829 volledige metingen uit 1994–2013 is het duel tijdelijk verborgen. De kleinste kwadraten door de oorsprong geven factor 0,94311 om de score zonder duel dichter bij de volledige score te brengen. Die verkleining geldt alleen als de gridverwachting, het tempo en de opmars bekend zijn. In het archief is dat bij 1.863 beoordelingen zonder duel het geval. Er wordt geen fictief gewonnen of verloren duel ingevuld.

| Controle vanaf 2014 | Aantal | Gemiddelde absolute fout zonder → met factor | Gemiddelde afwijking met teken |
|---|---:|---:|---:|
| Alle volledige metingen | 3.825 | 0,1304 → 0,1233 | −0,0160 → −0,0207 |
| Winnaars | 223 | 0,1441 → 0,1098 | +0,1219 → +0,0332 |
| Buiten de top tien | 1.541 | 0,1378 → 0,1274 | −0,0733 → −0,0382 |

De absolute fout daalt ook afzonderlijk in 2014–2021 en 2022–2026. De gemiddelde afwijking over de hele groep wordt iets negatiever. Het echte ontbreken van een teamgenoot is selectief. Deze maskeerproef levert geen onafhankelijk bewijs van iemands ware niveau. De splitsing in jaren houdt de parameters van de racemodule apart, terwijl de historische gegevens over auto's en teamgenoten uit 2.9 ook latere jaren kunnen bevatten.

## Gevoeligheid voor één resultaat

We laten steeds één finish weg uit het robuuste racegemiddelde van een rijder met minstens vier bruikbare races in dat seizoen. De overige scores en de kalibratie blijven vast. Onderstaande waarden zijn het 95e percentiel van de absolute verandering vóór omzetting naar een cijfer.

| Tijdvak | Weglatingen | 2.9 | Nieuwe racemethode |
|---|---:|---:|---:|
| 1950–1981 | 2.721 | 0,266 | 0,264 |
| 1982–1993 | 2.013 | 0,198 | 0,196 |
| 1994–2013 | 4.923 | 0,115 | 0,109 |
| 2014–2026 | 4.573 | 0,069 | 0,066 |

Oude korte seizoenen blijven kwetsbaar. De proef gaat over het gemiddelde van de raceprestaties. Ze laat de kwalificatie en selectie van de beste vijf seizoenen ongemoeid.

## Terugrekenen

Draai vanuit de repository met Node.js 24 de opdrachten `node tests/drive30.mjs` en `node research30/drive.mjs`. De tweede opdracht rekent alle 15.586 vergelijkbare prestaties door. Ter controle van uitsluitend deze wijziging met de auto en teamgenoten uit 2.9 gaat Duitsland 2000 van plaats 1 naar 105, Japan 2003 van 277 naar 546 en São Paulo 2024 van 35 naar 7. Voor Brazilië 2016 verschuift Verstappen van 485 naar 304 en voor Brazilië 2021 Hamilton van 87 naar 233. Een stijging of daling op zichzelf is geen kwaliteitstoets.

De meetbestanden zijn afgeleid van [TracingInsights/RaceData](https://github.com/TracingInsights/RaceData/tree/main/data). De exacte bronversies staan in [de bronlijst](../tools/metingen25.mjs) en [de rondeselectie](../research25/rondeselectie.json). Bouw de twee samenvattingen met `node research25/bouw.mjs <RaceData/data> <uitvoermap>`. Voer daarna `node research30/drivepack.mjs <uitvoermap>/moves.json --check` uit met het bijbehorende `cleaned.json` in dezelfde map. Zonder `--check` schrijft de generator de twee compacte modules opnieuw. De website laadt geen externe wedstrijdverslagen of code tijdens de berekening.
