# Hoe vaak verslaat een coureur zijn teamgenoot?

Het seizoen telt per vergelijkbare race één stem. Die stem is het aandeel geldige teamgenoten dat achter de coureur finisht. Wie tussen twee teamgenoten eindigt, krijgt dus een halve stem. De selectie volgt de filters van `duel23` voor gedeelde auto's, uitval, incidenten en onbruikbare vergelijkingen. De ongefilterde uitslag tegen de best gefinishte teamgenoot kan daarvan afwijken.

## Berekening

Bij `n` races en `w` gewonnen stemmen is de geschatte winstkans met een symmetrische Beta(2, 2)-prior gelijk aan `(w + 2) / (n + 4)`. Eén overwinning uit één duel geeft 60%, achttien uit achttien geeft 91%. De formule is exact voor binaire duels. Voor meerdere teamgenoten benadert de gedeelde stem het resultaat tegen één willekeurige vergelijkbare teamgenoot. Dit houdt het gewicht van een Grand Prix gelijk.

De bestaande marge `d = duel23` bevat al de onafhankelijke inschatting van de tegenstander. Noem het seizoensgemiddelde van die marges na begrenzing op −2 tot +2 `m`. De functie geeft naast `n` en `wins` twee getallen terug.

- `value = (m + 1,10 × (2w/n − 1)) / 2` combineert de grootte en de richting van de verschillen. De gelijke verdeling is een modelkeuze.
- `weight = n / (n + 4)` bepaalt hoeveel van die combinatie de oude duelterm vervangt.

Vervang uitsluitend in de seizoensberekening een geldig duel door `d + weight × (value − d)`. Zo wordt de winstfractie precies één keer afgezwakt, want `weight × (2w/n − 1) = 2(w + 2)/(n + 4) − 1`. Zonder geldig duel geeft de functie `null` en blijft de bestaande terugval op het veld behouden. Een reeks kleine overwinningen krijgt meer gewicht dan één uitschieter. Een grote gemiddelde marge kan juist dalen. De race zelf krijgt geen extra bonus.

## Herkomst van de twee parameters

Voer `node tests/duel24.mjs --calibrate` uit vanuit de projectmap. De kalibratie gebruikt per seizoen elk paar met minstens twee vergelijkbare races, één geldige tegenstander per coureur en geen Indianapolis 500. De twee richtingen van een duel tellen samen één keer. Het symmetrische bèta-binomiale model kiest de maximale logwaarschijnlijkheid op een rooster van 0,05 tot 10. Daarna voorspellen de andere races van het paar de richting van elk weggelaten duel. Een regressie door de oorsprong koppelt die voorspelling aan het begrensde verschil in veldpositie op de bestaande `duel23`-schaal, vóór de correctie voor de tegenstander.

| Periode | Paren per seizoen opgeteld | Duels | α | Schaal |
|---|---:|---:|---:|---:|
| 1950–2013 | 499 | 2.727 | 1,90 | 1,098 |
| 2014–2026 | 150 | 1.904 | 2,35 | 1,096 |
| 1950–2026 | 649 | 4.631 | 2,05 | 1,096 |

De afgeronde waarden 2 en 1,10 sluiten aan bij de eerste periode. De tweede periode is apart geschat om de stabiliteit te toetsen. Een wijziging van de filters kan de aantallen veranderen. De winstfractie beschrijft de onderlinge verhouding in dit seizoen en kan rijstijl, materiaalverschillen of een onbekend technisch probleem niet van elkaar scheiden.
