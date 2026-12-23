# Helpt het puntenaandeel bij het voorspellen van een teamduel?

We voorspellen op basis van de eerste seizoenshelft wie bij een volgende gezamenlijke finish vóór de ander eindigt. De twee uitbreidingen met punten verbeteren de gemiddelde voorspelling in deze proef niet. Een lagere log loss is beter.

| Tijdvak | Duoseizoenen | Duels | Basis | Met puntenaandeel | Met puntenmarge |
|---|---:|---:|---:|---:|---:|
| 1982–2026 | 262 | 1539 | 0,63830 | 0,63936 | 0,63910 |
| 1982–1993 | 32 | 93 | 0,69451 | 0,70018 | 0,70553 |
| 1994–2005 | 52 | 222 | 0,64414 | 0,64463 | 0,64461 |
| 2006–2013 | 62 | 377 | 0,62727 | 0,62832 | 0,62798 |
| 2014–2020 | 60 | 390 | 0,66697 | 0,66647 | 0,66712 |
| 2021–2026 | 56 | 457 | 0,60866 | 0,61040 | 0,60817 |

## Hoe groot is het verschil?

Een positief verschil betekent dat de variant slechter voorspelde. Voor de intervallen trekken we 10.000 keer hele seizoenen met teruglegging. De geschatte kansen blijven vast en in elke trekking vergelijken we dezelfde duels.

| Extra informatie | Verschil met basis | 2,5% | 97,5% |
|---|---:|---:|---:|
| Puntenaandeel | 0,00106 | 0,00014 | 0,00215 |
| Puntenmarge | 0,00080 | -0,00046 | 0,00233 |

## Opzet

1. Gebruik teams met twee verschillende starters die beiden finishen. Laat bekende verstoorde duels uit [de bronregels](events23.mjs) weg. Halveer de GP-kalender per seizoen en rond het aantal eerdere GP’s omlaag. De eerste helft bevat minstens drie gezamenlijke finishes met samen minstens één punt. De tweede helft bevat alleen nieuwe duels van hetzelfde duo bij hetzelfde team.
2. Schat het eerdere niveau van elke rijder met de gewogen verhouding tussen gewonnen en verloren duels met andere teamgenoten in de negen eerdere kalenderjaren. De gewichten halveren elke drie jaar. Tel twee fictieve zeges en twee nederlagen per rijder bij de aantallen op. Het verschil tussen de logaritmen van beide verhoudingen bepaalt de uitgangskans via de logistische functie.
3. Gebruik voor de basis die eerdere niveauverschillen, het saldo van de onderlinge zeges per gezamenlijk gefinishte GP en het gemiddelde verschil in finishpositie gedeeld door vijf. Schat de logistische regressie elk jaar opnieuw op uitsluitend eerdere seizoenen vanaf 1967. De vaste kwadratische straf is tweemaal de som van de gekwadrateerde coëfficiënten. De eerste negen archiefjaren vanaf 1958 dienen als voorgeschiedenis.
4. Verdeel per GP in de eerste helft de punten voor de twee bereikte posities volgens de uitgangskans. Bij een kans van 60% en een P1 en P2 verwacht je bijvoorbeeld 0,6 × 25 + 0,4 × 18 punten voor de eerste rijder. Voor het extra aandeel nemen we de werkelijk behaalde punten min deze verwachting, gedeeld door de gezamenlijke punten en vermenigvuldigd met drie. De tweede variant gebruikt in plaats daarvan de afwijking in onderlinge puntenmarge per GP gedeeld door vijf.

De GP-schaal begint bij 25–18–15 en loopt door tot één punt voor P10. Deze toets houdt de twee bereikte plaatsen vast. Het profiel van een coureur stelt een andere vraag door een gemiddelde vervanger tegen het hele veld te laten rijden. Deze terugtest toetst alleen de extra voorspelwaarde van twee samenvattingen uit de eerste seizoenshelft. Ze kan geen uitsluitsel geven over individuele rijkwaliteit of de effecten van uitval.

Voer `node tools/dueltest23.mjs --check` uit om de berekeningen en de tabel te controleren.
