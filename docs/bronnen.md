# Bronnen en hergebruik

De database wordt lokaal opgebouwd uit vastgelegde versies van drie openbare archieven. De bronbestanden en gegenereerde rapporten staan buiten Git. In SQLite geeft `SELECT * FROM sources ORDER BY dataset` de URL, SHA-256 en het aantal rijen per bestand. De OpenF1-controlesommen gebruiken LF-regeleinden.

## Uitslagen, ronden, stops en vlaggen

[TracingInsights / RaceData](https://github.com/TracingInsights/RaceData/tree/e3dc87c4862e1cfeb2fbfec758233484defd3bc3/data) bundelt onder meer [Jolpica F1](https://github.com/jolpica/jolpica-f1), de opvolger van Ergast, en de verzamelingen [Formula 1 Race Data](https://www.kaggle.com/datasets/jtrotman/formula-1-race-data) en [Formula 1 Race Events](https://www.kaggle.com/datasets/jtrotman/formula-1-race-events) van jtrotman. Het archief vermeldt [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) en de [voorwaarden van Jolpica](https://github.com/jolpica/jolpica-f1/blob/main/TERMS.md). De hiervan afgeleide gegevens worden onder dezelfde licentie beschikbaar gesteld voor niet-commercieel gebruik.

De import zet ontbrekende waarden om naar SQL NULL en bewaart de oorspronkelijke rijen. De views koppelen racegebeurtenissen, controleren dubbele ronden en berekenen de dekking. De modellen voegen afgeleide metingen en schattingen toe.

## Historische kwalificaties

De [F1DB-bijdragers](https://github.com/f1db/f1db) publiceren hun data onder [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). De zes CSV-bestanden komen uit een [vastgelegde kopie van F1DB](https://github.com/maramkssm/F1-Race-Position-Prediction/tree/0142f7c76a5fb1936cd46695912819cc4428bf74/data/raw). We koppelen identiteiten en tijden aan de eerste bron en laten de oorspronkelijke F1DB-tabellen intact.

## Banden

De racekalender en de bandenstints van [OpenF1](https://openf1.org/docs/#stints) komen uit de [momentopname van woullufy](https://github.com/woullufy/f1-weather-bi/tree/4fc9bbbbd87dbc6da9f9ba5405bee6ed5e824a43/data/raw/openf1). De koppeling gebruikt alleen de Grand Prix en koppelt de stints aan gemeten rondetijden. Leeftijden zijn berekend vanaf het begin van de stint. De eigen gebruiksvoorwaarden van de bron blijven van toepassing.

## Nieuwe gegevens

De vaste import maakt de analyse herhaalbaar. De losse modules `jolpica.fetch_race`, `bulk.download`, `bulk.populate` en `tyres.verified_stints` zijn hulpmiddelen voor nieuw onderzoek. Ze schrijven geen live wijzigingen in het historische model. Deze API-paden hebben tests met nagebootste antwoorden. De getoonde berekeningen gebruiken daadwerkelijk opgehaalde CSV-bestanden.

Onafhankelijk onderzoeksproject, zonder officiële band met Formula 1 of de FIA.

## Onderzoek voor 2.8

[F1DB](https://github.com/f1db/f1db/tree/93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2/src/data/seasons) van Marcel Overdijk en de F1DB-bijdragers is beschikbaar onder [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). De kwalificaties, vrije trainingen, warm-ups, finish- en startgegevens, straffen, chassistypen en baanvarianten zijn gekoppeld op seizoen, ronde, inschrijver en rijder. Tijden zijn omgerekend naar milliseconden en verschillen naar percentages. [Proef en bronpaden](../research28/proef/LEESMIJ.md) · [Bewerking](../research28/pack.mjs) · [Kwalificatie](../research28/qual.md) · [Training](../research28/auto.md).

De [jaararchieven van TracingInsights](https://github.com/TracingInsights) leveren de gekoppelde weer- en tijdwaarnemingen. De negen vaste revisies en de bewerkingen zijn gedocumenteerd bij de [weerproef](../research28/weer.md). We vermelden de waargenomen regensignalen per actief tijdvak en aantallen wedstrijdmeldingen. De oorspronkelijke verslagteksten en volledige externe archieven blijven bij hun uitgevers.

De proefbestanden zijn onderzoeksgegevens. De [vergelijking](../research28/vergelijking.md) onderscheidt beschikbaarheid, selectie en het werkelijke gebruik. De volledige website en de controleberekeningen zijn vanuit deze repository te herstellen met [de herstelprocedure](../research28/herstel.md).
