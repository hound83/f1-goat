# Voorstel voor een volgende versie van de racebeoordeling

Deze proef staat los van versie 2.9. Alle officiële rangen in deze vergelijking zijn posities in de eigen GOAT-index. De proef gebruikt dezelfde 15.586 beoordeelde races. Voer vanaf de hoofdmap `node research29/races.mjs` uit met Node.js 24. Het script controleert eerst of het alle 15.586 oorspronkelijke race-indexen exact reproduceert. Het schrijft geen nieuwe sitegegevens.

## Wat maakt de uitslag zo gevoelig?

Op Hockenheim in 2000 ging Rubens Barrichello van P18 naar P1. De combinatie van aankomstplaats en autoverwachting komt op 2,684 en wordt begrensd op 2,650. Zijn tempo scoort 2,196 en zijn opmars bereikt het maximum van 2,500. Het teamduel ontbreekt. In São Paulo 2024 gaat Verstappen van P17 naar P1. Zijn uitslag tegenover de auto levert 3,328 op en wordt óók begrensd op 2,650. Zijn tempo komt op 1,707, het duel op 1,872 en de opmars op 2,276. Dit zijn ongeschaalde deelwaarden.

De eerste vier prestaties missen een teamduel. Over de hele top 100 gaat het om 29 prestaties. Ontbrekende duels zijn dus geen algemene verklaring voor elke uitschieter. De plek van een coureur zonder vergelijkbare teamgenoot kan wel erg gevoelig zijn voor het volle gewicht van de andere onderdelen.

In Duitsland hielp de safetycar Barrichello en reed hij op droogweerbanden sterk in de deels natte omstandigheden. Ook in São Paulo had de onderbreking invloed op de volgorde. Beoordeel vergelijkbare ronden voor en na die momenten bij iedereen. [Verslag Duitsland](https://www.formula1.com/en/latest/article/moments-in-time-the-german-grand-prix.2FaVX5yf48IUr6cLe1Lnyd.2FaVX5yf48IUr6cLe1Lnyd)

## Twee wijzigingen als proef

1. Boven 2,65 mag de uitslag ten opzichte van de auto nog enigszins doorlopen. Voor een absolute deelwaarde x boven 2,65 is de nieuwe grootte 2,65 + 0,5 × tanh((x − 2,65) / 0,5). Aan de onderkant werkt dezelfde regel met omgekeerd teken. De keuze 0,5 is verkennend.
2. Bij een ontbrekend teamduel verminderen we de uitschieter in beide richtingen. De vermenigvuldigingsfactor is √(W / (W + 15)), met W gelijk aan 55 plus het toepasselijke gewicht van de opmars. Het is een algemene correctie voor onzekerheid. Er wordt geen verloren duel geboekt.

Na elke proef worden de raceprestaties opnieuw gecentreerd en geschaald volgens de bestaande referentieperiode. De volgorde wordt vóór afronding bepaald.

| Prestatie | 2.9 | Alleen zachtere grens | Alleen demping | Beide |
|---|---:|---:|---:|---:|
| Barrichello · Duitsland 2000 | 1 | 1 | 1 | 2 |
| Vettel · Hongarije 2015 | 2 | 2 | 13 | 16 |
| Verstappen · Imola 2025 | 5 | 5 | 2 | 1 |
| Verstappen · Brazilië 2024 | 35 | 16 | 28 | 9 |
| Hamilton · Brazilië 2021 | 87 | 69 | 206 | 159 |
| Verstappen · Brazilië 2023 | 96 | 114 | 91 | 104 |
| Barrichello · Japan 2003 | 277 | 290 | 528 | 506 |
| Verstappen · Brazilië 2016 | 485 | 483 | 438 | 435 |

## Wat wordt aantoonbaar beter?

Bij 7.682 volledige prestaties verbergen we alleen het teamduel. Daarna meten we hoeveel de ruwe score afwijkt van dezelfde prestatie met alle informatie. De gemiddelde absolute fout daalt van 0,13001 naar 0,12365. Bij 498 overwinningen daalt de fout van 0,14156 naar 0,12009. In 3.853 gevallen vanaf 2014 daalt hij van 0,13381 naar 0,12453.

De gemiddelde afwijking mét teken gaat bij overwinningen van +0,10594 naar −0,05974. Over alle prestaties gaat die van −0,02314 naar −0,03087. Er blijft dus kans op een te strenge correctie voor coureurs die hun teamgenoot buiten hun schuld verliezen. Echte uitval is bovendien niet willekeurig verdeeld. De proef meet hoe goed een ontbrekende observatie wordt opgevangen. Ze bewijst niet wie de beste race aller tijden reed.

## Advies voor de volgende proef

- Test de demping per tijdperk en voor verschillende redenen waarom een duel ontbreekt. Houd de laatste seizoenen apart voor de eindcontrole. Meet ook de afwijking mét teken bij winnaars en lagere klasseringen.
- Controleer de invloed van de startpositie en de opmars. Als beide hetzelfde voordeel meten, kan een coureur twee keer voor dezelfde inhaalrace worden beloond. De analyse zonder startpositie gebruikt een andere schatting van de auto. Het verschil is een gevoeligheidsproef en geen zuivere meting van dit effect. Alle mogelijke overlap wegnemen brengt Hamilton 2021 met beide andere ingrepen van P159 naar P316. Dat is een reden om de ingreep te onderzoeken voordat we hem gebruiken.
- Splits echte positiewinst op de baan af van pitstops, uitval en herstarts. Vergelijk bij een neutralisatie het tempo en de onderlinge achterstand in ongestoorde ronden ervoor en erna. Een verdwenen achterstand is geen tijdwinst door de rijder. Bij ontbrekende metingen blijft dat onderdeel onzeker.
- Rapporteer welke races bij redelijke varianten in de top blijven. Zet een gewijzigde nummer één pas door als de meetkwaliteit in onafhankelijke tests verbetert. Een gewenste winnaar is geen criterium.
