# Hoe vaak wint de favoriet?

Bij **299 van de 475 races** in het archief vanaf 2003 won de favoriet van het model met startpositie. De bestaande winkansen uit 2.3 wezen de winnaar in 217 races aan. Een eenvoudig model op basis van de startopstelling kwam al tot 280. In alle drie de gevallen weten we achteraf wie de race heeft uitgereden.

## Resultaat per tijdvak

De Brier-score is per race de som van de gekwadrateerde verschillen tussen de winkans en de uitkomst voor alle finishers. De winnaar krijgt als uitkomst 1 en de rest 0. De score ligt tussen 0 en 2. Lager is beter. Elke race weegt één keer mee. De laatste kolommen tellen hoe vaak de coureur met de hoogste kans won.

| Tijdvak | Races | Brier 2.3 | Brier met start | Favoriet 2.3 raak | Favoriet met start raak |
|---|---:|---:|---:|---:|---:|
| 2003–2009 | 123 | 0,7021 | 0,5468 | 48 | 80 |
| 2010–2013 | 77 | 0,6884 | 0,5936 | 34 | 45 |
| 2014–2021 | 160 | 0,6573 | 0,5617 | 73 | 95 |
| 2022–2025 | 92 | 0,5748 | 0,4885 | 53 | 63 |
| 2026 | 23 | 0,7419 | 0,5555 | 9 | 16 |
| **2003–2026** | **475** | **0,6621** | **0,5485** | **217 (45,7%)** | **299 (62,9%)** |

**2022 vormt de uitzondering** op de verbetering per seizoen. De Brier-score steeg van 0,4710 naar 0,4725 en het aantal treffers daalde van 17 naar 14. In 2023 daalde de score van 0,2967 naar 0,2631 en steeg het aantal treffers van 19 naar 20. In 2024 ging de score van 0,7580 naar 0,6673 en het aantal treffers van 8 naar 13.

## Wat de verbetering verklaart

- Alleen de oude kansen afvlakken met de macht 0,700 en opnieuw normaliseren verslechtert de Brier-score tot 0,6866. De favoriet blijft dezelfde.
- Alleen de startplek gebruiken, met een kans evenredig aan die plek tot de macht −1,721, geeft 0,6022 en 280 treffers. Het gecombineerde model voegt hier 19 treffers aan toe. In 2025 en 2026 heeft de eenvoudige startregel juist een lagere Brier-score dan het gecombineerde model.
- In 44 races krijgen nullen in het startveld een plek achteraan. In twee races vallen alle varianten terug op 2.3 wegens onbruikbare startgegevens. Voor de overige 429 races daalt de score van 0,6643 naar 0,5434 en stijgt het aantal treffers van 194 naar 274.

Bij 20.000 gepaarde steekproeven met teruglegging van 24 hele seizoenen ligt de middelste 95% van het verschil tegenover 2.3 tussen **−0,1403 en −0,0875** voor de Brier-score en tussen **+11,46 en +23,29 procentpunt** voor het aandeel treffers. Tegenover de eenvoudige startregel zijn die intervallen −0,0961 tot −0,0139 en 0,00 tot +8,25 procentpunt. Voor het aantal treffers is de meerwaarde boven de eenvoudige regel dus minder zeker. Elke trekking houdt de races binnen een seizoen bij elkaar en telt de verschillen per GP. Afhankelijkheid tussen opeenvolgende seizoenen kan de werkelijke onzekerheid vergroten.

## Wat er is getoetst

De [controle](../tests/gridcheck24.mjs) berekent exacte kansen voor de werkelijke bezetting van hetzelfde finishveld, zonder toevalsruis van de [simulatie](simulaties.md). De extra coëfficiënten voor de combinatie van start en oude winkans zijn bepaald op 1982–2002. De eenvoudige startregel gebruikt de 340 races met bruikbare startgegevens uit diezelfde periode en minimaliseert het logaritmische verlies. Alle tellingen vanaf 2003 zijn gescheiden van die kalibratie.

De achterliggende schattingen voor auto en coureur uit 2.3 laten het betreffende weekend weg. Ze gebruiken wél latere races en de samenstelling van het uiteindelijke finishveld is bekend. Dat sluit bijvoorbeeld een uitgevallen polesitter al bij voorbaat uit. Het gaat dus om een historische toets van de extra startinformatie. De test bewijst op zichzelf niets over onderlinge verdienste, de kwaliteit van de vervangers, de kansen vanaf P2 in de uitslag of de juiste GOAT-rangorde.

Voer `node tests/gridcheck24.mjs` uit in de hoofdmap om de uitkomsten te herhalen. De vier reeksen zijn achtereenvolgens 2.3, afgevlakte kansen, alleen de startplek en de combinatie.
