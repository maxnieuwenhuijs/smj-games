# Namen laten inspreken zonder de sleutel in het spel

Het spel draait helemaal in de browser; daar kan geen geheim in zitten. Dit mapje bevat een klein servertje dat de ElevenLabs-sleutel als geheim bewaart en alleen de vaste zinnen met een naam inspreekt. Het spel vraagt daar de opnames op voor een naam die nog niet in het lijstje staat, en bewaart ze op het apparaat. Het adres staat in `games/zoo/public/config.json` bij `nameProxy`.

Het servertje kan op twee plekken draaien. De regels staan in `worker.js` en gelden voor allebei.

## Op de eigen server (zo draait het nu)

`server.mjs` draait `worker.js` als gewoon Node-programma, in pm2 als `smj-zoo-namen` op `127.0.0.1:4190`. nginx stuurt `https://zoo.smj.games/namen` daarheen (een `location = /namen` in `/etc/nginx/sites-enabled/zoo.smj.games`).

- **De sleutel** staat op de server in `/var/www/smj-zoo-namen/.env` (niet van buitenaf te zien; is dat er niet, dan `/var/www/.env`), als `ELEVENLABS_API_KEY=...` of alleen de sleutel op een regel. Een ElevenLabs-sleutel is 51 tekens en begint met `sk_`. Het programma leest het bestand bij elke vraag opnieuw, dus een nieuwe sleutel werkt meteen.
- **Wat al is ingesproken** staat als mp3 in `/var/lib/smj-zoo-namen` en kost daarna niets meer. Daar staat ook de dagelijkse rem (hooguit 40 nieuwe namen per dag).
- **Bijwerken** (na een wijziging in `worker.js`, `lines.js` of `server.mjs`), vanuit de hoofdmap van de repo:

```powershell
powershell -ExecutionPolicy Bypass -File tools/name-proxy/zet-op-server.ps1
```

## Of bij Cloudflare

Je hebt een (gratis) Cloudflare-account nodig. In deze map:

```powershell
npx wrangler login
```

```powershell
npx wrangler secret put ELEVENLABS_API_KEY
```

```powershell
npx wrangler deploy
```

De laatste regel print een adres, bijvoorbeeld `https://smj-zoo-namen.<jouw-naam>.workers.dev`. Zet dat adres in `games/zoo/public/config.json` bij `nameProxy` en push. Daarna werkt elke naam op de live site.

Maak het liefst een aparte ElevenLabs-sleutel voor dit servertje, met een limiet.

## Beveiliging

- Alleen de vaste zinnen met een naam (`lines.js`), met de vaste stemmen. Vrije tekst kan niet.
- Een naam is hooguit 14 letters.
- Alleen het spel op `zoo.smj.games` en `maxnieuwenhuijs.github.io` (en `localhost:5173`) mag het vanuit een browser aanroepen. Wie het adres kent, kan het met een eigen programma toch aanroepen; daarom is er de dagelijkse rem.
- Dezelfde naam wordt bewaard en kost maar één keer tegoed (ongeveer 300 tekens per naam).
- Dagelijkse rem: zie `wrangler.toml` (hooguit 40 nieuwe namen per dag, als je de KV-opslag koppelt).

De naam van de speler gaat naar dit servertje en naar ElevenLabs om te worden ingesproken, verder nergens heen.

## Als de zinnen of stemmen veranderen

```powershell
node tools/name-proxy/make-lines.mjs
```

en daarna opnieuw `npx wrangler deploy`.
