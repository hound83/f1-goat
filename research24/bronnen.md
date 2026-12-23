# Wedstrijdverslagen controleren en verversen

Voor de 1.172 wedstrijden van 1950 tot en met 2026 bevat `wiki.json` één Engelstalig Wikipedia-artikel per race. `second.json` heeft voor elk van die races één andere publicatie. De index vermeldt uitsluitend de link en de uitkomst van de broncontrole. De vier publicaties staan los van Wikipedia. Hun onderliggende bronnen kunnen overlappen.

| Tweede bron | Aantal | Voorbeeld van de controle |
|---|---:|---|
| GrandPrix.com | 649 | [Japan 2003](https://www.grandprix.com/races/japanese-gp-2003.html) heeft een gedateerd wedstrijdverslag. Sommige stukken verschenen een dag na de race. |
| STATS F1 | 438 | [Brazilië 2016](https://www.statsf1.com/fr/2016/bresil.aspx) heeft een Frans verslag met gebeurtenissen per ronde. |
| Motor Sport | 44 | [Italië 1951](https://www.motorsportmagazine.com/database/races/1951-italian-grand-prix/) bevat een verhalend fragment en verwijst naar het volledige verslag. |
| F1 History | 41 | [Frankrijk 1951](https://www.formulaonehistory.com/1951-french-grand-prix/) bespreekt het verloop onder de racespecifieke vraagkop. |

Voor de status `report` controleerden we de opgehaalde pagina automatisch op een passende datum of specifieke wedstrijdkop en op verhalende tekst, aangevuld met steekproeven. Een link naar een uitslagentabel alleen volstond niet. Deze status zegt niets over schuld, tijdverlies of het effect op de score. Vergelijk bij twijfel de bewuste passage in beide bronnen en controleer bij een straf of technische uitval ook de officiële beslissing of teamverklaring. Houd bevestigde gebeurtenissen met hun bron apart in `reviewed.json`.

## Wikipedia opnieuw verwerken

Gebruik Python 3.10 of hoger en Node.js 18 of hoger vanuit de projectmap. Test eerst zonder netwerk.

```sh
python tools/refresh24.py --self-test
```

Vervang het voorbeeldadres door een bereikbaar contactadres voor de verplichte User-Agent. Controleer vooraf of de actuele gebruiksregels van Wikipedia de geplande verwerking toestaan. Begin met één seizoen en gebruik een aparte uitvoermap buiten de projectmap.

```sh
python tools/refresh24.py --contact beheer@example.org --output ../f1-verversing --year 2003
python tools/refresh24.py --contact beheer@example.org --output ../f1-verversing
```

De tweede opdracht gebruikt de cache van de eerste. Een volledig nieuwe ronde kost bij 1.172 pagina’s minstens 3 uur en 15 minuten. Draai één proces tegelijk. Het script wacht minimaal 10 seconden tussen aanvragen, respecteert `Retry-After` en stopt bij herhaalde fouten. Hervat met dezelfde opdracht. De cache bewaart labels en controlegegevens gedurende 14 dagen voor direct hergebruik. Daarna vraagt het script waar mogelijk alleen gewijzigde inhoud op. Met `--refresh` gebeurt die controle eerder.

De HTML gaat per pagina in het geheugen door `tools/context24.mjs`. De uitvoermap bevat `cache/` en na een geslaagde verwerking `wiki-2003.json` of `wiki.json`. De artikeltekst wordt niet bewaard. Vergelijk de nieuwe labels voor verslagdekking, race en kwalificatie met de bestaande versie. Controleer grote afwijkingen handmatig. Jaar, ronde, datum en bronadres blijven afkomstig uit de invoer. De opdracht ververst uitsluitend de Wikipedia-labels en laat de vier andere bronnen, de projectbestanden en de gepubliceerde site ongemoeid.
