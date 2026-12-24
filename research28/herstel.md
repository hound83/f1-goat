# Herstel van 2.8

De openbaar gemaakte repository bevat de invoer voor de scoreberekening, bronverwijzingen, de afgeleide gegevens, de gesimuleerde verwachte uitslagen, de vergelijkingsproeven en de website. De onafhankelijke kopie is een ZIP met dezelfde bestanden en een [lijst met bestandsgrootten en SHA-256](sha256.json). De lijst bevat alle publicatiebestanden behalve de lijst zelf. Ze dient om wijzigingen of ontbrekende bestanden op te sporen. Bewaar naast de kopie ook de Git-revisie van de publicatie.

Pak de kopie in een lege map uit. Voer vanuit de hoofdmap met Node.js 24 de volgende controles uit. Ze werken zonder externe pakketten of internet. De eerste controle veronderstelt ongewijzigde bytes, dus zonder automatische aanpassing van regeleinden.

```sh
node tools/manifest28.mjs
node tools/build27.mjs --check
node research28/pack.mjs --check
node research28/qual-build.mjs research28/proef/proefdata.json --check
node tools/build28.mjs --check
node tests/release28.mjs
node research28/compare.mjs --check
```

De 2.7-controle herberekent de gekozen auto-invoer en de 10.000 simulaties per race. De 2.8-controle controleert de proef met een alternatieve autoschatting en bouwt de rijdersscores opnieuw op met de geselecteerde 2.7-referentie. De vergelijking rekent de varianten met afzonderlijke wijzigingen opnieuw uit. Een volledig ongewijzigde herbouw geeft dezelfde cijfers. De site kan direct uit de map docs worden geserveerd. GitHub Pages gebruikt dezelfde bestanden aan de basis van de branch gh-pages.

## Grenzen van het archief

Externe artikelteksten, volledige originele externe databases en niet-gebruikte ronden zijn geen onderdeel van de reservekopie. De oorspronkelijke bronversies, afgeleide invoer en controlegegevens staan onder [bronnen](../docs/bronnen.md), [de herkomst van de kwalificaties](qual.md), [weergegevens](weer.md), [autoproef](auto.md), [F1DB-versie en paden](proef/proefdata.json), [startstatussen](startcontrole.md) en [brononderzoek per artikel](../research27/bronnen.md). Voor een geheel nieuwe import vanaf de originele meetarchieven is toegang tot die archieven nodig. Voor herberekening vanuit de opgeslagen gegevens volstaat het pakket.

Maak bij een volgende publicatie eerst alle nieuwe bestanden af. Gebruik daarna in een schone projectmap `node tools/manifest28.mjs --write` om een nieuw manifest te genereren. Controleer het archief vanuit een andere map vóór de publicatie.

