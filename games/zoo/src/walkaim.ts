// Het plaatje naast het mikpunt in de loopstand: wat een tik (of Spatie) nu doet op wat je aankijkt. Kan het niet,
// dan is het plaatje grijs en staat de reden er klein bij (een maantje, een klokje, zzz). Met een muis komt er ook
// een plaatje naast de muis als die op iets anders staat dan het mikpunt: een klik doet dan dat. Niets te doen: geen
// plaatje. De regels staan in walkact.ts; wat een tik op iets doet, weet het spel (zie WalkHost.act in walkmode.ts).
import { icon } from './icons';
import { WHY_ICON, actKey, type WalkAct } from './walkact';
import type { WalkTarget } from './walkmode';

/** Wat het plaatje van de loopstand nodig heeft. */
export interface AimHost {
  /** Wat een tik op dit ding nu doet (null: niets). */
  act(target: WalkTarget): WalkAct | null;
  /** Wat er op het scherm onder (x, y) staat, net als bij een tik (null: niets). */
  under(x: number, y: number): WalkTarget | null;
}

/** Zo vaak (in beeldjes) wordt opnieuw gevraagd wat een tik doet: een dier kan intussen wakker worden of willen spelen. */
const ASK_EVERY = 6;
/** Zo lang (tellen) na de laatste beweging van de muis telt hij nog mee: een muis die stil ligt, zit niet in de weg. */
const MOUSE_IDLE = 4;
/** Het plaatje naast de muis: zoveel pixels rechts onder de punt. */
const MOUSE_OFF = 18;

/** Een praatwolkje: een tik op een gast en hij doet iets voor je, of zegt hoi. */
const TALK =
  '<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M9 8 H39 Q45 8 45 14 V29 Q45 35 39 35 H24 L13 44 L15 35 H9 Q3 35 3 29 V14 Q3 8 9 8Z" fill="#4a90e2" stroke="#2f6fb8" stroke-width="2.5" stroke-linejoin="round"/>' +
  '<circle cx="14.5" cy="21.5" r="3.6" fill="#fff"/><circle cx="24" cy="21.5" r="3.6" fill="#fff"/><circle cx="33.5" cy="21.5" r="3.6" fill="#fff"/></svg>';

/** Het plaatje als HTML: de actie, en als het niet kan de reden in een rondje rechtsonder. */
export function actHtml(a: WalkAct): string {
  const pic = a.pic === 'talk' ? TALK : icon(a.pic);
  return a.why ? `${pic}<span class="why ${a.why}">${icon(WHY_ICON[a.why])}</span>` : pic;
}

/** Eén rond plaatje op het scherm. */
class Badge {
  readonly el = document.createElement('div');
  private key = '';

  constructor(id: string) {
    this.el.id = id;
    this.el.className = 'walkact';
    this.el.hidden = true;
    this.el.setAttribute('aria-hidden', 'true');
  }

  /** Laat dit zien (null: weg). Een ander plaatje komt er met een klein sprongetje in, zodat je het ziet veranderen. */
  show(a: WalkAct | null): void {
    const key = actKey(a);
    if (key === this.key) return;
    const was = this.key.split('|')[0];
    this.key = key;
    this.el.hidden = !a;
    if (!a) return;
    this.el.innerHTML = actHtml(a);
    this.el.classList.toggle('no', !!a.why);
    // alleen een sprongetje als het een ander ding is (niet als alleen het klokje erbij komt of weggaat)
    if (was !== a.pic) {
      this.el.classList.remove('pop');
      void this.el.offsetWidth;
      this.el.classList.add('pop');
    }
  }
}

export class WalkAim {
  /** Naast het mikpunt (in het midden van het scherm), en naast de muis. */
  private aim = new Badge('walkact');
  private hover = new Badge('walkhover');
  private age = ASK_EVERY;
  private seenFor: WalkTarget | null = null;
  /** Waar de muis is (null: niet boven het beeld, of geen muis), en wanneer hij voor het laatst bewoog. */
  private mouseAt: [number, number] | null = null;
  private mouseT = 0;

  constructor(ui: HTMLElement, private host: AimHost) {
    ui.append(this.aim.el, this.hover.el);
  }

  /** De muis beweegt over het beeld (null: hij ging eraf, of je sleept om rond te kijken). */
  mouse(x: number | null, y = 0): void {
    this.mouseAt = x === null ? null : [x, y];
    this.mouseT = performance.now();
    if (x === null) this.hover.show(null);
  }

  /** Elk beeldje: `seen` is wat je met het mikpunt aankijkt. Om de paar beeldjes wordt gevraagd wat een tik doet. */
  update(seen: WalkTarget | null): void {
    if (seen !== this.seenFor) this.age = ASK_EVERY;
    if (++this.age < ASK_EVERY) return this.follow();
    this.age = 0;
    this.seenFor = seen;
    // het rijtje om iets te kiezen bij een kraam staat open: dan is dat rijtje aan de beurt
    if (document.querySelector('#walkpick:not([hidden])')) {
      this.aim.show(null);
      this.hover.show(null);
      return;
    }
    this.aim.show(seen ? this.host.act(seen) : null);
    // de muis staat op iets anders dan het mikpunt: een klik doet dan dat
    const m = this.mouseAt && performance.now() - this.mouseT < MOUSE_IDLE * 1000 ? this.mouseAt : null;
    const under = m ? this.host.under(m[0], m[1]) : null;
    this.hover.show(under && under !== seen ? this.host.act(under) : null);
    this.follow();
  }

  /** Het plaatje bij de muis gaat mee met de muis. */
  private follow(): void {
    if (this.hover.el.hidden || !this.mouseAt) return;
    this.hover.el.style.transform = `translate(${this.mouseAt[0] + MOUSE_OFF}px, ${this.mouseAt[1] + MOUSE_OFF}px)`;
  }

  /** Geen plaatjes (uit de loopstand, of onderweg naar beneden of boven). */
  hide(): void {
    this.aim.show(null);
    this.hover.show(null);
    this.seenFor = null;
    this.age = ASK_EVERY;
  }
}
