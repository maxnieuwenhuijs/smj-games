# Bouwplan dierentuinspel (4+)

Bijgewerkt op 16 november 2026. Werknaam: Dierentuin. Spelen: https://maxnieuwenhuijs.github.io/smj-games/zoo/

## Wat vaststaat

- **Doelgroep:** kinderen vanaf 4 jaar. Stem en plaatjes eerst, tekst hooguit een korte zin.
- **Beeld:** isometrisch, echte 3D-modellen, tegels van 1 bij 1 in een park van 28 bij 28, hekken op de randen van tegels. Een ouder, kleiner park komt bij het laden midden tegen de voorkant te liggen, zodat het pad aan de ingang vast blijft zitten.
- **Dieren:** negenenzestig soorten (vijftig uit de levels 1 tot 50, vier zeedieren en sinds 6 december 2026 vijftien dino's in Dinoland), eigen modellen uit code via Blender, stijl A (blokjes). Elk dier in vier varianten: man, vrouw, zoontje, dochtertje.
- **Animaties:** twaalf per dier: staan, lopen, rennen, eten, zitten, liggen, slapen, poepen, plassen, spelen, blij, verdrietig. Viervoeters en tweevoeters (vogels, kangoeroe) hebben elk hun eigen bewegingen op hetzelfde skelet.
- **Eigen plaatjes:** knoppen, wolkjes en cursors zijn eigen tekeningen, geen emoji. Overzicht: `figuren.html`.
- **Figuren:** vijf 2D-portretten met drie gezichten (blij, bezorgd, dringend) en drie mondjes, elk met een eigen stem.
- **Stem en geluid:** alle zinnen, effecten, dierengeluiden en achtergrondgeluiden zijn gemaakt met ElevenLabs. Nederlands en Engels.
- **Opslaan:** lokaal in de browser, drie opslagplekken. Bewaren in een bestand en terugzetten kan in het oudermenu.
- **Techniek:** Three.js, TypeScript, Vite. Elke push naar `main` zet het spel op GitHub Pages. Het spel is als app te installeren en werkt daarna ook zonder internet.

## De vijf werelden

Elke wereld heeft tien levels en tien dieren. De lucht, het land en de bomen rond het park kleuren mee, en elke wereld heeft een eigen achtergrondgeluid.

| Wereld | Levels | Nieuw in deze wereld |
|---|---|---|
| Boerderij | 1 t/m 10 | Verblijf, voer, slaapplek, poep opruimen, pad, gasten, eetkraam, drinkkraam, jongen, wc, bankje, nest, water |
| Savanne | 11 t/m 20 | Zand, stenen muur voor sterke dieren, ijskraam, voerders en schoonmakers, bloemen, afval en afvalbakken, meer soorten tegelijk blij |
| Jungle | 21 t/m 30 | Bosgrond, hoog net voor klimmers en vliegers, klimboom, hol, bamboe, zieke dieren, ballonnen |
| IJs en bergen | 31 t/m 40 | Sneeuw, vis, dieren die ontsnappen |
| Verre landen | 41 t/m 50 | Alles door elkaar, en steeds meer tegelijk |

Bij de knop Dier kies je eerst de wereld en dan het dier. Vlak boven de knop staat de rij met werelden, elk met een eigen plaatje (schuur, savanneboom, junglepalm, besneeuwde berg, eiland) en geen dierenkop. Daarboven staan de dieren van de gekozen wereld, en bovenaan jongen of meisje. De rij met werelden is er pas als je dieren uit meer dan één wereld hebt.

## Wensen van een dier

1. Gezond zijn (een ziek dier wil de dokter).
2. Een dicht verblijf met het goede hek: sterke dieren een stenen muur, klimmers, vliegers en springers een hoog net.
3. Het juiste voer in de voerbak.
4. De juiste slaapplek.
5. De juiste ondergrond.
6. Een vriendje van dezelfde soort; groepsdieren willen met meer zijn (zie hieronder).
7. Een schoon hok.
8. Genoeg ruimte: grote dieren willen een groot verblijf (zie hieronder).
9. Iets leuks in het verblijf (vanaf level 10): het eigen lievelingsding van het dier.

| Dier | Ondergrond | Voer | Slaapplek | Prijs | Hek |
|---|---|---|---|---|---|
| Varken | modder | groente | stro | 2 | |
| Koe | gras | hooi | stal | 3 | |
| Schaap | gras | hooi | stro | 3 | |
| Paard | gras | fruit | stal | 5 | |
| Ezel | gras | groente | stro | 5 | |
| Geit | gras | graan | rots | 5 | |
| Alpaca | gras | graan | stro | 6 | |
| Kip | gras | graan | nest | 3 | |
| Eend | water | graan | nest | 3 | |
| Konijn | gras | groente | hol | 3 | |
| Zebra | zand | hooi | boom | 8 | |
| Giraf | zand | bladeren | boom | 14 | |
| Leeuw | zand | vlees | rots | 20 | muur |
| Kameel | zand | hooi | rots | 10 | |
| Neushoorn | modder | hooi | rots | 20 | muur |
| Nijlpaard | water | groente | boom | 22 | muur |
| Olifant | zand | fruit | boom | 28 | muur |
| Struisvogel | zand | graan | nest | 9 | |
| Cheeta | zand | vlees | boom | 16 | muur |
| Gazelle | zand | bladeren | boom | 9 | |
| Aap | bos | fruit | klimboom | 14 | net |
| Papegaai | bos | fruit | nest | 14 | net |
| Tijger | bos | vlees | hol | 34 | muur |
| Gorilla | bos | bladeren | klimboom | 40 | muur |
| Krokodil | water | vlees | rots | 26 | muur |
| Panda | bos | bamboe | hol | 30 | |
| Pauw | gras | graan | nest | 15 | |
| Toekan | bos | fruit | nest | 16 | net |
| Luiaard | bos | bladeren | klimboom | 18 | net |
| Panter | bos | vlees | hol | 36 | muur |
| Pinguïn | sneeuw | vis | nest | 15 | |
| Zeehond | water | vis | rots | 20 | |
| IJsbeer | sneeuw | vis | hol | 45 | muur |
| Rendier | sneeuw | hooi | stal | 18 | |
| Wolf | sneeuw | vlees | hol | 30 | muur |
| Poolvos | sneeuw | vlees | hol | 18 | |
| Beer | bos | vis | hol | 40 | muur |
| Jak | sneeuw | hooi | stal | 20 | |
| Sneeuwuil | sneeuw | vlees | nest | 20 | net |
| Walrus | sneeuw | vis | rots | 36 | muur |
| Flamingo | water | vis | nest | 18 | |
| Schildpad | zand | groente | boom | 16 | |
| Otter | water | vis | hol | 20 | |
| Bever | water | bladeren | hol | 20 | |
| Pelikaan | water | vis | nest | 22 | |
| Koala | bos | bladeren | klimboom | 30 | net |
| Rode panda | bos | bamboe | klimboom | 36 | net |
| Maki | bos | fruit | klimboom | 30 | net |
| Bizon | gras | hooi | stal | 42 | muur |
| Kangoeroe | zand | hooi | boom | 50 | net |

### Iets leuks in het verblijf

Vanaf level 10 willen de meeste dieren iets leuks in hun verblijf, en elk dier heeft een eigen lievelingsding: een bal (varken, paard, leeuw, aap, zeehond, kangoeroe en andere speelse dieren), een struik met bessen (koe, schaap, giraf, panda, koala), een boomstam (ezel, geit, olifant, gorilla, beer, bever) of een bloemperk (gazelle, papegaai, poolvos). Het wolkje boven het dier laat zien welk ding het wil. Kippen, eenden, konijnen, struisvogels, pauwen, flamingo's, pelikanen, schildpadden en krokodillen hebben niets nodig. Met de knop Speelgoed zet je het neer; elk ding kost 2 munten en één is genoeg voor alle dieren van die soort in het verblijf. Blije dieren lopen er geregeld naartoe en spelen ermee, en dan beweegt het ding mee: de bal stuitert, de struik ritselt, de stam wiebelt, de bloemen wuiven. Een dier dat zich verveelt is niet blij (het telt dus niet mee voor een level), maar wordt er nooit voor opgehaald. De verzorger vertelt het één keer als het begint, ook in een ouder opgeslagen spel dat al verder is.

### Ruimte en groepen

- **Ruimte:** grote dieren willen een groot verblijf, en elk groot dier telt apart (`SPACE` en `spaceNeed` in data.ts; een jong telt half). Per dier 12 tegels: olifant, giraf. 10: neushoorn, nijlpaard. 9: ijsbeer, bizon, walrus. 8: leeuw, tijger, beer, gorilla, kameel, panter, cheeta, wolf, kangoeroe. 6: paard, koe, zebra, ezel, rendier, jak, krokodil, zeehond, panda, struisvogel. Twee olifanten willen dus 24 tegels en drie olifanten 36; een giraf en twee zebra's samen 24. De rest neemt geen ruimte in en past overal. Is het te klein, dan zie je een eigen plaatje (een klein hok met een dier erin en groene pijlen naar buiten) in het wolkje, en zegt de bouwer dat het verblijf groter moet. Zet je een dier in een te klein verblijf, dan zie en hoor je dat meteen. Het dier wordt er niet voor opgehaald.
- **Groepen:** groepsdieren willen met meer bij elkaar zijn (jongen tellen mee). Vijf: kip, pinguïn, flamingo. Vier: eend, konijn, gazelle, aap, maki. Drie: schaap, geit, alpaca, zebra, struisvogel, papegaai, toekan, rendier, wolf, otter, pelikaan, bizon. Alle andere dieren zijn tevreden met z'n tweeën. In het wolkje staat hoeveel er nog bij moeten (+3).

### Kunstjes en gebaren

Elk dier heeft twaalf animaties uit het model. Daar bovenop beweegt het spel het hele dier, zodat er veel meer te zien is. Een blij dier doet ongeveer een op de vier keer iets extra's:

| Kunstje | Wat je ziet |
|---|---|
| Springen | Op en neer, met indrukken en uitrekken |
| Rondje draaien | Om zijn eigen as |
| Rollen | Op de grond heen en weer rollen |
| Kwispelen | Snel heen en weer draaien |
| Uitrekken | Lang en plat worden |
| Rennen | Een sprintje naar de andere kant van het verblijf (de ren-animatie) |
| Kroelen | Naar een vriendje lopen, neus aan neus, met een hartje; een jong loopt naar zijn moeder |
| Gast begroeten | Naar een gast bij het hek draaien en opspringen |
| Droogschudden | Na het zwemmen schudt het zich uit, met spatters |
| Ademen | In de slaap gaat het lijf zachtjes op en neer |
| Dansen | Alle dieren dansen als je een level haalt |

Gasten doen ook meer. Bij een verblijf zwaaien ze, wijzen ze, maken ze een foto (handen voor het gezicht) of klappen ze. Wie iets lekkers kocht, heeft het in zijn hand en neemt nog een paar happen of slokken. Bij de toonbank steken ze hun hand uit. Wie zijn lievelingsdier ziet, juicht met de armen omhoog en springt; bij een gehaald level juichen alle gasten. Een blij kind huppelt en een moe gastje loopt voorovergebogen. Een werker die even niets te doen heeft, veegt zijn voorhoofd af.

### Zwemmen

Op een watertegel zakt een dier voor een derde weg en dobbert het; als het door het water loopt, spatten er druppels op.

### Slapen

Een dier dat gaat slapen, loopt naar een vrije plek in of op zijn slaapplek en gaat daar liggen; zijn er meer dieren dan plekken, dan slaapt het ernaast (zie "Slaapplekken: hoeveel dieren erop passen" verderop, sinds 6 december 2026). Vroeger ging elk dier midden bovenop de slaapplek liggen, ook als er al een lag.

## Zorgen heeft gevolgen

1. Een dier dat iets mist, toont een wolkje met wat het wil.
2. Na ongeveer tweeënhalve minuut kleurt het wolkje oranje en waarschuwt de verzorger met een dringend gezicht.
3. Na ongeveer zes minuten zonder zorg haalt de verzorger één dier op (naar de opvang). De andere dieren in dat verblijf krijgen nog een kans.
4. Het verblijf gaat daarna 45 seconden dicht: er mogen even geen nieuwe dieren in. Zolang hangt er een bordje 'dicht' boven.

Ziek zijn, ontsnapt zijn, een open hek, honger en een vies hok tellen zwaar. Het soort hek, ondergrond, slaapplek en een vriendje tellen licht. De tijden staan bovenaan `games/zoo/src/game.ts`.

Hoe vaak je moet zorgen: een volle voerbak houdt twee volwassen dieren ongeveer een kwartier zoet (een dier eet eens in de acht minuten en heeft pas na twaalf minuten zonder eten echt honger; vraagt een level om voeren, dan gaat dat tweeënhalf keer zo snel), en een verblijf met twee dieren is pas na ongeveer een kwartier vies: een volwassen dier poept eens in de zes tot negen minuten, en de dieren vinden het vies vanaf vier poepjes. Vraagt een level om opruimen, dan poepen ze vier keer zo vaak, zodat dat doel niet lang duurt. Jongen eten mee zonder dat de bak leger wordt en poepen niet. Zo is een boerderij met tien verblijven met de hand bij te houden. Wordt het park groter, dan zijn er verzorgers. Wordt er een dier opgehaald uit een verblijf zonder verzorger, dan geeft de verzorger de tip om hulp aan te nemen.

## Complimentjes tussendoor

Gaat het goed, dan zegt een figuur om de drie à vier minuten iets aardigs: de verzorger over de dieren (als vier van de vijf blij zijn), de gastvrouw over de gasten (als twee van de drie blij zijn), de directeur en de bouwer over het park, de kassier over de kas. Acht zinnen, bijvoorbeeld "Wat zien je dieren er blij uit!" en "Ik ben trots op jouw dierentuin." Een complimentje komt alleen als het stil is en er geen dier al lang op hulp wacht.

## Rust: hoe vaak de figuren praten

Een kind mag zich niet opgejaagd voelen. Daarom:

- Tussen twee meldingen die een figuur uit zichzelf geeft, zit minstens een minuut. Antwoorden op wat je zelf doet (verkeerd voer, te weinig munten) komen wel meteen.
- Een wens moet een halve minuut openstaan voordat een figuur erover begint; iets wat kan wachten (slaapplek, ondergrond, vriendje, soort hek) een minuut. Het wolkje boven het dier is er wel meteen.
- Dezelfde melding komt pas na drie minuten terug; "de gasten vervelen zich" en "iemand vraagt om iets wat je niet verkoopt" na vijf.
- "Er is een jong geboren" en "verhuist naar een andere dierentuin" hoor je hooguit eens in de twee minuten; het hartje en de naam boven het dier zie je elke keer.
- Een dier wordt pas na zes minuten zonder zorg opgehaald (was tweeënhalve minuut); het wolkje kleurt na tweeënhalve minuut oranje.
- Buiten de levels die erom vragen wordt een dier eens in de drie tot vijf minuten ziek en ontsnapt er eens in de vijf tot zeven minuten een. Dat ontsnappen gaat sneller als er iets mis is: is er een dier niet blij (bijvoorbeeld in een te klein verblijf), dan eens in de drie tot vier minuten; staat er een dier achter het verkeerde hek, dan eens in de anderhalve tot twee minuten; en is er een hek helemaal kapot, dan al binnen een minuut of anderhalf (`ESCAPE_SAD`, `ESCAPE_WRONG` en `ESCAPE_BROKEN` in game.ts). Een dier in een verblijf met een kapot hek is dan altijd aan de beurt (ook als het verder blij is) en loopt door het gat naar buiten. Een kapot hek dus snel maken, of een klusser aannemen.
- Het praatvenster schudt niet meer bij een dringende melding en het rode wolkje pulseert langzaam.

Ook wachten hoort bij rust: vraagt een level om iets te verkopen (bijvoorbeeld vier knuffels), dan krijgen gasten daar drie keer zo snel zin in. Het level met de knuffels duurde bij de proefspeler eerst tot bijna tien minuten, nu drie. En vraagt een level om een ziek of ontsnapt dier, dan hoef je daar hooguit een minuut op te wachten.

Gemeten met `tools/playtest/berichten.js` in een park met 80 dieren zonder verzorgers waar de speler vijf minuten niets doet: eerst 121 berichten, nu 10. (In die meting kost praten geen tijd; in het echte spel waren het er eerst hooguit ongeveer 35.) De getallen staan bovenaan `games/zoo/src/game.ts` (`ALERT_GAP`, `ALERT_AFTER`, `REPEAT_AFTER`, `NEGLECT_WARN`, `NEGLECT_GONE`).

### De drukte: pauzes die meegroeien (30 november 2026)

De regels hierboven gaan elk over één soort melding. Samen kon het toch druk worden: alles wat in de rij stond (uitleg, een nieuw doel, een jong, het seizoen) werd zonder adempauze achter elkaar gezegd, en een antwoord op wat je doet kon vier keer achter elkaar klinken. Daarom houdt het spel nu één getal bij voor alles wat gezegd wordt: de **drukte** (`games/zoo/src/calm.ts`, met tests in `calm.test.ts`).

- **De drukte** gaat bij elk bericht omhoog (een lange zin telt zwaarder dan een korte) en zakt met één bericht per dertig tellen. Het is dus ongeveer het aantal berichten van het laatste halve minuutje.
- **Een adempauze na elk bericht.** Het volgende bericht uit de rij komt pas als het een poosje stil is geweest, en die stilte is langer naarmate de drukte hoger is. Elk bericht heeft een gewicht:
  - `soon`: hoort bij iets wat nu op het scherm gebeurt (het kaartje van een gebeurtenis, het begin en het einde van het feest, een verdwaald kind). Anderhalve tel stilte, en het gaat voor de rest.
  - `must`: uitleg die je maar één keer hoort, en het volgende doel. Drie tellen stilte, twee erbij per bericht drukte, hoogstens tien. Dit valt nooit weg.
  - `news`: een jong geboren, een dier volwassen, het seizoen, het vuurwerk, een verblijf weer open, een ster erbij. Zes tellen, zes erbij per bericht drukte, hoogstens dertig.
  - `extra`: "het park is open" en de regenboog. Tien tellen, tien erbij per bericht drukte, hoogstens vijfenveertig.
- **Te lang gewacht? Dan stil naar het meldingenvenster.** Een nieuwtje dat anderhalve minuut in de rij staat (een praatje: vijfenveertig tellen) wordt niet meer gezegd. Het staat wel in het venster met de meldingen, met het cijfertje op de knop, en je kunt het daar aantikken om het alsnog te horen. Staan er meer dan vier berichten in de rij, dan gaan eerst de praatjes en daarna de nieuwtjes meteen die kant op. Uitleg blijft altijd staan.
- **Niet twee keer dezelfde zin.** Klonk precies deze zin net nog (binnen twaalf tellen, en langer naarmate het drukker is, hoogstens vijfenveertig), dan klinkt hij niet nog een keer. Vier dieren achter elkaar terug in hun hok is één keer "Gelukkig, weer veilig thuis!". Vraag je er zelf om (tik op een doel), dan hoor je de zin wel.
- **Meldingen uit zichzelf wachten op rust.** "De gasten hebben honger" en de wensen van dieren komen alleen nog als de drukte onder de twee zit en het lang genoeg stil is, en de minuut tot de volgende wordt twintig tellen langer per bericht drukte. Een dringende melding (een ontsnapt dier) wacht daar niet op.
- **Gebeurtenissen wachten ook.** Een nieuw kaartje komt niet terwijl er nog gepraat wordt, de rij niet leeg is of de drukte op anderhalf of hoger staat; het spel kijkt dan tien tellen later opnieuw. Het weetje bij een dier komt alleen als de drukte onder de één zit, en de wijzende hand wacht tot de rij leeg is.
- **Wat niet verandert:** een antwoord op wat je zelf doet komt nog steeds meteen, ook midden in een pauze.

Gemeten in een park van level 31 waar tien minuten speltijd verstrijkt, met af en toe vier dieren tegelijk terug in hun hok en twee nieuwtjes tegelijk: eerst 58 berichten, nu 29 (en 4 stil in het venster). In de drukste minuut eerst 13, nu 6. Berichten die binnen zes tellen na het vorige begonnen: eerst 33, nu 3. In die meting duurt elke zin drieënhalve tel; het park en het toeval verschillen per keer, dus de getallen zijn een indruk en geen maat.

Alle getallen staan in `CALM` bovenaan `calm.ts`. Wil je het nog rustiger: maak `fade` groter (de drukte zakt dan trager) of zet de middelste getallen bij `pause` hoger.

## Gebeurtenissen

- **Personeel (vanaf level 12):** met de knop Personeel zet je een voerder of een schoonmaker neer in het park, buiten de verblijven, net zoals je een dier plaatst. Ze lopen echt door het hele park:
  - de voerder vult voerbakken die bijna leeg zijn; een voeremmer in het aquarium vult hij duikend, van binnen (sinds 6 december 2026, zie 'Duikers in het aquarium');
  - de schoonmaker veegt poep (in de verblijven en op het pad) en raapt afval op.
  - Ze gaan een verblijf alleen in door een **poort**. Poorten kun je vanaf level 12 bouwen (knop Hek, keuze Poort). Kan een werker ergens niet in, dan verschijnt er een poortje boven die plek en zegt de bouwer dat er een poort moet komen.
  - Bij het neerzetten hangt er een doorzichtige werker boven de plek onder je vinger of muis: hij zweeft, trappelt met zijn benen en zwaait met zijn armen. Mag hij daar niet staan (in een verblijf of op iets anders), dan is hij bijna onzichtbaar en is de tegel rood. Tik je, dan ploft hij neer, veert even in en gaat aan het werk.
  - Al het personeel draagt hetzelfde groene pak. De rol zie je aan de pet en de streep (oranje voor de voerder, blauw voor de schoonmaker) en aan wat ze dragen: een voerzak of een bezem.
  - Loon: 2 munten per uur per werker. Een uur in het spel duurt twee minuten; rechtsboven staat een klokje met het uur. Is er op het hele uur te weinig geld, dan wachten de werkers die niets kregen tot het volgende uur en zegt de kassier dat. Sinds 1 december 2026 gaat het loon naar de tijd dat een werker er was: zie 'Loon naar gewerkte tijd'.
  - Een tik op een werker met het handje laat zien wat hij doet en stuurt hem naar huis.
  - **Uitleg:** zodra het personeel erbij komt (en de eerste keer dat je de knop kiest zonder personeel) verschijnt een kaart met vier stappen en plaatjes, en de verzorger zegt hoe het werkt.
  - Uit een ouder opgeslagen spel, waarin werkers nog bij één verblijf hoorden, loopt nu één werker per vijf van die verblijven rond.
- **Ziek (vanaf level 21):** af en toe wordt een dier ziek en gaat liggen. Tik erop en kies de dokter.
- **Ontsnapt (vanaf level 31):** af en toe springt een dier uit zijn verblijf en loopt buiten rond. Tik erop om het op te pakken en tik dan in een verblijf om het terug te zetten.

Vraagt een level om zieke of ontsnapte dieren, dan gebeurt het vaker, zodat je niet lang hoeft te wachten.

## Gasten

Gasten komen binnen bij de ingang zodra daar een pad ligt. Hoe meer volwassen dieren, hoe meer gasten (hooguit 30). Ze lopen alleen over pad. Elke gast laat met een wolkje zien wat hij wil; het wolkje is oranje als dat er niet is in het park.

| Wens | Wat helpt | Levert op |
|---|---|---|
| Honger | Eetkraam | 1 munt |
| Dorst | Drinkkraam | 1 munt |
| Naar de wc | Wc | plezier |
| Moe | Bankje | plezier |
| Zin in ijs | IJskraam | 1 munt |
| Ballon (vooral kinderen) | Ballonnenkraam | 1 munt, en de gast loopt met een ballon |
| Hoedje | Hoedjeskraam (vanaf level 23) | 1 munt, en de gast draagt het hoedje |
| Knuffel | Knuffelkraam (vanaf level 27) | 1 munt |
| Spelen (alleen kinderen) | Speeltuin (vanaf level 10) | veel plezier |
| Naar de fontein kijken | Fontein (vanaf level 16) | plezier, kost de gast niets |
| Een rondje draaimolen (kinderen het vaakst) | Draaimolen (vanaf level 26) | het meeste plezier, kost de gast niets |
| Lievelingsdier zien | Een verblijf met dat dier aan het pad | veel plezier |

Een gast koopt per bezoek hooguit vier dingen.

### Winkels

Gebouwen (wc, restaurant, speeltuin, attracties) zijn 2 bij 2 tegels (sinds 27 november heeft elke attractie en elk speeltoestel zijn eigen maat, zie 'Attracties in allerlei maten' verderop). Een kraam is een marktkraam van 2 tegels breed en 1 tegel diep: vier palen, een schuin gestreept zeil, een tafel met spullen aan de lange voorkant en een doek achterlangs, zonder muren. Achter de tafel staat een verkoper die zwaait als hij iets verkoopt. Een marktkraam gaat bij het neerzetten vanzelf zo staan dat er het meeste pad voor zijn lange kant ligt; met de draaiknop draai je hem een kwartslag (dan staat hij 1 breed en 2 diep). Staat hij er eenmaal, dan draait hij uit zichzelf of via zijn menu alleen nog een halve slag, zodat hij op zijn eigen tegels blijft. In parken van voor deze verandering komt de kraam in de helft van zijn oude blok van 2 bij 2 waar zijn voorkant was. Bankje, bloembak en afvalbak staan op de rand van een tegel, net als een hek: ze nemen geen tegel in, staan langs de rand, een stukje van het pad af en met het gezicht naar het pad. Ze passen niet op een hek, niet tegen een verblijf of gebouw en niet twee op dezelfde rand. Uit een ouder opgeslagen spel verhuizen ze naar de rand van hun tegel die langs het pad ligt. Een tik met het handje draait zo'n ding om (het kijkt dan van het pad af); voor de andere richting zet je het op een andere rand.

Gasten gaan echt op een bankje zitten: twee naast elkaar, benen naar voren, en ze staan weer op als ze uitgerust zijn. Kinderen klimmen in de speeltuin de trap op en glijden twee keer van de glijbaan. In de draaimolen zitten ze op een paardje. Elke winkel heeft een eigen vorm: friet op het dak van de eetkraam, een beker op de drinkkraam, een reuzenijsje op de ijskraam, een tros ballonnen, een strohoed, een beer op de knuffelkraam. Het wc-gebouw heeft twee deuren en de speeltuin een glijbaan.

### Draaien en aan het pad

Een gebouw (kraam, wc, speeltuin, fontein, draaimolen) draait vanzelf met zijn voorkant naar de kant waar het meeste pad ligt, ook als je het pad pas later legt. Bij gelijk spel kijkt het naar het zuiden of oosten, want dan zie je de voorkant. Tik je met het handje op een gebouw, dan staat bovenaan het menu de knop Draaien: elke tik is een kwartslag, en daarna draait dat gebouw niet meer vanzelf. De glijbaan van de speeltuin draait mee.

Staat een gebouw, bankje, bloembak of afvalbak niet aan een pad dat aan de ingang vastzit, dan kunnen gasten er niet bij en werkt het niet. Je ziet dat aan een oranje wolkje erboven met een pad en een rood kruis, en de gastvrouw zegt dat er een pad naartoe moet.

### De grote attracties

Twee dure dingen om voor te sparen. Ze leveren zelf geen munten op; gasten worden er blijer van, en blije gasten kopen meer.

- **Fontein (30 munten, vanaf level 16):** een bassin met een waterstraal die op en neer gaat. Gasten komen ernaast staan kijken.
- **Draaimolen (60 munten, vanaf level 26):** gasten stappen op een paardje en draaien een rondje mee. Leeg staat hij stil (zie 'Attracties bewegen alleen met gasten' onderaan).

Dingen die gebruikt worden bewegen: een kraam veert op als er iets verkocht wordt, de voerbak als een dier eet, de afvalbak als je er iets in gooit. Vlaggen wapperen, bomen en bloemen wuiven, de waterval stroomt en de plompenbladen in de vijver dobberen.

Staat de attractie er nog niet, dan laten gasten in hun wolkje zien dat ze hem willen; ze worden er niet minder blij van. Level 16 en level 26 vragen erom, zodat je moet sparen.

### Wat een kraam verkoopt

Gasten vragen steeds vaker om iets bepaalds; hun wolkje laat zien wat. Tik op een kraam en kies wat hij verkoopt. Er passen maar een paar dingen tegelijk in (twee; drie bij ballonnen en hoedjes, vier bij knuffels), dus voor meer keus zet je er een kraam bij. Verkoopt geen enkele kraam wat de gast vraagt, dan is zijn wolkje oranje en neemt hij de tweede keer iets anders; daar wordt hij minder blij van.

| Kraam | Te koop (en vanaf welk level gasten erom vragen) |
|---|---|
| Eetkraam | Friet (5), pannenkoek (17), hotdog (29) |
| Drinkkraam | Limonade (6), melk (19), sap (33) |
| IJskraam | Schepijs (12), waterijs (20) |
| Suikerspin | Roze suikerspin (37), blauwe suikerspin (43). De gast loopt er daarna mee rond en doet er lang over. |
| Ballonnen | Rood en blauw (22), geel (25), hartjesballon (35). De gast loopt daarna met die ballon rond. |
| Hoedjes | Rood en blauw petje (23), strohoed (27), feestmuts (32), kroon (41). De gast draagt het hoedje daarna. |
| Knuffels | Een knuffel van elke diersoort die in je park woont. Gasten vragen het liefst om hun lievelingsdier. |

### Hoge nood

Moet een gast naar de wc en is er geen wc te bereiken, dan houdt hij het nog een halve minuut vol. Daarna hurkt hij en doet het op het pad: een plas droogt vanzelf op, poep blijft liggen tot je hem wegveegt. Gasten in de buurt vinden dat niet leuk en de gastvrouw vraagt om meer wc's. Met genoeg wc's gebeurt het niet.

Wie iets gekocht heeft, loopt even met afval rond. Staat er een afvalbak in de buurt, dan gaat het daarin; anders valt het op het pad. Afval wegvegen levert 1 munt op. Bloembakken en schone verblijven met blije dieren maken gasten blijer; afval en poep maken ze minder blij. Gasten kopen alleen als ze het naar hun zin hebben.

### Hoe meer gasten, hoe meer kramen

Het aantal gasten groeit mee met het park en het level: hooguit 14 plus het level (dus 18 in level 4 en 60 vanaf level 46), en nooit meer dan het aantal volwassen dieren maal 1,3 plus 2. Op een apparaat dat het niet bijhoudt blijft het bij 45 of 30.

Je ziet de drukte echt:

- **Rijen:** een kraam helpt één gast tegelijk (dat duurt zes tellen), een wc twee (negen tellen), een speeltuin drie, een draaimolen vier. Wie niet meteen aan de beurt is, sluit achteraan aan: de gasten staan achter elkaar langs het pad en schuiven op. Een gast kiest de kraam met de kortste rij.
- **Wachten:** na een kwart minuut wordt het wolkje van een wachtende oranje. Na een halve minuut loopt hij mopperend weg: handen in de zij, een zucht (zonder woorden) en wat minder blij. Staat er al een rij van zes, dan sluit een nieuwe gast niet eens aan.
- **Bankjes:** op een bankje passen er twee. Zijn alle bankjes vol, dan gaat een moe gastje niet in de rij staan maar moppert het meteen en loopt door.
- **De gastvrouw** zegt waar er een bij moet ("Er staat een rij voor de wc. Zet er nog een wc bij!", "Alle bankjes zijn bezet.").

Als vuistregel heb je per 10 gasten een eetkraam en een drinkkraam nodig, per 8 een wc, per 12 een ijskraam, per 14 een speeltuin en per 6 een bankje. Bij 60 gasten zijn dat 6 eetkramen, 6 drinkkramen, 8 wc's, 5 ijskramen, 5 speeltuinen en 10 bankjes. Te weinig wc's geeft vanzelf meer ongelukjes.

## Munten

- De kas gaat eerst nooit hoger dan 99 (twee cijfers); wie level 30 gehaald heeft, kan tot 150 sparen (zie "Een grotere kas na level 30"). Je begint met 10. Kun je iets niet betalen, dan is het prijskaartje grijs; een kind hoeft dus niet te rekenen.
- Bijna alles levert 1 munt op: een poepje of afval opruimen, een jong dat geboren wordt, een gast die iets koopt. Een gehaald level geeft 5.
- Een voerbak of slaapplek kost 1; een bankje, bloembak of afvalbak 2. Een eetkraam of drinkkraam kost 4, een wc 5, een speeltuin 6, een ijskraam 8, een ballonnenkraam 12, een hoedjeskraam 14, een knuffelkraam 16, een fontein 30, een draaimolen 60. Speelgoed of een plant in een verblijf kost 2. Een voerder of schoonmaker kost 1 munt loon per uur (twee minuten). Hekken en ondergrond zijn gratis.
- Dieren worden per wereld duurder, zodat je moet sparen: boerderij 2 tot 6, savanne 8 tot 28, jungle 14 tot 40, ijs en bergen 15 tot 45, verre landen 16 tot 50. Laat in het spel komen er tientallen munten per minuut binnen; voor twee dure dieren spaar je dan een minuut of twee.
- Weghalen geeft de helft terug (naar beneden afgerond): een kraam met de gum, een dier dat je laat verhuizen. Een jong dat in het park geboren is, levert 1 munt op.
- Een blij paar krijgt eens in de vijf minuten een jong (`BIRTH_SECONDS` en `BIRTH_REST` in game.ts). Vraagt het level om jongen (een aantal jongen, of een jong van een bepaalde soort), dan gaat het sneller: eens in de anderhalve minuut (`BIRTH_FOR_GOAL`), zodat dat doel niet lang duurt. Zijn er al twee jongen, dan verhuist de oudste naar een andere dierentuin en krijg je 2 munten.
- Terugverdienen: heeft het park net veel uitgegeven, dan krijgen gasten wat sneller trek. Zo is een aankoop binnen een paar minuten terugverdiend, zolang de gasten tevreden zijn.

## De knoppenbalk in groepjes

De knoppen onderaan staan in vier vakken, elk met een eigen lichte kleur en een randje, met wat ruimte ertussen. Zo zie je wat bij elkaar hoort, ook als je niet kunt lezen.

| Vak | Kleur | Knoppen |
|---|---|---|
| Doen | Wit | Hand, Actie (veger, hamer, prikker), Weg |
| Grond | Groen | Grond, Hek |
| Dieren | Oranje | Dier, Voerbak, Slaapplek, Speelgoed |
| Dierentuin | Blauw | Winkel, Mooi, Personeel |

Knoppen die er in een level nog niet zijn, staan er niet; een vak zonder knoppen ook niet. Hoe meer knoppen, hoe smaller ze worden, zodat alles op één rij blijft. De volgorde staat bovenaan `games/zoo/src/game.ts` (`TOOL_GROUPS`).

## Terug naar het handje

Na het neerzetten van een voerbak, slaapplek, winkel of dier staat het handje weer aan. Zo koopt een volgende tik niet per ongeluk nog iets. De rij met dieren, winkels of slaapplekken blijft wel open staan, met de laatste keuze omlijnd: een tik op een dier in die rij zet de knop weer aan, een tik op het handje sluit de rij. Hek, ondergrond (ook pad) en de gum blijven aan staan: daar veeg je mee. Lukt het neerzetten niet (verkeerde plek, te weinig munten), dan blijft de knop aan.

## De actieknop: veger, hamer en prikker

Naast het handje staat de actieknop. In level 2 tot en met 5 is dat alleen de veger. Zodra er afval komt (level 6) en hekken gaan slijten (level 8), heet de knop Actie en kies je in de rij erboven uit drie dingen:

| Keuze | Wat je ermee doet |
|---|---|
| Veger | Poep wegvegen. Alle poepjes krijgen een gele ring; je veegt alles weg waar je overheen sleept. |
| Hamer | Een versleten hek vasttimmeren. Alle versleten hekken krijgen een ring. |
| Prikker | Afval prikken. Al het afval krijgt een ring; heb je iets bij je, dan lichten de afvalbakken op. Een tik op een afvalbak gooit het weg. |

Op de knop zelf staat het plaatje van wat je gekozen hebt. Vegen, timmeren en prikken kan alleen hiermee. Tik je met het handje (of met het verkeerde gereedschap) op poep, afval of een versleten hek, dan gebeurt er niets, behalve dat het goede plaatje erboven verschijnt, dat gereedschap alvast gekozen wordt en de actieknop een paar tellen knippert. Met de actieknop aan sleep je het veld net als met het handje; begin je op iets waar je gereedschap bij hoort, dan ga je aan het werk. Wat onder de muis ligt, krijgt een grotere oranje ring. Vraagt een level om opruimen, dan knippert de knop als tip.

Een poepje valt nooit onder een slaapplek of voerbak: het komt op de vrije tegel ernaast terecht. Zet je een slaapplek of voerbak op een tegel waar al poep ligt, dan schuift die ernaast.

## Het park (de knop Park)

Vanaf level 6 is er de knop Park (eerst heette die Mooi): dingen op een vrije tegel buiten de verblijven, in drie groepen. Je begint met een boom, rozen en een kei. Bijna elk level speel je er iets bij vrij; op de kaart na een gehaald level zie je het al staan naast het nieuwe dier, en in de balk staat er een sterretje op tot je het gekozen hebt.

| Groep | Wat (prijs, vrij vanaf level) |
|---|---|
| Groen | Boom (4, 6), rozen (3, 6), heg (3, 7), tulpen (3, 8), den (4, 9), paddenstoelen (2, 10), cactus (4, 13), zonnebloemen (3, 14), palm (6, 18), pompoenen (3, 20), bamboe (5, 22), bloesemboom (8, 28) |
| Water | Vijver (10, 11), waterput (8, 17), vogelbadje (6, 23), waterval (15, 27), waterpomp (8, 35) |
| Sier | Kei (2, 6), vlag (5, 12), lantaarn (5, 15), vogelverschrikker (6, 19), snoeiboom (12, 24), bloemenboog (10, 25), totempaal (10, 30), sneeuwpop (6, 32), kampvuur (8, 34), molentje (18, 37), beeld (20, 39), klok (25, 42) |

Gasten die binnen twee tegels lopen, worden er een beetje blijer van (tot drie dingen tellen mee). Weghalen met de gum geeft de helft terug. Het molentje draait, het kampvuur flakkert, bomen en bloemen wuiven. Wat al in een opgeslagen park staat, blijft staan, ook als het nu pas later vrijkomt. De lijst staat in `games/zoo/src/data.ts` (`DECOR`).

## Speeltoestellen

Naast de speeltuin (level 10) zijn er vijf losse toestellen van 2 bij 2 tegels. Ze staan bij de winkels en moeten aan het pad staan. Een kind dat wil spelen kiest zelf het toestel met de kortste rij.

| Toestel | Prijs | Vanaf level | Tegelijk | Wat je ziet |
|---|---|---|---|---|
| Glijbaan | 5 | 13 | 2 | De trap op en naar beneden glijden, om de beurt |
| Schommel | 6 | 17 | 2 | Twee zitjes die heen en weer gaan |
| Wipwap | 6 | 20 | 2 | De plank wipt, aan elke kant een kind |
| Wipkip | 5 | 24 | 2 | Twee kippen op een veer die hobbelen |
| Trampoline | 8 | 29 | 2 | Springen met de armen omhoog |
| Klimkasteel | 20 | 27 | 10 | Een heel parcours over vier torentjes, en de glijbaan af (zie 'Het klimkasteel') |
| Zandbak | 4 | 11 | 4 | Scheppen in het zand, en op de graafmachine (zie 'De grote speeltuin') |
| Draaimolentje | 5 | 15 | 4 | Aan de stang op een draaiend plateau |
| Nestschommel | 6 | 18 | 3 | Met zijn drieen half liggend in een groot nest dat zwaait |
| Ballenbak | 8 | 22 | 4 | Tussen de ballen: ballen gooien en onderduiken |
| Waterspeeltuin | 12 | 25 | 6 | Pompen, en door de fonteintjes springen |
| Springkussen | 14 | 29 | 5 | Springen in een opgeblazen kasteel |
| Kruipheuvel | 10 | 31 | 5 | De stapstenen op, de glijbaan af en door de tunnel kruipen |
| Tokkelbaan | 16 | 34 | 2 | Aan een zitje langs de kabel zoeven, een tegelijk |
| Piratenschip | 25 | 38 | 6 | De loopplank op, naar het stuurwiel, de boeg of het kraaiennest, en de glijbaan af |

Zit er niemand op, dan wiegt het toestel zachtjes; met een kind erop gaat het flink heen en weer. Twee kinderen zitten nooit op hetzelfde zitje. Alle speeltoestellen tellen samen als plek om te spelen (de gastvrouw vraagt pas om meer als het bij allemaal te druk is).

## Afval prikken

Vanaf level 6, zodra er een eetkraam is, laten gasten afval vallen als er geen afvalbak binnen anderhalve tegel staat (hooguit acht stuks tegelijk in het park). Afvalbakken zijn er daarom ook al vanaf level 6. Het afval is er in vier soorten, groot en kleurig genoeg om op te vallen: een beker met rietje, een frietzak, een bananenschil en een blikje. Kies bij de actieknop de prikker en tik erop (of sleep eroverheen) om het op te prikken: je hebt het dan bij je (links in beeld zie je hoeveel, hooguit vijf). Tik daarna op een afvalbak om het weg te gooien; dat levert een munt per stuk op en telt voor de opdrachten. Een schoonmaker raapt het ook op.

## Dier in nood

Is er een dier ontsnapt, ziek, of heeft het al twintig tellen honger, een vies hok of een open hek, dan verschijnt onderin het midden, net boven de knoppen, een alarmbubbel met dat dier en wat het mist. Elke diersoort staat er maar één keer in: je ziet het dier van die soort dat het hardst hulp nodig heeft, en is dat geholpen, dan komt het volgende vanzelf. Er staan er tot vijf naast elkaar; zijn het er meer, dan schuif je het rijtje opzij. Een tik op een bubbel schuift het beeld naar dat dier en zet er acht tellen een oranje ring omheen. De dringendste staat links: ontsnapt, dan ziek, dan wie het langst wacht.

## Cursor

Elke handeling heeft een eigen cursorplaatje; die zijn anderhalf keer zo groot als een gewone cursor (48 beeldpunten).

## Hekken slijten

Vanaf level 8 slijt een houten hek (stenen muren en netten niet; sinds 27 november slijt elk soort hek en maak je een los of kapot hek met een spelletje, zie 'Hekken maken met een spelletje' verderop). Ongeveer eens per minuut gaat er één hek een fase verder, meestal een hek dat al versleten is, en er zijn er nooit meer dan vier tegelijk:

1. De bovenste plank zakt scheef en het hout wordt donkerder.
2. De plank hangt aan één kant los; nog donkerder.
3. Het hek ligt half plat en is bijna zwartbruin: het is kapot.

Kies bij de actieknop de hamer; een tik op het hek timmert het in elke fase weer vast. Bij een kapot hek voelen de dieren in dat verblijf zich niet veilig: ze zijn niet blij, het wolkje toont een hamertje en de bouwer zegt dat je het moet maken. Ze worden er niet voor opgehaald.

## Het aquarium

Na level 20 komt er een zesde afdeling bij de knop Dier: het aquarium, met de **dolfijn** (45 munten, na level 20) en de **orka** (60 munten, na level 35). Het zijn geen beloningen van een level; ze komen erbij, en staan op de kaart na het level naast het nieuwe dier. De directeur legt het uit: "Bouw een bak van glas, vul hem met water en zet er een dolfijn in."

- **Glas:** een vijfde soort hek (bij Hek, zodra je een zeedier hebt). Het is een lijst met een doorzichtige ruit, zodat je de dieren ziet zwemmen. De lijst kun je net als elk hek een kleur geven (tien kleuren).
- **Water in de bak:** in een verblijf dat rondom van glas is, staat het water op elke watertegel hoog (een doorzichtig blok). Dieren zwemmen daar in het water, met hun rug en rugvin er net boven. Dat geldt ook voor zeehonden, otters of pinguïns die je in een glazen bak zet.
- **Zeedieren** leven alleen in water: ze zwemmen nooit over een droge tegel, ontsnappen niet en willen een bak van glas, vis, en koraal om bij te rusten (een nieuwe slaapplek). De dolfijn wil met zijn drieën zijn en negen tegels; de orka twaalf tegels.
- **Hoepel:** nieuw speelgoed, het lievelingsding van de dolfijn. Hij springt er in een boog doorheen naar de andere kant, met spatters bij het opduiken en neerkomen. De orka speelt met de bal.
- **Aantikken:** tik met het handje op speelgoed in een verblijf (ook de bal, de boomstam of de struik bij andere dieren) en een dier komt eraan en gaat ermee spelen; bij de hoepel springt het erdoor.
- **Voeren:** met de voeremmer aan het glas (zie hieronder).

### De voeremmer van het aquarium

Een gewone voerbak in het water van een bak van glas zonk weg, en de voerder kon er niet bij: zonder poort riep de bouwer steeds dat er een poort moest komen, en met een poort waadde de voerder tot zijn kin door het water. Nu is er de **voeremmer**.

- **Neerzetten:** kies Voerbak en tik op een watertegel tegen het glas. Het voorbeeld is dan een emmer aan het glas, en zo wordt hij ook neergezet (3 munten, 8 porties), welke voerbak er ook gekozen is. Hij hangt aan het glas waar de voerder buiten kan staan, het liefst aan de kant van het pad; in een hoek kies je de kant met de knop Draai. Midden in het water, of tegen glas waar buiten een ander verblijf of grond ligt die nog niet gekocht is, mag het niet: dan is het voorbeeld rood en zegt de bouwer: "In het water zinkt een voerbak. Zet hem tegen het glas, dan wordt het een voeremmer." Bij de eerste emmer legt de verzorger uit hoe hij werkt.
- **Vullen:** de voerder loopt buiten om de bak heen naar de tegel tegen het glas, en schept het voer over het glas in de emmer. Hij komt niet meer in het water en hoeft geen poort. Met de hand gaat het zoals bij elke voerbak: tik op de emmer en kies het voer.
- **Eten:** een emmer neemt geen tegel in. Een hongerig zeedier zwemt eronder, met zijn neus naar het glas, en eet daar (`hang` op `Trough` in `animal.ts`).
- **Oudere spellen:** een voerbak die al in het water van een aquarium stond, wordt vanzelf een emmer; stond hij midden in het water, dan schuift hij naar de dichtstbijzijnde vrije plek aan het glas. Gaat het glas later weg, dan wordt de emmer weer een gewone bak (`fitBuckets` in `game.ts`).
- **Code:** `bucketSides` en `hangAt` in `grid.ts` (welke kant glas heeft en waar de voerder staat), `fillSpots` voor de voerder, het model `BUCKET_GEO` in `view.ts`, het icoon `trough_bucket`. De getallen staan in `TROUGH.bucket` in `data.ts`.

De getallen staan in `games/zoo/src/data.ts` (`BONUS`, `AQUATIC`, `TANK_WATER`). De modellen komen uit `tools/animals/packs/50_sea.py`.

## Dag en nacht

Vanaf level 15 wordt het ook nacht. Een dag (7 tot 21 uur) duurt zeven en een halve minuut (tot 27 november tien: de nacht kwam te weinig langs) en een nacht bijna vier minuten, met twintig tellen schemering ertussen. De nacht bestaat uit drie stukken (`NIGHT_PARTS`): de avond van 21 tot 24 uur (anderhalve minuut, het park is nog open), de slaapnacht van 0 tot 5 uur (anderhalve minuut) en de vroege ochtend van 5 tot 7 uur (40 tellen). Elke keer dat je het spel opent, begint het overdag. Rechtsboven staat een zon of een maan met het uur (de dag loopt van 7 tot 21 uur).

- **Donker:** 's nachts ligt er een donkerblauw waas over het park. Alleen bij licht zie je alles goed: rond een lantaarn (3,5 tegel), een kampvuur (3), elke winkel en elk speeltoestel (2,4) en de ingang (4,5). De lantaarns branden dan fel.
- **Gasten:** staat een gast in het donker naar dieren te kijken, dan heeft hij er maar een kwart van het plezier van en ziet hij zijn lievelingsdier niet. Boven zijn hoofd staat een oranje wolkje met een lantaarn. Zijn er meer gasten in het donker, dan zegt de gastvrouw: "Het is te donker! Zet er lantaarns bij."
- **Dieren:** de meeste dieren gaan liggen slapen; wie honger heeft, eet eerst. Van 0 tot 5 uur slaapt elk dier en komt er geen honger en geen poep bij.
- **Iedereen naar huis:** vanaf 22 uur lopen de gasten naar de poort; er komt dan ook geen klas of ander evenement meer, en een klas of feestje dat er nog is, gaat mee naar huis. Vanaf half twaalf gaat het personeel: elke werker maakt zijn klus af, loopt naar de poort en is dan weg (niet allemaal tegelijk). De verkopers zakken dan achter hun toonbank weg. Rond half één is het park leeg, en dat blijft zo tot 5 uur: ruim een minuut zie je alleen slapende dieren en lampen. Om 5 uur komt het personeel een voor een weer binnen door de poort, om half zeven staan de verkopers er weer en om 7 uur komen de gasten. Wie thuis is, bouwt geen loon op (zie 'Loon naar gewerkte tijd') en kun je niet aantikken.
- **Uitleg:** de eerste nacht zegt de directeur: "Het wordt donker! Zet lantaarns in je park, dan kunnen de gasten de dieren blijven zien." De lantaarn (5 munten, bij Park onder Licht) komt in hetzelfde level vrij.
- **Geluid:** 's nachts hoor je krekels en af en toe een uil.

De getallen staan in `games/zoo/src/data.ts` (`DAY_SECONDS`, `NIGHT_PARTS`, `GUESTS_HOME`, `STAFF_HOME`, `STAFF_BACK`, `VENDORS_BACK`, `LIGHT`, `DARK_FUN`). Het donker is een vlak dat over het beeld wordt getekend met een zacht gat bij elk licht; dat kost weinig rekenkracht.

## Het park uitbreiden

Het park begint als een veld van 28 bij 28 tegels. Links, rechts en achter ligt een strook van 12 tegels breed die te koop is (tot 1 december 2026 was dat 8): je ziet er een licht vlak over de grond, een bordje met een vlag en een kaartje met de prijs. Een strook kost 75 munten (de kas gaat tot 99, dus daar spaar je echt voor). Tik op de strook of op het kaartje en kies Kopen; heb je te weinig, dan is de prijs grijs.

Na het kopen licht de nieuwe grond op, schuift het beeld ernaartoe en zegt de bouwer: "Het park is groter geworden! Hier kun je weer bouwen." De bomen die er stonden zijn weg en je kunt er alles bouwen. Wat er al stond, blijft staan; een verblijf tegen de oude rand blijft een verblijf. Met alle drie de stroken is het park 52 bij 40 tegels (2080 tegels), ruim tweeënhalf keer zo groot. De stroken worden bewaard met het spel, en een ouder opgeslagen park komt vanzelf midden tegen de voorkant te liggen.

De maten staan in `games/zoo/src/grid.ts` (`BASE_W`, `BASE_H`, `PLOT`), de prijs in `data.ts` (`LAND_PRICE`).

## Twaalf soorten grond en dieren die een mix willen

Er zijn vijf soorten grond bijgekomen: rots, ijs, moeras, bloemenwei en droog gras (naast gras, modder, zand, water, sneeuw, bos en pad). Je krijgt een soort in de rij bij Grond zodra je een dier hebt dat hem wil.

Veel dieren willen een mix: hun eigen grond, en daarnaast een stukje (minstens twee tegels) van een of twee andere soorten. Van wat overblijft moet minstens de helft de eigen grond zijn. Op de boerderij blijft het eenvoudig: alleen de eend wil naast water ook gras.

| Wereld | Wie wil wat erbij |
|---|---|
| Savanne | Zebra, giraffe, cheeta, gazelle: droog gras. Leeuw: droog gras en rots. Kameel: rots. Neushoorn: droog gras en water. Nijlpaard: modder en gras. Olifant: modder en water. |
| Jungle | Tijger: water. Gorilla en panda: gras. Krokodil: moeras en zand. Pauw: bloemenwei. Panter: rots. |
| IJs en bergen | Pinguïn, ijsbeer, walrus: ijs en water. Zeehond: ijs en rots. Rendier: gras. Wolf: bos en rots. Poolvos en jak: rots. Beer: rots en water. |
| Verre landen | Flamingo: moeras en zand. Schildpad: water en gras. Otter: gras en rots. Bever: bos en modder. Pelikaan en maki: zand. Rode panda: rots. Bizon: droog gras en modder. Kangoeroe: droog gras en gras. |

Ontbreekt er iets, dan toont het wolkje boven het dier precies die grond, en de verzorger noemt de hele mix ("De leeuw wil zand met een stukje droog gras en rotsgrond in het verblijf."). Tik je op het dier, dan staat elk stukje van de mix apart, groen of rood. Klopt de eigen grond en ontbreekt alleen nog een stukje van de mix, dan is het dier niet blij, maar het wordt er nooit voor opgehaald. In een bestaand opgeslagen park zijn daardoor veel dieren eerst niet blij, tot je de stukjes erbij legt. De lijst staat in `games/zoo/src/data.ts` (`ALSO`, `MIX_TILES`).

## Drie voerbakken (en de voeremmer)

| Voerbak | Prijs | Porties | Vanaf level | Hoe hij eruitziet |
|---|---|---|---|---|
| Houten bak | 1 | 4 | 1 | De gewone bak |
| Grote bak | 4 | 8 | 7 | Van steen, breder en dieper, met twee rijen voer |
| Voersilo | 10 | 16 | 17 | Een ronde toren met een rood dak en een bakje ervoor |
| Voeremmer | 3 | 8 | met het aquarium | Een blauwe emmer aan haken over de rand van het glas, met een geel glijgootje naar het water |

De voeremmer staat niet in de rij: hij komt vanzelf als je een voerbak in het water van een aquarium zet (zie 'De voeremmer van het aquarium'). Hoe groter de bak, hoe minder vaak je hoeft te vullen. Zodra de grote bak er is, kies je de soort in de rij boven de knop Voerbak. Tik je op een grote bak of silo, dan staat er een getal bij het voer (zoveel porties zitten er nog in). Weghalen geeft de helft terug. De getallen staan in `games/zoo/src/data.ts` (`TROUGH`).

## De klusser

Bij Personeel is er een derde werker: de klusser (rode pet en streep, hamer in de hand, 2 munten per uur, vanaf level 12). Hij loopt naar elk versleten houten hek en timmert het vast. Hij hoeft het verblijf niet in: hij gaat naast het hek staan aan de kant waar hij bij kan. Twee klussers gaan nooit naar hetzelfde hek.

## Hekken in een kleur

Tik met het handje op een verblijf en kies Kleur (de kwast): je krijgt tien kleuren die bij dat soort hek horen. Hout: gewoon, wit, rood, blauw, groen, geel, roze, paars, oranje en donkerbruin. Steen: grijs, zand, baksteen, wit, donkergrijs, mosgroen, blauwgrijs, roze, geel en bruin. Net: groen, zwart, wit, blauw, rood, geel, oranje, paars, roze en zilver. Het hele hek van dat verblijf krijgt de kleur, ook de poort; een hek tussen twee verblijven krijgt de kleur van het laatste. De kleur wordt bewaard met het spel. Versleten hout blijft zichtbaar donkerder.

Bij het allereerste verblijf zegt de bouwer het erbij: "Tik op het hok en kies een kleur voor het hek!" De kleuren staan in `games/zoo/src/data.ts` (`FENCE_COLORS`).

## Hekken slepen

Een hek teken je door te slepen. De eerste beweging (een derde tegel) bepaalt de richting; daarna blijft het hek op die ene lijn van het raster, ook als de vinger zwabbert. Pas als je driekwart tegel opzij gaat, maakt het hek op het dichtstbijzijnde kruispunt een hoek en loopt het haaks verder. Zo teken je een heel verblijf in één beweging. Een heel kort veegje telt als een tik op die rand. De getallen staan bovenaan `games/zoo/src/game.ts` (`AXIS_AFTER`, `TURN_AFTER`, `EDGE_REACH`).

## Wat je kunt aantikken

| Onderdeel | Zit erin |
|---|---|
| Dier | Aaien (je hoort het dier), uit de hand voeren, andere naam, laten slapen, verzetten, weg (het dier verhuist naar een andere dierentuin, na een ja of nee), dokter (als het ziek is); je ziet welke wensen vervuld zijn |
| Gum op een dier | Dezelfde vraag: mag dit dier verhuizen? |
| Ontsnapt dier | Eén tik pakt het op, een tweede tik zet het in een verblijf |
| Verblijf | Je ziet de naam. Kleur van het hek, andere naam, voerder en schoonmaker aannemen of naar huis sturen, leegmaken (met bevestiging) |
| Voerbak | Vullen met een voersoort; het voer staat altijd in dezelfde volgorde en wat de dieren daar lusten is geel; je ziet hoeveel erin zit |
| Gast | Zien hoe het gaat, wat zijn lievelingsdier is en wat hij nu wil; zwaaien |
| Poep, afval en versleten hekken | Alleen met de actieknop (veger, prikker, hamer); een tik met iets anders kiest het goede gereedschap en wijst de knop aan |

## Levels

Elk level speelt een dier vrij en vraagt om blije dieren van de soort die je net kreeg. Hoeveel dat er zijn wisselt (twee tot vijf, groepsdieren met meer), en vanaf de alpaca komen er andere doelen tussendoor: twee vriendjes samen blij in één verblijf, een jong bij een bepaalde soort, een aantal soorten speelgoed in je verblijven, of een aantal blije dieren uit één wereld. De rest loopt per wereld op.

| Level | Doelen | Je krijgt |
|---|---|---|
| 1 | Verblijf, voerbak | Varken |
| 2 | 2 varkens, slaapplek, 1 keer voeren, 2 blije varkens | Koe |
| 3 | 2 koeien, 2 blije koeien, 3 poepjes | Schaap |
| 4 | 6 tegels pad, 3 blije schapen, 3 blije gasten | Paard |
| 5 | Eetkraam, 2 blije paarden, 8 munten | Ezel |
| 6 | Drinkkraam, 2 blije ezels, 5 blije gasten | Geit |
| 7 | 3 blije geiten, 1 jong, 12 munten, 3 versieringen in het park | Alpaca |
| 8 | Wc, alpaca en geit samen blij in één verblijf, 6 blije gasten | Kip |
| 9 | 5 blije kippen, 2 bankjes, 5 poepjes | Eend |
| 10 | 4 blije eenden, 3 soorten blij, glijbaan, 6 keer natuur in je verblijven | Konijn |
| 11 | 4 blije konijnen, 2 jonge konijnen, 8 blije gasten | Zebra |
| 12 | 3 blije zebra's, ijskraam, 18 munten, schuilhut | Giraf |
| 13 | Giraf en zebra samen blij in één verblijf, 1 werker, 9 blije gasten | Leeuw |
| 14 | 2 blije leeuwen, 4 soorten blij, 3 keer schepijs verkopen | Kameel |
| 15 | 2 blije kamelen, 3 bloembakken, 10 blije dieren van de boerderij | Neushoorn |
| 16 | 2 blije neushoorns, fontein, 12 blije dieren | Nijlpaard |
| 17 | 2 blije nijlpaarden, 4 soorten speelgoed in je verblijven, 3 pannenkoeken verkopen | Olifant |
| 18 | 2 blije olifanten, 2 afvalbakken, 12 blije gasten, schminktent | Struisvogel |
| 19 | 3 blije struisvogels, 4 keer afval, 3 jongen | Cheeta |
| 20 | 2 blije cheeta's, 6 soorten blij, 13 blije gasten, 4 keer waterijs verkopen | Gazelle |
| 21 | 4 blije gazellen, 1 ziek dier beter, 12 blije dieren van de savanne, uitkijktoren | Aap |
| 22 | 4 blije apen, ballonnenkraam, 14 blije gasten | Papegaai |
| 23 | 3 blije papegaaien, 2 zieke dieren beter, hoedjeskraam, 3 blije dolfijnen | Tijger |
| 24 | 2 blije tijgers, 3 werkers, 6 soorten speelgoed in je verblijven, showtribune | Gorilla |
| 25 | 2 blije gorilla's, 15 blije gasten, 4 hoedjes verkopen, restaurant | Krokodil |
| 26 | 2 blije krokodillen, draaimolen, 6 keer afval | Panda |
| 27 | 2 blije panda's, 1 jonge panda, knuffelkraam | Pauw |
| 28 | 2 blije pauwen, 4 werkers, 2 zieke dieren beter, 3 blije roggen | Toekan |
| 29 | 3 blije toekans, 8 soorten blij, 4 knuffels verkopen, treinhalte | Luiaard |
| 30 | 2 blije luiaards, 14 blije dieren uit de jungle, 18 blije dieren, 30 munten | Panter |
| 31 | 2 blije panters, 1 dier gevangen, 16 blije gasten, 6 gasten in het treintje | Pinguïn |
| 32 | 5 blije pinguïns, 2 zieke dieren beter, 18 blije dieren, botsauto's | Zeehond |
| 33 | 2 blije zeehonden, 2 dieren gevangen, 30 munten, 8 gasten in de botsauto's | IJsbeer |
| 34 | 2 blije ijsberen, 9 soorten blij, 17 blije gasten, 2 blije haaien | Rendier |
| 35 | 3 blije rendieren, 1 jong rendier, 8 keer afval | Wolf |
| 36 | 3 blije wolven, 6 werkers, 20 blije dieren, reuzenrad | Poolvos |
| 37 | 2 blije poolvossen, zweefmolen, 3 zieke dieren beter, 18 blije gasten, 8 gasten in het reuzenrad | Beer |
| 38 | 2 blije beren, 8 soorten speelgoed in je verblijven, 8 gasten in de zweefmolen, 4 roze suikerspinnen verkopen | Jak |
| 39 | Jak en rendier samen blij in één verblijf, schommelschip, 5 jongen, 22 blije dieren | Sneeuwuil |
| 40 | 2 blije sneeuwuilen, 8 gasten in het schommelschip, 20 blije gasten, 16 blije dieren van ijs en bergen, 2 blije orka's | Walrus |
| 41 | 2 blije walrussen, luchtballon, 10 soorten blij, 20 blije gasten | Flamingo |
| 42 | 5 blije flamingo's, 8 gasten in de luchtballon, 5 jongen, 3 dieren gevangen | Schildpad |
| 43 | 2 blije schildpadden, wildwaterbaan, 24 blije dieren, 10 keer precies verkopen wat een gast vraagt | Otter |
| 44 | 3 blije otters, 10 gasten in de wildwaterbaan, 8 werkers, 4 zieke dieren beter | Bever |
| 45 | 2 blije bevers, safaritrein, 11 soorten blij, 21 blije gasten | Pelikaan |
| 46 | Pelikaan en flamingo samen blij in één verblijf, 8 gasten in de safaritrein, 6 jongen, 10 keer afval | Koala |
| 47 | 2 blije koala's, 3 stukken glazen tunnel, 26 blije dieren, 15 keer precies verkopen wat een gast vraagt | Rode panda |
| 48 | 2 blije rode panda's, 1 jonge rode panda, 12 soorten blij, 22 blije gasten | Maki |
| 49 | 4 blije maki's, achtbaan, 6 jongen, 28 blije dieren | Bizon |
| 50 | 3 blije bizons, 12 gasten in de achtbaan, 12 soorten blij, 22 blije gasten, 30 blije dieren | Kangoeroe |

'Soorten blij' betekent: zoveel soorten waarvan er minstens twee blij zijn. 'Samen blij in één verblijf' gaat altijd om twee soorten die vriendjes zijn (`PALS`): van elk minstens één blij dier in hetzelfde verblijf. 'Soorten speelgoed' telt de verschillende dingen die in een verblijf met dieren staan. 'Dieren van de boerderij' (of een andere wereld) telt alle blije dieren van de soorten die je in die wereld kreeg. Na level 50 is het vrij spelen. De tabel staat in `games/zoo/src/data.ts` (`LEVELS`), het tellen in `levels.ts`.

## Stem en geluid

- `tools/voice/build.mjs` maakt alles met ElevenLabs. De zinnen komen uit het spel zelf (`games/zoo/src/lines.ts`), zodat tekst en stem nooit uit elkaar lopen. Wat al gemaakt is, wordt overgeslagen.
- De sleutel staat alleen lokaal in `.env` en komt nooit in de repo.
- Stemmen (Nederlands): directeur YME, verzorger Roos, bouwer Eric, gastvrouw Emma, kassier Marti. Andere stem kiezen: `tools/voice/voices.json` aanpassen en het script opnieuw draaien.
- Geluiden: `tools/voice/sounds.json` (effecten, vijftig dierengeluiden, vijf achtergronden).
- Het mondje van een figuur beweegt mee met het geluid. Zonder geluid praat het op een klokje.
- Beluisteren: `figuren.html`.

## De naam van de speler

Bij een nieuw spel vraagt het spel: hoe heet je? Een ouder typt de naam (overslaan kan). De figuren noemen die naam daarna alleen op bijzondere momenten: één begroeting bij het begin, een compliment bij elk gehaald level, en bij nood ("Help, Bram! Er is een dier ontsnapt."), hooguit eens in de drie minuten. Daarnaast begint een gewone melding af en toe met de naam ("Senna, de gasten hebben honger."): ongeveer één op de drie keer en hooguit eens per veertig seconden. Daarvoor is van elk figuur een losse opname van de naam gemaakt, die vóór de zin wordt afgespeeld.

De opname van de naam komt uit een van deze vier bronnen:

1. De naam staat in het lijstje van ruim 140 veelvoorkomende namen (ook Senna, Maxime, Loua, Faas en Joep) die al zijn ingesproken (`tools/voice/names.json`). Een naam toevoegen: `node tools/voice/build.mjs names --add Sepp`, daarna committen.
2. De naam is eerder op dit apparaat ingesproken en bewaard.
3. In het oudermenu staat een eigen ElevenLabs-sleutel: dan spreekt het spel elke nieuwe naam ter plekke in en bewaart die op het apparaat. De sleutel blijft in de browser van dat apparaat en zit nooit in het spel of in de repo.

4. Er is een servertje aangezet (`tools/name-proxy`): dat draait op de eigen server achter https://zoo.smj.games/namen (`server.mjs` in pm2, de sleutel in `/var/www/smj-zoo-namen/.env`), en kan ook als Cloudflare Worker. Het bewaart de ElevenLabs-sleutel als geheim en spreekt alleen de vaste zinnen met een naam in. Het adres staat in `games/zoo/public/config.json`; zolang dat leeg is, doet het spel dit niet. Zo werkt elke naam op de live site zonder dat de sleutel openbaar wordt. Aanzetten staat in `tools/name-proxy/README.md`.

Is er geen opname, dan staat de naam alleen in beeld en klinken de gewone complimenten.

Complimenten bij een gehaald level wisselen: acht stuks, van vijf figuren, elk in een eigen stijl ("Hoppa! Weer een level gehaald.", "Kassa! Dat heb je knap gedaan.").

## Geluid op de achtergrond

- **Muziek:** tien rustige nummers in dezelfde stijl (marimba, gitaar, klokkenspel), zacht onder alles door. Ze spelen na elkaar, steeds in een andere volgorde, met een korte stilte ertussen; ze horen niet meer bij een wereld.
- **Natuur:** overal dezelfde zachte achtergrond (vogels, zoals op de boerderij), met daaronder altijd een zacht briesje. De lucht, het gras en het achtergrondgeluid wisselen niet meer per wereld.
- **Luisteren naar wat in beeld is:** dieren en gasten hoor je alleen goed als ze in het midden van je beeld zijn; naar de rand toe klinken ze zachter, buiten beeld hoor je ze niet, en links in beeld klinkt links. Zoom je in op een verblijf, dan hoor je die dieren vaker en helder, met de gasten die erbij staan. Zoom je uit, dan hoor je meer tegelijk, maar doffer en zachter, alsof het van ver komt (`listen` en `heard` in `audio.ts`). Stemmen, knoppen en muziek veranderen niet.
- **Geen woorden:** alle geluiden van gasten zijn woordloos (lachen, giechelen, 'ooh', neuriën), zodat er in het Nederlandse spel geen Engels te horen is. Alleen de vijf figuren praten.
- **Publiek:** zacht geroezemoes dat meegroeit met het aantal gasten. Er zijn van elk drie opnames, die om de één à anderhalve minuut wisselen. Daaroverheen af en toe een los geluidje: 24 soorten kinderstemmetjes (giechelen, 'wauw', neuriën) en 8 van volwassenen; kinderen hoor je het vaakst.
- **Wc en poep:** bij de wc hoor je af en toe iemand plassen of poepen achter de deur, en daarna het doortrekken (drie opnames van elk). Bij de dieren hoor je af en toe een plofje of een straaltje: bij de helft van de poepjes en een kwart van de plasjes, en nooit vlak achter elkaar.
- **Dieren en mensen:** elk dierengeluid heeft drie varianten en klinkt nooit twee keer hetzelfde achter elkaar; alles behalve de stemmen van de figuren staat zacht. Jonge dieren hebben een eigen geluid (twee opnames per soort: een big, een kuiken, een welp).

## Wat er bewaard wordt

Het hele park: grond, hekken, verblijven, dieren, voerbakken, slaapplekken, winkels met hun assortiment, poep en afval, munten, de stand van de levels en de naam van de speler. Ook de gasten: waar ze lopen, hoe blij ze zijn, hoe lang ze er al zijn, en het hoedje of de ballon die ze kochten. Open je het spel opnieuw, dan lopen ze weer rond waar ze waren (een kind blijft een kind; de kleur van de kleren is nieuw).

## Een opgeslagen spel wissen

Op het startscherm staat bij elk opgeslagen spel een prullenbakje. Een gewone tik wist niets en laat alleen de tip "Houd vast om te wissen" zien; ruim een tel vasthouden wist het spel. Wissen kan ook in het oudermenu.

## Voor ouders

Op het startscherm staat rechtsonder een knop die je drie tellen vasthoudt. Daarachter: per opslagplek de naam van de speler, bewaren in een bestand, terugzetten uit een bestand en wissen (de knop wordt rood en vraagt "Echt wissen?"; een tweede tik wist); een eigen ElevenLabs-sleutel voor namen die het spel nog niet kent; en de taal (Nederlands of Engels).

## Fases

| Fase | Wat | Stand |
|---|---|---|
| 0. Proef | Leeuwenfamilie in stijl A, twaalf animaties | Klaar |
| 1. Opzet | Repo-indeling, Vite, Three.js, automatisch publiceren | Klaar |
| 2. Speelbare kern | Raster, hekken, verblijven, wensen, voeren, poep, levels, opslaan | Gebouwd |
| 3. Figuren | Portretten, praatvenster, eigen plaatjes en cursors, menu's | Gebouwd |
| 4. Stem en geluid | Stemmen, effecten, dierengeluiden, achtergrond, mond beweegt mee | Gebouwd |
| 5. Gasten en geld | Paden, gasten met wensen, kramen, wc, bankje, afval, munten | Gebouwd |
| 6. Wereld 1 | Tien boerderijdieren, jongen krijgen | Gebouwd |
| 7. Wereld 2 t/m 5 | Veertig dieren, tweevoeters, vijftig levels | Gebouwd |
| 8. Gebeurtenissen | Ziek dier, ontsnapt dier, verzorger die helpt | Gebouwd |
| 9. Afwerking | Installeren als app, offline, kleinere modelbestanden, oudermenu | Gebouwd |
| 10. Vertalen | Engels met stem | Gebouwd |

Alles is gebouwd en door een proefspeler (script) doorgespeeld. Wat nog ontbreekt is spelen met een kind en op een tablet: daar komen de echte verbeterpunten vandaan.

## Wat de proefspeler liet zien (16 november 2026)

De proefspeler bouwt zonder muis en zonder na te denken, dus de tijden zeggen niets over hoe lang een kind erover doet. Ze laten wel zien of een level haalbaar is en of het zorgen bij te houden is.

| Proef | Uitkomst |
|---|---|
| Snel en foutloos, kas wordt bijgevuld als hij leeg is | Alle 50 levels gehaald, geen dier kwijt, de kas 3 keer bijgevuld |
| Als een kind: één handeling per 8 seconden, kas nooit bijgevuld, neemt verzorgers aan zodra het kan | Alle 50 levels gehaald, geen dier kwijt |
| Als een trager kind: één handeling per 15 seconden, verder hetzelfde | Alle 50 levels gehaald, geen dier kwijt |
| Als een kind dat alleen verzorgers aanneemt als een level erom vraagt | Goed tot en met level 24, daarna dieren kwijt en vast in level 26 |

Op 17 november 2026 zijn de prijzen omhooggegaan (zie Munten). De proefspeler-als-kind (één handeling per 8 seconden, kas nooit bijgevuld) haalde daarna opnieuw alle 50 levels zonder een dier kwijt te raken. Tot en met level 19 houdt hij na een level 11 tot 40 munten over; daarna loopt de kas tijdens de meeste levels vol tot 99, omdat hij alleen koopt wat een level vraagt. Laat in het spel is geld dus nog steeds ruim. Met de regels voor ruimte, groepen, lievelingsdingen en drukte (21 november 2026) haalde de proefspeler opnieuw alle 50 levels zonder een dier kwijt te raken; aan het eind stonden er 50 gasten, 6 eetkramen, 6 drinkkramen, 8 wc's, 5 ijskramen, 5 speeltuinen en 10 bankjes. Met personeel dat rondloopt, poorten en slijtende hekken (de proefspeler timmert een hek vast vanaf fase 2) lukte het ook: alle 50 levels, geen dier kwijt, 10 werkers en 24 poorten. Sinds de werkers loon kosten (21 november 2026) gaat er in een vol park met 40 werkers 20 munten per minuut naar loon; de proefspeler haalde ook daarmee alle 50 levels en eindigde de levels met 27 tot 99 munten. Daarna zijn de fontein en de draaimolen erbij gekomen; ook daarmee haalde hij alle 50 levels zonder een dier kwijt te raken (level 16 duurde door het sparen bijna twee keer zo lang).

De eerste versie van het zorgtempo was te zwaar: daarmee raakte de proefspeler-als-kind vanaf level 14 honderden dieren kwijt. Daarom eten en poepen dieren nu minder vaak en zijn verzorgers al vanaf level 13 te huur.

## De grote ronde van 21 november 2026 (41 ideeën uit de lijst)

Alles hieronder staat in `games/zoo/src`; de vaste getallen in `data.ts`. De volledige lijst van bewegingen staat in `docs/ANIMATIES.md`, de ideeën die zijn blijven liggen in `docs/IDEEEN.md`.

### Veel meer gasten
- **Tekenen:** de gasten staan niet meer los in het beeld. `Crowd` (in `people.ts`) tekent alle blokjes van dezelfde vorm in één keer; voor alle gasten samen zijn dat nog maar een stuk of vijftien tekenopdrachten in plaats van acht per gast.
- **Aantal:** `guestsAt` laat het park groeien tot 160 gasten (90 of 45 op een apparaat dat het niet bijhoudt). Ze komen sneller na elkaar binnen naarmate het park er meer trekt.
- **Drukte:** boven de 20 gasten telt elke gast maar voor een derde mee bij honger, dorst en drukte bij de kramen (`crowdLoad`, `ease`). Zo heb je ongeveer evenveel kramen nodig als vroeger, toen er hooguit 60 gasten kwamen, en loopt de kas niet over.
- Wolkjes boven gasten buiten beeld worden niet meer bijgewerkt.

### Gasten
- **Groepjes:** een gast kan achter een leider aan lopen (`Leader`, `join`, `follow`). Zo werken de schoolklas (juf met vijf tot zeven kinderen, 3 munten entree), de verjaardag (naar een speeltoestel; daar slingers en taart, 3 munten), de rondleiding van de gids en het kind dat weer bij papa of mama loopt.
- **Bijzondere gasten** komen om de paar minuten, steeds een andere: schoolklas (vanaf level 13), verjaardag (15), beroemde gast (16; is hij blij weggegaan, dan komen er drie minuten een kwart meer gasten), verdwaald kind (19; tik erop, 3 munten).
- **Rolstoel en kinderwagen** (vanaf level 9, ongeveer één op de zestien gasten): ze lopen langzamer en willen een pad van twee tegels breed; anders worden ze minder blij en vraagt de gastvrouw om een breder pad.
- **Plattegrond:** wie erlangs loopt, vindt daarna zijn lievelingsdier meteen.
- **Gastenboek:** blije gasten laten een tekening van hun lievelingsdier achter; tik op het boek om ze te zien.
- **Kletsen, zwaaien en tussendoortjes:** zie `docs/ANIMATIES.md`.

### Gebouwen
- **Uitkijktoren** (25 munten, level 21): hoe meer soorten in de buurt, hoe leuker.
- **Restaurant** (30, level 25): zes plekken aan tafel; eten én drinken in één keer, twee munten. (Sinds 1 december 2026 kies je zelf wat er op de kaart staat: zie 'De kaart van het restaurant'.)
- **Reuzenrad** (80, level 36) en **botsauto's** (45, level 31): ritjes, net als de draaimolen.
- **Treinhalte** (20, level 28): met twee haltes aan hetzelfde pad rijdt het treintje van halte naar halte; gasten stappen in en bij de volgende halte weer uit. (Sinds 27 november rijdt het over rails die je zelf legt, zie 'Het treintje rijdt over rails' verderop.)
- **Schuilhut** (10) en **paraplu's** (6), beide vanaf level 11: voor als het regent.
- **Slingers:** palen met vlaggetjes of lichtjes (knop Park). Tussen palen van dezelfde soort hangt vanzelf een slinger, ook schuin en tot acht tegels ver: de kortste stukken eerst, van paal naar paal, zonder rondjes (`strings.ts`). Een lichtsnoer heeft felle gekleurde lampjes en geeft 's nachts licht langs het hele snoer.
- **Paden:** kiezels (level 11), brug (14), planken (18), bloemenpad (25). Gasten lopen over allemaal (`isPath`). Een rivier maak je door water te verven en er een brug overheen te leggen.
- **Vieze kramen** (vanaf level 18): na 50 keer verkopen is een kraam vies en koopt een derde van de gasten er niets. Vegen met de veger (1 munt) of een schoonmaker laten komen. (Een restaurant telt sinds 8 december per maaltijd in plaats van per verkocht ding: zie 'Het restaurant wordt minder snel vies' verderop.)

### Dieren
- **Niet meer door het hek:** een lang dier wordt op het scherm zo ver naar binnen geschoven dat het hele lijf in het verblijf blijft.
- **Haai en rog** in het aquarium (rog na level 23, haai na level 27).
- **Karakter:** gewoon, verlegen, speels, slaperig of dapper; je ziet het aan het gedrag en het staat achter de naam.
- **Zeldzame kleur:** ongeveer één op de acht jongen is wit, goud of donker. Gasten vinden dat extra leuk; zo'n jong verhuist als laatste.
- **Vriendjes:** tien paren soorten (zebra en giraffe, koe en schaap, ...) tellen als gezelschap voor elkaar, kroelen samen en maken een verblijf leuker voor gasten.
- **Warmte en kou** (vanaf level 32): krokodil, schildpad en maki willen een warmtelamp; pinguïn, ijsbeer, walrus en poolvos een blok ijs. Een dier wordt er nooit voor opgehaald.
- **In het verblijf:** heuvel, rotsen en klimrek (om op te klimmen), tunnel, drinkvijver en waterval.
- **Kijkruit:** een stuk hek met glas dat in elk hek past; gasten zien er 40 procent meer door (net als door het glas van het aquarium).
- **Dokterspel:** een ziek dier maak je beter in drie stappen: thermometer, pleister, drankje. (Sinds 27 november zijn het zeven kleine spelletjes, zie 'De dokter: zeven spelletjes' verderop; sinds 1 december zijn het er negen.)
- **Weetjes:** bij het eerste dier van een soort hoor je een ingesproken weetje; later via het menu van het dier.
- **Voeren:** het doel in level 2 is nu één keer voeren.
- **Menu van een dier:** bovenin een levend plaatje van het dier (het park wordt van dichtbij nog eens getekend, `View.portrait`) met eronder in één of twee woorden wat het doet (`Animal.doing`, teksten `doing.*`).

### De kinderboerderij (vanaf level 7)
- Bouw een verblijf met het **witte hekje** en zet er een **poortje voor gasten** in dat aan een pad ligt. Minstens twaalf tegels groot.
- Alle tien boerderijdieren mogen er door elkaar in wonen: elk dier heeft genoeg aan twee tegels van zijn eigen grond, elke slaapplek en elk voer is goed, en ieder ander dier is een vriendje.
- Gasten (hooguit vier tegelijk per boerderij) lopen door het poortje naar binnen en aaien een dier, dat naar ze toe komt. Vier op de tien keer kopen ze een zakje voer: een munt.
- De uitleg komt de eerste keer dat je het witte hekje kiest.

### Personeel
- **Dierenarts** (level 24) maakt zieke dieren beter, **gids** (22) neemt hooguit vijf gasten mee langs drie verblijven en vertelt soms een weetje, **fotograaf** (19) verkoopt foto's aan tevreden gasten in de buurt.
- **Pak:** tien kleuren, te kiezen in het menu van de werker. **Karretje** (6 munten, level 16): sneller lopen en sneller klaar.

### Weer, seizoenen en tijd
- **Tijd:** de klok van het park loopt door over opslaan heen (`time` in het opslagbestand).
- **Regen** (vanaf level 11): om de zes tot negen minuten een bui van ongeveer een minuut. Gasten zonder paraplu worden minder blij en gaan eerder weg; ze halen een paraplu of schuilen. Dieren schuilen op hun slaapplek; modderliefhebbers rollen in een plas. Daarna een regenboog.
- **Seizoenen** (vanaf level 17): lente, zomer, herfst, winter. Sinds 27 november duurt elk seizoen drie dagen in het spel (`SEASON_DAYS`; een dag en een nacht is ruim elf minuten, dus een seizoen ruim een half uur). Eerst was dat één dag: dan wisselde het te snel. In de winter valt er sneeuw in plaats van regen.
- **Zonsopgang:** de haan kraait en de dieren worden een voor een wakker.

### Hulp
- **Hulphandje:** na 25 tellen niets doen wijst een handje zeven tellen lang aan waar je kunt tikken, daarna minstens 80 tellen niet.

### Bediening, bijgewerkt op 21 november 2026 (avond)
- **Hok slepen:** met Hek sleep je een rechthoek van de tegel waar je begint tot de tegel onder je vinger. Je ziet het hok als doorzichtig voorbeeld; de hekken komen pas bij loslaten. Een tik zet nog steeds één hekdeel; poort, kijkruit en poortje voor gasten gaan alleen met een tik.
- **Beeld draaien:** twee pijlen rechtsboven draaien het beeld een kwartslag (`View.rotate`). Op een smal scherm staan ze rechts onder elkaar.
- **Meldingen van dieren in nood:** links in het midden van het scherm, onder elkaar.
- **Op de tegelrand:** lantaarn, lichtjes, vlag, vlaggetjes, wegwijzer en plattegrond zet je op de rand van een tegel, net als een hek, bankje of afvalbak (`EDGE_DECOR`). Wat in een ouder spel nog op een tegel stond, blijft daar staan.
- **Niet aan het pad:** het wolkje met het pad en het rode kruisje staat stil vlak boven het ding. (Het zweefde eerst naar de hoek van het scherm: de animatie overschreef de plek.)
- **Verblijf kiezen:** het verblijf dat je aanwijst of waarvan het menu open is, licht heel zacht op.
- **Poep** heeft een bruine ring; met de veger in de hand een gele.
- **Afvalbak:** aan de voorkant een gleuf, een wit plaatje en een pedaal.
- **Natuur op een kwart tegel (22 november):** vanaf level 8 (`FEATURE.wild`) is er de knop Natuur: graspol, bloemetjes, varen, struikje, kiezels en steen (1 munt, elk één vakje) en boom, den, palm en rots (3 munten, een hele tegel). Elke tegel is in vier vakjes verdeeld; iets kleins komt in het kwart onder je vinger. Het mag in de verblijven en in het park, niet op pad of water. Om een boom of rots lopen de dieren heen. Komt er een voerbak, gebouw, pad of water op die plek, dan gaat het groen weg en krijg je de munten terug. Alles van één soort wordt in één keer getekend, dus honderden graspollen kosten bijna niets.
- **De natuurwens: bomen, planten en stenen:** elk dier wil van elk net genoeg in zijn verblijf: niet te weinig en niet te veel. Geteld wordt in stuks, in drie soorten: bomen (boom, den, palm), planten (graspol, bloemetjes, varen, struikje) en stenen (kiezels, steen, rotspunt). Hoeveel hangt af van de grond waar het dier van houdt en van de grootte van het verblijf (`WILD_WANT` per tegel land en `wildRange` in `data.ts`): hoe groter het verblijf, hoe meer. Een giraf (zand) in een verblijf van 16 tegels wil 1 tot 3 bomen, 1 tot 8 planten en 2 tot 11 stenen; een bosdier wil meer bomen en planten, een sneeuwdier vooral stenen. Een klein verblijf vraagt nog geen boom (die neemt een hele tegel). Hoe je het neerzet, mag je zelf weten. In het menu van het dier staat per soort een vakje met een staand balkje in vier standen (slecht, matig, goed, vol), zonder getallen; in het wolkje boven het dier staat hoeveel er nog bij of af moeten. Zet je iets neer waar het dier om vroeg, dan is het blij; staat er nu te veel van, dan is het sip. Klopt het niet, dan telt dat mee voor hoe blij het dier is, net als de andere wensen. Dolfijn, orka, rog en haai vragen er niet om, en in de kinderboerderij hoeft het niet. De verzorger zegt het na een poos (vier zinnen, voor alle dieren dezelfde: meer of minder groen, meer of minder stenen). Een ouder spel van voor de natuur krijgt bij het laden in elk verblijf gratis wat de dieren willen.
- **Draaiknop (22 november):** bij alles wat je neerzet en wat een richting heeft (voerbak, slaapplek, speelgoed, natuur, alles van Park, winkels en gebouwen) hangt een gele knop Draai in de balk onderaan, recht boven het ding dat je gekozen hebt. Elke tik is een kwartslag (toets R doet hetzelfde) en het voorbeeld draait meteen mee. Kies je hetzelfde ding nog een keer, dan staat het weer zo; een ander ding begint recht. Op een rand (bankje, bak, heg, bord) draait de knop het ding om: de andere kant op dan het vanzelf zou kijken. Een gedraaide tunnel ligt van boven naar beneden en de dieren rennen er dan in die richting doorheen. De stand (`rot`, in kwartslagen) wordt mee opgeslagen.
- **Lange dingen op de rand (22 november):** heg, rozen, tulpen, zonnebloemen en de bloemenboog zet je op de rand van een tegel, net als palen en borden (`EDGE_DECOR`). Ze liggen langs die rand en kijken naar het pad, of anders naar de kant waar je tikt. De modellen zijn daarvoor smaller gemaakt; een heg is precies een tegel lang, zodat een rij heggen één geheel wordt. Wat in een ouder spel nog midden op een tegel stond, blijft daar staan.
- **Richting van bankje, bloembak en afvalbak:** die wordt bij het neerzetten slim gekozen. Ligt er aan één kant van de rand pad, dan staat het op de rand van het pad en kijkt het naar het pad, ook als je vanaf het gras tikt; leg je later pad ernaast, dan draait het mee. Ligt er aan beide kanten pad, of nergens, dan kijkt het naar de kant waar je tikt. De rand van een pad trekt ook een beetje (0,2 tegel): tik je op een tegel naast het pad, dan komt het langs het pad. Het voorbeeld laat steeds zien hoe het komt te staan. Een tik erop draait het niet om; anders neerzetten doe je door het weg te halen en opnieuw te plaatsen.
- **Opgeslagen spellen:** de naam van de speler staat onder het plaatje.
- Het zwevende ballonnetje van de prikker (afval, getal, bak) is weg.

## De ronde van 22 november 2026 (wensen van Max tijdens het spelen)

- **Speeltuin als los gebouw is weg.** Er zijn alleen nog losse toestellen, die een voor een vrijkomen: glijbaan (level 10), schommel (13), wip (17), veerdier (20), trampoline (24). Een speeltuin uit een ouder spel wordt een glijbaan. Het level dat om een speeltuin vroeg, vraagt nu om een glijbaan.
- **Schuilen bij regen:** gasten rennen met hun armen boven hun hoofd naar de schuilhut. De eerste drie zitten op de bank, de rest staat eronder en kijkt om zich heen; is de hut vol, dan staat er een rij.
- **Rolstoel:** een gast in een rolstoel vraagt niet meer om een pad van twee breed. Is een pad onderbroken en kan een gast ergens niet komen, dan zegt de gastvrouw dat nog wel.
- **Vieren per verblijf:** is een dier blij omdat een wens uitkomt of een level klaar is, dan springen alleen de dieren van dat verblijf, en de gasten in een ring eromheen juichen mee.
- **Meldingen aantikken:** gaat een melding over een dier, een gast of een plek (een zeldzaam jong, een ziek of ontsnapt dier, een wens, een gast die iets mist), dan staat er een rondje met een stip in. Tik je op de melding, dan schuift het beeld erheen en licht de plek zes tellen op.
- **Menu van het dier:** de wensen staan groot bovenaan, elk met een staand balkje in vier standen (slecht, matig, goed, vol) en zonder getallen. De actieknoppen (aaien, weetje, naam, verdoven, verplaatsen, weg) zijn klein. Voeren uit de hand is weg; de naamknop heeft een naamkaartje als plaatje. Zolang de speler dat nog niet gedaan heeft, wijst het handje een sip dier aan en zegt de verzorger: tik op een dier om te zien wat het nodig heeft.
- **Wolkjes boven de dieren** worden opnieuw getekend zodra de wens verandert (eerst zand, daarna savanne bleef hangen).
- **Plaatjes:** elke kraam heeft in het menu het plaatje van wat hij verkoopt (hamburger, beker, ijsje). Vlees is een biefstuk met een botje. Alle slaapplekken hebben zzz in hun plaatje, zodat een rots om op te slapen anders is dan een rots om op te spelen.
- **Grond in twee groepen:** Voor dieren (gras, modder, zand, enzovoort) en Paden. Er zijn drie paden bij gekomen om vrij te spelen: klinkers (level 21), keien (30) en marmer (37).
- **Versiering naast een hek:** een lantaarn, vlaggetjes, een bord, een heg of een bloemperk mag ook op een rand waar een hek staat. Het schuift dan een stukje op (`EDGE_SHIFT`), naar de kant buiten het verblijf, en blijft binnen de tegel. Niet bij een poort en geen bloemenboog. Komt er later een hek bij of gaat het weg, dan schuift de versiering mee.
- **Draaiknop:** staat in de bovenste keuzerij, links naast de eerste knop.
- **Regenboog:** komt na ruim de helft van de buien, en loopt van rand tot rand over het beeld.
- **Nacht:** zonder lampen is het bijna zwart; alleen bij een lantaarn, een kampvuur, een winkel of de ingang zie je iets. De eerste keer legt de directeur uit dat het nu dag en nacht wordt.
- **Speelgoedstruik en natuurstruik** lijken niet meer op elkaar: het speelgoed is een struik met grote bessen in een houten bak, het struikje van de natuur is lage paarse hei.
- **Evenementen met een kaartje:** bij een schoolklas, een verjaardag, een beroemde gast, een vrachtwagen met voer (nieuw) en een fotograaf van de krant (nieuw) komt rechts een kaartje in beeld, met het geluid van dat evenement (kinderstemmen, feesttoeter, fanfare, toeter, klik van een camera). Tik je erop, dan help je met een puzzeltje; met het rode kruisje doe je het weg, en na vijftig tellen verdwijnt het vanzelf. Tijdens een puzzeltje staat het park stil.
  - Schoolklas: een som onder de tien, of de weg wijzen (het plaatje van een dier blijft in beeld; tik op het verblijf van dat dier en de klas loopt erheen). Goed: de juf zegt iets liefs, de kinderen juichen en krijgen een hartje, 4 munten, en klassen komen voortaan vaker en met meer kinderen (`classFans`, 0 tot 3, wordt bewaard). Fout: de juf zegt dat het jammer is en klassen komen weer wat minder vaak. Als de klas naar huis gaat, zegt de juf hoe het was.
  - Verjaardag: cadeautjes op volgorde zetten; goed is 3 munten.
  - Beroemde gast: een woord van drie letters leggen; goed is 2 munten en hij gaat blij naar huis (dan komen er meer gasten).
  - Vrachtwagen: een som; goed is 6 munten.
  - Fotograaf: een woord leggen; goed is tweeënhalve minuut een kwart meer gasten.
  - De puzzeltjes staan in `minigame.ts` (`playMini`); los uitproberen kan op `minispel.html`. De zinnen van de gastvrouw zijn ingesproken (Nederlands en Engels); de korte teksten in het puzzeltje zelf worden niet voorgelezen.

- **Zes nieuwe speeltjes voor in het verblijf:** autoband (level 14, 3 munten; rolt rechtop door het verblijf), wipplank (17, 4), slingerbal (20, 4), kruipboog (24, 5), bandenschommel (29, 6) en klimpaal (33, 6). Het dier doet echt mee: het wipt op de plank, geeft de bal een stootje, kruipt onder de boog door, zit op de schommel (grote dieren duwen ertegen) of klimt de paal op en kijkt boven rond. Een tik met het handje laat het ding zelf even bewegen. Zeedieren doen er niets mee. Sommige soorten vinden zo'n nieuw ding net zo leuk als hun lievelingsding (`TOY_ALSO` en `likesToy` in `data.ts`): een aap is ook tevreden met een bandenschommel of klimpaal. Het wolkje en de zin noemen nog wel het oude lievelingsding.
- **Kleine dingen voor het park:** negen dingen op een kwart tegel (bloempot, kabouter, windmolentje, badeend, vogelhuisje, gieter, emmertje, slak, kistje appels), 1 munt per stuk. Ze staan bij Natuur in een eigen groep Voor het park en komen een paar tegelijk vrij (level 11, 13, 16, 19 en 22). Ze mogen alleen buiten de verblijven, tellen niet mee voor de natuurwens en je loopt er gewoon langs. Bouw je er later een verblijf omheen, dan blijven ze staan.
- **Vijvers haken aan elkaar:** vijvers op tegels naast elkaar worden één vijver met ronde hoeken (twee een ovaal, vier een grote afgeronde vijver). Haal je er een weg, dan wordt de buur weer rond.
- **Slim geluid, vaste omgeving en muziek:** zie Geluid op de achtergrond. De savanne, de jungle, het ijs en de verre landen hebben geen eigen lucht, gras of achtergrondgeluid meer; de naam van de wereld staat nog wel bij het level en de dieren staan er nog per wereld.

### Later op 22 november: het menu opnieuw ingedeeld

- **Vier knoppen voor het park:** Winkels (kramen en het restaurant), Attracties, Park en Personeel. Onder Attracties staan twee groepen: Speeltuin (glijbaan, schommel, wip, veerdier, trampoline) en Attracties (fontein, uitkijktoren, draaimolen, treintje, botsauto's, reuzenrad). De knop Winkels heeft een plaatje met een hamburger, een beker, een ballon en een knuffel.
- **Park in zeven groepen:** Groen (bomen, bloemen, heg, en de bloembak), Water, Sier (alleen om naar te kijken), Licht, Klein, Borden (wegwijzer en plattegrond: die wijzen de weg) en Handig (wc, bankje, picknicktafel, gastenboek, afvalbak, paraplu's, schuilhut). In een groep staan versieringen, klein spul en gebouwtjes door elkaar; het spel kijkt naar wat je kiest om te weten hoe je het neerzet (`mode()` in `game.ts`, `PARK_GROUPS` en `parkShopGroup` in `data.ts`). De kleine dingen voor het park staan dus niet meer bij Natuur maar bij Park, groep Klein.
- **Volgorde van de rijen:** van onder naar boven staat er steeds de grote knop, dan de groep, dan de dingen zelf, en helemaal bovenaan de knop Draai (of jongen en meisje bij de dieren).
- **Kleine versieringen op een kwart tegel:** paddenstoelen, cactus, pompoenen, vogelbadje, pomp, kei, gastenboek, vogelverschrikker, vormboom, totempaal, sneeuwpop, kampvuur, standbeeld en de nieuwe lampen (`SMALL_DECOR`) zet je in het kwart van de tegel onder je vinger. Er passen er vier op één tegel, ook naast een graspol of steen, en de knop blijft aan zodat je er een paar achter elkaar zet. Wat er al stond, blijft midden op zijn tegel staan.
- **Licht:** lantaarn, kampvuur en lichtjes staan in de groep Licht, met vier nieuwe lampen: tuinlampje (level 17, 3 munten, licht 1,8 tegel ver), lampion (19, 5 munten, 3 tegels), fakkel (21, 4 munten, 2,6 tegels) en straatlamp (27, 9 munten, 5 tegels). De getallen staan in `LIGHT`.
- **Natuurplaatje:** bij de boom en de steen in de wensen van een dier staat klein het plaatje van de knop Natuur.
- **Smileys bij neerzetten:** zet je in een verblijf een voerbak, slaapplek, speelgoed of iets van de natuur neer, dan laat elk dier een smiley zien: groen (dit wilde ik), geel (prima, maar niet nodig) of rood (nu staat er te veel).
- **Ring bij zweven:** hang je met de muis boven een dier, gast, werker, voerbak of winkel, dan ligt er een gele ring omheen: daar kun je op tikken voor een menu.
- **Klok:** de tijd rechtsboven staat er digitaal (12:05); de minuten springen per vijf.
- **Meldingen:** de melding dat een werker ergens niet in kan (er moet een poort komen) kun je aantikken; het beeld gaat dan naar dat verblijf. Zinnen als "Daar zijn de eerste gasten!" en "De kinderboerderij is open!" klinken niet meer bij elke start.
- **Bijzondere jongen:** nog maar één op de twintig jongen is bijzonder (was één op de acht). Zes van de tien keer is dat wit, goud of donker, twee van de tien keer een glimmende vacht die af en toe fonkelt, en twee van de tien keer een gekke felle kleur: roze, geel, groen of blauw (`pickRare`). Een roze olifant is dus heel zeldzaam.

### De avond van 22 november: leven in het park

- **Weg voor de poort** (`road.ts`): een strook asfalt met een fietspad, een zebrapad, een bushokje en een fietsenrek, buiten het bouwbare park. Er rijden auto's in twee richtingen, 's nachts minder en met de lampen aan. Komt er een schoolklas, dan stopt de gele schoolbus bij de poort en lopen de kinderen naar binnen; bij het evenement met het voer stopt de vrachtwagen. Wandelaars, fietsers en kinderen op een step komen aan over de stoep. De weg is alleen om naar te kijken.
- **Wegwijzers en plattegronden** (`WAYFIND`, `SEEK_REACH`): een wegwijzer wijst de weg tot 7 tegels, een plattegrond tot 11, de poort tot 9. Staat een gast binnen dat bereik, dan weet hij de weg door het hele park. Daarbuiten zoekt hij niet verder dan 14 tegels om zich heen naar een wc, eten of een bankje, en kan hij in een groot park (meer dan 40 padtegels, vanaf level 8) de weg kwijtraken: hij staat met een vraagteken boven zijn hoofd en dwaalt even rond. Zet je een bord neer, dan herstellen de gasten in de buurt meteen. Met de wegwijzer of plattegrond in de hand zie je het bereik als ringen.
- **Wolkjes boven gasten** staan er alleen nog als een gast iets echt niet kan vinden. Hij wordt dan steeds minder blij en gaat op den duur naar huis. Staat er wel zo'n winkel in het park, dan zegt de gastvrouw dat er een wegwijzer bij moet.
- **Juf en meester:** elke schoolklas heeft een juf of een meester met een eigen poppetje, een eigen stem en een eigen kleur shirt. Zij stellen de vraag, reageren op het puzzeltje en nemen afscheid. De klas vraagt elke keer iets anders: een som, de kinderen tellen, de naam onder een tekening, in de rij van klein naar groot, of de weg wijzen.
- **Vijf nieuwe evenementen:** timmeren met de bouwer (volgorde), dieren tellen voor het slapen met de verzorger (som, alleen 's avonds), kisten voer sorteren (volgorde), de kassa tellen met de kassier (som) en de burgemeester op bezoek (een dierennaam leggen; goed is twee minuten meer gasten). Elk evenement heeft twee vragen, twee goede en twee slechte aflopen, zodat het niet steeds hetzelfde klinkt (`EVENTS` in `game.ts`, `EVENT_SAYS` in `lines.ts`).
- **Bezoekers bewegen veel meer:** de volledige lijst staat in `docs/ANIMATIES-BEZOEKERS.md` (44 animaties waren er, 52 zijn erbij gekomen). In het kort: een echt ijsje, een beker met een rietje, friet, een knuffel onder de arm, een ballon die soms wegvliegt, een verrekijker, schrikken als een dier brult, ssst bij een slapend dier, ongeduld in de rij, rennen naar de wc, en nieuwe houdingen op de glijbaan, de trampoline, de wip, de draaimolen, het reuzenrad, de botsauto's en de toren.
- **Bezoekers gebruiken het park:** een gast zonder dringende wens loopt soms naar iets binnen vijf tegels en doet er wat mee: aan de picknicktafel eten, bij de vijver de eendjes voeren, in de waterput roepen, pompen, handen warmen bij het kampvuur, een standbeeld nadoen, in het gastenboek schrijven, aan bloemen ruiken, afval in de bak gooien, een muntje in de fontein gooien. Elk gebruik maakt de gast iets blijer, dus versieren loont (`SIGHT` in `people.ts`).
- **Dieren doen een kunstje voor wie kijkt:** staat er iemand bij het hek, dan komt om de vijf tot negen tellen een dier kijken en doet het iets wat bij zijn soort past (`SHOW_OF` in `animal.ts`): brullen, huilen, stampen, rechtop zwaaien, terugzwaaien, tegen het hek staan, rollen, dribbelen, sprinten, huppen, knikken, pronken, buigen, sproeien, klappen, happen of uit het water springen. Jonge en speelse dieren lopen een stukje mee met een kind; in de kinderboerderij komen tamme dieren bedelen.
- **Gezichtjes** (`faces.ts`): elk poppetje heeft een eigen gezicht uit 64 mogelijkheden (ogen, wenkbrauwen, neus, mond, soms een bril, snor, baard, blosjes of sproeten). Het gezicht verandert mee met de stemming en knippert. Alle gezichten komen van één plaat en worden in één keer getekend.
- **Mooiere poppetjes:** ronder hoofd en lijf, handen, schoenen, elf kapsels, rokjes en jurken, korte mouwen, af en toe een streep of een rugzakje. De beweegbare onderdelen zijn dezelfde gebleven; een poppetje is ongeveer 310 driehoeken.
- **Grond met texturen** (`ground.ts`): elke soort grond heeft een getekend oppervlak dat over vier bij vier tegels doorloopt, zonder naden. Het water beweegt langzaam; gras, bos, wei en steppe kleuren mee met het seizoen.
- **Geluiden bij de animaties:** 33 korte geluidjes voor gasten, park, toestellen, dieren en de weg, elk met een eigen sterkte en een minimale tijd ertussen (`GUEST_SOUND` en `TRICK_SOUND` in `game.ts`). Ze klinken alleen als de plek in beeld is.
- **Klein:** de speeltuin staat onder Attracties; de paraplubak, het bankje, de afvalbak en de bloembak mogen langs een hek; de knoppen liggen altijd boven de wolkjes; de draaiknoppen tonen een videocamera met een oranje pijl.
- **Nog niet gebouwd:** een kind op de schouders, hand in hand lopen, een ober in het restaurant en een ouder die de schommel duwt.

### De nacht van 22 op 23 november: bezoekers als mensen

- **Menu van de bezoeker:** tik je op een gast, dan zie je hem uitvergroot en bewegend, met eronder wat hij doet (wandelt, staat in de rij, is de weg kwijt) en zijn wensen met balkjes: humeur, lievelingsdier, eten, drinken, wc, rusten en waar hij zin in heeft.
- **Namen en feitjes** (`traits.ts`): elke gast heeft een voornaam en drie feitjes uit een voorraad van 946 per taal (eten, hobby, wat hij kan, wat hij leuk vindt, grappige dingetjes, de dierentuin, vandaag, thuis, verzamelen, huisdier, school, muziek, weer, kleur). Kinderen en volwassenen hebben eigen feitjes; een gast in een rolstoel krijgt geen feitjes over rennen of klimmen. Daarboven staan hooguit twee dingen van nu: het lievelingsdier en de grootste nood. De juf, de meester, de beroemde gast, een kind op schoolreis, de jarige en een ouder met een kinderwagen hebben een eigen vaste regel. Een gast houdt zijn kaartje zolang hij in het park is; het wordt niet bewaard.
- **Door de poort:** een nieuwe gast verschijnt op de stoep, een tegel of zes naast de poort, loopt over de stoep, de hoek om en onder de boog door naar binnen. Wie weggaat, loopt de poort uit en nog een stuk over de stoep. Een schoolklas verschijnt pas als de bus bij de halte stilstaat: de juf of meester stapt uit en de kinderen komen er een voor een achteraan. De poppetjes van de weg zelf lopen of rijden alleen nog voorbij.
- **De weg** loopt door tot de rand van de wereld; de rotsen met tunnels zijn weg.
- **Oplichten bij zweven:** een kraam, voerbak, dier, gast of werker waar je boven hangt, krijgt hetzelfde witte vlak met rand als een verblijf.
- **Draai-knop:** staat recht boven het gekozen ding in de bovenste rij.
- **Grond:** de twee groepen heten Voor dieren (een pootje) en Voor het park (een boompje).
- **Klein spul voor het park** mag ook op een padtegel staan, in een kwart van de tegel. De stapel ballen is eruit; er zijn nu negen kleine dingen.
- **Puzzeltjes:** de uitleg boven de vraag en "Goed gedaan!" worden voorgelezen, in de stem van wie om hulp vroeg.
- **Opgesloten werker:** stond een werker in een verblijf toen het hek weer dichtging of het verblijf groter werd, dan stapt hij er nu eerst uit, in plaats van bij elke klus te melden dat er een poort moet komen.
- **Sluitingstijd:** vanaf tien uur 's avonds gaan de gasten naar huis en komt er niemand meer bij. Om middernacht is het park dicht: de directeur zegt welterusten, alle dieren slapen (ook wie honger heeft) en het personeel staat stil. Wie dan nog binnen is, loopt stevig door naar de uitgang. Om vijf uur gaat het personeel weer aan het werk (voeren, vegen, repareren). Om zeven uur gaat het park open, zegt de directeur goedemorgen en loopt het snel weer vol. Dit geldt pas vanaf het level waarin het nacht wordt (`closed`, `goingHome` en `deepNight` in `game.ts`).
- **Hek in twee standen:** boven het gekozen hek hangen twee knoppen met het plaatje van dat hek (net als de Draai-knop); daarmee kies je hoe je bouwt. Hok slepen: je sleept een rechthoek en bij loslaten staan de hekken eromheen. Los hek: een tik zet één stuk hek op de rand, en veeg je langs een rand, dan komt er een rij hekken. Een poort, kijkruit of poortje voor gasten zet je in beide standen los neer met een tik.
- **Wegwijzers:** de regels zijn even soepeler geweest en op verzoek weer teruggezet (zie de getallen hierboven).

### 23 november: ideeën uit het dierentuinspel-genre

Op verzoek van Max, als inspiratie uit het genre (niets overgenomen: geen namen, plaatjes of getallen van een bestaand spel). Elk onderdeel is door een eigen agent gebouwd en daarna samengevoegd.

- **Sterren voor het park** (`stars.ts`): 1 tot 5 sterren rechtsboven, onder het aantal gasten, en dezelfde sterren op het bord van de ingang. De score telt blije dieren (35%), blije gasten (30%), een schoon park (20%), het aantal soorten (10%, vol bij 6) en een mooi park (5%). De sterren volgen het park rustig: om de 20 tellen hooguit één ster erbij of eraf, 's nachts staan ze stil. Meer sterren geven meer gasten (1 ster 0,9×, 3 sterren 1×, 5 sterren 1,2×; tot level 10 nooit minder dan 1×). Een ster erbij is een klein feestje met een zin van de directeur; gaat er een af, dan geeft de gastvrouw hooguit eens per vier minuten één tip. Een tik op de sterren laat met plaatjes en gezichtjes zien wat goed gaat.
- **Bang voor een roofdier** (vanaf level 14, als de leeuw er is): zet je een roofdier bij een dier dat bang voor hem is (`PREY_OF` in `data.ts`), dan kruipen de bange dieren in het verste hoekje, trillen, rennen weg als hij dichtbij komt en hebben een oranje '!' boven hun kop. Er gebeurt nooit iets engs. Het is een nieuwe wens ('safe'), even zwaar als honger; de verzorger zegt welk dier bang is voor wie. Oplossing: zet ze elk in een eigen verblijf.
- **Vies water in de bak** (vanaf level 21, met het aquarium): het water in een bak van glas wordt langzaam troebel, sneller met meer zeedieren (drie dolfijnen: ongeveer zes minuten). Je ziet het water groengrijs worden met vlokjes; zeedieren willen dan schoon water. Een tik met de veger maakt het schoon, een schoonmaker poetst het vanaf het glas, en een **waterfilter** (bij Speelgoed, 6 munten) houdt het vier keer zo lang schoon.
- **Dierenshow** (vanaf level 23): een **showtribune** bij Attracties (30 munten) zet je met een kant tegen een bak van glas met dolfijnen of orka's. Om de tweeënhalve minuut klinkt de bel, komen gasten uit de buurt op de bankjes zitten en doen de dieren 18 tellen lang kunstjes: springen, draaien, door de hoepel en met hun vinnen klappen. Daarna applaus; elke kijker betaalt een munt. Rustende dolfijnen staan op voor de show; alleen als ze verdrietig of ziek zijn, of 's nachts slapen, gaat de show niet door. Tik op de tribune voor "Nu een show!". Ook **zeehonden** doen een show: hun verblijf heeft geen glas, dus bij zeehonden mag de tribune tegen elk hek staan (niet tegen een poort). Een zeehond klapt met zijn vinnen, maakt een koprol, haalt de bal als die er ligt en buigt voor het publiek.
- **Kabelbaan** (vanaf level 33, bij Attracties, 25 munten per huisje; sinds 27 november mag de kabel alle kanten op en langs tussenpalen, zie 'De kabelbaan: alle kanten op' verderop): zet twee huisjes in een rechte lijn, 5 tot 14 tegels uit elkaar, elk tegen een pad. Tijdens het richten zie je een groene of rode lijn waar de kabel komt. De kabel hangt hoog en mag over verblijven, paden en hekken; ertussen staan palen. Gekleurde stoeltjes voor twee gaan steeds rond. Gasten die een ritje willen of iets moois willen zien stappen in, kijken naar beneden en worden blij van elke soort die ze onder zich zien (bij hun lievelingsdier juichen ze). Een ritje kost 2 munten. Vanaf sluitingstijd stapt niemand meer in en 's nachts staan de stoeltjes stil; in de winter ligt er sneeuw op dak en palen (`cable.ts`). **Verder bouwen:** zet je een nieuw huisje in een rechte lijn met een eindhuisje (rechtdoor of de hoek om, niet terug over de kabel), dan wordt dat eindhuisje een tussenstation en hangt er een nieuw stuk kabel. Zo maak je een lange kabelbaan door het hele park. Bij een tussenstation rijden de meeste gasten met het volgende stuk verder (hooguit vier stukken achter elkaar); de rest stapt uit.
- **Ontsnappen op vijf manieren** (vanaf level 31, `ESCAPE_WAY`): springers springen over het hek, klimmers klimmen eroverheen, vogels vliegen eroverheen, sterke dieren duwen een houten hek om (dat stuk is dan kapot en moet gerepareerd worden) en de rest glipt erdoor. Achter het verkeerde hek ontsnapt een dier veel vaker en altijd op zijn eigen manier; met het goede hek en blij gebeurt het bijna nooit. De melding noemt het hek dat helpt. Je ziet het ook echt gebeuren (`BOLT_CUES` en de houding per manier in `animal.ts`, de effecten in `boltFx` in `game.ts`): eerst stiekem rondkijken, dan naar het hek rennen, en dan per manier een eigen beweging met stof, veertjes en een hek dat trilt, terugzwiept of opzij buigt (`wobbleFence`, `dust` en `feathers` in `view.ts`). Een stenen muur en glas bewegen niet mee.
- **Bewaker** (vanaf level 32, bij Personeel): loopt naar een ontsnapt dier, fluit, en het dier loopt achter hem aan door de poort naar zijn eigen verblijf. Zonder poort zegt de bouwer dat er een poort moet komen.

### 26 november: zelf iets doen met dieren, bezoekers en het park

Veertien ideeën uit `docs/IDEEEN-INTERACTIEF.md`, gekozen door Max en gebouwd door vijf agents tegelijk.

- **Snoepje** (vanaf level 2, bij Actie): tik op een dier of sleep naar een dier. Een stukje van zijn eigen voer vliegt in een boogje naartoe; het dier springt en vangt het (zeedieren springen uit het water), smult en krijgt een hartje. Minder honger en een poosje extra blij. Gratis, maar per dier één keer per minuut. Een ziek dier eet het niet (`care.ts`).
- **Tuinslang** (vanaf level 20, bij Actie en als snelknop rechtsboven): houd je vinger op een dier. Het staat stil onder de straal en schudt zich daarna droog met spetters en sterretjes. Dieren worden langzaam stoffig (je ziet het aan vlekken in hun vacht, zie 'Vuil op de vacht' verderop; sinds 27 november elk dier in zijn eigen tempo, zie 'Vies worden en wassen' verderop). Regen spoelt het stof er langzaam af. Een heel stoffig dier wil gewassen worden: de wens 'schoon' is dan niet vervuld (plaatje: het dier met de slang, en de verzorger zegt het), maar het wordt er nooit voor opgehaald. Wassen maakt het schoon en een poosje extra blij. Een modderliefhebber rolt daarna gewoon weer in de modder, en de olifant spuit terug.
- **Kinderen helpen** (`kids.ts`): zwaaien in het menu van een gast (de gast zwaait terug en een kind springt); een gevallen ijsje (vanaf level 13, tik op het bordje boven het huilende kind en het krijgt een nieuw); een muntje geven aan een kind zonder geld (vanaf level 14, het tekent bij het weggaan een hartje in het gastenboek); een wegvliegende ballon terugvangen (vanaf level 23, tik hem binnen zes tellen aan). Elk hooguit eens per paar minuten.
- **De weg wijzen**: sleep met het handje vanaf een gast die de weg kwijt is. Een stippellijn volgt je vinger; een roze ring met hartje boven het verblijf met zijn lievelingsdier. Laat je los, dan loopt hij erheen.
- **Raad het lievelingsdier** (vanaf level 7): een kaartje met drie hints (een kleur, het aantal poten en het geluid) en drie dieren uit het park om uit te kiezen. Goed: een munt en de gast loopt meteen naar zijn dier.
- **Optocht** (vanaf level 14): de trommel in het overzicht van je park (tik op de poort) laat een clown een rondje over de paden lopen; kinderen in de buurt lopen springend en zwaaiend mee, grote mensen klappen. Daarna rust de clown tweeënhalve minuut uit.
- **Schminktent** (vanaf level 18, bij Winkels, 12 munten): kinderen krijgen er zin in en dragen daarna een tijger-, poezen-, vlinder- of pandagezicht. Tik op de tent om het volgende gezicht te kiezen. (Sinds 1 december 2026 kies je er hooguit drie en blijft die keuze staan: zie 'De schminktent: drie gezichten kiezen'.)
- **Bladeren harken** (in de herfst, vanaf level 17): onder bomen vallen blaadjes. Met de hark (bij Actie) veeg je ze op een hoop; is die groot, dan springt er een kind in. Harken geeft een munt; blaadjes op het pad tellen als rommel voor de sterren (`parkplay.ts`).
- **Sneeuwpop bouwen** (in de winter): met Sneeuw (bij Actie) rol je een sneeuwbal over het besneeuwde gras; drie tikken en het is een sneeuwpop met een sjaal. Kinderen komen kijken en gooien een sneeuwballetje. Na de winter smelt hij.
- **Lampjes aan en uit** (vanaf level 15, 's nachts): tik op een lamp en hij gaat uit of aan, met een plopje. Zet je er snel een paar weer aan, of tik op de grote lamp boven de ingang, dan gaat er een golfje kleuren langs alle lampen. Elke avond gaan alle lampen vanzelf aan.
- **Avondfeest** (`party.ts`): na 20, 30, 40 en 50 gehaalde levels is de eerstvolgende avond een feestavond (niet elke avond). 's Ochtends zegt de directeur het; om acht uur staat er een gong bij de ingang. Tik erop (of wacht tot negen uur): alle lampen gloeien in kleuren, er klinkt muziek, gasten lopen een rondje en dansen, de dieren komen naar het hek en doen hun kunstje, en aan het eind komen er zachte plopjes confetti. De klok loopt dan half zo snel, zodat iedereen blijft tot het feest voorbij is. Daarna 10 munten en iedereen gaat naar huis.

### Rondlopen als bezoeker

Vanaf het level met paden staat er een knop met een lopend kindje. Daarmee zak je in 1,3 tel naar ooghoogte van een kind, op het pad in het midden van je beeld (anders bij de ingang). Met dezelfde knop of Escape vlieg je terug naar precies waar je was (`walk.ts`, `walkmode.ts`).

- **Lopen:** pijltjes of WASD (links en rechts draaien, Shift erbij om opzij te stappen), rondkijken door te slepen; op een tablet een grote ronde knop linksonder. Rustig tempo, een zacht knikkend hoofd en voetstapjes (`walk.step`).
- **Niet door** hekken, verblijven, water, gebouwen, kramen, versieringen, bomen en rotsen; tegen een muur glijd je erlangs.
- **Kijken en aantikken:** een stipje in het midden. Kijk je binnen 5 tegels naar een dier, gast of kraam, dan wordt het stipje geel en zie je de naam. Tik (of Spatie/E): een dier laat zich horen, komt naar het hek en doet het kunstje van zijn soort, met een hartje; een gast zwaait terug en een kind springt.
- **Een verblijf in** (29 november): door een poort (of het hekje van de kinderboerderij) loop je een verblijf in en sta je tussen de dieren. Een gewoon hek, water, voerbakken en slaapplekken houden je tegen (`walkGround` in `game.ts`).
- **Een dier aantikken** (29 november): het komt naar je toe en doet elke keer iets anders, nooit twee keer hetzelfde achter elkaar: dansen, springend ronddraaien, een salto, rondjes rennen, heupwiegen, dood spelen (en daarna blij opspringen), springen, een draaisprong, een rondje om de eigen as, rollen, buigen, steigeren, op de achterpoten zwaaien, zich uitrekken, zich uitschudden, of het kunstje van zijn soort. In het water: uit het water springen, klappen met de vinnen, draaien of een salto (`poked`, `POKE_LAND` en `POKE_WATER` in `animal.ts`). Je ziet een hartje en een sterretje.
- **Overal iets mee doen** (29 november, avond):
  - **Pof-wolkje:** tik je een dier of gast aan, dan zie je een licht wolkje met gele sterretjes (`poof` in `view.ts`), zodat je weet dat je hebt geklikt.
  - **Gasten:** een gast blijft staan, kijkt je aan en doet elke keer iets anders, met een zinnetje erboven: dansen, springen, een pirouette, lachen, een high five, klappen, buigen, met twee handen zwaaien, een selfie, duim omhoog, spierballen of kletsen (`Guest.poked` en `posePoke` in `people.ts`). In een rolstoel of achter de kinderwagen alleen dingen met de armen.
  - **Bankje:** tik erop en je gaat zitten, met je ogen op zithoogte; opstaan met de knop onderin, en dan sta je weer waar je stond (`walkBench`).
  - **Wc:** je loopt naar de deur, het wordt even donker, je hoort plassen en doortrekken, en je stapt opgelucht naar buiten (`walkToilet`).
  - **Restaurant:** zoals al gebouwd: aan tafel, en je krijgt iets te eten.
  - **Fontein:** een muntje erin, een plons en een wens (`walkWish`). **Bloemen:** ruiken (`walkSmell`). **Prullenbak:** gooi weg wat je vasthoudt (`walkToss`; alleen aan te tikken als je iets vasthoudt).
  - **Voeren en opruimen:** een voerbak vul je met het voer dat de dieren daar het meest lusten (`walkFeed`), en een poepje of afval ruim je op met een tik, ook over het hek heen.
  - **Spelen met een dier:** na een kunstje staat er 'Speel met mij!' in het wolkje; nog een tik en er begint een spelletje, elke keer een ander (zie 'Spelen met een dier in de loopstand').
- Tijdens het lopen verdwijnen de bouwknoppen; munten, sterren en de klok blijven. Dag en nacht, regen en sneeuw lopen gewoon door.
- **Kopen bij een kraam:** tik op een kraam en je krijgt iets van wat hij verkoopt (verkoopt hij meer dingen, dan kies je met grote plaatjes). Het kost 1 munt; zonder munten krijg je het toch. Je houdt het rechtsonder in beeld vast en het wiebelt mee met je stappen. Eten en drinken ga je vanzelf, hapje voor hapje (zie de ronde van 27 november); tik op het scherm (als je nergens naar kijkt) of Spatie om het meteen te gebruiken: drie hapjes of slokjes, een hoedje opzetten (je ziet de rand bovenin en een hoedje bij je munten), aan de ballon trekken, de knuffel knuffelen, of je schmink zien. De wc spoelt door. Wat je vasthoudt wordt altijd vooraan getekend (`held.ts`, `walkhand.ts`).

**Knoppen en kas** (26 november): rechtsboven één rij, iets kleiner: draaien, draaien, rondlopen, geluid, huis. Daaronder de kas: sterren, munten, klok, gasten, seizoen en weer. Het snoepje en de tuinslang staan gewoon bij Actie.

**Het overzicht van je park** (tik op de poort bij de ingang, `openPark`, `parkstats.ts`): hang je met het handje boven de poort, dan krijgt hij dezelfde witte rand als een kraam. bovenin sterren, gasten, blije dieren en munten. Daaronder grote knoppen: de optocht (de trommel; grijs met een rondlopende schaduw als de clown nog uitrust) en het gastenboek. Daaronder vakjes met cijfers: een grafiekje van het aantal gasten en van de verdiende munten (een meting om de 20 tellen, de laatste 8 minuten), wat er dit level verkocht is met de prijs per stuk (1 munt), de lievelingsdieren van de gasten in het park, en hoeveel gasten blij, gewoon of niet blij zijn.

**Snurken** ('s nachts): de slapende dieren die je kunt horen snurken om de paar tellen, een groot dier diep (`snore.big`) en een klein dier piepend (`snore.small`), elk in drie versies (`SNORE` in `game.ts`).

### Het logo van SMJ Games

SMJ staat voor **Super Magical Journeys**. De drie letters zijn figuurtjes: een oranje S met een cape, een paarse harige M met een toverstaf en een groene J met een safarihoed. De plaatjes zijn losgeknipt van hun witte achtergrond (`tools/logo/knip.py` met Blender, bron in `tools/logo/bron/`, uitkomst in `games/zoo/public/logo/`).

- **Laadscherm:** na het kiezen van een park ploppen de letters er snel een voor een in als drilpudding (ze staan dicht tegen elkaar aan, de J een stukje voor de M, en stuiteren daarna om de beurt rustig na, met belletjes erachter), met de woorden Super Magical Journeys als één regel in het midden eronder en een kort magisch deuntje (`logo.jingle`). Het scherm blijft minstens 2,6 tellen staan en vervaagt dan.
- **Beginscherm:** dezelfde letters klein boven "Dierentuin", zonder geluid.

### Mooier licht en kleur (26 november)

Zonder dat het spel trager wordt (geen extra beeldbewerking, alles één keer berekend of in één tekenbeurt):

- **Tone mapping** (`NeutralToneMapping`, belichting 1,1): felle plekken lopen zacht af in plaats van hard wit, de kleuren blijven vrolijk.
- **Licht per uur** (`daylight.ts`): 's ochtends zacht warm oranje, 's middags helder wit, 's avonds goud, in de schemering en 's nachts koel blauw. Herfst iets warmer, winter iets koeler. Voor de nacht in het spel zit is het altijd 13 uur.
- **Lucht met een verloop** (`sky.ts`): dieper blauw bovenin naar een lichte horizon in de kleur van het uur, met zeven zachte wolkjes die langzaam rond drijven (vooral te zien bij het rondlopen).
- **Waas aan de horizon**: het park blijft scherp, alles ver buiten het park vervaagt naar de kleur van de horizon.
- **Schaduw in de kleuren** (`shade.ts`): onderkanten, buiken en poten van dieren, poppetjes, kramen, speeltoestellen en bomen zijn iets donkerder. Eén keer berekend per model; ogen en de kop blijven licht.
- **Schaduwvlekjes** (`blobs.ts`): een zacht rond vlekje onder elk dier, elke gast en elke werker (niet in het water, de kabelbaan of het treintje; 's nachts lichter).

Vergelijken in de browser: `__zoo.view.setLook(false)` (oud licht, lucht en waas), `__zoo.blobs.on = false`, en `localStorage.zooNoShade = '1'` met herladen.

## De ronde van 27 november 2026 (eenentwintig verbeterpunten van Max)

Max speelde het spel en kwam met een lijst van eenentwintig punten. Hieronder per onderwerp wat er veranderd is. Nalopen kan zonder venster met `tools/playtest/kijk.mjs` (het spel openen in een onzichtbare browser, een park klaarzetten en foto's maken).

### Vies worden en wassen

Het waren steeds dezelfde dieren die vies werden, vooral de varkens. Dat kwam door vier dingen samen: het stof werd niet bewaard (na het laden begon iedereen op nul), een dier dat in de modder rolde kreeg er per tel veel stof bij, na het wassen ging het meteen weer rollen, en elke regenbui waste alle andere dieren helemaal schoon. Nu (`care.ts`):

- **Elk dier zijn eigen tempo:** gemiddeld is een dier in een kwartier stoffig, maar het ene 0,55 en het andere 1,6 keer zo snel (`DUST.pace`, `dustPace`). Het tempo en het stof worden bewaard.
- **Rollen in de modder** geeft alleen moddervlekken op poten, buik en flanken die na vier minuten weer weg zijn (`MUDDY`); gewassen hoeft het dier daar niet voor te worden.
- **Regen** spoelt nog maar langzaam: pas na vijf minuten regen zou een dier schoon zijn (`DUST.rain`).
- **Niet te veel tegelijk:** er zijn hooguit twee dieren tegelijk vies, en één erbij per twaalf dieren in het park, nooit meer dan zes (`DIRTY`). Tussen twee dieren die vies worden zit minstens twee minuten, en wie er aan de beurt is wordt geloot uit de dieren die stoffig genoeg zijn. In een proef met 20 dieren van vijf soorten (veertig minuten, waarbij een vies dier na een minuut gewassen werd) werden 6 geiten, 3 koeien, 3 schapen, 3 varkens en 3 paarden vies; eerst waren dat bijna alleen varkens.
- **Het plaatje:** het kopje van het dier zelf met moddervlekken, stanklijntjes en twee vliegjes eroverheen (`dirt` en `stacked` in `icons.ts`), in het wolkje boven het dier en in zijn menu. De tuinslang alleen was niet duidelijk genoeg.
- **Schoonmakers** wassen een dier dat anderhalve minuut vies is zelf (`WASH_AFTER`), en de meter 'schoon' van het park telt de vachten mee.

### Lampen en vlaggen op hoeken en randen

- **De rode punten:** een lantaarn, lamp, lichtjes of vlag (`POLE_DECOR`) zet je op de hoek van een tegel of midden op een rand (`Spot` in `grid.ts`: 'h', 'v' of 'c' voor een hoek), ook precies op een hek of op de hoekpaal van een verblijf. Het voorbeeld klikt naar het dichtstbijzijnde punt. Bankjes, afvalbakken, bloembakken, heggen en borden blijven midden op een rand.
- **Op een hek** staat de paal op het hek (`FENCE_TOP` per soort hek); slingers hangen in stappen van een halve tegel.
- **In de loopstand** is zo'n paal nog maar een dun blokje (`POLE_HALF`), en hij staat nooit meer midden op het pad: je loopt er gewoon langs. Lampen uit een ouder spel blijven staan waar ze stonden.
- **Weghalen:** de gum pakt eerst het losse ding dat het dichtst bij je vinger staat (binnen een derde tegel, `ERASE_REACH`): de lamp, de vlag, de afvalbak of het bankje. Pas als er niets los staat, gaat het hek weg.

### Poorten

- **Een poort houdt het materiaal van zijn hek:** hout, steen, net of glas (`gateStyle` in `view.ts` kijkt naar de hekken ernaast, en anders naar de soort verblijf). Eerst werd een poort in een glazen verblijf grijs steen.
- **In het aquarium** is de poort een glazen deur in een lijst, met aan de buitenkant een trapje omhoog naar een bordes (`STAIR_GEO`, `stairSide`).

### De melding "host busy hats"

Voor de drukte bij een kraam bestond niet voor elke soort kraam een zin. Nu is er een zin voor elke soort (`host.busy.*`) en een algemene zin voor wat er later nog bijkomt (`host.busy.any`). Een test (`lines.test.ts`) loopt alle zinnen na: elke sleutel moet in het Nederlands en het Engels bestaan.

### Speelgoed: een lijstje per soort

Dieren vroegen lang om hetzelfde ding, terwijl er veel meer te kiezen was. Nu heeft elke soort een lijstje van dingen die hij leuk vindt, het liefste eerst (`TOY_LIKES` in `data.ts`): bijna altijd vier of vijf, bij de zeedieren een of twee.

- **Hoeveel:** het begint met één ding. Heb je drie of meer dingen van hun lijstje vrijgespeeld, dan willen ze er twee; bij vijf of meer drie. Een groep van vier of meer wil er nog een bij. Nooit meer dan er past: één ding per vijf tegels van het verblijf, en hooguit vier (`TOY_KEY`, `toyNeed`). Twee dezelfde dingen tellen als één.
- **Welk:** het maakt niet uit welke dingen van het lijstje er staan. De verzorger vraagt eerst om het liefste ding, en daarna om 'nog iets anders om mee te spelen' (`alert.fun.more`).
- **Zien wat een dier leuk vindt:** in het menu van een dier staat een rij met alles van zijn lijstje (wat er al staat is groen aangevinkt). Kies je bij Speelgoed een ding, dan staat er een hartje op de knoppen die de dieren in je park nog missen, verschijnt er boven de balk een strookje met de kopjes van de soorten die dat ding leuk vinden, en krijgt elk dier in het verblijf waar je boven hangt een gezichtje: blij (dit wil ik nog), gewoon (leuk, maar ik heb al genoeg) of een streepje (niets voor mij). Bij Natuur werkt het gezichtje net zo (`toyVerdict`, `propVerdict`, `showFaces`).
- **Een ouder spel:** dieren zijn daar eerst niet blij tot er genoeg afwisseling staat; de verzorger zegt het één keer (`say.keys.new`). Een dier wordt er nooit voor opgehaald.

### Natuur: een eigen smaak per soort

Bomen, planten en stenen in een verblijf werden bijna niet gebruikt en elk dier op dezelfde grond wilde hetzelfde. Nu:

- **Smaak per soort** in vier standen per soort natuur (liever niet, een beetje, flink wat, veel): de grond waar het dier van houdt geeft het begin (`WILD_BASE`) en de soort wijkt daarvan af (`WILD_TASTE`). Een giraf wil veel bomen, een konijn en een koe veel planten, een kameel veel stenen en geen groen, een pinguïn alleen stenen.
- **Naar de grootte van het verblijf:** elke stand is een aantal stuks per tegel land, van minstens tot hooguit (`WILD_LEVEL`, `wildRange`). De standen overlappen een stukje, zodat vriendjes met een andere smaak samen kunnen wonen (een test loopt alle paren van `PALS` na).
- **De dieren gebruiken het:** een blij dier loopt af en toe naar een boom en schurkt ertegen, snuffelt en knabbelt aan een plant (die wiebelt), of gaat op een steen staan uitkijken (`goWild` in `animal.ts`).
- **Een ouder spel:** de tuinman past het groen en de stenen in elk verblijf één keer gratis aan de nieuwe smaak aan (`tuneWild`).

### Wat een dier het eerst wil

Elk dier liet zijn wensen in dezelfde volgorde zien: eerst eten, dan de slaapplek, dan de grond, dan spelen. Vanaf de savanne (level 11, `FEATURE.moods`) kiest elk dier zelf wat het vandaag het belangrijkst vindt: het heeft een eigen getal (`seed`, wordt bewaard) en schudt elke dag in het spel zijn lijstje opnieuw (`wishOrder`). Ziek zijn, een open hek en bang zijn gaan altijd voor. Twee dieren in hetzelfde verblijf vragen dus niet meer om hetzelfde, en het menu van een dier laat zijn wensen in zijn eigen volgorde zien. Op de boerderij blijft de volgorde vast, zodat de eerste levels uitleggen wat een dier nodig heeft.

### Gevarieerdere levels

Zie de tabel bij Levels. Nieuw zijn vier soorten doelen (`levels.ts`): twee vriendjes samen blij in één verblijf (`together`), een jong bij een bepaalde soort (`young`), zoveel soorten speelgoed in je verblijven (`toys`) en zoveel blije dieren uit één wereld (`happyworld`). Het aantal blije dieren van de nieuwe soort wisselt van twee tot vijf en volgt de groepsgrootte van de soort.

### Tijd

De dag duurt zeven en een halve minuut in plaats van tien, zodat de nacht vaker langskomt (`DAY_SECONDS`). Een seizoen duurt drie dagen in plaats van één (`SEASON_DAYS`).

Een kortere dag betekent ook minder uren met gasten, en afval komt alleen van gasten die iets gekocht hebben. Vraagt een level om afval op te rapen, dan gaat het daarom nu sneller: de gasten krijgen drie keer zo snel trek in eten, drinken en ijs (`craving` in `game.ts`, net als bij een level dat om verkopen vraagt), ook een ballon, hoedje of knuffel geeft een papiertje, en driekwart van de gasten laat het vallen in plaats van bijna de helft (`SLOPPY` in `people.ts`). Zonder die aanpassing wachtte de proefspeler-als-kind bij level 46 soms langer dan een kwartier op tien stukjes afval: na een nacht duurt het lang voor de gasten weer trek hebben.

### De dierenshow

- **Meer sterren:** naast dolfijnen, orka's en zeehonden geven nu ook olifanten, apen, papegaaien, pinguïns en otters een show (`SHOW_STARS`). De tribune mag tegen elk soort hek staan; een bak van glas gaat voor.
- **Een trainer** staat op een rond podium aan de kant van het verblijf (`showtime.ts`), zolang het park open is en er dieren voor een show zijn. Bij de bel zwaait hij naar het publiek; bij elk kunstje geeft hij een sein (armen omhoog, wijzen, een hapje gooien, buigen).
- **Een programma** van tien kunstjes in 28 tellen (`SHOW_ROUTINE`): allemaal springen, één dier een rondje, één dier met het speelgoed (de hoepel, de bal of iets van zijn lijstje), klappen of het eigen kunstje van de soort (de olifant spuit, de aap springt en zwaait), een hapje vangen dat de trainer gooit, nog een rondje, een solosprong, nog een hapje, buigen, en een finale waarin iedereen springt met confetti. Wie niet aan de beurt is, kijkt naar het publiek.
- **Na afloop** buigt de trainer en juichen de gasten.

### De loopstand

- **Eten en drinken gaat vanzelf en je ziet het:** wat je koopt, eet of drink je vanzelf op, hapje voor hapje (het eerste na ruim een tel, daarna om de drie en een halve tel; tikken mag ook nog). Je hand gaat naar je mond, je hapt twee keer met kruimels, likt aan het ijsje of kantelt het bekertje naar je toe, je hoofd knikt mee en je kauwt nog even na. Een hoed zet je vanzelf op (`held.ts`: `eatPose`, `usesItself`).
- **Ergens in gaan zitten:** tik een tribune of attractie aan en je zit erin; je ogen volgen de stoel (`WalkSeat` in `walkmode.ts`). Rondkijken kan nog steeds. Uitstappen doe je met de ronde knop onderin (een deur met een pijl), door even vooruit of achteruit te duwen, of door terug naar boven te gaan.
- **Naar de show kijken:** op de tribune zit je op het bovenste bankje, met je gezicht naar het verblijf. Is er geen show bezig, dan begint er zo een (als de dieren kunnen).
- **Het treintje:** tik een halte aan. Je wacht op het pad bij de halte tot de trein er stilstaat (een klokje laat zien dat hij nog komt), stapt in en rijdt mee zolang je wilt; je zit iets hoger dan de gasten, zodat je over het dak van de locomotief kijkt. Uitstappen zet je bij de halte waar de trein het dichtst bij is (`Train.walkerOn`, `seatPos`, `nearestStation`).
- **De kabelbaan:** tik een huisje aan. Je neemt het eerste vrije stoeltje dat langs het wiel komt, zweeft naar het andere huisje en stapt daar vanzelf uit (`CableCar.walker`). Is de kabelbaan dicht of rijdt er geen trein, dan zie je een kruisje.
- **Attracties en speeltoestellen:** tik er een aan en je maakt hetzelfde bezoek als een gast, door je eigen ogen (`Game.walkVisit`, met `planVisit` en `visitPose` uit `rides.ts`): de trap van de glijbaan op en naar beneden, schommelen, wippen, de wipkip, springen op de trampoline, de trap van de uitkijktoren op, een rondje op een paard van de draaimolen, in een botsauto en in een bakje van het reuzenrad tot ruim zeven tegels boven het park. Je zitje is bezet voor de gasten en het toestel gaat voor jou ook voluit (`GuestManager.walker`). Draait de draaimolen al, rijden de botsauto's of zit alles vol, dan wacht je waar je staat op je beurt (een klokje). Na afloop sta je weer waar je instapte. In het restaurant ga je aan een tafel op het terras zitten en krijg je daar iets te eten of te drinken (één munt), dat je vanzelf opeet. Bij de fontein valt niets in te stappen.

### De kabelbaan: alle kanten op, met tussenpalen

De kabel hoeft niet meer langs het raster en mag zo lang worden als je wilt (`cable.ts`).

- **Een rij punten:** een kabelbaan is een huisje, één of meer tussenpalen en weer een huisje (sinds 28 november hoort er altijd minstens één paal tussen; kabels zonder paal uit een ouder spel blijven hangen). Elk stuk is hooguit 14 tegels; twee palen staan minstens 2 tegels uit elkaar en een paal minstens 4 tegels van een huisje (de kabel moet eerst omhoog). Bij een paal of tussenstation draait de kabel hooguit 100 graden. De totale lengte is vrij; er hangen hooguit 24 stoeltjes aan een kabel.
- **Bouwen:** zet het eerste huisje. Zodra er een huisje staat, staat naast Kabelbaan de knop Tussenpaal (3 munten; de bouwer legt hem één keer uit), en na een huisje dat op zijn maatje wacht staat die knop meteen aan. Zet je het tweede huisje zonder paal ertussen, dan past het nergens: de bouwer zegt dat er eerst een paal moet komen (`say.cable.needpole`) en zet de knop Tussenpaal aan. De paal komt midden op de tegel onder je vinger en de knop blijft aan. Je ziet een lijn vanaf het laatste punt naar je vinger: groen als het past, rood als het niet past. Palen in aanbouw staan er al, met een geel stippellijntje vanaf het huisje. Het eindhuisje maakt de kabel af. Een eerste paal binnen bereik van een eindhuisje maakt daar een tussenstation van; een nieuw huisje zonder paal begint een eigen kabelbaan.
- **Waar een paal mag:** net als een lantaarn langs het pad: op een tegel naast een pad (ook schuin ernaast), niet op het pad zelf en nooit in een verblijf. Ook niet op een tegel waar iets staat, niet in het water, niet onder een boom of op een rots en niet in de ingang. Op de tegel van een paal mag daarna niets anders. Zet je hem toch in een verblijf of ver van een pad, dan zegt de bouwer dat (`say.cable.path`). Palen die al in een verblijf stonden (uit een ouder spel), blijven staan.
- **Het beeld:** bij een tussenpaal gaat elke kabel met een boog om een eigen liggend rood wiel; de stoeltjes hangen er naar buiten. Er komen geen palen meer vanzelf onder de kabel (tot 28 november stonden ze er wel, ook midden op paden): alleen de tussenpalen die je zelf neerzet staan er. Een huisje laat de hoekpaal weg waar de stoeltjes schuin naar buiten gaan.
- **Weghalen:** de gum op een paal haalt alleen die paal weg als de kabel dan nog klopt (anders een kruisje, en de bouwer zegt waarom). De laatste paal van een kabel die af is, blijft staan. Een huisje weghalen haalt zijn kabels en hun palen weg; van elke paal krijg je 1 munt terug.
- **Bewaren:** naast `link` en `link2` van een huisje staan nu `via` en `via2`: de tegels van de palen ten opzichte van het huisje dat de kabel begon.
- **Nog niet:** een paal invoegen in een kabel die af is, of twee bestaande huisjes alsnog verbinden. Kabels houden geen rekening met hoge dingen (een toren, het reuzenrad) of met elkaar.

### Het treintje rijdt over rails

- **Rails** zijn een nieuwe grondsoort bij Grond, tussen de paden, vanaf het level van de treinhalte (level 28). Je sleept ze zoals een pad en ze zijn gratis. Rails mogen niet in een verblijf, in het water, op een brug of waar iets staat, en op rails kun je niets bouwen of neerzetten; waar het niet kan, kleurt de tegel rood. De gum haalt een stuk spoor weg.
- **Het spoor sluit vanzelf aan** (`rails.ts`, met tests): recht, bocht, wissel, kruising (twee rechte sporen over elkaar; afslaan kan daar niet, zodat een acht werkt) en een eindje met een rood-wit stootblok. Een hek of poort dwars over het spoor breekt het.
- **Een overweg komt vanzelf:** rails over een pad, of een pad over rails, wordt een overweg. Het pad houdt zijn eigen soort (kiezels, klinkers, marmer). Er liggen planken tussen de rails, en aan elke kant waar het pad erop komt staat een paal met een andreaskruis, twee rode lampen en een rood-witte spoorboom. Gum je het spoor weg, dan ligt het oude pad er weer.
- **Spoorbomen:** 3,5 tegel voor de trein uit, en vlak voor het vertrek uit een halte, gaat de overweg dicht: de bomen zakken, de lampen knipperen om de beurt en de bel rinkelt. Gasten, werkers en de clown van de optocht wachten voor de boom; wie al op de overweg loopt, loopt eerst door. Na de laatste wagon gaan de bomen omhoog. Niemand blijft op een overweg staan (geen kijkplek, geen rij, geen feestje, geen zoekende gast).
- **Treinen:** elk spoor (alles wat aan elkaar vastzit) met minstens één halte ertegenaan krijgt één treintje, hooguit drie in het park, elk met eigen kleuren. Een rondje rijdt hij steeds rond; een lijn heen en weer, met een locomotief aan beide kanten. De route gaat langs de meeste haltes; zijtakken daarbuiten slaat hij over (een wissel neemt hij nooit zelf). Op een kort spoor rijdt een kortere trein: hooguit drie wagons met elk drie plekken; het kleinste rondje is 2 bij 2 tegels, de kortste lijn 5 tegels.
- **Rijden:** de trein trekt rustig op, remt af voor een halte en volgt de bochten. Hij stopt met het midden van de wagons voor de halte, en als het kan niet op een overweg. Draaiende wielen, stoomwolkjes, een koplamp die 's avonds licht geeft.
- **Haltes:** een halte werkt als er rails tegen een van zijn kanten liggen en er een pad bij ligt; hij draait zijn perron vanzelf naar het spoor. Zonder spoor hangt er een bordje met rails en een kruisje boven, en legt de bouwer het één keer uit. Gasten wachten op het perron, stappen in en bij de volgende halte waar ze het pad op kunnen weer uit; met één halte maken ze een ritje en stappen ze bij dezelfde halte uit.
- **'s Nachts** (0 tot 7 uur, als het park dicht is) slaapt de trein bij de halte waar hij aankomt: geen stoom, de koplamp uit, de overwegen open. Een trein die je 's nachts aanlegt, rijdt eerst nog naar de volgende halte.
- **Een ouder spel** met haltes maar zonder rails: er rijdt geen trein, de haltes krijgen het bordje en de bouwer zegt één keer dat het treintje nu over rails rijdt (`say.train.old`). Opslaan: twee nieuwe grondsoorten achteraan in `TERRAINS` en een veld `cross` (het soort pad onder elke overweg).
- **Nog niet af of zwak:** de bel van de overweg en het geratel bij het vertrek zijn bestaande geluiden van de weg buiten het park (de fietsbel, langzamer, en een auto); een eigen bel en treingeluid zijn nog te maken. Een vierde spoor krijgt geen trein, zonder uitleg waarom. Haal je de tegel onder de trein weg, dan springt hij naar zijn eerste halte. Rails kunnen in een verblijf terechtkomen als je er later een hek omheen zet. Ontsnapte dieren en de loper in de loopstand letten niet op de trein. Een slapende trein laat geen zzz zien.

### Attracties in allerlei maten

Alle attracties en speeltoestellen zijn opnieuw gemodelleerd, en bijna geen is nog 2 bij 2. De maten, de zitjes en het hele bezoek van een gast (lopen, wachten, instappen, het ritje, uitstappen) staan in `rides.ts`, met tests; het beeld en de gasten rekenen met dezelfde getallen, dus de gasten zitten er precies op.

| Wat | Maat | Prijs | Wat je ziet |
|---|---|---|---|
| Reuzenrad | 8 bij 2 | 90 | Een rad met een straal van 3,4 tegels (de top bijna acht tegels hoog), twaalf bakjes voor twee die rechtop blijven en licht slingeren, een perron met een trapje, een kaartjeshuisje en lampjes die rondlopen. Het draait altijd door; een gast wacht tot zijn bakje onderin is, maakt één rondje en stapt weer uit. |
| Botsauto's | 4 bij 3 | 50 | Een hal met een glazen dak en zes auto's die echt sturen, botsen en terugstuiten. In ritjes: vijf en een halve tel stilstaan om in te stappen, dan elf tellen rijden; bij een harde klap springt er een vonk van de spriet. |
| Draaimolen | 3 bij 3 | 60 | Negen paarden in twee ringen gaan op en neer onder een groot gestreept dak met looplicht. In ritjes: vijf tellen stilstaan om in te stappen, dan ruim elf tellen draaien; wie komt terwijl hij draait, wacht in de rij. |
| Fontein | 3 bij 3 | 30 | Een groot bassin met twee schalen, acht stralen in een kring en één in het midden, in een waterballet van 24 tellen; 's nachts gloeit er een lampje onder elke straal. Acht gasten staan eromheen te kijken. |
| Restaurant | 3 bij 2 | 30 | Een keuken met een kok achter het luik en een terras met vier tafels, parasols en lantaarns (acht gasten tegelijk). |
| Uitkijktoren | 2 bij 2 | 25 | 2,7 tegels hoog, met een trap die je ziet: vier stukken langs de vier kanten. Gasten klimmen echt naar boven (vijf plekken aan het hek), kijken rond en lopen weer naar beneden. |
| Glijbaan | 2 bij 3 | 6 | Een torentje met een dak, een trap met leuningen en een lange gele baan. |
| Schommel | 2 bij 1 | 5 | Twee zitjes die los van elkaar zwaaien. |
| Wipwap | 2 bij 1 | 4 | Een plank met zitjes en handvatten. |
| Wipkip | 1 bij 1 | 3 | Een kip, een paardje of een kikker op een veer (welke hangt af van de plek). |
| Trampoline | 2 bij 2 | 8 | Je klimt erop langs een trapje. |
| Klimkasteel | 10 bij 3 | 20 | Vier torentjes met gekleurde daken, een wiebelbrug, een kruiptunnel, een evenwichtsbalk, een klimnet en een glijbaan (zie 'Het klimkasteel'). |

De wc en de schuilhut zijn niet veranderd (2 bij 2). Leeg bewegen de toestellen een beetje, met gasten flink; 's nachts gloeien de lampjes, en het rad en de toren hebben een eigen gloed in de hoogte.

- **Plaatsen:** een gebouw mag elke maat hebben (`SHOP_SIZE` is de breedte langs de voorkant, `SHOP_DEEP` de diepte) en draait met de draaiknop mee (`shopSpan`); een niet-vierkant gebouw draait uit zichzelf alleen een halve slag. Het past niet over een hek, bankje of paal op een rand binnen zijn blok. Op een hoog toestel kun je ook tikken waar het boven zijn eigen tegels uitsteekt (het rad zelf).
- **Instappen:** gasten stappen kort na elkaar in en uit. Ligt het pad opzij of achter een groot toestel, dan lopen ze buitenom naar de ingang.
- **Een ouder spel** (het opslagbestand is nu versie 5): een gebouw dat een andere maat kreeg, zoekt bij het laden de dichtstbijzijnde plek waar het past, het liefst aan het pad en met de voorkant ernaartoe: hooguit acht tegels verderop, of vier als die plek los van het pad ligt. Lukt dat niet, dan krijg je de volle prijs terug en zegt de bouwer één keer dat je het opnieuw kunt neerzetten (`say.rides.bigger`). Wat niet in de kas van 99 past, komt terug doordat de gasten een poos vaker kopen.
- **Nog niet af of zwak:** de stand van een toestel wordt niet bewaard (na het laden begint elk toestel in rust). Bij een volle draaimolen of botsautohal is het bij de ingang nog druk als de ene groep eraf gaat en de volgende erop. Gasten wijken niet voor elkaar uit op de vloer en op de trap van de toren. Wie haast heeft, loopt twee keer zo snel met gewone stapjes. De plaatjes op de knoppen zijn nog de oude tekeningen.

### Puzzeltjes met plaatjes

De puzzeltjes bij de evenementen waren vooral cijfers. Nu zijn er dertien soorten (sinds 29 november negentien, zie verderop), bijna allemaal met plaatjes (`minigame.ts`, `miniask.ts`):

- **Nieuw:** tellen (tik de dingen aan om mee te tellen), waar zijn de meeste, memory, wat hoort er niet bij, wat komt er daarna, van welk dier is deze schaduw, wat eet dit dier, wie slaapt hier, en welk dier maakt dit geluid.
- **Vernieuwd:** een som staat er nu met stapeltjes dingen die je kunt tellen (appels, munten, kisten, dieren uit het park), en op volgorde zetten gaat met groepjes plaatjes.
- **Afwisseling:** elk evenement en elke vraag van de klas kiest uit een paar puzzeltjes die erbij passen, en loopt die eerst allemaal langs voor er een terugkomt. De klas kan nu ook een dierenquiz of een spelletje vragen.
- Uitproberen kan los van het spel op `minispel.html`.

### De dokter: zeven spelletjes

Een ziek dier beter maken is nu een bezoek van twee of drie kleine spelletjes, elke keer andere (`vetgame.ts`, `vetplan.ts`): koorts meten (je vinger op het dier houden tot de thermometer vol is), pleisters plakken op de zere plekken, het hart zoeken met de stethoscoop (hoe dichterbij, hoe harder het klopt), een doorn eruit trekken, de lepel kiezen met de kleur van het flesje, vieze plekjes wegvegen met een watje, en tanden poetsen. De patiënt is het plaatje van het dier zelf: grijs en sip, na elk spelletje met meer kleur, en aan het eind springt het op tussen de hartjes. Fout gaan kan niet; een handje doet voor wat je moet doen. Wegklikken laat het dier ziek. De dierenarts (personeel) maakt een dier nog steeds zonder spelletje beter.

### Hekken maken met een spelletje

- **Elk soort hek slijt nu:** naast hout ook het witte hekje, de stenen muur, het hoge net en het glas, elk in drie fases met een eigen uiterlijk (latjes die omvallen; scheuren en dan stenen eruit; een net dat doorhangt en dan scheurt; een barst die groeit tot een gat, met druppels als er water achter staat). Het tempo is hetzelfde gebleven: hooguit vier tegelijk, ongeveer één stap per minuut, alleen om verblijven met dieren (`wear.ts`). Poorten en de kijkruit slijten niet.
- **Maken:** een tik met de hamer op een licht versleten hek (fase 1) maakt het meteen: zo blijft het klusje kort, en het spelletje bijzonder. Bij een los of kapot hek (fase 2 en 3) komt er een kaart met een spelletje dat bij het hek past (`fixgame.ts`), bij een kapot hek met meer werk: spijkers erin timmeren (hout en het witte hekje), stenen terugleggen en de voegen dichtsmeren (steen), het net strak omhoog trekken en de losse eindjes vastknopen (net), de barst dichtlijmen en het glas schoonvegen (glas, met water en een vis erachter als het een bak is). Wegklikken laat het hek zoals het was; slepen met de hamer opent hooguit één kaart. De grens staat in `WEAR.game` (`wear.ts`).
- De klusser (personeel) maakt een hek nog steeds zonder spelletje; het gereedschap dat opzweeft past bij het hek (hamer, troffel, knoop, lijm). Een sterk dier duwt nu ook het witte hekje, een net en glas kapot (een stenen muur niet; terug te draaien in `pushable()` in `wear.ts`). Bouw je een ander soort hek of een poort op de plek van een versleten hek, dan is het weer heel.
- **Eén kaart tegelijk:** zolang er een kaart open is (een puzzeltje, de dokter of een hek maken) staat het park stil, en er komt geen tweede kaart bij (`Game.playing()`, `playcard.ts`).
- **Nog niet:** de hartslag bij de stethoscoop is een nagemaakte trommel (er is geen hartslaggeluid); het lekken van een gebarsten bak is alleen te zien (geen plas, geen invloed op het water).

### Wat de proefspeler liet zien (27 november)

De proefspeler speelt nu ook zonder venster (`node tools/playtest/speel.mjs`), en dan zonder te tekenen: vijftig levels duren zo een paar minuten. Dezelfde proefspeler is losgelaten op het spel van vóór deze ronde en op het spel erna (een paar keer, want de tijden wisselen per keer). In de proeven op de eindstand haalde hij alle 50 levels zonder een dier kwijt te raken.

| Hoe | Vóór deze ronde | Na deze ronde |
|---|---|---|
| Snel en foutloos, de kas wordt bijgevuld als hij leeg is | 57 minuten speltijd, kas 31 keer bijgevuld | 63 minuten, kas 27 tot 32 keer bijgevuld |
| Als een kind: één handeling per 8 tellen, de kas nooit bijgevuld | 72 minuten | 81 tot 86 minuten |
| Als een kind op een trage tablet (daar komen hooguit 45 gasten) | 91 minuten | 87 tot 103 minuten |

Het spel duurt dus een tiende tot een vijfde langer: de levels vragen meer dieren tegelijk en meer soorten doelen, en de dieren willen meer afwisseling in speelgoed en natuur. Aan munten kost het niet meer dan eerst.

Eén ding kwam uit deze proeven: level 46 (tien keer afval oprapen) duurde na deze ronde vaak veel langer dan eerst (vijf tot tien minuten, en vier keer langer dan het kwartier waarna de proefspeler opgeeft), tegen twee minuten ervoor. Afval kwam alleen van gasten die iets gegeten of gedronken hadden, en met een kortere dag en een nacht ertussen kwam dat te weinig voor. Daarom komt afval nu sneller als een level erom vraagt (zie Tijd); in de acht proeven daarna duurde level 46 tussen de halve minuut en de vijf minuten. De tijden per level wisselen hoe dan ook flink per keer (een jong of de ochtend afwachten): level 35 duurde in de proeven tussen ruim een minuut en elf minuten, en vóór deze ronde ook al een keer vijf.

Zonder beeldkaart meet het spel zichzelf als een traag apparaat; de proefspeler zet daarom zelf vast hoe snel het apparaat is (`speed` in `kijk.mjs`).

## De grote attracties van het eind (28 november 2026)

Na het reuzenrad (level 36) kwam er niets groots meer bij. Nu komt er van level 37 tot en met 50 om het level iets bij dat steeds groter is, en het level erna vraagt dat gasten er ook echt in gaan.

| Level | Wat er vrijkomt | Maat | Prijs |
|---|---|---|---|
| 37 | Zweefmolen, en de suikerspinkraam | 4 bij 4 | 70 (kraam 14) |
| 39 | Schommelschip | 6 bij 2 | 80 |
| 41 | Luchtballon | 3 bij 3 | 75 |
| 43 | Wildwaterbaan | 8 bij 3 | 95 |
| 45 | Safaritrein, met de safaripoort bij Hek | 2 bij 2 | 90 |
| 47 | Glazen tunnel (bij Grond, tussen de paden) | per tegel | gratis |
| 49 | Achtbaan | 8 bij 4 | 99 |
| 50 | Vuurwerk als slot | | |

Tegen die tijd passen er 150 munten in de kas (`coinCap`, zie "Een grotere kas na level 30"): voor de achtbaan hoeft hij dus niet meer helemaal vol te zijn.

### Ritjes met een eigen ronde (`rides.ts`, `LapKind`)

De zweefmolen, het schommelschip, de luchtballon, de wildwaterbaan en de achtbaan werken allemaal hetzelfde. Het toestel staat stil met de deur open tot er iemand komt. Vanaf de eerste gast is er een vaste instaptijd (7 tot 9 tellen: wie later komt, sluit nog aan), dan duurt het ritje een vaste tijd en staat alles weer precies in rust. Zonder gasten begint er geen ritje. Het beeld en de gasten rekenen met dezelfde stand, dus iedereen zit precies op zijn plek.

- **Zweefmolen:** de kap schuift langs de mast omhoog en draait; de acht stoeltjes zwaaien aan hun kettingen steeds verder naar buiten. Gasten laten de benen bungelen, zwaaien als ze vooraan langskomen en steken op volle snelheid de armen omhoog.
- **Schommelschip:** een houten schip met een drakenkop tussen twee hoge poten. Het zwaait in zeven tellen steeds hoger, zes tellen voluit en komt dan uit. Vier banken die naar het midden kijken; wie bovenin komt, gooit de armen omhoog.
- **Luchtballon:** een mand voor vier onder een ballon in zes kleuren. Hij stijgt aan een touw (de brander brandt), blijft negen tellen hangen terwijl hij wat drijft en draait, en zakt dan. Gasten kijken door hun handen, wijzen en zwaaien naar beneden.
- **Wildwaterbaan:** een houten goot met water op palen. Drie boomstammen met elk twee gasten varen het station uit, gaan achterlangs aan de band omhoog, bovenlangs de bocht om en dan steil naar beneden het water in: daar spat het hoog op. De baan staat vast (`FLUME_TRACK`).
- **Achtbaan:** rode rails op witte palen. Drie karretjes voor twee: aan de ketting omhoog, de grote afdaling, een hoge heuvel, een krappe bocht en drie hupjes terug naar het station. De karretjes hangen scheef in de bochten en de gasten gooien de armen omhoog in de afdaling. De baan staat vast (`COASTER_TRACK`); de snelheid op elk punt staat erbij.
- Een baan is een rij punten met een snelheid; `makeTrack` maakt er vloeiende bochten van en rekent uit wanneer het treintje waar is. Een nieuwe baan is dus alleen een nieuw lijstje punten.
- De tests in `rides.test.ts` lopen ook over deze vijf: geen sprongen, niemand buiten zijn tegels, iedereen terug op het pad.

### De suikerspinkraam

Een eigen kraam met een reuzensuikerspin op het dak. Gasten krijgen er apart zin in (kinderen sneller), kopen een roze of blauwe suikerspin en lopen er lang mee rond. In de loopstand kun je er zelf ook een kopen.

### De glazen tunnel

Een nieuw pad (`seatunnel`, achteraan in `TERRAINS`) dat alleen in een bak van glas kan liggen. Hij ligt verzonken: 0,8 tegel onder de grond, met een dak van glas. Het water van de bak staat erboven en de vissen zwemmen er gewoon overheen.

- **Bouwen:** leg de tunnel met Grond dwars door een bak van glas. Waar hij tegen het glas van de bak aan komt en daarbuiten een pad ligt, wordt die padtegel vanzelf een trap naar beneden. Buiten een bak kan hij niet; dan zegt de bouwer waar hij hoort.
- **Lopen:** gasten, werkers en de speler in de loopstand dalen de trap af en lopen onder het water door (`View.sink` geeft de diepte, `setSink` in people.ts). Boven de tunnel is het water helderder, en de tunnel is van binnen verlicht. (Voor de speler in de loopstand werkte dit tot 8 december niet: zie 'De glazen tunnel in de loopstand' verderop.)
- **Dieren:** voor een dier is de tunnel gewoon water. Door de ingang kan geen dier (`Grid.mouthBetween`), dus er ontsnapt niets, en de bak blijft één verblijf (`recompute` telt de ingang als dicht).
- **Het beeld:** in de grond zit een gat (`GROUND_HOLE`); het grote vlak onder het park wordt als eerste getekend, zodat je de tunnel erdoorheen ziet.
- **Nog niet:** een bocht of kruising in de tunnel krijgt wel wanden, maar het dak is per tegel een vlakke ruit. Het wolkje boven een gast in de tunnel hangt te hoog.

### De safaritrein en de safaripoort

- **Het station** (2 bij 2) moet tegen een gewoon verblijf aan staan, met een pad ervoor. Anders past het niet en zegt de bouwer waarom.
- **De jeep** staat in het verblijf, vlak naast het station, met een ranger aan het stuur en drie plekken voor gasten. Na de eerste gast wacht hij nog vijf tellen op meer gasten. Dan rijdt hij een rondje: naar de verste hoek, naar een tweede hoek en terug, om voerbakken, slaapplekken, speelgoed, bomen en water heen, in ronde bochten. De wielen draaien, de bak hobbelt en de ranger stuurt. Dieren waar hij langskomt, kijken op.
- **De safaripoort** (bij Hek, hekje 9) is een dubbele houten poort tussen twee verblijven, met een bord met zebrastrepen. Alleen de jeep kan erdoor (en sinds 8 december ook het personeel). Komt hij eraan, dan zwaaien de twee deuren open, van de jeep af, en gaan de oranje zwaailichten op de palen om de beurt knipperen terwijl hun lichtbundels ronddraaien. Is hij voorbij, dan gaat de poort weer dicht. Zo rijdt hij bijvoorbeeld van de zebra's door naar de leeuwen: alle verblijven die zo aan elkaar zitten doen mee in het rondje. Voor de dieren is het een dicht hek.
- **Niet door een bak van glas.** Het rondje wordt elke tel nagekeken; verandert het verblijf, dan stappen de gasten uit en begint hij opnieuw.
- **Een eigen spoor** (sinds 8 december): met het safarispoor teken je zelf waar de jeep rijdt, door meer verblijven en dwars over het pad. Zie 'Het safarispoor' verderop.
- **Nog niet:** in de loopstand kun je zelf nog niet meerijden. Ontsnapte dieren en de jeep letten niet op elkaar.

### Vuurwerk

Als je een hele wereld af hebt (level 10, 20, 30 en 40) is er twaalf tellen vuurwerk; na level 50 een show van dertig tellen. Vanaf level 31 eindigt ook het avondfeest met vuurwerk. Pijlen stijgen op met een gouden staart en spatten uit elkaar in bollen, ringen, treurwilgen en dubbele bollen; aan het eind vijf tegelijk. Het wordt er even avond bij, ook midden op de dag. Het zijn lichtpuntjes in één wolk (`View.fireworks`), dus het kost weinig.

### Een dubbel hek tussen twee verblijven

Een stuk hek tussen twee verblijven kon maar één soort zijn: steen of hout, steen of net. Leeuwen (steen) naast apen (net) kon daardoor nooit voor allebei kloppen. Nu geldt:

- **Elk verblijf telt zijn eigen buitenhek.** Het hek dat het deelt met een ander verblijf telt niet meer mee voor het soort (`Grid.penKind`). Een verblijf dat helemaal tussen andere verblijven in ligt, neemt wat er staat.
- **Aan elke kant het eigen hek** (`Grid.sharedSide`): een verblijf met een bijzonder hek (steen, net, glas, wit hekje) heeft dat ook aan zijn kant van het gedeelde hek. Een verblijf met een gewoon houten hek neemt wat er gezet is. Zijn de twee kanten verschillend, dan tekent het beeld een dubbel hek: elk een stukje naar zijn eigen verblijf geschoven (`DOUBLE_FENCE`).
- Een poort, kijkvenster of safaripoort in een gedeeld hek blijft enkel. Slijtage hoort bij het hek dat er echt gezet is.
- **Nog niet:** een dier dat het gedeelde hek omduwt, gooit het hele stuk om, ook de kant van de buren.

Het plaatje "het hok is te klein" heeft nu rode pijlen en een rode stippellijn in plaats van groene: groen leek op "goed zo".

### Twee nieuwe soorten doelen

- **`rode`:** zoveel gasten hebben in dit level een ritje gemaakt in een attractie. Het spel telt het als een gast uitstapt.
- **`tunnel`:** zoveel tegels glazen tunnel.

### Geluid

De nieuwe geluiden staan in `tools/voice/sounds.json` en zijn in het spel aangesloten, maar nog niet gemaakt: een bel bij het vertrek van een ritje, het draaiorgeltje van de zweefmolen, het zoeven van het schip, de brander van de ballon, de ketting, het razen van de achtbaan, de grote plons, de toeter en de motor van de jeep, bubbels in de tunnel en drie geluiden voor het vuurwerk. Ook de nieuwe zinnen van de figuren zijn nog niet ingesproken. Zet de sleutel in `.env` en draai `node tools/voice/build.mjs all`. Zolang een geluid er niet is, blijft het stil; er gaat niets stuk.

### De proefspeler

De proefspeler bouwt vaste verblijven van 3 bij 3. Sinds grote dieren elk apart ruimte tellen, passen die daar niet meer blij in. Hij zet de ruimte-eis daarom laag (`data.SPACE`, bovenaan `autoplay.js`): of een speler genoeg ruimte kan maken, test hij dus niet. Voor de zweefmolen en de achtbaan koopt hij de strook achter het park, en voor de safaritrein en de tunnel de strook rechts.

### Meldingen terugzien, twee rijen knoppen en meer (27 november, avond)

- **Meldingen terugzien:** rechtsboven, naast de knop voor het geluid, staat een knop met een praatwolkje. Een rood tellertje zegt hoeveel meldingen er sinds de laatste keer kijken bij zijn gekomen. Een tik opent een venster met de laatste dertig meldingen, de nieuwste bovenaan: het figuur, wie het is, hoe lang geleden en de zin. Een zorgelijke melding is oranje, een dringende rood. Tik op een melding en je hoort hem opnieuw (met de stem als die er is); gaat hij over een plek, dan staat er een richtpuntje bij en schuift het beeld erheen. Dezelfde zin vlak achter elkaar staat er maar één keer in. Ernaast tikken of het kruisje doet het venster dicht (`hud.ts`, `remember`, `fillInbox`).
- **Twee rijen:** heeft een keuzerij twaalf knoppen of meer (alle speelgoed, alle winkels), of past hij niet op het scherm, dan staan de knoppen in twee rijen onder elkaar: de eerste helft boven. Past ook dat niet, dan schuif je het geheel opzij (`setTools`, `#options .row.two`).
- **Kabelbaanpalen langs het pad:** zie 'De kabelbaan: alle kanten op, met tussenpalen'.
- **Grote dieren willen echt ruimte:** zie 'Ruimte en groepen'. Drie olifanten passen niet meer blij in een verblijf van 3 bij 3.
- **Attracties bewegen alleen met gasten:** het reuzenrad draait zodra er een gast op of naartoe gaat (meteen op snelheid, want hij stapt in als zijn bakje langs het perron komt) en draait leeg in een paar tellen uit. De draaimolen draait alleen met iemand erop, lege botsauto's staan stil, lege schommels, wipwap, wipkip en trampoline bewegen niet, en de stoeltjes van de kabelbaan lopen alleen als er iemand in zit of in een huisje staat te wachten. Het treintje rijdt zijn rondjes zoals eerst. De fontein spuit overdag gewoon door: daar kijk je naar, je zit er niet in.
- **'s Nachts stil:** als het park dicht is (0 tot 7 uur) en er niemand meer op zit, zakt de fontein in acht tellen helemaal in (`RIDE_WAKE`), en om zeven uur komt hij net zo rustig weer op. De andere attracties staan dan al stil omdat er niemand is, de kabelbaan en de trein slapen zoals eerst.
- **Wat de gasten missen:** in het overzicht bij de poort staat een vak met wat de gasten die nu in het park zijn missen, het meest gemiste bovenaan (hooguit zes): het plaatje van wat ze willen, hoeveel gasten, en een label. Oranje "erbij bouwen": er is nog geen kraam of gebouw voor. Blauw "niet te koop": de kraam is er wel, maar verkoopt dit niet. Rood "te druk": er staat een rij, er moet er een bij.
- **Nog niet:** de nieuwe zin van de bouwer over de paal (`say.cable.path`) is nog niet ingesproken; tot dan praat hij op het klokje. Draai `node tools/voice/build.mjs all`.

### De knop Verzorging (27 november)

De warmtelamp, het ijsblok en het waterfilter zijn geen speelgoed. Ze staan nu onder een eigen knop **Verzorging** (met de warmtelamp als plaatje), tussen Speelgoed en Natuur; de knop verschijnt zodra het eerste ervan vrijkomt (het waterfilter met het aquarium, de warmtelamp na level 25). Neerzetten, de smileys bij het neerzetten en het hartje op wat een dier mist werken net als bij Speelgoed. In het spel en in het opslagbestand blijven het dingen in een verblijf zoals speelgoed (`CARE_TOYS` in `data.ts`), zodat oudere spellen gewoon werken.

### Het naambord boven de ingang (27 november)

Boven het bord met de sterren staat nu een houten naambord met de naam van het park: "Dierentuin van Sam" als de speler zijn naam heeft ingevuld, anders "Dierentuin" (`park.sign`, `park.sign.named`; in het Engels "Sam's Zoo"). De naam staat aan beide kanten, zodat je hem ook leest als je het beeld draait, met een vlaggetje aan elke kant; de lantaarn van de ingang hangt eronder. Een lange naam wordt kleiner geschreven, zodat hij altijd op het bord past (`setParkName` in `view.ts`, `parkName` in `game.ts`).

### De grote speeltuin (27 november)

Negen nieuwe toestellen bij Attracties in de groep Speeltuin, allemaal met een eigen model, eigen bewegingen en eigen armen en benen voor de kinderen. Ze werken op dezelfde manier (`PLAYS` in `rides.ts`): een kind loopt naar zijn plekje (`to`), speelt daar een poosje (`spot`, dat beweegt met het toestel) en loopt via een eigen terugweg naar het pad (`from`). Op en van het plekje gaat het met een hupje, omdat het plekje zelf kan bewegen. Prijzen en levels staan in de tabel bij Speeltoestellen.

- **Zandbak** (2 bij 2): een houten rand met zitplankjes, zand met hoopjes, een zandkasteel, een emmertje met een schep en een gele graafmachine. Drie kinderen zitten te scheppen; een vierde zit op de graafmachine en trekt aan de hendels, en de arm met de schep gaat dan op en neer.
- **Waterspeeltuin** (3 bij 2): een blauwe tegelvloer met zes fonteintjes die om de beurt uit de grond spuiten, een groene pomp, een goot en een bassin. Een kind pompt (de zwengel gaat op en neer en er stromen druppels door de goot); de anderen springen van fonteintje naar fonteintje en spetteren met hun handen in het water.
- **Tokkelbaan** (6 bij 2): een torentje met een ladder, een kabel die doorhangt, een paal met een veer en een zachte mat. Een kind gaat klaar zitten op het rode zitje, zoeft met de armen omhoog langs de kabel, landt op de mat en loopt terug. Er hangt er maar een tegelijk aan; de volgende wacht boven op het torentje. Het zitje hangt waar het kind is (`at` in de stand van het toestel) en rolt daarna vanzelf terug.
- **Springkussen** (3 bij 3): een opgeblazen kasteel met vier torens, opgeblazen wanden en een blazer achterop. Vijf kinderen springen, elk in zijn eigen tempo, met de armen omhoog; het kussen deint mee en je hoort een boing.
- **Piratenschip** (4 bij 3): een schip op een blauwe zee-mat met een loopplank, een reling, een mast met een kraaiennest en een touwladder, een zeil dat bolt, een vlag, een stuurwiel, een kanon en patrijspoorten. De kinderen gaan naar het stuurwiel (draaien), het kraaiennest (via de touwladder), de boeg (turen door de verrekijker), de reling (zwaaien naar het pad) of het kanon, en gaan daarna de glijbaan van het dek af.
- **Draaimolentje** (2 bij 2): een rond plateau in vier kleuren met een paal en vier stangen. Het draait alleen met kinderen erop, komt rustig op gang en draait leeg langzaam uit; de kinderen hangen een beetje achterover als het hard gaat.
- **Nestschommel** (2 bij 2): een A-frame met een groot rond nest aan vier touwen. Drie kinderen zitten half liggend in het nest, de handen aan de touwen, en zwaaien samen heen en weer.
- **Ballenbak** (2 bij 2): een rond bad met een zachte gestreepte rand vol ballen in zes kleuren, een opstapje en een parasol achterin (zodat je de kinderen ziet). De kinderen gooien ballen omhoog (je ziet ze vliegen) en duiken af en toe onder.
- **Kruipheuvel** (3 bij 3): een grasheuvel met bloemetjes, stapstenen omhoog, een vlag bovenop, een glijbaan eraf en een oranje tunnel dwars erdoorheen. De kinderen klimmen naar boven, kijken rond of zwaaien, gaan de glijbaan af, en de helft kruipt daarna nog door de tunnel naar de andere kant.
- **Namen in de code:** `sandbox`, `splash`, `zipline`, `bouncy`, `pirate`, `roundabout`, `nestswing`, `ballpit` en `crawlhill` (de nestschommel en de heuvel heten niet `nest` en `hill`, want die namen hebben de nestslaapplek en het speelheuveltje al). Tests in `rides.test.ts` ('de grote speeltuin').

### Het klimkasteel (27 november)

Een groot klimtoestel voor de kleintjes, bij Attracties in de groep Speeltuin: 10 bij 3 tegels, 20 munten, vanaf level 27 (na 26 gehaalde levels, `FEATURE.climber`). Tien kinderen kunnen er tegelijk op.

- **Hoe het eruitziet:** vier houten torentjes op een rij, elk met een eigen dak (rood, blauw, geel en groen; de gele toren in het midden is de grootste, met een vlag). Vooraan bij de eerste toren een ladder, tussen toren 1 en 2 een wiebelbrug van planken aan touwen, tussen toren 2 en 3 een kruiptunnel van groene ringen om een doorzichtige buis, tussen toren 3 en 4 een evenwichtsbalk met een touw, en aan toren 4 een gele glijbaan. Verder een rood klimnet tegen de grote toren, een klimmuur met gekleurde knoppen achter toren 2, een brandweerpaal, een stuurwiel en een verrekijker.
- **Wat een kind doet:** de ladder op, over de wiebelbrug (de handen aan de touwen), door de tunnel kruipen, boven op de grote toren even rondkijken (aan het stuurwiel draaien, zwaaien naar de mensen op het pad, of door de handen kijken als een verrekijker), voorzichtig over de balk met de armen wijd opzij, en joehoe de glijbaan af. Daarna loopt het vooraan terug naar het pad.
- **Om de beurt:** de kinderen beginnen anderhalve tel na elkaar aan de ladder. Wie moet wachten, staat in een rijtje vooraan rechts van de ladder en schuift op. Zo staan er nooit twee op dezelfde sport en lopen ze netjes achter elkaar het parcours af.
- **Bewegen:** de wiebelbrug zwaait opzij (met kinderen erop flink, leeg een heel klein beetje), het stuurwiel draait heen en weer als er kinderen zijn, en de vlag wappert altijd.
- **Code:** het bezoek staat in `rides.ts` (`CLIMBER`, `climberPlan`, `climberPose`, met eigen tests in `rides.test.ts`), het model in `view.ts` (`SHOP_PARTS.climber`, `RIDE_BUILD.climber`), armen en benen in `people.ts` (`CLIMB_DO`). Het icoon heet `climber`.
- **Meer ideeën** voor de speeltuin staan onderaan `docs/IDEEEN.md`.

### De voeremmer van het aquarium (27 november)

In een aquarium kon de voerder niet bij de voerbak. Nu wordt een voerbak in het water een voeremmer aan het glas: de voerder vult hem van buiten en de zeedieren zwemmen eronder om te eten. Zie 'De voeremmer van het aquarium' bij het aquarium. De twee nieuwe zinnen (`say.bucket.glass`, `say.bucket.new`) zijn nog niet ingesproken.

## De modellen onder Park mooier (28 november 2026)

Alles onder de knop Park heeft een ronde gekregen: meer detail en vollere vormen, in dezelfde stijl. De onderdelen staan nog op hun oude plek in de rijtjes (`DECOR_PARTS`, `PROP_PARTS`, `SHOP_PARTS`), zodat wat beweegt (wieken, vlammen, zwengel, lampen, deksel, deuren) blijft werken; wat erbij kwam staat in een bestaand onderdeel of achteraan.

- **Groen:** de loofboom heeft een vollere kruin (zes bollen per vorm), wortels en een derde tak. De den bestaat uit lagen met een rok (`pineTier`). De palm heeft acht gebogen bladeren uit dakjes van twee blaadjes (`palmFrond`) en ringen om de stam. De heg heeft bolle zijkanten en witte bloesem. Rozen, tulpen en zonnebloemen staan in een perkje met een houten rand (`flowerBed`); de rozen hebben open blaadjes, de tulpen een kelk van drie blaadjes, de zonnebloemen twee kransen. Paddenstoelen: een vierde, een manchet om de steel en gras. Cactus: ribbels, meer stekels en een bergje zand. Bamboe: zeven stengels met meer knopen, punten en keien aan de voet. Kersenboom: vollere kruin en gevallen blaadjes op de grond. Pompoenen: een vierde en een rank met een krul. Buxus: een pot met een rand en bollen met kleine bolletjes eromheen.
- **Water:** de waterval is drie treden van rots (`fallRock`) waar het water in drie stappen af valt, met mos, een varentje en bloemetjes.
- **Sier:** de vogelverschrikker heeft stro bij handen, kraag en middel, een touw, een gestikte lach, wangen en een bloem op zijn hoed. De sneeuwpop staat op een hoopje sneeuw, lacht en houdt een bezem vast. De totempaal heeft wenkbrauwen, veren aan de vleugels en keien om de voet. Het kampvuur heeft as, lichte kopse kanten, geblakerde punten en vlammen met meer tongen. De molen heeft losse stenen, een omloop met een leuning, kozijnen en bloemen bij de deur. De leeuw heeft manen en er groeit klimop tegen de sokkel. De klok heeft gouden krullen en ringen om de paal. De slingerpaal is wit met rode banden en een gouden bol. De kei heeft madeliefjes.
- **Licht en borden:** de lantaarn heeft een dwarsstang, de straatlamp krullen onder de armen, de lampion ribbels en een kwastje. De wegwijzer heeft een derde, geel bord en keien aan de voet; de plattegrond een lijst.
- **Handig:** het bankje heeft houten latten op een onderstel van donker ijzer (nu met `MATTE_MAT`, niet meer `FENCE_MAT`). De wc heeft een schilddak, kozijnen, een lampje en twee potten met een struikje. De schuilhut heeft schoren, een lantaarn aan de nok en een bloembak op de achterwand. De bloembak heeft hangend groen en kleine bloemetjes, de afvalbak hoekstijlen en een gele band.
- **Klein spul:** de kabouter heeft armpjes en wangen, op het vogelhuisje zit een vogeltje.
- **Tweede ronde voor groen en bloemen:** blad heeft nu drie tinten: naast `LEAF_MAT` en `LEAF2` een lichte `LEAF3` voor de plekken waar de zon op valt (kleurt ook mee met de seizoenen). De loofboom heeft twee onderdelen erbij: lichte plekken en plukjes blad (`TREE_LIGHTS`) en appels (`TREE_APPLES`); de helft van de bomen draagt appels (`varyTree`). De den heeft een tweede onderdeel met de lichtere bovenkant van elke laag (`PINE_TIERS`, `PINE_TIPS`). De kersenboom heeft bijna witte bloesems over de hele kruin (`CHERRY_BLOBS`, `CHERRY_C`). Heg en buxus hebben lichte plekken, de bloemenboog is voller met meer bloemen en donker blad erachter. Rozen: lichte blaadjes, knopjes en witte bloemetjes langs de rand. Tulpen: een derde rij (roze en wit), blauwe druifjes en groen ertussen. Zonnebloemen: goudsbloemen aan de voet. Paddenstoelen: madeliefjes. De nummers in `TREE_LOOK` zijn daarop aangepast. De boom en de den in de verblijven (natuur) delen deze modellen.
- **Derde ronde, minder hoekig en bollerig:** de tweede ronde (drie tinten bollen, `LEAF3`, `TREE_LIGHTS`, `PINE_TIPS`) is hierdoor vervangen. Kruinen, struiken, de heg en de bloemenboog zijn geen losse bollen of blokken meer, maar één zachte vorm met bobbels van blad. Het licht en donker zit in de vorm zelf: de kleur per hoekpunt (`leafShade`), maal de kleur van een materiaal van `leafMat` (`CROWN_MAT`, `BUSH_MAT`, `PINE_MAT`, `CHERRY_MAT`), dat net als het andere blad meekleurt met de seizoenen. De bouwstenen: `canopyShape` en `canopy` (bollen die in elkaar overlopen, van buiten naar binnen afgetast), `lathe` (een omwentelingsvorm met bobbels), `leafVine` (een slinger van blad langs een rij punten) en `hedgeGeo`. De loofboom is nu stam, kruin en appels (`TREE_LOOK` aangepast; de helft van de bomen draagt appels); de den bestaat uit rokken met een golvende rand; de kersenboom heeft één roze kruin met bloesem erop; de buxus is een geknipte kegel met een spiraal; de heg is een lange rug die aansluit op de heg ernaast; de bloemenboog heeft een slinger met bloemen erop (`ARCH_VINE`). De perkjes zijn een ovaal bergje aarde met een rand van laag groen (`flowerBed`, `bedRim`) in plaats van planken, en de bloemen zijn rond: `flower`, `rose`, `tulip`, `petal`, `longLeaf`. Nog wel van bollen of hoekig: palm, bamboe, cactus, paddenstoelen, pompoenen, de bloembak en de struikjes bij de wc.
- **Niet aangepast:** vijver, waterput, vogelbadje, pomp, vlag (alleen ringen), bloemenboog, tuinlampje, fakkel, lichtjespaal, gastenboek, picknicktafel, paraplubak en de rest van het kleine spul.

## Zes nieuwe spelletjes, minder jongen en eerder ontsnappen (29 november 2026)

### Zes nieuwe puzzeltjes

Bij de kaartjes van de evenementen zijn zes spelletjes gekomen (`minigame.ts`; de regels en getallen staan in `miniask.ts`, met tests). Ze werken zoals de andere puzzeltjes: drie vragen, een ster per vraag die in één keer goed is, wegklikken mag altijd. Wie om hulp vroeg leest de uitleg voor, en elk spelletje heeft een eigen vraag, een eigen goed en fout (`EVENT_SAYS`) en een eigen naam op het kaartje (`label` bij het puzzeltje in `game.ts`). Los uitproberen kan op `minispel.html`.

- **Betalen** (`pay`, bij de kassier): bovenaan wat een gast koopt met een prijskaartje (het getal en zoveel muntjes). Tik op de munt: hij valt in het bakje, dat meetelt. Te veel past niet (de munt stuitert terug), een munt in het bakje aantikken haalt hem eruit. Eerst 2 tot 4 munten, dan 3 tot 6, en bij de laatste vraag 5 tot 8 met een grote munt die twee telt (`PAY`).
- **Kaartjes knippen** (`tickets`, bij de kassier en bij een klas die in de rij staat): bovenaan de attractie met haar kaartje, daaronder een rij gasten met kaartjes. Knip alleen die van dezelfde kleur. Elke kleur heeft ook een eigen vorm (hartje, ster, rondje, driehoek), zodat het ook zonder kleuren zien lukt (`TICKETS`).
- **IJsje maken** (`scoops`, bij een feestje): links het ijsje dat de jarige wil, rechts een lege horen. Tik de bakken in de goede volgorde aan, van onder naar boven; bij een verkeerde bak knippert het bolletje dat je zoekt. Twee, drie en dan vier bolletjes (`SCOOPS`).
- **Afval sorteren** (`sort`, bij de burgemeester en bij een klas): steeds één ding (krant, doos, papieren zak, fles, zak chips, bekertje, klokhuis, bananenschil, wortel) en drie bakken met een plaatje erop: papier, plastic en groente en fruit. Het ding vliegt in de bak en de klep gaat open (`WASTE`).
- **Warm of koud** (`climate`, bij de verzorger, de beroemde gast, de burgemeester en de klas): steeds één dier, en de warmtelamp of het ijsblok. Dezelfde dieren als in het spel (`CLIMATE`), en er zit altijd minstens een van elk bij. Pas als je de warmtelamp en het ijsblok kent (`FEATURE.climate`).
- **Aquarium poetsen** (`tank`, bij de verzorger): een bak met vissen die rondzwemmen, waterplanten en zand. Veeg de groene plekken alg van het glas (het doekje gaat met je vinger mee; drie tikjes op een plek kan ook) en tik op het afval in het water, dan vist het netje het eruit. Fout gaan kan niet. Alleen als er een aquarium met dieren is.
- Een zevende spelletje, een jong bij zijn moeder brengen, is weer weggehaald: het jong is hetzelfde model als de moeder, alleen kleiner, en dan is het te makkelijk.
- Welke puzzeltjes nu kunnen, staat in `miniFits` in `game.ts` (zonder geluid geen geluidspuzzel, warm of koud vanaf de warmtelamp, het aquarium alleen met een aquarium).
- **Let op bij de opmaak:** de teller in het bakje van de kassa heette eerst `.mg-sum`, net als de som zelf. Daardoor was de som een tijdje een klein rondje en zag je bij 'Hoeveel is het samen?' alleen de antwoorden. De teller heet nu `.mg-total`, en een test in `miniask.test.ts` kijkt of elke naam in `minigame.css` maar één keer zijn opmaak krijgt.

### Minder jongen

Een blij paar krijgt eens in de vijf minuten een jong in plaats van om de anderhalve minuut (`BIRTH_SECONDS` en `BIRTH_REST`). Vraagt het level om jongen, dan gaat het zoals vroeger (`BIRTH_FOR_GOAL`, `birthPace`).

### Eerder ontsnappen bij een kapot hek

Is een hek helemaal kapot, dan ontsnapt er binnen ongeveer een minuut een dier uit dat verblijf (`ESCAPE_BROKEN`), ook als het verder blij is, en het loopt door het gat naar buiten. Een dier dat niet blij is (bijvoorbeeld in een te klein verblijf) laat de volgende ontsnapping ook wat eerder komen: eens in de drie tot vier minuten in plaats van vijf tot zeven (`ESCAPE_SAD`). Zie ook de regel bij 'Rust' bovenaan.

### De hekspelletjes elke keer anders (29 november)

Een spelletje om een hek te maken ziet er nu elke keer een beetje anders uit (`woodLayout`, `netLayout`, `crackLine` en `smudgeSpots` in `wear.ts`, met tests; de tekening in `fixgame.ts`):

- **Hout:** twee of drie planken. Elke losse spijker zit in een andere plank, links of rechts, en een andere keer is het een andere plank. De eerste plank hangt het verst door, de andere een beetje, en een plank zakt nooit onder het gras. Soms zit een spijker er al een stukje in, en de nerven in het hout liggen steeds ergens anders.
- **Steen:** een muur van drie of vier rijen, het verband begint met een hele of een halve steen, de gaten zitten steeds ergens anders en de gevallen stenen liggen steeds anders op het gras.
- **Net:** het net hangt elke keer op een andere plek het diepst door, en daar zit ook de ring om aan te trekken. De geknapte draden zitten ergens op het net, nooit twee vlak naast elkaar.
- **Glas:** de barst loopt van boven naar beneden, dwars van links of rechts, of schuin vanuit een hoek. De vlekken lijm liggen ergens op de ruit, niet op de barst.

### Een klein klikje bij de knoppen onderin (29 november)

Kies je onderin een knop (Voerbak, Dier, Winkels), dan hoor je een heel klein klikje (`ui.click`, gemaakt met ElevenLabs). Kies je daarna in de rij erboven wat je gaat neerzetten, dan klinkt hetzelfde klikje net iets hoger: nu kun je het plaatsen. Het geluid is een klik-klak; het spel laat alleen de eerste klik horen (`from` en `cut` bij `sfx` in `audio.ts`). Andere knoppen geven nog steeds `tap`, maar dat bestand is bijna stil (zie hieronder).

- **Let op:** het geluid `tap` (gebruikt bij heel veel knoppen en tikken) is in het bestand vrijwel stil, met een piek rond -68 dB. Het is daardoor niet te horen.

### Een laag hekje langs de weg (29 november)

Langs de voorkant van het park, tussen het park en de stoep, staat een laag wit hekje als erfgrens: palen met een bolletje, twee latten en spitse planken, op kniehoogte van een gast. Bij de poort is het open. Koop je er grond naast bij, dan loopt het hekje mee tot de nieuwe hoek (`setBoundary` in `view.ts`, vanuit `setLand`).

### Spelen met een dier in de loopstand (29 november)

In de loopstand kun je met elk dier een spelletje spelen, in het echte verblijf en met het echte dier (`animalplay.ts`; welk dier wat kent en de getallen staan in `playplan.ts`, met tests). Wat in een verblijf niet kan (vissen uit een beek, dingen die uit de lucht vallen) zit er niet bij.

- **Beginnen:** tik een dier aan en het doet eerst een kunstje. Daarna staat er tien tellen 'Speel met mij!' met een balletje in het wolkje; nog een tik en het spelletje begint (`playOffer` en `walkPoke` in `game.ts`). Het dier komt naar je toe en blijft een stapje voor je staan (of aan het hek, als jij buiten staat).
- **Elke keer een ander:** elk dier kent twee tot vier spelletjes (`PLAY_OF`), en speelt nooit twee keer achter elkaar hetzelfde. Zo is het bij de geit de ene keer touwtrekken en de andere keer nadoen of snoepjes vangen.
- **De zeven spelletjes:**
  - **Snoepjes vangen** (`treats`): tik, en je gooit een snoepje dat het dier in de lucht vangt. Drie keer.
  - **Gooien en halen** (`fetch`): tik waar de bal of de stok heen moet (altijd in het verblijf). Het dier rent erheen en brengt hem terug; een groot of zwemmend dier (neushoorn, nijlpaard, bizon, walrus, dolfijn, orka) duwt een grote bal terug. Drie keer.
  - **Touwtrekken** (`tug`): het dier pakt het touw. Tik snel: het touw komt naar je toe, en het dier trekt rustig terug. Met twee tikken per tel win je in ongeveer acht tellen; dan rolt het dier lachend om.
  - **Nadoen** (`simon`): het dier doet twee, drie en dan vier bewegingen voor (elk dier heeft er drie, zoals springen, draaien, buigen); tik ze na op de knoppen. Fout: het dier doet het nog een keer voor.
  - **Borstelen of kriebelen** (`brush`): veeg over het dier tot de balk vol is (ongeveer tweeënhalve tel vegen, hoe hard je ook veegt).
  - **Ritme** (`rhythm`): het dier stampt, klapt, knikt, brult of huilt een paar keer; tik net zo vaak op de trommel. Je moet zelf tellen: het aantal wisselt (eerst 2 tot 4, dan 3 tot 5, dan 4 tot 6, nooit twee rondes hetzelfde, zie `beatCount`) en gaat elke ronde iets vlotter (`beatGap`). Onder de trommel komt er pas een stip bij als je zelf tikt; vooraf staat er niets. Te vaak tikken is meteen fout ('Te vaak!'), en of het genoeg was blijkt als je `BEAT.wait` tellen niet meer tikt ('Te weinig!'). Bij een fout doet het dier hetzelfde nog een keer voor. Bij elke tel stijgt er een nootje op boven het dier, zodat tellen ook met het geluid uit kan.
  - **Verstoppertje** (`hide`): ogen dicht (het beeld wordt even donker), het dier verstopt zich achter een voerbak, slaapplek, speelgoed, boom of steen in zijn verblijf, en jij tikt op de goede plek. Alleen als er minstens twee van zulke plekken zijn. Na zes tellen komt er een hint.
- **De balk onderin** laat zien wat je moet doen, met een ster per ronde en een kruisje om te stoppen. De verzorger leest de uitleg voor (`PLAY_SAYS` in `lines.ts`). Slepen kijkt rond; bij borstelen is slepen het borstelen zelf. De knoppen bovenin blijven werken.
- **Aflopen:** na de laatste ster danst het dier, is het een poos extra blij en loopt het verwaarlozen terug (net als bij een snoepje). Wordt het dier ziek of bang, valt het in slaap, of loop je meer dan een paar tegels weg, dan stopt het spelletje vanzelf. 's Nachts slapen de dieren en speel je dus niet.
- **Wat het dier daarvoor kan** (`animal.ts`): `playGo` (ergens naartoe lopen of rennen), `playMove` (een kunstje, touwtrekken, dansen), `playFace`, `playDone`, en `playing`: zolang dat aan staat, gaat het dier niet uit zichzelf iets anders doen.
- **Wat nieuw gemodelleerd is** (de bal, de stok, het touw en alle nieuwe bewegingen) staat met wat er nog mooier kan in `docs/NIEUW-GEMODELLEERD.md`.

### Gereedschap in je handen in de loopstand (29 november)

Opruimen, voeren en wassen in de loopstand deed je met een tik en dan was het klaar, zonder dat je iets zag. Nu zie je het gereedschap in je handen en doet het echt het werk (`walktool.ts`; de regels en de bewegingen als getallen staan in `tooluse.ts`, met tests).

- **Eerst erheen:** tik je iets aan dat verderop ligt, dan loop je er vanzelf naartoe in een drafje, tot op een armlengte (`TOOL[kind].reach`), en kijk je ernaar (`approach` in `walkmode.ts`, de sommen in `approachStep` en `lookPitch` in `walk.ts`). Sta je er bovenop, dan doe je een stapje terug. Houdt een hek je tegen, dan blijf je ervoor staan en reik je eroverheen. Zelf lopen of draaien breekt het af. Na het werk kijk je weer zoals je keek; wie zelf rondkijkt (slepen), houdt zijn eigen blik. Van een bankje sta je eerst op; in een attractie blijf je zitten en gebeurt er niets.
- **De bezem** (een poepje, of de vlek van een gevallen ijsje): twee halen van rechts naar links. Bij de eerste stuift er stof op en schuift het een stukje mee, bij de tweede is het weg en krijg je je munt (`walkTidy` in `game.ts`). De borstel staat altijd recht op de grond, hoe je ook kijkt.
- **De prikker** (ander afval): hij hangt er even boven, prikt, tilt het afval op tot voor je neus en stopt het in je zak. Het afval hangt echt aan de punt.
- **De voeremmer** (een voerbak, of de emmer aan het glas van een aquarium): een blauwe emmer met het voer van de dieren uit dat verblijf erin. Je houdt hem voor je, kantelt hem opzij en het voer valt eruit, in de bak (`walkFeed`). Het bergje in de emmer zakt terwijl je giet.
- **De tuinslang** (een vies dier, vanaf het level waarop de slang er is): staat er 'Was mij!' in het wolkje, dan pak je met een tik de slang. Je gaat een eindje van het dier af staan, het water maakt een boog uit de spuitkop in je hand, het dier staat stil en schudt zich daarna droog (`walkWash`, met dezelfde `soak` als van boven). Daarna doet een tik weer gewoon een kunstje.
- **Vasthouden:** na het werk houd je het gereedschap nog een paar tellen vast (`TOOL[kind].keep`), zodat je bij het volgende poepje niet opnieuw hoeft te pakken. Wat je van een kraam in je hand had, zakt zolang uit beeld en komt daarna terug (`WalkHand.away`); je neemt in die tijd geen hapje.
- **Altijd vooraan:** het gereedschap wordt als allerlaatste getekend en wist eerst de diepte van het beeld (`clearer` in `walktool.ts`). Zo steek je nooit met je bezem in een hek of een dier, en zitten de delen van het gereedschap zelf wel goed voor en achter elkaar.
- **Het wolkje ververst nu:** wat er in het wolkje boven een dier staat, wordt een paar keer per tel opnieuw bekeken. Eerder bleef 'Speel met mij!' soms uit tot je even wegkeek.
- **Tijdens een spelletje met een dier** doet het gereedschap niets, en uit de loopstand gaan ruimt alles meteen op.
- **Nog niet:** een vieze kraam of een bak met troebel water schoonmaken, en een kapot hek maken, kan in de loopstand nog niet. Je handen zijn blokjes zonder armen. Staat er een dier tussen jou en het poepje, dan zie je de bezem voor het dier langs.

## Het treintje en de kabelbaan mooier (29 november 2026)

De modellen van het treintje, de treinhalte en de kabelbaan zijn opnieuw gemaakt, met ronde hoeken en zachte randen in plaats van kale blokken. De maten die het spel gebruikt zijn gelijk gebleven: de assen en de wielen (`LOCO_AXLES`, `WAGON_AXLES`, `LOCO_WHEEL`), de plek van de schoorsteen (`CHIMNEY`), de bankjes in de wagons (om de 0,26 en op 0,22 hoog), de zitting van een stoeltje (`CABLE.hang`), het perron (0,12 hoog) en de plek van de palen. De nummers van de onderdelen die het spel aanwijst zijn ook gelijk (het bord van de halte op 8 en 9, het bord van het huisje op 8 tot 10, de hoekpalen vanaf 11).

- **Nieuwe hulpjes in view.ts:** `shell` (een vorm met ronde hoeken uit een doorsnede: een blok met zachte randen, een bak met een bodem of een rand rondom), `roundBox`, `drum` (een trommel langs z), `turned` (een gedraaide vorm, zoals een schoorsteen of een koepel), `pipe` (een gebogen buis) en `orb` (een gladde bol).
- **Locomotief:** een ronde ketel met gouden banden op een zadel, een donkere rookkast met een bolle deur met ring en knop, een schoorsteen met een kraag, een gouden stoomdom en een fluit, leuningen langs de ketel, een rode loopplank met een baanruimer voor en buffers achter, en een cabine met ronde hoeken, ramen in een lijst, een gouden band en een gewelfd geel dak. De koplamp zit nu boven op de rookkast (`LOCO_LAMP_GEO`). De baanruimer steekt niet verder uit dan het stootblok aan het eind van een lijn.
- **Wagons:** een bak met ronde hoeken (hol, zodat je de gasten ziet zitten), een crème rand met vier gouden knoppen, een donkerdere sierstreep in de kleur van de wagon (`shadeOf`), bankjes met een zachte rand, een opstapje aan elke kant en buffers voor en achter.
- **Wielen (`AXLE_GEO`):** een stalen band met een flens aan de binnenkant, een rode schijf, zes gouden spaken, een naaf en een donkere krukpen waaraan je het draaien ziet.
- **Treinhalte:** een betegeld perron met een zachte rand, een zadeldak met naden, een donkere nok met twee gouden pieken en een crème rand met schulpen (`haltRoof`), palen met een voet en een schoor, twee spanten, een bankje van latten op ijzer, een groen schot erachter, een hanglamp en twee lantaarns aan de voorste palen, een ronde klok, een bloembak en een koffer met een tas.
- **Huisje van de kabelbaan:** een perron van planken in twee tinten op een stenen rand, palen met een voet en twee schoren, in elke gevel een spant met een lantaarn, en een dak van vier rijen dakpannen met een crème rand, een donkere nok en twee gouden pieken (`cableRoof`). De sneeuw in de winter ligt er nog steeds op.
- **Stoeltjes:** een zitting en een schuine rug met zachte randen, een gebogen stang naar de klem, twee wieltjes op de kabel, gebogen armleuningen, een beugel en een voetensteun.
- **Tussenpalen:** een voet van twee treden steen, een slanke mast met een gele kraag onderaan en op 1,9 hoog, een ladder tot aan die kraag (daarboven hangen de stoeltjes) en een rood lichtje bovenop. Het grote wiel heeft een ronde rand, zes spaken met een ring ertussen en een naaf met een kraag. Het doorzichtige voorbeeld bij het neerzetten heeft dezelfde vorm.
- **Niet aangepast:** de rails, de overweg en de spoorbomen, de jeep en het station van de safaritrein.

## Een laagje detail over de attracties en de speeltuin (29 november 2026)

Vooral de kale vloerplaten en de lege hoeken vielen op. Daarom twee dingen: mooiere vloeren voor iedereen, en per toestel één onderdeel met details erbij.

- **De stenen vloer (`floorOf`):** een plaat met een zachte rand, een donkerdere band langs die rand en tegels om en om in twee tinten. Hij is nu geschilderd (`MATTE_MAT`) en krijgt dus ook de schaduw vlak bij de grond; daarom is de kleur zelf iets lichter gemaakt (`tintOf`). Alles wat `floorOf` gebruikt krijgt hem: reuzenrad, draaimolen, botsauto's, fontein, uitkijktoren, dierenshow, zweefmolen, schommelschip, luchtballon, wildwaterbaan, achtbaan, restaurant en schuilhut.
- **De speelvloer (`playFloor`):** een bed van houtsnippers in drie tinten met een rand van ronde balken en een paaltje op elke hoek. Voor glijbaan, schommel, wipwap, wipkip, trampoline, klimkasteel, kabelbaantje, draaimolentje, nestschommel en ballenbak.
- **Details per toestel:** staan in één blok in view.ts ('Een laagje detail'), vlak voor de extra's van het wc-gebouw. Elk toestel krijgt er één onderdeel bij, achteraan in zijn lijst (`SHOP_PARTS.x.push`), zodat de nummers van de onderdelen die het spel aanwijst gelijk blijven. Alles daarin staat stil; wat beweegt staat in `RIDE_BUILD` en is niet aangeraakt.
- **Hulpjes:** `tub` (een bloembak van aardewerk met groen en drie bloemen), `lampBed` (een perkje rond de voet van een lantaarn) en `pennants` (een rij vlaggetjes aan een lijn).
- **Glijbaan:** schoren achter het torentje, een crème rand met schulpen onder het dak, gele panelen met een blauw rondje in het hek, knoppen op de trappalen, een blauwe mat onderaan en een wimpel op het dak.
- **Schommel, wipwap, wipkip, trampoline:** voetplaten, gele ogen en kragen op de balk en uitgesleten plekken onder de zitjes; rubberen matten onder de banden, blauwe doppen op de as en bouten; een ronde blauwe mat met een gele rand; een witte bies langs de kussens, voetjes, twee leuningen aan het trapje en twee paar schoenen ernaast.
- **Reuzenrad:** een rode schijf met een witte ster op de lagers, bouten in de voeten, vier bloembakken en een perkje rond elke lantaarn. **Draaimolen en fontein:** een bloembak op elke hoek. **Botsauto's:** vlaggetjes boven de nok en een stapel banden op de hoek. **Uitkijktoren:** een stenen voet met een gouden ring onder elke paal. **Dierenshow:** een reddingsboei op elke zijkant en een emmer met vis bij het podium.
- **Grote attracties:** een perkje rond elke lantaarn (zweefmolen, schommelschip, luchtballon, wildwaterbaan, achtbaan), en bij de zweefmolen en het schommelschip twee bloembakken achter. **Klimkasteel, draaimolentje, ballenbak:** een bloembak op de achterste hoeken.
- **De rest, in een tweede ronde op dezelfde dag** (blok 'De rest van de speeltuin' in view.ts, met de hulpjes `toadstool` en `shoes`):
  - **Tokkelbaan:** schoren onder het torentje, rode knoppen op de palen, een geel bord in het hek, een wimpel op de beginpaal, een schietschijf op de eindpaal, een gele rand om de mat en een bloembak in de hoek.
  - **Nestschommel:** voetplaten, gele kragen op de balk en een uitgesleten plek onder het nest.
  - **Zandbak:** zand dat over de rand op het gras ligt, een lichte bies op de rand, een vlaggetje op het zandkasteel, drie zandtaartjes, een bal en een harkje.
  - **Waterspeeltuin:** een stoeprand om de tegels, plasjes bij de fonteintjes, een badeendje in het bassin, een strandbal en een emmertje bij de pomp.
  - **Springkussen:** een blauw zeil eronder met haringen op de hoeken, een mat waar je opstapt met drie paar schoenen erop, en een oranje snoer van de blazer. Het kussen zelf beweegt en is niet aangeraakt.
  - **Piratenschip:** op de zee-mat een eilandje met een schatkist, munten en een palmpje, een haaienvin, een boei en een ton naast de loopplank.
  - **Kruipheuvel:** paddenstoelen aan de voet, een struikje met bloemen achter, twee stapstenen naar de eerste trede en een lieveheersbeestje op de helling.
  - **Station van de safaritrein:** een tropenhelm en een verrekijker op de balie, een jerrycan en een reservewiel tegen de hut, en pollen hoog gras op de achterste hoeken.

## Rolstoel, kinderwagen, vrachtwagen en wat gasten kopen (29 november 2026)

De spullen van de gasten waren nog van blokjes: uitgerekte kopieën van een paar vaste vormen. Nu heeft elk ding een eigen, ronde vorm.

- **Eén onderdeel per ding (people.ts):** elk ding is één vorm met zijn kleuren erin (`ITEM_MAT`, `tinted`), die één keer wordt gemaakt en daarna gedeeld (`item`). Een ijsje of een hoed kost zo één tekenopdracht, waar het er eerst twee tot vier waren. De plekken en de maten zijn gelijk gebleven, dus het eten, opzetten en knuffelen werkt zoals het deed.
- **Rolstoel:** een zitting en een rugleuning met zachte randen, armleuningen, duwhandvatten en voetsteunen aan een grijs frame (`CHAIR_GEO`); grote wielen met een band, een hoepel en spaken, en zwenkwieltjes voor (`CHAIR_WHEELS`).
- **Kinderwagen:** een bak met zachte randen op een kruisframe, een halve kap met een witte bies, een dekentje met een baby eronder en een duwstang (`pramGeo`, in vier kleuren).
- **Eten en drinken (`treatMesh`):** friet in een rode zak met een witte band, drie pannenkoeken op een bordje met stroop en boter, een broodje met worst en mosterd, een witte beker met een gekleurde band, een deksel en een rietje, een hoorntje met een bol en een kers, een waterijsje en een suikerspin als een wolk.
- **Hoeden (`makeHat`):** het petje is een bolle kap met een klep en een knoopje (`CAP_GEO`, ook voor het personeel), de strohoed heeft een opkrullende rand en een rood lint, de feestmuts banen, een pompon en een ruche, de kroon zes punten, edelstenen en rood fluweel.
- **Knuffel en ballonnen:** de knuffel is een beertje met een lichte snuit, oortjes, armpjes en pootjes; de ballon is glad met een knoopje, en de hartballon is een echt hart (`HEART_GEO`).
- **Vrachtwagen (road.ts):** dezelfde oranje laadbak en blauwe cabine als op het plaatje, nu met een wit bord met een wortel, hoekprofielen, deurhendels en spatlappen, en aan de cabine een dakspoiler, een zonneklep, spiegels, een grille met een nummerbord, een tank, een opstapje en een uitlaat.
- **De vrachtwagen blijft staan:** hij reed na een kwartier tellen weer weg, ook als de opdracht nog open stond. Nu houdt het spel hem vast (`callTruck`) en laat het hem los als het kaartje weggaat of het tellen klaar is (`releaseTruck`); dan staat hij nog heel even en rijdt weg. Tik je het kaartje aan, dan blijft hij staan zolang je telt. Voor de zekerheid laat de weg hem na vier minuten zelf los. Auto's wachten achter hem.
- **Modellenblad:** een nieuw blad 'spullen' met alles wat gasten dragen, kopen en rijden, en de vrachtwagen (`sampleThing`, `sampleTruck`).
- **Niet aangepast:** de koopwaar die op de kramen zelf ligt, de paraplu, de zonnebril en het gereedschap van het personeel.

## Mooier maken: spelen met een dier en de kunstjes (29 november 2026)

De eerste twee rondes van de werklijst in `docs/NIEUW-GEMODELLEERD.md`: de spullen en momenten van het spelen in de loopstand, en de kunstjes van de dieren. De regels van de spelletjes zijn gelijk gebleven (`playplan.ts` en zijn tests zijn niet aangeraakt); alleen hoe het eruitziet en beweegt is anders.

### Een eigen laag beweging over de botten (`rig.ts`)

Elk van de 54 diermodellen heeft dezelfde tien botten: `root`, `body`, `head`, `lids`, vier poten en twee staartbotten. In rust staan ze allemaal recht (x is links, y omhoog, z vooruit), en elke clip stuurt elk bot aan. Daar ligt nu een eigen laag overheen, boven op de clip:

- **`BonePose`:** wat er dit beeldje bij komt, in radialen: de kop (`nod`, `turn`, `tilt`), de staart (`wag`, `tailUp`, `whip`), elke poot (`fl`, `fr`, `hl`, `hr`, en `spread` en `splay` om ze naar buiten te zetten) en de oogleden (`shut`, van open tot dicht). `place()` in `animal.ts` vult hem per kunstje in en `Rig.apply` zet hem op de botten.
- **Terugzetten:** de animatiespeler schrijft een bot alleen opnieuw als de clip het verandert. Daarom gaat de eigen draaiing er elk beeldje weer af voor de speler aan de beurt is (`Rig.restore`, aan het begin van `Animal.update`). Zonder dat draait een poot die in de clip stilstaat steeds verder door.
- **Eén keer gemeten per model** (`measureRig`, bij het laden in `models.ts`): de punt van de snuit of snavel gezien vanuit het kopbot (daar draagt het dier een bal of stok), hoe ver de oogleden schuiven om de ogen te sluiten (uit de clip `Sleep`), de kleur van de vacht, de hoogte van de heup en de schouder, de maat van de romp, en of de voorpoten op de grond staan. Bij vogels zijn de voorpoten de vleugels, bij zeedieren de vinnen; dolfijn, rog en zeehond hebben geen achterpoten. Een kunstje vraagt dat na (`rig.info.frontLegs`) en doet dan iets wat past: in de salto trekt een koe zijn poten in en slaat een pinguïn zijn vleugels uit.
- **Op de zij en op de rug** (`lieOver`): een dier draaide bij rollen en dood spelen om zijn poten en zakte daardoor half in de grond. Nu blijft het lijf boven de grond, op de halve breedte als het op zijn zij ligt en op de halve hoogte op zijn rug.
- **Stof op het goede moment** (`TRICK_FX`): bij het afzetten en landen van de salto, het neerploffen bij dood spelen, de poten bij het rondjes rennen en het wegglijden bij het touwtrekken. Het gebruikt het stof van het ontsnappen (`boltFx`), dus op sneeuw is het wit en in de modder bruin.

### De kunstjes

- **Salto, ronddraaien, rondjes rennen, heupwiegen, dood spelen en touwtrekken** hebben elk een eigen beweging van kop, staart, poten en ogen gekregen; wat precies staat per kunstje in de werklijst. Rondjes rennen is nu twee hele rondjes (bij anderhalf sprong het dier aan het eind terug naar zijn plek), en daarna hijgt het dier uit.
- **Nieuw voor het spelen:** `pickup` en `putdown` (bukken en happen, of neerleggen), `nudge` (een duw met de kop of de neus), `snuffle` (snuffelen aan je hand), `peekaboo` (kiekeboe van achter een schuilplek, met een knipoog), `tickled` (op de rug liggen trappelen van het kriebelen) en `tumble` (voorover struikelen en omrollen als het touw losschiet).
- **De oudere kunstjes van het ritme en het nadoen** doen ook mee: bij stampen gaat om en om een voorpoot omhoog, bij zwaaien zwaait echt één poot, bij klappen slaan de vinnen of vleugels tegen elkaar, knikken zit in de kop zelf, bij huilen gaat de snuit omhoog met de ogen dicht.
- **Dichterbij komen, maar niet in je gezicht:** een aangetikt dier bleef een tegel voor je staan, en een leeuw of olifant vulde dan je hele beeld. Het blijft nu met zijn neus een halve stap van je af (`room` in `poked` en `meet`). Bij het spelen liep een dier bovendien naar de tegel naast de bal in plaats van naar de bal zelf; nu loopt het het laatste stukje precies naar het punt (`exact` bij `playGo`).

### De spullen (`playtoys.ts`) en je eigen hand (`playhand.ts`)

Alles is in code gebouwd met de vormhulpjes uit `view.ts` (die daarvoor nu geëxporteerd worden), één onderdeel per ding.

- **Bal, strandbal en takje:** zie de werklijst. De bal en de strandbal hebben een eigen glimmend materiaal; het takje en het touw zijn dof.
- **Het touw (`Rope`):** een buis waarvan elk beeldje alleen de hoekpunten verschuiven, langs een boog die doorhangt (`ropeAt`). De lichte en donkere banen draaien om het touw heen: zo lijken het strengen. Hoe ver het doorhangt is een veer (`spring`): bij een ruk van het dier of een tik van jou springt het strak en trilt het na.
- **Je hand:** een rechterhand met vier vingers en een duim (kootjes, knokkels, nagels), een pols en een blauwe mouw met een geribbelde boord en plooien, in vier houdingen (`HAND_POSES`): een vuist om het handvat of de stok, een open hand met de palm omhoog (voor de bal, en om aan te laten snuffelen), een vlakke hand onder de band van de borstel, en een vuist met de duim boven voor de veer. Hij hangt aan de camera van de loopstand en wordt gewoon met diepte getekend.
- **De borstel en de veer** volgen je vinger zolang je veegt (`PlayHand.rub`).
- **De trommel:** de ketel, het vel en twee stokken; het vel is een veer die indeukt en natrilt.

### Het spelen zelf (`animalplay.ts`)

- **Gooien en halen:** de bal ligt in je hand; een tik en je hand haalt uit en gooit. De worp is vooraf uitgerekend (`planToss`: de boog, de stuiten en het uitrollen, met tests in `playmotion.test.ts`) en komt altijd uit op de tegel die het spel koos. In het water stuitert niets: een plons, en de bal dobbert. Na de ster springt hij terug in je hand.
- **Verstoppertje:** het spel verklapt nog steeds niets tot de hint; het scherm is nu echt donker terwijl het dier wegrent.
- **Het pof-wolkje (`poof.ts`)** is ook voor de rest van het spel nieuw: `view.poof` heeft een kleur erbij gekregen (`starColor` maakt van de vachtkleur een felle sterrenkleur; een grijs of wit dier krijgt zilverblauw).

### Nakijken (`tools/playtest/studio.js`)

Een proefverblijf om bewegingen te bekijken: `S.row([...])` zet soorten op een rij voor de camera van de loopstand, `S.all('flip')` laat ze hetzelfde kunstje doen, en `S.play('lion', 'fetch')` begint een spelletje. Met `S.freeze()` staat het spel stil en loopt de tijd alleen nog met `S.step(tellen)` en `S.until(() => ...)`; ook de wekkers van het spel lopen dan mee. Zo maak je een foto van precies het goede moment, ook in een traag of verborgen venster.

- **Nagekeken in de browser:** de zes kunstjes en het omrollen met koe, pinguïn, dolfijn en kip, en nog eens met olifant, kangoeroe, zeehond en flamingo; de oudere kunstjes met koe, aap, zeehond, kip en wolf; gooien en halen met leeuw (bal), wolf (stok), neushoorn (strandbal op het land) en dolfijn (strandbal in een bak van glas); touwtrekken met de geit, borstelen met de koe, kriebelen met het varken, het ritme met de koe en verstoppertje met het varken. Gooien en halen is ook met echte klikken gespeeld.
- **Niet nagekeken:** het geluid (de proef draaide zonder), en hoe het op een echte tablet aanvoelt.

## Mooier maken: de houdingen van gasten (29 november 2026)

De derde ronde van de werklijst in `docs/NIEUW-GEMODELLEERD.md`: de twaalf houdingen van een gast die je aantikt in de loopstand (`posePoke()` in `people.ts`). Wie wat doet en hoe lang het duurt is gelijk gebleven (`pickGuestPoke`, `GUEST_POKES`, `POKE_ARMS` en `POKE_TIME`); alleen de beweging zelf is nieuw.

- **Een arm die buigt.** Een gast heeft rechte armen uit één stuk. Tijdens een houding is de arm een bovenarm met een losse onderarm eraan (`UPPER_GEO` en `FORE_GEO`: samen even lang als de gewone arm, met dezelfde kleurvakken voor mouw en hand). `armTo(arm, omhoog, opzij, buigen, draaien)` zet hem neer: de schouder wijst een kant op, de elleboog buigt, en met `draaien` kies je waar de onderarm heen buigt. Na afloop zet `endPoke()` de gewone arm terug. Er komen geen nieuwe vormen per gast bij: de onderarmen en de spulletjes worden de eerste keer gemaakt en daarna bewaard (`pokeGear`, `pokeProp`).
- **Een toneelstukje per houding.** Elke houding heeft een aanloop, het moment zelf en een uitloop (`ramp` voor een zachte overgang tussen twee momenten). Dansen bestaat uit drie stukjes (stappen, een draai, een discopasje met een tadaa), springen uit een stersprong en een hurksprong, de high five haalt eerst ver uit, de selfie eindigt met het bekijken van de foto. Wat elke houding precies doet staat in de werklijst.
- **Spulletjes erbij:** een telefoon in een rood hoesje met een witte flits (selfie), een gele ster op het moment van de klap (high five), een echte duim op de vuist (duim omhoog) en een spierbal die opzwelt (spierballen). `inHand()` zet zo'n ding in de hand gezien vanuit het lijf en niet vanuit de arm: de duim staat dus altijd recht omhoog en het scherm van de telefoon kijkt altijd naar het gezicht, hoe de arm ook gebogen is.
- **Wat de gast al vasthoudt** (een ijsje, een ballon, een zakje voer) gaat mee met zijn hand. Het blijft aan de arm zelf hangen, zodat de code die het weer weghaalt gewoon werkt, en krijgt elk beeldje de plek en de draaiing van de onderarm.
- **Rolstoel en kinderwagen:** daar doen alleen de armen en het hoofd mee. Het lijf blijft recht en op de grond, anders kantelt de stoel of de wagen mee.
- **Het praatwolkje bij kletsen** (`walkGuest()` in `game.ts`, `.float.talk` in `style.css`): een wolkje met een plaatje van waar hij het over heeft (zijn lievelingsdier, een ijsje of de zon) en het zinnetje eronder. Het blijft staan zolang hij praat; `Hud.float` heeft daarvoor een duur erbij gekregen. Het naamkaartje van de loopstand is zolang weg, want die twee staan op dezelfde plek.
- **Gevonden en hersteld: witte spullen in de menigte.** De menigte tekent alle gasten samen, per vorm één tekenopdracht (`Crowd`). Een ding met zijn kleuren in de hoekpunten (een ijsje, een hoedje, alles uit `item()`) kwam daar helemaal wit uit, omdat het gedeelde materiaal niet naar die kleuren keek. Er is nu een eigen materiaal voor zulke vormen (`matItem`). Dat gold dus ook voor wat gasten kopen en dragen, niet alleen voor de nieuwe telefoon en ster.

Het proefverblijf (`tools/playtest/studio.js`) kan nu ook gasten op een rij zetten: `S.guests(n)` neemt wie er rondloopt, `S.makePeople([{ wheels: 'chair' }, { treat: true }, ...])` maakt ze zelf (een rolstoel, een kinderwagen, een gast met een ijsje), en `S.pokeAll('selfie')` laat ze allemaal dezelfde houding doen.

- **Nagekeken in de browser:** alle twaalf houdingen op meerdere momenten, bij een volwassene en een kind; de zeven houdingen voor rolstoel en kinderwagen; zwaaien, high five, lachen en kletsen bij een gast met een ijsje (het ijsje gaat mee en zit daarna weer bij de mond); het praatwolkje met alle drie de plaatjes.
- **Niet nagekeken:** het geluid, en het praatwolkje op een echte tablet (het gebruikt `:has()` om het naamkaartje te verbergen; een oude browser die dat niet kent laat het kaartje gewoon staan).

## Mooier maken: de tekeningen (29 november 2026)

De vierde ronde van de werklijst in `docs/NIEUW-GEMODELLEERD.md`: alles wat plat getekend is bij het spelen met een dier, de zes nieuwe puzzeltjes en het net van de hekspelletjes. Aan de regels is niets veranderd (`playplan.ts`, `miniask.ts` en `wear.ts` en hun tests zijn niet aangeraakt); alleen wat je ziet is nieuw.

### De balk bij het spelen (`animalplay.css`, `playicons.ts`)

- **Een diertje dat de beweging voordoet.** De knoppen bij het nadoen hadden een dun lijntje als plaatje. Nu doet een oranje diertje elke beweging voor (`moveIcon`): het is één tekening (`pet`) met een houding erbij (waar het staat, hoe ver het gedraaid is, de poten, de kop en de staart), plus een pijl, streepjes of druppels. Zo zijn de veertien plaatjes samen maar een paar regels, en zien ze er als één familie uit.
- **Een eigen plaatje per spelletje** (`gameIcon`): een geel rondje dat boven de linkerhoek van de balk uitsteekt, met de bal, het takje of de strandbal (wat dit dier krijgt), het touw, de borstel of de veer, de trommel, of twee oren boven een struik voor verstoppertje.
- **Sterren:** een lege ster per ronde, en de gouden ster draait erin als je de ronde haalt (`.pp-pip.new`). Eerder waren het grijze sterren die bij elke nieuwe tekst opnieuw opsprongen.
- **Touwtrekken:** links het dier zelf, rechts je hand, ertussen een touw met gedraaide strengen. Het rode lintje moet naar het groene stuk bij je hand.
- **Borstelen en kriebelen:** de borstel of de veer schuift over de meter naar een hartje toe.
- **Rustig:** de sterren staan altijd boven de tekst, zodat de balk niet verspringt als de tekst wisselt; de tekst wisselt met een klein veertje (`retitle`), en knoppen veren zacht in. Wie in zijn apparaat om minder beweging vraagt, krijgt een stilstaande balk.

### De puzzeltjes (`minigame.ts`, `minigame.css`)

- **IJsjes:** een wafel met ruitjes en een dikke rand, bolletjes met een glimmer, bakken met een band in de kleur van de smaak. Is het ijsje klaar, dan gaat er een hapje uit het bovenste bolletje (een rondje met twee tandjes in de kleur van de kaart; alleen opmaak, geen extra code).
- **Kaartjes:** elke gast in de rij heeft een ander hoofd (`passenger`: huid, haar en kapsel). De trui is bij iedereen licht: zo heeft alleen het kaartje een kleur, en daar gaat de vraag over. Een schaartje knipt het goede kaartje en het stukje valt eraf.
- **Afval sorteren:** de negen dingen zijn opnieuw getekend met een lichte en een donkere kant (een opgevouwen krant, een open doos, een tas met een hengsel, een schuine fles, een chipszak, een beker met een deksel, een klokhuis, een bananenschil, een wortel). De bakken zijn rolcontainers met een wiel; de klep scharniert links en zwaait open als er iets in valt, en het ding vliegt er met een draai heen.
- **Warm of koud:** de warmtelamp gloeit zacht en bij het ijsblok dwarrelen sneeuwvlokjes.
- **Het aquarium:** een vis bestaat uit drie lagen die elk iets anders doen: de buitenste zwemt naar de overkant en keert daar om, de middelste deint op en neer met de neus mee, en het plaatje zelf kwispelt. Elke vis heeft zijn eigen tempo, dus geen twee zwemmen dezelfde baan. Verder: wieren met blaadjes die meedeinen, een koraal, een steen, een zeester en een schelp, lichtbundels en opstijgende bellen. Alles is opmaak; er draait geen code per beeldje.

### Het net van de hekspelletjes (`fixgame.ts`)

De dwarsdraden liepen in rechte stukken van staande draad naar staande draad. Nu volgen ze in kleine stukjes dezelfde kromme als het touw erboven (`netDip`), krullen de geknapte eindjes omlaag, zit er een knoopje op elk kruispunt en hebben het touw en de onderrand gedraaide strengen. De palen hebben een kap.

- **Nagekeken in de browser:** de balk bij nadoen (met echte tikken: de knop wordt groen en de ster goud), touwtrekken, borstelen, kriebelen en de trommel, ook op een smal scherm (390 en 320 breed); alle veertien bewegingen en de tien plaatjes van de spelletjes naast elkaar, groot en op knopgrootte; de ijsjes, de kaartjes, het afval, warm of koud, het aquarium en het net, elk met echte tikken en slepen tot en met de ster of 'Zo goed als nieuw'.
- **Niet nagekeken:** het geluid, en een echte tablet.

## Mooier maken: het hekje langs de weg, de voeremmer en het naambord (29 november 2026)

De vijfde ronde van de werklijst in `docs/NIEUW-GEMODELLEERD.md`: drie dingen in de wereld, alle drie in `view.ts`.

- **Het lage hekje langs de weg (`setBoundary`).** De palen zijn rond en gedraaid (`FENCE_POST`: een voet, een schacht, een kraag en een bolletje). Om en om is het bolletje een lichtje in het materiaal van de lantaarns: overdag zacht geel, 's avonds gloeit het. Bij de poort en op de hoek staat een dikke, hogere paal met een lantaarntje (een voetje, een lichtje en een dakje). De planken zijn niet meer allemaal gelijk: ze verschillen een haartje in hoogte, hier en daar staat er een scheef en af en toe is er een gezakt. Welke dat zijn hangt af van de plek en niet van het toeval, dus het hekje ziet er na het kopen van grond of het herladen hetzelfde uit. In het gras erachter staan plukjes bloemen in vijf kleuren; ze hebben een eigen materiaal en zijn in de winter weg (`FENCE_BLOOM_MAT` in `applySeason`). Het hekje is nu een groep van drie onderdelen: het hout, de lichtjes en de bloemen.
- **Licht in de nacht.** De nacht is een donker vlak over het beeld met een gat bij elk licht (`drawNight`). De lichtjes van het hekje geven daar nu ook een kringetje in (`fenceLights`): klein bij een gewoon lichtje, groter bij een lantaarntje. Zonder dat zou je ze 's nachts niet zien.
- **De voeremmer aan het glas (`BUCKET_GEO`).** De emmer was een tienhoek met rechte randen. Nu is hij gedraaid (zestien kanten) met een omgekrulde rand en een voetring, hangen de haken in een boog over het glas, heeft het hengsel een houten greep en staat er een wit visje op de kant van het glas. Het gootje is een plankje met opstaande randen en een dwarslatje onderaan. De maten zijn gelijk gebleven: het voer ligt op dezelfde plek en de voerder en de dieren hoeven niets anders te doen. Het is nog steeds één onderdeel met kleuren in de hoekpunten.
- **Het naambord boven de ingang (`setParkName`).** Het bord heeft ronde hoeken (een plank met ronde hoeken, liggend gemaakt en rechtop gezet) en een boog erbovenop met een gouden pootafdruk. De naam wordt getekend met een lichte rand eronder, zodat de letters in het hout lijken te liggen, met een pootje ervoor en erachter als de naam kort genoeg is. De twee vlaggetjes zijn losse onderdelen en wapperen om hun stok (`stepNameFlags`): twee draaiingen per beeldje, verder niets.

- **Nagekeken in de browser:** het hekje van dichtbij in de loopstand (de poortpaal met zijn lantaarntje, de lichtjes, de bloemen, een scheef plankje), van boven in het gewone beeld, bij echte nacht in het spel (de kringetjes licht langs de weg) en in de winter (de bloemen zijn dan weg); de voeremmer van buiten door het glas en van binnen uit de bak, met vis erin; het naambord met een korte naam (met pootjes) en met een lange naam (zonder), en de vlaggetjes op twee momenten (ze staan dan anders).
- **Niet nagekeken:** een echte tablet.

## Mooier maken: de loopstand en het gereedschap in je handen (29 november 2026)

De zesde en laatste ronde van de werklijst in `docs/NIEUW-GEMODELLEERD.md`: wat je in de loopstand ziet gebeuren (deel 4) en het gereedschap in je handen (deel 7). De regels zijn gelijk gebleven: `tooluse.ts` (hoe lang een klus duurt, wanneer het gebeurt) is niet aangeraakt, en in `walk.ts` is er alleen een regel bijgekomen.

### Je eigen arm (`arms.ts`)

Het gereedschap had blokjes als handen. Nu is het overal de hand van het spelen met een dier (`playtoys.ts`), met een arm erbij die geen botten nodig heeft: de hand hangt aan het ding dat je vasthoudt en beweegt daarmee mee, en de mouw is een los onderdeel dat elk beeldje van je pols naar je elleboog wijst (rechts- of linksonder, net buiten beeld). Zo buigt je pols vanzelf als de bezem zwaait of de emmer kantelt. Om een steel draait de hand ook nog zelf naar je elleboog toe (`onStick`). Je linkerhand is dezelfde hand in spiegelbeeld. Dezelfde arm houdt nu ook vast wat je van een kraam krijgt (`walkhand.ts`); dat wordt daarom nu op dezelfde manier vooraan getekend als het gereedschap (eerst de diepte wissen, dan gewoon met diepte tekenen), zodat vingers en ijsje goed voor en achter elkaar zitten.

### Het gereedschap (`walktool.ts`, `carefx.ts`)

- **Bezem:** een steel met een lusje, een rood blok met ronde hoeken, en haren die meebuigen met de haal: de punten blijven achter bij het blok (een scheve matrix op de haren, er verandert geen vorm).
- **Prikker:** het afval bungelt aan de punt en verdwijnt in een groene vuilniszak die aan je zij omhoogkomt.
- **Voeremmer:** dezelfde ronde emmer als aan het aquarium. Hij staat op je open hand. Eerst lag je hand over de rand, maar dan hing je arm bij het kantelen precies voor het voer dat eruit valt; nu komt je hand bij het kantelen rechts tegen de bodem te liggen.
- **Tuinslang:** een spuitpistool met een hendel. De druppels zijn nu één tekenopdracht en worden hergebruikt (eerder kwam er per druppel een nieuw ding bij); elke druppel rekt uit langs zijn vaart, zodat het één straal lijkt. Waar het water uit je hand neerkomt hangt nevel, en na een tel spuiten staat er een regenboogje boven het dier.
- **Bukken:** bij vegen, prikken en voeren zakken je ogen een stukje en buig je naar voren (`eyeDip` en `eyeLean` in `view.ts`).

### Wat je ziet gebeuren (`walkfx.ts`)

- **De fontein:** een gouden muntje tolt met een boog uit je hand in het water, tussen jou en het midden, met een plons en drie kringen die uitlopen.
- **Bloemen:** je buigt voorover, en er dwarrelen vlinders met klappende vleugels en bloemblaadjes op.
- **De prullenbak:** wat je vasthoudt vliegt tollend in de bak, en de bak veert ervan.
- **Het bankje:** je eigen benen in beeld, met voeten die om en om wiebelen; je leunt een beetje achterover.
- **De wc:** in plaats van een zwart beeld een houten deur met een hartje die voor je dichtzwaait en weer opengaat, met een lampje binnen. Het is een plaatje over het beeld heen: de wc heeft geen vaste deur, je gaat naar binnen aan de kant waar je staat.
- **Poorten:** het deurtje van een poort is een eigen onderdeel geworden (`GATE_DOOR_GEO`) en zwaait van je af open als je er vlak voor staat. Het valt dicht als je erdoor bent.
- **Dieren:** je glijdt zacht om een dier heen in plaats van erdoorheen (`stepAside` in `walk.ts`, vier tests). Een hek houdt je daarbij gewoon tegen.
- **Verstoppertje:** het donkere vlak daarvoor werd pas gemaakt als je een keer naar de wc was geweest; het is er nu altijd.

- **Nagekeken in de browser:** de bezem (alle fasen, de haren die buigen, de rusthouding met twee handen), de prikker met de zak, de emmer bij een voerbak, de tuinslang met nevel en regenboogje bij het varken; een echte tik op een poepje (de bezem komt, veegt en het poepje is weg); een ijsje, een beker, een ballon en friet in je hand, en een hap nemen; het muntje, de plons en de kringen; ruiken aan de bloemen; iets in de prullenbak gooien; op het bankje zitten; de deur van de wc dicht en open; een poort van voren (op een liggende en op een staande rand) en weer dicht.
- **Niet nagekeken:** het geluid; een echte tablet; om een dier heen glijden is alleen met de tests gecontroleerd en niet met de hand gelopen (het venster waarin getest is, loopt niet op echte tijd); en je eigen hand die omhoogkomt bij een high five van een gast is niet gemaakt.

## Een harde scheet op de wc (30 november 2026)

Een wens van Max: ga je in de loopstand naar de wc, dan laat je voor het doortrekken een harde scheet.

- **Het geluid:** `toilet.fart` in `tools/voice/sounds.json`: drie opnames met elk een eigen omschrijving (een lange lage, een die hoog begint en zakt, en een die pruttelt), gemaakt met `node tools/voice/build.mjs sfx --only toilet.fart`. Hij klinkt ruim twee keer zo hard als de andere geluiden op de wc (`volume: 1.4`). De opnames worden bij het binnenlopen alvast opgehaald (`preload()` in `audio.ts`), zodat de scheet ook op een trage verbinding op tijd komt.
- **Het beeld** (`toiletToot()` in `game.ts`, `.wd-toot` in `style.css`): je veert op van de klap, de deur rammelt en bolt in zijn scharnieren, het lampje zwaait en flakkert, er walmen zeven groene wolkjes van onderen omhoog en er plopt een woord in beeld ('Prrrt!'). Alles loopt op dezelfde klok als de deur, dus het klopt ook als het beeld hapert. Wie op zijn apparaat om weinig beweging vraagt, krijgt alleen de wolkjes en het woord.
- **De volgorde** staat nu op één plek (`TOILET` in `game.ts`): de deur dicht, plassen, de scheet na 2,6 tellen, doortrekken na 4 tellen, de deur open, en na 5,6 tellen sta je weer buiten. Het bezoek duurt daardoor anderhalve tel langer dan eerst.
- **Nagekeken in de browser:** het hele bezoek stap voor stap, met schermafdrukken van het begin, het midden en het eind van de scheet en van de deur die weer opengaat. Ook gemeten welke opnames wanneer en hoe hard beginnen: de scheet na 2,63 tellen op volume 0,56, het doortrekken na 4,03 tellen op 0,24. De drie opnames zijn doorgemeten: alle drie op volle sterkte, laag (het meeste geluid zit onder de 600 Hz, de toon schommelt tussen 50 en 170 Hz) en ruim een tel lang.
- **Niet nagekeken:** er is niet naar geluisterd. Bevalt een opname niet, verander dan zijn omschrijving in `sounds.json` en draai het gereedschap opnieuw: alleen die opname wordt dan opnieuw gemaakt.

### Schoolletters bij het woordspelletje (30 november)

Kinderen die net leren lezen herkennen de letters van een gewoon lettertype niet altijd (vooral de a en de g). Het woordspelletje tekent daarom zelf schoolletters (`letters.ts`): kleine letters met een ronde a en g (een rondje met een stokje), een rechte y en geen schreefjes, als lijnen met ronde uiteinden alsof ze met een dikke stift geschreven zijn. Op elk apparaat hetzelfde en zonder lettertype van internet.

### Wisselende moeilijkheid bij de puzzeltjes (30 november)

De puzzeltjes worden niet meer elke keer op dezelfde manier moeilijker. Elk puzzeltje krijgt een eigen extra moeilijkheid (0, 1 of 2) en elke vraag kan een stapje makkelijker of moeilijker uitvallen; de eerste vraag blijft makkelijk (`VARY`, `stepFor` in `miniask.ts`). Dat geldt voor tellen, de meeste, memory, hoort er niet bij, rijtje, kassa, ijsjes, kaartjes, afval, warm of koud en het aquarium. Het woordspelletje heeft nu ook woorden van 4 en 5 letters (beer, eend, geit, boom, ster, zebra, panda, paard, giraf, taart en meer); de moeilijkheid kiest de lengte (`wordLength`).

### De puzzeltjes mooier en gevarieerder (30 november)

Alle negentien puzzeltjes zijn opnieuw opgemaakt en wisselen meer af (`minigame.ts`, `minigame.css`, logica met tests in `miniask.ts`).

- **Gedeelde look:** elke puzzel heeft een eigen kleur (`data-kind` op de kaart, met `--mg-tint`, `--mg-edge`, `--mg-accent`), witte ronde tegels die even groot zijn, grote plaatjes in het midden, en getal-antwoorden met stippen in rijtjes van vijf.
- **Getallen:** som met twee bakjes plaatjes; tellen op een rij, in een rekenrek, los in het gras of in een kring; de meeste en soms de minste; volgorde ook van groot naar klein of van veel naar weinig, en bij moeilijk vier tegels; rijtjes met plaatjes, kralen of maten en een wisselende lengte; hoort er niet bij met een ander ding, een andere kleur of een op zijn kop; memory met kaartjes die echt omdraaien en een andere achterkant per ronde; woord met een schrijflijn.
- **Plaatjes-quiz:** elk een eigen podium (toneeltje met gordijnen voor de schaduw, tafelkleed voor eten, nachtlucht voor slapen, luidspreker voor geluid, warm-oranje en ijsblauw, een stukje stoep voor afval). Soms omgekeerd: welke schaduw, wie eet dit, waar slaapt dit dier, wie wil het warm of koud, wat hoort in deze bak. Drie of vier keuzes, bij afval soms twee bakken; het aquarium soms alleen vegen of alleen afval vissen.
- **Winkeltjes:** de kassa is een winkeltje met luifel, prijskaartje en een kassa die meetelt; soms twee dingen tegelijk of munten uit een portemonnee, en vanaf moeilijk een munt van twee. De ijssalon met horen of bekertje, en soms een kers, wafeltje of parasolletje erop. Het kaartjeshokje met de rij gasten; soms gaat het om het plaatje op het kaartje in plaats van de kleur.

## De afvalbak tegen een hek (1 december 2026)

Een bankje dat je tegen een hek zet, kijkt naar het hek: zo kijk je naar de dieren. Voor een afvalbak was dat verkeerd, want dan zat de klep aan de kant van het hek en kon niemand erbij. Een afvalbak tegen een hek staat nu met zijn rug naar het hek en zijn klep naar buiten (`edgeAway` in `game.ts`; `away` in `EdgePose` en bij `edgePose` in `people.ts`). Het doorzichtige voorbeeld bij het neerzetten staat al goed, en bakken die er al stonden draaien vanzelf mee. Langs een pad verandert er niets: daar kijkt de bak naar het pad.

## Natuur komt stap voor stap vrij (1 december 2026)

Eerst stonden alle tien de dingen van Natuur tegelijk in het menu, vanaf level 9. Dat was veel voor iets wat je toen niet nodig had: voor de dieren telde een den hetzelfde als een boom of een palm, en kiezels hetzelfde als een steen of een rots. (Dat laatste is later op dezelfde dag veranderd: zie 'Lievelingsnatuur' hieronder.)

Natuur begint nu met vier dingen, van elke soort één: **graspol** en **bloemetjes** (planten), een **steen** en een **boom**. Daarmee is elke natuurwens van de boerderij te vervullen. De rest komt er één voor één bij (`from` bij `PROP` in `data.ts`, de lijst van het moment geeft `wildProps`):

| Na zoveel gehaalde levels | Erbij |
|---|---|
| 11 (de savanne begint) | Struikje |
| 14 | Kiezels |
| 17 | Rots |
| 20 (het oerwoud begint) | Palm |
| 23 | Varen |
| 30 (het ijs begint) | Den |

- Het zijn steeds levels waarin er niets kleins voor het park vrijkomt (dat is na 10, 12, 15, 18 en 21).
- Wat erbij komt staat op de kaart van het gehaalde level en krijgt een sterretje in het menu, ook op de knop Natuur.
- De tuinman plant alleen wat de speler zelf ook al kan neerzetten.
- **Een ouder spel:** wat er al staat blijft staan. Wie nog niet ver genoeg is, kan er alleen even geen nieuwe van neerzetten.

## Het park is groter (1 december 2026)

Max vroeg of het park nog past tot level 50. De rekensom: alle 54 soorten in hun kleinste verblijf vragen 746 tegels, van elk gebouw één 302, en met paden en extra kramen kwam het op 1350 tot 1450 van de 1584 tegels. Een kind dat ruim bouwt en elk dier houdt, zat rond level 42 tot 46 vol. Daarom zijn de stroken breder gemaakt.

- **De maten** (`grid.ts`): `PLOT` is 12 in plaats van 8. Het beginpark blijft 28 bij 28; met de drie stroken is het 52 bij 40 = 2080 tegels (was 44 bij 36 = 1584). Een strook kost nog steeds 75 munten, voor anderhalf keer zoveel grond.
- **Een ouder opgeslagen park** schuift vier tegels op, zodat het weer midden tegen de voorkant ligt en het pad aan de ingang vast blijft. Dat deed het spel al voor nog oudere, kleinere parken (`gw`, `gh` in het opslagbestand en de verschuiving in `load`); alles gaat mee: grond, hekken, dieren, gebouwen, natuur, versiering, slijtage, overwegen, gasten en personeel. De sneeuwpoppen gingen nog niet mee: die schuiven nu ook op. De kabelbaan slaat zijn maatje en tussenpalen op als afstand vanaf het huisje, dus die klopt vanzelf.
- **Wie een strook al had**, heeft hem nu in de nieuwe breedte: vier tegels grond cadeau.
- **Beeld:** alles rekent met `W` en `H`, dus de grond, de weg, de mist aan de rand en de schaduw groeien mee. Er staan evenveel bomen per stuk grond rond het park (232 in plaats van 190), en je kunt iets verder uitzoomen (tot `W - 2`), zodat het hele park weer in beeld past.
- **Nagekeken in het spel:** het testpark uit het oude raster (level 31, met een gekochte strook links, natuur, versiering en slijtage erbij gezet) laadt goed: elk gebouw, elke grondtegel en elk dier staat precies vier tegels verder, de trein en de kabelbaan zitten nog vast, en de strook links is 12 breed. Stroken kopen werkt; het bewaarde park heeft daarna 2080 tegels.

## Lievelingsnatuur: het maakt uit welke plant, steen of boom (1 december 2026)

Max: "maak wel echt onderscheid tussen kiezels, stenen, grassoorten, dat het uitmaakt welke soorten ze willen, net als bomen". Tot nu toe telde het spel alleen bomen, planten en stenen; welke je neerzette maakte niet uit.

- **Elk dier heeft één lieveling per soort natuur** (`WILD_FAV` en `wildFav` in `data.ts`): een lievelingsboom (boom, palm of den), een lievelingsplant (graspol, bloemetjes, struikje of varen) en een lievelingssteen (steen, kiezels of rots). Wie niet in de lijst staat wil een gewone boom, graspollen en een steen.
- **De regel:** alleen de lieveling telt voor 'genoeg'; alles van die soort samen telt voor 'te veel'. Hoeveel het er moeten zijn is niet veranderd (`wildRange`). Een graspol bij de zebra mag dus, maar helpt hem niet: hij wil struikjes.
- **Wie wil wat:** op de boerderij willen de grazers graspollen en het varken, de kip, de eend en het konijn bloemetjes. Op de savanne struikjes, en vanaf de kameel kiezels; de olifant en de cheeta willen een rots. In de jungle palmen en varens (de panda een gewone boom met varens, de pauw bloemetjes). Op het ijs dennen en rotsen; de pinguïn, de zeehond en de walrus liggen op kiezels. In de laatste wereld door elkaar: de flamingo kiezels, de bever varens, de koala struikjes, de rode panda een den.
- **Het past bij wat vrijkomt:** een dier krijgt nooit een lieveling die er nog niet is als het zelf komt (test). Zo krijgen het struikje, de kiezels, de rots, de palm, de varen en de den elk een reden op het moment dat ze in het menu komen. Elk natuurding is van minstens twee dieren de lieveling.
- **Rotsen** nemen een hele tegel. Alleen grote dieren willen ze (olifant, cheeta, tijger, panter, ijsbeer, wolf, beer), nooit meer dan drie in hun kleinste verblijf. De jak en de zeehond willen veel stenen en houden daarom kleine.
- **Vriendjes** (`PALS`) hebben dezelfde lievelingen, of er is plek voor allebei (test).
- **Wat je ziet:** in het wolkje boven het dier staat het plaatje van precies dat ding met hoeveel er nog bij moeten; staat er te veel, dan het ding waar het meest van staat en dat niet de lieveling is. In het menu van het dier staan drie vakjes met zijn lievelingen en een balkje. Onder de knop Natuur staat een hartje op alleen het ding dat een dier nu mist. Zet je iets neer, dan is de smiley groen als het de lieveling is waar het dier te weinig van had, geel als het mag maar niet helpt, en rood als er te veel staat.
- **Wat je hoort:** de verzorger noemt wat er bij moet, voor alle dieren dezelfde zin per ding ("Een dier wil kiezels in zijn verblijf. Kijk bij Natuur."): tien zinnen (`alert.wild.more.*`). De twee zinnen voor 'te vol' zeggen nu: haal weg wat het niet nodig heeft.
- **Een ouder spel** (`favorWild`, één keer, onthouden als `favs` in `told`): wat er al in een verblijf staat, wordt de lieveling van wie er woont (een graspol wordt een struikje, een steen wordt kiezels), zodat een dier dat tevreden was dat blijft. Wat een andere maat heeft (een rots voor een steen) zet de tuinman er gratis bij, en wat dan te veel is haalt hij weg. De verzorger vertelt het één keer.
- **Nagekeken in het spel:** een oud park met graspollen en stenen bij een kangoeroe, een neushoorn, een aap en een varken: na het laden stonden er struikjes, kiezels, een palm en bloemetjes en vroeg geen dier iets. Kiezels weggehaald bij de kangoeroe: het menu toont een rood vakje met kiezels, en onder Natuur staat het hartje alleen op Kiezels.

## Alles komt een keer aan bod in de levels (1 december 2026)

Max: "het aquarium is onderbelicht en ook het treintje, doe dat je soms meer dingen moet doen dan drie missies voor één level", en: "dat geldt voor wel meer dingen die zonder vermelding erbij komen". Veel dingen kwamen vrij zonder dat een level erom vroeg; een kind dat alleen de opdrachten volgt, kwam ze nooit tegen.

Zeventien levels hebben er een opdracht bij (de tabel bij 'Levels' is bijgewerkt). Daarmee hebben zeventien levels drie opdrachten, negenentwintig vier en drie vijf (level 37, 40 en 50); eerst hadden er drieëndertig drie.

| Level | Erbij | Waarom daar |
|---|---|---|
| 7 | 3 versieringen in het park | De knop Park is er sinds level 6 |
| 10 | 6 keer natuur in je verblijven | Natuur is er sinds level 9 |
| 12 | Schuilhut | Het weer is er sinds level 11 |
| 18 | Schminktent | Vrij sinds level 18 |
| 21 | Uitkijktoren | Vrij sinds level 21 |
| 23 | 3 blije dolfijnen | De dolfijn is er sinds level 21 |
| 24 | Showtribune | Moet tegen de bak van de dolfijnen |
| 25 | Restaurant | Vrij sinds level 25 |
| 28 | 3 blije roggen | De rog is er sinds level 24 |
| 29 | Treinhalte | Vrij sinds level 28 |
| 31 | 6 gasten in het treintje | Twee levels na de halte |
| 32 | Botsauto's | Vrij sinds level 31 |
| 33 | 8 gasten in de botsauto's | Het level erna |
| 34 | 2 blije haaien | De haai is er sinds level 28 |
| 36 | Reuzenrad | Vrij sinds level 36 |
| 37 | 8 gasten in het reuzenrad | Het level erna, terwijl je voor de zweefmolen spaart (in level 38 erbij duurde het te lang: twee ritjesopdrachten na elkaar) |
| 40 | 2 blije orka's | De orka is er sinds level 36 |

- **Twee nieuwe soorten doelen** (`decor` en `wild` in `data.ts`, `levels.ts`): zoveel versieringen in het park, en zoveel stuks natuur in de verblijven. Het handje wijst naar de knop Park of Natuur.
- **Een zeedier als doel** krijgt een eigen zin, zodat een kind hoort wat erbij komt kijken: "Bouw een bak van glas met water erin en maak daar 3 dolfijnen blij." (`goal.happy.aqua`).
- **Een ritje in het treintje telt nu mee** (en in de kabelbaan ook): dat deed het nog niet, omdat geen level erom vroeg.
- **Niet te veel tegelijk** (test): nooit twee grote dingen om voor te sparen in één level (een gebouw vanaf 50 munten of een groep zeedieren), een ritje vraag je pas als de attractie er in een eerder level al moest komen, en de showtribune komt na de dolfijnen.
- **Niet gedaan:** de kabelbaan (twee huisjes met tussenpalen is te lastig om te eisen), het kijkvenster en de kinderboerderij hebben nog geen opdracht.
- **De proefspeler** (`tools/playtest/autoplay.js`) kan nu ook een bak van glas bouwen (op de strook links, met een voeremmer), de showtribune tegen de bak van de dolfijnen zetten, een treinhalte met zeven tegels spoor aanleggen en versiering neerzetten.
- **Wat de proefspeler liet zien (1 december):** de snelle proefspeler (foutloos, de kas wordt bijgevuld) haalde met het grotere park, de lievelingsnatuur en de nieuwe opdrachten alle 50 levels zonder een dier kwijt te raken; hij vulde de kas 70 keer bij. De langste levels: 29 (659 tellen, door de 4 knuffels), 31 (617, de 16 blije gasten vielen in de nacht), 46 (595) en 50 (513). De zes treinritjes van level 31 duurden in een eerdere ronde 214 tellen. Als kind (één handeling per acht tellen, kas nooit bijgevuld) is hij deze ronde niet gedraaid: of de munten voor de dure zeedieren (135 voor drie dolfijnen) dan ook kloppen, is dus nog niet gemeten.
- **Hoe hij draaide:** Playwright staat niet op deze computer. De proefspeler liep daarom in de browser van het spel zelf (`await import('/@fs/<pad>/tools/playtest/autoplay.js')` en dan `T.run(50)`). Let op: verander je intussen iets in `src` of `public`, dan laadt de pagina opnieuw en is de ronde weg.

## De schminktent: drie gezichten kiezen (1 december 2026)

Max: "schminkopties moet ik ook drie kunnen kiezen en die moeten dan gekozen blijven". Eerst koos je één gezicht voor het volgende kind en sprong de tent daarna terug naar 'verrassing'.

- **Kiezen:** in het menu van de tent zet je gezichten aan en uit, hooguit drie tegelijk (`PAINT_SLOTS`, `paintToggle` in `guestfun.ts`). Kies je een vierde, dan valt de oudste keuze af, net als bij een kraam.
- **Wat de kinderen krijgen:** elk kind krijgt door het toeval een van de gekozen gezichten (`paintNext`). Staat er niets aan, dan is het een van alle vier.
- **De keuze blijft staan:** na het schminken wordt ze niet meer gewist, en ze wordt met het spel bewaard (het veld `sells` van de tent, dat er al was).
- De vraag in het menu is nu: "Welke gezichten? Kies er drie."

## Vuil op de vacht: vlekken in plaats van losse stofjes (1 december 2026)

Max: "als de dieren vuil zijn is het lelijk, zeker in pov". Het vuil waren zes bruine schijfjes per dier, die aan het hele model hingen en niet aan zijn lijf: ging het dier liggen, rollen of springen, dan zweefden ze ernaast. En omdat elk dier dat wacht tot het vies mag worden op 0,88 stof blijft hangen, had bijna elk dier ze altijd, met om de paar tellen bruine brokjes die opspatten.

- **Vlekken in de vacht zelf** (`dirt.ts`): elk dier krijgt zodra het nodig is eigen materialen, en de tekenkaart tekent het vuil op de plek van het model in rust. Het zit dus vast aan het lijf, in elke houding, en van dichtbij (de loopstand) zie je vlekken met een scherpe rand en een donkerdere kern. Geen losse dingen meer om het dier heen.
- **De kleur past bij de vacht:** op een lichte vacht donkerder en bruiner, op een donkere vacht (gorilla, panter) licht en stoffig. Dat gaat per punt, dus een zebra of panda krijgt op wit en op zwart de goede kleur.
- **Het gezicht blijft bijna schoon:** op de kop ligt de drempel hoger (de botten `head` en `lids`), zodat de ogen en de snuit herkenbaar blijven.
- **Stof en modder zijn twee lagen:** stof overal, modder (van het rollen) donkerder en vooral onderaan: poten, buik en flanken.
- **Een vies dier valt op** (`dirtCover` in `care.ts`): tot het gewassen wil worden zijn het een paar vlekjes (hooguit 0,2), daarna ineens flinke vlekken (vanaf 0,75). Eerst zag bijna elk dier er even vies uit.
- **Stuiven** doet alleen nog een dier dat gewassen wil worden (`DUST.puffs` is nu gelijk aan `DUST.dirty`), met een zacht stofwolkje op de grond in plaats van brokjes.
- **Wassen:** de vlekken spoelen in ruim een tel weg; ze komen er ook zacht bij (`Animal.soil`).
- **De glimmende vacht** (na het borstelen, of een zeldzaam glimmend dier) gebruikt dezelfde eigen materialen (`ownSkins` in `animal.ts`): glans en vuil zitten elkaar niet in de weg.
- **Waar je op moet letten:** de vormen van de modellen zijn ingepakt, dus elke vorm loopt van -1 tot 1, hoe groot het dier ook is. De grootte van de vlekken wordt daarom omgerekend met de echte hoogte van het model (`dirtLook`); zonder dat kreeg de ijsbeer vlekken als een legerpak.
- **Bekeken** in het spel, van boven en in de loopstand, op varken, neushoorn, ijsbeer, gorilla, zebra, panda, geit, giraf, olifant en papegaai. Niet op elk van de andere soorten apart.

## De dokter: een prik en gips erbij (1 december 2026)

Max: "doe bij het dokterspel ook iets van een spuit in het lijf of een gipsverband aanbrengen". Het zijn er allebei geworden: de dokter heeft nu negen spelletjes (`vetgame.ts`, `vetplan.ts`).

- **Een prik** (`shot`): op het dier klopt een blauw rondje. De spuit volgt je vinger; zet de naald op het rondje en houd vast, dan duwt de zuiger het drankje erin (1,4 tel; de balk onderaan loopt vol tot de ster). Loslaten mag, de spuit loopt niet terug, en vijf losse tikjes op het rondje doen het ook. Ergens anders gebeurt er niets. Het dier schrikt één keer even, en aan het eind zit er een pleister op de plek.
- **Gips** (`cast`): het dier steekt zijn zere poot uit (de poot van dichtbij, in de kleur van het dier; het plaatje schuift naar de hoek, net als bij tanden poetsen). Veeg met de rol heen en weer over de poot: per hoogte komt er een winding omheen, vijf in totaal. Zit alles erom, dan staat er een hartje op het gips.
- **Geen poten, geen gips:** een dolfijn, rog, haai of orka krijgt dit spelletje niet (`LEG_GAMES`, `skip` bij `playVet`).
- Twee nieuwe plaatjes (`syringe`, `bandage`), de uitleg in het Nederlands en Engels, en vier nieuwe stemmetjes. Uitproberen kan op `minispel.html` (de knoppen Prik en Gips).
- **Nog niet:** de poot is voor elk dier dezelfde tekening (alleen de kleur verschilt); een vogel of pinguin krijgt dus ook een gewone poot.

## Loon naar gewerkte tijd (1 december 2026)

Max: "in de nacht stopt het loon van de per uur betaalde werknemers dan toch wel?" Dat deed het maar half: een werker die thuis was, werd bij de loonbeurt overgeslagen, maar zo'n beurt komt elke twee minuten en het personeel is per nacht maar ruim anderhalve minuut weg. Viel de beurt net buiten die tijd, dan betaalde je gewoon het volle loon; viel hij erin, dan was het hele uur gratis.

- **Nu:** elke werker telt de tellen dat hij in het park is (`Worker.worked`). Bij de loonbeurt krijgt hij daar loon over (`wageFor` in `data.ts`): 1 munt per minuut, dus 2 per uur zoals voorheen. Was hij een stuk van het uur naar huis, dan is het minder; de rest die nog geen hele munt waard is, blijft staan voor de volgende keer. Over een hele dag betaal je zo precies de tijd dat hij er was.
- **Per nacht** scheelt dat ongeveer 2 munten per werker, elke nacht (eerst soms 2 en soms niets).
- **Lopen naar de poort telt mee:** een werker die zijn klus afmaakt of nog naar de poort loopt, is er nog en bouwt loon op.
- **Geen geld:** een werker die niets kreeg, wacht. Wat hij te goed heeft blijft staan, maar loopt niet op zolang hij wacht; bij de volgende beurt betaal je dat bedrag en gaat hij weer aan het werk.
- **Net aangenomen:** een nieuwe werker betaalt bij zijn eerste beurt alleen de tijd sinds hij kwam (eerst meteen een vol uur).
- De tellen worden met het spel bewaard (`worked` bij `staff`); een ouder spel begint op nul.
- **Niet in het spel gemeten:** de regel is met tests nagerekend (een dag van tien uur, met en zonder nacht), niet een hele nacht lang in het park bekeken.

## De kaart van het restaurant (1 december 2026)

Max vroeg wat het restaurant doet, en zei toen: "maar ik kan er niks instellen". Een tik op het restaurant gaf alleen de knop Draaien.

- **De kaart:** tik op het restaurant en kies vier dingen uit al het eten en drinken dat er in dit level is (friet, pannenkoek, hotdog, limonade, melk, sap): `SHOP_SLOTS.restaurant`, `productsFor('restaurant')`. Kies je een vijfde, dan valt de oudste af; er blijft altijd minstens één ding staan. Een nieuw restaurant begint met de eerste twee soorten eten en de eerste twee soorten drinken (`menuStart`); een restaurant uit een ouder spel krijgt die kaart bij het laden.
- **Wat de gast krijgt** (`menuServe` in `data.ts`): één ding te eten en één ding te drinken van de kaart, het liefst waar hij om vroeg. Dat telt mee bij 'verkocht' (een opdracht als 'verkoop vier pannenkoeken' kan dus ook in het restaurant), en je ziet de plaatjes opzweven.
- **Het maakt uit wat je kiest:** staat er geen drinken op de kaart, dan krijgt de gast geen drinken: hij houdt dorst en je verdient één munt in plaats van twee. Wie dorst heeft, komt dan ook niet naar dit restaurant (`menuHas` in `spotBeside`). Andersom net zo met alleen drinken.
- **In de loopstand** kies je aan tafel uit dezelfde kaart (`walkOffer`).
- **Niet gemeten:** hoeveel een kaart met alleen eten of alleen drinken de kas scheelt; en een gast aan tafel heeft nog niets zichtbaars in zijn hand.

## Vlaggen in je eigen kleur (1 december 2026)

Max: "laat mezelf ook de kleuren van vlaggen kunnen instellen".

- **Vlag:** tik met de hand op een vlag en kies uit acht rondjes, elk een doek met een streep (`FLAG_COLORS`: rood met geel is de gewone, dan blauw, groen, geel, oranje, roze, paars en wit). Het doek is per kleur één keer gemaakt (`flagCloth` in `view.ts`).
- **Vlaggetjes:** tik op een paal met vlaggetjes en kies de kleuren van de slinger die bij die paal begint (`BUNTING_COLORS`): bont (de gewone), rood-wit-blauw, oranje, of één kleur (rood, geel, blauw, groen, roze, paars). Elke paal kan dus een andere slinger hebben.
- De keuze wordt met het spel bewaard (`color` bij de versiering); een kleur die niet bestaat wordt de gewone (`colorIndex`).
- De slingers bij een verjaardag aan een gebouw blijven bont.
- **Nog niet:** het palet van de lichtsnoeren kun je niet kiezen, en wie een vlag weghaalt en opnieuw neerzet begint weer met de gewone kleur.

## Elk speeltoestel beweegt als het gebruikt wordt (1 december 2026)

Een aantal toestellen stond stil terwijl een dier of een kind ermee speelde. Alles is in het spel zelf nagemeten met een nieuw proefhulpje (`tools/playtest/toestellen.js`): het zet elk stuk speelgoed met een dier en elk toestel met kinderen in een proefpark, laat ze spelen en meet hoe ver elk onderdeel van zijn plek komt.

### Wat stilstond

- **Speelgoed van de dieren:** het klimrek, de heuvel en de rotsen (het dier stond er ineens bovenop en het ding deed niets), de tunnel, de vijver en de waterval (alleen een trilling van 2,5 procent, niet te zien), de warmtelamp en het ijsblok (niets).
- **Toestellen van de gasten:** de glijbaan (alleen het kind bewoog), de kruipheuvel (alleen de vlag), het springkussen (4 procent inveren), de zandbak (alleen de arm van de graafmachine) en de ballenbak (de ballen deinden ruim een centimeter).
- **Wat al goed bewoog en niet is aangeraakt:** bal, stam, autoband, wipplank, slingerbal, kruipboog, bandenschommel, klimpaal, hoepel, struik en bloemperk; schommel, wipwap, wipkip, trampoline, klimkasteel, draaimolentje, nestschommel, waterspeeltuin, tokkelbaan en piratenschip.

### Speelgoed van de dieren

De sommen staan in `toymotion.ts` (met tests in `toymotion.test.ts`), het beeld in `poseToy` en `poseFall` in `view.ts`. Het dier en het ding rekenen met dezelfde tel, net als bij het speelgoed met een los onderdeel.

- **Klimrek:** een dier loopt naar de tegel voor de ladder (`toySpots`), klimt de ladder op en stapt bovenaan de vlonder op (het kunstje `climb` van de klimpaal, nu met `climbGo` voor de weg ernaartoe). Een vogel fladdert in een paar slagen omhoog. Het touw met de ring is een los onderdeel geworden (`TOY_PIVOT.frame`): het slingert tijdens het klimmen en bungelt daarna uit. Is de tegel voor de ladder niet vrij, dan klimt het dier onder het klimrek omhoog (dat is niet van dichtbij bekeken).
- **Heuvel en rotsen:** het dier loopt de helling op (`slopeLift`: de heuvel is rond, de rotsen hebben een trede) en ook weer af, in plaats van er ineens bovenop te staan. Boven wuiven het gras en de bloemen na en veert de heuvel een beetje in; bij de rotsen ligt de bovenste kei los en wiebelt hij.
- **Tunnel:** de planken van de boog kantelen om en om de andere kant op zolang het dier erin zit: ze rammelen. Steekt het dier alleen zijn kop erin, dan is het veel minder.
- **Vijver:** het water klotst, er lopen kringen van het midden naar de rand (twee nieuwe onderdelen, alleen te zien tijdens het drinken), het riet wuift om zijn voet en het leliblad deint mee.
- **Waterval:** stroomt nu altijd: vier vlokken schuim zakken langs het water en het vallende water wordt steeds iets breder en smaller. Met een dier eronder spat het harder en krijgt het bakje kringen.
- **Warmtelamp:** de kap en de lamp wiegen aan hun stang en de gloed op de grond wordt groter en kleiner, zolang er een dier bij ligt.
- **IJsblok:** er stijgen drie wolkjes kou op, na elkaar, zolang er een dier bij ligt.
- **Een tik van de speler** laat dit speelgoed nu ook zelf even bewegen (`STIR_TOYS` in `game.ts`), net als het speelgoed met een los onderdeel: kringen in de vijver, een wiebelende kei, rammelende planken.

### Toestellen van de gasten

De sommen staan in `rides.ts` (met tests in `rides.test.ts`), de onderdelen in `RIDE_BUILD` en `animatePlay` in `view.ts`. Zonder kinderen staat alles stil, zoals bij de andere toestellen.

- **Glijbaan:** een molentje met vier gekleurde wieken op het dak. Het draait rustig als er kinderen op de trap zijn en snort als er een naar beneden glijdt (`slideGliding`, `SLIDE_MILL`).
- **Springkussen:** de vier torens zijn losse onderdelen die elk in hun eigen tempo zwiepen (`bouncyLean`), en het kussen veert twee keer zo diep in.
- **Ballenbak:** de ballen liggen in twee lagen door elkaar die tegen elkaar in deinen (`ballBob`), ruim twee centimeter.
- **Zandbak:** elk kind dat schept, gooit een schepje zand in een boogje naar het midden, op het moment dat zijn schep omhoog is (`sandToss`).
- **Kruipheuvel:** drie grote wiebelbloemen op de helling die zwiepen als er kinderen spelen (`hillBloom`).

### Het klimkasteel en de trampoline (zelfde dag, tweede ronde)

Max: "en de gigantische speeltuin en trampoline". Aan het klimkasteel bewogen alleen de wiebelbrug, het stuurwiel en de vlag; het doek van de trampoline zakte als een stijve schijf ruim vier centimeter.

- **Trampoline:** het doek is nu een kom (`TRAMPOLINE_BOWL`): de rand zit vast aan de kussens, het midden zakt het diepst, en onder de voeten van de springers zakt het precies zo ver als zij zakken (`trampolineDip`, nu zeven centimeter per springer). De witte ring in het midden zakt mee.
- **Klimkasteel:** de gasten schrijven per kind op wat het doet (`ride.at` in `ridePlace`, `climberDoing`), en dat stuk van het kasteel beweegt dan mee (`climberMoves`): de kruiptunnel schudt als er een kind doorheen kruipt, de evenwichtsbalk veert onder een kind, het klimnet deint en de verrekijker op toren 4 zwenkt zolang er kinderen spelen. Op de drie andere daken staat nu ook een wimpel die wappert. De onderdelen die al in het model zaten, worden op hun nummer gevonden (`CLIMB_PART`): komt er in `SHOP_PARTS.climber` een onderdeel voor, tel dan door.
- **Alles nagekeken:** `T.allToys()`, `T.allShops()` en het nieuwe `T.allRides()` (draaimolen, reuzenrad, botsauto's, zweefmolen, schommelschip, luchtballon, boomstammen en achtbaan, elk met drie gasten) geven voor elk ding beweging van het toestel zelf en van wie erop zit, zonder fouten in de console. Het klimkasteel en het speelgoed in het verblijf (waterval, klimrek) zijn ook in het gewone bovenaanzicht bekeken.
- **Niet nagekeken:** de trampoline in het bovenaanzicht (alleen in de loopstand en gemeten), het treintje, de kabelbaan en de safari (die hebben een spoor, een tweede station of een verblijf nodig en zitten niet in het proefhulpje; er is niets aan veranderd).

### Het proefhulpje

`tools/playtest/toestellen.js`, te laden zoals `studio.js`: `T.toy('frame', 'monkey')` en `T.shop('crawlhill', 3)` voor één ding, `T.allToys()` en `T.allShops()` voor alles als tabel, `T.lookToy()` en `T.lookShop()` voor de camera van de loopstand. De kinderen worden rechtstreeks op het toestel gezet (zonder wens en zonder rij), dus het pad en de rij worden hier niet mee getest.

- **Nagekeken in de browser, in de loopstand:** alle twintig dingen voor in een verblijf met een dier erbij en alle vijftien toestellen met kinderen erop zijn gemeten (elk beweegt nu). Van dichtbij bekeken: het klimrek met een aap en met een kip (ook een kwartslag gedraaid), de vijver met een koe, de waterval met een eend, het ijsblok met een pinguïn, de lamp met een aap, de tunnel met een varken, de heuvel met een geit, en de glijbaan, het springkussen, de kruipheuvel en de zandbak met kinderen.
- **Niet nagekeken (eerste ronde; zie hierboven wat er in de tweede ronde bij kwam):** het gewone bovenaanzicht (alleen de loopstand is bekeken), de rotsen en de ballenbak van dichtbij (wel gemeten), een zeedier bij een waterval of vijver, een volgeboekt park met veel van deze dingen tegelijk (hoe zwaar het is voor een trage tablet), het geluid, en een echt kind op een echte tablet. Het schepje zand is zandkleurig en valt van een afstand weinig op.


## Een grotere kas na level 30 (2 december 2026)

De kas ging nooit hoger dan 99 munten. Aan het eind van het spel was dat krap: de achtbaan kost 99, dus de kas moest helemaal vol zijn en al het geld dat daarna binnenkwam ging verloren.

- **De regel** (`coinCap(done)` in `data.ts`): tot en met level 30 passen er 99 munten in de kas (`COIN_CAP`), wie level 30 gehaald heeft kan tot 150 sparen (`COIN_CAP_LATE`, vanaf `COIN_CAP_FROM` gehaalde levels). In het spel vraagt `Game.coinCap` het op; alle plekken waar munten bijkomen (verdienen, geld terug bij verkopen of bij een gebouw dat niet meer past) gebruiken dat.
- **De melding "De kas is vol!"** komt nu bij de grens die op dat moment geldt, en het gele vakje van de volle kas ook.
- **Bestaande spellen:** wie al voorbij level 30 is, heeft na het laden meteen de grotere kas. Er verandert niets aan wat er in de kas zit.
- **Tests:** `grid.test.ts` (de grootte van de kas).
- **Nagekeken in de browser:** met 90 munten en 30 erbij blijft de kas in level 30 op 99 staan; met level 30 gehaald wordt het 129 en daarna 150, en het vakje met drie cijfers past naast de sterren en kleurt geel als hij vol is.
- **Niet nagekeken:** een heel spel doorspelen tot voorbij level 30, en het vakje op een smal telefoonscherm.


## Het ritmespel goed te horen, en bouwen tot aan de rand (2 december 2026)

### Het ritmespel ("Luister en tel mee")
Het dier doet een paar tellen voor en jij tikt net zo vaak op de trommel. Dat was slecht te horen en onduidelijk:

- **De uitleg praatte door de eerste tellen heen.** De zin werd voorgelezen terwijl de tellen al na 0,6 tel begonnen. Nu wacht het spel tot de stem klaar is (`afterVoice`, hooguit vier tellen), en `host.say` geeft daarvoor de stem terug.
- **De tellen liepen door elkaar.** Bij elke tel klonk het hele geluid van het dier (vaak langer dan een tel) met een willekeurige variant, en een heel zacht tikje. Nu is elke tel één duidelijke slag op de trommel (`tom` in `audio.ts`), precies zoals jouw eigen tik klinkt, met alleen het begin van het dierengeluid erbij (`cut`). De trommel slaat ook in beeld en de trommelknop licht bij elke tel op.
- **De trommel was uit een telefoon bijna niet te horen.** De oude slag was een lage bom (150 naar 52 trillingen per tel): dat geven kleine luidsprekers niet weer. `tom` heeft een toon die van 280 naar 140 zakt, een boventoon en een tikje van de stok. De optocht houdt zijn eigen `drum`.
- **De rest van het park klonk erdoorheen.** Tijdens het voordoen en terwijl jij tikt staan muziek, achtergrond, geroezemoes en de andere parkgeluiden op een vijfde (`hush`); daarna komt alles vanzelf terug.
- **Iets langzamer:** de tellen liggen nu 1,05 / 0,95 / 0,85 tel uit elkaar (was 0,9 / 0,78 / 0,68).
- **Tweede ronde (zelfde dag), na een opmerking van Max:** het hele trommelspel lang (niet alleen tijdens het voordoen) staat de rest van het park op 8 procent: `AnimalPlay.update` vraagt elk beeldje `hush`, en die zet het alleen opnieuw zachter als het bijna afloopt. De verzorger en de andere figuren wachten met praten zolang het trommelspel loopt (`AnimalPlay.listening`: de rij van `calm.ts` wacht en `alert` zegt niets). Elke keer dat het dier roept, ploft er naast zijn kop een groot gekleurd rondje met geluidsgolfjes op, met een ring die uitdijt (`call` en `callAt`, om en om links en rechts; was een klein dansend nootje). `floatAt` houdt die roep altijd in beeld, ook bij een groot dier vlak voor je.
- **Nieuwe zin:** "Luister en tel mee." (was "Luister goed."), in het Nederlands en Engels opnieuw ingesproken.

### Bouwen en weghalen aan de rand
Zolang je een strook grond nog niet gekocht hebt, kreeg je bij bouwen of weghalen vlak bij de rand steeds het menu Meer grond. Een hek of boom aan de rand steekt in het beeld boven de rand uit, en wie erop tikt, wijst op de grond net buiten het park. Nu telt met iets in de hand (alles behalve de lege hand) een punt tot `EDGE_REACH` (1,25 tegel) buiten de rand als de rand zelf (`pullInside` in `grid.ts`, `Game.aim`). Met de lege hand, of verder op de strook, opent een tik nog steeds het koopmenu, en het bordje Te koop werkt zoals altijd.

- **Tests:** `grid.test.ts` (een tik vlak buiten de rand van het park).
- **Nagekeken in de browser:** met een boom in de hand een tik 0,45 tegel boven de bovenrand: de boom staat op de randtegel en er komt geen menu; weghalen op dezelfde plek haalt hem weg; een tik vier tegels de strook in, en een tik met de lege hand vlak bij de rand, openen Meer grond. Het ritmespel met een kangoeroe: de stem is klaar na 1,7 tel, de eerste slag komt 0,65 tel later, de tellen liggen 1,05 tel uit elkaar en de knop licht bij elke tel op; geen fouten.
- **Nagekeken in de tweede ronde:** met een kangoeroe vlak voor je verschijnt de roep bij alle vier tellen naast de kop, goed in beeld; in 22 tellen trommelspel kwam er geen tip of melding, terwijl er vijf in de rij stonden.
- **Niet nagekeken:** het geluid zelf beluisterd (de testbrowser speelt geen hoorbaar geluid voor mij), op een echte telefoon; een hek slepen langs de rand.

## Het knopplaatje in de wenswolkjes groter en ernaast (2 december 2026)

Bij een wens in een wolkje boven een dier (en in het menu van het dier) staat klein het plaatje van de knop waar je het vindt: het grasplukje van Natuur bij een boom of steen, de bal van Speelgoed, de voerbak bij het voer, de slang bij een vies dier. Dat plaatje was zo klein (13 beeldpunten) dat je een slaapboom en een boom van Natuur slecht uit elkaar hield, en bij een slaapplek stond er helemaal niets.

- **Bij de slaapplek** staat nu het huisje van de knop Slaapplek (`wishIcon`, case `bed`; niet bij het huisje zelf).
- **Groter, en naast de wens:** in het wolkje een wit rondje van 22 beeldpunten met een plaatje van 16, links in het wolkje op een eigen plekje (`.bubble:has(> .from)` krijgt ruimte links), zodat het niet meer over het andere plaatje heen staat. In het menu van een dier 25 en 19, ook links naast de wens. In het kleine menu van een gast blijft het zoals het was. Na een eerste, grotere versie vond Max hem net te groot en over het andere plaatje heen: daarom deze maat.
- **Nagekeken in de browser:** de wolkjes voor een slaapboom, een eik van Natuur, voer en speelgoed (vergroot bekeken) en het menu van een dier met vijf van zulke wensen.
- **Daarna (zelfde dag), op vraag van Max: bij elke wens zijn hoofdknop.** `wishIcon` zet nu bij elke wens het plaatje van de knop onderaan waar je het vindt (`fromKnop`): ziek: Hand (tik op het dier, de dokter); een muur, net of glas, meer ruimte en bang: Hek; een kapot hek en alles wat schoon moet (poep, troebel water, een vies dier): Actie (de veger zolang dat de enige actie is); grond: Grond; een vriendje: Dier; voer: Voerbak; slaapplek: Slaapplek; speelgoed: Speelgoed; de warmtelamp, het ijsblok en het filter: Verzorging (`toyKnop`); boom, plant of steen: Natuur. Is het plaatje van de wens al dat van de knop (het hek, de bal, de lamp, het grasplukje), dan staat het er niet nog een keer bij. Nagekeken met alle dertien soorten wensen naast elkaar, vergeleken met de werkbalk.
- **Niet nagekeken:** op een smal telefoonscherm.

## Het nadoen-spel duidelijker ("Kijk goed wat het dier doet") (2 december 2026)

Het dier doet een rijtje bewegingen voor en jij tikt ze na. Dat werkte slecht:

- **De uitleg praatte door de eerste beweging heen.** Nu wacht het spel tot de stem klaar is (`afterVoice`, net als bij het trommelspel).
- **Bewegingen werden afgebroken.** Een kunstje duurt vaak langer dan de 1,7 tel tussen twee bewegingen (rollen 2,6 tel), dus de volgende begon halverwege. Nu doet het dier elke beweging in 1,5 tel (`SIMON.move`), met 2,1 tel tussen het begin van twee bewegingen (`SIMON.gap`): een korte rust ertussen.
- **Na een fout kwam er een ander rijtje.** Nu doet het dier hetzelfde rijtje nog een keer voor (`simonShow(true)`), zoals de uitleg al zei.
- **Goed te zien wat het dier doet:** naast zijn kop staat groot het plaatje van de beweging (hetzelfde als op de knop, `moveAt`, zolang de beweging duurt), en de knop licht zolang op.
- **Ook te horen:** elke knop heeft een eigen belletjestoon (`bell` in `audio.ts`: do, mi, sol), bij het voordoen en bij jouw tik.
- **Hoeveel stappen:** onder de titel staan bolletjes voor het rijtje; elke goede tik kleurt er een groen, een fout kleurt ze rood.
- **Rustig:** net als bij het trommelspel staat de rest van het park bijna stil en wachten de figuren met praten (`listening`, `hush`).
- Oude tijdklokjes van een vorig rijtje doen niets meer (`showNo`), zodat er nooit twee rijtjes door elkaar lopen.
- **Tests:** `playplan.test.ts` (nadoen: elke beweging helemaal).
- **Nagekeken in de browser:** met een kangoeroe: twee bewegingen van 1,5 tel met de knop zolang verlicht, daarna "Nu jij!"; een foute tik gaf hetzelfde rijtje terug; het goede rijtje kleurde de bolletjes een voor een groen, gaf een ster en de volgende ronde had drie stappen; het grote plaatje (Salto) stond naast de kop van het dier. Geen fouten.
- **Niet nagekeken:** de belletjes en de stem beluisterd, op een echte telefoon.

## Personeel in het overzicht bij de poort (2 december 2026)

Een tik op de poort opent het overzicht van je park. Daar staat nu ook een vak Personeel (`staffView` in `game.ts`, `StaffView` en `staffBox` in `hud.ts`):

- **In de kop:** hoeveel mensen er in dienst zijn en wat ze samen per uur kosten (`WAGE` per werker).
- **Per werker:** het plaatje van zijn taak met een stipje in de kleur van zijn pak, zijn taak, en wat hij nu doet: aan het werk, thuis ('s nachts) of wacht op loon.
- **Knoppen:** Karretje (de upgrade, `CART_PRICE`, alleen voor voerder, schoonmaker, klusser en dierenarts zodra het karretje vrijgespeeld is; heeft hij er al een, dan staat de knop geel aan) en Naar huis (wegsturen). Daarna wordt het overzicht meteen opnieuw getekend, op dezelfde plek.
- **Waar is hij?** Een tik op het plaatje van de werker sluit het overzicht en het beeld gaat naar hem toe.
- Zonder personeel staat er een regel dat je bij Personeel onderaan iemand kunt neerzetten.
- **Nagekeken in de browser:** leeg vak; vier werkers (een wacht op loon) met de goede regels en 8 munten per uur; een echte klik op Karretje (munten eraf, knop geel, overzicht blijft open) en op Naar huis (werker weg uit de lijst).
- **Niet nagekeken:** het vak bij heel veel werkers, en op een smal telefoonscherm.

## Nieuwe grond in de winter eerst zonder sneeuw (2 december 2026)

In de winter krijgen gras, bos, wei en steppe een plaatje dat voor het grootste deel wit is. Maakte je van gras bos (of andersom), dan zag je bijna niet dat er iets veranderd was. Nu laat net veranderde grond eerst gewoon zijn eigen zomerplaatje zien, en pas na een tijdje sneeuwt het weer dicht.

- **Hoe:** `Ground.paint` vergelijkt de grond met die van de vorige keer; elke tegel die in de winter verandert, krijgt een klokje (`fresh`). Per hoekpunt van het raster staat in het vlak hoeveel zomergrond je ziet (`thaw`), en de materialen van gras, bos, wei en steppe mengen hun winterplaatje met een eigen zomerplaatje (`thawSkin`, `freshTexture`). Omdat hoekpunten gedeeld worden, loopt de rand zacht een stukje de buurtegels in, alsof daar ook net de sneeuw weg is.
- **Hoe lang:** 25 tellen helemaal zonder sneeuw, daarna sneeuwt het in 35 tellen weer dicht (`FRESH`, `freshLeft`).
- **Tests:** `ground.test.ts`.
- **Nagekeken in de browser:** in de winter negen tegels gras omgezet naar bos: meteen groen tussen de sneeuw; na 49 tellen half wit; na een minuut weer helemaal sneeuw.
- **Niet nagekeken:** hoe het eruitziet als je een groot stuk tegelijk omzet, en op een zwakke telefoon.

## Het echte dier: echte foto's en filmpjes (3 december 2026)

Kinderen kunnen nu zien hoe de dieren er in het echt uitzien. Er zijn drie plekken:

- **Bij een dier:** in het menu van een dier staat links van het plaatje meteen een kleine echte foto (met een fototoestel erop), en bij de knoppen staat **Echt dier**. Allebei openen een kaart met een grote echte foto. Met de pijlen of door te vegen ga je naar de volgende foto, de bolletjes eronder laten zien hoeveel er zijn. Heeft de soort een filmpje, dan staan er twee knoppen onder: **Foto's** en **Filmpje**.
- **Bij het weetje:** de weetjeskaart (vanzelf bij het eerste dier van een soort, of via Weetje) heeft nu ook een echte foto. Tik je erop, dan opent dezelfde kaart, met het weetje erbij.
- **Het dierenboek:** in het overzicht van je park (tik op de poort) staat de knop **Dierenboek**. Daarin staan alle 54 diersoorten per wereld. Soorten die je al in je park hebt gehad, staan erin met een echte foto en gaan met een tik open. De rest staat er als grijs silhouet in (raad maar wie het is), tot je die soort hebt. Bovenaan staat hoeveel je er al gezien hebt.

- **Waar de beelden vandaan komen:** van Wikimedia Commons, alleen met een vrije licentie (CC0, publiek domein, CC BY of CC BY-SA). Onder elk beeld staat in kleine letters wie het gemaakt heeft en de licentie, met een link naar de pagina van het beeld (dat vragen die licenties). De foto's zijn met de hand uitgekozen uit een paar kandidaten per soort (de hoofdfoto's van de Wikipedia-artikelen en de foto's in die artikelen); alles wat niet bij een kinderspel past (zoals een hanengevecht of een dier dat gegeten wordt) is weggelaten.
- **Hoe gemaakt:** `tools/echt/keuzes.json` zegt per soort welke bestanden erin komen; `tools/echt/maak.py` haalt ze op, maakt van foto's webp van hooguit 1000 beeldpunten breed (met een klein vierkant plaatje voor het dierenboek) en van een filmpje een stukje van ongeveer tien tellen, 480 hoog, H.264, zonder geluid (dat heeft niemand beluisterd: er kan van alles op staan, zoals pratende mensen; met `"sound": true` in keuzes.json blijft het erbij). Alles komt in `games/zoo/public/echt/`, met de lijst `echt.json`. Voor de filmpjes is ffmpeg nodig (`--ffmpeg pad`).
- **In het spel:** `echt.ts` (de kaart en het dierenboek) en `echt.css`. De lijst wordt bij het begin opgehaald (klein); de foto's en filmpjes pas als je ze bekijkt. Zolang een filmpje speelt, staat de rest van het park zachter (`hush`); staat het geluid van het spel uit, dan is het filmpje ook stil. Gaat de kaart dicht, dan stopt het filmpje. De service worker slaat filmpjes niet op (die komen in stukjes binnen).
- **Wat erin zit:** 158 foto's (twee tot vier per soort) en voor elke soort een filmpje van ongeveer tien tellen (54). Samen zo'n 92 MB; ze komen pas binnen als je ze bekijkt. De makersnamen worden ingekort tot iets leesbaars (`tidy` in maak.py, met uitzonderingen in `tools/echt/namen.json`).
- **Nagekeken in de browser:** de kaart met pijlen en bolletjes (varken), het weetje met foto, de kleine foto in de dierkaart, het dierenboek met foto's en silhouetten, en het filmpje van de pinguïn (speelt af, 854 bij 480, 12 tellen). Van alle 47 filmpjes een beeld uit het midden bekeken.
- **Niet nagekeken:** op een echte telefoon, en hoe lang het laden duurt op een trage verbinding.
- **Tests:** `echt.test.ts`: elke diersoort heeft minstens twee foto's, elk beeld heeft een maker, een vrije licentie en een link, en alle bestanden staan er echt.

## De echte soort bij het echte dier (3 december 2026)

Op de fotokaart staat onder de naam nu de precieze soort die op de beelden te zien is, bijvoorbeeld "Soort: Witte haai" bij Haai, "Soort: Chimpansee" bij Aap en "Soort: Geelvleugelara" bij Papegaai. Zo weten kinderen welk dier het echt is, en kun je er zelf meer over opzoeken.

- **Waar:** de teksten `real.kind` en `real.kind.<soort>` in nl.json en en.json. Alleen bij soorten waar alle foto's en het filmpje echt die soort laten zien; bij boerderijdieren, en bij dieren waar de beelden verschillende soorten tonen (gorilla, otter, luiaard), staat er niets.
- **Panter is luipaard:** een zwarte panter is een luipaard met een donkere vacht. De panter had twee foto's van jaguars; nu zijn het een zwarte en drie gevlekte luipaarden, met een luipaardfilmpje, en staat er "Soort: Luipaard".
- **Gericht gezocht:** met de soortnaam (ook in het Duits, zoals Stockente en Faultier) kwamen er filmpjes bij voor kip, eend, wolf, luiaard en panter. Walrus en jak kwamen er daarna bij door in vijftien talen te zoeken (walrus, Walross, morsa, морж, セイウチ, 牦牛 ...) en in de Commons-mappen van de soort: de walrus uit een Polygoon-journaal over het Dolfinarium Harderwijk, de jakken uit een dierenpark. Een filmpje met "fight" in de naam (kippen) heb ik bewust niet genomen.

## De kaart van een dier smaller en netter (3 december 2026)

De kaart die je krijgt als je op een dier tikt, werd op een breed scherm een lange balk: alle wensen op één regel. Nu blijft hij smal (hooguit 460 beeldpunten) en netjes:

- **Bovenaan:** het bewegende plaatje van het dier, met links een kleine echte foto (zie hierboven) en rechts klein onder elkaar jongen of meisje, zeldzaam en het karakter.
- **De wensen:** in een licht vak, als raster van even grote vakjes (vier naast elkaar op de meeste schermen, drie op een smalle telefoon).
- **De knoppen:** allemaal op één regel, ook met de dokter erbij.
- **Op een laag scherm (een telefoon dwars):** het plaatje links en de wensen ernaast, zodat de kaart niet hoger wordt dan het scherm. Een open menu ligt nu boven de knoppenbalk, die er op zo'n scherm anders overheen viel.
- **Nagekeken in de browser:** op een gewoon scherm, op een telefoon rechtop (375 breed) en dwars (740 bij 390), met een kangoeroe met twaalf wensen.

## De gorilla trommelt niet meer (3 december 2026)

De gorilla maakte in het spel letterlijk drumgeluiden. De omschrijving voor ElevenLabs vroeg om "a short chest beat", en daar maakte het model in alle drie de varianten een trommelroffel van in de tweede helft. De omschrijving vraagt nu alleen om de stem: diep gegrom, laag gerommel en een zachte roep (zie `tools/voice/sounds.json`, `animal.gorilla`). De drie varianten zijn opnieuw gemaakt; de oude bestanden zijn weg.

Nagekeken zonder te luisteren: in een spectrogram waren de roffels van de oude geluiden te zien als felle blokken van onder tot boven, en de nieuwe tonen alleen gegrom met de lijntjes van een stem. Ook zijn ze veel minder ruizig. De andere dierengeluiden zijn op dezelfde manier bekeken; de kangoeroe geeft losse tikken (de sprongen, zo gevraagd), geen roffel. Les: vraag bij dierengeluiden niet om iets met "beat" of "drum", ook niet als het dier dat echt doet.

## Dieren van eerdere levels moeten blijven (3 december 2026)

Je kunt niet meer verder als dieren weg zijn die je in een eerder level al hebt uitgespeeld. Elke soort waar een eerder level om vroeg, moet er blijven in het grootste aantal dat er ooit om gevraagd werd: '3 blije geiten' wordt 3 geiten (blij hoeft niet meer), twee vriendjes samen en een jong worden minstens één. Een dier telt alleen als het in een verblijf woont, dus een ontsnapt dier is weg tot je het gevangen hebt. Een jong telt ook mee. Zie `keptAnimals` en `missingAnimals` in `levels.ts`; `levelDone` krijgt die lijst mee.

In beeld: wat ontbreekt staat bovenaan bij de doelen, in oranje met een huisje erbij, en zolang er een regel staat haal je het level niet. Zijn er meer dan drie soorten weg, dan staan de eerste twee er los en één regel '+zoveel' voor de rest, zodat de lijst niet het hele scherm vult. Raakt er een dier kwijt, dan zegt de verzorger 'Je hebt niet genoeg varkens meer. Zet er weer bij, dan kun je verder.' (ingesproken voor alle 54 soorten, Nederlands en Engels). Een tik op de regel zegt het opnieuw, en de hintknop wijst naar de dieren.

Bewust gekozen (Max): alles in het gevraagde aantal, ook al loopt dat op. In level 10 zijn het 24 dieren, in level 30 79 en aan het eind 133 dieren van 53 soorten. Of dat allemaal in het park past (28 bij 28 vakjes, elke soort een eigen verblijf), is nog niet uitgeprobeerd. Een opgeslagen spel waarin dieren ontbreken, zit vast tot ze terug zijn; dat is de bedoeling.

## Het park nog groter: stroken van 18 (3 december 2026)

(Sinds 6 december 2026 zijn de stroken 22 breed en is het hele park 72 bij 50: zie 'Dinoland' verderop.)

Omdat alle dieren van eerdere levels nu moeten blijven (zie hierboven), vroeg Max om grotere uitbreidingen. De rekensom: aan het eind 141 dieren van 54 soorten, met hun ruimte en een voerbak, slaapplek en speelgoed erbij zo'n 1060 tegels aan verblijven; met de gebouwen (zo'n 300) en de paden ertussen was 2080 tegels te krap voor wie ruim bouwt.

- **De maten** (`grid.ts`): `PLOT` is 18 in plaats van 12. Het beginpark blijft 28 bij 28; met de drie stroken is het 64 bij 46 = 2944 tegels (was 52 bij 40 = 2080), ruim 40 procent meer. Een strook kost nog steeds 75 munten.
- **Een ouder opgeslagen park** schuift weer vanzelf mee (zie 'Het park is groter'): zes tegels voor een park uit het raster van 52 bij 40, tien voor een van 44 bij 36. Wie een strook al had, heeft hem nu 18 breed.
- **Beeld:** het land rond het park groeit mee met het park (`AROUND` in `view.ts`, nu 144 breed in plaats van vast 120), en de schaduw van de zon reikt verder (`far` rekent nu met de grootte van het park). Er staan weer evenveel bomen per stuk grond rondom (303).
- **Nagekeken in het spel:** het testpark uit het raster van 44 bij 36 laadt goed; elk dier staat precies tien tegels verder in zijn verblijf, het beginpark ligt van 18 tot 46 tegen de voorkant. Alle drie de stroken gekocht: 2944 tegels, en helemaal uitgezoomd past het park in beeld, met land en bomen rondom. Een nieuw spel begint gewoon bij de ingang. Geen fouten in de console. Niet nagekeken: hoe vlot het loopt op een oudere telefoon met een vol park.

## Waterfilter als wens, rails bij de treinhalte, en meer uitleg (3 december 2026)

**Een zeedier wil een waterfilter.** Nieuwe wens `water` (`WishId`, `WISH_ORDER`): een dolfijn, rog, haai of orka wil een waterfilter in zijn bak, vanaf FEATURE.murk (tegelijk met het aquarium; het filter staat dan al bij Verzorging). Het is een lichte wens, net als warm of koud: het dier is er niet blij zonder, maar wordt er nooit voor opgehaald. In het dierenmenu staat het filter als wens; de verzorger zegt '{The} wil een waterfilter in de bak, dan blijft het water schoon.' Zodra het eerste aquarium water heeft, vertelt de verzorger één keer: 'Een mooi aquarium! Zet er ook een waterfilter in, dan blijft het water langer schoon. Zeedieren willen dat graag. Je vindt hem bij Verzorging.' (ook voor wie al een aquarium had). Nagekeken in het spel: bak van glas met water en een dolfijn, de uitleg komt, de wens staat rood in het menu, en met een filter in de bak is hij vervuld.

**De rails staan bij de treinhalte.** Onder Attracties staat 'Rails' nu direct naast 'Treinhalte' (niet meer bij Weg). Je kiest de rails en veegt ze neer zoals grond (`RAILS_PICK` en `groundKind` in `game.ts`; `mode()` geeft dan 'terrain'). Zet je een halte neer zonder spoor, dan staan de rails meteen klaar in de hand. De zinnen die naar de rails verwijzen ('Rails vind je bij Grond') zeggen nu 'bij Attracties, naast de treinhalte' en zijn opnieuw ingesproken. Nagekeken: de knop staat naast de treinhalte, en vegen legt rails.

**Wat ongemerkt vrijkwam, wordt nu uitgelegd.** Nagelopen welke onderdelen vrijkomen zonder dat iemand er iets over zegt. Uitgelegd bij gebeuren waren al: zieke dieren en ontsnappen (in de doelen van hun level), een kapot hek, een vieze kraam, regen en de seizoenen. Zonder uitleg waren: de wensen die per dag wisselen (level 11), het kijkraam (14), het karretje voor personeel (16), slijtende hekken (8), en de fotograaf, gids en dierenarts (19, 22, 24). Daar zegt nu een figuur één keer iets over in het level waarin het vrijkomt (`moodsNew`, `windowNew`, `cartNew`, `wearNew`, `staffNew` in `lines.ts`). Wie al voorbij dat level is, hoort ze niet meer.

## Het kijkraam past zich aan het hek aan (3 december 2026)

Het kijkraam (rand soort 6) zag er altijd uit als een stuk stenen muur met een ruit, ook in een houten hek, een net of tussen het glas van een aquarium. Max: maak het dynamischer, en in een aquarium is het niet nodig.

- **Stijl van het hek eromheen:** net als een poort kijkt het kijkraam naar de hekken ernaast (`gateStyle` in `view.ts`): in een houten hek een houten lijst, in een stenen muur steen, in een net de groene kleur van het net, in het witte hekje wit en even laag als het hekje. Wat het kijkraam doet is niet veranderd: het past in elk hek, verandert niet wat voor verblijf het is, en gasten zien de dieren er beter door.
- **Niet in een aquarium:** een bak van glas is al doorzichtig, dus daar kun je geen kijkraam meer neerzetten (`windowInTank` in `game.ts`; het voorbeeld kleurt rood en een tik doet niets). Een kijkraam dat er al stond, blijft staan.
- **Het icoontje:** geen grijze stenen muur meer, maar een houten lijst met een ruit tussen twee palen, op een strookje gras zoals het witte hekje ernaast.
- **Nagekeken in het spel:** een kijkraam in een houten hek, een stenen muur, een net en het witte hekje, elk in de goede stijl; een kijkraam in een aquarium werd geweigerd. Het icoontje in het menu van Hek bekeken.

## Waarom het personeel ergens niet bij kan, de knop Trein, en spelen na de dieren (3 december 2026)

**Waarom het personeel ergens niet bij kan.** Kon een werker niet bij zijn klus, dan zei de bouwer altijd 'Bouw een poort in het hek!', ook als er al een poort was. Nu zoekt het spel uit wat er echt mis is (`reachProblem`, `penProblem` en `staffReach` in `game.ts`), vanaf de ingang, de paden en waar de werkers staan, door poorten heen:

- **Geen poort** (of alleen een poort naar een ander verblijf, terwijl dit verblijf zelf aan het park ligt): 'Je personeel kan er niet in. Bouw een poort in het hek!'
- **Iets voor of achter de poort** (een voerbak, slaapplek, kraam of versiering; speelgoed niet, daar stapt het personeel overheen): 'Je personeel kan niet door de poort: er staat iets voor of achter. Zet het een stukje opzij!' Op dat ding komt een rood kruis.
- **Een poort die uitkomt in een ander verblijf** zonder weg naar buiten (een verblijf middenin een ander): 'Deze poort komt uit in een ander verblijf. Zet daar ook een poort in, dan kan je personeel erbij.'
- **Een poort waar het personeel niet kan komen** (iets in de weg tussen het park en de poort).
- **Geen vrije plek naast de voerbak** of **niet bij de voeremmer** buiten tegen het glas: dat zegt de verzorger.

De plek licht op, en een tik op de melding laat het zien. In het menu van elk verblijf staat bovenaan (zodra je personeel kunt aannemen) of het personeel erin kan: groen 'Personeel kan erin', of oranje met de reden; een tik op die regel gaat naar de plek. Bij een aquarium gaan de verzorgers duikend naar binnen, via een poort of een eigen laddertje over het glas; daar telt of ze erin kunnen en overal bij komen (`tankProblem`, zie 'Duikers in het aquarium'). Nagekeken in het spel met zes verblijven (geen poort, een voerbak voor de poort, een verblijf in een verblijf van binnen en van buiten, een voerbak klem in een hoek, en een goed verblijf): elk gaf de goede reden.

**De knop Trein.** Onder Attracties staat nu één knop Trein; kies je die, dan verschijnen erboven Treinhalte en Rails. Nagekeken: kiezen werkt, en met Rails gekozen blijft de knop Trein aan.

**Na een paar dieren gaan spelen.** Na elke drie bekeken verblijven krijgt een kind zin om te spelen in de speeltuin, en een groot mens zin in een ritje (kabelbaan, treintje, botsauto's, reuzenrad en meer) en daarna in een uitzicht (uitkijktoren); daarna kijken ze weer verder. Alleen als er zoiets in het park staat, anders zouden ze erom vragen en minder blij worden (`LOOK_THEN_PLAY` in `people.ts`). Eten, drinken en de wc gaan nog steeds voor. Nagekeken door een gast drie verblijven te laten bekijken; hoe het er in een vol park uitziet, nog niet.

## Tien nieuwe spelletjes bij de dokter (4 december 2026)

Max: "maak nog 10 doktersspelletjes of verzorgingsminigames". Er waren er negen; nu zijn het er negentien (`VET_GAMES` in `vetplan.ts`, de spelletjes zelf in `vetgame.ts`). Een bezoek krijgt er nog steeds twee of drie, elke keer andere. Net als de oude: fout gaan kan niet (een verkeerde tik doet niets of wiebelt even), en losse tikjes helpen ook bij alles wat je moet slepen of vasthouden.

- **Oogdruppels:** het oog van dichtbij (het dier schuift naar de hoek); tik boven het oog, dan valt er een druppel in. Drie druppels; het oog knippert en de rode adertjes verdwijnen.
- **IJszakje:** sleep het ijszakje op de rode bult en houd vast tot het balkje vol is; de bult wordt kleiner.
- **Röntgenfoto:** schuif het donkere fotoscherm over het dier; het gebroken botje wordt duidelijker naarmate je dichterbij komt. Blijf er even op: de camera klikt. Na zes tellen zoeken licht de plek op.
- **Pilletje:** sleep het pilletje in het eten van het dier (of tik erop, dan springt het er zelf in), tik dan op het eten: het dier eet het op.
- **Vacht borstelen:** kam de warrige plukken uit de vacht; alleen naar beneden kammen telt.
- **Nagels knippen:** de poot van dichtbij met vier lange nagels; een tik knipt een nagel kort. Een dier zonder poten krijgt dit niet (`LEG_GAMES`).
- **Diep ademhalen:** een bel om het dier wordt groot en klein; tik als hij groot is, drie keer. Te vroeg tikken doet niets.
- **Vitamientjes tellen:** een bordje met een getal en evenveel stippen (2 tot 4); tik zoveel snoepjes in het bakje. Te veel kan niet.
- **Vlooien vangen:** vier vlooien springen rond op het dier; tik ze in het potje.
- **Meten:** trek het meetlint naast het dier omhoog tot de ster boven het hoofd.

Elk spelletje heeft een eigen plaatje voor de bolletjes bovenaan (`icons.ts`: dropper, icepack, xray, pill, comb, clippers, lungs, vitamin, flea, ruler) en een uitleg die de verzorger voorleest (`vet.*.how`, ingesproken in beide talen). Op de pagina `minispel.html` staat bij elk een knop. Nagekeken: alle tien uitgespeeld tot 'Weer helemaal beter!', geen fouten in de console, en vitamientjes (de breedste) past op een telefoon van 375 breed. De plukken in de vacht waren eerst te klein en te dun; ze zijn groter en duidelijker gemaakt.

## Spelletjes die bij het dier passen, het goede dier aantikken, en speelgoed staat nooit in de weg (4 december 2026)

**Elk spelletje past bij het dier.** Max: "een papegaai tandenpoetsen kan niet natuurlijk". Nu krijgt elk dier alleen spelletjes die bij zijn lijf passen (`skipFor` in `vetplan.ts`, met de lijstjes `NO_TEETH`, `FURRY`, `CLAWED` en `NO_LEGS`):

- **Tanden poetsen** niet bij vogels, de schildpad en de rog.
- **Vacht borstelen en vlooien vangen** alleen bij dieren met een echte vacht: niet bij vogels, reptielen, zeedieren, de neushoorn, het nijlpaard, de olifant, het varken, de zeehond en de walrus.
- **Nagels knippen** alleen bij dieren met klauwen of nagels (leeuw, beer, aap, konijn, kangoeroe en meer), niet bij hoefdieren en vogels.
- **Gips** niet bij dieren zonder poten of met flippers (dolfijn, orka, rog, haai, zeehond, walrus).
- **Het pilletje** gaat in het eigen eten van het dier (vis voor een pinguïn, vlees voor een leeuw, bamboe voor een panda) in plaats van in een koekje.

Elk dier houdt minstens twaalf spelletjes over. Nagekeken met een test per soort en op `minispel.html` (de pinguïn krijgt het pilletje in een visje).

**Het goede dier aantikken.** Liggen dieren op of vlak naast elkaar (samen op één bedje), dan kreeg je altijd hetzelfde dier. Nu kies je met een tik eerst het dier dat iets heeft (ziek, ontsnapt of een wens die niet vervuld is); tik je nog eens op dezelfde plek, dan het volgende dier van het stapeltje (`tapAnimal` in `game.ts`). Af en toe staat er boven de dieren 'Nog eens tikken: het andere dier'. Nagekeken met twee varkens op dezelfde plek, waarvan één ziek: eerst het zieke, dan het gezonde, dan weer het zieke.

**Speelgoed staat nooit in de weg.** In de loopstand liep je al over speelgoed heen; nu stapt ook het personeel eroverheen (`walkable`). Speelgoed voor een poort telt dus ook niet meer als 'er staat iets voor de poort'.

## Het snoepje in de loopstand vliegt in beeld (4 december 2026)

Max: bij snoepjes geven in de loopstand zag je het snoepje alleen als je helemaal omhoogkeek. Het snoepje begon precies op je eigen plek (waar de camera staat) en ging in dezelfde hoge boog als wanneer je van boven gooit; gemeten op het scherm ging het tot ruim twee keer zo hoog als de bovenrand. Nu komt het uit je hand: een stukje voor je, iets rechts en onder je ogen, en het vliegt in een lage boog naar het dier (`tap` in `animalplay.ts`, de `rise` van `throwTreat` in `carefx.ts`). Gemeten blijft het nu onder de helft van de beeldhoogte. Van bovenaf gooien is niet veranderd.

## Een glazen verblijf dat niet vol water staat, heeft laag water (6 december 2026)

Max: "als een hek met alleen glas een zeehond heeft en dus water en andere type grond, dan ziet het water er raar uit". Elk verblijf met glas eromheen en water erin telde als aquarium, met het hoge aquariumwater op elke watertegel: naast rotsen of sneeuw gaf dat losse hoge waterblokken.

- **Pas helemaal vol is het een aquarium** (`syncTanks` in `game.ts`): alleen een glazen verblijf waarvan elke tegel water is (of de glazen tunnel eronder), krijgt hoog water, kan vies worden, krijgt een voeremmer en telt als bak voor het waterfilter. Staat er ook andere grond in, dan is het gewoon een verblijf met glas eromheen en laag water, zoals een vijver.
- **Een zeedier wil een volle bak** (`checkWishes` in `animal.ts`): staat een dolfijn, rog, haai of orka in een glazen verblijf dat niet helemaal vol water staat, dan is zijn grond niet goed en zegt de verzorger "De dolfijn wil een bak van glas die helemaal vol water staat." (`alert.tank`, ingesproken voor de vier zeedieren).
- **Nagekeken in het spel:** een glazen verblijf half water en half rots met een zeehond heeft laag water; een glazen verblijf helemaal vol water heeft hoog water; een dolfijn in het halve verblijf wil meer water, een dolfijn in de volle bak niet.

## Bankjes tegen een hek kun je ook met de rug naar het hok zetten (6 december 2026)

Max: "doe dat je bankjes ook met de rugleuning naar het hok kan draaien, of gewoon alle kanten uit: nu forceer je steeds dat de rugleuning niet naar het hok kan staan". Tegen een hek stond een bankje altijd aan de buitenkant met het gezicht naar het hek, en de draaiknop deed daar niets.

- **De draaiknop draait het om** (`edgeAway` en `placeOnEdge` in `game.ts`): tegen een hek staat een bankje nog steeds aan de buitenkant, maar met de draaiknop (of de toets R) staat het met de rugleuning naar het hok en kijk je naar het pad. Op een rand zonder hek kon je al alle kanten op. Een afvalbak gaat andersom: gewoon met de rug naar het hek, gedraaid met de klep ernaartoe.
- **Het voorbeeld klopt:** het doorzichtige voorbeeld onder je muis laat de gedraaide stand zien. Tegen een hek sprong het bij het draaien eerst naar de binnenkant van het hek; nu blijft het buiten.
- **Bewaard:** de stand wordt bewaard met het spel (`turned`). Gasten gaan vanzelf met hun gezicht naar de zitkant zitten (`edgePose` in `people.ts`).
- **Nagekeken in het spel:** twee bankjes tegen hetzelfde hek: het gewone kijkt naar het hok, het gedraaide staat met de rugleuning naar het hok.

## Een plaatje naast het mikpunt, en de kabelbaan in de avond (6 december 2026)

Max: "POV als je actie wilt doen toon dan een icoon van waar je op wilt klikken naast de mik cursor en ook dus als het niet kan of iets, het is wel verwarrend dat als de kabelbaan nog draait in de avond dat je er dan niet in kan in pov. dat moet duidelijker zijn pas als hij helemaal stilstaat."

**Het plaatje naast het mikpunt.** In de loopstand staat nu rechts naast het stipje in het midden een rond wit plaatje van wat een tik (of Spatie) nu doet op wat je aankijkt (`walkaim.ts`; de regels staan in `walkact.ts`, met tests in `walkact.test.ts`). De loopstand vraagt het aan het spel (`act` in `WalkHost`, `walkAct` en `walkShopAct` in `game.ts`), en dat volgt precies wat de tik zelf doet (`walkPoke`, `walkGuest`, `walkShop`, `walkFeed`, `walkTidy`, `walkWork`):

- **een dier:** een hand met een hartje (aaien); de bal als het net 'Speel met mij!' zei (dan begint er een spelletje); de tuinslang als het vies is;
- **een gast:** een blauw praatwolkje;
- **een kraam:** het plaatje van de kraam: een ijsje, een bekertje, een hamburger, een ballon, een suikerspin, een hoed, een knuffel, een geschminkt gezicht;
- **een attractie, de treinhalte, het huisje van de kabelbaan, de tribune, de wc, een bankje:** het plaatje van dat ding (instappen, gaan zitten);
- **een poepje of een gevallen ijsje:** de bezem; **afval:** de prikker; **een voerbak:** de voeremmer;
- **bloemen:** de bloemen (ruiken); **de prullenbak** (als je iets vasthoudt): de prullenbak; **de fontein:** een muntje (een wens doen).

Kan het niet, dan is het plaatje grijs en staat de reden er klein rechtsonder bij (`WHY_ICON`):

- **een maantje op een stukje nachtlucht:** dicht voor de nacht (de kabelbaan die stilstaat, het treintje dat slaapt, geen show meer);
- **zzz:** het dier slaapt;
- **een klokje:** even wachten (het dier deed net iets voor je; na drie tellen, `WALK.again`, kan het weer);
- **het deurtje met de pijl**, hetzelfde als op de knop om uit te stappen: je zit ergens in en moet eerst uitstappen (een andere attractie, de wc, of gereedschap pakken vanuit een attractie);
- **een rood kruisje:** het kan hier niet (een voerbak waar geen dier woont, een kabelbaan of trein die niet rijdt, dieren die geen show willen).

Niets te doen: geen plaatje. Ook geen plaatje tijdens een spelletje met een dier (dan zijn de tikken voor het spelletje), als het rijtje plaatjes bij een kraam openstaat, op de wc, en terwijl je met gereedschap bezig bent of er vanzelf naartoe loopt (het gebeurt dan al; eerst gaf dat een klokje bij het afval dat je net aantikte, en dat was verwarrend). Zit je op een bankje, dan zegt een bankje niets. Een ander plaatje komt er met een klein sprongetje in; komt alleen het klokje erbij of gaat het weg, dan niet (en wie liever weinig beweging ziet, krijgt geen sprongetje). Het plaatje wordt om de zes beeldjes opnieuw gevraagd, en meteen als je naar iets anders kijkt.

**Met een muis** staat er ook een plaatje naast de muis als die op iets anders staat dan het mikpunt: een klik doet dan dat. Welk ding onder de muis staat, kiest de loopstand net als bij een tik (`under` in `walkmode.ts`, uit `tap` gehaald). Tijdens het rondkijken (slepen) niet, en een muis die vier tellen stil ligt telt niet mee. Met de toetsen (Spatie) en op een tablet geldt het plaatje bij het mikpunt.

**Geen munt als reden.** Kopen in de loopstand lukt altijd, ook zonder munten (een kind mag niet vastzitten, zie `walkPrice`), en 'al een snoepje gehad' bestaat in de loopstand niet (snoepjes zitten alleen in het spelletje). Daar is dus geen reden voor nodig.

**De kabelbaan in de avond.** Vanaf tien uur 's avonds (`goingHome`) stappen er geen gasten meer in, maar de stoeltjes draaiden door zolang er nog gasten in zaten. De loopstand vroeg of gasten mochten instappen (`serves`), dus kreeg je een kruisje terwijl de kabelbaan voor je neus draaide. Nu (`liftOpen` en `liftWhy` in `walkact.ts`, `walkLift` in `game.ts`, `linked`, `moving` en `update` van `CableCar` in `people.ts`):

- zolang de stoeltjes draaien, ook als ze na de laatste gast nog uitrollen, mag je instappen. Sta je te wachten, dan draaien de stoeltjes voor jou door tot je erin zit, en je zweeft naar het andere huisje. Gaat de kabelbaan dicht terwijl je al wacht, dan word je niet meer van het perron gestuurd;
- pas als hij dicht is en helemaal stilstaat, kan het niet meer: het plaatje is grijs met een maantje, boven het huisje komt een maantje, en de gastvrouw zegt "De kabelbaan is dicht, morgen weer!" (`say.walk.shut.cable`, hooguit eens per vijftien tellen);
- ligt een huisje niet aan het pad, dan een kruisje, zoals eerst. Voor de gasten verandert er niets.

**De andere attracties in de avond.** Nagekeken hoe die het doen:

- **Het treintje** had bijna dezelfde regel (je kon mee zolang hij reed), maar een trein die 's nachts bij je eigen halte sliep, liet je instappen, en dan zat je tot zeven uur stil. Nu net als de kabelbaan: slaapt hij, dan het maantje en "Het treintje slaapt, morgen weer!" (`say.walk.shut.train`). Valt hij in slaap terwijl je op het perron wacht of erin zit, dan stap je uit bij de halte waar hij staat (net als de gasten) en zegt de gastvrouw het ook (`trainWhy`, `walkTrain`).
- **Attracties en speeltoestellen** gaan voor jou altijd aan, ook 's avonds en 's nachts: daar kon je altijd in, dus daar is niets veranderd.
- **Op de tribune** kun je altijd zitten; het plaatje laat het maantje zien als er 's avonds geen show meer komt, zzz als de dieren slapen en een kruisje als ze niet willen (`showWhy`, net als `showNow`).
- **De safaritrein** kun je in de loopstand nog steeds niet in.

**Nagekeken in de browser** (een testpark op level 40 met kramen, een draaimolen, schommel, wc, bankje, bloemen, prullenbak, fontein, varkens en geiten met voerbakken, een kabelbaan van 22 tegels met twee tussenpalen en een treinhalte met spoor; het spel stilgezet met `studio.js`):

- de plaatjes bij een kraam (het ijsje), een dier (de hand met het hartje, het klokje vlak na een tik, de bal na 'Speel met mij!', de tuinslang bij een vies dier, zzz bij een slapend dier om half een 's nachts), een gast (het praatwolkje), een poepje (de bezem), afval (de prikker, en geen plaatje tijdens het oprapen), een voerbak, het bankje, de bloemen, de prullenbak met een ijsje in je hand, de fontein, de draaimolen en de wc; in de draaimolen het grijze plaatje met het deurtje bij een wipkip ernaast;
- geen plaatje tijdens een spelletje met het varken, met het rijtje van de ijskraam open, en op de wc;
- met een nagebootste muis boven de ijskraam terwijl het mikpunt op het bankje stond: een tweede plaatje naast de muis, en weg toen de muis van het beeld ging;
- de kabelbaan om twee over tien met een gast erin: het plaatje zonder reden, instappen lukte, na drie tellen in een stoeltje en mee naar het andere huisje. Om zes over tien, toen de stoeltjes nog uitrolden, lukte instappen weer (ze kwamen weer op gang). Toen ze helemaal stilstonden: het grijze plaatje met het maantje, het maantje boven het huisje en de zin van de gastvrouw. Overdag instappen werkt zoals eerst;
- het treintje om half een slapend bij de halte: het maantje en de zin. Om tien voor twaalf ingestapt; om middernacht viel hij in slaap en stapte je uit bij de halte, met de zin;
- op een scherm van 800 bij 600 (in de avond, in de nacht, overdag) en van een telefoon (375 breed);
- de tests in `walkact.test.ts`, en `tsc`, alle tests en de build.

**Niet nagekeken:** met een echte vinger op een echte tablet en met een echte muis (de muis is nagebootst met een `pointermove`); de tribune met een echte show (de regel alleen met de test); een tussenstation met twee kabels (alleen met de test); het restaurant, de schminktent en de andere kramen in het spel zelf (alleen hun plaatjes op een rij); hoe het loopt in een heel vol park op een trage tablet. De twee nieuwe zinnen zijn nog niet ingesproken: tot ze gemaakt zijn, blijven ze stil (de tekst staat wel in beeld).

## Slaapplekken: hoeveel dieren erop passen, naast elkaar slapen en mooiere stallen (6 december 2026)

Max: "Stallen slaap plekken hoeveel en mooier maken van de 3d objecten van de stallen". Eerder zei hij ook dat dieren die op hetzelfde bedje slapen op elkaar liggen, zodat je het goede dier niet kunt aantikken.

**Hoeveel dieren er op een slaapplek passen** (`games/zoo/src/beds.ts`, tests in `beds.test.ts`):

- **De regel voor kinderen:** elke slaapplek heeft 4 plekjes, een nest 3 (`BED_ROOM`; een soort die daar niet in staat, krijgt `BED_ROOM_DEFAULT`, ook 4). Een klein dier neemt 1 plekje, een groot dier 2 (de dieren die ruimte nodig hebben, zie `SPACE`) en een jong de helft (`sleepSize`). In een stal passen dus 2 koeien of paarden, op het stro 4 varkens of 2 ezels, in een nest 3 kippen of 1 struisvogel met een jong, onder een schaduwboom 2 zebra's of olifanten.
- **Te weinig plek:** dan is de wens 'slaapplek' niet vervuld (`checkBed` in `animal.ts`, met `bedsShort`). In het wolkje en in het menu van het dier staat dan hoeveel slaapplekken er nog bij moeten (+1), net als bij vriendjes en speelgoed (`wishIcon` in `game.ts`). Staat er nog helemaal geen slaapplek en is er maar één nodig, dan staat er alleen het plaatje, zoals eerst. In de kinderboerderij telt elke slaapplek mee, met zijn eigen plekjes.
- **Niet streng:** een te volle slaapplek maakt een dier niet blij, maar het wordt er nooit voor opgehaald (net als te weinig ruimte). Helemaal geen slaapplek telt nog net zo als eerst. Als het lang duurt, zegt de verzorger één zin voor alle dieren: 'Er is niet genoeg plek om te slapen. Zet er nog een slaapplek bij!' (`say.bedMore`, sleutel `alert.bed.more`, nieuw in te spreken).
- **Zo zie je het:** bij de knop Slaapplek hangt boven de gekozen slaapplek een strookje met zzz en de dieren uit je park die erop slapen, elk met een getal in een blauw rondje: zoveel passen er op één (`bedFans`; staat er nog niemand in je park die erop slaapt, dan de soorten die je al hebt). Houd je een slaapplek boven een verblijf, dan laat elk dier met een smiley zien wat het ervan vindt: groen als het een plekje tekortkomt, geel als het al genoeg plek heeft, grijs als het er niet op slaapt (`bedVerdict` en `bedFaces`). Na het neerzetten komen dezelfde smileys.

**Naast elkaar in plaats van op elkaar:**

- Elke soort slaapplek heeft een rijtje vaste plekjes, het beste eerst (`BED_SLOTS` in `beds.ts`; een nieuwe soort krijgt `BED_SLOTS_DEFAULT`). Ze liggen allemaal binnen de tegel van de slaapplek en draaien mee als je de slaapplek draait (`slotAt`). Zoveel volwassen dieren als er passen, liggen minstens 0,22 tegel uit elkaar, zodat je elk dier apart kunt aantikken.
  - **stal:** twee naast elkaar binnen op het stro, met de kop naar buiten; jongen achterin;
  - **stro:** twee met de kop naar voren en twee rug aan rug ertegenaan;
  - **rots:** boven op de platte bovenkant, de rest op de rand eromheen;
  - **schaduwboom:** onder de kruin, uit de buurt van de stam;
  - **nest:** in een kring met de kop over de rand, een jong in het midden;
  - **hol:** voor de rotsboog, een paar met de kop bij het gat;
  - **klimboom:** twee in de nieuwe hangmat, de rest onder de plankjes;
  - **koraal:** eromheen in het water.
- Een dier dat gaat slapen of schuilt, kiest een vrij plekje (`goToBed` in `animal.ts`), loopt er precies naartoe, gaat op de goede hoogte liggen en draait rustig de goede kant op (`lieOnSlot`). Een slaapplek is vol als de plekjes op zijn (`bedUsed`): dan gaat het dier 's nachts op een tegel naast de slaapplek liggen (`besideBed`). Zo zie je dat er een slaapplek bij moet: het kalfje slaapt naast de volle stal.
- **'s Nachts naar bed:** 's avonds gaan de dieren nu op hun plekje slapen in plaats van te gaan liggen waar ze waren, en midden in de nacht lopen ze eerst naar hun slaapplek (`bedtime`). Een dutje overdag en schuilen voor de regen gaan ook via de plekjes. Een ziek of bang dier doet wat het eerst deed.

**Mooiere slaapplekken** (`view.ts`, het stuk 'Slaapplekken'; elk model is een paar samengevoegde vormen met kleuren in de punten):

- **De stal** is een echte kleine schuur: rode planken met witte hoeken en randen, een puntdak met zes rijen leien dakpannen die over elkaar liggen (`shingles`), een donkere nok, een wit torentje met een gouden windhaan, in de voorgevel een hooiluik met een kruis en wat strootjes eronder, binnen een ruif met hooi aan de achterwand, en stro dat naar buiten steekt. Achter en links is hij dicht, rechts staat een laag hekje en voor is een grote open deur. De dakrand zit hoog (0,86), zodat je de dieren binnen goed ziet liggen.
- **Het stro** ligt in een laag houten bakje met paaltjes op de hoeken: een bobbelige laag met losse strootjes kriskras erop, strootjes over de rand en een paar op de grond (`strawBed`, ook gebruikt voor de vloer van de stal).
- **Het nest** is van gevlochten takjes: drie ringen korte takjes die om en om op en neer gaan, in drie bruine tinten, losse takjes die eruit steken, een bedje van stro met plukjes dons, drie eieren en een wit veertje met een blauw puntje op de rand.
- **Het hol** is een boog van ruwe rots (in facetten) voor een donker gat in een rotsheuvel, op twee pijlers, met keien, mos en graspolletjes, en ervoor aarde waar de dieren op liggen.
- **De klimboom** heeft een rood met witte hangmat tussen twee paaltjes; **de rots** heeft graspolletjes aan de voet. De schaduwboom en het koraal zijn niet veranderd.
- **Hoe zwaar:** stro 936 driehoeken, stal 2292 (3 onderdelen), nest 1284, hol 833, klimboom 752, rots 244. Eerst was de stal ongeveer 470 en het stro 200.

**De proefspeler** (`tools/playtest/autoplay.js`): zet er nu zoveel slaapplekken bij als nodig (`moreBeds`), ook voor een vriendje dat bij een andere soort inwoont. Gespeeld tot en met level 22 zonder vastlopen; op level 23 bleef hij hangen op 'drie blije dolfijnen', omdat de dolfijnen een waterfilter willen en de proefspeler dat nog niet neerzet (dat staat los van deze ronde).

**Nagekeken in het spel** (eigen testpark met acht verblijven: koeien met een stal, varkens met stro, kippen met een nest, konijnen met een hol, apen met een klimboom, geiten met een rots, zebra's met een boom en dolfijnen met koraal):

- Elke slaapplek neergezet en voor en na vergeleken op `modellen.html?groep=bedden`, ook het doorzichtige voorbeeld (`&spook=1`).
- Twee koeien met een kalf en één stal: het wolkje laat de stal met +1 zien, ook in het menu van het dier; met een tweede stal erbij is de wens vervuld en krijgen alle drie een groene smiley. Bij de varkens (4 met 2 jongen) en de kippen (5) stond ook +1; 's nachts sliepen er 2 van de 3 zebra's onder de boom en de derde ernaast.
- 's Avonds en midden in de nacht: alle dieren slapen op een eigen plekje of naast een volle slaapplek, nooit twee op dezelfde plek (gemeten: geen twee slapende dieren dichter dan 0,2 tegel bij elkaar). In de stal liggen twee dieren naast elkaar met de kop naar buiten; ook in een gedraaide stal (voorkant naar het oosten en naar het westen) kijken ze naar de open kant.
- Twee minuten overdag met regen: geen dieren op elkaar op een slaapplek; schuilen gebeurt op de plekjes.
- Het strookje boven de knop (zzz, koe, 2) en de smileys bij het neerzetten.
- `npx tsc --noEmit`, `npx vitest run` (537 tests) en `npm run build` zijn groen.

**Niet nagekeken:** de nieuwe zin van de verzorger is nog niet ingesproken en dus nog niet gehoord. De kinderboerderij met verschillende slaapplekken is alleen met de tests nagekeken. Draai je de camera, dan kunnen de achterwand en het dak van de stal de dieren binnen deels verbergen (net als eerst). Dieren die overdag ergens anders zitten of liggen (niet op een slaapplek) kunnen nog steeds dicht bij elkaar liggen; dan helpt nog eens tikken. Twee grote dieren onder één boom overlappen een beetje, omdat een tegel klein is. Hoe het loopt op een oudere telefoon met een vol park.

## Een poort als wens, eerst waarschuwen bij ontsnappen, het hart op de borst en een dier aan zijn nekvel (6 december 2026)

Vier punten van Max, elk met zijn eigen woorden erbij.

**Een poort als wens.** Max: "voeg een geen poort bij hok wenswolk toe". Nieuwe wens `gate` (`WishId`, achteraan in `WISH_ORDER`): vanaf het level met personeel (`FEATURE.keeper`, waar ook de poort bij Hek komt) wil een dier dat het personeel in zijn verblijf kan. Kan dat niet, dan zoekt het spel uit waarom, met wat er al was (`penProblem`): geen poort, iets voor of achter de poort, een poort die uitkomt in een ander verblijf, of een poort waar het personeel niet bij kan komen.

- **Het wolkje:** de poort met klein het plaatje van de knop Hek; staat er iets voor of achter de poort, dan de poort met een rood kruisje (`wishIcon`, case `gate`).
- **Een lichte wens,** net als warm of koud en het waterfilter: het dier is er niet blij zonder (het telt dan niet mee voor een level), maar het wordt er nooit voor opgehaald (`calm` en `light` in `evaluate`). Na een minuut zegt de bouwer het uit zichzelf, met precies de reden (`say.cantReach`) en dezelfde wachttijd als de melding van een werker die er niet in kan.
- **Een aquarium:** daar gaan de verzorgers duikend naar binnen (via een poort of een eigen laddertje); de wens telt of ze erin en overal bij kunnen (`tankProblem`, zie 'Duikers in het aquarium').
- **Aantikken:** in het menu van het dier staat de wens alleen als hij niet vervuld is, als knop met een rood randje (`.wish.tap` in style.css). Een tik zet het beeld op het verblijf, laat de plek oplichten (het hele verblijf als er geen poort is, anders het ding voor de poort), er zweeft een poort of kruisje op en de bouwer zegt wat er mis is (`explainGate`). Dat zijn de zinnen die er al waren en al zijn ingesproken: "Je personeel kan er niet in. Bouw een poort in het hek!" en de andere redenen.
- **Code:** `AnimalWorld.staffLocked` en het veld `gate` in `checkWishes` (animal.ts); `Game.gateProblem` onthoudt de reden per verblijf zolang `staffReach` hetzelfde is (dat wordt hooguit eens per tel opnieuw uitgerekend), `staffLocked`, `explainGate`.
- **De proefspeler** (`tools/playtest/autoplay.js`, `pen`) zet bij een nieuw verblijf nu meteen een poort zodra het personeel er is; anders bleef een nieuwe soort een heel level niet blij (de poorten kwamen pas bij het volgende level).

**Eerst de waarschuwing, dan het ontsnappen.** Max: "doe de ontsnap alert even voordat de animatie start zodat je het vaker kan zien". Een dier dat gaat ontsnappen, staat nu eerst drieënhalve tel onrustig naar het hek te kijken (`ESCAPE_WARN` in game.ts, `wait` in `Animal.escape` en in `bolt`): trappelen, de kop naar het hek en weer om zich heen, met een voorpoot schrapen en met de staart zwiepen. Daarna komt het ontsnappen zoals het was: stiekem rondkijken, naar het hek rennen, en springen, klimmen, vliegen, duwen of glippen.

- **Bij het begin van het onrustig kijken** klinkt het alarm, staat er een oranje uitroepteken boven het dier en zegt de verzorger "Kijk! De zebra wil ontsnappen!" (`say.escaping`, nieuw, voor elke soort die kan ontsnappen). Een tik op de melding brengt het beeld naar het dier, en dan zie je het nog helemaal gebeuren: van de waarschuwing tot de sprong zit ruim vijf tellen.
- **Is het dier eruit,** dan pas zegt de verzorger "De zebra is ontsnapt! Tik erop en zet hem terug in het verblijf." met de roep om hulp bij naam, en zweeft het netje op (`escapeNews`, vanuit `events`). Daarna gaat alles zoals het was: het alarmrondje onderin, de melding die later terugkomt, de bewaker.
- **In het wolkje** staat een uitroepteken zolang het dier nog bezig is met ontsnappen, en het netje als het eruit is.
- **Pak je het op** voordat het eruit is, dan blijft de tweede zin weg; laat je het dan weer los, dan is het gewoon weer thuis (`settle`). Zet je het zelf terug, dan telt het als gevangen, net als eerst bij een dier dat al over het hek ging.

**Het hart zit op de borst.** Max: "Hart zoeken klopt niet is op t hoofd ipv lijf". De patiënt bij de dokter was het kopplaatje (`public/icons/<soort>.png`), en dat is alleen de kop: het hart kwam dus altijd op de kop. Nu doet de dokter het hart zoeken op het hele dier (`BODY_GAMES` in vetplan.ts).

- **Het plaatje** maakt `vetbody.ts` met het model van het dier zelf, in de stand waarin het in het park staat: van opzij, een tikje van voren en van boven, op een eigen klein doek met een doorzichtige achtergrond (512 bij 512, met het licht en de kleuren van het park). Elk model wordt één keer getekend en onthouden. In het spel is het het model van dit dier (een jong krijgt zijn eigen model), op `minispel.html` het mannetje.
- **De plek van het hart** komt uit het model, niet uit het plaatje (`heartSpot` in vetplan.ts, met de romp: het bot `body`, en de schouder: het draaipunt van de voorpoot). Op vier poten zit het voor in de borst, bij de voorpoten en wat onder het midden. Een vogel, een zeedier of een dier dat rechtop staat (pinguïn, kangoeroe, uil) heeft het op de borst, een stukje voor het midden. Het zit op de kant die je ziet, en ligt de plek niet helemaal op het dier, dan schuift hij naar de dichtstbijzijnde plek die dat wel doet (`onBody`).
- **De andere spelletjes** houden het kopplaatje (tanden poetsen, oogdruppels, koorts in de bek en de rest). Sinds 9 december gaat ook de röntgenfoto op het hele dier (zie "De röntgenfoto" verderop). Bij het wisselen komt het andere plaatje zacht tevoorschijn (`dress` en `repaint` in vetgame.ts). Het hele dier wordt pas gemaakt als het hart zoeken aan de beurt is (`VetOptions.body`). Lukt het niet (geen model, of geen WebGL), dan blijft het kopplaatje staan, zoals eerst.

**Een ontsnapt dier aan zijn nekvel.** Max: "dier ontsnapt als je hem hebt geklikt laten zweven aan je cursor als bij z'n nekvel gepakt". Pak je een ontsnapt dier op (of verzet je een dier vanuit zijn menu), dan hangt het dier zelf aan zijn nekvel, in plaats van dat er een doorzichtig dier op de tegel staat.

- **Hoe het hangt** (`scruff.ts`, `Animal.grab`, `hold` en `hang`): het nekvel zit boven op de romp, recht boven het draaipunt van de kop (`RigInfo.neck`, gemeten in `measureRig`). Een dier op vier poten hangt flink schuin met de kop omhoog (de kont zakt), een vogel of een dier dat rechtop staat een beetje. Het draait met zijn zij naar je toe (`sideOn`), de poten hangen recht naar beneden en trappelen om en om, een vogel fladdert, de staart hangt en de kop kijkt rond. Beweeg je, dan blijft het lijf achter de hand hangen en slingert het na (`swingStep`, een uitdempende slinger die nooit te ver uitslaat). Het hangt zo hoog dat de laagste poot net van de grond is (`hangDepth`); onder het dier ligt zijn schaduw.
- **Met een muis** zit het nekvel precies op de plek van de muis (`underCursor`), met een nieuw cursorplaatje: een hand die vastpakt (`grip` in icons.ts). **Met een vinger** hangt het dier boven de plek onder je vinger, zodat je vinger het niet bedekt en het neerkomt waar je tikt (`holdAt`, `pointerMouse`).
- **Neerzetten:** de tegel recht onder het dier kleurt groen als het daar mag en rood als het niet mag (`dropSpot`; wijs je vlak achter een hek, dan telt de tegel onder de muis zelf). Laat je het los in een verblijf, dan valt het het laatste stukje en veert het in (`dropAt`), met het hartje en "Gelukkig, weer veilig thuis!" zoals eerst. Klik je het weg of kies je een andere knop, dan valt het terug waar het stond (`letGo`).
- **Code:** `carryStep` in game.ts houdt bij welk dier je vasthoudt (`moving`) en zet elk beeldje de plek van de hand; het wolkje boven het dier is weg zolang je het draagt. Het spartelende voorbeeld van een werker (`Worker.dangle` in people.ts) was het voorbeeld.

**Nieuwe zin, nog in te spreken:** `say.escaping` ("Kijk! {The} wil ontsnappen!" / "Look! {The} wants to escape!") voor alle vijftig soorten die kunnen ontsnappen, in het Nederlands en het Engels. Zolang hij er niet is, blijft het stil en staat de zin alleen in het praatwolkje. Geen nieuwe geluiden.

- **Tests:** `gate.test.ts` (de wens), `escape.test.ts` (de waarschuwing in beide talen, voor elke soort die kan ontsnappen en nooit voor een zeedier), `vetbody.test.ts` (waar het hart zit, met de maten van negen echte modellen), `scruff.test.ts` (de slinger, de hoogte, met de zij naar je toe en het neerploffen).
- **Nagekeken in de browser:** twee verblijven met zebra's, één zonder poort en één met een voerbak voor de poort: het wolkje (poort met Hek, en poort met een rood kruisje), de knop in het menu, en een tik erop (beeld naar de plek, de voerbak licht op, kruisje, de goede zin van de bouwer); een verblijf met een goede poort heeft de wens niet. Een zebra laten ontsnappen: eerst de waarschuwing met het uitroepteken, 6,6 tellen later "is ontsnapt" toen hij over het hek was; een zebra tijdens de waarschuwing opgepakt en weer losgelaten: weer thuis, geen tweede zin. Een zebra, giraf, leeuw, olifant, pinguïn en papegaai aan hun nekvel gedragen, met de muis en met de vinger; de olifant hangt met zijn laagste poot 0,32 tegel boven de grond. Neerzetten in een verblijf (valt en veert in, telt als gevangen) en wegklikken (valt terug). Bij de dokter: het hele dier en de plek van het hart voor alle 54 soorten naast elkaar bekeken (overal op de borst of de romp), op `minispel.html` het hart zoeken bekeken bij de leeuw en de giraf en uitgespeeld bij de pinguïn (koorts, hart, pleisters: kop, hele dier, weer de kop), de papegaai en de dolfijn, en in het spel uitgespeeld bij een zebra, met daarna weer het kopplaatje voor de prik.
- **Niet nagekeken:** op een echte telefoon of tablet (het dragen met een vinger is alleen met nagebootste tikken bekeken), hoe snel het tekenen van het hele dier gaat op een zwakke telefoon (het is een tweede klein WebGL-doek naast het park), de nieuwe zin beluisterd (hij is er nog niet), en een heel spel doorgespeeld met de proefspeler.

## Duikers in het aquarium (6 december 2026)

Max: "de aquarium verzorgers moeten wel zwemmen en duikpak aandoen voordat ze in het aquarium gaan en een zwem schoonmaak en voederbak vul animaties hebben".

Tot nu toe deed het personeel een aquarium van buiten: de voerder schepte het voer over het glas in de voeremmer, de schoonmaker poetste troebel water vanaf een plek buiten tegen het glas, en de dierenarts liep (alleen met een poort in het glas) gewoon het water in, tot zijn borst. Nu duikt het personeel erin. Dat geldt voor alles wat in een bak van glas met water ligt: de voeremmer (en een gewone voerbak op een droge tegel in zo'n bak), troebel water, een poepje op de bodem, een vies dier en een ziek dier.

**Zo gaat een duik** (`Diver` in `diver.ts`, de banen en het rekenwerk in `diveplan.ts`):

- **Naar het glas:** de werker loopt naar een plek buiten tegen het glas. Staat er een poort in het glas, dan is dat het trapje (`STAIR_GEO` in `view.ts`), en daar gaat hij altijd heen: een poort in het glas is de deur van het aquarium. Is er geen trapje, dan neemt hij zijn eigen laddertje mee en klimt hij over het glas, op de plek die het dichtst bij zijn klus ligt (niet waar een voeremmer hangt, niet bij de ingang van de glazen tunnel, niet vanuit een ander verblijf). Je hoeft dus niets te bouwen; een trapje mag.
- **Omkleden:** hij draait zich naar het glas, draait twee keer rond met een sprongetje en pof: hij staat in een duikpak. Een donkerblauw pak met een kap (ook de handen: handschoenen), een oranje duikbril waar je zijn ogen door ziet, een gele fles met riemen op zijn rug, en gele zwemvliezen. Zijn pet, gereedschap en karretje gaan weg; de streep in de kleur van zijn taak blijft op zijn borst. De voerder heeft een oranje netje met vis aan zijn gordel, de schoonmaker een gele spons met een groene schuurkant in zijn hand, en de dierenarts houdt zijn witte tas met het rode kruis. Dan een duim omhoog, en zonder trapje plopt zijn laddertje over het glas (`Gear`, `makeLadder`).
- **Erin:** het trapje op (vier treden) of het laddertje op, boven op het glas, en dan het water in: met de handen vooruit, of een op de drie keer een bommetje (hoog springen, opgerold neerploffen, grote plons). Waar hij door het water gaat, spat het (`plungePose`).
- **Zwemmen:** plat op zijn buik, schoolslag met de armen en trappelende zwemvliezen, een beetje wiegen, en belletjes die uit zijn mond opstijgen tot het wateroppervlak en daar knappen. Hij zwemt over de tegels van die bak naar zijn klus (`swimPath`), laag in het water. Komt hij een dier tegen, dan zwemt hij langzamer en duikt hij wat dieper (na anderhalve tel zwemt hij er gewoon langs). Over de glazen tunnel zwemt hij heen. In een bak met een droog stuk (pinguïns op ijs, een zeehond op rots) loopt hij daar in zijn pak met zwemvliezen.
- **De voeremmer vullen:** hij komt boven naast de emmer, met zijn hoofd boven water, pakt een vis uit zijn netje en gooit hem in een boogje over de rand; drie keer. Als de laatste vis erin valt, is de emmer vol en lacht hij (`bucketStop`, `toss`).
- **Poetsen:** troebel water poetst hij op twee of drie plekken langs het glas, goed verspreid over de bak (`scrubStops`): met zijn neus naar het glas draait hij rondjes met de spons, met belletjes en sterretjes op het glas. Na de laatste plek is het water helder, zoals altijd (`cleanTank`). Een poepje raapt hij op van de bodem (met de hand voorop naar beneden, en daarna een vies gezicht). Een vies dier wast hij met de spons.
- **Een ziek zeedier:** de dierenarts zwemt ernaartoe, hangt ernaast en aait en kijkt het na; na drie tellen is het beter, met een hartje.
- **Nog meer te doen in dezelfde bak?** Dan zwemt hij meteen door, zonder eerst eruit te klimmen: de schoonmaker raapt eerst het poepje op en poetst daarna het glas, de voerder vult ook de tweede emmer (`nextDive` in `people.ts`).
- **Eruit:** terug naar het trapje of het laddertje, rechtop met zijn gezicht naar het glas, het laddertje binnen op, over de rand, en dan het trapje af (met zijn gezicht naar je toe, de zwemvliezen flapperen op de treden) of het laddertje af. Er druppelt water van zijn pak (`outPose`).
- **Omkleden en droogschudden:** weer twee keer rond, pof, zijn gewone pak zit aan (met de kleur die hij heeft, ook als je die onder water koos), het laddertje is weg, en hij schudt zich droog als een hondje, met de ogen dicht en druppels die eraf vliegen.

**Wat er verder klopt:**

- **Waar het personeel niet bij kan** (`tankProblem` in `game.ts`): het menu van een aquarium zegt 'Personeel kan erin' zodra er een trapje of een vrij stuk glas is waar het personeel kan komen, en van daaruit bij elke voerbak en emmer in de bak. Zo niet, dan oranje: 'Personeel kan niet in het aquarium duiken', met een nieuw plaatje van een duiker (`diver` in `icons.ts`). De bouwer zegt dan: 'Je personeel kan niet in het aquarium duiken: tegen het glas staat overal iets. Maak een plekje vrij, of bouw een poort in het glas. Dat wordt een trapje.' (`say.gate.tank`, nieuwe reden `tank` in `ReachWhy`). `penAccess` en `reachProblem` gebruiken dit voor elk aquarium; eerst sloeg `penAccess` aquariums over.
- **Troebel water is altijd een klus** (`cleanJobs`): eerst alleen als er buiten een vrije plek tegen het glas was; nu duikt de schoonmaker erin, en kan hij er niet in, dan hoor je waarom.
- **Het personeel loopt niet meer door het water** van een aquarium (`routeTo` in `people.ts`, `staffReach` in `game.ts`): wie daar moet zijn, duikt. Door de glazen tunnel loopt het nog wel. Een werker die in het water staat zonder te duiken (na het laden van een spel dat halverwege een duik bewaard werd) stapt eerst naar buiten.
- **Halverwege stoppen:** wordt hij naar huis gestuurd, of haal je het glas of het water weg terwijl hij zwemt, dan staat hij meteen weer buiten in zijn gewone pak (`dispose`, `bail`). Is de klus onderweg al gedaan (je vulde de emmer zelf), dan gaat hij er niet in, of zwemt hij terug. Wordt het nacht, dan maakt hij zijn klus af, klimt eruit en gaat dan naar huis. Loon en klussen werken zoals altijd: een duik is gewoon werk.
- **De eerste plons ooit:** de verzorger zegt 'Plons! In het aquarium trekt je personeel een duikpak aan. Zo kunnen ze zwemmen, het glas poetsen en de voeremmer vullen.' (`say.dive.first`). De zin bij de eerste voeremmer zegt nu 'Ik duik het aquarium in en doe er het voer in' in plaats van 'Ik doe het voer er van buiten in' (`say.bucket.new`).
- **Geluid:** de pof (`erase`) met een rits en het klikken van een duikbril (`diver.zip`, nieuw), de plons (`animal.splash`) en het bommetje (`ride.bigsplash`), uit het water komen (`park.splash`), een vis die in de emmer valt (`park.coinplop`), poetsen met een piepende spons (`diver.scrub`, nieuw) en droogschudden (`park.brolly`). Wat er nog niet is, blijft stil.
- **Getallen** (`DIVE` in `diveplan.ts`): omkleden 1,25 tel, klimmen 1,25, springen 0,85 (een bommetje 1,05), eruit 1,8, weer omkleden 1,05 en droogschudden 0,85; zwemmen 0,85 tegel per tel. Een hele duik voor een emmer duurt zo'n vijftien tellen, poetsen wat langer.
- **Ouder tekst in dit bouwplan:** wat er bij 'Het aquarium', 'De voeremmer van het aquarium' (de voerder vult van buiten), 'Vies water in de bak' (de schoonmaker poetst vanaf het glas) en 'Waarom het personeel ergens niet bij kan' (een aquarium doet het personeel van buiten) over het personeel staat, geldt niet meer: zie hierboven. Waar de emmer hangt en hoe de dieren eronder eten, is niet veranderd.

**Nagekeken in het spel** (een bak van vijf bij vier met drie dolfijnen en een voeremmer, de tijd stilgezet en stap voor stap foto's): de voerder met een eigen laddertje (omkleden met pof en duim, klimmen, de duik met de handen vooruit, zwemmen, drie vissen in de emmer en de emmer vol, eruit, omkleden en droogschudden); dezelfde duik via een trapje (een poort in het glas), ook het trapje af met zijn gezicht naar je toe; de schoonmaker met een bommetje, die eerst een poepje opraapt en dan het troebele water schoonpoetst (water helder); de dierenarts bij een zieke dolfijn (beter); een bak met een glazen tunnel (de werkers lopen er nog door, de duiker zwemt erover); een bak met een droog stuk zand en pinguïns, met een poort aan de zandkant (het laddertje af, op het zand lopen in zijn pak, de voerbak vullen en weer eruit); het menu van het aquarium (groen, en oranje met de duiker als er nergens plek is); naar huis sturen midden in een duik, het glas weghalen midden in een duik, de nacht midden in een duik, en een werker die in het water staat. Daarna drie minuten speltijd met de voerder, de schoonmaker en de dierenarts samen in één bak: alle drie de hele duik, geen foutmeldingen. Tests: `diveplan.test.ts` (waar het personeel erin kan, de weg door de bak, de plekken om te werken, en dat de banen altijd boven de rand over het glas gaan).

**Niet nagekeken:** de nieuwe zinnen en geluiden zijn nog niet ingesproken of gemaakt (`say.dive.first`, `say.gate.tank`, en opnieuw `say.bucket.new`; `diver.zip` en `diver.scrub`). Een orka, haai of rog in de bak (alleen dolfijnen bekeken), heel veel werkers in één bak tegelijk, een volle bak waar de dieren de hele tijd om de duiker heen zwemmen (dolfijnen zwemmen soms even door hem heen, zoals ze dat ook door elkaar doen), de proefspeler die alle levels speelt, en een echt kind op een echte tablet.

## Levendige dieren: klimmen, vliegen en gebaartjes (6 december 2026)

Max: "dieren levendiger zoals apen laten klimmen in bomen en slingeren etc vogels laten fladderen en vliegen ipv lopen alleen maar." En: "kijk of je bij alle dieren types ook nog wat extra 'sauce' kan toevoegen als animaties kleur texture etc".

Alles gebeurt in het spel zelf, boven op de twaalf animaties uit het model: de modellen, het skelet en de animaties zijn niet veranderd. Wie er klimt, vliegt en welke gebaartjes bij welke soort horen, staat in lijstjes, zodat er makkelijk een soort bij kan.

### Klimmers in de bomen en in de klimboom

Een klimmer loopt af en toe naar een boom (de boom of de palm uit Natuur) of naar zijn klimboom (de slaapplek), klimt langs de stam omhoog en doet boven iets dat bij hem past. Daarna klimt hij weer omlaag en springt op de grond, op een vrije tegel naast de boom.

- **Aap:** gaat bovenop de kruin zitten en kijkt rond, of hangt aan een tak onder de kruin: hand over hand naar buiten, zwaaien met bungelende benen, soms met één hand los om te zwaaien. Staan twee bomen naast elkaar (de kruinen raken elkaar bijna), dan slingert hij hand over hand naar de andere boom; staat de andere boom verder weg (tot ruim twee tegels), dan springt hij van kruin naar kruin. Bij het slingeren en springen roept hij (het eigen geluid van de aap).
- **Maki:** zit bovenop, houdt de stam vast, of springt rechtop van stam naar stam en draait in de lucht om.
- **Luiaard:** klimt heel langzaam en hangt dan lang ondersteboven onder een tak, met de ogen af en toe dicht.
- **Koala:** houdt de stam vast, de wang ertegen, en soest.
- **Rode panda:** ligt languit bovenop de kruin, met de poten en de staart naar beneden.
- **Gorilla en panda:** klimmen maar een klein stukje (de stam vasthouden en weer omlaag).
- **De klimboom:** gaat een klimmer slapen of schuilen bij zijn klimboom, dan klimt hij erin en gaat op de lage of de hoge plank liggen; een zwaar dier op de lage. Twee dieren nemen elk een eigen plank. Als hij wakker wordt (ook met de rek van de ochtend), klimt hij weer naar beneden; midden in de nacht blijft hij boven slapen. Overdag komt een klimmer er ook gewoon even op zitten.
- **Het klimrek** deed al mee (sinds 1 december): dat is niet veranderd.

Er klimt nooit een tweede dier in een boom waar al een dier in zit. In een boom laat het dier zich zien aan de kant van de kijker (van boven: de camera, in de loopstand: jij). Aan de andere kant van de stam verdwijnt het van boven gezien achter de kruin.

### Vogels die vliegen

Een vogel vliegt af en toe op: eerst door de poten en de vleugels omhoog, dan met grote slagen de lucht in, een boog door zijn verblijf (om en om fladderen en zweven, de poten naar achteren, de neus omhoog bij het stijgen) en dan neerstrijken: rechtop remmen met snelle slagen, de poten vooruit, inveren en de vleugels vouwen. Bij het opstijgen dwarrelen er veertjes; landt hij in het water, dan spat het.

- **Waar hij landt:** op de grond, op het water (de eend het liefst), in zijn eigen nest (daar gaat hij even zitten) of bovenop een boom (papegaai, toekan en uil; ook op de punt van een den). In de boom kijkt hij rond en laat hij zich soms horen.
- **Altijd in het eigen verblijf:** een vogel vliegt nooit over een hek (ook niet langs de hoek van een hek), nooit door een boom of rots en nooit het verblijf uit. Dat geldt ook voor een verblijf met een hoog net. Een boog blijft laag genoeg; alleen bovenop een boom komt een vogel hoger dan het net, en die boom staat zelf in het verblijf.
- **De kip en de pauw** doen alleen een fladdersprongetje (laag en kort). **De pinguïn en de struisvogel** vliegen niet: de struisvogel rent met wijd uitgeslagen vleugels, de pinguïn wappert met zijn vinnen.
- **Een jong** vliegt minder hoog en minder ver, en niet in de bomen.
- **De pauw** zet bij het pronken nu echt zijn staart op als een waaier (ook uit zichzelf af en toe).
- **De eend** steekt in het water af en toe zijn kop onder water en zijn kont in de lucht, en de zwemmende vogels deinen een beetje heen en weer.

### Een beetje extra bij elk dier

- **Gebaartjes per soort** (`sauce.ts`): staat, zit of ligt een dier even niets te doen, dan doet het om de paar tellen iets kleins dat bij zijn soort past. Paarden, zebra's en koeien zwiepen met hun staart naar de vliegen, schudden hun oren en stampen met een hoef; koeien, schapen, geiten en kamelen herkauwen; katten gapen (ogen dicht) en likken hun poot; wolven en vossen houden hun kop scheef en krabben achter hun oor; beren krabben en wiegen; apen krabben op hun hoofd; konijnen trillen met hun neus; vogels zetten hun veren op, poetsen ze en strekken hun vleugels; de uil draait zijn kop bijna helemaal om; de flamingo gaat op één poot staan; de struisvogel danst met gespreide vleugels; zeehonden en pinguïns wapperen met hun vinnen; de olifant wiegt zijn kop. Een gebaartje past bij de houding (staand, zittend, liggend of zwemmend) en hoort af te zijn voor het dier iets anders gaat doen (anders houdt het zacht op).
- **Kijken naar wie er kijkt:** een dier draait af en toe zijn kop naar een gast in de buurt. In de loopstand kijkt het naar jou als je dichtbij bent (een klein dier kijkt omhoog), en van boven kijkt het af en toe naar de camera. De uil draait zijn kop veel verder om dan een ander dier.
- **Na de regen** schudden de dieren die nat geregend zijn zich uit, met spatjes.
- **Ademen:** een dier dat zit of ligt, ademt zichtbaar (in de slaap deed het dat al).
- **Elk dier een beetje anders:** elk dier heeft een eigen tintje in zijn vacht (een paar procent lichter of donkerder, een tikje warmer of koeler) en een eigen maat (tot vier procent groter of kleiner), vast bij zijn eigen getal (dat al werd bewaard), dus na het laden hetzelfde. Zo zijn twee schapen nooit precies gelijk.

### Wat er niet stuk mag

- **Wolkjes, smileys en tikken** gaan mee omhoog als een dier in een boom, op een plank of in de lucht is (`rise` op het dier, gebruikt in `game.ts` bij de wolkjes, de smileys, de slaapzzz's, het aantikken, de loopstand en het hulphandje). Een aap bovenop een boom tik je aan op de plek waar hij zit, en zijn menu zegt 'zit hoog in een boom'.
- **Eten, slapen, schuilen en bang zijn** gaan voor: een dier klimt of vliegt alleen als het verder niets nodig heeft.
- **Onderbreken mag altijd:** aaien, een snoepje, de tuinslang, ziek worden, ontsnappen, de bewaker, oppakken, spelen in de loopstand: het dier komt dan zacht naar beneden en springt uit de boom op de tegel ernaast. Bij het feest van een gehaald level blijft een dier in de boom gewoon zitten.
- **Zeedieren en het aquarium** doen niet mee met klimmen, vliegen, gebaartjes en kijken.

### Hoe het gemaakt is

- `aloft.ts`: een klim- of vliegtocht is een plan van stukjes achter elkaar (`Path`, `Seg`, `Plan`), elk met een eigen beweging: lopen, rechtop tegen de stam, klimmen (per greep een ruk, om en om met de andere hand), bovenop klauteren, zitten, hand over hand, hangen (`hangRoot` rekent uit waar de voeten zijn als de handen op de tak blijven), springen, ondersteboven draaien en hangen, de stam vasthouden, eraf springen, opstijgen, vliegen, neerstrijken en fladderen. `poseAt` geeft de plek, de stand van het lijf en wat kop, staart, poten en vleugels doen. De momenten om iets te zien of te horen (blaadjes, veertjes, stof, een plons, de roep van het dier) staan in het plan.
- `climb.ts`: wie er klimt (`CLIMBERS`), hoe de bomen eruitzien (`TREE_SHAPE`, met de eigen grootte van elke boom uit `propSize`: dezelfde som als in `view.ts`), de klimtocht (`treePlan`) en de klimboom (`KLIMBOOM`, `bedSeat`, `bedPlan`, `bedDown`).
- `flight.ts`: wie er vliegt (`FLYERS`), de vlucht (`flightPlan`), de vrije lijn (`lineFree`) en een plek om te landen (`groundSpot`). De vleugels zijn de botten van de voorpoten (`leg_FL`, `leg_FR`), zoals bij alle vogels in `tools/animals/packs/10_biped.py`.
- `sauce.ts`: de gebaartjes per soort (`SAUCE`, `FLOURISH`, `flourishPose`), het kijken (`GAZE`, `gazeTurn`), de vleugels bij het rennen (`RUN_WINGS`), het deinen (`PADDLERS`), de waaier van de pauw (`FAN_TAIL`) en het eigen tintje en de eigen maat (`coatOf`, `sizeOf`).
- `animal.ts`: een nieuw kunstje `aloft` dat het plan tekent, en kleine haakjes: `goLively` in `choose` (na eten, angst en schuilen, voor speelgoed en kunstjes), `roostNext` (boven in de klimboom), `napClimb` (slapen in de klimboom), `liveStep` en `sauceLayer` (elk beeldje), en de nieuwe stukken onderaan de klasse. `rig.ts` meet er één ding bij: hoe ver naar voren de voorpoten zitten (`shoulderZ`), om aan een tak te hangen.
- `game.ts`: `viewer` (vanwaar er gekeken wordt), `liveFx` (blaadjes, veertjes, stof, plons), en bij de bomen in een verblijf welke boom het is (`prop` in `wildSpots`).
- **Nieuwe teksten:** wat een dier doet in zijn menu: klimt in een boom, vliegt, hangt aan een tak, zit hoog in een boom (`doing.*`, Nederlands en Engels).
- **Nieuwe geluiden** (nog te maken met `tools/voice/build.mjs sfx`): `animal.flap` (vleugelslagen bij het opstijgen) en `animal.leaves` (ritselende blaadjes in een boom). Zolang ze er niet zijn, is het daar stil; de veertjes en blaadjes zie je wel. De roep bij slingeren en in de boom is het bestaande geluid van de soort.
- **Snel:** de nieuwe stukken kosten met 160 dieren samen nog geen 0,03 milliseconde per beeldje; het eigen tintje is een eigen kopie van het materiaal per dier (er komen geen nieuwe shaders bij: 27 programma's, net als ervoor).

### Een soort erbij

- **Een klimmer:** zet hem in `CLIMBERS` in `climb.ts` met zijn tempo, wat hij boven doet en hoe lang, bijvoorbeeld `ptero: { speed: 0.8, moves: ['top'], often: 0.2, stay: [5, 9] }`. Meer hoeft niet.
- **Een vlieger:** zet hem in `FLYERS` in `flight.ts`, bijvoorbeeld `ptero: { flap: 2.5, glide: 0.7, top: 1.0, reach: 5, speed: 1.6, often: 0.22, legs: 1.0, stay: [6, 12], trees: true }`. Zijn vleugels moeten aan de botten van de voorpoten zitten (`leg_FL`, `leg_FR`), zoals bij de vogels.
- **Gebaartjes:** zet hem in `SAUCE` in `sauce.ts` (zonder: `GENERAL`, kop scheef, rondkijken en oorschuddertje).

### Nagekeken in het spel

Met een nieuw proefhulpje (`tools/playtest/levendig.js`, te laden zoals `studio.js`): `L.setup()` bouwt vier verblijven (klimmers met bomen, een palm en een klimboom; vogels met bomen, een den en een nest; watervogels; een boerderij met kippen, een pauw, een struisvogel, een paard en schapen), en `L.climb`, `L.fly`, `L.nap` en `L.flourish` laten een dier meteen iets doen.

- **Van dichtbij (loopstand) en van boven bekeken:** de aap die klimt, bovenop zit, van kruin naar kruin springt, aan een tak hangt en zwaait; de luiaard ondersteboven; de koala aan de stam; de rode panda op de kruin; de gorilla en de panda een stukje omhoog; de maki en de aap slapend op de planken van de klimboom en weer naar beneden; de toekan en de eend in de vlucht; de uil die neerstrijkt bovenop de palm; de papegaai van boven; de kip die fladdert; de pauw met zijn waaier; de flamingo op één poot; de eend kopje onder; de struisvogel die met gespreide vleugels rent; een schaapskudde met elk een eigen tintje.
- **Onderweg verbeterd:** de aap hing eerst met zijn benen naar voren (net of hij in de lucht zat) en te dicht bij de stam; slingeren tussen bomen die ver uit elkaar staan gebeurde in de lucht (nu alleen tussen bomen naast elkaar, verder weg springt hij); de eend draaide bij het kopje onder om zijn poten het water in; de koala zat eerst aan de andere kant van de stam, en die kant zie je van boven niet.
- **Met de klok vooruit:** twee minuten zonder fouten; klimmers zijn een kwart tot een derde van de tijd in een boom of op de klimboom, de luiaard het meest. Zeventien klimmers en vogels met honger gingen allemaal eten; midden in de nacht sliepen ze alle zeventien (de luiaard boven in de klimboom), en 's ochtends rekte hij zich uit en klom hij naar beneden. Na een regenbui schudden negen dieren zich uit.
- **Aantikken:** een echte tik op een aap bovenop een palm opent zijn menu ('zit hoog in een boom', met de aap in de boom in het plaatje); aaien haalt hem zacht uit de boom. In de loopstand kijken kippen, schapen en de pauw om naar de speler.
- **Tests:** `climb.test.ts` (hangen, plannen zonder sprongen en zonder door de grond, elke klimmer met elk kunstje in elke boom, slingeren of springen naar de buren, de klimboom), `flight.test.ts` (elke vlieger, landen in een boom, spatten in het water, de kip, de vrije lijn langs hekken en bomen, een plek kiezen) en `sauce.test.ts` (gebaartjes per soort en houding, zacht begin en eind, de uil, de eend, kijken, eigen maat en tintje).

### Niet nagekeken

- Een echte tablet of telefoon (wel gemeten op de computer), en een echt kind.
- Het geluid: de twee nieuwe geluiden zijn er nog niet, en de roep van de soort bij slingeren is niet beluisterd.
- De papegaai en de uil van dichtbij tijdens het neerstrijken bovenop een loofboom (wel bovenop een palm, en van boven), de pelikaan en de flamingo in de vlucht (wel gemeten), de maki die rechtop springt (alleen in de test: van boven verdwijnt hij half achter de kruinen).
- Ontsnappen terwijl een dier in een boom zit (het hek-ontsnappen zelf is niet veranderd), het avondfeest en het spelen in de loopstand met een dier dat net in een boom zat.
- Een dier dat middenin het klimmen wordt bewaard: het komt na het laden gewoon op de grond (op de plek waar het was, dus soms op de tegel van de boom, zoals dat ook al kon bij gewoon lopen).

## De modellen van de vijftien dinosaurussen (6 december 2026)

Vijftien dinosaurussen, uit code gebouwd in dezelfde blokstijl (stijl A) als de andere dieren: `trex`, `raptor`, `spino`, `dilo`, `parasaur`, `pachy`, `iguanodon`, `brachio`, `diplo`, `stego`, `tricera`, `ankylo`, `ptero`, `mosa` en `plesio`. Elke soort heeft de vier varianten (man, vrouw, zoontje, dochtertje), hetzelfde skelet van tien botten en dezelfde twaalf animaties als de rest. Alles staat in één nieuw pakket, `tools/animals/packs/60_dino.py`; `build_animals.py` is niet aangeraakt (de pakketlader pakt het nieuwe bestand vanzelf op) en geen enkel bestaand dier is opnieuw geëxporteerd.

- **Vier bouwplannen.** Elke soort bouwt via `dino_build` en tekent zelf alles; de vaste onderdelen komen uit één van vier plannen, elk met eigen houdingen.
  - **Tweevoeters** (`dino_bi_core`): T-rex, raptor, spino, dilo, parasaurolophus, pachycephalosaurus en iguanodon. De poten hangen aan `leg_HL`/`leg_HR` (draaipunt in de heup), de armen aan `leg_FL`/`leg_FR` (draaipunt in de schouder). De dikke dij zit vast aan het lijf en aan het poot-bot hangt alleen het onderbeen met de voet: zo schuift een poot bij zitten en liggen ver het lijf in, terwijl de voet plat blijft staan. Hoe ver dat kan, meet `dino_room` aan de bovenkant van het lijf, zodat er nooit een poot boven uit de rug steekt.
  - **Viervoeters** (`dino_q_core`): brachiosaurus, diplodocus, stegosaurus, triceratops en ankylosaurus. Voor- en achterpoten mogen anders lang zijn (de brachiosaurus is voor hoger, de stegosaurus achter), de romp ligt dan schuin. `dino_q_stance` laat elke poot recht omlaag staan en precies zo ver in- of uitschuiven dat zijn voet op de grond blijft; bij liggen vouwen de voorpoten naar achteren onder de borst en de achterpoten naar voren.
  - **Vleugels** (`ptero_decor`): de pterodactylus. De vleugels hangen aan `leg_FL`/`leg_FR`. In rust zijn ze opgevouwen: de voorrand loopt als voorpoot van de schouder naar de knokkel op de grond, de lange vingerpunt ligt naar achteren en het vlies hangt ertussen tot de heup. Zo loopt hij op zijn knokkels. Draait een vleugel om zijn lengte-as (`ry`, links -95, rechts +95 graden), dan ligt hij plat opzij en zie je een brede vleugel; zo klapwiekt hij bij Spelen, Blij en Rennen. Als hij ligt, liggen de vleugels half open op de grond.
  - **Zee** (`dino_sea_core`): de mosasaurus en de plesiosaurus. Vier vinnen aan de vier poot-botten, de buik op de grond zoals bij de dolfijn (het spel laat ze in het water zakken). De vinnen raken in rust de grond niet, zodat het spel ze als vinnen ziet (`frontLegs` is onwaar, net als bij de andere zeedieren). De mosasaurus zwemt met een slingerend lijf en een grote staartvin, de plesiosaurus "vliegt" met om en om slaande voor- en achtervinnen en houdt zijn lange nek schuin omhoog, zodat de kop boven water komt.
- **Herkenbaar aan het silhouet:** de T-rex met zijn grote kop, tandjes en piepkleine armpjes; de raptor met een kuif van veren, veertjes aan de armen, een waaier aan de staart en een witte sikkelklauw; de spinosaurus met een lange krokodillensnuit en een zeil van stekels met een vlies ertussen; de dilophosaurus met twee rode kammen en een ronde kraag opzij van de nek; de parasaurolophus met een eendensnavel en een lange gele kam naar achteren; de pachycephalosaurus met een dikke koepel en knobbels; de iguanodon met witte duimstekels; de brachiosaurus met zijn hoge nek en een bult op de kop; de diplodocus met een lange vlakke nek, een zweepstaart en stekeltjes over de rug; de stegosaurus met twee rijen platen en vier stekels aan de staart; de triceratops met een grote kraag en drie hoorns; de ankylosaurus met een schild vol knobbels, stekels opzij en een knots aan de staart; de ptero met een lange snavel en een kam; de mosasaurus met een krokodillenkop, peddels en een staartvin; de plesiosaurus met een lange nek en vier grote vinnen.
- **Kleuren:** fel en voor elke soort anders (groene T-rex, oranje raptor met blauwe veren, blauwe spino met een oranje zeil, paarse diplodocus, goudgele ankylosaurus, zalmroze triceratops-vrouwtje), met een lichte buik, strepen over rug en staart of vlekjes. Man en vrouw verschillen in kleur en in de maat van kam, zeil, platen, hoorns of kraag (het vrouwtje heeft blosjes). De jongen hebben een grotere kop, grotere ogen, een kortere snuit en nek, kleine hoorns, platen en kammen, en vaak lichte vlekjes; het raptorjong heeft een pluisje op de kop.
- **Maten** (hoogte en lengte van het mannetje in model-eenheden; de olifant is 1,85 hoog en 2,54 lang, de giraf 2,52 hoog): brachiosaurus 3,58 en 4,32 (hoger dan de giraf), T-rex 2,64 en 4,36, spinosaurus 2,14 en 4,44, diplodocus 1,79 en 4,85 (de langste, door nek en staart), parasaurolophus 2,31 en 3,59, iguanodon 1,66 en 3,53, triceratops 1,78 en 3,33, ankylosaurus 1,10 en 3,29, stegosaurus 1,82 en 3,23, dilophosaurus 1,42 en 2,64, pachycephalosaurus 1,24 en 1,99, raptor 1,09 en 1,92, ptero 1,51 en 1,54, mosasaurus 0,55 en 3,61, plesiosaurus 1,35 en 2,62. Niets is meer dan ongeveer twee keer de olifant.
- **Animaties:** staan met ademen en een staart die zacht heen en weer gaat; lopen en rennen met gewicht (het lijf zakt bij elke stap, helt naar de poot die staat, de staart zwaait tegen de heupen in en de kop blijft rustig); eten verschilt per soort: vleeseters gaan door de knieën en scheuren met een ruk en schudden, planteneters grazen, de brachiosaurus eet hoog in de bomen met de kop omhoog, de iguanodon en de parasaurolophus zetten bij het grazen hun handen op de grond. Slapen opgekruld met de kop opzij op de grond en de staart om het lijf. Blij en Spelen met sprongetjes; verdrietig met hangende kop en staart.
- **Brullen:** de T-rex, de raptor, de spinosaurus en de dilophosaurus brullen in de clip `Play` (36 beeldjes, 1,5 tel): beeld 1 tot 7 de aanloop (door de knieën, romp en kop naar achteren), beeld 8 tot 11 de ruk naar voren, beeld 11 tot 28 brullen met de kop schuin omhoog, een trillende kop en een zwiepende staart (het geluid past vanaf beeld 9 of 10, ongeveer 0,35 tel), beeld 29 tot 36 terug naar rust. Eén keer `Play` is dus één brul; er is geen nieuwe clipnaam bijgekomen. De andere soorten spelen in `Play` iets eigens: de parasaurolophus toetert met de kop omhoog, de pachycephalosaurus oefent kopstoten, de iguanodon stampt, de brachiosaurus gaat op zijn achterpoten staan, de diplodocus zwiept met zijn staart, de stegosaurus maakt een speelbuiging, de triceratops stormt met de kop omlaag, de ankylosaurus zwaait met zijn knots, de ptero klapwiekt en de zeereptielen springen of zwaaien met de nek.
- **Kopplaatjes:** vijftien nieuwe kopplaatjes in `games/zoo/public/icons/`. Bij de stegosaurus, de ankylosaurus en de spinosaurus zit het herkenbaarste aan de romp; alleen voor hun plaatje gaat de romp mee aan het kop-bot (`dino_icon`, net als `sea_icon`), zodat platen, pantser en zeil erop staan.
- **Bestanden:** 60 nieuwe modellen in `games/zoo/public/models/` (samen 7,3 MB na `optimize.mjs`, 1500 tot 3800 driehoeken per model, net als de andere dieren) en 60 nieuwe regels in `manifest.json`. De 216 bestaande regels zijn niet veranderd. De export maakt ook `poop.glb` opnieuw; dat bestand is teruggezet zodat het niet verandert.

Nagekeken:

- **Grond:** per soort, per variant en per clip het laagste punt van elk sleutelbeeld doorgerekend (een eigen controlescript): niets zakt meer dan een centimeter door de grond, en in de clips waarin het dier staat of loopt zweven de voeten niet. Elke houding gaat door `bip_fix`; bij rusten zakt de staart tot hij op de grond ligt.
- **Op stilstaande beelden:** voor alle vijftien de familieplaatjes (schuin van voren en van opzij) en de houdingen van mannetje en jong van opzij (modi `check` en `render`), en filmstrips: per clip acht momenten naast elkaar, voor alle twaalf clips van de T-rex en de brachiosaurus, van de stegosaurus, de ptero, de mosasaurus en de plesiosaurus, en `Play` van elke soort. Daarbij verbeterd: eten met de kop loodrecht in de grond (nu door de knieën en een schuinere kop), liggen dat op zitten leek, poten die bij liggen voor de borst uitstaken, de ptero die bij liggen zijn vleugels als een zeil omhoog hield, en de iguanodon die bij het grazen op zijn handen stond met zwevende voeten.
- **In three.js:** de geoptimaliseerde modellen geladen met dezelfde meshopt-lader als het spel, met de animaties afgespeeld en op vaste momenten vastgelegd: alle vijftien naast elkaar, de brul van de T-rex, het lopen, de open vleugels van de ptero, de brachiosaurus op zijn achterpoten, het zwemmen van de plesiosaurus en het rennen van een raptorjong. Elk model heeft één skin met tien botten en twaalf clips, net als de olifant.
- **Wat het spel meet** (`measureRig`): bij de tweevoeters zijn de armen geen poten, bij de viervoeters en de ptero (op zijn knokkels) wel, en bij mosasaurus en plesiosaurus zijn de vinnen vinnen.

Niet nagekeken: hoe de dinosaurussen in het spel zelf bewegen en eruitzien (de spelregels, de verblijven en de geluiden komen van de andere bouwers), en het geluid bij de brul.

Bekende zwakke punten: een poot is één bot zonder knie, dus bij zitten en liggen schuiven de onderbenen het lijf in en bij de viervoeters klappen lange poten naar voren of naar achteren; de bek kan niet open (er is geen kaakbot), dus de brul zit in kop, lijf en staart; de nek is één stuk met de kop, dus de lange nekken buigen als één stok; de kraag van de dilophosaurus staat altijd open; de ptero klapwiekt met stijve vleugels (ze kunnen niet half vouwen) en een brede open vleugel is ongeveer twee keer zo breed als hij hoog staat; bij zitten lijken de viervoeters op een hond die zit.

## Het echte dier voor de dino's: skeletten en nagemaakte dino's (6 december 2026)

Van dino's bestaan geen echte foto's: ze zijn al miljoenen jaren uitgestorven. Wat wel echt is: hun skeletten in musea (echte fossielen of afgietsels daarvan), en wat mensen ervan nagemaakt hebben: levensgrote beelden in dinoparken en musea, en schilderijen en 3D-tekeningen van wetenschappers. Daarom krijgt elke dino in Het echte dier (de kaart, het weetje en het dierenboek) een mix daarvan: een skelet waaraan je ziet hoe groot hij was, en een beeld of tekening waarop je ziet hoe hij eruitzag.

- **Wat erin zit:** alle 15 dino's, elk drie of vier beelden (58 samen). Steeds minstens één skelet (bij de Ankylosaurus een schedel, want een compleet skelet is nooit gevonden) en minstens één levensgroot beeld, model of reconstructie. Drie dino's hebben ook een filmpje: de bewegende T-rex in het Natural History Museum in Londen (9 tellen), een levensgrote Stegosaurus die door een lege arena loopt (12 tellen, uit een nieuwsfilmpje van Voice of America over een dinoshow; om hem heen lopen een paar mensen van de show) en het Spinosaurus-skelet in het museum van National Geographic, van kop tot staart (10 tellen, ook Voice of America, met hun kleine logo in de hoek). Zonder geluid, net als de andere filmpjes. Samen 11,8 MB erbij (foto's 7,8 MB, filmpjes 3,8 MB), die pas binnenkomen als je ze bekijkt; echt.json wordt 13 kB groter.
- **De eerste foto** is steeds een levensgroot beeld in een dinopark of museum (bij de Mosasaurus en de plesiosaurus een skelet, want daar was geen goed beeld van): die werkt het best als vierkant plaatje in het dierenboek en bij het weetje. Waar de kop anders buiten het vierkant valt (bij negen dino's, zoals de Velociraptor, de Diplodocus en de Spinosaurus), zegt `focus` in keuzes.json waar het vierkant zit. Alle vierkantjes zijn nagekeken, met de naam eronder zoals in het spel.
- **Een beetje Nederland en België:** Trix, de T-rex van Naturalis in Leiden; de Stegosaurus van Naturalis; de Mosasaurus van Bemelen in het Natuurhistorisch Museum Maastricht (de Mosasaurus is genoemd naar de Maas); de echte Iguanodons van Bernissart in Brussel.
- **Hoe gekozen:** per dino contactbladen met 40 tot 50 kandidaten uit de Commons-categorieën (zoals "Tyrannosaurus skeletal mounts", "Stegosaurus models" en "Spinosaurus life restorations"), het Wikipedia-artikel en een paar zoekopdrachten, alleen met een vrije licentie en groot genoeg; daarna de beste groot bekeken, met het vierkant voor het dierenboek erop getekend. Voor de filmpjes zijn zo'n vijftien kandidaten bekeken (om de paar tellen een beeld), van de drie die erin kwamen het stukje om de halve tel. De hulpscripts daarvoor staan niet in de repo: keuzes.json en maak.py zijn genoeg om alles opnieuw te maken.
- **Weggelaten:** dino's die een prooi eten, vangen of vechten (ook een plesiosauriër met een vis in zijn bek en een Spinosaurus-beeld met een gevangen vis aan zijn voeten), bloed, speelgoed en logo's, borden met veel tekst, kinderen die herkenbaar in beeld zijn, plaatjes met een doorzichtige achtergrond (die worden zwart in maak.py), filmpjes die te donker of te dichtbij zijn of vol pratende mensen, en beelden die op Commons de verkeerde naam hebben: een "Iguanodon" die een Parasaurolophus-schedel is, "Mosasaurus"-skeletten die een Tylosaurus en een Platecarpus zijn, en een "Ankylosaurus"-skelet uit een Chinees museum dat waarschijnlijk een andere ankylosauriër is.
- **Eén geslacht per kaart:** de beelden van een dino horen bij hetzelfde geslacht, zodat het soort-regeltje klopt (het vliegende reptiel is steeds een Pteranodon). Twee uitzonderingen: de Brachiosaurus-kaart heeft ook het grote skelet in Berlijn, dat nu Giraffatitan heet (vroeger Brachiosaurus brancai), en de plesiosaurus-kaart heeft verschillende plesiosauriërs (een echt fossiel uit Holzmaden, skeletten in Houston en Japan, een schilderij van Styxosaurus). Een voorstel voor de soort-regeltjes (real.kind.*) staat in `tools/echt/dino-soorten.txt`, bijvoorbeeld "Soort: Tyrannosaurus rex (skelet en nagemaakt)" en "Soort: Plesiosauriër (skelet en nagemaakt)".
- **Waar het moeilijk was:** Ankylosaurus (geen compleet skelet en weinig goede beelden: drie), Dilophosaurus (vooral wetenschappelijke platen van losse botten; het skelet is een kleine foto), Mosasaurus (geen goed beeld in een park: drie) en de plesiosauriërs (gemengde geslachten). Bij de andere dino's was er genoeg keus.
- **Hoe gemaakt:** zoals bij de andere dieren: de keuzes staan achteraan in `tools/echt/keuzes.json` (in de volgorde van SpeciesId), en `python tools/echt/maak.py --ffmpeg pad tricera stego ...` maakt de webp's, de filmpjes en de regels in echt.json. Drie makersnamen kwamen er lelijk uit en staan nu in `tools/echt/namen.json`: een "Photographer:"-regel van Naturalis, een naam met sterretjes, en een naam met een link erachter waarvan tidy een los haakje liet staan.
- **Nagekeken:** echt.json: de 15 dino's staan erbij in de volgorde van SpeciesId en de 54 andere dieren zijn niet veranderd; elke maker is een korte naam (geen links, mailadressen of hele zinnen), elke licentie is vrij en elke link wijst naar Commons. Alle bestanden staan er, de foto's zijn hooguit 1000 beeldpunten, de vierkantjes 240 bij 240. Een overzicht van alle gemaakte plaatjes bekeken, en de drie gemaakte filmpjes beeld voor beeld (elke tel): 9, 12 en 10 tellen, 480 hoog, H.264, zonder geluidsspoor. De service worker hoeft niet anders: die bewaart plaatjes pas als je ze bekijkt, en filmpjes nooit.
- **Niet nagekeken:** de kaarten en het dierenboek in de browser; op een echte telefoon.
- **Tests:** `npx vitest run src/echt.test.ts`: 3 van de 3 geslaagd (het spel kent de dino's al in SPECIES, dus de lijst klopt precies).

## Dinoland: tien dino-levels, het stroomhek voor de T-rex en brullende dino's (6 december 2026)

Max: "Doe na level 50 nog 10 levels met Dinos waarbij de laatste een Trex is natuurlijk! met nieuw extra groot beveiligd hek op stroom moet maken met stroom kast eraan. 15 impostante en bekende onder andere: brachiosaurus, stego, triceratops, ankylo, raptor, trex, mosasaurus, spino, parasauro, pterodactylus. En dan brullen de DINOs en zijn de gasten bang en rennen ze weg, alleen bij de enge dinos en niet te vaak. en als ze uitbreken moet er ook soort van paniek zijn maar wel op een grappige manier. Ook deze dinos hebben speelgoed en speciale planten rotsen grond etc. nodig. Animeer ze echt mooi."

Na de verre landen komt een zesde wereld, **Dinoland**, met tien levels (51 tot en met 60) en vijftien dino's. De T-rex is de beloning van het allerlaatste level en de grote finale: daarna komt het grote vuurwerk en mag je vrij verder bouwen, net als eerst na level 50. De modellen (blokstijl, met hun eigen animaties) en de echte foto's zijn door andere agenten gemaakt (zie `BOUWPLAN-dino-modellen.md` en `BOUWPLAN-dino-fotos.md`); dit stuk gaat over het spel zelf.

### De levels

| Level | Doelen | Nieuw dier | Erbij (bonus) |
|---|---|---|---|
| 51 | de kangoeroe blij, 13 soorten, 18 dieren uit de verre landen blij, 23 blije gasten | triceratops | |
| 52 | 3 triceratopsen blij, 9 soorten speelgoed, 32 blije dieren | stegosaurus | |
| 53 | de stegosaurus blij, een jong bij de triceratopsen, 24 blije gasten, 10 keer afval opruimen | parasaurolophus | iguanodon |
| 54 | 3 parasaurolophussen blij, 14 soorten, 6 jonge dieren | brachiosaurus | diplodocus |
| 55 | de brachiosaurus blij, 7 dieren uit Dinoland blij, 24 blije gasten | ankylosaurus | mosasaurus |
| 56 | de ankylosaurus blij, de mosasaurus blij, 12 keer afval opruimen, 15 soorten | pterodactylus | pachycephalosaurus |
| 57 | 3 pterodactylussen blij, 4 zieke dieren beter, 25 blije gasten | spinosaurus | |
| 58 | de spinosaurus blij, 36 blije dieren, 10 werkers, 10 soorten speelgoed | dilophosaurus | plesiosaurus |
| 59 | de dilophosaurus blij, 2 ontsnapte dieren terugzetten, de plesiosaurus blij, 25 blije gasten | raptor | |
| 60 | 4 raptors blij, een groot verblijf met een stroomhek waar stroom op staat, 16 soorten, 38 blije dieren | **T-rex** | |

De bonusdino's komen tegelijk met het nieuwe dier van dat level in het menu (`BONUS` in `data.ts`, net als de zeedieren). Na level 60 is er geen level meer: het vuurwerk van de finale (`FIREWORK.finale`, 30 tellen), de directeur zegt meteen "Je hebt alle levels gehaald! ... Dit vuurwerk is voor jou!" (dat zinnetje gaat nu voor in de rij, `startFireworks` in `game.ts`), daarna "Nu is het park helemaal van jou. Bouw maar raak, zo groot als je wilt!" (`say.free`, aangepast zodat het niet twee keer met "Je hebt alle levels gehaald!" begint) en tot slot "Daar is hij dan: de T-rex! De koning van de dino's. Zet hem in het stroomhek." Het oude zinnetje bij level 50 ("Dit is het laatste level!") is eraf gehaald.

### De vijftien dino's (`data.ts`)

| Dino | Grond (en mix) | Eten | Slaapplek | Hek | Ruimte | Groep | Eng | Ontsnapt door |
|---|---|---|---|---|---|---|---|---|
| triceratops | steppe (gras) | varens | varenbed | muur | 10 | 3 | | duwen |
| stegosaurus | bos (gras) | varens | varenbed | muur | 10 | | | duwen |
| parasaurolophus | moeras (water, bos) | varens | varenbed | gewoon | 10 | 3 | | glippen |
| brachiosaurus | gras (bos) | bladeren | boom | muur | 16 | | | duwen |
| ankylosaurus | bos (stenen) | varens | rots | muur | 9 | | | duwen |
| pterodactylus | stenen (zand, water) | vis | rots | net | | 3 | | vliegen |
| spinosaurus | moeras (water) | vis | hol | muur | 14 | | ja | duwen |
| dilophosaurus | bos (vulkaangrond) | vlees | hol | muur | 7 | | ja | springen |
| raptor | zand (vulkaangrond) | vlees | nest | net | 3 | 4 | ja | springen |
| T-rex | vulkaangrond (bos) | vlees | hol | **stroomhek** | 14 | | ja | duwen |
| iguanodon | moeras (gras) | varens | varenbed | gewoon | 9 | 3 | | glippen |
| diplodocus | gras (steppe) | bladeren | boom | muur | 14 | | | duwen |
| mosasaurus | water (bak van glas) | vis | koraal | glas | 14 | | | |
| pachycephalosaurus | stenen (gras) | varens | varenbed | muur | 6 | | | duwen |
| plesiosaurus | water (bak van glas) | vis | koraal | glas | 10 | | | |

Verder per dino: een warmtelamp voor de stegosaurus, de ankylosaurus en de dilophosaurus (`CLIMATE`), vriendjes (stegosaurus en ankylosaurus, brachiosaurus en diplodocus, parasaurolophus en iguanodon: `PALS`), wie bang is voor wie (`PREY_OF`: de T-rex jaagt op de planteneters en de boerderijdieren, de raptor en de dilophosaurus op kleine dieren, de spinosaurus op de parasaurolophus en de iguanodon, de mosasaurus op de dolfijn, de rog en de plesiosaurus), lievelingsspeelgoed (`TOY_LIKES`), lievelingsplanten en -stenen uit de natuur (`WILD_TASTE`, `WILD_FAV`), een weetje per dino (`fact.*`), het soort-regeltje bij de echte foto's (`real.kind.*`, precies de voorstellen uit `tools/echt/dino-soorten.txt`), de spelletjes bij de dokter (`vetplan.ts`: geen dino heeft een vacht; geen tanden poetsen bij de dino's met een snavel of hoornen bek, dat zijn de triceratops, de ankylosaurus, de parasaurolophus, de iguanodon en de pachycephalosaurus; nagels knippen alleen bij de dino's met klauwen, dat zijn de T-rex, de raptor, de spinosaurus, de dilophosaurus en de iguanodon, en niet bij de pterodactylus, die vleugels heeft zoals een vogel; geen gips bij de mosasaurus en de plesiosaurus, die vinnen hebben) en het spelen in de loopstand (`playplan.ts`). De mosasaurus en de plesiosaurus horen bij de zeedieren (`AQUATIC`). In het dierenboek staat Dinoland als eigen groep, met alle vijftien.

Nieuw voor de dino's (alles in de huisstijl, met eigen plaatje in `dinoicons.ts`):

- **Vulkaangrond** (`lava`): donkere grond met gloeiende oranje scheurtjes (`PAINT.lava` in `ground.ts`).
- **Varens** als eten (in de voerbak een bosje varenbladeren) en een **varenbed** als slaapplek.
- **Speelgoed**: een keienbal (vanaf 51), een nest met eieren dat wiebelt als een dino ermee speelt (vanaf 55) en een groot bot (vanaf 57). Het heet `stoneball` in de code, want `boulder` was al een parkversiering.
- **Natuur**: de paardenstaart (een oerplant, vanaf 53), de palmvaren (een oerboom van twee tegels, vanaf 54) en de lavasteen (met gloeiende plekjes, vanaf 56).

### Het stroomhek met de stroomkast (`electric.ts`, `dinoview.ts`)

Het stroomhek is een eigen soort rand (`EdgeKind` 10 in `grid.ts`): extra hoge donkergroene palen, vier draden, lampjes bovenop en om het andere stuk een geel bord met een bliksem. Je bouwt het met de knop Hek, net als een muur (slepen). De **stroomkast** hang je er met een tik aan (rand 11: een stuk stroomhek met een kast eraan, aan de buitenkant van het verblijf, met een kabel naar de paal). Zonder kast staat het hek uit: grijze draden en rode lampjes. Met een kast gloeien de draden blauw, worden de lampjes groen, springen er af en toe vonkjes en klinkt er zacht gezoem (alleen als het in beeld is).

- Wie een stroomhek nodig heeft (alleen de T-rex), is pas tevreden als er stroom op staat (`fenceFits`). Zonder stroom is het "het verkeerde hek": de T-rex is niet blij en kan ontsnappen, en de bouwer zegt één keer "Het stroomhek staat nog uit. Hang er een stroomkast aan!".
- Uit een verblijf met een stroomhek waar stroom op staat, ontsnapt niemand (`letEscape`).
- Een stroomkast op een ander hek kan niet: de bouwer legt uit dat die aan een stroomhek hoort. Met de gum haal je eerst de kast weg (het hek blijft staan).
- Het doel van level 60 telt verblijven van minstens 14 tegels (genoeg voor een T-rex) met stroom (`electricPens`). In level 60 staat het hek-menu meteen op het stroomhek.
- De andere dino's willen hun eigen hek (muur, net of glas), zoals alle dieren; het stroomhek is speciaal voor de T-rex.

### Brullen en grappige paniek (`dinos.ts`, `panic.ts`, `people.ts`)

Alleen de enge dino's brullen: de T-rex, de raptor, de spinosaurus en de dilophosaurus (`SCARY`). Niet te vaak (`ROAR`): elke enge dino om de 75 tot 130 tellen, een nieuwe na 6 tot 10 tellen (hij laat horen dat hij er is), in het hele park nooit twee brullen binnen 28 tellen, alleen als er gasten in de buurt zijn (een losgebroken dino brult vaker, om de 14 tot 22 tellen), en niet als hij slaapt, ziek is of eet. Diep in de nacht, tijdens een spelletje en tijdens het feest van een gehaald level brult er niemand.

- De brul gebruikt de animatie `Play` van het model (anderhalve tel: uithalen, kop omhoog, brullen, terug). Het geluid `roar.<dino>` en het schrikken van de gasten komen 0,35 tel na het begin, als de kop omhoog gaat (`ROAR.voice`). Gemeten in het spel: 0,367 tel (0,35 plus één beeldje).
- Gasten binnen 4,5 tegels schrikken: een sprongetje achteruit met de handen omhoog, dan rennen ze een paar tegels weg over het pad met de armen in de lucht, of ze springen en gillen, of duiken weg met de handen op het hoofd. Hoedjes vliegen van hun hoofd. Na 3 tot 4 tellen zijn ze weer rustig en een op de drie moet erom lachen (`guest.laugh`). De eerste keer zegt de gastvrouw: "Wat een brul! De gasten rennen weg, en nu moeten ze erom lachen."
- Kinderen die achter de juf, de jarige, de gids of papa en mama aan lopen, blijven volgen maar zwaaien met hun armen in de lucht (`frightArms`); de juf en de gids zelf blijven rustig.
- **Paniek bij een uitbraak**: zolang er een dino los loopt, raken de gasten in de buurt in paniek: armen zwaaien boven het hoofd, rondjes rennen, op en neer springen, wegduiken, hoedjes in de lucht, met af en toe een paniekgeluid (`dino.panic`, hooguit om de 8 tellen) en de gastvrouw: "Oei, een dino is los! Iedereen rent weg. Tik op de dino en zet hem terug!". Is hij gevangen, dan zijn ze na een paar tellen opgelucht en lachen ze erom. In een rolstoel of met een kinderwagen alleen de armen.

### Past alles nog in het park? (`space.ts`)

Dino's zijn groot (een brachiosaurus wil 16 tegels, twee T-rexen samen 28), dus is nagerekend of een vol park aan het eind nog past. De gebouwen voor een vol park nemen 378 tegels. De kleinste goede verblijven voor alle dieren die moeten blijven: bij level 50 665 tegels (137 dieren, 53 soorten), bij level 60 947 tegels (168 dieren, 66 soorten, met twee T-rexen). Een kind bouwt ruim (anderhalf keer de kleinste verblijven, factor 1,6 in de som): dan bleef er bij level 50 op het oude park van 64 bij 46 nog 51 procent over voor paden, maar bij level 60 nog maar 36 procent (even krap als toen het park "te krap" was). Daarom zijn de stroken die je kunt kopen breder: `PLOT` van 18 naar 22 in `grid.ts`, het hele park wordt 72 bij 50, en bij level 60 blijft er 47 procent over. Oude spellen schuiven gewoon mee (de bestaande verschuiving bij het laden, `gw`/`gh`): nagekeken met een spel van 64 bij 46 dat 4 tegels naar rechts en naar beneden schuift en verder hetzelfde blijft. `space.test.ts` rekent dit na.

### Bestanden

- Nieuw: `electric.ts` (de regels van het stroomhek), `dinoview.ts` (de 3D van varens, varenbed, keienbal, bot, eieren, paardenstaart, palmvaren, lavasteen, het stroomhek, de stroomkast en de spookbeelden bij het bouwen), `dinoicons.ts` (de plaatjes), `dinos.ts` (brullen, paniek, gezoem en vonkjes, en de uitleg op het goede moment: `dinoNews`), `panic.ts` (de schrik en de houdingen als getallen), `space.ts`, en de tests `electric.test.ts`, `panic.test.ts`, `dinos.test.ts` en `space.test.ts`.
- Kleine haakjes in bestaande bestanden: `data.ts` (de dino's, levels, nieuwe dingen), `grid.ts` (rand 10 en 11, `PLOT`), `animal.ts` (`bigRoar`, de show-trucjes van de dino's, het hek via `fenceFits`), `people.ts` (`scare`, `flee`, `frightArms`), `game.ts` (menu, bouwen, gum, doelen, finale, `Dinos` in de lus), `view.ts` (het stroomhek tekenen, onderdelen), `ground.ts`, `icons.ts`, `levels.ts` (doel `electric`), `lines.ts` en de vertalingen, `vetplan.ts`, `playplan.ts`, `guestfun.ts`, `miniask.ts`, `tools/voice/sounds.json`.

### Nagekeken in het spel

In de browser (eigen poort 5195, met de echte modellen):

- Een stroomhek gesleept, een stroomkast aangetikt: het hek gaat aan (gloeiende draden, groene lampjes, borden), het doel telt 1. Een kast op een houten hek: geweigerd, met het zinnetje van de bouwer. De gum haalt alleen de kast weg. "Hek staat uit" en "stroom op het hek" worden één keer gezegd.
- De vulkaangrond, de nieuwe planten en de lavasteen, het speelgoed, het varenbed en de voerbak met varens, en de plaatjes in de menu's.
- Elke dino in een goed verblijf (de juiste grond met mix, hek, slaapplek, voer, speelgoed, natuur, groep): alle vijftien helemaal blij. Bij de pterodactylus moesten de zand- en watertegels over twee rijen, anders paste de mix niet in een klein verblijf van 3 bij 3.
- Twee T-rexen in een verblijf met stroom: het hek is goed. Een brul via de echte planning: de animatie `Play`, het geluid 0,367 tel later, de gasten schrikken en rennen weg (ook de kinderen van een klas: armen in de lucht, de juf loopt rustig door), en kalmeren weer.
- Een T-rex laten ontsnappen: paniek bij de gasten (rennen, springen, wegduiken, rondjes, hoedjes), de verzorger meldt het, de dino terugzetten met een tik, en het doel "ontsnapte dieren terugzetten" telt.
- De finale: het kaartje "Level 60, nieuw dier: T-rex", dan het grote vuurwerk met meteen het zinnetje van de directeur, daarna vrij bouwen en de T-rex. Het menu staat op de T-rex in Dinoland.
- Het dierenboek: Dinoland met vijftien dieren; de tabs met de werelden.
- Alle tests (38 bestanden, 559 tests), `tsc --noEmit` en `npm run build` slagen.

### Niet nagekeken of nog te doen

- **Stemmen en geluiden bestaan nog niet**: in het spel is het nu stil bij de nieuwe zinnen en geluiden. Er zijn 297 nieuwe of gewijzigde zinnen per taal (Nederlands 17.561 tekens, Engels 17.242 tekens; bij de vorige versie ontbrak er niets) en 39 geluiden: `young.<dino>` en `animal.<dino>` voor alle vijftien, `roar.trex`, `roar.raptor`, `roar.spino`, `roar.dilo`, `dino.panic`, `electric.build`, `power.on`, `electric.hum` en `electric.zap`. Maken met `node tools/voice/build.mjs voices` en `sfx` (kost tegoed); de brul-timing is daarom alleen gemeten, niet gehoord.
- **Vliegen**: de pterodactylus vliegt nog niet, hij loopt op zijn knokkels. Het vliegen komt bij het samenvoegen uit het lijstje met vliegers van een andere agent: zet `ptero` daarin.
- **Slaapplekken**: hoeveel dieren er op een varenbed passen (en of een grote dino een rots, hol, boom, nest of koraal deelt) staat op de standaard; bij het samenvoegen nakijken met wie de slaapplekken doet.
- Het spel vanzelf laten spelen (autoplay) bouwt verblijven van 3 bij 3: dat is te klein voor de dino's, dus vanaf level 52 loopt het vast.
- Spelen met speelgoed gebruikt bij de enge dino's ook de animatie `Play`, en die is bij hen het brullen (zonder geluid).
- Levels 51 tot en met 60 zijn niet in één keer van begin tot eind gespeeld: nagekeken met de testhaakjes in de browser (`__zoo`), losse levels en kant-en-klare verblijven.
- Niet apart nagekeken: dino's in de regen of 's nachts, op een telefoon of tablet, en in de loopstand.

## Alles samengevoegd: wat er bij het samenvoegen nog is aangesloten (6 december 2026)

Het werk van deze ronde is door acht helpers tegelijk gebouwd, elk in een eigen werkmap (git worktree) met een eigen tak, en daarna een voor een in `main` samengevoegd. Bij het samenvoegen is nog aangesloten:

- **De pterodactylus vliegt** (`FLYERS` in `flight.ts`): met grote, trage vleugelslagen, zijn vleugels zitten op de voorpoten. Zonder dit liep hij alleen op zijn knokkels.
- **Gebaartjes voor de dino's** (`SAUCE` in `sauce.ts`): de T-rex stampt en zwiept met zijn staart, de raptor en de dilophosaurus schudden hun veren op, de langnekken kauwen en wiegen.
- **Een kleine raptor neemt één slaapplekje** (`BIG_SLEEPER` in `beds.ts`): groot op een slaapplek is pas een dier dat 6 of meer tegels ruimte wil. Anders telde de raptor (3) dubbel en had een groep van vier raptors vier nesten nodig.
- **De wens om een poort bij een aquarium** gebruikt nu de regels van de duikers (`gateProblem` met `tankProblem`): kan het personeel er niet in duiken (geen poort en geen plek voor een laddertje, of een voerbak waar het niet bij kan), dan wil een zeedier dat.
- **De zin bij de voeremmer** zegt nu dat de verzorger het aquarium in duikt (de oude zin zei "van buiten").

## Rotsen in meer vormen (6 december 2026)

Max: "Meerdere type vormen rots als je plaatst voor het aangezicht."

**Om welke rotsen het gaat** (alle plekken waar je een rots neerzet):

- Natuur: de steen (`stone`), de kiezels (`pebbles`), de rots (`crag`, een hele tegel) en de lavasteen uit Dinoland (`lavarock`).
- Park: de kei (`boulder`, een kleine versiering in een kwart tegel).
- Speelgoed: de rotsen om op te klimmen (`rocks`).
- Slaapplek: de rots (`rock`).
- Niet: het hol, de waterval en de keienbal. Daar zitten wel stenen aan, maar het zijn andere dingen.

**Vier vormen per rots** (`games/zoo/src/rockview.ts`). Vorm 0 is de gewone, zoals hij altijd was: die staat nog gewoon in `view.ts` (`PROP_PARTS`, `DECOR_PARTS.boulder`, `TOY_PARTS.rocks`, `BED_PARTS.rock`) en is niet veranderd. Daarnaast drie nieuwe:

- **steen:** hoog en spits (een puntige steen met een kleintje ertegenaan), plat en breed (een platte steen met een kleinere erop, als een opstapje), rond met een kapje mos en een plukje gras;
- **kiezels:** een hoopje op elkaar, platte bonte strandkiezels (wit, zandkleur, grijs, roestbruin), een paar kiezels om een steentje met mos, met sprietjes gras;
- **rots:** een hoge rotspunt met twee kleinere punten en keien aan de voet, platte lagen op elkaar als een tafel (met een plukje mos), grote ronde keien met mos, gras en madeliefjes;
- **lavasteen:** een spitse punt die bovenin gloeit als een vulkaantje, met gloeiende scheuren aan twee kanten; een platte korst met gloeiende naden; een groepje van drie lavakeien met gloeiende lava ertussen;
- **kei:** een staande kei met mos op zijn kop, een platte zitkei met een kei met mos ernaast en gele boterbloempjes, een stapeltje van drie ronde keien (een steenmannetje) met een lieveheersbeestje bovenop (dat zie je van elke kant);
- **rotsen om op te klimmen:** met kussentjes mos en gras, warm grijs met een lage opstap en een stapeltje van twee keien, donkere leisteen met lichte kiezels rondom;
- **rots om op te slapen:** rond met een deken van mos en een varentje, hoekig met een grote kei met mos achter in de hoek en kiezels voor, warme zandsteen in lagen met droog gras en gele bloempjes.

De stijl is die van de rest: platte facetjes, zachte kleuren, kleine plukjes gras. Een paar hulpjes in `rockview.ts`: `rough` schuift de hoekpunten een vast stukje op, zodat een steen er niet uitziet als een doosje (punten op dezelfde plek schuiven even ver, dus geen kiertjes, en de onderkant blijft liggen). `mossCap` en `mossTop` maken een kapje mos dat de steen volgt: een iets kleinere kopie, wat hoger, zodat alleen de bovenkant groen is en er nergens mos zweeft. `cushions` zijn kussentjes mos.

**Aan het spel verandert niets.** Het blijft dezelfde soort rots, met dezelfde prijs, hetzelfde aantal, dezelfde wensen (de lievelingssteen telt per soort) en dezelfde regels voor het neerzetten. Bij de rotsen om op te klimmen en de rots om op te slapen blijven de plekken waar de dieren staan en liggen precies even hoog en even groot: de bovenste kei houdt op op `TOY_LIFT.rocks` (0,3) en de onderste op `SLOPE.step` (0,14), de bovenkant van de slaapplek ligt op 0,22. Onderdeel 1 van de rotsen blijft de bovenste kei die wiebelt, om hetzelfde punt (`ROCK_TIP`). De twee plekjes op de rand van de slaapplek liggen, net als bij de gewone rots, op de schuine rand van de onderste laag.

**Welke vorm waar komt** (`games/zoo/src/rocks.ts`, alleen rekenen): `rockLook(kind, gx, gy, rot)` neemt een vast toevalsgetal bij het midden van de rots (`rockSpotLook`, in kwarten van een tegel, dezelfde som als `hash` in `view.ts` met een eigen getal) en telt daar de kwartslagen van de draaiknop bij op. Zo hoeft er niets bij in het opgeslagen spel: dezelfde rots ziet er na opslaan en laden precies zo uit, en wie een paar rotsen neerzet zonder te draaien krijgt vanzelf van alles door elkaar. `ROCK_LOOKS` zegt hoeveel vormen elke soort heeft: vier, en hooguit vier, want de draaiknop heeft vier standen. `rockTurnFor` zoekt de kwartslagen voor een vorm (voor de modellenplaat).

**De draaiknop (en de toets R):** elke keer draait de rots een kwartslag en krijgt hij de volgende vorm; na vier keer is hij weer de eerste. Zo voelde het het best: een kwartslag van een ronde steen zag je bijna niet, nu is elke druk op de knop duidelijk een andere rots en kan een kind zelf een vorm kiezen. Het voorbeeld laat precies de vorm zien die er komt, ook het rode voorbeeld van de gum.

**Oude spellen:** de rotsen houden hun soort, plek en draaiing. Ze krijgen nu een van de vier vormen, gekozen bij hun plek. Een oude steen kan er dus anders uitzien dan eerst, maar daarna blijft hij altijd zo.

**De haakjes in `view.ts`** (klein, elk een eigen regel):

- twee imports en `propLook` (de onderdelen van een vorm van een natuurding, of de gewone);
- `syncProps` tekent per soort en per vorm een eigen rij (sleutel `stone.2` en zo; `propMeshes` heeft nu een tekst als sleutel). Een vorm die nog nergens staat, maakt nog niets aan; dat geldt nu ook voor de rest van de natuur, zodat er geen lege rijen meer worden getekend;
- `ghostProp`, `makeBed` en `ghostBed`, `makeDecor` en `ghostDecor`, `makeToy` en `ghostToy`: elk één regel `varyRock(...)` of `dressRock(...)`.

`varyRock` (in `rockview.ts`) geeft een model de vorm van zijn plek en draaiing: `dressRock` zet de vormen van de onderdelen om, in dezelfde volgorde, en zet een onderdeel dat de vorm niet heeft uit. Een echt model krijgt daarna de schaduw in de kleuren (`shadeGroup`).

**Snel genoeg:** elke vorm is één geverfd onderdeel (de lavasteen heeft er de gloed bij), dat alle rotsen met die vorm delen, en de natuur wordt per vorm in één keer getekend. Voor alle stenen samen zijn dat hooguit 23 rijen (eerst 8), en alleen voor de vormen die in het park staan. Elke vorm wordt één keer gemaakt (`once`), pas als hij voor het eerst nodig is.

**De modellenplaat:** een nieuwe groep `rotsen` in `modellen.html` (`rock` in `modelsheet.ts`): per soort een rij met de vier vormen, de gewone voorop. Mooist met `?groep=rotsen&ruimte=0`.

**Tests:**

- `rocks.test.ts` (8 tests): drie tot vier vormen per soort, alle stenen uit Natuur doen mee, wat geen rots is heeft altijd vorm 0, dezelfde plek geeft dezelfde vorm, de draaiknop komt alle vormen langs, `rockTurnFor`, elke vorm komt vaak genoeg voor, en kiezels op één tegel zijn niet allemaal hetzelfde.
- `rockview.test.ts` (7 tests): elke vorm bestaat en wordt gedeeld, alles is geverfd (één onderdeel per vorm, de lavasteen gloeit los), elke vorm staat op de grond en blijft op zijn plek (een kwart tegel, een tegel, of zo groot als de gewone kei), de rotsen hebben drie onderdelen met de bovenste en de onderste kei op de goede hoogte (gemeten met een lijn van boven), de slaapplek is op alle zes plekjes even hoog als de gewone, `dressRock` zet onderdelen erbij en uit, en `varyRock` geeft het model en het voorbeeld dezelfde vorm.

**Nagekeken in het spel** (eigen server op poort 5198, een nieuw park, level 60):

- Acht stenen, acht kiezels, acht lavastenen en vier rotsen naast elkaar neergezet: alle vormen door elkaar. Vier stenen op een rij met de draaiknop op 0 tot 3.
- Het voorbeeld: voor de steen, de kiezels, de rots, de lavasteen, de kei, de rotsen en de slaapplek, in alle vier de standen van de draaiknop, laat het voorbeeld precies de vorm zien die er daarna komt te staan (dezelfde gedeelde vormen). Met R verandert het voorbeeld meteen.
- Echt opgeslagen, de pagina opnieuw geladen en het park weer geopend: alle 32 natuurstenen, de 4 slaapplekken, de 5 keer rotsen en de 8 keien hadden dezelfde vorm als ervoor.
- De loopstand: tussen de rotsen door gelopen. De punten, het mos en de gloed van de lavasteen zien er van dichtbij goed uit; niets zweeft of steekt raar uit.
- De modellenplaat `rotsen`, ook in de winter.
- `npx tsc --noEmit`, `npx vitest run` (50 bestanden, 700 tests) en `npm run build`: alles goed.

**Niet nagekeken:**

- Een dier dat echt op de nieuwe rotsen klimt of op de nieuwe slaapplek slaapt (alleen de hoogtes zijn getest, en die zijn gelijk aan de gewone).
- Een park van een oudere versie van een echt apparaat (alleen eigen spellen; het opgeslagen spel is niet veranderd).
- Hoe snel het is op een trage tablet.
- 's Nachts (de nacht is een laag over het beeld; aan de rotsen verandert niets).

Geen nieuwe teksten, stemmen of geluiden.

**Bij het samenvoegen** nog eens nagekeken in een bestaand park (level 32): een rij stenen, rotsen en lavastenen met de draaiknop op 0 tot 3 neergezet. De vormen komen door elkaar, het mos zit op de stenen en niets zweeft. Rotsen naast het spoor staan op de tegel ernaast, niet op de rails.

## Een kraam poetsen is een spelletje, tien verschillende (6 december 2026)

Max: "Een kraam schoonmaken moet ook een minigame zijn, 10 verschillende".

Tot nu toe veegde je een vieze kraam met één tik van de veger schoon. Nu opent die tik een kaart met een spelletje (dezelfde kaart als bij de dokter en het hek maken, `openCard` in `playcard.ts`); bij een heel vieze kraam zijn het er twee. Is het af, dan is de kraam schoon en krijg je een munt, net als vroeger. Klik je de kaart weg, dan blijft hij vies. De schoonmaker (personeel) poetst gewoon zonder spelletje.

**De tien spelletjes** (`CLEAN_GAMES` in `shopcleanplan.ts`, de spelletjes zelf in `shopclean.ts`), elk met iets anders voor je vinger:

- **Toonbank** (`counter`): veeg met het doekje heen en weer over de plakkerige vlekken (ketchup en mosterd bij de eetkraam, roze en chocola bij de ijskraam).
- **Ruit** (`window`): een vitrine vol zeepschuim. Trek de trekker van boven naar beneden, baan voor baan; achter het glas komt tevoorschijn wat de kraam verkoopt.
- **Propjes** (`toss`): pak een propje en schiet het weg: het vliegt in een boog in de prullenbak, waar je het ook loslaat.
- **Vliegen** (`flies`): vliegen zoemen om iets lekkers op de toonbank (bij een kraam zonder eten: een ijsje dat iemand heeft laten staan). Tik erop en ze vliegen weg. De vlieg waar het handje naar wijst, blijft zitten tot hij weg is: zo klopt het handje altijd.
- **Dweilen** (`mop`): een golvend spoor van modderpootjes over de tegels, elke keer anders. Ga er met de dweil overheen, het spoor achterna.
- **Vuilniszak** (`bag`): de prullenbak zit overvol (een bananenschil, een blikje en een propje steken eruit, en er hangt een luchtje). Trek de zak omhoog, helemaal eruit: hij hupt in de container en er komt meteen een schone zak in.
- **Spuiten** (`hose`): houd je vinger op de vogelpoep, de modder en de natte blaadjes op het zeil: het water van de tuinslang spoelt ze weg, en de slang draait mee. Aan het eind een regenboogje.
- **Kauwgom** (`gum`): tik, tik, tik met de krabber op elk kauwgompje; na drie tikken springt het eraf.
- **Bord** (`sign`): poets het stoffige bord met het plaatje van de kraam in rondjes; een stippellijn eromheen loopt geel vol, en als het glimt gaat er een glans overheen. Hiervoor kan het handje een nieuw gebaar voordoen: rondjes draaien (`circle` in `playcard.ts` en `playcard.css`).
- **Kruimels** (`crumbs`): veeg drie hoopjes met de veger op het blik: frietjes, hagelslag, popcorn, confetti of strootjes, net wat bij de kraam past.

Net als bij de dokter kan fout gaan niet, en losse tikjes helpen ook bij alles wat je moet vegen, slepen of vasthouden. Elk spelletje heeft een handje dat het voordoet (en terugkomt als je een poos niets doet), een uitleg die de gastvrouw voorleest, en sterretjes aan het eind. Een beurt kiest spelletjes die je de laatste vijf keer niet had (`pickClean`, `remember`). Elke tekening heeft de kleuren van de kraam zelf, dezelfde als het model in het park (`STALL_LOOK`: het doek, de banen van het zeil en de toonbank), en is elke keer een beetje anders.

**De kraam zelf in beeld.** Bovenaan de kaart staat de echte kraam: het model uit het park, getekend op een eigen klein doek (`stallPicture` in `stallpic.ts`, net als het hele dier bij de dokter in `vetbody.ts`; daarvoor is `buildShop` in `view.ts` nu ook van buiten te gebruiken). Eerst is hij bruinig en vliegen er twee vliegjes omheen; na elk spelletje wordt hij schoner, en aan het eind staat hij groot en glimmend in beeld met 'Weer brandschoon!'. Elke soort kraam wordt één keer getekend; tot het plaatje er is (meteen na het openen) staat er het plaatje uit `icons.ts`. Zonder WebGL blijft dat plaatje staan.

**Heel vies.** Een vieze kraam wordt nu met elke verkoop nog wat viezer: `dirt` loopt door tot `DIRT_MOST` (2) in plaats van te stoppen bij 1. Vanaf `VERY_DIRTY` (1,5, zo'n 25 verkopen nadat hij vies werd) is hij heel vies: dan zijn het twee spelletjes. Alles wat kijkt of een kraam vies is, kijkt naar 1 of meer, en werkt dus gewoon zo.

**Nieuwe bestanden:**

- `shopcleanplan.ts`, zonder beeld, met `shopcleanplan.test.ts`: de spelletjes en hoe een beurt ze kiest, de kleuren per kraam, de getallen (`CLEAN`) en de rekenregels: vegen (`rubOff`), de ruit (`squeegee`), de boog van een propje of de zak (`arc`), de plekjes van de vliegen (`hoverSpot`), het spoor (`pawTrail`), trekken (`pulled`), spuiten (`sprayed`), kauwgom (`gumLeft`), poetsen (`polish`, `turned`), vegen naar het blik (`sweep`, `nudge`, `onPan`) en plekken kiezen (`spread`).
- `shopclean.ts` en `shopclean.css`: de tien spelletjes en de beurt (`playClean`).
- `cleanicons.ts`: de plaatjes voor de bolletjes bovenaan en het gereedschap (trekker, propje, vlieg, dweil, vuilniszak, krabber, bord en blik).
- `stallpic.ts`: het plaatje van de kraam.

**Kleine haakjes in bestaande bestanden:** `cleanGame` en de tik met de veger in `game.ts` (en `DIRT_MOST` bij het verkopen), `kind: 'clean'` en het gebaar `circle` in `playcard.ts`, `export` voor `buildShop` in `view.ts`, `CLEAN_SAYS` in `lines.ts` (in `allLines`, in de stem van de gastvrouw), de teksten in `nl.json` en `en.json`, zeven geluiden in `tools/voice/sounds.json`, en knoppen op `minispel.html` (`minispel.ts`): een beurt, heel vies, en elk spelletje apart, voor elke soort kraam.

**De loopstand** heeft geen manier om een kraam te poetsen (een tik op een kraam koopt er iets): daar is niets veranderd.

**Nagekeken in het spel:** op `minispel.html` elk van de tien spelletjes uitgespeeld tot het eind, met nep-vingers: vegen, slepen, wegschieten, tikken, vasthouden, trekken en rondjes; en waar dat kan ook alleen met losse tikjes (toonbank, ruit, propjes, dweilen, vuilniszak, spuiten, kauwgom). Een beurt van twee spelletjes (heel vies): tussendoor is de kraam bovenaan half schoon, aan het eind zijn beide bolletjes groen en staat de kraam groot in beeld. Voor elke soort kraam de kleuren en het plaatje: eetkraam, drinkkraam, ijskraam, suikerspin, ballonnen, hoedjes, schminken, knuffels en het restaurant. Op een telefoon van 375 bij 812 en op zijn kant (812 bij 375) past de kaart zonder schuiven. In het spel zelf: een eetkraam in het park gezet en vies gemaakt (1,6), met de veger aangetikt: een kaart met twee spelletjes, het park staat stil, en na het tweede spelletje is de kraam in het park schoon. Met vies 1: één spelletje. Wegklikken (met het kruisje of Escape): de kraam blijft vies. De schoonmaker (`workerClean`) poetst zonder kaart. Een vieze kraam wordt met verkopen viezer, tot 2. `tsc`, alle tests en de build zijn groen.

Gevonden en opgelost tijdens het nakijken: een heel klein veegje (of een heel kort stukje spuiten) op een vlek die nog helemaal vies was, werd teruggerond naar helemaal vies, zodat langzaam vegen of vasthouden niets deed. Nu telt elk klein beetje; een test doet het met heel kleine stapjes.

**Niet nagekeken:** Het browservenster stond op de achtergrond, dus de animaties (de kaart die openspringt, de klapperende vleugels, het handje) heb ik alleen stilstaand gezien; de spelletjes zelf liepen met een eigen klok. Een echte vinger op een echte tablet, de proefspeler die alle levels speelt, en een restaurant in het park zelf (alleen op `minispel.html`).

**Bij het samenvoegen:** de zinnen van de gastvrouw (`clean.*.how` en `clean.done`, Nederlands en Engels) en de zeven geluiden zijn gemaakt. `clean.scrape` stond op 0,4 seconde, maar ElevenLabs maakt geluiden van minstens 0,5 seconde; hij staat nu op 0,5. Nagekeken in een bestaand park (level 32): een ijskraam neergezet, vies gemaakt (1,6) en met de veger aangetikt. De kaart kwam met twee spelletjes (dweilen en de vuilniszak), bovenaan de vieze ijskraam met vliegjes, en na het tweede spelletje was de kraam in het park schoon. Op `minispel.html` de toonbank uitgespeeld tot 'Weer brandschoon!', en de vliegen en het bord bekeken.

## Vitamientjes: tellen, een kleur of allebei (6 december 2026)

Max: "en de vitaminetjes aantal moet ook op juiste kleur een variant zijn of dus de aantal variant of beide. nu hebben ze allemaal kleurtjes en is het alleen tellen hoeveel".

Tot nu toe was het vitamientjes-spelletje bij de dokter altijd tellen: zoveel snoepjes in het bakje als er stippen op het bordje staan, en de kleur deed er niet toe. Nu zijn er drie soorten (`VitaminKind` in `vetplan.ts`), en elke keer komt er een.

**De drie soorten:**

- **Tellen** (`count`): zoals het was. Op het bordje het getal en evenveel stippen (2 tot 4), onderaan zes snoepjes in zes verschillende kleuren, en elke kleur is goed. De stippen waren oranje; nu het ook om een kleur kan gaan, leek dat op "geef de oranje". Ze zijn nu een neutraal rondje dat zich vult met de kleur van het snoepje dat erin gaat.
- **Een kleur** (`color`): "Geef alle rode vitamientjes." Op het bordje staat een vitamientje in die kleur (in plaats van het getal), dat af en toe wiebelt. Onderaan zes snoepjes in drie kleuren door elkaar, de goede twee tot vier keer. Die moeten er allemaal in.
- **Allebei** (`both`): "Geef drie gele vitamientjes." Op het bordje het getal (2 of 3) met een klein vitamientje in die kleur ernaast, en stippen in die kleur: de rand heeft die kleur en de kleur schemert er al doorheen. Van de goede kleur liggen er één of twee meer dan nodig (hooguit vier), plus de twee andere kleuren. Het kleine vitamientje naast het getal stond niet in de vraag: met alleen gekleurde stippen was de kleur op een tablet te klein om goed te zien.

**Een verkeerde kleur** telt niet mee. Het snoepje wiebelt (net als de verkeerde lepel bij het drankje), het dier schudt nee (nieuw: `nope` in `react`, de animatie `vg-nope`) en er klinkt zacht het nee-geluidje dat er al was. Geen straf: gewoon nog eens proberen. Te veel kan nog steeds niet; zijn het er genoeg, dan eet het dier ze op.

**De kleuren.** De dokter vraagt om rood, geel, blauw, groen of paars (`SAY_COLORS`): die kan een kind benoemen. Om oranje en roze vraagt hij nooit (oranje lijkt op geel en rood, roze op paars en rood); die liggen er alleen bij tellen. Twee paren liggen nooit samen (`LOOK_ALIKE`): rood en groen (net als bij de kralen in `miniask.ts`, want sommige kinderen zien die bijna hetzelfde) en blauw en paars. Nagerekend met nagebootste kleurenblindheid: van wat er nog samen kan liggen, lijken geel en groen het meest op elkaar, en ook die zijn goed uit elkaar te houden. Een gevolg van die regels: geel ligt er bij een kleur of allebei altijd bij, als goede of als andere kleur.

**Welke soort er komt.** Geen enkel dokterspelletje wordt moeilijker met het level of de leeftijd (de dokter weet van geen van beide), dus ook hier op goed geluk, maar nooit twee keer achter elkaar dezelfde soort (`pickVitaminKind`), zoals een bezoek ook nooit hetzelfde is als het vorige. De soort wordt gekozen als het bezoek begint (`planVitamins` in `vetgame.ts`), want de uitleg bovenaan hangt ervan af (`howKey`).

**De kleur moet je horen.** Er zijn 15 nieuwe zinnen per taal: `vet.vitamins.<kleur>` ("Geef alle rode vitamientjes.") en `vet.vitamins.<kleur>.2` en `.3` ("Geef twee rode vitamientjes."), voor red, yellow, blue, green en purple. Ze staan in `nl.json` en `en.json` vlak onder `vet.vitamins.how`, en in `VITAMIN_SAYS` in `lines.ts` (naast `VET_SAYS`, ook in `allLines`, in de stem van de verzorger). `vitaminSay` in `vetplan.ts` kiest de sleutel; tellen houdt zijn oude zin. Samen 825 tekens (Nederlands 438, Engels 387), geteld met `node tools/voice/build.mjs plan`.

**Bestanden** (alles in `games/zoo/src`):

- `vetplan.ts`: de soorten, de kleuren en de regels: `VitaminKind`, `VITAMIN_KINDS`, `GummyColor`, `GUMMY_COLORS`, `SAY_COLORS`, `LOOK_ALIKE`, `VitaminPlan`, `vitaminColors`, `makeVitamins`, `vitaminFits`, `pickVitaminKind` en `vitaminSay`. `VET.vitamins` kreeg `colors`, `bothMax` en `extra`.
- `vetgame.ts`: `vitaminsGame` herschreven (met `vitaminBoard` en `planVitamins`), `VetOptions.vitamins` om een soort te kiezen (voor de testpagina), `Visit.vitamins`, `howKey` en `react(v, 'nope')`. De oude kleurenlijst `GUMMIES` is weg: de kleuren staan nu in `vetplan.ts`.
- `vetgame.css`: het bordje (`vg-want`, `vg-dots`, `vg-wantgummy`, `vg-bycolor`), het wiebelende snoepje (`vg-gummy.no`) en het nee schudden (`vg-patient.nope`).
- `lines.ts`: `VITAMIN_SAYS`, en die in `allLines`.
- `nl.json` en `en.json`: de 15 zinnen.
- `minispel.ts`: in plaats van één knop Vitamientjes nu drie: Vitamientjes tellen, Vitamientjes kleur en Vitamientjes allebei (`data-vet="vitamins.count"`, `vitamins.color`, `vitamins.both`). `minispel.html` hoefde niet te veranderen.
- `vetplan.test.ts`: negen nieuwe tests.

`game.ts` is niet veranderd: het spel roept `playVet` aan zoals altijd.

**Tests** (`vetplan.test.ts`, de negen nieuwe):

- drie soorten, op goed geluk, nooit twee keer achter elkaar dezelfde;
- tellen: zes snoepjes in zes verschillende kleuren, twee tot vier erin, elke kleur is goed;
- een kleur: drie kleuren, de goede twee tot vier keer, en zoveel moeten er ook in; van elke andere kleur minstens één; nooit kleuren samen die op elkaar lijken; de dokter vraagt om elke kleur;
- allebei: twee of drie, één of twee meer van de goede kleur dan nodig, andere kleuren erbij;
- een tik is goed of niet, met vaste voorbeelden (ook: een derde gele past er niet meer bij);
- uitgespeeld: wie alle snoepjes aantikt, in welke volgorde ook, geeft er precies genoeg, en bij een kleur alleen die kleur;
- de kleuren die samen liggen lijken niet op elkaar, en om oranje of roze wordt nooit gevraagd;
- de uitleg: de juiste sleutels, het kleurwoord en het aantal zitten in de zin (Nederlands en Engels), en de verzorger spreekt elke zin uit (`allLines`);
- bescheiden: alle nieuwe zinnen samen minder dan 5000 tekens, en geen lang streepje.

In `games/zoo` zijn `npx tsc --noEmit` en `npx vitest run` (51 bestanden, 730 tests) groen; `npm run build` in de root lukt.

**Nagekeken in het spel** (eigen server op poort 5197):

- `minispel.html`, de drie knoppen. Kleur: "Geef alle gele vitamientjes." met twee gele, twee rode en twee blauwe. Een rode getikt: hij wiebelt, het dier schudt nee en er gaat niets in het bakje. Daarna de twee gele: het dier eet ze op, 'Weer helemaal beter!'. Allebei: "Geef twee rode vitamientjes." met vier rode, een paarse en een gele. Paars telt niet, na twee rode is het klaar en kan een derde rode er niet meer in. Tellen: het getal met lege stippen, die de kleur krijgen van elk snoepje dat erin gaat.
- Op een tablet (768 bij 1024), een telefoon (375 bij 812: de zes snoepjes passen naast elkaar) en een telefoon op zijn kant (812 bij 375: de kaart past zonder schuiven). In het Engels (`?taal=en`) de uitleg van alle drie. Andere spelletjes (het drankje, een heel bezoek) hebben hun gewone uitleg. Geen fouten in de console.
- In het park: een nieuw park op de tweede plek, met `__zoo` een leeuw neergezet en ziek gemaakt (het leeuwenmodel eerst geladen, dan `addAnimal` en `fallIll`), en dan echt op de zieke leeuw getikt: de dokter gaat open. Een bezoek met pleisters, vitamientjes (tellen) en het hart helemaal uitgespeeld: de leeuw was weer beter. Later een bezoek dat met de vitamientjes begon, van de soort kleur: "Geef alle paarse vitamientjes." met vier paarse, een groene en een gele. De groene wiebelde en telde niet, na de vier paarse ging het door naar het volgende spelletje. Nog een bezoek met oogdruppels en vitamientjes (tellen) uitgespeeld.

**Niet nagekeken:**

- Allebei in het park zelf: het toeval gaf het daar niet. Wel op `minispel.html`, met dezelfde code.
- Geluid: ik kon niets horen. De nieuwe zinnen zijn nog niet ingesproken, dus bij een kleur en allebei zegt de verzorger nu nog niets (de tekst staat er wel). Het nee-geluidje is alleen nagekeken in de code (het bestaande `nope`).
- Het nee schudden en het wiebelen alleen gecontroleerd aan de klassen en de animatie, niet als bewegend beeld beoordeeld.
- Een echte vinger op een echte tablet, en kinderen die kleurenblind zijn (alleen nagerekend).

**Bij het samenvoegen:**

- De 15 nieuwe zinnen per taal inspreken met `node tools/voice/build.mjs voices` (`plan` zegt: Nederlands 15 zinnen, 438 tekens; Engels 15 zinnen, 387 tekens). Nieuwe geluiden zijn er niet.
- Andere helpers kunnen ook in `lines.ts`, `nl.json` en `en.json` iets toevoegen. Van mij staat daar: `VITAMIN_SAYS` onder `VET_SAYS` met één regel in `allLines`, en in de twee json-bestanden één blok vlak onder `vet.vitamins.how`.
- De launch.json: de preview leest de launch.json in de map boven de worktrees, niet die in de worktree. Daar heb ik tijdelijk `zoo-vitamientjes` (poort 5197) gezet en daarna weer weggehaald. In de worktree is aan launch.json niets veranderd.
- Mijn testpark staat op localhost:5197 op de tweede plek (een leeuw buiten een verblijf); dat mag weg.
- Deze sectie in `docs/BOUWPLAN.md` zetten, na "Een kraam poetsen is een spelletje, tien verschillende".

## Het verdwaalde kind zoekt een dier: sleep het naar het hok (6 december 2026)

Max: "maak van die verdwaald minigame dat hij een dier opvraagt die hij niet kan vinden en dan sleep je dat naar het hok waar dat dier dan zit."

Tot nu toe stond een verdwaald kind te huilen tot je erop tikte; dan rende het naar papa of mama, die gewoon rondliep. Nu zoekt het kind een dier dat het niet kan vinden, en papa of mama wacht bij het verblijf van dat dier. Jij pakt het kind met het handje op en sleept het erheen.

**Welk dier en welk verblijf** (`planLost` in `lostplan.ts`). Alleen een verblijf waar echt dieren wonen (geen ontsnapt dier) en dat aan het pad ligt, zodat gasten erbij kunnen. Het liefst een soort die maar in één verblijf woont: dan is er maar één goed antwoord. Het kind staat op het pad, het liefst 3 tot 9 tegels van het verblijf (`LOST.near` en `LOST.far`): niet vlak ernaast, en niet zo ver dat je het niet meer in één keer over het scherm sleept. Is er geen verblijf met dieren aan het pad, dan gaat het verdwaalde kind niet door. Woont de soort toch in meer verblijven, dan is elk van die verblijven goed.

**Papa of mama** (`pickParent`) is een grote gast die nergens mee bezig is, liefst niet vlak bij het kind (anders was het niet kwijt) en dan wie het dichtst bij het verblijf is. Die loopt naar de padtegel voor het verblijf die het dichtst bij het kind ligt, en blijft daar aan het hek staan wachten (`waitBy` en `wait` in `people.ts`): met het gezicht naar het verblijf, ongerust kijkend, af en toe om zich heen turend met een hand boven de ogen. Het bordje met het vraagteken blijft boven zijn hoofd.

**Het wolkje.** Boven het kind staat een groter lichtblauw wolkje (met de traan) met het plaatje van het dier dat het zoekt, hetzelfde plaatje als in de wenswolkjes en de HUD (`speciesIcon`). Het beeld schuift zo dat het kind met zijn wolkje en het hele verblijf in het stuk staan dat vrij is: onder de spraakwolk, naast de doelen en boven de knoppen onderin; zo nodig zoomt het wat uit, hooguit tot 20 tegels hoog (`showBoth` in `game.ts`).

**Slepen** (`lostStart`, `lostCarry` en `lostEnd` in `game.ts`). Druk met het handje op het kind en sleep. Het kind hangt aan één handje onder je vinger of muis, net als een dier aan zijn nekvel maar vriendelijk (`grab`, `hold` en `hang` in `people.ts`): de arm recht omhoog naast het hoofd, het andere armpje los, de beentjes zachtjes bungelend, en het slingert na als je beweegt (dezelfde slinger, `swingStep` uit `scruff.ts`). Het kijkt je lachend aan. Met een muis zit het handje precies onder de muis, met een vinger hangt het kind boven je vinger (`holdAt`, net als bij een dier). Het beeld schuift niet mee. Het verblijf onder het kind licht zacht op; of het het goede is, zie je pas bij het loslaten. Een tweede vinger zet het kind terug op zijn plek.

**Loslaten** (`dropHits` en `landTile`). Op het goede verblijf, of tot 1,6 tegel ernaast (ruim, voor kleine vingers), telt als goed; behalve als je dan midden in een ander verblijf zit. Het telt zowel de plek recht onder het kind als de plek onder je vinger: één goede is genoeg. Het kind komt altijd neer op de dichtstbijzijnde tegel waar gasten lopen: pad dat aan de ingang vastzit, nooit in een verblijf (ook niet in de glazen tunnel), nooit in het water en nooit op het spoor. Het maakt een boogje naar die tegel en veert even in (`landAt`).

- **Goed:** een hartje, de gastvrouw zegt "Goed zo, hier is het!", het kind juicht en springt met de armen in een V (en lacht), en rent dan naar papa of mama. Het weerzien gaat zoals altijd (`reunited`): hartjes, de gasten juichen mee, drie munten en "Gevonden! Wat fijn. Dank je wel!" (praat de gastvrouw nog, dan komt die zin vlak daarna). Wat er nog over het kind in de rij stond, gaat eruit.
- **Ergens anders of bij een verkeerd hok:** het kind komt veilig neer en schudt verdrietig nee (kopje omlaag, sip gezicht, slappe armpjes), met het zachte 'niet hier'-geluidje. De gastvrouw zegt om en om "Oei, hier is het niet. Probeer het nog eens!" of "Hier niet. Kijk nog eens goed naar het plaatje!", en daarna nog eens welk dier. Het wolkje blijft, en je mag het opnieuw proberen. Er is geen straf.
- **Een tik op het kind** lost het niet meer op: het wolkje wiebelt (`wiggle`) en je hoort nog eens welk dier het zoekt (hooguit eens in de 2,5 tel).
- **Het oude terugvalpad** blijft: komt er niemand helpen, dan vinden ze elkaar na 160 tellen vanzelf, zonder beloning. Zolang het kind aan je hand hangt of neerkomt, telt die tijd niet.

**Stem.** De spelers kunnen nog niet lezen, dus het dier moet je horen. `say.lost` vertelt het verhaal ("Een kind is zijn papa en mama kwijt! Ze wachten bij het dier op het plaatje.") en direct daarna noemt `say.lost.to` het dier: "Sleep het kind naar {the}!", één zin per soort, net als de andere zinnen met `speciesVars` (in `allLines` in de lus over alle soorten). Die zin is ook de hint bij een tik en na een verkeerde plek. Verder `say.lost.good`, `say.lost.bad.1` en `say.lost.bad.2`. Alles in de stem van de gastvrouw. Nieuw in te spreken: 73 zinnen per taal (69 soorten en 4 losse zinnen), samen 4600 tekens (Nederlands 2343, Engels 2257). Een test bewaakt dat het onder de 8000 blijft.

**Nieuwe bestanden:**

- `lostplan.ts`, zonder beeld, met `lostplan.test.ts` (27 tests): de getallen (`LOST`, `HANG`, `LAND`, `WIGGLE`), waar een kind mag staan en neerkomen (`walkSpots`), het pad voor een verblijf (`penFront`), het plan (`planLost`), papa of mama (`pickParent`), goed losgelaten (`dropHits`), waar het neerkomt (`landTile`), het boogje (`landAt`), het wiebelen (`wiggle`) en nee schudden (`nayTurn`).

**Kleine haakjes in bestaande bestanden:** `people.ts` (het kind: `seeks`, `grab`, `hold`, `putDown`, `hang`, `land`, juichen en nee schudden in `cry`; papa of mama: `waitBy`, `wait`, `stopWaiting`; `spawnLost` neemt nu een plan; `bringBack` is weg), `game.ts` (het event via `startLost`, het slepen in de aanwijzer, het wolkje met het dier en het wiebelen, `reunited`, en `lostTest()` om te testen), `lines.ts` (`say.lostTo`, `say.lostGood`, `say.lostBad`, `LOST_BAD`, en in `allLines`), `nl.json` en `en.json` (vlak bij `say.lost`), `style.css` (het grotere wolkje: `.bubble.badge.seek`).

**Testen.** In `games/zoo`: `npx tsc --noEmit` en `npx vitest run` (52 bestanden, 748 tests); in de root `npm run build`. Alle drie groen. In de browser: `__zoo.lostTest()` laat het verdwaalde kind meteen komen (ook in een level waar het nog niet bij hoort); het park moet verblijven met dieren aan het pad hebben en grote gasten die nergens mee bezig zijn.

**Nagekeken in het spel** (een leeg park in level 21 met paden en vier verblijven: varkens, geiten, koeien, schapen): het event start, het kind staat 5 tot 6 tegels van het verblijf, het wolkje toont het goede dier (varken, schaap, geit en koe gezien), het beeld zet kind en verblijf samen boven de knoppenbalk, en papa of mama staat niet vlak bij het kind. Met de muis: een tik geeft de hint ("Sleep het kind naar het varken!"), slepen naar het koeienhok geeft "Oei, hier is het niet..." en het kind komt neer op het pad onder het koeienhok, slepen naar het varkenshok geeft "Goed zo, hier is het!" en het kind komt neer op het pad ervoor, rent naar papa of mama, en het weerzien volgt met "Gevonden!". Met aanraken (nagebootste vingers): oppakken, loslaten op het gras (komt neer op het dichtstbijzijnde pad, schudt nee), daarna bij het goede hok; munten van 40 naar 43. Tijdens het slepen bleef het beeld precies op zijn plek. Van dichtbij bekeken: het hangen aan één handje (arm omhoog naast het hoofd, bungelende beentjes, lachend gezicht, schaduw op de grond), het nee schudden en het juichen met de V-armen, met papa of mama ernaast aan het hek. Papa of mama komt aan bij de padtegel voor het verblijf en blijft daar staan met het gezicht naar het verblijf. Zonder hulp vonden ze elkaar na zo'n 170 tellen vanzelf, zonder beloning. Na snel goed loslaten staan de openingszinnen niet meer in de rij.

Gevonden en opgelost tijdens het nakijken: papa of mama stond soms vlak naast het kind (nu `pickParent`); het wolkje kon achter de spraakwolk vallen en de onderkant van het verblijf achter de knoppenbalk (nu `showBoth` met het vrije stuk van het scherm); de arm omhoog verdween in het grote hoofd van een kind (nu naast het hoofd, `HANG.out`); bij een heel snelle veeg hing het kind bij het loslaten nog op de plek van het vorige beeldje; en de openingszinnen konden na het weerzien nog klinken.

**Niet nagekeken:** het browservenster stond verborgen (en werd gedeeld met andere helpers), dus het spel liep traag: het wiebelen van het wolkje heb ik alleen als getallen gezien (de draaiing van het wolkje), het slingeren alleen als getallen en in stilstaande beelden, en het zacht oplichten van het verblijf tijdens het slepen niet. Geen echte vinger op een echte tablet, geen telefoon in staande stand, en niet gewacht tot het event vanzelf komt (`lostTest` gebruikt dezelfde `startLost`). In de loopstand kun je een verdwaald kind niet slepen (net als het tikken eerst niet kon); daar vinden ze elkaar na een poos vanzelf. De munten waren eerst al 99: dat is het plafond van de kas, dus de beloning zag je pas toen ik de kas lager zette.

### Bij het samenvoegen

- De nieuwe zinnen inspreken: `node tools/voice/build.mjs plan`, dan `voices nl` en `voices en`. Het gaat om 73 zinnen per taal, samen 4600 tekens; de oude `say.lost` ("Tik op het kind") is daarna niet meer nodig en ruimt het script zelf op.
- Mogelijke botsingen met de andere takken: `lines.ts` (`allLines`), `nl.json` en `en.json`, `game.ts` en `people.ts`. Mijn regels in de teksten staan vlak onder `say.lost`.
- Deze sectie overnemen in `docs/BOUWPLAN.md`.
- Eén keer in een zichtbaar venster kijken naar het wiebelen, het slingeren en het oplichten van het verblijf, en het liefst op een tablet slepen.
- Ter info: `preview_start` leest de launch.json van de hoofdmap van de sessie (de map van de vitamientjes), niet die van deze worktree. Daarom heb ik vite zelf gestart op poort 5196 en is `.claude/launch.json` hier ongewijzigd. In de werkkopie staan `game.ts` en `people.ts` nu met LF in plaats van CRLF; git maakt daar bij het committen toch LF van, dus er verandert niets.

## Het restaurant groeit in vijf niveaus: het spel (7 december 2026)

Max: "maak het restaurant mooier en animeer ook dat d ekok weg is als het nacht is en geef opties om het restaurant meer uit te breiden dat het echt iets van 5 levels heeft aan restaurant, dat het ook het MAIN eet ding kan worden door te unlocken allemaal progressie dingen maaak ook groter dan meer vakjes meer geanimeerd meer tafel met dan ook de optie om alles te verkopen etc".

Dit deel gaat over het spel: uitbreiden, zitten, de kaart, de gasten en bewaren. Het beeld (mooiere modellen, de kok die 's nachts naar huis gaat, de ober en de muzikant) komt van een andere tak. In deze tak is een restaurant van niveau 2 tot 5 nog het eethuisje op een grotere vloer, en zitten de gasten al op de krukken van hun niveau: daar komen straks de tafels van het nieuwe model.

**Wat er voor de speler veranderd is:**

- Tik op het restaurant: in de kop van het menu staan nu vijf sterren, zoveel goud als het niveau. Naast Draaien staat de knop **Groter**, met de prijs van het volgende niveau en een staand groen balkje dat volloopt met de maaltijden die er nog bij moeten. Kan het nu (genoeg maaltijden en genoeg munten), dan staat er een sterretje op de knop; anders is de prijs grijs. Op het hoogste niveau is de knop weg.
- Tik je op Groter:
  - nog niet genoeg maaltijden: de gastvrouw zegt "Nog even! Eerst moeten er meer gasten eten." en boven het restaurant komt een wolkje met het restaurant en het balkje;
  - geen plek om te groeien: de bouwer zegt "Hier is geen plek om groter te worden. Haal weg wat in de weg staat." en de tegels die in de weg staan lichten op, met een kruisje erboven;
  - te weinig munten: de kassier zegt het, zoals overal in het spel (`pay`);
  - anders: betalen, en het restaurant wordt opnieuw opgebouwd op zijn nieuwe plek. Een wolk met sterretjes, confetti, de nieuwe sterren zweven omhoog, fanfare, de gasten in de buurt juichen en de directeur vertelt wat er nieuw is.
- De voorkant blijft aan het pad: het restaurant groeit naar achteren en opzij, eerst naar rechts (gezien vanaf het pad) en anders naar links (`growSpots`).
- Wie aan tafel zat, zit meteen aan een tafel in het nieuwe restaurant en eet even lang verder. Wie in de rij stond of erheen liep, gaat gewoon door bij het nieuwe.
- Zijn er voor het eerst genoeg maaltijden en munten voor het volgende niveau, dan zegt de gastvrouw één keer per niveau "Je restaurant kan groter worden! Tik erop." en zweeft er een pijltje boven het restaurant.
- De kaart groeit mee: 4, 5, 6 en 8 dingen, en op niveau 5 alles. Vanaf niveau 3 mogen er ijsjes op, vanaf niveau 4 suikerspinnen (als het level ze al kent). Bij het groeien komt het eerste van het nieuwe soort lekkers er meteen bij als er plek is: zo klopt "Nu met ijsjes als toetje" ook echt. Op niveau 5 is er een knop **Alles op de kaart** die alles in één keer aanzet.
- Aan tafel krijgt een gast eten en drinken, en als er een ijsje of een suikerspin op de kaart staat ook een toetje (een munt extra). Dat neemt hij mee in zijn hand en likt het op onder het lopen. Op niveau 5 geeft wie betaald heeft ook een munt fooi.
- Wie een ijsje of een suikerspin wil, mag ook naar een restaurant dat het op de kaart heeft.
- Vanaf niveau 3 gaan gasten met honger of dorst liever naar het restaurant dan naar een kraam, als ze het kunnen bereiken en de rij er niet te lang is. Vanaf niveau 4 is het restaurant beroemd: gasten vinden het ook van ver, zonder wegwijzer in de buurt. Zo wordt het vanzelf de grootste eetplek van het park.
- Weghalen geeft nu ook de helft terug van wat het uitbreiden kostte (een sterrenrestaurant: 122 munten).

**De getallen** (`TIER` in `restaurantplan.ts`; ik heb ze niet veranderd):

| Niveau | Maat | Krukken | Groter maken | Maaltijden nodig | Kaart | Nieuw |
|---|---|---|---|---|---|---|
| 1 | 3 bij 2 | 8 | (het restaurant zelf: 30) | | 4 | eten en drinken |
| 2 | 4 bij 2 | 12 | 25 | 8 | 5 | meer tafels |
| 3 | 4 bij 3 | 16 | 40 | 20 | 6 | ijsjes; gasten eten hier liever |
| 4 | 5 bij 3 | 20 | 60 | 35 | 8 | suikerspinnen; beroemd |
| 5 | 6 bij 3 | 24 | 90 | 55 | alles | Alles op de kaart; fooi |

De maaltijden tellen op (55 in totaal voor niveau 5); het balkje loopt per niveau van leeg tot vol. Ik heb de getallen zo gelaten: elke prijs past in de kas van 99 (het restaurant komt in level 24), en in het spel liep het vlot.

**Hoe het werkt** (alles in `games/zoo/src`):

- `restaurantplan.ts`: `growPlan` (de eerste plek uit growSpots die helemaal vrij is, of anders de tegels die in de weg staan bij de plek die het makkelijkst vrij te maken is; grond die nog niet van het park is telt zwaar), `tierWorth`, `mealProgress`, `farFound`, `preferred` en het type `GrowPlan`. Het bestand heeft nog steeds geen gewone imports: rides.ts en data.ts halen er hun getallen, en zo blijft dat zonder kringetje.
- `rides.ts`: `RideState.tier` (gezet door `newRide(kind, tier)`); `restaurantSeat`, `restaurantWay`, `restaurantPlan` en `restaurantPose` rekenen met `seatSpot`, `tierFront`, `STAND`, `STAY` en de maat uit `TIER`. `RIDE_SEATS.restaurant` is nu `MAX_SEATS` (24); een restaurant laat er `tierSeats(tier)` tegelijk zitten. Nieuw: `rideSeats(kind, state)`, hoeveel er nu in dit toestel passen. `RESTAURANT` en `RESTAURANT_TABLES` blijven bestaan.
- `data.ts`: `productsFor(kind, done, tier)` (het restaurant: de producten van `menuKinds(tier)`; zonder niveau zoals altijd), `menuDessert` en het type `Dessert`. data.ts importeert nu `menuKinds` uit restaurantplan.ts.
- `people.ts`: `sameUse` (ijsje en suikerspin ook in het restaurant), `spotBeside` (beroemd: ook van ver; met honger of dorst liever het restaurant), het eten aan tafel in `finish` (toetje, betalen, `w.meal`, het toetje in de hand met `carryTreat`), `Guest.moveShop` en `GuestManager.moveShop` (doorgaan in het nieuwe restaurant), en `GuestWorld.meal`.
- `game.ts`: `spanOf`, `tierStars` en `mealBar`; in het menu `growOption`, `growRestaurant`, `growPlanFor`, `rebuildRestaurant` en `grownMenu`; `meal` (maaltijden tellen, fooi, de zin dat het groter kan); `blockTile` (de controle per tegel uit `shopFits`, met een gebouw dat niet meetelt via `taken(x, y, skip)`); `autoRot`, `shopFits` en `resettle` kennen het niveau; bewaren en laden van `tier` en `served`; `removeShop` geeft ook de helft van `tierWorth` terug; in de loopstand kan aan tafel alles van de kaart komen.
- `held.ts`: `walkOffer(kind, sells, level, most)`: hoeveel dingen (de plaatjes blijven er vier; aan tafel de hele kaart).
- `lines.ts`, `nl.json` en `en.json`: zeven zinnen per taal (`say.restaurant.ready`, `say.restaurant.meals`, `say.restaurant.room` en `say.restaurant.tier.2` tot en met `.5`), in `allLines`; en de knoppen `shop.grow`, `shop.everything` en `shop.menu.all`. `shop.menu` zegt nu hoeveel (`{n}`) in plaats van altijd vier.
- `style.css`: de sterren in de kop (`#menu .header .tier`), het balkje op de knop (`.tool .meals`), het wolkje boven het restaurant (`.float.talk.meals`) en de zwevende sterren (`.float.stars`).

**Bewaren:** `tier` en `served` staan bij het restaurant in het opslagbestand, alleen als ze er zijn (een niveau boven 1, minstens één maaltijd). Een ouder spel zonder `tier` is niveau 1. Het versienummer van het opslagbestand is niet veranderd: er is alleen iets bijgekomen.

**Een groter restaurant houdt zijn stand.** Overal waar het spel rekent aan een gebouw dat er al staat (`autoRot` bij het laden en in `faceEdgeItems`, `resettle` bij het verplaatsen uit een ouder spel, `shopFits` en `addShop`), rekent een restaurant van niveau 2 tot 5 met `tierSpan` (via `spanOf`). Een nieuw gebouw neerzetten (`shopPose`, `placeShop`) is altijd niveau 1 en is niet veranderd.

**Tests.** `restaurantgame.test.ts` (nieuw, 17 tests): zitten op elk niveau (elke gast een eigen kruk tot het vol is; `seatPose`; een heel bezoek vloeiend op elke kruk van elk niveau en weer terug op het pad; nooit door de keuken, ook als het pad opzij of achter ligt), de kaart per niveau en per level, het toetje, `growPlan`, `tierWorth` en `mealProgress`, `preferred` en `farFound`, en de zinnen (Nederlands en Engels, kort, zonder lang streepje, in `allLines`). In `rides.test.ts` lazen twee tests `RIDE_SEATS.restaurant` als "de krukken van een restaurant van niveau 1"; die tellen nu met `rideSeats` en kijken verder precies hetzelfde na (8 krukken op dezelfde plekken). Andere bestaande tests zijn niet veranderd.

In `games/zoo` zijn `npx tsc --noEmit` en `npx vitest run` (54 bestanden, 784 tests) groen; `npm run build` in de root lukt.

**Nagekeken in het spel** (eigen server op poort 5200, een leeg park in level 40 via het opslagbestand, paden gelegd met `__zoo`; het venster stond verborgen, dus de tijd heb ik met de hand vooruitgezet):

- Een restaurant aan het pad: gasten kwamen eten en de maaltijden telden op. Na 8 maaltijden zei de gastvrouw "Je restaurant kan groter worden! Tik erop."
- Echt op het restaurant getikt (met een nagemaakte aanwijzer): het menu met één gouden ster, "Kies er 4.", en de knop Groter met 25 en een sterretje. Groter echt aangeklikt: 25 munten eraf, het restaurant werd 4 bij 2, de kaart en de maaltijden bleven, de 9 gasten aan tafel en de 10 in de rij gingen door bij het nieuwe, en de directeur zei "Je restaurant is groter! Nu met meer tafels."
- Te weinig maaltijden (12 van de 20): een grijze prijs en het balkje op een derde. Aangeklikt: "Nog even! ..." met het wolkje boven het restaurant, en geen munten eraf.
- Geen plek: een boom en een beeld achter het restaurant. Precies die twee tegels lichtten op met een kruisje, de bouwer zei het, geen munten eraf. Na het weghalen naar niveau 3 (4 bij 3, een rij naar achteren): er kwam schepijs op de kaart, "Nog groter! Nu met ijsjes als toetje.", en de sterren zweefden omhoog met confetti.
- Niveau 3: alle 16 krukken gebruikt (15 tegelijk), en 12 gasten liepen weg met een ijsje.
- Niveau 4 (5 bij 3, de roze suikerspin erbij, "Je restaurant is beroemd! ...") en niveau 5 (6 bij 3, "Een sterrenrestaurant! ..."): geen knop Groter meer, "Kies wat je wilt.", en Alles op de kaart zette alle negen dingen aan. Fooi: in 30 tellen 21 maaltijden, 28 verkochte dingen en 14 keer fooi (42 munten). Dat niet iedereen betaalde, kwam doordat het restaurant heel vies was: het vuil ging bij elke keer groeien mee.
- Liever het restaurant: met een eetkraam erbij koos de gast (`spotBeside`, 225 keer gevraagd) altijd het restaurant van niveau 5; als het niveau 1 was, half om half; met een volle rij bij het restaurant altijd de kraam. Beroemd: in een groot park (73 padtegels), ver van elk bord, vond een gast het restaurant van niveau 5 altijd en datzelfde restaurant als niveau 3 nooit.
- Opslaan en herladen: hetzelfde restaurant terug (niveau 5, 6 bij 3, 121 maaltijden, 9 dingen op de kaart, dezelfde stand), en daarna weer alle 24 krukken gebruikt. Met twee padtegels achter het restaurant zou het met de maat van niveau 1 omdraaien; met zijn eigen maat bleef het goed staan, ook na het laden. Een ouder spel zonder `tier` laadt als niveau 1.
- Een restaurant met de voorkant naar het westen groeide van 2 bij 3 naar 2 bij 4, 3 bij 4, 3 bij 5 en 3 bij 6, met de voorkant aan het pad, en alle 24 krukken werden gebruikt. Hetzelfde restaurant naar het zuiden, tussen de rand van het park en het pad: geen plek, het bleef niveau 1.
- Groeien terwijl er 8 gasten aan tafel zaten: ze bleven zitten en aten precies even lang verder in het nieuwe restaurant, en hun 8 maaltijden telden bij het nieuwe.
- Weghalen: niveau 5 gaf 122 munten terug, niveau 2 gaf 27. Groen onder de nieuwe tegels ging weg (met de munten terug), groen ernaast bleef staan.
- Geen fouten in de console (alleen de bekende waarschuwingen van three.js over toNonIndexed).

**Niet nagekeken:**

- Het browservenster stond verborgen: het wolkje, de zwevende sterren en de kruisjes heb ik stilgezet bekeken, en de wolk met confetti op een stilstaand beeld, niet als beweging. Het oplichten van de tegels alleen in de code en aan het aantal.
- Geluid: ik kon niets horen. De zinnen zijn nog niet ingesproken (de tekst staat er); fanfare en juichen zijn geluiden die er al waren.
- De loopstand: zelf aan tafel in een groot restaurant (dezelfde code als voor de gasten; alleen `walkOffer` geeft aan tafel nu de hele kaart).
- Een echte vinger op een tablet, en een heel spel van level 24 tot een sterrenrestaurant zonder hulp: hoe lang het sparen en de maaltijden echt duren.
- Samen met het model van de andere tak: in deze tak staan de tafels van niveau 2 tot 5 nog niet in beeld, en de feest- en vuilplekken van het grotere restaurant ook niet.

**Bij het samenvoegen:**

- De nieuwe zinnen inspreken: 7 per taal, Nederlands 371 tekens en Engels 388.
- `RIDE_SEATS.restaurant` is nu 24. Wie het las als "de krukken van een restaurant", gebruikt `rideSeats` of `tierSeats`. `modelsheet.ts` gebruikt `2 ** RIDE_SEATS[kind] - 1` voor een vol restaurant: dat zijn nu 24 bits (daar ben ik niet aangekomen).
- Mogelijke botsingen met de andere tak: `addShop`, `faceEdgeItems` en `shopMenu` in `game.ts`, en `people.ts`. `RestaurantCrew.update` krijgt zoals afgesproken `shop.aboard` (nu tot 24 bits).
- Deze sectie overnemen in `docs/BOUWPLAN.md`.

**Open vragen:**

- Moet het restaurant vanaf niveau 3 echt alle hongerige en dorstige gasten trekken? Zolang er plek is, staan de eet- en drinkkramen dan bijna stil (zo was `prefer` afgesproken).
- Zeggen dat het restaurant groter kan als er wel genoeg maaltijden zijn maar nog te weinig munten? Nu komt de zin pas als allebei kan, zodat "Tik erop" ook echt lukt.

## Het restaurant in vijf niveaus: mooier, levendiger, en de kok gaat 's nachts naar huis (7 december 2026)

Max: "maak het restaurant mooier en animeer ook dat d ekok weg is als het nacht is en geef opties om het restaurant meer uit te breiden dat het echt iets van 5 levels heeft aan restaurant, dat het ook het MAIN eet ding kan worden door te unlocken allemaal progressie dingen maaak ook groter dan meer vakjes meer geanimeerd meer tafel met dan ook de optie om alles te verkopen etc".

Dit stuk is het beeld: vijf gebouwen, een per niveau, en het personeel dat er echt werkt. Het spel zelf (de knop om uit te breiden, de kaart, de gasten op hun krukken, bewaren) doet een andere tak. De afspraken (de maat, de tafels, de keuken) stonden al in `restaurantplan.ts` en zijn niet veranderd.

### Wat de speler ziet

Op elk niveau: een stenen terras met ronde tafels en krukken, linksachter de keuken met een luik, een toonbank en een gestreepte rand erboven, een deur in de rechtermuur, ramen met bloembakjes, een menubord (krijtbord plat tegen de gevel), een potje kruiden op de toonbank en lantaarns. Geen luifel die boven het luik uitsteekt en geen parasol er recht voor: dan blijft de kok vanuit de gewone camera (schuin van boven) te zien. Een diep terras heeft alleen op de voorste rij parasols, en die staan lager, zodat je de gasten aan de achterste rij er nog overheen ziet.

- **1 Eethuisje (3 bij 2):** het restaurant van altijd, mooier: de keuken met luik en toonbank, de rood-witte rand, het blauwe bord met bord, vork en mes op het platte dak, een schoorsteentje, bloembakjes onder de ramen, een bloembak achter de tafel achteraan, drie parasols (niet op de tafel voor het luik) en drie lantaarns.
- **2 Restaurant (4 bij 2):** een tegel breder, met een lichtsnoer langs de voorkant en de zijkanten van het terras (de lampjes gloeien zoals de lantaarns: overdag zacht, 's avonds fel, op het feest in kleur), twee plantenbakken, een vaasje met een bloem op elke tafel en een groter bord met een rode lijst en lampjes.
- **3 Groot restaurant (4 bij 3):** een groter keukengebouw met een puntdak van dakpannen, witte hoeklijsten, een rond raampje in de gevel, meer ramen en een schoorsteen die rookt. Rood-wit geruite tafelkleden, krukken in drie kleuren, een ijsjestoonbank met een roze gestreept dakje en een groot ijsje erop in de vrije hoek rechtsachter, en een laag haagje langs beide zijkanten. Op het dak een bord met een koksmuts en een bord.
- **4 Feestrestaurant (5 bij 3):** daarbij slingers met vlaggetjes langs de voorkant, de zijkanten en schuin naar de lantaarn achter, bonte tafelkleden, een suikerspinmachine (een karretje met een ketel waarin een roze suikerspin rondgaat, en een grote suikerspin als uithangbord) en een groot rond rood bord met een rand van lampjes.
- **5 Sterrenrestaurant (6 bij 3):** donkerblauw met goud: een donkerblauw dak met een gouden nok, donkerblauwe banen boven het luik, en op het dak een donkerblauw bord met een gouden lijst en drie gouden sterren. Een podium met een rood gordijn en een zwarte vleugel voor de muzikant, een rode loper met een gouden zoom bij de ingang, sierlijke lantaarns met een puntdakje, lampionnen langs het terras, en witte tafelkleden met een gouden rand, een kaarsje en een vaasje. De ijsjestoonbank en de suikerspinmachine staan er ook.

### Het personeel

Alles wat beweegt zit in `RestaurantCrew` (`restaurantcrew.ts`), in de maat van het gebouw; het spel hangt `crew.mesh` in het gebouw en roept elk beeldje `update(dt, seated, home)` aan (zoals het al deed).

- **De kok** (vanaf niveau 3 twee): wit jasje, een rode sjaal en een hoge koksmuts. Hij staat op een verhoging achter de toonbank, zodat hij er net bovenuit komt. Met twee roert de een in een pan soep (en proeft af en toe, met de lepel naar zijn mond) en keert de ander pannenkoeken (die in de lucht omdraaien); alleen doet hij allebei, met in elke hand iets. Uit de pan en de koekenpan komen stoomwolkjes. Hoe meer gasten er zitten, hoe sneller hij roert, hoe vaker de pannenkoek omgaat, hoe meer stoom en hoe harder de schoorsteen rookt. Hij kijkt naar de pan en af en toe naar de gasten, en lacht als het druk is.
- **De ober** (vanaf niveau 2, vanaf niveau 4 twee): wit overhemd, een pet (rood, op het sterrenrestaurant donkerblauw), een lang zwart schort en een strikje. Gaat er een gast zitten, dan zet de kok na een tel of anderhalf een bord klaar op de toonbank. De ober haalt het daar (met zijn gezicht naar de toonbank, het dienblad omhoog), loopt naar de tafel en zet het bord neer bij de gast (het blad omlaag, een beetje voorover), en loopt langs dezelfde weg terug. Zitten er twee gasten aan dezelfde tafel, dan neemt hij twee borden mee. Hij loopt alleen over vrije plekken: vlak voor de toonbank langs (op een diep terras achter de achterste rij langs), door de doorgangen tussen de achterste tafels naar de gang tussen de rijen, en hij zet het bord neer van achter de tafel. Met haast loopt hij sneller. Wacht een gast toch langer dan 7 tellen, dan staat zijn eten er alsnog.
- **Borden en bekers** staan alleen op tafel waar iemand zit: een bord met pannenkoeken, een broodje met friet of spaghetti, en een beker in een eigen kleur met een rietje. Ze komen met een klein boogje op tafel, het eten raakt op terwijl de gast eet, en als hij opstaat krimpen ze weg. Op niveau 1 (geen ober) staat het eten vanzelf op tafel.
- **De muzikant** (niveau 5): een donkerblauw pak, een hoge hoed en een gouden strikje. Hij zit op een bankje aan de vleugel en speelt: de handen om en om op de toetsen, het lijf wiegt en het hoofd knikt op de maat, met de ogen dicht van plezier. Uit de vleugel stijgen gouden muzieknootjes op.
- **De gast aan tafel** neemt nu echt een hap (de ene hand van het bord naar de mond, het hoofd een beetje naar voren) en een slok (de andere hand, het hoofd een beetje achterover), en af en toe gaat de beker de lucht in: proost.

### 's Nachts naar huis en 's ochtends terug

Om half twaalf (`vendorsHome` in het spel) zwaait de kok nog even naar het terras, trekt het rolluik dicht (de handen omhoog en met het rolluik mee naar beneden), en het licht in de keuken en achter de ramen gaat uit. Dan loopt hij achter de andere kok langs naar de deur in de rechtermuur; de deur draait open, hij stapt naar buiten (van de verhoging af) en loopt rechts langs de keuken achter het terrein af, waar hij langzaam wegkrimpt tot hij weg is. De tweede kok gaat na het zwaaien meteen. De ober zet wat hij nog op zijn dienblad had terug, loopt eerst terug naar de toonbank (of maakt zijn wandeling af) en gaat dan langs dezelfde weg naar huis. De muzikant staat op van zijn bankje en loopt van het podium af naar huis. De suikerspinmachine stopt, de rook houdt op.

Om half zeven komen ze teruglopen: eerst de kok (achter het terrein vandaan, door de deur; zodra hij binnen is gaat het licht aan, en bij het luik duwt hij het rolluik omhoog), dan de tweede kok, de obers en de muzikant (die gaat zitten en begint te spelen). Wordt het halverwege weer dag of nacht, dan keren ze om. Wordt het spel geladen terwijl het nacht is, dan is iedereen er meteen niet, met het rolluik dicht en het licht uit (en overdag staat iedereen meteen op zijn plek).

### Feest en vuil

De slingers, ballonnen en de taart bij een feest en de vlekken van een vies restaurant hebben nu de maat van het restaurant op zijn niveau (`TIER[tier].w` en `d`). De taart staat op een plek waar geen gast, ober of kok loopt (`LOOK[tier].cake`, met een test).

### Het modellenblad

`modellen.html?groep=gebouwen` toont 'restaurant' en 'restaurant 2' tot en met 'restaurant 5', elk met het personeel dat werkt en gasten die om de beurt komen zitten (alleen hun borden zijn te zien). `&druk=1`: alle krukken vol, `&leeg=1`: niemand. De knop 'nacht' bovenaan laat het nacht worden: dan zie je de kok zwaaien, het rolluik dichtdoen en naar huis lopen; met 'dag' komen ze terug. `&nacht=1` begint 's nachts. In de console: `modellen.nacht(true)` en `modellen.skip(tellen)` (ook als het venster verborgen is).

### Nieuwe bestanden en functies

- **`restaurantlook.ts`** (nieuw, zonder beeld en zonder spel): hoe het restaurant er per niveau uitziet, in getallen die het gebouw en het personeel allebei gebruiken. `LOOK[tier]`: de hoogte van de muren, het luik, waar de koks staan, de binnenmuur, de deur, de ramen, waar het bord klaarstaat, hoeveel obers, het looppad, de gang tussen de rijen, de doorgangen, de weg naar huis, de lantaarns, bloembakken en haagjes, de schoorsteen, de ijsjestoonbank, de suikerspinmachine, het podium en de taart. Verder `props` (alles wat vast op het terras staat), `plateSpot`, `pickup`, `restSpot`, `serveSpot`, `serveRoute`, `homeRoute`, `cookRoute`, `musicianSeat`, `musicianRoute`, en de route-hulpjes `routeLength`, `routeAt`, `routeBack` (halverwege omkeren) en `routeAhead`.
- **`restaurantlook.test.ts`** (nieuw, 6 tests): het luik, de koks en de deur horen bij de keuken; alles op het terras staat binnen het gebouw en niet op een tafel of in de keuken; niets staat waar een gast naar zijn kruk loopt (dezelfde routes als in `restaurantplan.test.ts`); de ober komt bij elke kruk zonder door een tafel, de keuken of iets anders te lopen; hij zet het bord neer bij de gast; en de ober, de koks en de muzikant lopen achter het terrein af langs niets heen.
- **`restaurantcrew.ts`**: de klasse `RestaurantCrew` is nu gevuld (de koks, de obers, de muzikant, de borden, het rolluik, de deur, het licht, de stoom, de rook en de suikerspin). Zelfde afspraak als eerst: `new RestaurantCrew(tier)`, `mesh`, `update(dt, seated, home)`. De vormen en materialen worden door alle restaurants gedeeld; elk restaurant heeft alleen zijn eigen twee materialen voor het licht (het ene restaurant kan al dicht zijn en het andere nog open). De borden, het eten en de bekers op tafel zijn per restaurant vijf `InstancedMesh`es, hoeveel gasten er ook zitten.
- **`view.ts`**: `SHOP_PARTS.restaurant` en de regel in `SHOP_BOB` zijn vervangen door `makeRestaurant(tier)` (een gebouw per niveau, met de parasols als wiegende stukken) en `restaurantModel(tier)` (een keer gemaakt per niveau, daarna gedeeld). Hulpjes: `Tints` (vormen per kleur verzamelen), `starGeo`, `plateSign`, `planterParts`. `buildShop` gebruikt het restaurant van het niveau; `setShopParty` en `setShopDirt` gebruiken de maat van het niveau. De vaste kok en de voorlopige grote vloer zijn weg.
- **`people.ts`**: een kleine extra export `makeBareFigure` (een poppetje zonder pet, voor de koksmuts en de hoge hoed; hij zoekt de pet op zijn vorm), en het blok `case 'restaurant':` in de houding (de hap, de slok en proost). Verder niets aan de gasten.
- **`modelsheet.ts`**: de vijf niveaus met personeel, de gesimuleerde gasten, de knop 'nacht', `skip` en `nacht`.
- **`stallpic.ts`**: `stallPicture(kind, tier)` tekent het restaurant op zijn eigen niveau (onthouden per niveau).
- **`game.ts`**: alleen deze ene regel, bij het poetsen: `look: () => stallPicture(shop.kind, shop.tier)`.

### Testen

In `games/zoo`: `npx tsc --noEmit` en `npx vitest run` (54 bestanden, 773 tests: de 767 van eerst en 6 nieuwe); in de root `npm run build`. Alle drie groen.

**Nagekeken op het modellenblad** (preview-server `zoo-restaurant-mooi`, poort 5201; het venster stond verborgen, dus met `modellen.skip` en foto's per stap): alle vijf niveaus naast elkaar, en elk niveau van dichtbij. De kok is door het luik goed te zien en roert, proeft en keert pannenkoeken, met stoom; met twee koks doet de een de pan en de ander de koekenpan. De ober haalt borden van de toonbank, loopt met het dienblad naar de tafel en zet ze neer; met twee obers lopen ze om de beurt. De borden met eten en de bekers staan op tafel waar iemand zit. Rook uit de schoorsteen (niveau 3 tot 5), de suikerspin draait (4 en 5), de muzikant speelt met gouden nootjes (5). 's Nachts (knop 'nacht') op niveau 2 en 5: zwaaien, rolluik dicht, licht uit, deur open, de kok loopt door de deur achter het terrein af en krimpt weg, de ober en de muzikant gaan ook, de deur gaat weer dicht. 's Ochtends (knop 'dag'): ze komen terug, het licht gaat aan zodra de kok binnen is, het rolluik gaat omhoog en ze gaan weer aan het werk.

**Nagekeken in het spel** (een nieuw park op level 31 via `__zoo.level`, paden en restaurants van niveau 1 tot 5 via `__zoo.addShop(..., tier)`, hongerige gasten via de gastenlijst, de klok via `timeBase` en `tools/playtest/studio.js`): vanuit de gewone camera zijn de koks in alle vijf de restaurants te zien. Op niveau 1 staan de borden precies voor de gasten die zitten, en de gasten nemen hun hap. Een feest op niveau 1 en 4 (slingers op de hoeken van het hele terras, de taart in de vrije hoek) en vuil op niveau 5 (vlekken over het hele terras). Om half twaalf onder het donkere nachtvlak: de kok zwaait, het rolluik gaat dicht, het licht gaat uit en hij loopt door de deur weg (het restaurant zelf blijft in zijn lichtcirkel te zien). Om half zeven: hij komt binnen, het licht gaat aan, het rolluik omhoog, de ober is terug. Opgeslagen om twee uur 's nachts en opnieuw geladen: alle koks zijn er meteen niet, het rolluik is dicht en het licht uit.

Gevonden en opgelost tijdens het nakijken: de lampjes in de lichtsnoeren waren veel te groot (nu kleiner, en de lampionnen ronder); een snoer van de lantaarn naar de hoek van de keuken hing voor de ramen (nu alleen langs de voorkant en de zijkanten); de schoorsteen stond achter het bord (nu rechts op het dak); de sterren op het sterrenbord waren te klein; de stoom zag eruit als sneeuwballen (nu een beetje doorzichtig); de muzieknootjes waren te klein en te donker voor het rode gordijn (nu groter en goud); de koksmuts stak door de muur boven het luik als de kok te ver voorover keek.

### Niet nagekeken

- **Gasten op niveau 2 tot 5:** in deze tak zet `rides.ts` de gasten nog op de tafels van niveau 1, ook in een groter restaurant (dat doet de andere tak). Daar zaten ze dus op de verkeerde plekken en stonden de borden (die al de plekken van `seatSpot(tier, seat)` gebruiken) niet voor hun neus. Na het samenvoegen nog eens kijken dat de borden op niveau 2 tot 5 voor de gasten staan.
- **Bewaren en uitbreiden:** het niveau wordt in deze tak niet bewaard (na opnieuw laden waren alle restaurants weer niveau 1), en de knop om uit te breiden bestaat hier nog niet. Hoe het personeel zich gedraagt op het moment van uitbreiden heb ik dus niet gezien; een nieuwe `RestaurantCrew(nieuw niveau)` bij het nieuwe gebouw werkt, en snapt dan meteen naar dag of nacht.
- Het venster stond verborgen: alles is gezien in stilstaande beelden per stapje, niet als vloeiende beweging, en de snelheid met veel restaurants op een traag apparaat is niet gemeten. Per restaurant zijn er per poppetje een stuk of tien losse onderdelen (zoals bij de verkopers in de kramen); de borden kosten maar vijf tekenopdrachten.
- Een gedraaid restaurant en een gedraaide camera, de winter, het plaatje bij het poetsen op een hoger niveau, en een feest of vuil op niveau 2 en 3.

### Bij het samenvoegen

- `game.ts`: alleen de regel bij het poetsen (`stallPicture(shop.kind, shop.tier)`). `people.ts`: `makeBareFigure` direct onder `makeFigure`, en het blok `case 'restaurant':` in de houding. Verder raakt deze tak `rides.ts`, `held.ts`, `data.ts`, `lines.ts`, de teksten en de spelgetallen in `restaurantplan.ts` niet aan.
- `seated` is een bit per kruk in de volgorde van `seatSpot` (twee per tafel, eerst links); dat is de afspraak uit `restaurantplan.ts`.
- Bij uitbreiden: het oude gebouw met zijn `crew.mesh` weghalen en bij het nieuwe gebouw een nieuwe `RestaurantCrew(tier)` maken (zoals `addShop` het al doet).
- Deze sectie overnemen in `docs/BOUWPLAN.md`.
- Eén keer in een zichtbaar venster kijken naar de beweging (roeren, de ober, het rolluik, het weglopen) en naar niveau 2 tot 5 met echte gasten aan tafel.

## Het safarispoor, de glazen tunnel in de loopstand en een restaurant dat minder snel vies wordt (8 december 2026)

Drie wensen van Max tijdens het spelen.

### Het safarispoor

Max: "maak voor de safari auto een speciaal pad net als de rails. dat je door een pad kan tekenen door de hokken en over de weg. soort klei pad dingetje stippelijn achtig wat je amper ziet na he tplaatsen en dan kan je die auto doo rmeedere hokken laten gaan".

- **De knop:** bij Attracties heet de knop van de safaritrein nu **Safari**. Kies je hem, dan staan er twee keuzes boven, net als bij Trein: **Safaritrein** (het station met de jeep, 90 munten) en **Safarispoor** (gratis). Zet je je eerste station neer, dan legt de bouwer het uit (`say.trail.how`) en heb je het spoor meteen in je hand. Had je al een station (een ouder spel), dan zegt de bouwer bij het laden één keer dat het spoor er is en waar je het vindt (`say.trail.new`), en staat er een sterretje op Attracties, op Safari en op Safarispoor tot je het spoor gekozen hebt.
- **Vegen:** je veegt het spoor over de grond zoals rails: door de verblijven, over het gras ertussen, dwars over het pad en over de rails van het treintje. Het is geen grond maar een laag eroverheen (`Grid.trail`): de grond eronder blijft wat hij was. Dieren merken er niets van, en gasten lopen op het pad gewoon over het spoor heen. Het kan niet in het water, in een bak van glas, in de glazen tunnel of waar iets groots staat; daar is de tegel onder je vinger rood. Over klein spul gaat het gewoon heen (zie 'Niets groots op het spoor').
- **Poorten komen vanzelf:** waar het spoor door een hek gaat, wordt dat stuk hek een safaripoort (`trailGates` in `trail.ts`). Dat gebeurt bij hout, de poort van het personeel, steen, net, een kijkvenster, het witte hekje en het stroomhek. Glas, het poortje van de kinderboerderij en de stroomkast blijven staan: daar houdt het spoor op. Een breed geveegd spoor door hetzelfde hek krijgt één poort. Het spel onthoudt welk hek er stond (`Game.trailWas`): gaat het spoor weg, dan staat dat hek er weer. Een safaripoort die je zelf hebt gezet, blijft altijd staan.
- **De jeep** rijdt het hele spoor af (`trailTour`): een rondje rijdt hij rond, een lijn heen en terug, een zijtak neemt hij mee en op een kruising rijdt hij rechtdoor. Ligt het spoor tot aan het station, dan staat hij daar klaar; anders rijdt hij eerst door het verblijf naar het dichtstbijzijnde stuk. Het spoor moet minstens vier tegels lang zijn (`SAFARI.trail`); een los eindje slaat hij over. Een lang spoor rijdt hij sneller af, zodat een rit ongeveer zeventig tellen duurt (`SAFARI.ride`, hooguit `SAFARI.fast` tegels per tel), en de gasten op het perron wachten dan langer (`jeepLap`). Ligt er geen spoor, dan rijdt hij zijn oude rondje. Het station moet nog steeds tegen een verblijf aan staan.
- **Oversteken:** de jeep houdt de tegels vlak voor zich bezet (`SAFARI.claim`; dezelfde lijst als bij de overwegen, `GuestManager.shut`). Gasten en personeel wachten tot hij voorbij is; wie er al loopt, loopt door. Kruist het spoor de rails, dan wacht de jeep zelf op het treintje (`SAFARI.yield`).
- **Het beeld:** twee gestippelde bandensporen van klei, plat op de grond (`View.paintTrail`; dezelfde stukken als bij de rails: recht, bocht, splitsing, kruising, en een eindje met een dwarsstreepje waar de jeep omkeert). Na het leggen zie je het bijna niet: bruin en grotendeels doorzichtig. Het licht oranje op zolang je ermee bezig bent (het station of het spoor in je hand, het hek of de gum), en tweeënhalve tel als je er iets op wilt zetten (`View.stepTrail`).
- **Niets groots op het spoor** (9 december aangepast): Max: "doe dat safari pad over alles kan dus maakt niet uit of er stenen of speelgoed in de wegstaat alleen bomen en hollen etc zijn wel lastig maar al het kleine interactiefe grut niet". De jeep rijdt nu over al het kleine spul heen: een voerbak, klein speelgoed (bal, band, stam, bot, keienbal, wipplank, eieren, ijsblok en de rest), kleine versieringen in een kwart van de tegel (kei, paddenstoel, kabouter, beeldje) en de plantjes en steentjes. Je veegt het spoor er gewoon overheen, en je mag dat spul ook op het spoor zetten. In de weg staan nog: een boom of rots, een slaapplek (hok, hol, grot, nest), groot speelgoed (heuvel, drinkvijver, waterval, klimrek, tunnel, bandenschommel, slingerbal, klimpaal: `JEEP_BLOCK_TOYS` in `trail.ts`), een grote versiering (boom, vijver, put, picknicktafel, molen), een gebouw en een tussenpaal van de kabelbaan (`Game.jeepTaken`). Water en de glazen tunnel blijven dicht. Een tik met de gum op klein spul op het spoor haalt het spul weg; een veeg over het spoor haalt alleen het spoor weg en laat het spul liggen.
- **Weghalen:** een tik met de gum haalt één tegel spoor weg. Zet je de gum op het spoor en veeg je, dan gaat alleen spoor weg; de hekken waar je langs komt blijven staan (`trailUnder`, `trailErasing`). De gum op een safaripoort die het spoor zelf maakte, haalt het spoor aan beide kanten weg en zet het oude hek terug (`eraseTrailGate`). Zo maak je nooit per ongeluk een gat in een verblijf.
- **Personeel** loopt nu ook door een safaripoort (`Grid.canStep` met `gates`, en `penProblem`). Een verblijf dat alleen door zo'n poort te bereiken is, wordt dus gewoon verzorgd. Voor dieren en gasten is de poort dicht.
- **Bewaren:** twee velden erbij in het opslagbestand, alleen als er spoor ligt: `trail` (de tegels) en `trailWas` (per poort het hek dat er stond). Het versienummer is niet veranderd.
- **Bestanden:** `trail.ts` (nieuw, alleen rekenwerk: `trailLinks`, `trailGates`, `trailTour`) met `trail.test.ts` (16 tests). Verder `grid.ts` (`trail`, `canStep`), `game.ts` (`TRAIL_PICK`, `trailMap`, `trailFits`, `layTrail`, `trailChanged`, `trailUnder`, `eraseTrailGate`, `safariPen`, `jeepRoute`, `jeepLap`), `people.ts` (de jeep: `top`, `lap`, `recheck`, `tileAt`, tegels bezet houden en wachten op de trein), `view.ts` (`paintTrail`, `stepTrail`), `data.ts` (`SAFARI.trail`, `ride`, `fast`, `claim` en `yield`), `lines.ts`, `nl.json` en `en.json` (`say.trail.how`, `say.trail.new`, `shop.trail`, `shop.group.safari`), `icons.ts` (`trail`) en `tools/playtest/kijk.mjs` (een leeg testpark kent de uitleg al).

**Nagekeken in het spel** (zonder venster, een park op level 48):

- Met echte muisklikken: Attracties, dan Safari: de rij met Safaritrein (90) en Safarispoor staat erboven. Het eerste station neergezet: de bouwer legt het uit en het spoor staat in de hand. Daarna 26 tegels geveegd door drie verblijven en over het pad: er kwamen drie poorten (in twee stukken stenen muur en een net).
- De jeep reed het hele spoor af: de poorten zwaaien open, de tegels voor hem zijn bezet voor wie loopt, en het rondje komt af. Met het gereedschap in de hand is het spoor fel oranje, daarna een vage stippellijn.
- De gum: een veeg over het spoor haalde alleen spoor weg (van 26 naar 21 tegels; alle 71 stukken hek bleven staan), een veeg dwars door een hek liet het hek staan, en een tik op een poort van het spoor haalde het spoor aan beide kanten weg en zette de muur terug.
- Opslaan en laden: het spoor en de onthouden hekken komen terug.
- Een bewaard park met een station, zonder dat de uitleg al gegeven was: na het laden zegt de bouwer de nieuwe zin, er staat een sterretje op Attracties, daarna op Safari en op Safarispoor, en na het kiezen van het spoor zijn de sterretjes weg.
- Een los eindje van twee tegels bij het station: de jeep rijdt zijn oude rondje. Met een lang spoor verderop erbij: hij slaat het eindje over en rijdt het lange spoor.
- Het spoor dwars over de rails (2400 tellen vooruitgespeeld, zonder beeld): elf rondjes; de jeep wacht voor het treintje (hooguit 13 tellen achter elkaar) en komt er nooit tegenaan.
- Geen fouten in de console.

**Niet nagekeken of nog te doen:** (de zinnen `say.trail.how` en `say.trail.new` zijn op 9 december ingesproken.) In de loopstand kun je nog steeds niet meerijden. Ontsnapte dieren en de loper in de loopstand letten niet op de jeep. De proefspeler (`speel.mjs`) legt geen spoor. Alles is gezien in stilstaande beelden en getallen, niet als vloeiende beweging, en niet met een echte vinger op een tablet.

### De glazen tunnel in de loopstand

Max: "zorg dat de glastunnel in pov ook werkt".

In het stuk over de glazen tunnel stond dat de speler in de loopstand de trap af kon. Dat klopte niet: voor de loper was elke tegel van de tunnel een dicht blok, en het glas bij de ingang een wand. Je liep er dus tegenaan.

- **Erin en eruit:** `Grid.tubeWall` zegt per rand wat de loper tegenkomt: een wand (de zijkanten en een dood eind), een doorgang (de tunnel loopt door) of de ingang. `Game.walkGround` gebruikt dat; de tegels van de tunnel zijn geen blok meer, en wat er boven de tunnel in het water staat of hangt, staat op het dak en telt beneden niet mee. Je komt er alleen in en uit door de ingang: niet door het glas ernaast en niet vanuit het water.
- **De trap:** je ogen gaan vloeiend mee omlaag en omhoog (`eyeSink` in `View.placeEye`, `WALK.stairs`), niet met een schok per trede. Beneden staan ze 0,8 tegel lager: onder het water.
- **Omhoog kijken:** in de tunnel mag je bijna recht omhoog kijken, naar de dieren die boven je zwemmen (`pitchLimit`: 1,2 in plaats van 0,55). Loop je de trap weer op, dan zakt je blik rustig terug.
- **Aantikken:** het mikpunt rekent met je lagere ogen (`pickLook` met `WALK.eye - low`), dus je tikt een dier van onderaf aan en kunt ermee spelen. Gasten in de tunnel staan voor het mikpunt ook lager. De dieren boven je duwen je niet opzij (`walkBodies`).
- **Beginnen:** de loopstand begint nooit in de tunnel of op de trap (`walkStart`).
- **De wand:** de visjes op de wand waren twee platte kegeltjes. Van dichtbij zijn het nu echte visjes: een lijfje, een staart en een oogje (`wallFish`).
- **Tests:** zes nieuwe in `walk.test.ts` (30 in totaal): de ingang is open, de zijkanten en het eind zijn wanden, een hek dwars over de tunnel, van het pad door de tunnel lopen tot het eind, niet door de wand (ook niet schuin), niet naar binnen door het glas naast de ingang of vanuit het water, en hoe ver je omhoog mag kijken.

**Nagekeken in het spel** (zonder venster, met de toets W en echte muisklikken): van het pad de trap af (de camera zakt van 0,58 naar -0,21), door de tunnel en aan de andere kant de trap op. De wanden houden je tegen. Gasten lopen op dezelfde hoogte door de tunnel. Een bocht, een tweede ingang en een doodlopend stuk werken. Omhoog kijken naar een haai die over het glas zwemt; de haai van onderaf aangetikt: het spelen begint. Escape: de camera vliegt gewoon terug omhoog. Het beeld van boven is niet veranderd. Geen fouten in de console.

**Nog niet:** loop je vanaf het pad dwars over de traptegel (niet de tunnel in), dan zakt de camera even een stukje. Dat heb ik zo gelaten: de zijkanten van de trap dichtmaken kan een smal pad afsluiten. Het wolkje boven een gast in de tunnel hangt nog steeds te hoog.

### Het restaurant wordt minder snel vies

Max: "en het level 5 restaurant wordt wel erg snel vies keer op keer".

- **De oorzaak:** een kraam wordt een stapje viezer per verkoop (`DIRT_PER_USE`, 0,02: na 50 keer is hij vies). In het restaurant telde elk ding op het bord als een verkoop: eten, drinken en een toetje waren drie stapjes per gast. Het sterrenrestaurant was daardoor na zeventien gasten al vies, terwijl er 24 tegelijk zitten.
- **Nu:** een restaurant wordt vies per maaltijd: één stapje per gast die betaald heeft, wat hij ook nam (`Game.meal`; `Game.buy` slaat het restaurant over). En een groter restaurant heeft meer tafels om vies te maken: het stapje wordt kleiner met het aantal krukken (`mealDirt` in `restaurantplan.ts`), zodat het per kruk overal even lang duurt.

| Niveau | Krukken | Vies na zoveel maaltijden |
|---|---|---|
| 1 | 8 | 50 |
| 2 | 12 | 75 |
| 3 | 16 | 100 |
| 4 | 20 | 125 |
| 5 | 24 | 150 |

- Heel vies (twee spelletjes poetsen) is het anderhalf keer zo laat. Wat er verder bij vies hoort, is niet veranderd: een derde van de gasten koopt er dan niets, de veger of een schoonmaker maakt het schoon, en bij het groeien gaat het vuil mee.
- **Tests:** drie nieuwe in `restaurantplan.test.ts` (13 in totaal): het eethuisje wordt per gast net zo vies als een kraam, per kruk duurt het op elk niveau even lang, en het sterrenrestaurant is pas na 150 maaltijden vies.
- **Gemeten in het spel** (zonder beeld vooruitgespeeld, een sterrenrestaurant in een park met ongeveer zestig gasten): met de oude regel was het na acht minuten vies. Met de nieuwe stond het na een half uur op een vijfde. In dat testpark betaalde lang niet iedereen (de dieren werden niet verzorgd, dus de gasten hadden weinig plezier); in een park dat goed loopt gaat het sneller, maar het blijft een veelvoud van wat het was.

### Testen

In de root: `npm run typecheck`, `npm test` (56 bestanden, 815 tests) en `npm run build`. Alle drie groen.

## De röntgenfoto: door het lijf heen kijken tot je het gebroken bot ziet (9 december 2026)

Max: "en doe het zoek otje over het hele lijf en dan moet je wel doorzichtig het lijf zien tot je het bot ziet dat gebroken is oid". De röntgenfoto bij de dokter was een donker vierkantje met steeds hetzelfde plaatje van een botje, op het kopplaatje. Nu zoek je over het hele dier, en door het scherm kijk je dwars door het lijf heen.

- **Op het hele dier.** De röntgenfoto is nu een spelletje op het lijf, net als het hart zoeken (`BODY_GAMES` in vetplan.ts). Het plaatje van het hele dier komt uit `vetbody.ts`; een jong krijgt zijn eigen model. Na de foto komt bij het volgende spelletje het kopplaatje weer terug.
- **Het scherm is een venster.** Het scherm volgt je vinger of de muis (met een muis hoef je niet te drukken). Onder het scherm ligt de röntgenfoto over het hele vak, maar je ziet alleen het stukje onder het scherm (`clip-path` op `.vg-xray`): een donkere foto, het lijf doorzichtig en lichtblauw, de botten wit en de botten aan de verre kant valer. In het midden van het scherm staat een kruisje om te mikken.
- **Het geraamte past in elk lijf** (`vetbones.ts`, nieuw). Elk model heeft dezelfde tien botten (zie rig.ts). Uit de draaipunten van die botten en de hoekpunten die eraan hangen rekent `skeleton` een geraamte uit:
  - een schedel met een oogkas en een neusgat, die van de hersenpan naar de snuit of de snavel loopt;
  - een ruggengraat van wervels, van de schedel door de nek en over de rug tot in de punt van de staart (naar de punt worden de wervels kleiner);
  - vijf ribben aan elke kant, die naar de buik hangen: bij een dier op vier poten of een vis naar beneden, bij een pinguïn die rechtop staat naar voren;
  - een schouderblad of bekken als een poot een eind van de ruggengraat vastzit;
  - in elke poot, vleugel of vin twee of drie lange botten met een knobbel aan elk eind; de gewrichten zitten waar de poot knikt (`joints`), en een rechte poot krijgt een knie in het midden.
  
  Het geraamte wordt één keer per model berekend, samen met het plaatje van het hele dier. Een romp die alleen hoekpunten aan de uiteinden heeft (een blok, zoals bij het paard en de koe) krijgt de maat van de hele romp, zodat ook die ribben heeft.
- **Het gebroken bot** (`pickBreak`) is een lang bot aan de kant die je ziet, en lang genoeg om de breuk goed te zien. Het ligt in twee stukken met een rafelrand, het ene stuk een beetje scheef, met een rode barst ertussen en een rode gloed eromheen die klopt (`boneSvg`).
- **Zoeken en vinden.** Komt het gebroken bot in het scherm, dan klinkt er één zacht piepje. Staat het midden van het scherm erop, dan krijgt de rand van het scherm een rode gloed. Houd je het scherm daar even stil (0,7 tel), dan klikt de camera. Dan licht de foto even over het hele dier op, zodat je het hele geraamte ziet, en daarna komt er een pleister op de plek van de breuk. Wie lang zoekt (8 tellen), ziet de plek zachtjes blauw oplichten. Het scherm steekt hooguit een klein stukje buiten het vak, en de breuk ligt altijd waar het midden van het scherm kan komen.
- **Zonder het hele dier** (geen model, geen WebGL, of een model zonder botten) speelt het op het kopplaatje, zoals eerst. Dan liggen er drie losse botjes in de kop, waarvan er één gebroken is (`looseBones`).
- **De getallen** staan in `VET.xray` (vetplan.ts: hoe groot het scherm is, hoe dichtbij, hoe lang stilhouden en wanneer het oplicht) en in `BONES` (vetbones.ts: hoe dik de wervels en botten zijn, hoeveel ribben, wanneer een knik een gewricht is).
- **Geen nieuwe zinnen of geluiden.** De uitleg is dezelfde als eerst ("Maak een foto. Zoek het gebroken botje."), en die is al ingesproken.
- **Tests:** `vetbones.test.ts` (16, nieuw). Ze controleren het geraamte van een leeuw en een pinguïn met de maten van de echte modellen (schedel, wervels, ribben aan twee kanten, botten in elke poot, de verre kant valer), de ribben naar de buik, een blokvormige romp, een dier zonder achterpoten, de gewrichten, de middenlijn, de wervels, de losse botjes, welk bot er breekt en de tekening.
- **Nagekeken in de browser:** het geraamte van alle 69 soorten naast elkaar bekeken (het past overal in het lijf; de pterodactylus en de rog zien er met hun grote vleugels en vinnen wat rommeliger uit). Op `minispel.html` uitgespeeld bij de zebra, de pinguïn en de olifant (ook op een telefoonscherm van 390 breed), en zonder het hele dier bij de leeuw (de losse botjes in de kop). In het spel uitgespeeld bij een ziek jong zebraatje: het eigen hele lijf, en daarna weer het kopplaatje voor het drankje.
- **Niet nagekeken:** op een echte telefoon of tablet (alleen met nagebootste muis), en hoe snel het berekenen van het geraamte gaat op een trage telefoon. Het gebeurt één keer per model, samen met het plaatje dat er al was.

### Testen

In de root: `npm run typecheck`, `npm test` (57 bestanden, 831 tests) en `npm run build`. Alle drie groen.

## Een vieze wc poetsen: zes wc-spelletjes (9 december 2026)

Max: "doe ook wc schoonmaak mini games".

**De wc wordt vies.** Tot nu toe werd alleen een kraam (en het restaurant) vies. Nu wordt ook de wc vies van gebruik, vanaf hetzelfde level als de kramen (`FEATURE.upkeep`): elke gast die klaar is, maakt hem `WC_DIRT_PER_USE` (0,04) viezer, dus na vijfentwintig bezoeken is hij vies, en hij loopt door tot `DIRT_MOST` (2, heel vies). Dat gebeurt in `Game.wcUsed` (aangeroepen vanuit `people.ts` als een gast klaar is op de wc, `GuestWorld.wcUsed`). Een gast op een vieze wc is opgelucht maar er minder blij mee (0,02 plezier in plaats van 0,08), en er komt een vies wolkje boven de wc. Gasten gaan wel gewoon: wie nodig moet, loopt niet weg. Alles wat al voor een vieze kraam werkte, werkt ook voor de wc: het viezigheidsbeeld in het park, het handje dat naar de veger wijst, de schoonmaker die hem zonder spelletje poetst. Is alleen de wc vies, dan zegt de gastvrouw "Bah, de wc is vies! Poets hem met de veger." (`say.dirtyWc`) in plaats van de zin over een kraam.

**Zes wc-spelletjes** (`WC_GAMES` in `shopcleanplan.ts`, de spelletjes in `shopclean.ts`). Een tik met de veger op een vieze wc opent dezelfde kaart als bij een kraam ("Wc poetsen"), maar met wc-spelletjes; een heel vieze wc geeft er twee. Een kraam krijgt nooit een wc-spelletje en andersom (`gamesFor`).

- **Wc-pot** (`bowl`): de wc van voren met de bril omhoog; in de pot zitten bruine en gele vegen. Schrob er met de wc-borstel heen en weer overheen (drie tikjes op een vlek mag ook). Alles schoon: hij wordt doorgetrokken, het water draait rond.
- **Spiegel** (`mirror`): de spiegel boven de wastafel zit onder het schuim. Trek hem baan voor baan schoon met de trekker, net als de ruit van een kraam; in de schone spiegel zie je de wc. De ruit en de spiegel delen nu hetzelfde spelletje (`laneGame`).
- **Wc-rollen** (`roll`): drie houders met alleen een lege koker. Sleep een rol uit de mand naar een houder: waar je hem ook loslaat, hij vliegt naar de dichtstbijzijnde lege houder en de lege koker valt eraf. Een tik op de mand of op een lege houder stuurt er ook een rol heen.
- **Ontstoppen** (`plunger`): de wc staat vol troebel water. Tik op de ontstopper: hij pompt, het borrelt, en het water wordt elke keer helderder. Na zes keer pompen (`CLEAN.plunger.pumps`) gaat het met een blub weg en is het water weer blauw.
- **Stinkwolkjes** (`stink`): vier groene stinkwolkjes met dichtgeknepen oogjes dobberen door de wc. Veeg er met je vinger doorheen (of tik erop): de luchtverfrisser sproeit en het wolkje waait weg in de richting van je veeg.
- **Zeeppompje** (`soap`): houd je vinger op de grote fles: hij kantelt en giet roze zeep in het pompje aan de muur, tot het vol is en er zeepbellen uitkomen (`poured`; losse tikjes gieten een scheutje).

Net als bij de kramen kan fout gaan niet, doet een handje het voor en leest de gastvrouw de uitleg voor. Bovenaan de kaart staat de echte wc uit het park (`stallPicture`), eerst bruinig met vliegjes, aan het eind glimmend. De tekeningen hebben de kleuren van het wc-gebouw: witte tegels, blauwe deuren (`STALL_LOOK.toilet`).

**Bestanden:** `shopcleanplan.ts` (`WcGame`, `WC_GAMES`, `gamesFor`, `STALL_LOOK.toilet`, `CLEAN.bowl/roll/plunger/stink/soap`, `plungeLeft`, `poured`) met tests in `shopcleanplan.test.ts`; `shopclean.ts` (`laneGame`, `bowlGame`, `mirrorGame`, `rollGame`, `plungerGame`, `stinkGame`, `soapGame`, de muur, vloer en wc-pot als tekening) en `shopclean.css`; `cleanicons.ts` (wc-borstel, spiegel, wc-rol, ontstopper, luchtverfrisser, zeeppompje); `data.ts` (`WC_DIRT_PER_USE`); `game.ts` (`wcUsed`, de melding); `people.ts` (`wcUsed` na het wc-bezoek); `lines.ts` (`CLEAN_SAYS` met de wc-uitleg, `say.dirtyWc`); `nl.json` en `en.json`; drie nieuwe geluiden in `tools/voice/sounds.json` (`clean.brush`, `clean.plunge`, `clean.spritz`, gemaakt); de uitleg is ingesproken. Op `minispel.html` staan zes knoppen erbij en de wc in de lijst met kramen.

**Nagekeken:** op `minispel.html` elk van de zes spelletjes uitgespeeld tot 'Weer brandschoon!', met nep-vingers (schrobben, slepen, tikken, vegen, vasthouden), en elk op een plaatje bekeken. In het spel een wc in het park gezet: na 25 bezoeken vies, het 26e bezoek telt als vies. Heel vies (1,6) en met de veger aangetikt: een kaart met twee wc-spelletjes en de echte wc bovenaan; na beide is de wc schoon. `tsc`, alle tests en de build zijn groen.

**Niet nagekeken:** met een echte vinger op een tablet; de schoonmaker die een wc poetst (dezelfde weg als bij een kraam, niet apart bekeken); hoe het viezigheidsbeeld op het wc-gebouw staat.

## Bekende zwakke punten van de modellen

De modellen zijn op stilstaande beelden bekeken en doorgemeten (niets zakt meer dan een centimeter door de grond), maar geen enkele animatie is in beweging beoordeeld. Wat de modelbouwers zelf als zwak aanmerkten:

- **Alle dieren:** een poot is één bot zonder knie. Zitten en liggen gaat door de poten in de romp te schuiven; bij lange poten (giraf, struisvogel, flamingo) steken ze dan recht naar voren. Voor- en achterpoten zijn even lang, dus gorilla, luiaard en konijn hebben geen echt langere armen of kortere voorpoten.
- **Man en vrouw:** bij panda, gorilla, bever, maki en rode panda verschillen ze alleen in grootte of tint.
- **Krokodil:** de bek kan niet open.
- **Walrus:** de slagtanden raken eerst de grond, dus bij eten blijft de bek boven het voer.
- **Jak en schildpad:** zitten lijkt bijna op staan.
- **Otter:** het minst herkenbaar van allemaal; het kopplaatje kan voor een beer doorgaan.
- **Pauw:** de waaier staat altijd open, ook bij lopen en slapen.
- **Pinguïn en uil:** eten door voorover op de borst te kiepen.
- **Kangoeroe:** ligt op zijn zij; het jong in de buidel is erg klein.
- **Vogels:** zeven soorten slapen met de kop naar achteren gedraaid; de overgang van liggen naar slapen kan daardoor een rare draai geven.
- **Maki:** het wolkje zweeft boven de punt van de staart, omdat de hoogte van het model de staart meetelt.
- **Poep:** valt bij dieren met een lange of platte staart (otter, bever, rode panda, krokodil) onder de staart.

## Onderhoud

- Dier toevoegen of aanpassen: `tools/animals/packs/*.py`, exporteren met Blender, daarna `node tools/animals/optimize.mjs`.
- Level, prijs of wens aanpassen: `games/zoo/src/data.ts`. Tekst: `games/zoo/src/nl.json` en `en.json`, daarna het stemmenscript.
- Proefspeler: `tools/playtest/autoplay.js` speelt alle levels achter elkaar en meet de tijd per level. Zonder venster: `node tools/playtest/speel.mjs 50` (snel) of `node tools/playtest/speel.mjs 50 8` (als een kind). Iets nalopen of een foto maken zonder venster: `tools/playtest/kijk.mjs`.

## Nog te beslissen

- De naam van het spel.
- Of de gekozen stemmen bevallen (beluisteren op `figuren.html`).
- Of er naast het achtergrondgeluid ook muziek komt.
- Hoe streng verwaarlozing moet zijn voor de jongste spelers.
