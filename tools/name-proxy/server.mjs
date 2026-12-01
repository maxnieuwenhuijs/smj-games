// Hetzelfde namenservertje als worker.js, maar dan als gewoon Node-programma op de eigen server (naast
// zoo.smj.games, achter nginx op /namen). Het gebruikt worker.js zelf, zodat de regels op één plek staan: alleen
// de vaste zinnen, hooguit 14 letters, alleen het spel zelf mag het aanroepen, en de dagelijkse rem.
//
// Wat hier anders is dan bij Cloudflare:
// - De sleutel staat in een bestand op de server: NAME_KEY_FILE als dat is ingesteld, anders .env naast dit bestand
//   (/var/www/smj-zoo-namen/.env, niet van buitenaf te zien) en anders /var/www/.env. Daarin mag
//   `ELEVENLABS_API_KEY=...` staan, of alleen de sleutel op een regel.
// - Wat al eens is ingesproken, komt als mp3 in een map (NAME_CACHE, standaard ./cache naast dit bestand) en kost
//   daarna niets meer.
// - De dagelijkse rem houdt bij welke namen er vandaag gemaakt zijn, in dezelfde map.
//
// Starten: node server.mjs (luistert alleen op 127.0.0.1, poort NAME_PORT, standaard 4190).
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from './worker.js';

const here = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.NAME_PORT ?? 4190);
const KEY_FILES = process.env.NAME_KEY_FILE ? [process.env.NAME_KEY_FILE] : [join(here, '.env'), '/var/www/.env'];
const CACHE = process.env.NAME_CACHE ?? join(here, 'cache');
/** Groter dan dit is nooit een echte vraag van het spel. */
const MAX_BODY = 1024;

/**
 * De sleutel uit het eerste bestand dat er een heeft: `ELEVENLABS_API_KEY=...` of alleen de sleutel. Elke keer vers,
 * zodat een nieuwe sleutel meteen werkt.
 */
async function apiKey() {
  for (const file of KEY_FILES) {
    try {
      const text = await readFile(file, 'utf8');
      const named = /^\s*ELEVENLABS_API_KEY\s*=\s*(.+)$/m.exec(text)?.[1];
      const bare = text.split(/\r?\n/).map(l => l.trim()).find(l => l && !l.startsWith('#') && !l.includes('='));
      const key = (named ?? bare ?? '').trim().replace(/^["']|["']$/g, '');
      if (key) return key;
    } catch {
      /* dit bestand is er niet: het volgende */
    }
  }
  return '';
}

const fileOf = key => join(CACHE, createHash('sha256').update(key).digest('hex').slice(0, 32));

// wat worker.js bij Cloudflare in de cache zet, komt hier als bestand in de map
globalThis.caches = {
  default: {
    async match(request) {
      try {
        const audio = await readFile(`${fileOf(request.url)}.mp3`);
        return new Response(audio, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000' } });
      } catch {
        return undefined;
      }
    },
    async put(request, response) {
      await mkdir(CACHE, { recursive: true });
      await writeFile(`${fileOf(request.url)}.mp3`, Buffer.from(await response.arrayBuffer()));
    },
  },
};

// de dagelijkse rem: een klein lijstje per dag, net als de KV-opslag bij Cloudflare
const NAMES = {
  async get(key) {
    try {
      return await readFile(`${fileOf(key)}.json`, 'utf8');
    } catch {
      return null;
    }
  },
  async put(key, value) {
    await mkdir(CACHE, { recursive: true });
    await writeFile(`${fileOf(key)}.json`, value);
  },
};

createServer(async (req, res) => {
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY) {
        res.writeHead(413).end('te groot');
        return;
      }
      chunks.push(chunk);
    }
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
    const body = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS' ? undefined : Buffer.concat(chunks);
    const request = new Request(`http://localhost${req.url}`, { method: req.method, headers, body });
    const waits = [];
    const answer = await worker.fetch(request, { ELEVENLABS_API_KEY: await apiKey(), NAMES }, { waitUntil: p => waits.push(p) });
    res.writeHead(answer.status, Object.fromEntries(answer.headers));
    res.end(Buffer.from(await answer.arrayBuffer()));
    await Promise.allSettled(waits);
  } catch {
    if (!res.headersSent) res.writeHead(500);
    res.end('er ging iets mis');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`namenservertje luistert op 127.0.0.1:${PORT}`));
