# Wat lieten de doorkomsten van 1950–1981 zien?

Voor **alle 346 Grands Prix buiten Indianapolis** is een rondetabel van [STATS F1](https://www.statsf1.com/fr/1950/grande-bretagne/tour-par-tour.aspx) gevonden. Elke wedstrijd heeft een eigen bronlink in [de samenvattingen](../docs/history27.mjs). Vier tabellen die in het eerdere overzicht ontbraken zijn teruggevonden via de Engelstalige edities voor [Frankrijk 1965](https://www.statsf1.com/en/1965/france/tour-par-tour.aspx), [België 1976](https://www.statsf1.com/en/1976/belgique/tour-par-tour.aspx), [Argentinië 1977](https://www.statsf1.com/en/1977/argentine/tour-par-tour.aspx) en [Caesars Palace 1981](https://www.statsf1.com/en/1981/caesars-palace/tour-par-tour.aspx).

| Controle | Aantal |
|---|---:|
| GP’s met een leider voor elke ronde van de winnaar | 345 van 346 |
| Waargenomen ronden met een leider | 22.912 |
| Ronden aan een individuele coureur toe te schrijven | 22.693 |
| Wisselingen van leider tussen opeenvolgende doorkomsten | 880 |
| Individuele samenvattingen van één coureur in één race | 7.022 |
| Gekoppelde individuele doorkomsten | 328.123 |
| Vergelijkbare finishers voor het netto positieverschil | 3.532 in 338 GP’s |

## Grenzen aan de interpretatie

- De tabel voor [Groot-Brittannië 1965](https://www.statsf1.com/en/1965/grande-bretagne/tour-par-tour.aspx) eindigt na 78 van de [80 ronden](https://www.formula1.com/en/results/1965/races/229/great-britain/race-result). De twee ontbrekende ronden zijn opengelaten. Frankrijk 1950, Italië 1953 en Argentinië 1954 vermelden in de geraadpleegde tabellen alleen de leider. Hier zijn de andere posities onbekend.
- We koppelen de legenda per wedstrijd aan de deelnemers via familienaam, initiaal en een kleine lijst bekende naamvarianten. Bij gedeelde auto's, meerdere mogelijke rijders, herhaalde codes of duidelijke afstandsconflicten vervalt de individuele koppeling. Meer dan één ronde afwijking is reden voor uitsluiting, behalve voor de twee typen onvolledige tabellen uit het vorige punt. Een illustratie is Henry Taylor in Nederland 1960. De uitslag van [Formula 1](https://www.formula1.com/nl-NL/results/1960/races/181/netherlands/race-result) en de [rondetabel](https://www.statsf1.com/fr/1960/pays-bas/tour-par-tour.aspx) geven 70 ronden. Het oorspronkelijke 2.6-bestand vermeldde 78 bij een race van 75 ronden.
- De posities beschrijven de eerste, beste en laatste gemeten doorkomst. Straffen en diskwalificaties kunnen de officiële klassering veranderen. Een leiderswissel bij een doorkomst kan ook een pitstop of uitval betreffen. Een wisseling binnen één ronde kan onzichtbaar blijven.
- Het netto positieverschil vergelijkt de volgorde na ronde één met de finish binnen dezelfde groep van minstens drie vergelijkbare finishers. Elke deelnemer moet vanaf de eerste ronde tot zijn eigen geregistreerde afstand in de tabel staan. De laatste positie moet overeenkomen met de uitslag. Uitvallers leveren zo geen winst op. De onderlinge verschillen sommeren per GP tot nul. Voor een illustratie zie [Zandvoort 1969](https://www.statsf1.com/fr/1969/pays-bas/tour-par-tour.aspx). Stewart reed daar 74 ronden aan de leiding.
- Een complete reeks leiders zegt niets over volledigheid van alle andere posities. Deze tabellen geven posities bij de passage van de meetlijn en bevatten geen gemeten rondeduur.

## Proef met modernere races

We gebruiken de 2.5-opmarsmaat met pitfilter als referentie. Die omvat ook het vertrek. De historische vergelijking begint bij de eerste doorkomst. We schatten één vermenigvuldigingsfactor op 4.803 waarnemingen uit 1994–2013 en controleren deze op 3.725 andere uit 2014–2025. De gemiddelde absolute fout daalt van 0,61184 bij een neutrale schatting naar 0,60668 met het positieverschil. In de 2.581 gevallen waarin beide waarden afwijken van nul, komt de richting in 57,8% overeen. Het voordeel is klein en het historische pitverloop blijft grotendeels onbekend. Daarom is deze vergelijking alleen als context gebruikt.

Draai `node research27/history-check.mjs` voor de controle van de gepubliceerde gegevens en de proef. [history-rebuild.mjs](history-rebuild.mjs) kan de afleiding vergelijken met eigen lokale kopieën van de tabellen in het beschreven formaat. De oorspronkelijke tabellen zijn niet opgenomen in dit project.

