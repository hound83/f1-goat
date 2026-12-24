# F1 GOAT 2.9

**[Open de coureursindex](https://hound83.github.io/f1-goat/?v=2.9#goat)** · [Vergelijk 2.7 en 2.8](https://hound83.github.io/f1-goat/controle28.html) · [Schaal en controles](docs/methode-29.md) · [Proef met racescores](research29/races.md)

De site vergelijkt 867 coureurs en 1.281 toegelaten seizoensprestaties. Voor de GOAT-lijst vragen we standaard vijf zeges en vijf bruikbare seizoenen. Modern filtert op 1982 en later. De verhouding tussen de race en de kwalificatie is standaard 75 tegen 25.

## Nieuw in 2.9

De [Top 50](https://hound83.github.io/f1-goat/?v=2.9#goat) toont de beste 50 van de 52 coureurs die standaard aan de voorwaarden voldoen. Alle profielen blijven doorzoekbaar. De WK-titels komen uit de eindstanden. Tik in een profiel op een kampioensjaar om het te bekijken. In de lange lijsten kun je direct naar een rij springen, een paginagrootte kiezen of naar het begin of einde gaan.

Een 5 is de gemiddelde prestatie op de twee volledige referentielijsten. De GOAT-score wordt pas na het middelen op de nieuwe schaal gezet. Alle plaatsen blijven daardoor gelijk. De [proeven met de racebeoordeling](research29/races.md) staan los van de gepubliceerde cijfers.

## Eerder in 2.8

- Per teamduel tellen vergelijkbare kwalificatiesessies samen één keer mee. Zonder geschikt rondetempo gebruiken we onder strenge voorwaarden de tijd tussen twee teamgenoten aan de finish.
- De wedstrijdpagina toont onder meer de weersituatie, de eerste vrije training, de warm-up, straffen, de circuitvariant en de uitsplitsing van de nieuwe teamvergelijkingen.
- De [verschillen per coureur, jaar en GP](https://hound83.github.io/f1-goat/controle28.html) laten ook de invloed van iedere afzonderlijke wijziging zien. Voor de achtergrond zijn er de [kwalificatieproef](research28/qual.md), [autoschatting](research28/auto.md), [weercontrole](research28/weer.md) en [startcontrole](research28/startcontrole.md).

## Lokaal draaien en controleren

Serveer de map docs via een lokale webserver. De browser gebruikt een webworker en leest gecomprimeerde JSON. Volg de [herstelprocedure](research28/herstel.md) voor een volledige offline herberekening met Node.js 24. Voor een controle van de website volstaat `node tests/release29.mjs`. Controleer de bestanden van deze versie met `node tools/manifest29.mjs` op een kopie zonder automatische conversie van regeleinden. De controlesomlijst van 2.8 hoort bij de oorspronkelijke revisie van 2.8.

De [bronbrowser](https://hound83.github.io/f1-goat/bronnen27.html) geeft per seizoen en wedstrijd de status van de gevonden verwijzingen. De [inventarisatie](research27/bronnen.md) geeft aan welke publicaties buiten bereik bleven. Met dank aan onder meer [F1DB](https://github.com/f1db/f1db) en [TracingInsights](https://github.com/TracingInsights).

De herbouw vanaf de oorspronkelijke CSV-bestanden is optioneel. [Metingen](tools/metingen25.mjs) noemt de exacte Git-objecten. Met de CSV-map als eerste argument controleren `node research25/bouw.mjs <map> --check` en `node tools/partials26.mjs <map> --check --validation` de afgeleide bestanden, inclusief de proef met de twee racehelften. Voor een herbouw van de tijdvensters na wijzigingen aan de incidentgegevens moeten eerst de feiten worden samengevoegd, daarna de tijdvensters opnieuw worden gemaakt en tot slot de site opnieuw worden berekend.

## Bron en publicatie

De hoofdbranch bevat broncode, documentatie en tests. GitHub Pages gebruikt de bestanden uit docs aan de basis van de branch gh-pages. [Bronnen en licenties](docs/bronnen.md).

De oudere tests horen bij hun eigen revisie. Zie [versie 2.8](https://github.com/hound83/f1-goat/tree/fdf0853a59ad6f2d98184d2543a442a24f43d1f3), [versie 2.7](https://github.com/hound83/f1-goat/tree/b0e585f9bfdf7487db222e7dbe261f87aad18c22), [versie 2.6](https://github.com/hound83/f1-goat/tree/c01f19afb746d56a1c1906885d227d527dab0117), [versie 2.5](https://github.com/hound83/f1-goat/tree/28d935b0552b05608128fe48239df47680338c9c) en [versie 2.4](https://github.com/hound83/f1-goat/tree/2a1683f5ac5dab38c1fe405804245269fd4050a3).
