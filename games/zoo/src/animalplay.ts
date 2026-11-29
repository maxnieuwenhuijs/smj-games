// Spelen met een dier in de loopstand: een spelletje in het echte verblijf, met het echte dier. Snoepjes vangen,
// gooien en halen, touwtrekken, nadoen, borstelen, een ritme en verstoppertje (welk dier wat kent: playplan.ts).
// De bal, de stok en het touw staan in de wereld; onderin staat een kleine balk met wat je moet doen, de sterren en
// de knoppen. Het spel (game.ts) start een spelletje en geeft door wat er nodig is (zie PlayHost).
import './animalplay.css';
import * as THREE from 'three';
import { t } from '@smj/shared';
import type { Animal, AnimalWorld } from './animal';
import { drum, sfx } from './audio';
import { arcAt } from './care';
import type { SpeciesId } from './data';
import { tileXY } from './grid';
import { icon } from './icons';
import { BEAT, BRUSH, PLAY_OF, PLAY_ROUNDS, beatCount, beatGap, beatJudge, brushAfter, hideSpot, movesOf, simonRow, tugAfter, type PlayKind, type PlayMove } from './playplan';
import { toWorldX, toWorldZ } from './view';

/** Wat een spelletje van het spel nodig heeft. */
export interface PlayHost {
  scene: THREE.Scene;
  world: AnimalWorld;
  /** Waar de speler staat en waar hij naar kijkt (rasterpunt en richting). */
  walker(): [gx: number, gy: number, yaw: number];
  /** Rondkijken: slepen draait je hoofd (alleen bij spelletjes waarbij slepen niets anders doet). */
  turn(dx: number, dy: number): void;
  toScreen(gx: number, gy: number, h: number): { x: number; y: number };
  groundPoint(x: number, y: number): { gx: number; gy: number } | null;
  poof(gx: number, gy: number, h: number, size?: number): void;
  dust(gx: number, gy: number, n: number, size: number, color: number): void;
  float(text: string, gx: number, gy: number, h: number, cls?: string): void;
  /** Een snoepje naar het dier gooien (het vangt hem in de lucht); zonder wachttijd, het is een spelletje. */
  toss(a: Animal, from: [number, number, number]): void;
  /** Het geluid van het dier. */
  sound(a: Animal): void;
  /** De tegels van het verblijf waar het dier woont. */
  pen(a: Animal): number[];
  /** Plekken in het verblijf om achter te verstoppen (een slaapplek, een voerbak, een boom of steen). */
  hideSpots(a: Animal): [number, number][];
  /** Het spelletje is goed afgelopen: het dier is blij (en de speler ook). */
  won(a: Animal, kind: PlayKind): void;
  /** De uitleg wordt voorgelezen. */
  say(text: string): void;
}

const tileCenter = (i: number): [number, number] => [tileXY(i)[0] + 0.5, tileXY(i)[1] + 0.5];

/** De bal (rood met een witte band) of de stok (bruin met een knoest). */
function makeToss(kind: 'ball' | 'stick' | 'push'): THREE.Object3D {
  const g = new THREE.Group();
  if (kind === 'stick') {
    const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 0.9 });
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.42, 6), wood);
    stick.rotation.z = Math.PI / 2;
    const knot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.1, 5), wood);
    knot.position.set(0.06, 0.04, 0);
    knot.rotation.z = -0.6;
    g.add(stick, knot);
  } else {
    const big = kind === 'push' ? 0.16 : 0.085;
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(big, 2), new THREE.MeshStandardMaterial({ color: kind === 'push' ? 0x4a90e2 : 0xe0584f, roughness: 0.55 }));
    const band = new THREE.Mesh(new THREE.TorusGeometry(big * 1.002, big * 0.18, 6, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }));
    g.add(ball, band);
  }
  g.traverse(o => { o.castShadow = true; });
  return g;
}

/** Kleine tekeningetjes voor de knoppen bij nadoen. */
const MOVE_SVG: Record<PlayMove, string> = {
  hop: '<path d="M10 34 Q24 4 38 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M32 30 L38 34 L40 27" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  jumpturn: '<path d="M8 36 Q20 6 32 20 Q40 30 30 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M34 28 L30 34 L37 37" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  spin: '<path d="M36 24 A12 12 0 1 1 30 13" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M24 9 L31 13 L27 20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  bow: '<path d="M12 12 Q24 40 36 30" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="30" r="4" fill="currentColor"/>',
  roll: '<circle cx="24" cy="24" r="12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M24 12 V24 L32 30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  wave: '<path d="M16 38 V16 M22 38 V10 M28 38 V12 M34 38 V20" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M8 10 Q4 16 8 22 M42 10 Q46 16 42 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  stretch: '<path d="M6 24 H42 M12 17 L6 24 L12 31 M36 17 L42 24 L36 31" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  shake: '<path d="M8 24 L14 14 L20 34 L26 14 L32 34 L38 14 L42 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  bob: '<circle cx="24" cy="14" r="7" fill="currentColor"/><path d="M14 30 Q24 40 34 30 M18 38 Q24 44 30 38" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  fan: '<path d="M24 40 L6 18 M24 40 L14 10 M24 40 L24 6 M24 40 L34 10 M24 40 L42 18" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  clap: '<path d="M14 36 L20 10 M34 36 L28 10" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M24 6 V2 M16 6 L13 3 M32 6 L35 3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  breach: '<path d="M4 38 Q12 32 20 38 T36 38 T46 38" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M14 30 Q24 2 34 30" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  prance: '<path d="M12 40 L18 22 L30 16 L36 6 M18 22 L22 40 M30 16 L34 26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  flip: '<path d="M24 38 C4 38 4 8 24 8 C44 8 44 30 28 30" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M33 25 L28 30 L34 35" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
};
const moveIcon = (m: PlayMove): string => `<svg viewBox="0 0 48 48" aria-hidden="true">${MOVE_SVG[m]}</svg>`;

/** Een nootje dat bij elke tel van het ritme boven het dier opstijgt. */
const NOTE = '<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M19 35V11l19-5v23" fill="none" stroke="#3a2a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="13" cy="36" rx="7" ry="5.5" fill="#3a2a1a"/><ellipse cx="32" cy="30" rx="7" ry="5.5" fill="#3a2a1a"/></svg>';

/** Hoe lang je wacht tot het dier bij je is, voor het spelletje toch begint (tellen). */
const COME_WAIT = 6;
/** Loopt de speler verder weg dan dit (tegels), dan heeft het dier geen zin meer. */
const TOO_FAR = 6.5;

export class AnimalPlay {
  /** Het dier waarmee nu gespeeld wordt, en welk spelletje. */
  animal: Animal | null = null;
  kind: PlayKind | null = null;
  /** Wat elk dier het laatst speelde: de volgende keer komt er een ander spelletje. */
  private lastOf = new WeakMap<Animal, PlayKind>();
  private bar: HTMLElement;
  private pad: HTMLElement;
  private stage = 'come' as 'come' | 'play' | 'end';
  private wait = 0;
  private clock = 0;
  private round = 0;
  private stars = 0;
  // het ding dat je gooit (fetch), het touw (tug)
  private toy: THREE.Object3D | null = null;
  private rope: THREE.Mesh | null = null;
  /** Gooien en halen: wat de bal nu doet. */
  private ball: { phase: 'fly' | 'lie' | 'carry' | 'roll' | 'home'; t: number; from: [number, number, number]; to: [number, number, number]; at: [number, number] } | null = null;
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
    // het dier komt eerst naar je toe (bij verstoppertje en gooien hoeft dat niet)
    if (kind !== 'hide' && kind !== 'fetch') a.playGo(this.host.world, ...this.meet(a));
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
    let best: [number, number] = [gx, gy], score = Infinity;
    for (const i of this.host.pen(a)) {
      const [cx, cy] = tileCenter(i), d = Math.hypot(cx - gx, cy - gy);
      if (d < 0.85) continue;
      const front = ((cx - gx) * Math.sin(yaw) + (cy - gy) * Math.cos(yaw)) / d;
      const sc = d - front * 0.6;
      if (sc < score) {
        score = sc;
        best = [cx, cy];
      }
    }
    return best;
  }

  /** Stoppen (het kruisje, of de speler loopt weg): alles opruimen en het dier gaat weer zijn eigen gang. */
  stop(): void {
    const a = this.animal;
    if (a) a.playDone();
    this.animal = null;
    this.kind = null;
    this.ball = null;
    for (const o of [this.toy, this.rope]) if (o) this.host.scene.remove(o);
    this.toy = this.rope = null;
    this.pad.hidden = this.bar.hidden = true;
    this.pad.classList.remove('rub');
    this.drag = null;
    window.clearTimeout(this.judge);
    this.showNo++;
    this.beatN = 0;
    const fade = document.getElementById('walkfade');
    if (fade) fade.style.opacity = '0';
  }

  /** De balk onderin: wat je moet doen, de sterren, en eventueel knoppen. */
  private draw(title: string, buttons: string, say = false): void {
    const pips = this.kind ? Array.from({ length: PLAY_ROUNDS[this.kind] }, (_, i) => `<span class="pp-pip${i < this.stars ? ' ok' : ''}">${icon('star')}</span>`).join('') : '';
    this.bar.innerHTML =
      `<button class="pp-close" type="button" aria-label="${t('mini.close')}">${icon('cross')}</button>` +
      `<div class="pp-head"><span class="pp-pips">${pips}</span><b class="pp-title">${title}</b></div>` +
      (buttons ? `<div class="pp-row">${buttons}</div>` : '');
    this.bar.querySelector('.pp-close')!.addEventListener('click', () => this.stop());
    if (say) this.host.say(title);
  }

  /** Een ster erbij; na de laatste is het spelletje gewonnen. */
  private star(): void {
    this.stars++;
    // de ster licht meteen op in de balk
    this.bar.querySelectorAll('.pp-pip').forEach((pip, i) => pip.classList.toggle('ok', i < this.stars));
    sfx('chime', { volume: 0.5, rate: 1 + this.stars * 0.08 });
    const a = this.animal!;
    this.host.poof(a.px, a.py, a.top * 0.6, 0.8);
    if (this.stars >= PLAY_ROUNDS[this.kind!]) return this.win();
    this.round++;
  }

  private win(): void {
    const a = this.animal!, kind = this.kind!;
    this.stage = 'end';
    this.wait = 2.2;
    this.draw(t('play.done'), '', true);
    a.playMove(this.host.world, 'dance', 2.2);
    this.host.won(a, kind);
    sfx('cheer', { volume: 0.3 });
    this.pad.hidden = true;
  }

  // ------------------------------------------------------------ elk beeldje
  update(dt: number): void {
    const a = this.animal;
    if (!a) return;
    this.clock += dt;
    const [gx, gy] = this.host.walker();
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
      this.stage = 'play';
      a.playFace(gx, gy);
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
    switch (this.kind) {
      case 'treats':
        this.wait = 0;
        this.draw(t('play.treats'), '', true);
        break;
      case 'fetch':
        this.draw(t(style.toss === 'stick' ? 'play.fetch.stick' : 'play.fetch'), '', true);
        break;
      case 'tug':
        this.tug = 0;
        this.taps = 0;
        a.playMove(this.host.world, 'tug', 60);
        this.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 6), new THREE.MeshStandardMaterial({ color: 0xd9b56a, roughness: 0.9 }));
        this.rope.castShadow = true;
        this.host.scene.add(this.rope);
        this.draw(t('play.tug'), '<div class="pp-tug"><i></i><b></b></div>', true);
        break;
      case 'simon':
        this.simonShow();
        break;
      case 'brush':
        this.brushed = 0;
        a.playMove(this.host.world, 'look', 60);
        this.pad.classList.add('rub');
        this.draw(t(style.rub === 'tickle' ? 'play.tickle' : 'play.brush'), '<div class="pp-meter"><i></i></div>', true);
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
    if (!d || d.moved || this.stage !== 'play') return;
    this.tap(e.clientX, e.clientY);
  }

  /** Een tik op het scherm (geen sleep): wat dat doet hangt af van het spelletje. */
  private tap(x: number, y: number): void {
    const a = this.animal;
    if (!a) return;
    const [gx, gy] = this.host.walker();
    switch (this.kind) {
      case 'treats':
        if (this.clock < this.wait) return;
        this.wait = this.clock + 1.9;
        this.host.toss(a, [gx, gy, 0.5]);
        // na het vangen een ster
        setTimeout(() => {
          if (this.animal === a && this.kind === 'treats' && this.stage === 'play') this.star();
        }, 1300);
        return;
      case 'fetch':
        return this.throwToy(x, y);
      case 'tug':
        this.taps++;
        sfx('tap', { volume: 0.4, rate: 0.9 + Math.random() * 0.3, every: 0.03 });
        return;
      case 'hide':
        return this.seek(x, y);
      default:
    }
  }

  // ------------------------------------------------------------ gooien en halen
  /** Gooi de bal of stok naar waar je tikt (in het verblijf van het dier; daarbuiten: zo dichtbij als kan). */
  private throwToy(x: number, y: number): void {
    const a = this.animal!;
    if (this.ball) return;
    const [gx, gy] = this.host.walker();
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
    const toss = PLAY_OF[a.species as SpeciesId].toss ?? 'ball';
    if (!this.toy) {
      this.toy = makeToss(toss);
      this.host.scene.add(this.toy);
    }
    const rest = toss === 'push' ? 0.16 : 0.07;
    this.ball = { phase: 'fly', t: 0, from: [gx, gy, 0.5], to: [tx + (Math.random() - 0.5) * 0.3, ty + (Math.random() - 0.5) * 0.3, rest], at: [tx, ty] };
    sfx('tap', { volume: 0.5, rate: 0.8 });
  }

  private fetchStep(dt: number): void {
    const a = this.animal!, b = this.ball, toy = this.toy;
    if (!b || !toy) return;
    b.t += dt;
    const [gx, gy] = this.host.walker();
    const put = (p: [number, number, number]): void => {
      toy.position.set(toWorldX(p[0]), p[2], toWorldZ(p[1]));
    };
    const toss = PLAY_OF[a.species as SpeciesId].toss ?? 'ball';
    if (b.phase === 'fly') {
      const p = Math.min(1, b.t / 0.8);
      put(arcAt(b.from, b.to, p, 0.7));
      toy.rotation.x += dt * 9;
      if (p < 1) return;
      sfx('place', { volume: 0.5, rate: 0.9 });
      this.host.dust(b.to[0], b.to[1], 3, 0.5, 0xd9c9a8);
      b.phase = 'lie';
      b.t = 0;
      // het dier rent erachteraan
      a.playGo(this.host.world, b.to[0], b.to[1], true);
      return;
    }
    if (b.phase === 'lie') {
      put(b.to);
      const d = Math.hypot(a.px - b.to[0], a.py - b.to[1]);
      if (a.playIdle || d < 0.55 || b.t > 7) {
        b.t = 0;
        if (toss === 'push') {
          // een grote bal: het dier geeft hem een duw met zijn kop, en hij rolt naar je terug
          b.phase = 'roll';
          b.from = [...b.to];
          b.to = [gx + (b.to[0] - gx) * 0.25, gy + (b.to[1] - gy) * 0.25, b.to[2]];
          a.playMove(this.host.world, a.species === 'dolphin' || a.species === 'orca' ? 'clap' : 'bow');
          sfx('ride.boing', { volume: 0.5 });
        } else {
          // oppakken en terugbrengen
          b.phase = 'carry';
          a.playGo(this.host.world, ...this.meet(a));
          sfx('place', { volume: 0.4, rate: 1.3 });
        }
      }
      return;
    }
    if (b.phase === 'carry') {
      // de bal of stok in de bek: een stukje voor het dier, op kophoogte
      const dx = gx - a.px, dy = gy - a.py, len = Math.hypot(dx, dy) || 1, reach = Math.min(0.35, a.top * 0.45);
      put([a.px + (dx / len) * reach, a.py + (dy / len) * reach, a.top * 0.62]);
      if ((a.playIdle && b.t > 0.4) || b.t > 9) {
        b.phase = 'home';
        b.t = 0;
        b.from = [a.px + (dx / len) * reach, a.py + (dy / len) * reach, a.top * 0.62];
        b.to = [b.from[0], b.from[1], 0.07];
        a.playFace(gx, gy);
      }
      return;
    }
    if (b.phase === 'roll') {
      const p = Math.min(1, b.t / 1.2), q = 1 - (1 - p) * (1 - p);
      put([b.from[0] + (b.to[0] - b.from[0]) * q, b.from[1] + (b.to[1] - b.from[1]) * q, b.to[2]]);
      toy.rotation.x += dt * 6 * (1 - p);
      if (p < 1) return;
      b.phase = 'home';
      b.t = 0;
      b.from = [...b.to];
      return;
    }
    // neergelegd (of teruggerold): een ster, en de bal ligt klaar voor de volgende keer
    put(b.to);
    if (b.t < 0.35) return;
    this.ball = null;
    this.star();
    if (this.stage === 'play') sfx('place', { volume: 0.5 });
  }

  // ------------------------------------------------------------ touwtrekken
  private tugStep(dt: number): void {
    const a = this.animal!, rope = this.rope;
    const [gx, gy, yaw] = this.host.walker();
    this.tug = tugAfter(this.tug, this.taps, dt);
    this.taps = 0;
    a.tugPull = this.tug;
    const bar = this.bar.querySelector<HTMLElement>('.pp-tug b');
    if (bar) bar.style.left = `${(50 + this.tug * 46).toFixed(1)}%`;
    if (rope) {
      // van je hand (een stukje voor je, rechtsonder) naar de bek van het dier
      const hx = gx + Math.sin(yaw) * 0.3 - Math.cos(yaw) * 0.12, hy = gy + Math.cos(yaw) * 0.3 + Math.sin(yaw) * 0.12;
      const dx = hx - a.px, dy = hy - a.py, len = Math.hypot(dx, dy) || 1, reach = Math.min(0.3, a.top * 0.45);
      const ax = a.px + (dx / len) * reach, ay = a.py + (dy / len) * reach;
      const from = new THREE.Vector3(toWorldX(hx), 0.4, toWorldZ(hy)), to = new THREE.Vector3(toWorldX(ax), a.top * 0.58, toWorldZ(ay));
      const mid = from.clone().add(to).multiplyScalar(0.5);
      rope.position.copy(mid);
      rope.scale.set(1, from.distanceTo(to), 1);
      rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    }
    if (this.tug >= 1) {
      // gewonnen: het dier laat los en valt lachend om
      if (rope) this.host.scene.remove(rope);
      this.rope = null;
      a.tugPull = 0;
      a.playMove(this.host.world, 'roll');
      this.stars = PLAY_ROUNDS.tug - 1;
      this.star();
    }
  }

  // ------------------------------------------------------------ nadoen
  /** Het dier doet het rijtje voor; de knop van elke beweging licht op. */
  private simonShow(): void {
    const a = this.animal!, moves = movesOf(a.species as SpeciesId);
    this.row = simonRow(this.round);
    this.pos = 0;
    this.showing = true;
    const buttons = moves.map((m, i) => `<button class="pp-btn" type="button" data-i="${i}">${moveIcon(m)}<b>${t(`play.move.${m}`)}</b></button>`).join('');
    this.draw(t('play.simon.watch'), buttons, this.round === 0);
    this.bindButtons(i => this.simonTap(i));
    const gap = 1.7;
    this.row.forEach((k, n) => {
      setTimeout(() => {
        if (this.animal !== a || this.kind !== 'simon') return;
        a.playMove(this.host.world, moves[k] as never);
        this.flash(k, 'show');
      }, 500 + n * gap * 1000);
    });
    setTimeout(() => {
      if (this.animal !== a || this.kind !== 'simon') return;
      this.showing = false;
      const title = this.bar.querySelector('.pp-title');
      if (title) title.textContent = t('play.simon.you');
      if (this.round === 0) this.host.say(t('play.simon.you'));
    }, 500 + this.row.length * gap * 1000);
  }

  private simonTap(i: number): void {
    const a = this.animal!;
    if (this.showing || this.stage !== 'play') return;
    if (i === this.row[this.pos]) {
      this.flash(i, 'ok');
      sfx('place', { volume: 0.5, rate: 1 + this.pos * 0.1 });
      this.pos++;
      if (this.pos < this.row.length) return;
      this.star();
      if (this.stage !== 'play') return;
      a.playMove(this.host.world, 'hop');
      setTimeout(() => this.animal === a && this.kind === 'simon' && this.stage === 'play' && this.simonShow(), 1600);
      return;
    }
    // fout: het dier doet het nog een keer voor
    this.flash(i, 'no');
    sfx('nope', { volume: 0.5 });
    this.host.float(t('play.again'), a.px, a.py, a.top + 0.4, 'word');
    this.showing = true;
    setTimeout(() => this.animal === a && this.kind === 'simon' && this.stage === 'play' && this.simonShow(), 1100);
  }

  // ------------------------------------------------------------ ritme
  /**
   * Het dier stampt, klapt of roept een paar keer; daarna is het jouw beurt op de trommel. Hoe vaak, moet je zelf
   * tellen: de stippen onder de trommel komen er pas bij als je zelf tikt. `again`: het ging mis, dus het dier doet
   * hetzelfde nog een keer voor.
   */
  private rhythmShow(again = false): void {
    const a = this.animal!, beat = PLAY_OF[a.species as SpeciesId].beat ?? 'hop';
    if (!again) this.beatN = beatCount(this.round, this.beatN || null);
    const n = this.beatN, gap = beatGap(this.round) * 1000, run = ++this.showNo;
    const mine = (): boolean => this.animal === a && this.kind === 'rhythm' && this.showNo === run;
    this.beats = 0;
    this.showing = true;
    window.clearTimeout(this.judge);
    this.draw(t('play.rhythm.watch'), `<button class="pp-btn pp-drum" type="button" data-i="0">${icon('drum')}<span class="pp-dots"></span></button>`, this.round === 0 && !again);
    this.bindButtons(() => this.rhythmTap());
    for (let k = 0; k < n; k++)
      window.setTimeout(() => {
        if (!mine()) return;
        // elke tel: het kunstje, het geluid van het dier, een tikje en een nootje (zo kun je ook tellen met het geluid uit)
        a.playMove(this.host.world, beat, Math.min(0.75, (gap / 1000) * 0.85));
        this.host.sound(a);
        drum(false, 0.9);
        this.host.float(NOTE, a.px + (k % 2 ? 0.18 : -0.18), a.py, a.top + 0.25);
      }, 600 + k * gap);
    window.setTimeout(() => {
      if (!mine()) return;
      this.showing = false;
      const title = this.bar.querySelector('.pp-title');
      if (title) title.textContent = t('play.rhythm.you');
      if (this.round === 0 && !again) this.host.say(t('play.rhythm.you'));
    }, 600 + n * gap + 300);
  }

  /** Een tik op de trommel. Te vaak is meteen fout; of het genoeg was, blijkt als je even niet meer tikt. */
  private rhythmTap(): void {
    if (this.showing || this.stage !== 'play') return;
    const a = this.animal!, n = this.beatN, run = this.showNo;
    this.beats++;
    drum(true, 0.8);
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
    if (s.x < -999 || Math.hypot(x - s.x, y - s.y) > BRUSH.reach + a.top * 60 || len < 2) return;
    this.brushed = brushAfter(this.brushed, dt);
    const meter = this.bar.querySelector<HTMLElement>('.pp-meter i');
    if (meter) meter.style.width = `${Math.round(this.brushed * 100)}%`;
    const tickle = PLAY_OF[a.species as SpeciesId].rub === 'tickle';
    if (Math.random() < 0.18) this.host.dust(a.px, a.py, 2, 0.5, tickle ? 0xffe6f0 : 0xf4ead8);
    sfx(tickle ? 'guest.laugh' : 'paint', { volume: 0.3, every: tickle ? 0.9 : 0.25 });
    if (Math.random() < 0.05) this.host.float(icon('heart'), a.px, a.py, a.top + 0.1);
  }

  private brushStep(dt: number): void {
    const a = this.animal!;
    // af en toe wiegt het dier lekker mee
    if (this.rubbing && a.playIdle && Math.random() < dt * 0.8) a.playMove(this.host.world, PLAY_OF[a.species as SpeciesId].rub === 'tickle' ? 'shimmy' : 'sway');
    else if (a.playIdle) a.playMove(this.host.world, 'look', 30);
    if (this.brushed < 1) return;
    this.pad.classList.remove('rub');
    this.stars = PLAY_ROUNDS.brush - 1;
    this.star();
  }

  // ------------------------------------------------------------ verstoppertje
  /** Ogen dicht: het wordt even donker, en het dier verstopt zich achter een van de plekken. */
  private hideClose(): void {
    const a = this.animal!;
    const [gx, gy] = this.host.walker();
    this.hidden = -2;
    this.draw(t('play.hide.close'), '', this.round === 0);
    const fade = document.getElementById('walkfade');
    if (fade) fade.style.opacity = '0.85';
    setTimeout(() => {
      if (this.animal !== a || this.kind !== 'hide') return;
      const near = this.spots.map(([x, y]) => Math.hypot(x - gx, y - gy));
      this.hidden = hideSpot(this.spots.length, this.lastSpot, near);
      this.lastSpot = this.hidden;
      a.model.root.visible = false;
      if (fade) fade.style.opacity = '0';
      this.hintAt = this.clock + 6;
      const title = this.bar.querySelector('.pp-title');
      if (title) title.textContent = t('play.hide.find');
      if (this.round === 0) this.host.say(t('play.hide.find'));
    }, 1800);
  }

  private hideStep(_dt: number): void {
    // duurt het lang, dan wiebelt er iets bij de goede plek: een hint
    if (this.hidden >= 0 && this.clock > this.hintAt) {
      this.hintAt = this.clock + 3;
      const [x, y] = this.spots[this.hidden];
      this.host.dust(x, y, 3, 0.6, 0xe9f5d8);
      this.host.float(icon('question'), x, y, 0.8);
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
    if (best !== this.hidden) {
      sfx('nope', { volume: 0.4 });
      this.host.float(t('play.no'), sx, sy, 0.8, 'word');
      return;
    }
    // gevonden: het dier springt tevoorschijn, naast het ding waar het achter zat
    const free = this.host.pen(a).map(tileCenter).filter(([cx, cy]) => !this.spots.some(([px, py]) => Math.hypot(px - cx, py - cy) < 0.3));
    const [nx, ny] = free.sort((p, q) => Math.hypot(p[0] - sx, p[1] - sy) - Math.hypot(q[0] - sx, q[1] - sy))[0] ?? [sx, sy];
    a.moveTo(nx, ny);
    a.model.root.visible = true;
    this.hidden = -1;
    a.playMove(this.host.world, 'hop');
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
  private flash(i: number, cls: 'show' | 'ok' | 'no'): void {
    const b = this.bar.querySelector<HTMLElement>(`.pp-btn[data-i="${i}"]`);
    if (!b) return;
    b.classList.remove('show', 'ok', 'no');
    void b.offsetWidth;
    b.classList.add(cls);
    // na een tel is de knop weer gewoon
    window.setTimeout(() => b.classList.remove(cls), 900);
  }
}
