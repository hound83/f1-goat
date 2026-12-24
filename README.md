# F1 GOAT 2.6

**[Open de coureursindex](https://hound83.github.io/f1-goat/?v=2.6#goat)** · [Seizoenen](https://hound83.github.io/f1-goat/?v=2.6#seizoenen) · [Berekening](docs/methode-26.md) · [Wat verandert er sinds 2.5?](research26/vergelijking.md)

De site vergelijkt 867 coureurs en 1.326 geklasseerde seizoenen. De standaardranglijst vraagt vijf overwinningen en vijf bruikbare jaren. De keuze Modern filtert op 1982 en later. Een profiel laat de finishduels, gemeten tempoverschillen, datadekking en gevoeligheid voor één weekend zien.

## Wat is er veranderd?

- Eén formule voor alle gewichten, gevolgd door een vaste cijferschaal.
- De onafhankelijke inschatting van de teamgenoot houdt rekening met de loopbaanfase.
- Vergelijkbare ronden vóór een incident kunnen behouden blijven. De schatting voor oudere metingen is op recentere races met weggelaten informatie getoetst.
- Extra broncontroles en robuuste racegemiddelden. Het [controleverslag](research26/vergelijking.md) laat zien wat de wijzigingen met de resultaten doen en waar de metingen beperkt blijven.

## Lokaal draaien en controleren

Start een webserver vanuit de projectmap met `python -m http.server 8000 --directory docs` en open [localhost:8000](http://localhost:8000). De interface gebruikt een webworker. De eerste ranglijst wordt tijdelijk geladen uit dezelfde berekening.

Gebruik Node.js 24 vanuit de hoofdmap. Er zijn geen externe npm-pakketten nodig.

```bash
node tools/build26.mjs --check
node tests/release26.mjs
node research26/compare.mjs
node research26/peers.mjs
node research26/history.mjs
node research26/robust.mjs
node tests/scale26.mjs --ablate
```

Zonder `--check` maakt de eerste opdracht de samengevoegde feiten, autoschattingen, 10.000 simulaties per race en eerste ranglijst opnieuw. De context voor de wedstrijdverslagen komt uit de meegeleverde 2.4-bronversie. De gepubliceerde 2.5-ranglijst blijft beschikbaar voor de vergelijking.

De herbouw vanaf de oorspronkelijke CSV-bestanden is optioneel. [Metingen](tools/metingen25.mjs) noemt de exacte Git-objecten. Met de CSV-map als eerste argument controleren `node research25/bouw.mjs <map> --check` en `node tools/partials26.mjs <map> --check --validation` de afgeleide bestanden, inclusief de proef met de twee racehelften. Voor een herbouw van de tijdvensters na wijzigingen aan de incidentgegevens moeten eerst de feiten worden samengevoegd, daarna de tijdvensters opnieuw worden gemaakt en tot slot de site opnieuw worden berekend.

## Bron en publicatie

De hoofdbranch bevat broncode, documentatie en tests. GitHub Pages gebruikt de bestanden uit docs aan de basis van de branch gh-pages. [Bronnen en licenties](docs/bronnen.md).

De oudere tests horen bij hun eigen revisie. Zie [versie 2.5](https://github.com/hound83/f1-goat/tree/28d935b0552b05608128fe48239df47680338c9c) en [versie 2.4](https://github.com/hound83/f1-goat/tree/2a1683f5ac5dab38c1fe405804245269fd4050a3).
