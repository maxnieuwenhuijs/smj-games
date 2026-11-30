// Welke palen met een slinger (vlaggetjes of lampjes) aan elkaar vastzitten. Zonder Three.js, zodat het spel (licht
// in de nacht) en het beeld (de slingers zelf) hetzelfde rekenen.

/**
 * `reach`: zo ver (in tegels, ook schuin) mag een slinger hangen. `glowEvery`: om de zoveel tegels geeft een snoer
 * met lampjes 's nachts licht, met straal `glowR`.
 */
export const STRINGS = { reach: 8, glowEvery: 1.5, glowR: 1.6 };

export interface StringPole {
  x: number;
  y: number;
  kind: string;
}

/**
 * De slingers: palen van dezelfde soort, de kortste stukken eerst. Een paal heeft hooguit twee slingers (er loopt
 * een snoer doorheen, van paal naar paal) en er komen geen rondjes, dus palen op een rij of in een bocht worden één
 * lang snoer. Geeft paren van nummers in `poles`.
 */
export function stringLinks(poles: StringPole[], reach = STRINGS.reach): [number, number][] {
  const pairs: { a: number; b: number; d: number }[] = [];
  for (let a = 0; a < poles.length; a++)
    for (let b = a + 1; b < poles.length; b++) {
      if (poles[a].kind !== poles[b].kind) continue;
      const d = Math.hypot(poles[a].x - poles[b].x, poles[a].y - poles[b].y);
      if (d > 0.01 && d <= reach + 1e-6) pairs.push({ a, b, d });
    }
  // bij even lang: eerst recht (dat ziet er netter uit), dan op volgorde
  pairs.sort((p, q) => p.d - q.d || p.a - q.a || p.b - q.b);
  const group = poles.map((_, i) => i), links = poles.map(() => 0);
  const root = (i: number): number => (group[i] === i ? i : (group[i] = root(group[i])));
  const out: [number, number][] = [];
  for (const { a, b } of pairs) {
    if (links[a] >= 2 || links[b] >= 2) continue;
    const ra = root(a), rb = root(b);
    if (ra === rb) continue;
    group[ra] = rb;
    links[a]++;
    links[b]++;
    out.push([a, b]);
  }
  return out;
}

/** De plekjes langs een snoer waar 's nachts licht valt (niet op de palen zelf: die geven al licht). */
export function glowSpots(ax: number, ay: number, bx: number, by: number, every = STRINGS.glowEvery): [number, number][] {
  const n = Math.floor(Math.hypot(bx - ax, by - ay) / every);
  return Array.from({ length: n }, (_, i) => {
    const s = (i + 1) / (n + 1);
    return [ax + (bx - ax) * s, ay + (by - ay) * s] as [number, number];
  });
}
