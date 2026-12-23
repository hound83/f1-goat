# F1 GOAT

**[Open de interactieve GOAT-index op GitHub Pages](https://hound83.github.io/f1-goat/)**

Versie 2.4 vergelijkt alle 867 coureurs van 1950 tot en met 2026. De GOAT-lijst gebruikt standaard de beste vijf bruikbare seizoenen en vraagt vijf zeges. Je kunt ook tien of vijftien jaar of de hele loopbaan selecteren. Modern filtert de jaren vóór 1982 weg. Dezelfde seizoenen houden hetzelfde cijfer.

De race weegt voor 75% mee en de kwalificatie voor 25%. Het racecijfer combineert de uitslag vanaf de startplek, het tempo, het teamduel, de opmars en wedstrijdcontrole. Vanaf 2.4 hebben races, kwalificaties en volledige weekenden hun eigen lijst. Het profiel toont aparte vergelijkingen voor de tweede auto, andere teamgenoten en de vraag wat er zou gebeuren als alleen die ene coureur voor het team reed.

- [Berekening en beperkingen 2.4](docs/methode-24.md) en [uitkomsten per voorbeeld](docs/validatie-24.md)
- [Simulaties met vervangers](research24/simulaties.md) en [terugtest van de startpositie](research24/validatie.md)
- [Verslagdekking](research24/bronnen.md) en [vergelijking tussen teamgenoten](research24/duels.md)
- [Berekening en beperkingen 2.3](docs/methode-23.md)
- [Veranderingen sinds 2.2 en invloed van de afzonderlijke onderdelen](docs/validatie-23.md)
- [Winkansen over 1.161 GP’s](docs/terugtest-23.md)
- [Puntenaandeel in 1.539 teamduels](docs/dueltest-23.md)
- [Schade en teamorders](docs/incidenten-23.md) en [problemen in de kwalificatie](docs/kwalificatie.md)

Na verversen van de basisgegevens of de fit bouw je de 2.4-gegevens in deze volgorde op. Controleer vooraf of de kalenders en de koppelingen van de verslagindex nog overeenkomen met het archief.

```bash
node tools/sim24.mjs
node tools/pack24.mjs
node tools/preview24.mjs
node tests/model-24.mjs
```

### Historische analyses

- [Methode 2.2](docs/methode-22.md) en [resultaten 2.2](docs/validatie-22.md)
- [Waarom stond Fangio zo laag?](docs/fangio.md)
- [Strafte 2.0 dominante seizoenen te hard af?](docs/dominantie.md)
- [Wat verandert er in versie 2.1?](docs/validatie.md)

Zie [de berekening in 2.1](docs/model-uitleg.md), [de WK-simulatie](docs/wk-uitleg.md), [controles met historische voorbeelden](docs/validatie.md) en [bronvermelding en licenties](docs/bronnen.md).

## Website lokaal draaien

De bronbestanden staan in `docs/` op `main`. GitHub Pages publiceert de hoofdmap van `gh-pages`. Bij een nieuwe release neem je de geteste inhoud van `main:docs` over in de hoofdmap van `gh-pages`. Een wijziging op `main` alleen verandert de live site niet. Alle gegevens zijn inbegrepen. Start in de hoofdmap met `python -m http.server 8000 --directory docs` en open [localhost:8000](http://localhost:8000/). De browser berekent de index in een webworker. Het archief wordt in het geheugen uitgepakt.

Met Node.js 20 of hoger controleer je de beschikbare gegevens en het rekenmodel zonder extra pakketten.

```bash
node tests/model-24.mjs
node tests/sim24.mjs
node tests/gridcheck24.mjs
node tests/evidence24.mjs
node tests/duel24.mjs
node tools/pack24.mjs --check
node tools/preview24.mjs --check
node tests/site_data.mjs
node tests/ranking.mjs
node tests/qualifying.mjs
node tests/context.mjs
node tests/model-23.mjs
node tests/peers23.mjs
node tests/events23.mjs
node tests/solo.mjs
node tools/fit.mjs --check
node tools/report23.mjs --check
node tools/backtest23.mjs --check
node tools/dueltest23.mjs --check
```

Na een wijziging in archief, selectie of parameters voer je de vier opdrachten onder `tools/` in die volgorde uit zonder `--check`. De worker laadt `fit-23.json.gz`. Bij een ontbrekend bestand kan de worker zelf de parameters schatten. Het rapport maakt ook `start-23.json.gz` voor de eerste weergave van de ranglijst. Voor de oorspronkelijke tests en rapporten van 2.2 gebruik je de [bijbehorende versie van de code](https://github.com/hound83/f1-goat/tree/f18ecd6e871b4c2c89a75512a07f664135466b9f).

Na de databaseopbouw hieronder maakt `python tools/site_data.py` het compacte racearchief opnieuw. Het WK-overzicht heeft een eigen bron en wordt apart opgebouwd via `python tools/wk.py`. Zie de [toelichting op de herberekening](docs/wk-uitleg.md). Gebruik `node tools/validation.mjs` om het historische rapport over 2.1 opnieuw te genereren.

## Historische basis en Python-rapport v0.4

Hoeveel van een prestatie kun je aan de coureur toeschrijven? Dit onderzoeksproject onderzoekt die vraag vanuit drie kanten. Kwalificaties laten zien hoe snel teamgenoten over één ronde zijn. Reeksen van vijf en tien ronden laten zien wanneer een coureur afstand nam van het veld. Het uitslagenmodel schat hoe een doorsnee coureur bij die constructeur in dat seizoen zou finishen.

Versie 0.4 combineert de uitkomsten tot één verkennende **GOAT-index van 0 tot 10.000 punten**. Per onderdeel ligt het gemiddelde van tijdgenoten op 5.000 en is 10.000 de theoretische topscore. De index gedeeld door 1.000 geeft het cijfer op 10. Het interactieve rapport biedt een ranglijst, vijf wegingen, een vergelijking tussen coureurs en alle races achter de scores. De schuifregelaars herberekenen de ranglijst direct. Lees [hoe de index tot stand komt](docs/index.md).

## Gegevens

De vastgelegde versie loopt van het eerste WK-seizoen in 1950 tot en met Abu Dhabi 2026. De kalender bevat ook de Indianapolis 500 in de jaren waarin die meetelde voor het WK. De sprintuitslagen staan apart.

| Beschikbaarheid | Aantal GP’s | Aantal metingen |
| --- | ---: | ---: |
| Uitslagen | 1.172 | 27.744 uitslagregels inclusief gedeelde auto's en uitval |
| Minstens één kwalificatietijd | 1.172 | 26.688 deelnemers met een tijd |
| Bruikbare individuele rondetijden | 815 | 890.373 ronden |
| Pitregistraties | 620 | 23.050 registraties |
| Bandencompound en berekende leeftijd | 70 | 77.312 ronden in 2023–2025 |

Aanwezigheid van een gegeven bij een GP zegt nog niets over de volledigheid van die race. De tabel `sources` bewaart de herkomst en controlesom van de 25 bronbestanden. De database bewaart de originele rijen naast de gekoppelde en berekende gegevens.

## Database en eerdere index opbouwen

Gebruik Python 3.11 of hoger. Alle berekeningen draaien met de standaardbibliotheek. Voer de opdrachten uit vanaf de hoofdmap van de repository.

```bash
python -m f1goat build
python -m unittest discover -s tests -v
python -m f1goat summary
python -m f1goat index --html f1-index.html --csv f1-index.csv
```

De eerste opdracht haalt de vastgelegde bronnen op en maakt `data/f1.sqlite`. De laatste maakt een zelfstandig HTML-bestand en een CSV met de basisweging en alternatieve posities. Met een al gevulde database volstaan de laatste drie opdrachten. Gebruik `python -m f1goat --db pad/naar/f1.sqlite summary` voor een afwijkende locatie. Voor de eerste tien plaatsen in de terminal gebruik je `python -m f1goat index --top 10`. Het losse raceoverzicht blijft beschikbaar via `python -m f1goat report f1-rapport.html`.

Na de eerste download kun je lokaal opnieuw rekenen met `python -m f1goat build --offline --replace`. Vervanging gebeurt pas na de controles. Een gewijzigde bronversie vereist een bewuste wijziging van de URL, controlesom en dekkingstests in de code.

## Zelf vergelijken

De parameters voor een race zijn het jaar, het nummer van de Grand Prix in dat seizoen en het startnummer van de coureur. Een interval bevat beide grensronden.

| Onderzoeksvraag | Opdracht |
| --- | --- |
| Waar ontbreken gegevens? | `python -m f1goat summary --annual` |
| Hoe presteerde Senna in 1988? | `python -m f1goat driver senna 1988` |
| Hoe verhouden kwalificatie, grid en tempo zich bij de twee Red Bulls in Spa 2023? | `python -m f1goat teammates 2023 12 1` |
| Hoe snel was Schumacher in Spanje 1996 ten opzichte van de snelste andere auto per ronde? | `python -m f1goat compare 1996 7 1 13 22 --details` |
| Hoeveel won Hamilton in Silverstone 2008 op Heidfeld? | `python -m f1goat compare 2008 9 22 40 44 --rival 3` |
| Wat deed Verstappen na de herstart in Brazilië 2024 op vergelijkbare banden? | `python -m f1goat compare 2024 21 1 44 69 --max-age-gap 2 --details` |

Een positieve waarde van `gain_pct` geeft tijdwinst aan. Zonder vaste tegenstander kan de referentie elke ronde wisselen. `--max-age-gap` vereist dezelfde compound en een bekende bandenleeftijd. De opties `--include-pits` en `--include-flags` tonen het effect van de filters.

## Verder onderzoeken

Lees [de methode en haar beperkingen](docs/methode.md) en [de bronverantwoording](docs/bronnen.md). Via SQLite zijn onder meer `coverage`, `timing_audit`, `second_car`, `finish_model`, `qualifying_model`, `pace_windows` en `model_info` direct te bevragen. Gebruik `driverRef` als identiteit. Zo staan `verstappen` en `max_verstappen` voor twee verschillende coureurs.

Voor de vraag hoeveel zeges Pérez zou overhouden als je zijn teamgenoot uit de uitslag schrapt, houdt de volgende berekening alle andere finishposities in dezelfde volgorde.

```sql
SELECT year, sum(won) AS werkelijk, sum(won + inherited_win) AS zonder_winnende_teamgenoot
FROM second_car
WHERE driver = 'perez' AND year IN (2023, 2024)
GROUP BY year;
```

Dit is alleen een herberekening van de officiële volgorde. Zonder die andere auto hadden bandenkeuze, verkeer, strategie en koersverloop ook anders kunnen zijn.
