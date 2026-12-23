# F1 GOAT

**[Open de coureursindex op GitHub Pages](https://hound83.github.io/f1-goat/)** · [Seizoenen](https://hound83.github.io/f1-goat/#seizoenen) · [Berekening en beperkingen](docs/methode-25.md)

Versie 2.5 vervangt 2.4 op de publieke website. Alle 867 coureurs blijven vindbaar. De GOAT-lijst vraagt vijf zeges en standaard vijf bruikbare jaren. De beste seizoenen tellen even zwaar mee. Het filter Modern laat de metingen vanaf 1982 intact.

## Wat is hersteld?

- De gegevensselectie komt vóór de schatting van de auto. Een technisch probleem, brandstoftekort of gedocumenteerde hinder door een ander in de kwalificatie blokkeert geen raceduel.
- Het model gebruikt één set regels voor alle coureurs. De aanvullende historische feiten staan met bron in [feiten25.json](docs/feiten25.json).
- Een herstelde spin krijgt geen aparte aftrek. Gedocumenteerde eigen fouten met uitval verlagen de seizoensprestatie zonder extra finishmeting. De schakelaar in de interface toont de invloed.
- Het onderlinge duel gebruikt vergelijkbare rondetijden of finishplaatsen. Het tempo tegenover het veld telt de teamgenoot niet opnieuw als apart duel mee.
- De getoonde bewijskracht loopt tot 100% bij 24 beoordeelde races. De vaste verhouding is 75% race en 25% kwalificatie.

## Lokaal gebruiken

Start een webserver in de projectmap met `python -m http.server 8000 --directory docs` en bezoek [localhost:8000](http://localhost:8000/). De site laadt de meegeleverde gegevens in een webworker. De eerste ranglijst gebruikt een kleine voorvertoning uit dezelfde berekening.

## Opnieuw berekenen en testen

Gebruik Node.js 24. De controles werken zonder externe packages. De gecontroleerde verslagen in context-24 leveren alleen brongegevens. De autogegevens, de 10.000 simulaties per race en de eerste ranglijst worden opnieuw gemaakt door build25. Voer die opdracht zonder --check uit om de drie bestanden te vervangen na een wijziging.

```bash
node tools/metingen25.mjs --check
node tools/build25.mjs --check
node tests/site_data.mjs
node tests/feiten25.mjs
node tests/qualifying.mjs
node tests/metingen25.mjs
node tests/model-25.mjs
node tests/site25.mjs
node tests/ranking.mjs
node tests/evidence25.mjs
node tests/peers23.mjs
node tests/events23.mjs
node tests/context.mjs
node tests/solo.mjs
```

[Herbouw van de rondemetingen](research25/bouw.mjs) gebruikt de TracingInsights-CSV’s. De [invoercontrole](tools/metingen25.mjs) bevat de exacte Git-objecten. De volledige voorbewerkte metingen staan in docs/meting-25.json.gz. Een toets met alleen de eindgegevens controleert de structuur en onderlinge consistentie. Voor een herbouw vanaf de oorspronkelijke CSV’s is de externe dataset nodig.

## Publiceren

De projectbron staat op main. GitHub Pages toont de inhoud van docs in de hoofdmap van gh-pages. Publiceer dezelfde geteste bestandsversies op beide branches.

## Oudere analyses

De [2.4-revisie](https://github.com/hound83/f1-goat/tree/2a1683f5ac5dab38c1fe405804245269fd4050a3) bevat de bijbehorende historische tests en rapporten. Voer oudere versiegebonden tests uit op hun eigen revisie. De scores in die rapporten zijn inmiddels vervangen.

- [Berekening 2.4](docs/methode-24.md) en [historische validatie](docs/validatie-24.md)
- [Simulaties met vervangers](research24/simulaties.md) en [verslagdekking](research24/bronnen.md)
- [Berekening en beperkingen 2.3](docs/methode-23.md)
- [Veranderingen sinds 2.2 en invloed van de afzonderlijke onderdelen](docs/validatie-23.md)
- [Winkansen over 1.161 GP’s](docs/terugtest-23.md)
- [Puntenaandeel in 1.539 teamduels](docs/dueltest-23.md)
- [Schade en teamorders](docs/incidenten-23.md) en [problemen in de kwalificatie](docs/kwalificatie.md)

### Historische analyses

- [Methode 2.2](docs/methode-22.md) en [resultaten 2.2](docs/validatie-22.md)
- [Waarom stond Fangio zo laag?](docs/fangio.md)
- [Strafte 2.0 dominante seizoenen te hard af?](docs/dominantie.md)
- [Wat verandert er in versie 2.1?](docs/validatie.md)

Zie [de berekening in 2.1](docs/model-uitleg.md), [de WK-simulatie](docs/wk-uitleg.md), [controles met historische voorbeelden](docs/validatie.md) en [bronvermelding en licenties](docs/bronnen.md).

