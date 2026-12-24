# F1 GOAT 2.7

**[Open de coureursindex](https://hound83.github.io/f1-goat/?v=2.7#goat)** · [Seizoenen](https://hound83.github.io/f1-goat/?v=2.7#seizoenen) · [Berekening](docs/methode-27.md) · [Vergelijking met 2.6](research27/vergelijking.md)

De site vergelijkt 867 coureurs en 1.280 toegelaten seizoensprestaties. De standaardranglijst vraagt vijf overwinningen en vijf bruikbare jaren. De keuze Modern filtert op 1982 en later. Een profiel laat de finishduels, gemeten tempoverschillen, datadekking en gevoeligheid voor één weekend zien.

## Wat is er veranderd?

- Per GP bepalen de inschrijvingen welke rijders teamgenoten zijn. Het profiel laat zien hoeveel de schatting van een teamgenoot leunt op andere rijders.
- Het onderlinge tempo houdt rekening met verkeer, banden en stintlengte. We controleren de gereden afstand en de bruikbare ronden vóór een incident.
- Doorkomsten bij alle 346 F1-races vóór 1982 geven historische context. We onderscheiden posities en gemeten tijden.
- De [bronbrowser](https://hound83.github.io/f1-goat/bronnen27.html) toont per seizoen en wedstrijd welke verwijzingen direct tekst opleverden, waar alleen een titel overeenkwam en wat nog openstaat. Lees de [verantwoording](research27/bronnen.md) voor de beperkingen van deze controle.

## Lokaal draaien en controleren

Start een webserver vanuit de projectmap met `python -m http.server 8000 --directory docs` en open [localhost:8000](http://localhost:8000). De interface gebruikt een webworker. De eerste ranglijst wordt tijdelijk geladen uit dezelfde berekening.

Gebruik Node.js 24 vanuit de hoofdmap. Er zijn geen externe npm-pakketten nodig.

```bash
node tools/build27.mjs --check
node tests/release27.mjs
node research27/compare.mjs
node research27/peers.mjs
```

Zonder `--check` maakt de eerste opdracht de samengevoegde feiten, autoschattingen, 10.000 simulaties per race en eerste ranglijst opnieuw. De context voor de wedstrijdverslagen komt uit de meegeleverde 2.4-bronversie. De gepubliceerde 2.6-ranglijst blijft beschikbaar voor de vergelijking.

De herbouw vanaf de oorspronkelijke CSV-bestanden is optioneel. [Metingen](tools/metingen25.mjs) noemt de exacte Git-objecten. Met de CSV-map als eerste argument controleren `node research25/bouw.mjs <map> --check` en `node tools/partials26.mjs <map> --check --validation` de afgeleide bestanden, inclusief de proef met de twee racehelften. Voor een herbouw van de tijdvensters na wijzigingen aan de incidentgegevens moeten eerst de feiten worden samengevoegd, daarna de tijdvensters opnieuw worden gemaakt en tot slot de site opnieuw worden berekend.

## Bron en publicatie

De hoofdbranch bevat broncode, documentatie en tests. GitHub Pages gebruikt de bestanden uit docs aan de basis van de branch gh-pages. [Bronnen en licenties](docs/bronnen.md).

De oudere tests horen bij hun eigen revisie. Zie [versie 2.6](https://github.com/hound83/f1-goat/tree/c01f19afb746d56a1c1906885d227d527dab0117), [versie 2.5](https://github.com/hound83/f1-goat/tree/28d935b0552b05608128fe48239df47680338c9c) en [versie 2.4](https://github.com/hound83/f1-goat/tree/2a1683f5ac5dab38c1fe405804245269fd4050a3).
