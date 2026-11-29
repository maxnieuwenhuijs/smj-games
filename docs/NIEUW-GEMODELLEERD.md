# Nieuw gemodelleerd en geanimeerd (29 november 2026)

Dit is de werklijst voor een ronde 'mooier maken'. Alles hieronder is op 29 november snel gebouwd om te werken: de vormen zijn eenvoudig en de bewegingen zijn meestal alleen het hele lijf dat draait, kantelt of springt. Per onderdeel staat waar het in de code zit, hoe het er nu uitziet en wat er mooier kan. Bijhouden: komt er iets nieuws bij, zet het dan in deze lijst; is iets mooi gemaakt, zet er dan **Mooi gemaakt** achter met de datum.

## 1. Dingen in de wereld (3D)

| Wat | Waar | Hoe het er nu uitziet | Wat mooier kan | Stand |
|---|---|---|---|---|
| Bal (gooien en halen) | `makeToss('ball')` in `animalplay.ts` | Een rode bol van 8,5 cm met één witte band eromheen | Vlakken in twee kleuren, een glimmer, stuiteren bij het landen, echt rollen over de grond, een zacht schaduwvlekje (`blobs.ts`) | **Mooi gemaakt** (29 november): rood met twaalf witte stippen en een glans (`spottedBall` in `playtoys.ts`). Hij ligt in je hand tot je gooit, stuitert twee keer en rolt uit (`planToss` in `playmotion.ts`), draait mee met de weg die hij aflegt, veert in bij elke stuit en heeft een schaduwvlekje (`spot` in `blobs.ts`). |
| Grote duwbal | `makeToss('push')` in `animalplay.ts` | Een blauwe bol van 16 cm met een witte band | Een strandbal met gekleurde banen; in het water laten dobberen; indeuken als het dier ertegenaan duwt | **Mooi gemaakt** (29 november): een strandbal met zes banen en witte doppen (`beachBall`). Dobbert op het water, deukt in bij de duw, en gaat in een bak van glas met een hoge boog over de rand. |
| Stok | `makeToss('stick')` in `animalplay.ts` | Een rechte bruine cilinder van 42 cm met één knoestje | Een krom takje met schors, een zijtakje en een blaadje; dwars in de bek dragen | **Mooi gemaakt** (29 november): een krom takje met schors, twee knoesten, lichte kopse kanten, een zijtakje en een blaadje (`twig`). Tolt door de lucht, blijft plat liggen, en het dier draagt hem dwars in de bek. |
| Touw (touwtrekken) | `begin()` en `tugStep()` in `animalplay.ts` | Eén kaarsrechte dunne cilinder van jouw hand naar de bek van het dier | Een touw dat doorhangt en strak springt bij een ruk, gedraaide strengen, een knoop of handvat aan jouw kant, een hand in beeld die trekt (zoals `walkhand.ts`) | **Mooi gemaakt** (29 november): `Rope` in `playtoys.ts`: gedraaide strengen in twee tinten, hangt door en springt strak bij elke ruk, met een knoop bij de bek, een rood lintje dat naar je toe schuift als je wint en een houten handvat in je vuist. Win je, dan valt het slap op de grond. |
| Pof-wolkje met sterretjes | `poof()` en `STAR_GEO` in `view.ts` | Vijf witte bolletjes en zes platte gele sterretjes die groter worden en weer krimpen | Sterretjes die naar je toe draaien en tollen, uitdoven in plaats van krimpen, een kleur per dier, een klein lichtflitsje | **Mooi gemaakt** (29 november): opnieuw gemaakt in `poof.ts`: sterretjes met een licht hart die naar je toe draaien, tollen en uitdoven, om en om goud en de kleur van het dier (`starColor`), met een lichtflits, een ring en zachte wolkjes. Alles samen vier tekenopdrachten, hoeveel wolkjes er ook zijn. |
| Laag hekje langs de weg | `setBoundary()` in `view.ts` | Witte palen (blokjes) met een bolletje, twee latten en spitse planken, alles recht en hoekig | Ronde palen, een dikkere hoekpaal bij de poort, een heg of bloemen ertegen, lichtjes in de avond, een scheef plankje hier en daar | |

Snoepjes vangen gebruikt de snoepjes die er al waren (`carefx.ts`): daar is niets nieuws gemodelleerd.

## 2. Bewegingen van dieren

Alle bewegingen staan in `place()` in `animal.ts` (de soorten in `SHOW`). Ze bewegen het hele dier (draaien, kantelen, springen, indrukken) boven op een gewone animatie uit het model (`Happy`, `Run`, `Idle`, `Lie`); de poten, de kop en de staart doen niets eigens.

**Sinds de ronde 'mooier maken' (29 november):** elk model heeft dezelfde tien botten, en daar ligt nu een eigen laag beweging overheen, boven op de clip: de kop (knikken, draaien, scheef), de staart, elke poot en de oogleden (`rig.ts`, `BonePose`). Het werkt voor alle 54 soorten: bij vogels zijn de voorpoten de vleugels, bij zeedieren de vinnen, en een bot dat ontbreekt wordt overgeslagen. Ook de oudere kunstjes die bij het ritme en het nadoen horen (stampen, zwaaien, klappen, knikken, brullen, huilen, happen, rollen, dansen) hebben er een eigen beweging van kop, poten en staart bij gekregen.

| Beweging | Naam in de code | Hoe het er nu uitziet | Wat mooier kan | Stand |
|---|---|---|---|---|
| Salto | `flip` | Door de knieen, hoog springen en een hele keer achterover draaien om het midden van het lijf | Opkrullen in de lucht, de poten intrekken, stof bij het afzetten en landen | **Mooi gemaakt** (29 november): door de knieen met de kop omlaag, in de lucht opgerold met de poten ingetrokken (vogels en zeedieren slaan hun vleugels of vinnen uit), stof bij het afzetten en landen. |
| Springend ronddraaien | `twirl` | Kleine sprongetjes terwijl het lijf ronddraait | Een zwier in de staart en de oren, een knikje op de maat | **Mooi gemaakt** (29 november): de staart en de poten zwieren naar buiten, de kop knikt op de maat en hangt scheef in de draai. |
| Rondjes rennen | `zoom` | Anderhalf rondje om de eigen plek, licht schuin in de bocht | Stofwolkjes achter de poten, slippen in de bocht, hijgen aan het eind | **Mooi gemaakt** (29 november): twee hele rondjes (eerst anderhalf: dan sprong het dier aan het eind terug naar zijn plek), met de neus naar binnen en de kont naar buiten, stof achter de poten, een slip tot stilstand en uithijgen met de kop omlaag en de ogen half dicht. |
| Heupwiegen | `shimmy` | Het lijf schudt van links naar rechts met een draaitje | De kont en de kop tegen elkaar in laten bewegen, de staart mee laten zwaaien | **Mooi gemaakt** (29 november): de kont zwaait en de kop gaat ertegenin, zodat hij je blijft aankijken; de staart zwiept mee en de achterpoten wippen om en om. |
| Dood spelen | `playdead` | Omvallen op de zij, stil liggen (met een klein trillinkje), en weer opspringen | De poten stijf omhoog, de tong uit de bek, een oog dat stiekem opengaat | **Mooi gemaakt** (29 november): wankelen, omvallen als een boom en doorrollen tot op de rug, de poten stijf omhoog en de ogen dicht; even stiekem kijken (de ogen gaan open en de kop komt omhoog), weer dood, en opspringen. Stof bij het neerploffen. **Bewust niet:** de tong uit de bek: de modellen hebben geen bek die open kan. |
| Touwtrekken | `tug` | Achterover leunen met kleine rukjes; hoe verder jij trekt, hoe verder het dier naar voren komt | De kop omlaag en schudden, de poten schrap in de grond, stof bij het wegglijden, omvallen als jij wint | **Mooi gemaakt** (29 november): schrap in de grond: de poten schuin naar voren, het lijf laag en naar achteren (de voeten blijven op hun plek), de kop omlaag en schuddend aan het touw; het dier glijdt met stof naar voren als jij trekt, en tuimelt voorover en op zijn rug als je wint (`tumble`). |

Bij de spelletjes zelf (`animalplay.ts`):

| Moment | Hoe het er nu uitziet | Wat mooier kan | Stand |
|---|---|---|---|
| De bal of stok oppakken en dragen | Het ding zweeft een stukje voor de kop; het dier bukt niet en doet zijn bek niet open | Bukken en happen, het ding echt in de bek, kwispelen bij het terugbrengen, neerleggen voor je voeten | **Mooi gemaakt** (29 november): het dier loopt tot het met zijn neus bij het ding staat, bukt (de clip `Eat`) en hapt; het ding zit daarna op het gemeten snuitpunt van het model en gaat mee met de kop (`mouth` in `rig.ts`). Het huppelt kwispelend terug met de kop omhoog, legt het voor je neer, en de bal springt terug in je hand. |
| De grote bal terugduwen | Het dier buigt (of klapt, in het water) en de bal rolt in een rechte lijn terug | Een echte kopstoot of duw met de neus, de bal die stuitert en uitrolt | **Mooi gemaakt** (29 november): het dier gaat achter de bal staan, haalt uit en geeft een duw met de kop (`nudge`); de bal deukt in, schiet weg met een paar lage stuitjes en rolt uit tot bij je voeten. |
| Verstoppertje | Het dier wordt onzichtbaar en verschijnt met een sprongetje naast het ding; de hint is een stofwolkje met een vraagteken | Echt erheen lopen en erachter wegduiken, een staartje of oor dat uitsteekt, het ding dat wiebelt of giechelt | **Mooi gemaakt** (29 november): in het donker hoor je het dier wegrennen; als hint floept het even achter zijn schuilplek vandaan en kijkt je aan (`peekaboo`, met een knipoog) terwijl het ding opveert; gevonden springt het er met een boog achter vandaan (`playLeap`). **Bewust niet:** zichtbaar erheen lopen of een oor dat steeds uitsteekt: dan zie je meteen waar het zit en is het spelletje geen zoeken meer. |
| Borstelen en kriebelen | Het dier kijkt je aan en wiegt mee; er komen lichte stofwolkjes en hartjes | Een borstel in je hand, haren die wegvliegen, een glans over de vacht, rollen op de rug bij het kriebelen | **Mooi gemaakt** (29 november): je eigen hand in beeld met de borstel onder een rode band, of met een roze kriebelveer; hij volgt je vinger. Plukjes haar in de kleur van de vacht vliegen weg, de vacht glimt na afloop (`shine`), en van het kriebelen rolt het dier op zijn rug en trappelt (`tickled`). |
| Ritme | Het dier doet per tel zijn kunstje (stampen, klappen, knikken, brullen) en er stijgt een zwart nootje op (`NOTE` in `animalplay.ts`) | Een stofwolkje of golfje per tel, de kop mee op de maat, een gekleurd nootje dat danst, een trommel in de wereld in plaats van alleen de knop | **Mooi gemaakt** (29 november): een trommel in de wereld (rood met gouden randen, touwtjes en twee stokken) die je ook zelf kunt aantikken: het vel deukt in en de stokken slaan om en om. Per tel stof bij de poten (of spatten in het water), een gekleurd nootje dat naast het dier danst, en de kop, poten en staart doen mee met stampen, klappen, knikken, brullen en huilen. |
| Naar je toe komen | Het dier loopt naar de tegel voor je en draait naar je toe | Aan komen huppelen, snuffelen aan je hand | **Mooi gemaakt** (29 november): het dier komt aangehuppeld (de clip `Happy`, wat vlotter dan lopen), blijft met zijn neus een halve stap van je af (een groot dier dus verder weg) en snuffelt aan je uitgestoken hand voor het spelletje begint. |

## 3. Bewegingen van gasten

Twaalf houdingen in `posePoke()` in `people.ts` als je een gast aantikt in de loopstand: dansen, springen, pirouette, lachen, high five, klappen, buigen, met twee handen zwaaien, selfie, duim omhoog, spierballen en kletsen. Het zijn alleen draaiingen van armen, benen, hoofd en lijf.

**Sinds de ronde 'mooier maken' (29 november):** alle twaalf zijn opnieuw gemaakt als een klein toneelstukje met een aanloop, het moment zelf en een uitloop. De armen buigen nu bij de elleboog: tijdens een houding is de arm een bovenarm met een losse onderarm (`UPPER_GEO`, `FORE_GEO` en `armTo()` in `people.ts`), daarna weer de gewone arm. Wat een gast al vasthoudt (een ijsje, een ballon) gaat mee met zijn hand. In een rolstoel of achter een kinderwagen doen alleen de armen en het hoofd mee.

| Houding | Wat mooier kon | Stand |
|---|---|---|
| Selfie | Een telefoontje in de hand en een flits | **Mooi gemaakt** (29 november): een telefoon in een rood hoesje gaat omhoog, de gast leunt ernaartoe met de andere hand in de zij, er is een witte flits, en daarna bekijkt hij knikkend de foto. |
| High five | Een klap-sterretje op het moment van de klap | **Mooi gemaakt** (29 november): uithalen van ver achter, een gele ster op het moment van de klap, en een sprongetje met een gebalde vuist erna. |
| Dansen | Voeten die echt stappen, heupen, af en toe een draai | **Mooi gemaakt** (29 november): drie stukjes: stappen met wiegende heupen en pompende armen, een hele draai met de armen omhoog, en een discopasje dat eindigt met de armen wijd. |
| Kletsen | Een praatwolkje met een plaatje van waar hij het over heeft | **Mooi gemaakt** (29 november): handen die om en om iets uitleggen, knikken en halverwege de schouders ophalen; erboven een praatwolkje met een plaatje (zijn lievelingsdier, een ijsje of de zon) en het zinnetje eronder (`.float.talk` in `style.css`). |
| Duim omhoog en spierballen | Nu bijna hetzelfde als zwaaien: een eigen handvorm | **Mooi gemaakt** (29 november): een echte duim op de vuist, met een duwtje naar voren en daarna de tweede duim erbij. Bij spierballen de armen opzij met de vuisten omhoog en een spierbal die twee keer opzwelt, terwijl hij trots naar links en rechts kijkt. |
| Springen, pirouette, lachen, klappen, buigen en zwaaien | Stonden niet apart in de lijst | **Mooi gemaakt** (29 november): een stersprong en daarna een sprong met de knieen omhoog; een pirouette met de armen tegen de borst die eindigt op een been; een buiklach met een klap op de knie; klappen met de handen echt tegen elkaar; een zwierige buiging met een arm voor de buik en een voet naar achteren; zwaaien met wuivende onderarmen. |

## 4. De loopstand zelf

| Wat | Waar | Hoe het er nu uitziet | Wat mooier kan |
|---|---|---|---|
| Naar de wc | `walkToilet()` en `walkFade()` in `game.ts` | Je glijdt naar de muur, het beeld wordt donker, je hoort plassen en doortrekken, en je staat weer buiten | Een deur die openzwaait en achter je dichtgaat, een lampje binnen, de deur die weer opengaat |
| Op een bankje zitten | `walkBench()` in `game.ts` | Alleen je ogen zakken naar zithoogte | Je eigen knieen en voeten in beeld, wiebelende benen, achteroverleunen |
| Muntje in de fontein | `walkWish()` in `game.ts` | Een zwevend plaatje van een munt, een plons en het pof-wolkje | Een echt muntje dat een boog maakt, een plons met kringen in het water |
| Aan bloemen ruiken | `walkSmell()` in `game.ts` | Een hartje en een woord | Vooroverbuigen (het beeld zakt), vlindertjes of bloemblaadjes |
| Weggooien in de prullenbak | `walkToss()` in `game.ts` | Wat je vasthoudt verdwijnt, met een sterretje | Het ding dat een boog maakt en in de bak valt, de klep die wipt |
| Een verblijf in door de poort | `walkGround()` in `game.ts` | Je loopt dwars door de dichte poort heen | Een poort die voor je openzwaait en achter je dichtvalt |
| Door de dieren heen | `walkGround()` in `game.ts` | Een dier houdt je niet tegen: je kunt er dwars doorheen lopen en kijkt dan van binnen tegen het model aan | Dieren die opzij stappen, of je die er zacht omheen glijdt |

## 5. Tekeningen (2D)

| Wat | Waar | Wat mooier kan |
|---|---|---|
| De balk onderin bij het spelen: titel, sterren, touwbalk, borstelmeter, trommelknop | `animalplay.css` en `draw()` in `animalplay.ts` | Dezelfde stijl als de knoppen van het spel, een eigen plaatje per spelletje, zachtere animaties |
| Veertien tekeningetjes voor de bewegingen bij nadoen (springen, draaien, buigen, ...) | `MOVE_SVG` in `animalplay.ts` | Echte plaatjes in de stijl van `icons.ts`, of een klein dier dat de beweging voordoet |
| De zes nieuwe puzzeltjes: het ijsje en de bakken, de kaartjes, het afval en de drie afvalbakken, de warmtelamp en het ijsblok, het aquarium met waterplanten | `minigame.ts` (`coneHtml`, `ticketSvg`, `WASTE_SVG`, `binSvg`, `WEED_SVG`) en `minigame.css` | Het afval en de bakken met meer vorm, vissen die echt zwemmen en bochten maken, een hapje uit het ijsje |
| De hekspelletjes die elke keer anders zijn | `fixgame.ts` | Staat er goed voor; hooguit het net dat nog wat hoekig doorhangt |

## 6. Eerder gemodelleerd (27 november), ter herinnering

De voeremmer aan het glas van het aquarium, het klimkasteel, de negen toestellen van de grote speeltuin en het naambord boven de ingang. De speeltoestellen en attracties hebben op 29 november in een andere ronde al een laagje detail gekregen (zie 'Een laagje detail over de attracties en de speeltuin' in `BOUWPLAN.md`); de voeremmer en het naambord nog niet.

## 7. Gereedschap in je handen in de loopstand (29 november, later op de dag)

Alles staat in `walktool.ts` (de modellen en het bewegen) en `tooluse.ts` (de getallen). Het gereedschap hangt aan de loopcamera en wordt altijd vooraan getekend.

| Wat | Waar | Hoe het er nu uitziet | Wat mooier kan |
|---|---|---|---|
| Bezem | `makeBroom()` en `poseBroom()` | Een houten steel met een metalen kraag, een rood blok en strogele haren die onderaan uitlopen, met donkere groeven. Twee vlakke halen van rechts naar links | De haren buigen mee met de haal, een bezem die schuin staat in rust, stof dat aan de haren blijft hangen, het poepje dat zichtbaar voor de borstel uit rolt |
| Prikker | `makePicker()` en `posePicker()` | Een stok met een groen handvat, een metalen punt en een rondje erboven. Het afval hangt als een stijve kopie aan de punt | Een knijper die open en dicht gaat, afval dat bungelt, een vuilniszak aan je riem waar het echt in valt |
| Voeremmer | `makeBucket()` en `poseBucket()` | Een blauwe emmer met een witte rand, twee lichte banden, een hengsel met een houten greep en zes stukjes voer erin. Hij kantelt opzij en het voer valt als losse stukjes in een boog in de bak | Een schep in plaats van de hele emmer omkeren, voer dat over de rand glijdt, korrels in plaats van hele balen hooi, de emmer die lichter wordt (minder zwaaien) |
| Tuinslang | `makeHose()` en `poseHose()`; de straal in `CareFx.spray` | Een gele spuitkop met een rode ring en een groen handvat, en een slang die recht omlaag uit beeld hangt. De straal is een rij losse bolletjes | Een slang die over de grond achter je aan sleept, een echte straal met een nevel en een regenboogje, druppels die van het dier af lopen, een knijper die je indrukt |
| Je handen | `fist()` in `walktool.ts` (en `FIST_GEO` in `walkhand.ts`) | Vierkante blokjes in huidskleur om de steel, zonder vingers, duim of arm | Een echte hand met een duim, een mouw of onderarm die uit de hoek van het beeld komt, dezelfde hand als bij wat je van een kraam vasthoudt |
| Vanzelf erheen lopen | `approach()` in `walkmode.ts` | Je glijdt in een rechte lijn naar het ding en je hoofd knikt met de stapjes mee | Een klein bukje als je begint te werken, en uitkomen op een plek waar geen dier tussen jou en het ding staat |
