# Teamgenoten en terugtest in 3.0

De terugtest controleert of de schatting van een teamgenoot redelijk werkt op ongeziene seizoenen. We kennen geen objectief juiste GOAT-volgorde. De terugtest toetst alleen het teamgenotenmodel en levert geen bonuspunten op.

## Uitkomst

| Ongeziene seizoenen 2014–2026 | Vergelijkbaar / mogelijk | 2.9 goed | 3.0 goed | Gem. absolute fout in winstfractie voor 3.0 |
|---|---:|---:|---:|---:|
| Race | 99 / 123 | 71 | 68 | 15,26 procentpunt |
| Voor het eerst samen | 40 / 64 | 24 | 23 | 18,54 procentpunt |
| Overstap naast een blijver | 30 / 30 | 19 | 18 | 19,44 procentpunt |
| Eerder samen | 59 / 59 | 47 | 45 | 13,13 procentpunt |
| Eerdere onderlinge ontmoetingen ook verborgen | 82 / 123 | 51 | 47 | 17,62 procentpunt |
| Kwalificatie | 109 / 134 | 83 | 82 | 16,47 procentpunt |

De percentages goed voor de eerste rij zijn 71,7% en 68,7%. Het geschatte 95%-interval voor het verschil tussen 3.0 en 2.9 loopt van −9,8 tot +3,8 procentpunt. Er is dus geen aangetoonde winst in voorspelkracht. De gemiddelde absolute fout van de eerste rij bedroeg bij 2.9 15,14 procentpunt. Het splitsen van de metingen maakt de invloed van kwalificatie controleerbaar. Dat kan informatie kosten als er weinig zuivere finishes zijn.

Dezelfde 99 besliste duels leverden bij 3.0 zonder loopbaancurve 66 juiste uitkomsten en met de curve 68 op. Een controle met de historische winstfractie kijkt naar alle eerdere vergelijkbare tweemansduels en telt ter stabilisatie één overwinning en één nederlaag bij. De controle heeft eigen dekkingscijfers.

## Berekening van de onafhankelijke schatting

De historische schatting per seizoen gebruikt de jaren tot negen jaar ervoor en erna. Het gewicht halveert per drie jaar afstand. Een schatting voor A ten opzichte van B verwijdert al hun onderlinge ontmoetingen. Ook de spreiding van kwalificatietijden en de loopbaancurve worden zonder dat duo berekend. Andere teamgenoten en hun andere teamgenoten blijven beschikbaar. Het gedeelde stelsel met een kwadratische straf van vier trekt schaars onderbouwde verschillen richting nul. Als er geen enkele andere bruikbare vergelijking overblijft, blijft de schatting onbekend.

De racegrafiek gebruikt alleen onderling vergelijkbare finishes en het verschil in logaritmische veldpositie, begrensd op ±2,7. De kwalificatiegrafiek gebruikt alleen geldige tijdverschillen, geschaald op de mediane absolute afwijking binnen het seizoen en begrensd op ±2,4. Per grafiek worden veel herhaalde metingen van hetzelfde paar afgezwakt volgens de al bestaande formule met grensparameter 30. De gewichten van de racegrafiek hangen daardoor ook niet af van het aantal beschikbare kwalificaties. De waargenomen prestaties tegen elkaar blijven wel meetellen voor de feitelijke race en kwalificatie.

De ervaringscurve gebruikt het aandeel gereden starts in eerdere kalenders. Ze bevat drie functies van de ervaring x en het aantal volledig gemiste jaren g.

- Vroege loopbaan gebruikt 1 / (1 + x).
- Late loopbaan loopt vanaf tien equivalente seizoenen lineair van nul tot één bij zestien.
- Afwezigheid gebruikt de kleinste van 1 en g / 2.

We schatten de drie coëfficiënten uit veranderingen in het onderlinge verschil van dezelfde twee teamgenoten tussen twee gedeelde seizoenen. Elke periode vereist ten minste drie gewogen waarnemingen. Het gewicht is het kleinste van de twee aantallen en twaalf, gedeeld door twaalf. Een kwadratische straf van één trekt elke coëfficiënt naar nul. De vaste referentie van 0,6% voor de kwalificatiecurve voorkomt dat de schaal voor deze regressie afhangt van een weggelaten duo. Het model trekt per kalender het naar starts gewogen veldgemiddelde af.

Voor een doeljaar t leert de curve alleen van vergelijkingen vóór t, uiterlijk in 2013. Bij gebruik van alle trainingsparen samen levert dit voor de race 107 veranderingen op met coëfficiënten −0,187, −0,042 en −0,163. Voor kwalificatie gaat het om 172 veranderingen met coëfficiënten −0,351, +0,022 en −0,086. De exacte waarden hangen af van het weggelaten paar. De schatting van het late loopbaaneffect blijft onzeker door de kleine en geselecteerde groep coureurs. De vorm van de functies is een modelkeuze.

De aparte vormindicatie is het gemiddelde verschil tussen het gerealiseerde raceverschil en de twee onafhankelijke verwachtingen, maal n / (n + 5), bij n bruikbare tweemansduels in het jaar. Deze maat omvat ook auto, team en omstandigheden en wordt alleen getoond. De meting telt nergens opnieuw mee voor het cijfer.

## Terugtest

1. Bouw voor ieder jaar opnieuw het netwerk met alleen gegevens uit voorgaande kalenders. Voor de beoordeling zijn de namen van de teamleden bekend. Het doeljaar levert geen uitslagen, starts of ervaringsgewichten. De retrospectieve schattingen van de site mogen wel latere jaren gebruiken.
2. De hoofdproef kent eerdere duels van hetzelfde paar. Een tweede proef verwijdert die ook uit het netwerk en de loopbaancurve. De tweede proef sluit zo nauwer aan op de onafhankelijke schatting in het gepubliceerde model.
3. Kalibreer voor elke methode één logistische helling zonder intercept op de voor beide varianten beschikbare duoseizoenen van 1982–2013. Elk duoseizoen weegt even zwaar. De kans betreft één vergelijkbare ontmoeting. Ze is conditioneel op de aanwezigheid van bruikbare data. De oude en nieuwe modellen gebruiken dezelfde uitslagen, filters en testjaren. De aantallen kunnen afwijken van eerdere proeven met andere voorwaarden voor dekking.
4. Houd per team en seizoen minimaal vijf bruikbare tweemansduels aan. Voor de richting blijft een gelijke stand buiten beschouwing. Een prognose van exact 50% krijgt bij een besliste uitkomst een halve treffer. Voor de gemiddelde absolute fout en Brier-score tellen gelijke standen mee. De eerste rij gebruikt dan 109 duoseizoenen met 1.506 vergelijkbare finishes.
5. Voor een nieuw paar mag er geen eerdere gezamenlijke start voor dezelfde inschrijver zijn. Voor de overstapgroep moeten beide coureurs in hun laatste team van het vorige jaar ten minste vijf starts hebben en moet precies één van team zijn gewisseld. We koppelen naamswijzigingen via [teamcontinuïteit](peers-lineage.mjs). Een overstap midden in het jaar telt ten opzichte van de laatste stoel van het vorige jaar. Deze groepen kunnen overlappen.
6. Trek 5.000 steekproeven uit de testjaren in aaneengesloten blokken van drie jaar, met terugloop van eind naar begin. Gebruik in elke trekking dezelfde jaren voor beide modellen. De middelste 95% beschrijft de spreiding over deze jaarblokken. Herhaalde coureurs en modelkeuzes geven extra onzekerheid. Het betreft een historische terugtest op bekende archiefgegevens en geen prospectieve registratie.

## Herhalen

Gebruik Node.js 24 vanuit de hoofdmap van het project.

- `node research30/peers.mjs` bouwt [de resultaten](../docs/backtest30.json) opnieuw op.
- `node research30/peers.mjs --check` vergelijkt die berekening met het meegeleverde bestand.
- `node tests/peers30.mjs` controleert volledige herberekening zonder de doelkoppeling, scheiding van de meetkanalen, latere jaren, teams en telregels.

Voor gevoeligheidsproeven ondersteunt `independentPeers` in [peers30.mjs](../docs/peers30.mjs) de opties `pastOnly`, `omit` (één of meer paren in de vorm `a/b`), `omitYear` en `career`. De optie `omitYear` verwijdert alleen de netwerkobservaties en laat de kalenderhistorie intact. De strikt vooruitkijkende terugtest maakt in plaats daarvan een nieuwe gegevensset per trainingsjaar.

