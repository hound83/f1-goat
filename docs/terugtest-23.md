# Hoe goed werken de winkansen in versie 2.3?

Per seizoen laten we in vijf stappen steeds een aaneengesloten deel weg. Van elke GP kennen we de deelnemers die de finish haalden. De test gaat over de winnaar binnen die groep. Indianapolis en wedstrijden zonder vergelijkbare eerste plaats blijven buiten beschouwing.

| Periode | GP’s | Log loss | Brier | Kans favoriet | Favoriet won |
|---|---:|---:|---:|---:|---:|
| Zonder kalibratie | 1161 | 1,484 | 0,685 | 36,4% | 46,4% |
| Met kalibratie | 1161 | 1,402 | 0,667 | 46,8% | 46,3% |
| 1950–1981 | 346 | 1,504 | 0,689 | 42,3% | 47,8% |
| 1982–1993 | 191 | 1,275 | 0,647 | 51,7% | 46,6% |
| 1994–2005 | 202 | 1,203 | 0,596 | 53,3% | 55,4% |
| 2006–2013 | 147 | 1,616 | 0,735 | 40,8% | 34,0% |
| 2014–2020 | 138 | 1,283 | 0,662 | 48,3% | 42,8% |
| 2021–2026 | 137 | 1,502 | 0,674 | 46,4% | 45,3% |

Een lagere log loss en Brier-score zijn beter. De log loss bestraft een erg lage kans voor de werkelijke winnaar. De Brier-score telt de gekwadrateerde fouten voor het hele veld op. Bij gedeeld favoriet verdelen we de treffer over de favorieten.

## Hoe lees je dit?

Zonder kalibratie krijgt iedere auto een kans naar rato van de geschatte sterkte. De tweede berekening verdeelt eerst de winkans over de teams en daarna binnen het team. De exponent voor teams is 1,35. Binnen het team gebruiken we 2,00 tot en met 1981 en 1,55 daarna. De waarden zijn overgenomen uit 2.2. De tijdvakken waarmee deze keuze is gemaakt komen terug in de toets. Het is dus geen onafhankelijke proef op volledig nieuwe seizoenen.

De toets zegt iets over de winkansen van de werkelijke deelnemers. Een vervanger is hypothetisch. De proef valideert evenmin de rangorde van de beste coureurs of de gekozen verdeling tussen race en kwalificatie. Zie ook [de aparte toets van het puntenaandeel](dueltest-23.md).

Herhaal de berekening met `node tools/backtest23.mjs --check`.
