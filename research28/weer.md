# Regen en tempo in 2.8

Wie de details van een race opent, ziet wanneer de sensor regen registreerde en, bij voldoende vergelijkbare ronden, hoe groot het tempoverschil met de teamgenoot was. Het regensignaal geeft geen extra punten. De proef met een afzonderlijke weging van ronden per weertype leverde juist een grotere voorspelfout op.

## Wat is in de metingen terug te vinden?

Van de 196 GP’s in 2018–2026 zijn er 195 gekoppeld aan een weerbestand. Australië 2018 ontbreekt. In België 2021 ontbreekt een normaal eindsignaal. In Canada 2018, Japan 2019, Monaco 2022, Singapore 2022 en Japan 2022 wijkt de geregistreerde sessieafstand af van het aantal ronden van de winnaar. Een ingekorte race kan dat verklaren. Deze zes blijven uit voorzorg buiten de analyse.

Voor de overgebleven 189 GP’s bevat het [meetbestand](proef/weer.json) 17.321 actieve weermetingen en de telling van 18.486 berichten van de wedstrijdleiding over de volledige sessies. Een bericht is geen onafhankelijke bevestiging van een incident. In 24 GP’s meldde de sensor minstens eenmaal regen. Die melding kan gelden voor een klein deel van de baan en geeft geen uitsluitsel over de hoeveelheid water op het asfalt.

Bij de GP van São Paulo in 2024 registreerde de sensor regen op 73 van de 102 actieve meetmomenten en wisselde het signaal vijf keer. In de acht onderling vergelijkbare ronden met regensignaal was Verstappen op basis van de mediaan 0,67% sneller dan Pérez. Voor een afzonderlijke uitspraak over ronden zonder regensignaal waren er bij dit duo te weinig vergelijkbare meetpunten. De twee coureurs reden tijdens deze race niet altijd in dezelfde omstandigheden.

## Welke ronden zijn vergeleken?

Voor alle 24 GP’s met een regensignaal is hetzelfde extra onderzoek uitgevoerd. We begonnen bij de 2.7-duels met volledig gemeten onderling tijdverschil en dezelfde inschrijver. Beide rijders moeten elkaar als vergelijkingspartner hebben, zonder uitsluiting of verkorte reeks. De uitsplitsing blijft ook in de interface achterwege bij een uitgesloten of gedeeltelijk duel.

1. Het rondenummer is gelijk voor beide auto’s, de rijtijden overlappen en de ronde valt binnen de geklasseerde afstand. De eerste twee ronden, pitstopronden, ongeldige of aangevulde tijden en ronden buiten groen vallen weg. We laten ook de neutralisatieronde en de eerste ronde daarna weg bij een safetycar, virtuele safetycar of rode vlag. Het verschil tussen de gemeten rondetijd en het tijdsinterval tussen de lijnen mag hoogstens 50 milliseconden zijn.
2. De meettijd van het weer moet echt binnen de ronde vallen en precies overeenkomen met een waarneming uit een actieve fase. Alle waarnemingen tijdens de ronde moeten dezelfde regenindicator hebben. Beide teamgenoten moeten dezelfde indicator hebben. Er wordt geen weerwaarde geïnterpoleerd.
3. De bruikbare veldmediaan vereist minstens zes auto's. Een tijd moet tussen 90% en 108% van die mediaan liggen. Voor de verkeersindicatie vergelijken we de doorkomsten bij aanvang van de ronde. Een andere auto minder dan 1,5 seconde voor de rijder geldt als verkeer. Ook hier zijn minimaal zes doorkomsten nodig.
4. De uitsplitsing voor de bezoeker gebruikt uitsluitend ronden met hetzelfde type band, een leeftijdsverschil van maximaal zeven ronden en dezelfde verkeersindicatie. Een verschil verschijnt vanaf vier van zulke ronden per situatie. Beide auto's kunnen daarbij achter verkeer hebben gezeten. De snelheid per ronde is het tijdverschil als percentage van de gemiddelde rondetijd van die twee auto's. De mediaan geeft de uitkomst per situatie.

We vonden 2.889 gekoppelde rondeparen in 152 duels, waarvan 617 rondeparen met regensignaal. De strengere selectie voor de interface hield 1.158 rondeparen over. Voor 90 duels waren er ten minste vier geschikte ronden in één situatie. Voor 26 duels lukte dit bij regen en voor 14 duels in beide situaties. Die aantallen overlappen. Bij sommige races is een korte regenmelding dus wel zichtbaar, maar geen afzonderlijk tempoverschil in de regen.

## Maakt zo’n verdeling de voorspelling beter?

We hebben de afwijking op een latere vergelijkbare ronde berekend. Beide schattingen gebruiken exact dezelfde bestaande [weging voor band en verkeer](../tools/pace27.mjs). De eerste gebruikt alle eerdere gekoppelde rondeparen in de race. De tweede gebruikt alleen de eerdere rondeparen met hetzelfde regensignaal als de te toetsen ronde. De voorafgaande ronde blijft als buffer buiten de berekening. Er moeten minimaal acht eerdere waarnemingen zijn, waaronder vier met een gelijk signaal en twee met een afwijkend signaal. De latere doelronde moet voldoen aan alle strenge voorwaarden uit stap 4.

| Periode | GP’s | Doelronden | Alle eerdere ronden | Gelijk regensignaal | Verandering fout |
|---|---:|---:|---:|---:|---:|
| 2018–2022 | 5 | 98 | 0,541 | 0,619 | +14,51% |
| 2023–2026 | 7 | 102 | 0,496 | 0,576 | +16,14% |
| Samen | 12 | 200 | 0,518 | 0,597 | +15,31% |

De foutkolommen geven de gemiddelde absolute afwijking in procentpunten onderling tempo. De 200 doelronden liggen in 36 duels. Bij 10.000 steekproeven met teruglegging van volledige GP’s loopt de 95%-band van de relatieve fouttoename van 4,34% tot 22,86%. De afzonderlijke proef met alleen de 29 doelronden met regen in zes GP’s is veel onzekerder. De band loopt daar van 26,51% minder tot 42,90% meer fout.

Een verdeling op regensignaal maakt de beschikbare steekproef kleiner. De analyse toetst één manier om een latere ronde te schatten. Ze zegt weinig over de vaardigheid van een coureur bij regen in het algemeen. Daarom toont 2.8 de gemeten verschillen als toelichting en laat de bestaande tempoweging intact.

## Herkomst en herhalen

[TracingInsights](https://github.com/TracingInsights) is de bron van de meetgegevens. De negen vaste revisies staan in [de seizoensgegevens](proef/weer.json). Voor iedere GP zijn in de map Race de velden wT en wR uit weather.json gekoppeld aan de actieve periodes in session_info.json. De berichtentelling komt uit rcm.json. De 24 aanvullende bestanden session_laptimes.json zijn gecontroleerd tegen de [vaste Git-objecten uit 2.7](../research27/pace-sources.json). Een voorbeeld is de [GP van São Paulo 2024](https://github.com/TracingInsights/2024/tree/d1543a71370d9b617b627319f8ad80b2f85dfd5e/S%C3%A3o%20Paulo%20Grand%20Prix/Race).

[De proefgegevens](weer-proef.json) bevatten per teamduel de GP-sleutel, beide coureurs en de meetreeksen. Per ronde zijn de velden in volgorde het onderlinge verschil in procenten, het verschil in bandenleeftijd, de indicator voor verschillende bandentypes, de indicator voor verschillende verkeerssituaties, de regenindicator en het rondenummer. De eerste rijder krijgt een positief verschil als hij sneller is.

Voer vanuit de hoofdmap met Node.js de volgende opdracht uit voor de controle van de geleverde meetreeksen, de interface en de herberekening van de proef.

```sh
node research28/weer-test.mjs
```

Voor de volledige herbouw is daarnaast een lokale kopie van [2.7](https://github.com/hound83/f1-goat/tree/b0e585f9bfdf7487db222e7dbe261f87aad18c22) nodig en een map met de 24 timingbestanden in de indeling jaar/GP-naam/Race/session_laptimes.json. Met de onderstaande opdracht controleer je de afgeleide bestanden zonder iets te overschrijven.

```sh
node research28/weer-build.mjs research28/proef/weer.json TIMINGMAP MAP_VAN_2_7 --check
```

