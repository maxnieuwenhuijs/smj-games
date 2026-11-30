// Rust in de berichten. Kinderen raken de draad kwijt als de figuren achter elkaar door praten. Daarom houdt het spel
// bij hoe druk het net was (de drukte) en hangt daar alles van af: hoe lang het stil blijft voor het volgende
// bericht, of een nieuwtje nog gezegd wordt of stil naar het meldingenvenster gaat, en of er uit zichzelf iets
// gemeld mag worden. Hoe meer er net gezegd is, hoe langer de pauzes.
// Hier staan alleen de regels en de rekensommen: geen DOM en geen Three.js.

/**
 * Hoe zwaar een bericht weegt:
 * - `soon`: hoort bij iets wat nu op het scherm gebeurt (een kaartje, het begin van het feest). Gaat voor de rest.
 * - `must`: uitleg die je maar één keer hoort, of het volgende doel. Wacht zijn beurt af, maar valt nooit weg.
 * - `news`: leuk om te weten (een jong geboren, een nieuw seizoen). Wacht het te lang, dan gaat het stil naar het venster.
 * - `extra`: een praatje dat er niet toe doet. Alleen als het rustig is.
 */
export type Weight = 'soon' | 'must' | 'news' | 'extra';
export const WEIGHTS: Weight[] = ['soon', 'must', 'news', 'extra'];

export const CALM = {
  /** De drukte zakt met één bericht per zoveel tellen. */
  fade: 30,
  /** De adempauze na een bericht, voor het volgende uit de rij mag: [vast, erbij per bericht drukte, hoogstens]. */
  pause: { soon: [1.5, 0, 1.5], must: [3, 2, 10], news: [6, 6, 30], extra: [10, 10, 45] } as Record<Weight, [number, number, number]>,
  /** Zoveel tellen mag een bericht in de rij wachten; daarna gaat het stil naar het meldingenvenster. */
  keep: { soon: Infinity, must: Infinity, news: 90, extra: 45 } as Record<Weight, number>,
  /** Staat er meer dan dit in de rij, dan gaan de praatjes en daarna de nieuwtjes stil naar het venster. */
  queue: 4,
  /** Bij deze drukte of meer meldt niemand iets uit zichzelf ("de gasten hebben honger"), tenzij het dringend is. */
  alertBelow: 2,
  /** Per bericht drukte zit er zoveel tellen meer tussen twee meldingen uit zichzelf. */
  alertStretch: 20,
  /** Een nieuwe gebeurtenis (een kaartje met een vraag) wacht zolang de drukte hier niet onder zit. */
  eventBelow: 1.5,
  /** Zoveel tellen later kijkt het spel opnieuw of de gebeurtenis nu wel kan. */
  eventRetry: 10,
  /** Precies dezelfde zin klinkt niet nog een keer binnen zoveel tellen: [vast, erbij per bericht drukte, hoogstens]. */
  same: [12, 8, 45] as [number, number, number],
};

/** Hoe zwaar een zin telt voor de drukte: een lange zin telt zwaarder dan een korte. */
export const sizeOf = (text: string): number => Math.max(0.6, Math.min(1.6, text.length / 60));

/** Zo lang moet het stil zijn voor een bericht van dit gewicht mag, bij deze drukte. */
export function pauseFor(weight: Weight, busy: number): number {
  const [base, step, most] = CALM.pause[weight];
  return Math.min(most, base + step * busy);
}

/** Zo lang hoeft precies dezelfde zin niet nog een keer te klinken, bij deze drukte. */
export const sameGap = (busy: number): number => Math.min(CALM.same[2], CALM.same[0] + CALM.same[1] * busy);

/** De wachttijd tot de volgende melding uit zichzelf: de gewone wachttijd, en langer naarmate het drukker was. */
export const alertGap = (base: number, busy: number): number => base + CALM.alertStretch * busy;

interface Waiting<T> {
  item: T;
  weight: Weight;
  since: number;
}

/** De rij met berichten die nog gezegd moeten worden, en de drukte van het laatste poosje. */
export class Calm<T> {
  private queue: Waiting<T>[] = [];
  private load = 0;
  private loadAt = 0;
  private now = 0;
  /** Sinds wanneer het stil is; null zolang er iemand praat. */
  private silentAt: number | null = -Infinity;
  /** Wanneer elke zin het laatst klonk (zie `echo`). */
  private heard = new Map<string, number>();

  get length(): number {
    return this.queue.length;
  }

  /** De drukte op dit moment: ongeveer het aantal berichten van het laatste halve minuutje. */
  busy(now: number): number {
    return Math.max(0, this.load - Math.max(0, now - this.loadAt) / CALM.fade);
  }

  /** Er wordt nu iets gezegd: de drukte gaat omhoog, en de stilte begint opnieuw te tellen als de zin uit is. */
  spoke(now: number, size = 1, text?: string): void {
    this.load = this.busy(now) + size;
    this.loadAt = now;
    this.now = Math.max(this.now, now);
    this.silentAt = null;
    if (text === undefined) return;
    this.heard.set(text, now);
    // het lijstje blijft klein: wat lang geleden klonk, mag eruit
    if (this.heard.size > 60) for (const [old, at] of this.heard) if (now - at > CALM.same[2]) this.heard.delete(old);
  }

  /**
   * Klonk precies deze zin net nog? Dan hoeft hij niet nog een keer: vier dieren achter elkaar terug in hun hok is
   * één keer "weer veilig thuis", niet vier keer. Hoe drukker het was, hoe langer dat geldt.
   */
  echo(text: string, now: number): boolean {
    const at = this.heard.get(text);
    return at !== undefined && now - at < sameGap(this.busy(now));
  }

  /** Achteraan in de rij. */
  push(item: T, weight: Weight = 'must'): void {
    this.queue.push({ item, weight, since: this.now });
  }

  /** Vooraan: dit hoort bij iets wat nu gebeurt. */
  unshift(item: T): void {
    this.queue.unshift({ item, weight: 'soon', since: this.now });
  }

  has(match: (item: T) => boolean): boolean {
    return this.queue.some(w => match(w.item));
  }

  /** Haalt berichten uit de rij die niet meer hoeven (ze gaan ook niet naar het venster). */
  drop(match: (item: T) => boolean): void {
    this.queue = this.queue.filter(w => !match(w.item));
  }

  clear(): void {
    this.queue = [];
  }

  /** Is het lang genoeg stil geweest voor een bericht van dit gewicht? */
  rested(weight: Weight, now: number): boolean {
    return this.silentAt !== null && now - this.silentAt >= pauseFor(weight, this.busy(now));
  }

  /**
   * Eén keer per beeldje: wat mag er nu gezegd worden, en wat heeft te lang gewacht? `speaking`: er praat nu iemand.
   * `hold`: de rij staat even stil (bij het feestje van een gehaald level), er verloopt dan ook niets.
   * Het zwaarste gewicht gaat voor; daarbinnen wie het eerst kwam. Wat in `missed` staat is niet gezegd en hoort
   * stil in het meldingenvenster.
   */
  next(now: number, speaking: boolean, hold = false): { say: T | null; missed: T[] } {
    this.now = Math.max(this.now, now);
    if (speaking) this.silentAt = null;
    else if (this.silentAt === null) this.silentAt = now;
    const missed: T[] = [];
    if (hold) return { say: null, missed };
    const out = (i: number): void => void missed.push(this.queue.splice(i, 1)[0].item);
    for (let i = this.queue.length - 1; i >= 0; i--) if (now - this.queue[i].since > CALM.keep[this.queue[i].weight]) out(i);
    missed.reverse();
    while (this.queue.length > CALM.queue) {
      const extra = this.queue.findIndex(w => w.weight === 'extra');
      const i = extra >= 0 ? extra : this.queue.findIndex(w => w.weight === 'news');
      if (i < 0) break;
      out(i);
    }
    for (const weight of WEIGHTS) {
      const i = this.queue.findIndex(w => w.weight === weight);
      if (i < 0) continue;
      // wie aan de beurt is, wacht op zijn eigen stilte: iets lichters dringt niet voor
      if (!this.rested(weight, now)) break;
      return { say: this.queue.splice(i, 1)[0].item, missed };
    }
    return { say: null, missed };
  }
}
