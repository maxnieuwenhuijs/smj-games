// Proefverblijf: een rij dieren naast elkaar voor de camera van de loopstand, om bewegingen en modellen na te kijken.
// Alleen voor het ontwikkelen. Start het spel (npm run dev), open een testpark en typ in de console:
//
//   const { S } = await import('/@fs/<pad naar de repo>/tools/playtest/studio.js');
//   await S.row(['cow', 'penguin', 'dolphin', 'chicken', 'elephant']);   // vijf dieren op een rij, de camera ervoor
//   S.all('flip');                                                        // ze doen allemaal hetzelfde kunstje
//   S.one(2, 'playdead');                                                 // alleen het derde dier
//   S.cam(3.2, 0.2);                                                      // de camera verder weg, of opzij
//
// Het proefverblijf (8 bij 6 tegels, linksachter in het park) wordt de eerste keer vanzelf gebouwd. De dieren in de
// rij staan stil (ze denken dat er een spelletje bezig is) tot je `S.clear()` doet.
const z = () => window.__zoo;
const models = await import('/src/models.ts');
const data = await import('/src/data.ts');

const PEN = { x0: 12, y0: 13, x1: 19, y1: 18 };
const ROW_Y = 14.4;

export const S = {
  animals: [],
  gap: 1.15,

  /** Het proefverblijf: gras met een houten hek eromheen. */
  build() {
    const g = z(), grass = data.TERRAINS.indexOf('grass');
    if (g.grid.getEdge({ o: 'h', x: PEN.x0, y: PEN.y0 }) === 1) return;
    for (let y = PEN.y0; y <= PEN.y1; y++) for (let x = PEN.x0; x <= PEN.x1; x++) g.grid.setTerrain(x, y, grass);
    for (let x = PEN.x0; x <= PEN.x1; x++) for (const y of [PEN.y0, PEN.y1 + 1]) g.grid.setEdge({ o: 'h', x, y }, 1);
    for (let y = PEN.y0; y <= PEN.y1; y++) for (const x of [PEN.x0, PEN.x1 + 1]) g.grid.setEdge({ o: 'v', x, y }, 1);
    g.gridChanged();
    g.view.paintTerrain(g.grid);
  },

  /** Overdag, en niemand wordt ziek of ontsnapt. */
  calm() {
    const g = z(), cycle = data.DAY_SECONDS + data.NIGHT_SECONDS;
    g.sickIn = g.escapeIn = 1e9;
    const at = (g.timeBase + g.clock) % cycle;
    if (at > data.DAY_SECONDS - 60 || at < 20) g.timeBase += cycle - at + 40;
  },

  /** Alle dieren uit het proefverblijf (ook die van een vorige keer, die nog in het opgeslagen park stonden). */
  clear() {
    const g = z();
    for (const a of [...g.animals]) if (a.gx >= PEN.x0 && a.gx <= PEN.x1 + 1 && a.gy >= PEN.y0 && a.gy <= PEN.y1 + 1) g.removeAnimal(a);
    this.animals = [];
  },

  /** Zet deze soorten op een rij (elk 'soort' of 'soort:variant'), met hun neus naar de camera. */
  async row(list, variant = 'male') {
    const g = z();
    this.build();
    this.calm();
    this.clear();
    await Promise.all(list.map(s => models.loadSpecies(s.split(':')[0])));
    const mid = (PEN.x0 + PEN.x1 + 1) / 2, n = list.length;
    list.forEach((s, i) => {
      const [sp, v] = s.split(':');
      const a = g.addAnimal(sp, v ?? variant, mid + (i - (n - 1) / 2) * this.gap, ROW_Y, sp);
      a.playing = true;
      a.hunger = 0;
      this.animals.push(a);
    });
    this.still();
    if (!g.walk.on) {
      g.walk.set(true);
      await new Promise(r => setTimeout(r, 3600));
    }
    this.cam(Math.max(2.2, n * this.gap * 0.62));
    return this.animals.map(a => a.species);
  },

  /** Iedereen stil, op zijn plek, met de neus naar voren (naar de camera) of onder een hoek. */
  still(turn = 0) {
    const mid = (PEN.x0 + PEN.x1 + 1) / 2, n = this.animals.length;
    this.animals.forEach((a, i) => {
      a.moveTo(mid + (i - (n - 1) / 2) * this.gap, ROW_Y);
      a.playing = true;
      a.heading = turn;
    });
  },

  /** De camera: zo ver voor de rij, zo ver opzij, en hoe ver omlaag hij kijkt. */
  cam(dist = 3, side = 0, pitch = -0.12, height) {
    const w = z().walk, mid = (PEN.x0 + PEN.x1 + 1) / 2;
    w.gx = mid + side;
    w.gy = ROW_Y + dist;
    w.yaw = Math.atan2(mid - w.gx, ROW_Y - w.gy);
    w.pitch = pitch;
    if (height !== undefined) z().view.eyeAt.h = height;
  },

  /** Alle dieren doen dit kunstje (zie SHOW in animal.ts); `turn`: eerst zo draaien (0 = neus naar de camera). */
  all(kind, seconds, turn) {
    if (turn !== undefined) this.still(turn);
    for (const a of this.animals) a.playMove(z(), kind, seconds);
  },

  one(i, kind, seconds) {
    this.animals[i]?.playMove(z(), kind, seconds);
  },

  /** Wacht zoveel tellen van het spel (de klok van het spel loopt in een verborgen venster trager dan de echte). */
  async wait(seconds) {
    if (this.frozen) return this.step(seconds);
    const g = z(), until = g.clock + seconds;
    while (g.clock < until) await new Promise(r => setTimeout(r, 30));
  },

  /**
   * Het spel stilzetten: daarna loopt de tijd alleen nog met `step`. Zo maak je een foto van precies het goede
   * moment van een beweging, hoe traag het venster ook is.
   */
  frozen: false,
  freeze() {
    this.frozen = true;
    z().view.renderer.setAnimationLoop(null);
    this.fakeTimers();
  },

  /** Zoveel tellen verder (in stapjes van `dt`), en het laatste beeldje tekenen. */
  step(seconds, dt = 1 / 30) {
    const g = z();
    for (let t = 0; t < seconds - 1e-6; t += dt) this.tick(Math.min(dt, seconds - t));
    g.view.render();
    // (geen requestAnimationFrame: in een verborgen venster komt die nooit)
    return new Promise(r => this.realTimeout(() => r(g.clock), 0));
  },

  /** Eén stapje van het spel, en de wekkers die intussen afgaan (zie `freeze`). */
  tick(dt) {
    const g = z();
    g.view.adapt(dt);
    g.update(dt);
    const f = this.fake;
    if (!f) return;
    f.now += dt;
    for (;;) {
      const due = f.q.filter(t => t.at <= f.now).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      f.q.splice(f.q.indexOf(due), 1);
      due.fn();
    }
  },

  /**
   * De wekkers van het spel (setTimeout) lopen mee met de stilgezette klok in plaats van met de echte tijd: zo klopt
   * een spelletje dat met wekkers werkt (het ritme, nadoen, verstoppertje) ook stap voor stap.
   */
  fake: null,
  realTimeout(fn, ms) {
    return (this.fake?.set ?? window.setTimeout.bind(window))(fn, ms);
  },
  fakeTimers() {
    if (this.fake) return;
    const set = window.setTimeout.bind(window), clear = window.clearTimeout.bind(window), q = [];
    let id = 1e9;
    const f = (this.fake = { set, clear, q, now: 0 });
    window.setTimeout = (fn, ms = 0, ...args) => {
      q.push({ id: ++id, at: f.now + ms / 1000, fn: () => fn(...args) });
      return id;
    };
    window.clearTimeout = n => {
      const i = q.findIndex(t => t.id === n);
      if (i >= 0) q.splice(i, 1);
      else clear(n);
    };
  },

  /**
   * Begin een spelletje (zie animalplay.ts) met één dier in het proefverblijf, met het spel stilgezet: daarna ga je
   * verder met `step` en `until`. `kind`: 'treats', 'fetch', 'tug', 'simon', 'brush', 'rhythm' of 'hide'.
   */
  async play(species, kind, dist = 2.6, side = 0.3) {
    const g = z();
    if (!g.walk.on) {
      g.walk.set(true);
      this.freeze();
      await this.step(2);
    }
    this.freeze();
    await this.row([species]);
    const a = this.animals[0], P = g.animalPlay, next = P.next.bind(P);
    a.playing = false;
    this.cam(dist, side, -0.25);
    P.next = () => kind;
    const ok = P.start(a);
    P.next = next;
    await this.step(0.1);
    return ok;
  },

  /** De camera kijkt naar dit dier (of dit punt op het raster), vanaf waar hij staat. */
  lookAt(to, pitch = -0.25) {
    const w = z().walk, [x, y] = Array.isArray(to) ? to : [to.px, to.py];
    w.yaw = Math.atan2(x - w.gx, y - w.gy);
    w.pitch = pitch;
  },

  /** De camera gaat op `d` tegels van het dier staan, `side` radialen opzij van waar het naar kijkt, en kijkt ernaar. */
  orbit(a, d = 1.5, side = 0.6, pitch = -0.15) {
    const w = z().walk, h = a.heading + side;
    w.gx = a.px + Math.sin(h) * d;
    w.gy = a.py + Math.cos(h) * d;
    this.lookAt(a, pitch);
  },

  /** Stap verder tot `done()` waar is (hooguit `most` tellen), en geef terug hoeveel tellen dat duurde. */
  async until(done, most = 20, dt = 1 / 30) {
    const g = z();
    let t = 0;
    for (; t < most && !done(); t += dt) this.tick(dt);
    g.view.render();
    await new Promise(r => this.realTimeout(r, 0));
    return +t.toFixed(2);
  },

  /** Het spel loopt weer vanzelf (en de wekkers ook weer met de echte tijd). */
  run() {
    const g = z();
    this.frozen = false;
    if (this.fake) {
      window.setTimeout = this.fake.set;
      window.clearTimeout = this.fake.clear;
      for (const t of this.fake.q) this.fake.set(t.fn, Math.max(0, (t.at - this.fake.now) * 1000));
      this.fake = null;
    }
    let last = performance.now();
    g.view.renderer.setAnimationLoop(() => {
      const now = performance.now(), dt = (now - last) / 1000;
      last = now;
      g.view.adapt(dt);
      g.update(Math.min(dt, 0.1));
      g.view.render();
    });
  },
};

/**
 * Gasten op een rij, om hun houdingen na te kijken (zie posePoke in people.ts). Ze staan op een pad (naast een pad
 * haalt het spel een gast weg): standaard op het dwarspad van het testpark, bij (22,5 en 26,5).
 *
 *   await S.guests(4);            // vier gasten die nu rondlopen komen op een rij staan, met hun neus naar de camera
 *   S.pokeAll('selfie');          // ze doen allemaal hetzelfde, alsof je ze aantikt in de loopstand
 */
Object.assign(S, {
  people: [],
  guestRow: [22.5, 26.5],

  async guests(n = 4, gap = 0.62, dist = 1.8) {
    const g = z();
    this.calm();
    if (!g.walk.on) {
      g.walk.set(true);
      if (this.frozen) await this.step(2);
      else await new Promise(r => setTimeout(r, 3600));
    }
    this.people = g.guests.guests.filter(p => p.afoot && !p.gone && !p.riding && !p.wheels).slice(0, n);
    this.gapPeople = gap;
    this.standPeople();
    this.camPeople(dist);
    return this.people.map(p => (p.child ? 'kind' : 'groot'));
  },

  /**
   * Een rij van zelfgemaakte gasten in plaats van wie er toevallig rondloopt: per gast een lijstje opties, bv.
   * `{ wheels: 'chair' }`, `{ wheels: 'pram' }`, `{ child: true }`, of `{ treat: true }` voor een gast met een ijsje.
   * Alle andere gasten gaan weg uit het park (alleen in een testpark doen).
   */
  async makePeople(list, gap = 0.75, dist = 1.5) {
    const g = z(), gm = g.guests, [x, y] = this.guestRow;
    this.calm();
    if (!g.walk.on) {
      g.walk.set(true);
      if (this.frozen) await this.step(2);
      else await new Promise(r => setTimeout(r, 3600));
    }
    for (const p of gm.guests) p.mesh.removeFromParent();
    gm.guests = [];
    gm.spawnIn = 1e9;
    const tile = Math.floor(y) * g.grid.w + Math.floor(x);
    this.people = list.map(o => {
      const p = gm.make(o, tile);
      g.view.scene.add(p.mesh);
      if (o.treat) {
        p.ask = 'icecream';
        p.freshIceCream();
        p.eating = 60;
      }
      return p;
    });
    this.gapPeople = gap;
    this.standPeople();
    this.camPeople(dist);
    return this.people.length;
  },

  /** De camera voor de rij gasten: zo ver ervoor, zo ver opzij, en hoe ver omlaag hij kijkt. */
  camPeople(dist = 1.8, side = 0, pitch = -0.1) {
    const w = z().walk, [x, y] = this.guestRow;
    w.gx = x + side;
    w.gy = y + dist;
    w.yaw = Math.atan2(x - w.gx, y - w.gy);
    w.pitch = pitch;
  },

  /** De gasten terug op hun plek in de rij, stil, met hun neus naar de camera. */
  standPeople(turn = 0) {
    const [x, y] = this.guestRow, n = this.people.length;
    this.people.forEach((p, i) => {
      p.gx = x + (i - (n - 1) / 2) * this.gapPeople;
      p.gy = y;
      p.heading = turn;
      p.stall = 30;
      p.route = [];
    });
  },

  /** Alle gasten in de rij doen deze houding (een GuestPoke), alsof de speler voor ze staat. */
  pokeAll(kind, seconds) {
    const w = z().walk;
    this.standPeople();
    for (const p of this.people) {
      p.poke = { kind, t: 0, dur: seconds ?? 3, fx: w.gx, fy: w.gy };
      p.stall = 30;
    }
  },
});
