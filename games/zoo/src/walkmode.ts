// De loopstand: zelf als bezoeker door je eigen park lopen. Hier zitten de toetsen, het slepen om rond te kijken,
// de grote ronde knop op een tablet, het stipje in het midden en het wolkje met de naam. De sommen staan in walk.ts,
// de camera in view.ts; wat er in het park staat en wat een dier of gast doet, vraagt dit aan het spel (WalkHost).
import { t } from '@smj/shared';
import { sfx } from './audio';
import type { View } from './view';
import { APPROACH, WALK, ahead, approachStep, bobHeight, clampPitch, lookPitch, pickLook, pitchLimit, stepAside, rightOf, stepWalker, stickInput, type Body, type LookTarget, type WalkGround } from './walk';
import { WalkAim } from './walkaim';
import type { WalkAct } from './walkact';

/** Iets waar je in de loopstand naar kunt kijken: een dier, een gast of een kraam. */
export interface WalkTarget extends LookTarget {
  /** Zo hoog staat het wolkje met de naam. */
  top: number;
  /** Het dier, de gast of de kraam zelf: zo weet je of je nog naar hetzelfde kijkt. */
  id: object;
  /** Wat er in het wolkje staat (HTML). */
  tag(): string;
  /** Een tik of de spatiebalk: het dier of de gast doet iets voor je. */
  poke?(): void;
}

/**
 * Ergens in of op zitten terwijl je rondloopt: een bankje van de tribune, een bakje van het reuzenrad, een paard van
 * de draaimolen, een wagon van de trein. Je ogen volgen de stoel; rondkijken (slepen of de pijltjes) kan nog steeds.
 */
export interface WalkSeat {
  /**
   * Waar je ogen nu zijn en waar de stoel naartoe wijst: [gx, gy, hoogte, richting], en als de stoel zelf kantelt (de
   * schommel, de glijbaan) hoe ver je daardoor omhoog (+) of omlaag (-) kijkt. Null: de rit is voorbij en je stapt uit.
   */
  pose(): [gx: number, gy: number, h: number, yaw: number, tilt?: number] | null;
  /** Waar je staat als je uitstapt, en waar je dan naar kijkt (als dat ertoe doet). */
  exit(): [gx: number, gy: number, yaw?: number];
  /** Je bent uitgestapt: zelf, of omdat de rit voorbij was. */
  left?(): void;
  /** Een bankje: je staat vanzelf op als je iets gaat doen. In een attractie blijf je zitten tot je uitstapt. */
  loose?: boolean;
}

/** Wat de loopstand van het spel nodig heeft. */
export interface WalkHost {
  view: View;
  canvas: HTMLCanvasElement;
  /** Waar je begint: een plek op het raster en de kant waar je naar kijkt. */
  start(): [gx: number, gy: number, yaw: number];
  /** Waar je niet doorheen kunt. */
  ground(): WalkGround;
  /** Alles waar je naar kunt kijken. */
  targets(): WalkTarget[];
  /** De loopstand gaat aan of uit (het spel verstopt dan de knoppenbalk, of laat hem weer zien). */
  changed(on: boolean): void;
  /** Een tik (of Spatie) terwijl je nergens naar kijkt: gebruik wat je in je hand hebt (zie walkhand.ts). */
  use?(): void;
  /** Wat een tik op dit ding nu zou doen, voor het plaatje naast het mikpunt (zie walkaim.ts). Null: niets. */
  act?(target: WalkTarget): WalkAct | null;
  /** Een toets die het spel zelf wil hebben (een plaatje kiezen bij een kraam). Geeft terug of hij gebruikt is. */
  key?(code: string): boolean;
  /** Het plaatje op de knop om uit te stappen. */
  outIcon?(): string;
  /** De dieren vlak bij je: daar loop je zacht omheen in plaats van erdoorheen (zie `stepAside` in walk.ts). */
  bodies?(): Body[];
}

/** Toetsen om te lopen. Spatie, Enter en E zijn om iets aan te tikken, Escape om weer omhoog te gaan. */
const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
const POKE_KEYS = new Set(['Space', 'Enter', 'KeyE', 'NumpadEnter']);
/** Zoveel pixels mag je vinger bewegen en is het nog een tik. */
const TAP_SLOP = 9;
/** Zit je ergens in, dan stap je uit door zo lang (tellen) vooruit of achteruit te duwen: niet per ongeluk. */
const OFF_HOLD = 0.4;

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const div = (id: string, html = ''): HTMLDivElement => {
  const d = document.createElement('div');
  d.id = id;
  d.innerHTML = html;
  d.hidden = true;
  return d;
};

export class WalkMode {
  /** Staat de loopstand aan (ook al tijdens het naar beneden vliegen)? */
  on = false;
  private gx = 0;
  private gy = 0;
  private yaw = 0;
  private pitch = WALK.pitch;
  /** Hoe snel je nu loopt (tegels per tel, op het raster) en draait (radialen per tel). */
  private vx = 0;
  private vy = 0;
  private spin = 0;
  /** Loopt op met de afgelegde weg: voor het knikje en de stapjes. */
  private phase = 0;
  private moving = 0;
  private keys = new Set<string>();
  private stick = { id: -1, cx: 0, cy: 0, forward: 0, turn: 0 };
  private drag: { id: number; x: number; y: number; sx: number; sy: number; moved: boolean } | null = null;
  private ground: WalkGround | null = null;
  private groundAge = 0;
  private targets: WalkTarget[] = [];
  /** Waar je nu naar kijkt. */
  private seen: WalkTarget | null = null;
  private tagFor: object | null = null;
  /** Wat er nu in het wolkje staat, en wanneer er weer gekeken wordt of dat nog klopt (een dier wil ineens spelen). */
  private tagHtml = '';
  private tagAge = 0;
  /** De stoel waar je in zit (zie WalkSeat), waar die het laatst naartoe wees, en hoe lang je al duwt om uit te stappen. */
  private seat: WalkSeat | null = null;
  private seatYaw = 0;
  private offT = 0;
  /** Vanzelf ergens naartoe lopen om er iets te doen (zie `approach`): waarheen, hoe dichtbij, en wat er dan gebeurt. */
  private auto: { gx: number; gy: number; h: number; reach: number; near: number; done: () => void; t: number; stuck: number } | null = null;
  /** Zo keek je (omhoog of omlaag) voor je vanzelf naar iets ging kijken, en of je daar nu naar terug gaat (zie `settle`). */
  private pitchWas: number | null = null;
  private pitchBack = false;

  private dot = div('walkdot');
  private tag = div('walktag');
  private pad = div('walkpad', '<i class="knob"></i>');
  private knob: HTMLElement;
  /** De knop om uit te stappen: alleen te zien als je ergens in zit. */
  private out = document.createElement('button');
  /** Het plaatje naast het mikpunt: wat een tik nu doet (zie walkaim.ts). */
  private aim: WalkAim;

  constructor(private host: WalkHost) {
    const ui = document.getElementById('ui') ?? document.body;
    this.pad.setAttribute('aria-label', t('walk.stick'));
    this.out.id = 'walkout';
    this.out.className = 'tool';
    this.out.hidden = true;
    this.out.innerHTML = host.outIcon?.() ?? '';
    this.out.setAttribute('aria-label', t('walk.out'));
    this.out.title = t('walk.out');
    this.out.addEventListener('click', () => {
      this.out.blur();
      this.stand();
    });
    ui.append(this.dot, this.tag, this.pad, this.out);
    this.aim = new WalkAim(ui, { act: target => this.host.act?.(target) ?? null, under: (x, y) => this.under(x, y) });
    this.knob = this.pad.querySelector('.knob')!;
    this.listen();
  }

  /** Naar beneden (aan) of weer omhoog (uit). */
  set(on: boolean): void {
    if (on === this.on) return;
    this.on = on;
    const v = this.host.view;
    if (on) {
      // de knop die je net aantikte, mag de spatiebalk niet opvangen
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      // nog op weg naar boven? Dan ga je gewoon terug naar waar je was
      if (!v.walking) {
        const [gx, gy, yaw] = this.host.start();
        Object.assign(this, { gx, gy, yaw, pitch: WALK.pitch });
      }
      Object.assign(this, { vx: 0, vy: 0, spin: 0, moving: 0 });
      this.ground = this.host.ground();
      this.groundAge = 0;
      v.setEye(this.gx, this.gy, WALK.eye, this.yaw, this.pitch);
    } else {
      this.keys.clear();
      this.drag = null;
      this.release();
      this.seen = null;
      this.aim.hide();
      this.auto = null;
      this.pitchWas = null;
      this.pitchBack = false;
      // weer omhoog: je stapt eerst uit
      this.stand();
    }
    v.setWalk(on);
    this.dot.hidden = !on;
    this.pad.hidden = !on || !touchy();
    this.tag.hidden = true;
    this.tagFor = null;
    this.host.canvas.style.cursor = on ? 'grab' : '';
    this.host.changed(on);
  }

  toggle(): void {
    this.set(!this.on);
  }

  /** Rondkijken van buitenaf (een spelletje vangt het slepen zelf op): zoveel pixels opzij en omhoog. */
  look(dx: number, dy: number): void {
    this.yaw -= dx * WALK.drag;
    this.pitch = clampPitch(this.pitch - dy * WALK.drag, this.pitchUp);
    this.ownLook();
  }

  /** Zo diep sta je nu onder het gewone pad: op de trap naar de glazen tunnel, of in de tunnel zelf. */
  private get low(): number {
    return this.host.view.sink(this.gx, this.gy);
  }

  /** Zo ver mag je hier omhoog kijken: in de glazen tunnel verder dan buiten (de dieren zwemmen boven je). */
  private get pitchUp(): number {
    return pitchLimit(this.low);
  }

  /** Je kijkt zelf ergens anders heen: dan gaat je hoofd niet meer vanzelf terug naar hoe je keek. */
  private ownLook(): void {
    this.pitchWas = null;
    this.pitchBack = false;
  }

  /**
   * Loop vanzelf naar (gx, gy) tot je er hooguit `reach` tegels vandaan staat (of niet verder kunt: een hek), en kijk
   * naar het ding op hoogte `h`. Dan gebeurt `done`. Sta je er dichter op dan `near`, dan doe je eerst een stapje
   * terug. Zelf lopen breekt het af. Van een bankje sta je eerst op; in een attractie blijf je zitten en gebeurt er
   * niets.
   */
  approach(gx: number, gy: number, h: number, reach: number, near: number, done: () => void): void {
    if (!this.on || !this.host.view.walkDown) return;
    if (this.seat) {
      if (!this.seat.loose) return;
      this.stand();
    }
    if (this.pitchWas === null) this.pitchWas = this.pitch;
    this.pitchBack = false;
    this.auto = { gx, gy, h, reach, near, done, t: 0, stuck: 0 };
  }

  /** Ben je vanzelf ergens naartoe aan het lopen? */
  get busy(): boolean {
    return !!this.auto;
  }

  /** Klaar met het werk: je kijkt weer zoals je keek voor je ernaartoe liep. */
  settle(): void {
    if (this.pitchWas !== null && !this.auto) this.pitchBack = true;
  }

  /** De kant waar je naar kijkt (zie `ahead` in walk.ts). */
  get facing(): number {
    return this.yaw;
  }

  /** Zit je ergens in of op? */
  get seated(): boolean {
    return !!this.seat;
  }

  /** Ga hier zitten: je ogen volgen de stoel tot je uitstapt of de rit voorbij is. Lukt dat? */
  sit(seat: WalkSeat): boolean {
    const p = this.on ? seat.pose() : null;
    if (!p) return false;
    this.auto = null;
    this.ownLook();
    this.stand();
    this.seat = seat;
    this.seatYaw = this.yaw = p[3];
    this.pitch = WALK.pitch;
    this.offT = 0;
    Object.assign(this, { gx: p[0], gy: p[1], vx: 0, vy: 0, spin: 0, moving: 0 });
    this.out.hidden = false;
    sfx('tap', { volume: 0.5 });
    return true;
  }

  /** Uitstappen: je staat weer op de grond. */
  stand(): void {
    const seat = this.seat;
    if (!seat) return;
    this.seat = null;
    this.out.hidden = true;
    const [gx, gy, yaw] = seat.exit();
    Object.assign(this, { gx, gy, vx: 0, vy: 0, spin: 0, moving: 0 });
    if (yaw !== undefined) this.yaw = yaw;
    // even opnieuw kijken wat er in de weg staat op de plek waar je uitstapt
    this.groundAge = 99;
    seat.left?.();
  }

  /** Waar de loper nu staat, op het raster. */
  get at(): [number, number] {
    return [this.gx, this.gy];
  }

  /** Je stapjes: hoe ver je al gelopen hebt en hoe hard je nu loopt (0 tot 1). Daar wiebelt je hand op mee. */
  get gait(): [number, number] {
    return [this.phase, this.moving];
  }

  /** De ring op de grond onder wat je aankijkt (zie View.showMarks). */
  marks(spots: { gx: number; gy: number; r?: number }[]): void {
    const s = this.on ? this.seen : null;
    if (s) spots.push({ gx: s.gx, gy: s.gy, r: (s.r + 0.3) / 0.25 });
  }

  /** Elk beeldje: lopen, draaien, en kijken waar je naar kijkt. */
  update(dt: number): void {
    if (!this.on) return;
    const v = this.host.view;
    // af en toe opnieuw vragen wat in de weg staat: een omgeduwd hek, een nieuwe sneeuwpop
    this.groundAge += dt;
    if (!this.ground || this.groundAge > 2) {
      this.ground = this.host.ground();
      this.groundAge = 0;
    }
    if (this.seat && this.ride(dt)) return;
    if (v.walkDown) this.walk(dt);
    // de tunnel uit: keek je daar ver omhoog, dan zakt je blik rustig terug naar hoe ver dat buiten kan
    const up = this.pitchUp;
    if (this.pitch > up) this.pitch = Math.max(up, this.pitch - dt * 1.6);
    // na het werk: je hoofd gaat rustig terug naar hoe je keek
    if (this.pitchBack && this.pitchWas !== null && !this.auto) {
      this.pitch += (this.pitchWas - this.pitch) * Math.min(1, dt * 4);
      if (Math.abs(this.pitchWas - this.pitch) < 0.01) this.ownLook();
    }
    v.setEye(this.gx, this.gy, bobHeight(this.phase, this.moving), this.yaw, this.pitch);
    this.lookAround();
  }

  /**
   * Je zit ergens in: je ogen volgen de stoel. Draait de stoel (de draaimolen), dan draai je mee; met de pijltjes of
   * de ronde knop kijk je opzij, en wie even vooruit of achteruit duwt, stapt uit. Geeft false als de rit voorbij is.
   */
  private ride(dt: number): boolean {
    const p = this.seat!.pose();
    if (!p) {
      this.stand();
      return false;
    }
    const k = this.keys;
    const turn = clamp((k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) - (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - this.stick.turn, -1, 1);
    const push = k.has('KeyW') || k.has('ArrowUp') || k.has('KeyS') || k.has('ArrowDown') || Math.abs(this.stick.forward) > 0.6;
    this.offT = push ? this.offT + dt : 0;
    if (this.offT > OFF_HOLD) {
      this.stand();
      return false;
    }
    this.yaw += p[3] - this.seatYaw + turn * WALK.turn * dt;
    this.seatYaw = p[3];
    this.gx = p[0];
    this.gy = p[1];
    this.moving = 0;
    // zolang er een rijtje plaatjes openstaat (iets kopen), zit de knop om uit te stappen niet in de weg
    this.out.hidden = !!document.querySelector('#walkpick:not([hidden])');
    this.host.view.setEye(p[0], p[1], p[2], this.yaw, clampPitch(this.pitch + (p[4] ?? 0)));
    this.lookAround();
    return true;
  }

  /**
   * Eén stukje vanzelf lopen naar waar je iets gaat doen (zie `approach`). Geeft false als je zelf weer loopt of
   * draait: dan is het vanzelf lopen voorbij en loop je gewoon verder.
   */
  private autoWalk(dt: number): boolean {
    const a = this.auto!, k = this.keys;
    const own = [...k].some(code => MOVE_KEYS.has(code) && !code.startsWith('Shift')) || Math.hypot(this.stick.forward, this.stick.turn) > 0.3;
    if (own || !this.ground) {
      this.auto = null;
      this.settle();
      return false;
    }
    a.t += dt;
    const s = approachStep(this.gx, this.gy, this.yaw, a.gx, a.gy, a.reach, dt, this.ground, a.near);
    this.gx = s.x;
    this.gy = s.y;
    this.yaw = s.yaw;
    this.vx = this.vy = this.spin = 0;
    // kijk naar het ding: het gereedschap komt er van onderen bij in beeld
    this.pitch += (lookPitch(a.h, Math.hypot(a.gx - s.x, a.gy - s.y), WALK.eye - this.low, this.pitchUp) - this.pitch) * Math.min(1, dt * 7);
    this.stepped(s.moved, dt);
    a.stuck = !s.there && s.moved < WALK.speed * dt * 0.15 ? a.stuck + dt : 0;
    // er zijn (of niet verder kunnen) en ernaar kijken: dan begint het werk
    if (((s.there || a.stuck > APPROACH.stuck) && s.facing) || a.t > APPROACH.most) {
      this.auto = null;
      a.done();
    }
    return true;
  }

  /** Je hebt een stukje gelopen: het knikje van je hoofd en bij elke stap een zacht tikje. */
  private stepped(moved: number, dt: number): void {
    this.moving += (clamp(moved / Math.max(dt, 1e-4) / WALK.speed, 0, 1) - this.moving) * Math.min(1, dt * 8);
    const before = Math.floor(this.phase / Math.PI);
    this.phase += (moved / WALK.stride) * Math.PI;
    if (Math.floor(this.phase / Math.PI) !== before) sfx('walk.step', { volume: 0.35, rate: 0.9 + Math.random() * 0.2, every: 0.15 });
  }

  /** Lopen en draaien met de pijltjes, WASD of de grote ronde knop. */
  private walk(dt: number): void {
    if (this.auto && this.autoWalk(dt)) return;
    const k = this.keys, shift = k.has('ShiftLeft') || k.has('ShiftRight');
    const left = k.has('KeyA') || k.has('ArrowLeft'), right = k.has('KeyD') || k.has('ArrowRight');
    let forward = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    // met shift stap je opzij in plaats van te draaien
    let turn = shift ? 0 : (left ? 1 : 0) - (right ? 1 : 0);
    const side = shift ? (right ? 1 : 0) - (left ? 1 : 0) : 0;
    forward = clamp(forward + this.stick.forward, -1, 1);
    turn = clamp(turn - this.stick.turn, -1, 1);
    // zacht op gang komen en zacht stoppen
    const ease = Math.min(1, dt * 8);
    this.spin += (turn * WALK.turn - this.spin) * ease;
    this.yaw += this.spin * dt;
    const speed = forward >= 0 ? WALK.speed : WALK.back;
    const [fx, fy] = ahead(this.yaw), [rx, ry] = rightOf(this.yaw);
    const wx = fx * forward * speed + rx * side * WALK.back, wy = fy * forward * speed + ry * side * WALK.back;
    this.vx += (wx - this.vx) * ease;
    this.vy += (wy - this.vy) * ease;
    let moved = 0;
    if (this.ground && Math.hypot(this.vx, this.vy) > 1e-3) {
      const [nx, ny] = stepWalker(this.gx, this.gy, this.vx * dt, this.vy * dt, this.ground);
      moved = Math.hypot(nx - this.gx, ny - this.gy);
      this.gx = nx;
      this.gy = ny;
    }
    // om een dier glijd je zacht heen (ook als het dier naar jou toe loopt); een hek houdt je daarbij gewoon tegen
    const bodies = this.ground && this.host.bodies?.();
    if (bodies && bodies.length) {
      const [px, py] = stepAside(this.gx, this.gy, bodies), soft = Math.min(1, dt * 9);
      if (px || py) [this.gx, this.gy] = stepWalker(this.gx, this.gy, px * soft, py * soft, this.ground!);
    }
    this.stepped(moved, dt);
  }

  /** Wat recht voor je staat: dat krijgt een ring op de grond en een wolkje met zijn naam. */
  private lookAround(): void {
    const v = this.host.view;
    if (!v.walkDown) {
      this.seen = null;
      this.tag.hidden = true;
      this.dot.classList.remove('on');
      this.aim.hide();
      return;
    }
    this.targets = this.host.targets();
    // (in de glazen tunnel staan je ogen lager: dan kijk je van onderen naar de dieren boven je)
    const i = pickLook(this.gx, this.gy, WALK.eye - this.low, this.yaw, this.pitch, this.targets);
    const seen = i < 0 ? null : this.targets[i];
    this.seen = seen;
    this.dot.classList.toggle('on', !!seen);
    this.aim.update(seen);
    if (!seen) {
      this.tag.hidden = true;
      this.tagFor = null;
      return;
    }
    this.tagAge += 1;
    if (this.tagFor !== seen.id || this.tagAge >= 15) {
      // een ander ding, of af en toe opnieuw: wat er in het wolkje staat kan veranderen ('Speel met mij!', 'Was mij!')
      const html = seen.tag();
      if (this.tagFor !== seen.id || html !== this.tagHtml) this.tag.innerHTML = this.tagHtml = html;
      this.tagFor = seen.id;
      this.tagAge = 0;
    }
    const s = v.toScreen(seen.gx, seen.gy, seen.top);
    this.tag.hidden = s.x < -999;
    this.tag.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
  }

  /** Tik op iets: wat onder je vinger staat, of anders wat je met het stipje aankijkt. */
  private tap(x: number, y: number): void {
    if (!this.host.view.walkDown) return;
    this.poke(this.under(x, y) ?? this.seen);
  }

  /** Wat er op het scherm onder (x, y) staat, onder een vinger of de muis: het ding dat het dichtst bij is (groter is makkelijker). */
  private under(x: number, y: number): WalkTarget | null {
    const v = this.host.view;
    const focal = innerHeight / (2 * Math.tan((WALK.fov * Math.PI) / 360));
    let best: WalkTarget | null = null, bestD = Infinity;
    for (const target of this.targets) {
      const d = Math.hypot(target.gx - this.gx, target.gy - this.gy);
      if (d > WALK.lookRange + 2) continue;
      const s = v.toScreen(target.gx, target.gy, target.h);
      if (s.x < -999) continue;
      const reach = Math.max(44, (target.r * focal) / Math.max(0.3, d));
      const off = Math.hypot(s.x - x, s.y - y);
      if (off < reach && off / reach < bestD) {
        bestD = off / reach;
        best = target;
      }
    }
    return best;
  }

  /** Iets aantikken; kijk je nergens naar, dan gebruik je wat je in je hand hebt. */
  private poke(target: WalkTarget | null): void {
    if (target) target.poke?.();
    else this.host.use?.();
  }

  private release(): void {
    this.stick.id = -1;
    this.stick.forward = this.stick.turn = 0;
    this.knob.style.transform = '';
  }

  private listen(): void {
    const canvas = this.host.canvas;
    addEventListener('keydown', e => {
      if (!this.on || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        this.set(false);
      } else if (!e.repeat && this.host.key?.(e.code)) {
        e.preventDefault();
      } else if (POKE_KEYS.has(e.code)) {
        e.preventDefault();
        if (!e.repeat) this.poke(this.seen);
      } else if (MOVE_KEYS.has(e.code)) {
        e.preventDefault();
        this.keys.add(e.code);
      }
    });
    addEventListener('keyup', e => {
      this.keys.delete(e.code);
      if (this.on && POKE_KEYS.has(e.code)) e.preventDefault();
    });
    addEventListener('blur', () => this.keys.clear());

    // slepen op het beeld: rondkijken; een tik: iets aantikken
    canvas.addEventListener('pointerdown', e => {
      if (!this.on || this.drag) return;
      this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', e => {
      const d = this.drag;
      if (!this.on || !d || d.id !== e.pointerId) return;
      this.yaw -= (e.clientX - d.x) * WALK.drag;
      this.pitch = clampPitch(this.pitch - (e.clientY - d.y) * WALK.drag, this.pitchUp);
      d.x = e.clientX;
      d.y = e.clientY;
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > TAP_SLOP) {
        d.moved = true;
        // je kijkt zelf rond: dan gaat je hoofd na het werk niet vanzelf terug
        this.ownLook();
      }
    });
    const up = (e: PointerEvent): void => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      this.drag = null;
      if (!this.on) return;
      canvas.style.cursor = 'grab';
      if (!d.moved && e.type === 'pointerup') this.tap(e.clientX, e.clientY);
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    // met een muis: waar hij staat, voor het plaatje van wat een klik daar doet (niet tijdens het rondkijken)
    canvas.addEventListener('pointermove', e => {
      if (this.on && e.pointerType === 'mouse') this.aim.mouse(this.drag ? null : e.clientX, e.clientY);
    });
    canvas.addEventListener('pointerleave', () => this.aim.mouse(null));

    // de grote ronde knop linksonder: duw hem de kant op waar je heen wilt
    const pad = this.pad;
    pad.addEventListener('pointerdown', e => {
      if (!this.on || this.stick.id >= 0) return;
      e.preventDefault();
      pad.setPointerCapture(e.pointerId);
      const box = pad.getBoundingClientRect();
      Object.assign(this.stick, { id: e.pointerId, cx: box.left + box.width / 2, cy: box.top + box.height / 2 });
      this.moveStick(e.clientX, e.clientY);
    });
    pad.addEventListener('pointermove', e => {
      if (e.pointerId === this.stick.id) this.moveStick(e.clientX, e.clientY);
    });
    const done = (e: PointerEvent): void => {
      if (e.pointerId === this.stick.id) this.release();
    };
    pad.addEventListener('pointerup', done);
    pad.addEventListener('pointercancel', done);
  }

  private moveStick(x: number, y: number): void {
    const s = this.stick, dx = x - s.cx, dy = y - s.cy;
    const { forward, turn } = stickInput(dx, dy);
    s.forward = forward;
    // op een tablet draai je wat rustiger dan met de pijltjes: anders draait de wereld je om de oren
    s.turn = turn * 0.8;
    const len = Math.hypot(dx, dy), k = len > WALK.stick ? WALK.stick / len : 1;
    this.knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
  }
}

/** Wat er in het wolkje staat: de naam, een plaatje en eronder klein wat het is. Namen kunnen van de speler zijn: dus als tekst. */
export function tagHtml(name: string, pic: string, sub: string): string {
  const esc = (s: string): string => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  return `<b>${esc(name)}</b><span class="sub">${pic}${sub ? `<i>${esc(sub)}</i>` : ''}</span>`;
}

/** Een scherm met aanraken: dan staat de grote ronde knop er. */
export function touchy(): boolean {
  return (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 0;
}
