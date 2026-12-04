// Spelen met een dier in de loopstand: een spelletje in het echte verblijf, met het echte dier. Snoepjes vangen,
// gooien en halen, touwtrekken, nadoen, borstelen, een ritme en verstoppertje (welk dier wat kent: playplan.ts).
// De bal, de stok, het touw en de trommel staan in de wereld (de modellen: playtoys.ts), je eigen hand zie je
// rechtsonder in beeld (playhand.ts), en onderin staat een kleine balk met wat je moet doen, de sterren en de knoppen.
// Het spel (game.ts) start een spelletje en geeft door wat er nodig is (zie PlayHost).
import './animalplay.css';
import * as THREE from 'three';
import { t } from '@smj/shared';
import { NUDGE_AT, PICK_AT, type Animal, type AnimalWorld } from './animal';
import { bell, hush, sfx, tom, type Voice } from './audio';
import type { SpeciesId } from './data';
import { H, W, tileXY } from './grid';
import { icon } from './icons';
import { MODEL_SCALE, speciesIcon } from './models';
import { PlayHand } from './playhand';
import { gameIcon, moveIcon, rubIcon } from './playicons';
import { TOSS, planToss, ropeAt, spring, tossAt, type Spot, type Toss, type TossStyle } from './playmotion';
import { BEAT, BRUSH, PLAY_OF, PLAY_ROUNDS, SIMON, beatCount, beatGap, beatJudge, brushAfter, hideSpot, movesOf, simonRow, tugAfter, type PlayKind, type PlayMove } from './playplan';
import { DRUM, Rope, TOY_REST, makeDrum, makeKnot, makeRibbon, makeToss, type Drum, type TossKind } from './playtoys';
import { starColor } from './poof';
import { toWorldX, toWorldZ } from './view';
import { WALK, ahead, rightOf } from './walk';

/** Wat een spelletje van het spel nodig heeft. */
export interface PlayHost {
  scene: THREE.Scene;
  world: AnimalWorld;
  /** De camera van de loopstand: daar hangt je hand aan (de bal, het touw, de borstel). */
  eye: THREE.PerspectiveCamera;
  /** Waar de speler staat en waar hij naar kijkt (rasterpunt en richting). */
  walker(): [gx: number, gy: number, yaw: number];
  /** Rondkijken: slepen draait je hoofd (alleen bij spelletjes waarbij slepen niets anders doet). */
  turn(dx: number, dy: number): void;
  toScreen(gx: number, gy: number, h: number): { x: number; y: number };
  groundPoint(x: number, y: number): { gx: number; gy: number } | null;
  /** Het pof-wolkje met sterretjes; `color`: de kleur van de sterretjes (zie starColor). */
  poof(gx: number, gy: number, h: number, size?: number, color?: number): void;
  dust(gx: number, gy: number, n: number, size: number, color: number): void;
  /** Iets komt neer of zet af op deze plek: stof in de kleur van de grond, of spatten als het water is. */
  puff(gx: number, gy: number, n: number, size: number): void;
  /** Het water op deze plek: null op het land, anders hoe hoog het staat (in een bak van glas hoog). */
  water(gx: number, gy: number): number | null;
  /** Een rond schaduwvlekje onder iets dat door de lucht gaat (de bal); elk beeldje opnieuw. */
  shadow(gx: number, gy: number, up: number, size: number): void;
  /** Het ding op deze tegel (een voerbak, slaapplek of speelgoed) veert even op. */
  bump(gx: number, gy: number): void;
  /** Een paar plukjes haar of veertjes die op deze plek wegdwarrelen. */
  tufts(gx: number, gy: number, h: number, color: number, n: number): void;
  /** Een plaatje of woordje dat even boven deze plek zweeft; `ms`: zolang blijft het staan (anders 1,2 tel). */
  float(text: string, gx: number, gy: number, h: number, cls?: string, ms?: number): void;
  /**
   * Een snoepje naar het dier gooien (het vangt hem in de lucht); zonder wachttijd, het is een spelletje. `low`: in een
   * lage boog, zodat je hem vanaf je ogen ziet gaan (en niet alleen als je omhoogkijkt).
   */
  toss(a: Animal, from: [number, number, number], low?: boolean): void;
  /** Het geluid van het dier. `cut`: alleen de eerste zoveel tellen ervan (het ritmespel), hard en zonder plek. */
  sound(a: Animal, cut?: number): void;
  /** De tegels van het verblijf waar het dier woont. */
  pen(a: Animal): number[];
  /** Plekken in het verblijf om achter te verstoppen (een slaapplek, een voerbak, een boom of steen). */
  hideSpots(a: Animal): [number, number][];
  /** Het spelletje is goed afgelopen: het dier is blij (en de speler ook). */
  won(a: Animal, kind: PlayKind): void;
  /** De uitleg wordt voorgelezen. Geeft de stem terug (of null zonder geluid), zodat je kunt wachten tot hij klaar is. */
  say(text: string): Voice | null;
}

/** Wacht tot de stem is uitgesproken (hooguit vier tellen) en doe dan `then`, als `still` dan nog klopt. Zonder stem meteen. */
function afterVoice(voice: Voice | null, still: () => boolean, then: () => void, waited = 0): void {
  if (!voice || voice.done || waited >= 4000) {
    if (still()) then();
    return;
  }
  window.setTimeout(() => afterVoice(voice, still, then, waited + 100), 100);
}

const tileCenter = (i: number): [number, number] => [tileXY(i)[0] + 0.5, tileXY(i)[1] + 0.5];
/** Van een punt in de wereld naar het raster, met de hoogte erbij. */
const toGrid = (v: THREE.Vector3): Spot => [v.x + W / 2, v.z + H / 2, v.y];
const smooth = (k: number): number => {
  const v = Math.max(0, Math.min(1, k));
  return v * v * (3 - 2 * v);
};

/**
 * Bij elke tel van het ritme, als het dier één keer roept: een groot rondje met geluidsgolfjes dat boven zijn kop
 * opploft, met een ring die uitdijt. Elke tel een andere kleur. Zo zie je elke roep, ook met het geluid uit.
 */
const NOTE_COLORS = ['#e0584f', '#4a90e2', '#f08a24', '#6cc04a', '#a06ad9', '#f06aa6'];
const call = (k: number): string => {
  const c = NOTE_COLORS[k % NOTE_COLORS.length], ink = '#3a2a1a';
  const wave = (d: string): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`;
  return (
    `<span class="pp-ring" style="border-color:${c}"></span>` +
    `<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="28" fill="#fff" stroke="${c}" stroke-width="6"/>` +
    `<circle cx="36" cy="36" r="5.5" fill="${ink}"/>` +
    wave('M44 28 Q48.5 36 44 44') + wave('M51 22 Q58 36 51 50') + wave('M28 28 Q23.5 36 28 44') + wave('M21 22 Q14 36 21 50') +
    `</svg>`
  );
};

/** Zo groot is het ding in je hand, vergeleken met in de wereld. */
const HELD: Record<TossKind, number> = { ball: 0.6, push: 0.42, stick: 0.75 };
/** Hoe lang je wacht tot het dier bij je is, voor het spelletje toch begint (tellen). */
const COME_WAIT = 6;
/** Zo lang snuffelt het dier aan je hand voor het spelletje begint. */
const GREET = 1.35;
/** Loopt de speler verder weg dan dit (tegels), dan heeft het dier geen zin meer. */
const TOO_FAR = 6.5;

/** Wat de bal of stok nu doet bij gooien en halen. */
type Ball =
  // in je hand, tot je tikt; en je hand haalt uit
  | { phase: 'hold' }
  | { phase: 'wind' }
  // door de lucht, stuiteren en uitrollen; `chase`: het dier rent erachteraan zodra hij de grond raakt
  | { phase: 'fly'; t: number; toss: Toss; hits: number; gone: number; chase: boolean; then: 'lie' | 'home' }
  // hij ligt stil (of dobbert) tot het dier erbij is
  | { phase: 'lie'; t: number; at: Spot }
  // het dier bukt en pakt hem; draagt hem naar je toe; en legt hem voor je neer
  | { phase: 'pick'; t: number; at: Spot }
  | { phase: 'carry'; t: number }
  | { phase: 'put'; t: number }
  // de grote bal: het dier draait naar je toe en haalt uit voor een duw
  | { phase: 'aim'; t: number; at: Spot; nose: Spot }
  // hij ligt voor je voeten (een ster), en springt daarna terug in je hand
  | { phase: 'home'; t: number; at: Spot }
  | { phase: 'back'; t: number; from: Spot };

const V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), AXIS = new THREE.Vector3();
/** Zo ligt een stok plat op de grond. */
const FLAT = new THREE.Quaternion();

export class AnimalPlay {
  /** Het dier waarmee nu gespeeld wordt, en welk spelletje. */
  animal: Animal | null = null;
  kind: PlayKind | null = null;
  /** Wat elk dier het laatst speelde: de volgende keer komt er een ander spelletje. */
  private lastOf = new WeakMap<Animal, PlayKind>();
  private bar: HTMLElement;
  private pad: HTMLElement;
  private stage = 'come' as 'come' | 'greet' | 'play' | 'end';
  private wait = 0;
  private clock = 0;
  private round = 0;
  private stars = 0;
  /** Je eigen hand, rechtsonder in beeld. */
  private hand = new PlayHand();
  /** Het ding dat je gooit: `root` staat op zijn plek en veert in bij het stuiteren, `mesh` draait (rollen). */
  private toy: { root: THREE.Group; mesh: THREE.Mesh; kind: TossKind } | null = null;
  private squash = 0;
  private squashSpeed = 0;
  /** Hoe groot het ding nu is (in je hand kleiner dan in de wereld). */
  private held = 1;
  private ball: Ball | null = null;
  /** Het touw, de knoop bij de bek en het lintje in het midden; hoe ver het doorhangt (een veer) en of het los is. */
  private rope: { rope: Rope; knot: THREE.Mesh; ribbon: THREE.Mesh; sag: number; sagSpeed: number; loose: number; end: THREE.Vector3; jerk: number } | null = null;
  /** De trommel in de wereld: waar hij staat, hoe ver het vel indeukt (een veer) en hoe lang elke stok al slaat. */
  private kit: { drum: Drum; at: [number, number]; dip: number; dipSpeed: number; strike: [number, number]; side: number; grown: number } | null = null;
  // touwtrekken
  private tug = 0;
  private taps = 0;
  // nadoen en ritme
  private row: number[] = [];
  private pos = 0;
  private showing = false;
  private beats = 0;
  /** Ritme: zo vaak deed het dier het voor, de hoeveelste keer voordoen dit is, en de wekker die na je laatste tik afloopt. */
  private beatN = 0;
  private showNo = 0;
  private judge = 0;
  // borstelen
  private brushed = 0;
  private rubbing = false;
  private lastRub: { x: number; y: number } | null = null;
  private lastRubAt = 0;
  // verstoppertje
  private spots: [number, number][] = [];
  private hidden = -1;
  private lastSpot = -1;
  private hintAt = 0;
  /** Tot dit moment kijkt het dier even om de hoek (de hint); daarna duikt het weer weg. */
  private peekUntil = 0;
  private drag: { x: number; y: number; moved: boolean } | null = null;

  constructor(private host: PlayHost) {
    const ui = document.getElementById('ui') ?? document.body;
    this.pad = document.createElement('div');
    this.pad.id = 'playpad';
    this.pad.hidden = true;
    this.bar = document.createElement('div');
    this.bar.id = 'playbar';
    this.bar.hidden = true;
    ui.append(this.pad, this.bar);
    this.pad.addEventListener('pointerdown', e => this.down(e));
    this.pad.addEventListener('pointermove', e => this.move(e));
    for (const ev of ['pointerup', 'pointercancel'] as const) this.pad.addEventListener(ev, e => this.up(e));
  }

  /** Is er nu een spelletje bezig? */
  get on(): boolean {
    return !!this.animal;
  }

  /** Loopt het trommelspel? Dan moet je goed kunnen luisteren: de verzorger en de andere figuren wachten even met praten. */
  get listening(): boolean {
    return !!this.animal && (this.kind === 'rhythm' || this.kind === 'simon');
  }

  /** Kan dit dier een spelletje spelen, en welk? Null: niet (ziek, in slaap, of er kan nu niets). */
  next(a: Animal): PlayKind | null {
    if (!a.canPlay) return null;
    const spots = this.host.hideSpots(a).length;
    const style = PLAY_OF[a.species as SpeciesId];
    const can = (k: PlayKind): boolean => k !== 'hide' || spots >= 2;
    const able = style.games.filter(can);
    if (!able.length) return null;
    const last = this.lastOf.get(a) ?? null;
    const other = able.filter(k => k !== last);
    const from = other.length ? other : able;
    return from[Math.floor(Math.random() * from.length)];
  }

  /** Begin een spelletje met dit dier. Geeft terug of het lukte. */
  start(a: Animal): boolean {
    const kind = this.next(a);
    if (!kind) return false;
    this.stop();
    this.lastOf.set(a, kind);
    this.animal = a;
    this.kind = kind;
    a.playing = true;
    this.round = this.stars = 0;
    this.clock = 0;
    this.stage = 'come';
    this.wait = 0;
    this.hand.attach(this.host.eye, this.host.scene);
    // het dier komt eerst naar je toe gehuppeld (bij verstoppertje en gooien hoeft dat niet)
    if (kind !== 'hide' && kind !== 'fetch') a.playGo(this.host.world, ...this.meet(a), false, true, true);
    else this.wait = COME_WAIT;
    this.pad.hidden = false;
    this.bar.hidden = false;
    this.draw(t('play.come'), '');
    return true;
  }

  /**
   * Waar het dier naartoe komt om met je te spelen: de tegel van zijn verblijf die het dichtst bij je is, maar niet
   * boven op je (sta je zelf in het verblijf, dan een stapje voor je, liefst waar je naar kijkt).
   */
  private meet(a: Animal): [number, number] {
    const [gx, gy, yaw] = this.host.walker();
    // een lang dier blijft wat verder weg staan: zijn neus komt tot een halve stap voor je, niet tot in je gezicht
    const room = Math.max(0.85, (a.info.length - a.info.back) * MODEL_SCALE + 0.5);
    let best: [number, number] = [gx, gy], score = Infinity, far: [number, number] = [gx, gy], most = -1;
    for (const i of this.host.pen(a)) {
      const [cx, cy] = tileCenter(i), d = Math.hypot(cx - gx, cy - gy);
      if (d > most) {
        most = d;
        far = [cx, cy];
      }
      if (d < room) continue;
      const front = ((cx - gx) * Math.sin(yaw) + (cy - gy) * Math.cos(yaw)) / d;
      const sc = d - front * 0.6;
      if (sc < score) {
        score = sc;
        best = [cx, cy];
      }
    }
    // is het verblijf te klein om zo ver weg te staan, dan de plek die het verst van je af is
    return score < Infinity ? best : far;
  }

  /** Stoppen (het kruisje, of de speler loopt weg): alles opruimen en het dier gaat weer zijn eigen gang. */
  stop(): void {
    const a = this.animal;
    if (a) a.playDone();
    this.animal = null;
    this.kind = null;
    this.ball = null;
    if (this.toy) this.toy.root.parent?.remove(this.toy.root);
    this.toy = null;
    if (this.rope) this.host.scene.remove(this.rope.rope.mesh, this.rope.knot, this.rope.ribbon);
    this.rope = null;
    if (this.kit) this.host.scene.remove(this.kit.drum.group);
    this.kit = null;
    this.hand.detach();
    this.pad.hidden = this.bar.hidden = true;
    this.pad.classList.remove('rub');
    this.drag = null;
    window.clearTimeout(this.judge);
    this.showNo++;
    this.beatN = 0;
    const fade = document.getElementById('walkfade');
    if (fade) fade.style.opacity = '0';
  }

  /**
   * De balk onderin: linksboven het plaatje van het spelletje, dan de sterren (een lege ster per ronde, die goud wordt),
   * wat je moet doen, en eventueel knoppen.
   */
  private draw(title: string, buttons: string, say = false): void {
    const a = this.animal, kind = this.kind;
    const pips = kind ? Array.from({ length: PLAY_ROUNDS[kind] }, (_, i) => `<span class="pp-pip${i < this.stars ? ' ok' : ''}">${icon('star_empty')}${icon('star')}</span>`).join('') : '';
    const badge = a && kind ? `<span class="pp-badge">${gameIcon(kind, PLAY_OF[a.species as SpeciesId])}</span>` : '';
    this.bar.innerHTML =
      `<button class="pp-close" type="button" aria-label="${t('mini.close')}"><span>${icon('cross')}</span></button>` +
      badge +
      `<div class="pp-head"><span class="pp-pips">${pips}</span><b class="pp-title">${title}</b></div>` +
      (buttons ? `<div class="pp-row">${buttons}</div>` : '');
    this.bar.querySelector('.pp-close')!.addEventListener('click', () => this.stop());
    if (say) this.host.say(title);
  }

  /** Een nieuwe regel in de balk (nu ben jij aan de beurt): de tekst wisselt met een klein veertje. */
  private retitle(text: string): void {
    const title = this.bar.querySelector<HTMLElement>('.pp-title');
    if (!title) return;
    title.textContent = text;
    title.classList.remove('new');
    void title.offsetWidth;
    title.classList.add('new');
  }

  /** De kleur van de sterretjes bij dit dier. */
  private tint(a: Animal): number {
    return starColor(a.coat).getHex();
  }

  /** Een ster erbij; na de laatste is het spelletje gewonnen. */
  private star(): void {
    this.stars++;
    // de ster licht meteen op in de balk: de nieuwe draait erin
    this.bar.querySelectorAll('.pp-pip').forEach((pip, i) => {
      pip.classList.toggle('new', i === this.stars - 1);
      pip.classList.toggle('ok', i < this.stars);
    });
    sfx('chime', { volume: 0.5, rate: 1 + this.stars * 0.08 });
    const a = this.animal!;
    this.host.poof(a.px, a.py, a.top * 0.6, 0.8, this.tint(a));
    if (this.stars >= PLAY_ROUNDS[this.kind!]) return this.win();
    this.round++;
  }

  private win(): void {
    const a = this.animal!, kind = this.kind!;
    this.stage = 'end';
    this.wait = 2.2;
    this.draw(t('play.done'), '', true);
    a.carrying = false;
    // (bij het touwtrekken tuimelt het dier eerst nog om: dat laten we afmaken)
    if (kind !== 'tug') a.playMove(this.host.world, 'dance', 2.2);
    this.host.won(a, kind);
    sfx('cheer', { volume: 0.3 });
    this.pad.hidden = true;
    // je hand gaat weg, behalve bij het touw: dat valt eerst nog
    if (!this.rope) this.hand.set('off');
  }

  // ------------------------------------------------------------ elk beeldje
  update(dt: number): void {
    const a = this.animal;
    if (!a) return;
    this.clock += dt;
    const [gx, gy] = this.host.walker();
    // wat altijd doorloopt, ook als het spelletje net is afgelopen: je hand, het touw dat valt, het vel van de trommel
    this.hand.update(dt);
    if (this.rope) this.ropeStep(dt);
    if (this.kit) this.drumStep(dt);
    if (this.toy) this.toyStep(dt);
    // het hele trommelspel lang staat de rest van het park bijna stil: je hoort alleen het dier, de trommel en de stem
    if ((this.kind === 'rhythm' || this.kind === 'simon') && this.stage === 'play') hush(0.6);
    // het dier is weg, ziek, ontsnapt, of de speler loopt weg: dan is het spelletje voorbij
    if (a.playGone && this.stage !== 'end') return this.stop();
    if (Math.hypot(a.px - gx, a.py - gy) > TOO_FAR + 3 || (this.kind !== 'hide' && this.kind !== 'fetch' && Math.hypot(a.px - gx, a.py - gy) > TOO_FAR)) return this.stop();
    if (this.stage === 'end') {
      this.wait -= dt;
      if (this.wait <= 0) this.stop();
      return;
    }
    if (this.stage === 'come') {
      this.wait += dt;
      if (!(a.playIdle || this.wait >= COME_WAIT)) return;
      a.playFace(gx, gy);
      if (this.kind === 'hide' || this.kind === 'fetch') {
        this.stage = 'play';
        return this.begin();
      }
      // aangekomen: eerst even aan je hand snuffelen
      this.stage = 'greet';
      this.wait = 0;
      this.hand.set('offer');
      a.playMove(this.host.world, 'snuffle');
      // (pas na de beweging draaien: een nieuwe beweging vergeet waar het dier naar keek)
      a.playFace(gx, gy);
      sfx('guest.sniff', { volume: 0.45, rate: 1.2 });
      return;
    }
    if (this.stage === 'greet') {
      this.wait += dt;
      if (this.wait < GREET) return;
      this.stage = 'play';
      this.hand.set('off');
      this.begin();
      return;
    }
    switch (this.kind) {
      case 'fetch':
        return this.fetchStep(dt);
      case 'tug':
        return this.tugStep(dt);
      case 'brush':
        return this.brushStep(dt);
      case 'hide':
        return this.hideStep(dt);
      default:
    }
  }

  /** Het dier is bij je: het spelletje zelf begint. */
  private begin(): void {
    const a = this.animal!, sp = a.species as SpeciesId, style = PLAY_OF[sp];
    const [gx, gy] = this.host.walker();
    switch (this.kind) {
      case 'treats':
        this.wait = 0;
        this.draw(t('play.treats'), '', true);
        break;
      case 'fetch':
        this.draw(t(style.toss === 'stick' ? 'play.fetch.stick' : 'play.fetch'), '', true);
        this.takeToy(style.toss ?? 'ball');
        break;
      case 'tug':
        this.tug = 0;
        this.taps = 0;
        a.playMove(this.host.world, 'tug', 60);
        a.playFace(gx, gy);
        this.rope = { rope: new Rope(), knot: makeKnot(), ribbon: makeRibbon(), sag: 0.12, sagSpeed: 0, loose: -1, end: new THREE.Vector3(), jerk: 0 };
        this.host.scene.add(this.rope.rope.mesh, this.rope.knot, this.rope.ribbon);
        this.hand.set('rope');
        this.draw(t('play.tug'), `<div class="pp-tug"><span class="pp-end">${speciesIcon(a.species)}</span><div class="pp-rope"><i></i><b></b></div><span class="pp-end you">${icon('hand')}</span></div>`, true);
        break;
      case 'simon':
        this.simonShow();
        break;
      case 'brush':
        this.brushed = 0;
        a.playMove(this.host.world, 'look', 60);
        a.playFace(gx, gy);
        this.pad.classList.add('rub');
        this.hand.set(style.rub === 'tickle' ? 'feather' : 'brush');
        this.draw(t(style.rub === 'tickle' ? 'play.tickle' : 'play.brush'), `<div class="pp-meter"><i><b>${rubIcon(style.rub === 'tickle')}</b></i><em>${icon('heart')}</em></div>`, true);
        break;
      case 'rhythm':
        this.rhythmShow();
        break;
      case 'hide':
        this.spots = this.host.hideSpots(a);
        this.hideClose();
        break;
    }
  }

  // ------------------------------------------------------------ tikken en slepen op het scherm
  private down(e: PointerEvent): void {
    this.drag = { x: e.clientX, y: e.clientY, moved: false };
    // (lukt het vasthouden van de vinger niet, dan werkt het spelletje gewoon door)
    try {
      this.pad.setPointerCapture(e.pointerId);
    } catch {
      // niets aan de hand
    }
    if (this.kind === 'brush' && this.stage === 'play') {
      this.rubbing = true;
      this.lastRub = { x: e.clientX, y: e.clientY };
      this.aimHand(e.clientX, e.clientY, 0);
    }
  }

  private move(e: PointerEvent): void {
    const d = this.drag;
    if (!d) return;
    if (this.kind === 'brush' && this.stage === 'play') {
      if (this.rubbing) this.rub(e.clientX, e.clientY);
      return;
    }
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 9) return;
    d.moved = true;
    this.host.turn(dx, dy);
    d.x = e.clientX;
    d.y = e.clientY;
  }

  private up(e: PointerEvent): void {
    const d = this.drag;
    this.drag = null;
    this.rubbing = false;
    this.lastRub = null;
    this.hand.rub(null, this.host.eye);
    if (!d || d.moved || this.stage !== 'play') return;
    this.tap(e.clientX, e.clientY);
  }

  /** Een tik op het scherm (geen sleep): wat dat doet hangt af van het spelletje. */
  private tap(x: number, y: number): void {
    const a = this.animal;
    if (!a) return;
    const [gx, gy, yaw] = this.host.walker();
    switch (this.kind) {
      case 'treats': {
        if (this.clock < this.wait) return;
        this.wait = this.clock + 1.9;
        // het snoepje komt uit je hand: een stukje voor je, iets rechts en onder je ogen, en vliegt in een lage boog
        // naar het dier (vanaf je eigen plek en hoog zag je hem alleen als je helemaal omhoogkeek)
        const [fx, fy] = ahead(yaw), [rx, ry] = rightOf(yaw);
        this.host.toss(a, [gx + fx * 0.35 + rx * 0.1, gy + fy * 0.35 + ry * 0.1, WALK.eye - 0.17], true);
        // na het vangen een ster
        setTimeout(() => {
          if (this.animal === a && this.kind === 'treats' && this.stage === 'play') this.star();
        }, 1300);
        return;
      }
      case 'fetch':
        return this.throwToy(x, y);
      case 'tug':
        this.taps++;
        this.hand.pull();
        if (this.rope) this.rope.sagSpeed -= 1.1;
        sfx('tap', { volume: 0.4, rate: 0.9 + Math.random() * 0.3, every: 0.03 });
        return;
      case 'rhythm': {
        // een tik op de trommel in de wereld telt net als de knop onderin
        const kit = this.kit;
        if (!kit) return;
        const s = this.host.toScreen(kit.at[0], kit.at[1], DRUM.top);
        if (s.x > -999 && Math.hypot(s.x - x, s.y - y) < 80) this.rhythmTap();
        return;
      }
      case 'hide':
        return this.seek(x, y);
      default:
    }
  }

  // ------------------------------------------------------------ gooien en halen
  /** De bal of stok komt in je hand: klaar om te gooien. */
  private takeToy(kind: TossKind): void {
    if (!this.toy) {
      const root = new THREE.Group(), mesh = makeToss(kind);
      root.add(mesh);
      this.toy = { root, mesh, kind };
    }
    const toy = this.toy;
    this.hand.set(kind === 'stick' ? 'grip' : 'hold');
    this.hand.palm.add(toy.root);
    // in je hand is het ding wat kleiner, zodat je er langs kunt kijken; bij het gooien groeit het weer (zie toyStep)
    this.held = HELD[kind];
    toy.root.position.set(0, kind === 'stick' ? 0 : TOY_REST[kind] * this.held, 0);
    toy.mesh.quaternion.identity();
    this.squash = this.squashSpeed = 0;
    this.ball = { phase: 'hold' };
  }

  /** Gooi de bal of stok naar waar je tikt (in het verblijf van het dier; daarbuiten: zo dichtbij als kan). */
  private throwToy(x: number, y: number): void {
    const a = this.animal!, toy = this.toy;
    if (!toy || this.ball?.phase !== 'hold') return;
    const hit = this.host.groundPoint(x, y);
    const pen = this.host.pen(a);
    if (!hit || !pen.length) return;
    // het dichtstbijzijnde midden van een tegel van het verblijf
    let best = pen[0], bd = Infinity;
    for (const i of pen) {
      const [cx, cy] = tileCenter(i), d = Math.hypot(cx - hit.gx, cy - hit.gy);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    const [tx, ty] = tileCenter(best);
    const to: [number, number] = [tx + (Math.random() - 0.5) * 0.3, ty + (Math.random() - 0.5) * 0.3];
    this.ball = { phase: 'wind' };
    // je hand haalt uit, en laat op het hoogste punt los
    this.hand.toss(() => {
      if (this.toy !== toy || this.ball?.phase !== 'wind') return;
      const from = toGrid(toy.root.getWorldPosition(V));
      this.host.scene.add(toy.root);
      this.launch(from, [to[0], to[1], this.restAt(to[0], to[1])], this.waterStyle(TOSS[toy.kind], to), true, 'lie');
      this.hand.set('off');
      sfx('tap', { volume: 0.5, rate: 0.8 });
    });
  }

  /** Zo hoog ligt het midden van het ding op deze plek: op de grond, of drijvend op het water. */
  private restAt(gx: number, gy: number): number {
    const kind = this.toy!.kind, water = this.host.water(gx, gy);
    return water === null ? TOY_REST[kind] : water + TOY_REST[kind] * 0.3;
  }

  /** In het water stuitert er niets: een plons en hij ligt. */
  private waterStyle(style: TossStyle, to: readonly number[]): TossStyle {
    return this.host.water(to[0], to[1]) === null ? style : { ...style, hops: [], run: 0.1, roll: 0.1, rollTime: 0.5 };
  }

  /** Het ding gaat door de lucht, van `from` naar `to`. */
  private launch(from: Spot, to: Spot, style: TossStyle, chase: boolean, then: 'lie' | 'home', cap = 0.35): void {
    this.ball = { phase: 'fly', t: 0, toss: planToss(from, to, style, cap), hits: 0, gone: 0, chase, then };
  }

  private put(p: Spot): void {
    this.toy!.root.position.set(toWorldX(p[0]), p[2], toWorldZ(p[1]));
  }

  /** De bal rolt zo ver in deze richting (op het raster): hij draait precies mee met de weg die hij aflegt. */
  private roll(dx: number, dy: number, dist: number): void {
    const toy = this.toy!, len = Math.hypot(dx, dy);
    if (len < 1e-6 || dist <= 0) return;
    if (toy.kind === 'stick') {
      // een stok tolt om zijn midden, dwars op de worp
      toy.mesh.rotateOnWorldAxis(AXIS.set(dy / len, 0, -dx / len), dist * 9);
      toy.mesh.rotateOnWorldAxis(AXIS.set(0, 1, 0), dist * 2.5);
    } else toy.mesh.rotateOnWorldAxis(AXIS.set(dy / len, 0, -dx / len), dist / TOY_REST[toy.kind]);
  }

  /** Elk beeldje, in elk stuk van het spelletje: het ding veert in na een stuit en heeft een schaduwvlekje. */
  private toyStep(dt: number): void {
    const toy = this.toy!, b = this.ball;
    [this.squash, this.squashSpeed] = spring(this.squash, this.squashSpeed, 0, dt, 320, 15);
    const s = toy.kind === 'stick' ? 0 : Math.max(-0.4, Math.min(0.3, this.squash));
    // eenmaal gegooid groeit het ding in een paar tellen naar zijn echte maat; op weg terug naar je hand krimpt het weer
    const small = !b || b.phase === 'hold' || b.phase === 'wind' || b.phase === 'back', want = small ? HELD[toy.kind] : 1;
    this.held += Math.sign(want - this.held) * Math.min(Math.abs(want - this.held), dt * (small ? 1.3 : 2.5));
    const k = this.held;
    toy.root.scale.set(k * (1 - s * 0.5), k * (1 + s), k * (1 - s * 0.5));
    // in je hand of in de bek van het dier heeft het geen eigen vlekje
    if (!b || b.phase === 'hold' || b.phase === 'wind' || b.phase === 'carry' || b.phase === 'put') return;
    const p = toGrid(toy.root.getWorldPosition(V)), water = this.host.water(p[0], p[1]);
    if (water === null) this.host.shadow(p[0], p[1], Math.max(0, p[2] - TOY_REST[toy.kind]), TOY_REST[toy.kind] * 2.7);
  }

  /** Het ding komt neer: stof of een plons, een geluidje, en het veert even in. */
  private landed(at: Spot, nth: number): void {
    const toy = this.toy!, wet = this.host.water(at[0], at[1]) !== null, big = toy.kind === 'push';
    this.host.puff(at[0], at[1], nth === 1 ? (big ? 5 : 3) : 2, (big ? 0.75 : 0.5) / nth);
    this.squashSpeed = -4.2 / nth;
    if (wet) sfx('park.splash', { volume: 0.5 / nth, rate: big ? 0.9 : 1.2, every: 0.05 });
    else if (toy.kind === 'stick') sfx('place', { volume: 0.5 / nth, rate: 1.2, every: 0.05 });
    else sfx('ride.boing', { volume: (big ? 0.5 : 0.35) / nth, rate: (big ? 0.9 : 1.5) + nth * 0.15, every: 0.05 });
  }

  private fetchStep(dt: number): void {
    const a = this.animal!, b = this.ball, toy = this.toy;
    if (!b || !toy || b.phase === 'hold' || b.phase === 'wind') return;
    b.t += dt;
    const [gx, gy] = this.host.walker(), w = this.host.world;
    if (b.phase === 'fly') {
      const { toss } = b, now = tossAt(toss, b.t);
      this.put(now.at);
      this.roll(toss.to[0] - toss.from[0], toss.to[1] - toss.from[1], (now.gone - b.gone) * (now.air ? 0.6 : 1));
      b.gone = now.gone;
      while (b.hits < now.hits) {
        b.hits++;
        this.landed(b.hits === 1 ? toss.hit : now.at, b.hits);
        if (b.hits === 1 && b.chase) {
          // het dier rent erachteraan, tot het met zijn neus bij het ding staat (bij de grote bal: aan de kant achter de
          // bal, zodat het hem naar je toe kan duwen)
          const reach = this.reach(a), [fx, fy] = toy.kind === 'push' ? [gx, gy] : [a.px, a.py];
          const d = Math.hypot(toss.to[0] - fx, toss.to[1] - fy) || 1, k = toy.kind === 'push' ? reach : -Math.min(reach, d * 0.8);
          a.playGo(w, toss.to[0] + ((toss.to[0] - fx) / d) * k, toss.to[1] + ((toss.to[1] - fy) / d) * k, true, false, true);
        }
      }
      // een stok blijft plat liggen
      if (toy.kind === 'stick' && !now.air) toy.mesh.quaternion.slerp(FLAT.setFromAxisAngle(AXIS.set(0, 1, 0), 0.6 + toss.to[0] * 3), Math.min(1, dt * 12));
      if (b.t < toss.total) return;
      this.ball = b.then === 'lie' ? { phase: 'lie', t: 0, at: toss.to } : { phase: 'home', t: 0, at: toss.to };
      return;
    }
    if (b.phase === 'lie') {
      this.float(b.at);
      const d = Math.hypot(a.px - b.at[0], a.py - b.at[1]);
      if (!(a.playIdle || d < 0.55 || b.t > 7)) return;
      if (toy.kind === 'push') {
        // een grote bal: het dier draait naar je toe, haalt uit en geeft hem een duw met zijn kop
        const dx = gx - a.px, dy = gy - a.py, len = Math.hypot(dx, dy) || 1, reach = this.reach(a);
        const nx = a.px + (dx / len) * reach, ny = a.py + (dy / len) * reach;
        this.ball = { phase: 'aim', t: 0, at: b.at, nose: [nx, ny, this.restAt(nx, ny)] };
        a.playFace(gx, gy);
      } else {
        // bukken en oppakken
        this.ball = { phase: 'pick', t: 0, at: b.at };
        a.playFace(b.at[0], b.at[1]);
      }
      return;
    }
    if (b.phase === 'aim') {
      // eerst rolt de bal tot vlak voor de neus (het dier haalt hem naar zich toe), dan komt de duw
      const turn = 0.4, k = smooth(b.t / turn);
      const at: Spot = [b.at[0] + (b.nose[0] - b.at[0]) * k, b.at[1] + (b.nose[1] - b.at[1]) * k, b.at[2] + (b.nose[2] - b.at[2]) * k];
      if (b.t <= turn + dt) this.roll(b.nose[0] - b.at[0], b.nose[1] - b.at[1], Math.hypot(b.nose[0] - b.at[0], b.nose[1] - b.at[1]) * (k - smooth((b.t - dt) / turn)));
      this.float(at);
      if (b.t - dt < turn && b.t >= turn) {
        a.playMove(w, 'nudge');
        a.playFace(gx, gy);
        if (a.swimming) this.host.puff(a.px, a.py, 3, 0.6);
      }
      if (b.t < turn + NUDGE_AT) return;
      // de klap: de bal schiet weg, stuitert een paar keer en rolt uit tot bij je voeten
      const to: Spot = [gx + (b.nose[0] - gx) * 0.25, gy + (b.nose[1] - gy) * 0.25, 0];
      to[2] = this.restAt(to[0], to[1]);
      const wet = this.host.water(b.nose[0], b.nose[1]) !== null;
      // uit het water: in een hoge boog over de rand; op het land: laag over de grond, met kleine stuitjes
      const style: TossStyle = wet ? { flight: 0.95, rise: 0.8, hops: [0.13, 0.045], run: 0.3, roll: 0.1, rollTime: 0.5 } : { flight: 0.3, rise: 0.09, hops: [0.07, 0.035, 0.014], run: 9, roll: 9, rollTime: 0.8 };
      this.launch(at, to, this.waterStyle(style, to), false, 'home', wet ? 0.35 : 0.8);
      this.squashSpeed = -5;
      this.host.puff(at[0], at[1], 4, 0.7);
      sfx('ride.bump', { volume: 0.5, rate: 1.1 });
      sfx('ride.boing', { volume: 0.45, rate: 0.85 });
      return;
    }
    if (b.phase === 'pick') {
      // het dier draait naar het ding, bukt en hapt: op dat moment schiet het in zijn bek
      const turn = 0.25;
      if (b.t - dt < turn && b.t >= turn) {
        a.playMove(w, 'pickup');
        a.playFace(b.at[0], b.at[1]);
      }
      const k = smooth((b.t - turn - PICK_AT + 0.14) / 0.14);
      if (k > 0) {
        this.mouthSpot(a, V2);
        const at = toy.root.position;
        at.lerp(V2, k);
      } else this.float(b.at);
      if (b.t < turn + PICK_AT) return;
      this.ball = { phase: 'carry', t: 0 };
      a.carrying = true;
      a.playGo(w, ...this.meet(a), false, true, true);
      sfx('place', { volume: 0.4, rate: 1.3 });
      return;
    }
    if (b.phase === 'carry' || b.phase === 'put') {
      // in de bek: het ding gaat mee met de kop van het dier
      toy.root.position.copy(this.mouthSpot(a, V2));
      toy.mesh.quaternion.copy(a.headTurn(Q));
      if (b.phase === 'carry') {
        if (!((a.playIdle && b.t > 0.4) || b.t > 9)) return;
        // aangekomen: naar je toe draaien en het voor je voeten neerleggen
        this.ball = { phase: 'put', t: 0 };
        a.playMove(w, 'putdown');
        a.playFace(gx, gy);
        return;
      }
      if (b.t < PICK_AT) return;
      // het valt uit de bek en rolt een klein stukje naar je toe
      a.carrying = false;
      const from = toGrid(toy.root.position), d = Math.hypot(gx - from[0], gy - from[1]) || 1, far = Math.min(0.28, d * 0.4);
      const to: Spot = [from[0] + ((gx - from[0]) / d) * far, from[1] + ((gy - from[1]) / d) * far, 0];
      to[2] = this.restAt(to[0], to[1]);
      this.launch(from, to, this.waterStyle({ flight: 0.24, rise: 0.02, hops: toy.kind === 'stick' ? [0.02] : [0.05, 0.018], run: 0.16, roll: 0.06, rollTime: 0.3 }, to), false, 'home', 0.6);
      return;
    }
    if (b.phase === 'home') {
      // neergelegd (of teruggerold): een ster, en daarna springt het ding terug in je hand voor de volgende keer
      this.float(b.at);
      if (b.t < 0.35) return;
      this.ball = { phase: 'back', t: 0, from: toGrid(toy.root.position) };
      this.star();
      if (this.stage !== 'play') {
        this.ball = null;
        return;
      }
      sfx('place', { volume: 0.5 });
      this.hand.set(toy.kind === 'stick' ? 'grip' : 'hold');
      a.playMove(w, 'hop');
      a.playFace(gx, gy);
      return;
    }
    // terug in je hand: een boogje van de grond naar je hand
    const k = Math.min(1, b.t / 0.5), q = smooth(k);
    const hand = toGrid(this.hand.palm.getWorldPosition(V));
    this.put([b.from[0] + (hand[0] - b.from[0]) * q, b.from[1] + (hand[1] - b.from[1]) * q, b.from[2] + (hand[2] + TOY_REST[toy.kind] - b.from[2]) * q + Math.sin(k * Math.PI) * 0.25]);
    this.roll(hand[0] - b.from[0], hand[1] - b.from[1], dt * 0.4);
    if (k >= 1) this.takeToy(toy.kind);
  }

  /** Zo ver voor het midden van het dier ligt het ding als het er met zijn neus bij staat. */
  private reach(a: Animal): number {
    return (a.info.length - a.info.back) * MODEL_SCALE * 0.92 + TOY_REST[this.toy?.kind ?? 'ball'] * 0.8;
  }

  /** Het ding ligt hier: stil op de grond, of dobberend op het water. */
  private float(at: Spot): void {
    const wet = this.host.water(at[0], at[1]) !== null;
    this.put(wet ? [at[0], at[1], at[2] + Math.sin(this.clock * 3.1) * 0.014] : at);
    if (wet && this.toy) this.toy.mesh.rotateOnWorldAxis(AXIS.set(1, 0, 0), Math.sin(this.clock * 2.3) * 0.004);
  }

  /** Waar het ding in de bek zit: op de punt van de snuit, een stukje naar voren (een bal steekt half uit de bek). */
  private mouthSpot(a: Animal, out: THREE.Vector3): THREE.Vector3 {
    const kind = this.toy!.kind;
    a.mouth(out);
    if (kind === 'stick') return out;
    const yaw = a.model.root.rotation.y, r = TOY_REST[kind] * 0.55;
    out.x += Math.sin(yaw) * r;
    out.z += Math.cos(yaw) * r;
    return out;
  }

  // ------------------------------------------------------------ touwtrekken
  private tugStep(dt: number): void {
    const a = this.animal!;
    this.tug = tugAfter(this.tug, this.taps, dt);
    this.taps = 0;
    a.tugPull = this.tug;
    const bar = this.bar.querySelector<HTMLElement>('.pp-tug b');
    if (bar) bar.style.left = `${(50 + this.tug * 46).toFixed(1)}%`;
    if (this.tug >= 1) {
      // gewonnen: het dier laat los en valt lachend om; het touw valt slap op de grond
      if (this.rope) this.rope.loose = 0;
      a.tugPull = 0;
      a.playMove(this.host.world, 'tumble');
      this.hand.pull(1.6);
      this.stars = PLAY_ROUNDS.tug - 1;
      this.star();
    }
  }

  /** Het touw zelf, elk beeldje: van je hand naar de bek van het dier, doorhangend, en strak bij elke ruk. */
  private ropeStep(dt: number): void {
    const r = this.rope!, a = this.animal!;
    const from = this.hand.knot.getWorldPosition(V);
    if (r.loose < 0) {
      a.mouth(r.end);
      // het dier rukt: het touw springt strak en je hand wordt even meegetrokken
      const jerk = a.tugJerk;
      if (jerk > 0.75 && r.jerk <= 0.75) {
        this.hand.jerk(0.8 * (1 - this.tug * 0.5));
        r.sagSpeed -= 0.7;
      }
      r.jerk = jerk;
      [r.sag, r.sagSpeed] = spring(r.sag, r.sagSpeed, 0.03 + 0.1 * (1 - jerk), dt, 190, 9);
    } else {
      // los: het eind valt op de grond en het touw zakt in elkaar
      r.loose += dt;
      r.end.y = Math.max(0.03, r.end.y - dt * (0.6 + r.loose * 4));
      r.end.x += (from.x - r.end.x) * dt * 0.5;
      r.end.z += (from.z - r.end.z) * dt * 0.5;
      [r.sag, r.sagSpeed] = spring(r.sag, r.sagSpeed, 0.5, dt, 60, 8);
      if (r.loose > 1.1) this.hand.set('off');
      r.knot.visible = r.ribbon.visible = r.rope.mesh.visible = r.loose < 1.9;
    }
    const sag = Math.max(0, r.sag), a3 = [from.x, from.y, from.z], b3 = [r.end.x, r.end.y, r.end.z], p: number[] = [0, 0, 0];
    r.rope.lay((u, out) => {
      ropeAt(a3, b3, u, sag, 0.025, p);
      return out.set(p[0], p[1], p[2]);
    });
    r.knot.position.copy(r.end);
    r.knot.rotation.set(this.clock * 0.4, 0.5, 0);
    // het lintje zit in het midden van het touw en komt naar je toe als je wint
    r.rope.point(0.5 - this.tug * 0.36, r.ribbon.position);
    r.ribbon.rotation.set(Math.sin(this.clock * 7) * 0.12, Math.atan2(r.end.x - from.x, r.end.z - from.z), Math.sin(this.clock * 9.3) * (0.1 + r.jerk * 0.25));
  }

  // ------------------------------------------------------------ nadoen
  /**
   * Het dier doet het rijtje voor. Bij elke beweging: het kunstje (helemaal, niet afgebroken door het volgende), naast
   * zijn kop groot het plaatje van die beweging, de knop die zolang oplicht en de eigen toon van die knop. Daarna is het
   * jouw beurt; de bolletjes onder de titel laten zien hoeveel stappen het rijtje heeft. `again`: het ging mis, dus het
   * dier doet hetzelfde rijtje nog een keer voor. De eerste keer wordt de uitleg eerst helemaal uitgesproken.
   */
  private simonShow(again = false): void {
    const a = this.animal!, moves = movesOf(a.species as SpeciesId), run = ++this.showNo;
    const mine = (): boolean => this.animal === a && this.kind === 'simon' && this.showNo === run;
    if (!again || !this.row.length) this.row = simonRow(this.round);
    this.pos = 0;
    this.showing = true;
    const first = this.round === 0 && !again;
    const buttons = moves.map((m, i) => `<button class="pp-btn" type="button" data-i="${i}">${moveIcon(m)}<b>${t(`play.move.${m}`)}</b></button>`).join('');
    this.draw(t('play.simon.watch'), buttons);
    this.bar.querySelector('.pp-head')?.insertAdjacentHTML('beforeend', `<span class="pp-dots pp-steps">${this.row.map(() => '<i></i>').join('')}</span>`);
    this.bindButtons(i => this.simonTap(i));
    afterVoice(first ? this.host.say(t('play.simon.watch')) : null, mine, () => {
      this.row.forEach((k, n) => {
        window.setTimeout(() => {
          if (!mine()) return;
          a.playMove(this.host.world, moves[k] as never, SIMON.move);
          this.flash(k, 'show', SIMON.move * 1000);
          bell(k);
          this.moveAt(a, moves[k]);
        }, 500 + n * SIMON.gap * 1000);
      });
      window.setTimeout(() => {
        if (!mine()) return;
        this.showing = false;
        this.retitle(t('play.simon.you'));
        if (first) this.host.say(t('play.simon.you'));
      }, 500 + (this.row.length - 1) * SIMON.gap * 1000 + SIMON.move * 1000 + 200);
    });
  }

  /** Groot het plaatje van de beweging naast de kop van het dier, zolang het dier hem doet. */
  private moveAt(a: Animal, m: PlayMove): void {
    const [gx, gy] = this.host.walker(), d = Math.hypot(a.px - gx, a.py - gy) || 1, side = Math.max(0.35, a.info.height * MODEL_SCALE * 0.4);
    this.host.float(`<span class="pp-ring"></span><span class="pp-movecall">${moveIcon(m)}</span>`, a.px - ((a.py - gy) / d) * side, a.py + ((a.px - gx) / d) * side, a.top * 0.8, 'call move', SIMON.move * 1000 + 150);
  }

  private simonTap(i: number): void {
    const a = this.animal!, run = this.showNo;
    if (this.showing || this.stage !== 'play') return;
    const again = (): boolean => this.animal === a && this.kind === 'simon' && this.stage === 'play' && this.showNo === run;
    if (i === this.row[this.pos]) {
      this.flash(i, 'ok');
      bell(i);
      this.bar.querySelectorAll('.pp-steps i')[this.pos]?.classList.add('ok');
      this.pos++;
      if (this.pos < this.row.length) return;
      this.showing = true;
      this.star();
      if (this.stage !== 'play') return;
      a.playMove(this.host.world, 'hop');
      window.setTimeout(() => again() && this.simonShow(), 1600);
      return;
    }
    // fout: het dier doet hetzelfde rijtje nog een keer voor
    this.flash(i, 'no');
    this.bar.querySelectorAll('.pp-steps i').forEach(d => d.classList.add('no'));
    sfx('nope', { volume: 0.5 });
    this.host.float(t('play.again'), a.px, a.py, a.top + 0.4, 'word');
    this.showing = true;
    window.setTimeout(() => again() && this.simonShow(true), 1300);
  }

  // ------------------------------------------------------------ ritme
  /** De trommel komt in de wereld te staan: een stapje voor je, rechts, een beetje naar je toe gekanteld. */
  private placeDrum(): void {
    if (this.kit) return;
    const [gx, gy, yaw] = this.host.walker(), drumKit = makeDrum();
    const x = gx + Math.sin(yaw) * 0.82 - Math.cos(yaw) * 0.3, y = gy + Math.cos(yaw) * 0.82 + Math.sin(yaw) * 0.3;
    const g = drumKit.group;
    g.position.set(toWorldX(x), Math.max(0, this.host.water(x, y) ?? 0), toWorldZ(y));
    g.rotation.order = 'YXZ';
    g.rotation.set(0.3, Math.atan2(gx - x, gy - y), 0);
    g.scale.setScalar(0.001);
    this.host.scene.add(g);
    this.kit = { drum: drumKit, at: [x, y], dip: 0, dipSpeed: 0, strike: [9, 9], side: 0, grown: 0 };
    this.host.puff(x, y, 4, 0.6);
    sfx('place', { volume: 0.5, rate: 0.8 });
  }

  /** De trommel elk beeldje: hij plopt tevoorschijn, het vel veert na en de stokken slaan. */
  private drumStep(dt: number): void {
    const kit = this.kit!, { group, skin, sticks } = kit.drum;
    kit.grown = Math.min(1, kit.grown + dt * 3.2);
    const g = kit.grown, pop = g < 1 ? smooth(g) * (1 + 0.25 * Math.sin(g * Math.PI)) : 1;
    [kit.dip, kit.dipSpeed] = spring(kit.dip, kit.dipSpeed, 0, dt, 520, 11);
    group.scale.set(pop * (1 + kit.dip * 0.25), pop * (1 - kit.dip * 0.4), pop * (1 + kit.dip * 0.25));
    skin.position.y = DRUM.top - Math.max(-0.01, kit.dip) * 0.06;
    sticks.forEach((s, i) => {
      kit.strike[i] += dt;
      // een slag: de punt gaat in een flits naar het vel en veert weer omhoog
      const u = kit.strike[i] / 0.22, hit = u < 1 ? Math.sin(Math.min(1, u * 1.6) * Math.PI) : 0, side = i ? 1 : -1;
      s.rotation.order = 'YXZ';
      s.rotation.set(-0.14 - hit * 0.52 + Math.sin(this.clock * 2 + i) * 0.02, side * 0.7, 0);
    });
  }

  /** Een slag op de trommel: het vel deukt in en om en om slaat een stok. */
  private drumHit(): void {
    const kit = this.kit;
    if (!kit) return;
    kit.dipSpeed += 3.4;
    kit.strike[kit.side] = 0;
    kit.side = 1 - kit.side;
  }

  /**
   * Het dier stampt, klapt of roept een paar keer, en bij elke tel slaat de trommel één keer; daarna is het jouw beurt
   * op de trommel. Hoe vaak, moet je zelf tellen: de stippen onder de trommel komen er pas bij als je zelf tikt.
   * `again`: het ging mis, dus het dier doet hetzelfde nog een keer voor. De eerste keer wordt de uitleg eerst helemaal
   * uitgesproken, en tijdens het voordoen staat de rest van het geluid zachter (zie hush): zo hoor je elke tel goed.
   */
  private rhythmShow(again = false): void {
    const a = this.animal!, beat = PLAY_OF[a.species as SpeciesId].beat ?? 'hop';
    if (!again) this.beatN = beatCount(this.round, this.beatN || null);
    const n = this.beatN, gap = beatGap(this.round) * 1000, run = ++this.showNo;
    const mine = (): boolean => this.animal === a && this.kind === 'rhythm' && this.showNo === run;
    this.beats = 0;
    this.showing = true;
    window.clearTimeout(this.judge);
    this.placeDrum();
    const first = this.round === 0 && !again;
    this.draw(t('play.rhythm.watch'), `<button class="pp-btn pp-drum" type="button" data-i="0">${icon('drum')}<span class="pp-dots"></span></button>`);
    this.bindButtons(() => this.rhythmTap());
    // eerst de uitleg helemaal uitspreken: anders praat de stem door de eerste tellen heen
    afterVoice(first ? this.host.say(t('play.rhythm.watch')) : null, mine, () => {
      for (let k = 0; k < n; k++)
        window.setTimeout(() => {
          if (!mine()) return;
          // elke tel: het kunstje, één duidelijke slag op de trommel (precies zoals jouw eigen tik straks klinkt), kort
          // het begin van het geluid van het dier (een hele roep loopt door de volgende tel heen), stof bij de poten
          // (of een golfje in het water), de trommelknop die oplicht en een grote roep boven zijn kop (zo zie je elke
          // keer dat het dier roept, en kun je ook tellen met het geluid uit)
          a.playMove(this.host.world, beat, Math.min(0.75, (gap / 1000) * 0.85));
          tom(1);
          this.host.sound(a, Math.min(0.4, (gap / 1000) * 0.45));
          this.drumHit();
          this.flash(0, 'show');
          this.host.puff(a.px, a.py, 3, 0.45);
          this.callAt(a, k);
        }, 600 + k * gap);
      window.setTimeout(() => {
        if (!mine()) return;
        this.showing = false;
        this.retitle(t('play.rhythm.you'));
        if (first) this.host.say(t('play.rhythm.you'));
      }, 600 + n * gap + 300);
    });
  }

  /**
   * Een grote roep naast de kop van het dier (zie `call`): één keer per tel, precies als het dier roept. Om en om
   * links en rechts van waar jij staat (boven een groot dier dat vlak voor je staat, viel hij buiten beeld).
   */
  private callAt(a: Animal, k: number): void {
    const [gx, gy] = this.host.walker(), d = Math.hypot(a.px - gx, a.py - gy) || 1, side = (k % 2 ? 1 : -1) * Math.max(0.35, a.info.height * MODEL_SCALE * 0.4);
    // dwars op de lijn van jou naar het dier, op de hoogte van zijn kop
    this.host.float(call(k), a.px - ((a.py - gy) / d) * side, a.py + ((a.px - gx) / d) * side, a.top * 0.8, 'call');
  }

  /** Een tik op de trommel. Te vaak is meteen fout; of het genoeg was, blijkt als je even niet meer tikt. */
  private rhythmTap(): void {
    if (this.showing || this.stage !== 'play') return;
    const a = this.animal!, n = this.beatN, run = this.showNo;
    this.beats++;
    tom(0.9);
    this.drumHit();
    this.flash(0, 'show');
    this.bar.querySelector('.pp-dots')?.append(document.createElement('i'));
    window.clearTimeout(this.judge);
    if (beatJudge(this.beats, n) === 'more') return this.rhythmWrong('play.more');
    this.judge = window.setTimeout(() => {
      if (this.animal !== a || this.kind !== 'rhythm' || this.stage !== 'play' || this.showNo !== run || this.showing) return;
      if (beatJudge(this.beats, n) !== 'ok') return this.rhythmWrong('play.less');
      // net zo vaak: de stippen worden groen en het dier doet nog één keer mee, blij
      this.showing = true;
      this.bar.querySelectorAll('.pp-dots i').forEach(d => d.classList.add('ok'));
      this.flash(0, 'ok');
      this.star();
      if (this.stage !== 'play') return;
      a.playMove(this.host.world, 'hop');
      window.setTimeout(() => this.animal === a && this.kind === 'rhythm' && this.stage === 'play' && this.showNo === run && this.rhythmShow(), 1400);
    }, BEAT.wait * 1000);
  }

  /** Te vaak of te weinig getikt: het dier doet het nog een keer voor, even vaak als net. */
  private rhythmWrong(why: 'play.more' | 'play.less'): void {
    const a = this.animal!, run = this.showNo;
    this.showing = true;
    this.flash(0, 'no');
    this.bar.querySelectorAll('.pp-dots i').forEach(d => d.classList.add('no'));
    sfx('nope', { volume: 0.5 });
    this.host.float(t(why), a.px, a.py, a.top + 0.4, 'word');
    window.setTimeout(() => this.animal === a && this.kind === 'rhythm' && this.stage === 'play' && this.showNo === run && this.rhythmShow(true), 1300);
  }

  // ------------------------------------------------------------ borstelen
  /** De borstel (of de veer) in je hand gaat naar je vinger toe. */
  private aimHand(x: number, y: number, speed: number): void {
    this.hand.rub([(x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2], this.host.eye, speed);
  }

  /** Je veegt over het scherm: vlak bij het dier telt het als borstelen. */
  private rub(x: number, y: number): void {
    const a = this.animal!, last = this.lastRub, now = performance.now() / 1000;
    // hoe lang je al veegt telt, niet hoe hard: zo duurt het voor iedereen even lang
    const dt = Math.min(0.06, now - this.lastRubAt);
    this.lastRub = { x, y };
    this.lastRubAt = now;
    if (!last) return;
    const s = this.host.toScreen(a.px, a.py, a.top * 0.55);
    const len = Math.hypot(x - last.x, y - last.y);
    this.aimHand(x, y, len / Math.max(0.008, dt));
    if (s.x < -999 || Math.hypot(x - s.x, y - s.y) > BRUSH.reach + a.top * 60 || len < 2) return;
    this.brushed = brushAfter(this.brushed, dt);
    const meter = this.bar.querySelector<HTMLElement>('.pp-meter i');
    if (meter) meter.style.width = `${Math.round(this.brushed * 100)}%`;
    const tickle = PLAY_OF[a.species as SpeciesId].rub === 'tickle';
    // stof en plukjes haar vliegen eraf (bij kriebelen: roze wolkjes)
    if (Math.random() < 0.18) this.host.dust(a.px, a.py, 2, 0.5, tickle ? 0xffe6f0 : 0xf4ead8);
    if (!tickle && Math.random() < 0.16) this.host.tufts(a.px, a.py, a.top * 0.75, a.coat, 1);
    sfx(tickle ? 'guest.laugh' : 'paint', { volume: 0.3, every: tickle ? 0.9 : 0.25 });
    if (Math.random() < 0.05) this.host.float(icon('heart'), a.px, a.py, a.top + 0.1);
  }

  private brushStep(dt: number): void {
    const a = this.animal!, tickle = PLAY_OF[a.species as SpeciesId].rub === 'tickle';
    // af en toe wiegt het dier lekker mee; van het kriebelen rolt het op zijn rug
    if (this.rubbing && a.playIdle && Math.random() < dt * (tickle ? 1.6 : 0.8)) a.playMove(this.host.world, tickle ? (this.brushed > 0.25 ? 'tickled' : 'shimmy') : 'sway');
    else if (a.playIdle) a.playMove(this.host.world, 'look', 30);
    if (this.brushed < 1) return;
    this.pad.classList.remove('rub');
    // klaar: de vacht glimt ervan
    a.shine(4);
    this.host.poof(a.px, a.py, a.top * 0.9, 0.7, 0xffffff);
    this.hand.set('off');
    this.stars = PLAY_ROUNDS.brush - 1;
    this.star();
  }

  // ------------------------------------------------------------ verstoppertje
  /** Ogen dicht: het wordt donker, je hoort het dier wegrennen, en het verstopt zich achter een van de plekken. */
  private hideClose(): void {
    const a = this.animal!;
    const [gx, gy] = this.host.walker();
    this.hidden = -2;
    this.peekUntil = 0;
    this.draw(t('play.hide.close'), '', this.round === 0);
    const fade = document.getElementById('walkfade');
    if (fade) fade.style.opacity = '0.96';
    // de plek staat al vast: het dier rent er in het donker heen
    const near = this.spots.map(([x, y]) => Math.hypot(x - gx, y - gy));
    const spot = hideSpot(this.spots.length, this.lastSpot, near);
    this.lastSpot = spot;
    const [sx, sy] = this.spots[spot];
    a.model.root.visible = true;
    a.playGo(this.host.world, sx, sy, true);
    this.host.world.trickSound(a, 'trot');
    setTimeout(() => {
      if (this.animal !== a || this.kind !== 'hide') return;
      this.hidden = spot;
      // het zit erachter, gezien vanaf waar jij staat
      const [px, py] = this.host.walker(), d = Math.hypot(sx - px, sy - py) || 1;
      a.moveTo(sx + ((sx - px) / d) * 0.22, sy + ((sy - py) / d) * 0.22);
      a.playing = true;
      a.model.root.visible = false;
      if (fade) fade.style.opacity = '0';
      this.hintAt = this.clock + 6;
      this.retitle(t('play.hide.find'));
      if (this.round === 0) this.host.say(t('play.hide.find'));
    }, 1800);
  }

  private hideStep(_dt: number): void {
    const a = this.animal!;
    if (this.hidden < 0) return;
    // na de hint duikt het dier weer weg
    if (this.peekUntil && this.clock > this.peekUntil) {
      this.peekUntil = 0;
      a.model.root.visible = false;
    }
    // duurt het lang, dan komt er een hint: het ding wiebelt, en het dier floept er even achter vandaan (kiekeboe)
    if (this.clock > this.hintAt) {
      this.hintAt = this.clock + 4;
      const [x, y] = this.spots[this.hidden], [gx, gy] = this.host.walker();
      this.host.bump(x, y);
      this.host.puff(x, y, 3, 0.5);
      a.model.root.visible = true;
      a.playMove(this.host.world, 'peekaboo');
      a.playFace(gx, gy);
      this.peekUntil = this.clock + 1.65;
      sfx('guest.laugh', { volume: 0.3, rate: 1.5 });
      this.host.float(icon('question'), x, y, a.top + 0.3);
    }
  }

  /** Je tikt ergens: is het dier daar verstopt? */
  private seek(x: number, y: number): void {
    const a = this.animal!;
    if (this.hidden < 0) return;
    let best = -1, bd = Infinity;
    this.spots.forEach(([sx, sy], i) => {
      const s = this.host.toScreen(sx, sy, 0.3);
      if (s.x < -999) return;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best < 0 || bd > 120) return;
    const [sx, sy] = this.spots[best];
    this.host.bump(sx, sy);
    if (best !== this.hidden) {
      sfx('nope', { volume: 0.4 });
      this.host.float(t('play.no'), sx, sy, 0.8, 'word');
      return;
    }
    // gevonden: het dier springt tevoorschijn, met een boog naar de vrije plek naast het ding waar het achter zat
    const free = this.host.pen(a).map(tileCenter).filter(([cx, cy]) => !this.spots.some(([px, py]) => Math.hypot(px - cx, py - cy) < 0.3));
    const [nx, ny] = free.sort((p, q) => Math.hypot(p[0] - sx, p[1] - sy) - Math.hypot(q[0] - sx, q[1] - sy))[0] ?? [sx, sy];
    a.model.root.visible = true;
    this.hidden = -1;
    this.peekUntil = 0;
    a.playLeap(nx, ny);
    this.host.puff(sx, sy, 5, 0.7);
    this.host.sound(a);
    this.host.float(t('play.found'), sx, sy, a.top + 0.5, 'word');
    this.star();
    if (this.stage === 'play') setTimeout(() => this.animal === a && this.kind === 'hide' && this.stage === 'play' && this.hideClose(), 1600);
  }

  // ------------------------------------------------------------ hulpjes
  private bindButtons(fn: (i: number) => void): void {
    for (const b of this.bar.querySelectorAll<HTMLButtonElement>('.pp-btn')) b.addEventListener('click', () => fn(Number(b.dataset.i)));
  }

  /** Een knop licht even op: het dier doet hem voor ('show'), goed ('ok') of fout ('no'). */
  private flash(i: number, cls: 'show' | 'ok' | 'no', ms = 900): void {
    const b = this.bar.querySelector<HTMLElement>(`.pp-btn[data-i="${i}"]`);
    if (!b) return;
    b.classList.remove('show', 'ok', 'no');
    void b.offsetWidth;
    b.classList.add(cls);
    // na een tel (of `ms`) is de knop weer gewoon
    window.setTimeout(() => b.classList.remove(cls), ms);
  }
}
