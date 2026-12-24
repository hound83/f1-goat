# Inschrijvers en chassis in 2.7

Bij de GP van Nederland in 1969 reden Jo Siffert, Graham Hill en Jochen Rindt in een Lotus 49B. Siffert reed voor Rob Walker en de andere twee voor Gold Leaf Team Lotus. Alleen Hill en Rindt vormen nu een teamduel. [Startlijst en resultaat](https://www.oldracingcars.com/f1/results/1969/netherlands/) · [F1DB-inschrijvingen 1969](https://github.com/f1db/f1db/blob/93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2/src/data/seasons/1969/entrants.yml)

## Dekking

De controle omvat alle 77 seizoenen van 1950 tot en met 2026. De elf Indianapolis 500-edities staan apart. Een startregel is één combinatie uit het oorspronkelijke raceresultaat. In het tijdperk van gedeelde auto's kan dezelfde coureur meerdere regels hebben.

| Groep | Startregels | Type beschikbaar | Aandeel |
|---|---:|---:|---:|
| 1950–1981 | 7.540 | 7.102 | 94,2% |
| 1982–2026 | 18.074 | 17.944 | 99,3% |
| Totaal | 25.614 | 25.046 | 97,8% |

In 297 van 346 GP’s vóór 1982 splitst de berekening minstens één oorspronkelijke constructeursgroep met starters in afzonderlijke inschrijvers. Dit aantal vergelijkt met de oorspronkelijke constructeur uit het archief. Versie 2.6 splitste zelf al enkele groepen in 1970. De telling betreft mogelijke vergelijkingen vóór de selectie van geldige kwalificatie- en raceduels. In 254 GP's meldt minstens één team verschillende chassistypen voor zijn starters.

## Hoe de koppeling werkt

- [F1DB](https://github.com/f1db/f1db/tree/93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2/src/data/seasons) beschrijft per jaar, ronde en coureur de inschrijver en het materieel. De bewerking gebruikt de bestanden `entrants.yml` uit alle 77 seizoensmappen. Andere namen en spellingsvarianten hebben vaste identificaties. Van de 25.614 startregels konden er 25.592 met één kandidaat worden verbonden. De overige 22 betroffen meerdere inschrijvingen van dezelfde coureur. Een vermelding in de inschrijflijst bewijst niet dat de coureur startte. Daarvoor blijft het uitslagenarchief leidend.
- De inschrijver kan een oorspronkelijke groep splitsen. Verschillende bestaande constructeurs worden hierdoor nooit samengevoegd. Wanneer teams elkaar gedurende het hele seizoen uitsluitend opvolgen, blijft de bestaande teamcode behouden. Voor een combinatie met meerdere gelijktijdige inschrijvers houdt de meest gebruikte groep de oorspronkelijke technische sleutel. Een andere onafhankelijke inschrijver krijgt een eigen sleutel. Onbekende inschrijvingen in zo'n groep blijven apart.
- Een ander sponsorlabel is niet altijd een ander technisch team. De lijst `operatingTeam` in de [reconstructie](entrants-rebuild.mjs) koppelt zulke varianten op teamniveau, onder meer bij [Shadow](https://www.oldracingcars.com/shadow/dn9b/), [March](https://www.oldracingcars.com/march/761/) en [Hesketh](https://www.oldracingcars.com/hesketh/308e/). Bij [Stommelen in 1970](https://www.oldracingcars.com/brabham/bt33/) is de technische organisatie van Brabham leidend boven de sponsornaam. Dit blijft een historische interpretatie. De namen van de inschrijvers en de chassistypen bewijzen op zichzelf geen gelijke motor, voorbereiding of ondersteuning.
- De overige dubbele vermeldingen zijn met het startnummer en de historische startlijsten gecontroleerd. Voorbeelden zijn [Villoresi in Frankrijk 1956](https://www.statsf1.com/en/1956/france/engages.aspx), [Bonnier in Nederland 1964](https://www.statsf1.com/en/1964/pays-bas/engages.aspx) en [Beuttler in de VS 1971](https://www.statsf1.com/en/1971/canada/engages.aspx). Bij Chaboud in Frankrijk 1950 is het gedeelde nummer 16 aan dezelfde groep als Étancelin gekoppeld. Gedeelde auto's blijven uitgesloten van rechtstreekse duels.
- Als F1DB één chassis voor een toepasselijke inschrijving noemt, wordt dat type overgenomen. Bij meerdere opties zoeken we in de inschrijflijst van [STATS F1](https://www.statsf1.com/en/1976/espagne/engages.aspx) op ronde, startnummer en achternaam. Alleen één overeenkomst met een beschikbaar model na normalisatie van leestekens is voldoende. Dat leverde 5.645 aanvullende typen op startregels op, vóór het verwijderen van meervoudige auto-inschrijvingen. Een onopgelost verschil blijft onbekend. Het veld beschrijft het ingeschreven type en kan afwijken van de werkelijk gebruikte reserveauto of een latere wissel.
- 758 aanvullende inschrijflijsten leverden uitleesbare gegevens op, waaronder 344 van 346 GP’s vóór 1982. Voor de VS 1970, Duitsland 1972 en 1984 en Canada 1986 lukte deze tweede controle niet. De 77 F1DB-inschrijvingsbestanden blijven ook daar beschikbaar. De 758 pagina's zijn gericht geselecteerd voor 1950–1982 en latere seizoenen met meerdere kandidaatmodellen.

## Herhalen

Het [supplement](entrants-chassis.json) bevat per GP de taalcode, de aanduiding van de GP en de selectie uit de beschikbare F1DB-modellen. De bron-URL volgt uit `https://www.statsf1.com/{taal}/{jaar}/{GP}/engages.aspx`. Ieder teken staat voor één regel in de volgorde van de gearchiveerde uitslag. A staat voor het eerste kandidaatmodel, B voor het tweede enzovoort. Een liggend streepje betekent dat geen aanvullende keuze nodig of verantwoord was.

Gebruik Node.js 24 vanuit de hoofdmap. De eerste controle werkt uit de bestaande dataset. De tweede vraagt een lokale kopie van F1DB op revisie `93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2`.

```sh
node research27/entrants-check.mjs
node research27/entrants-rebuild.mjs /pad/naar/f1db
```

[Afgeleide tabel](../docs/entrants27.mjs) · [F1DB onder CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [STATS F1](https://www.statsf1.com/) · [OldRacingCars](https://www.oldracingcars.com/)

De afgeleide tabel bevat identificaties en koppelingen. Er zijn geen racecijfers of correcties voor individuele prestaties in vastgelegd.
