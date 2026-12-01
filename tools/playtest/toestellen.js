// Speelproef: zet een stuk speelgoed met een dier, of een speeltoestel met kinderen, in een proefpark en meet wat er
// beweegt terwijl ze spelen. Alleen voor het ontwikkelen. Start het spel (npm run dev), open een park en typ:
//
//   const { T } = await import('/@fs/<pad naar de repo>/tools/playtest/toestellen.js');
//   await T.toy('frame', 'monkey');        // een aap bij het klimrek: wat bewoog er, en hoe ver?
//   await T.shop('crawlhill', 3);          // drie kinderen op de kruipheuvel
//   await T.allToys();  await T.allShops(); // alles achter elkaar, als tabel
//
// De proef zet het spel stil (zie studio.js): de tijd loopt alleen nog in stapjes, dus een foto is van precies het
// goede moment. `T.lookToy()` en `T.lookShop()` zetten de camera van de loopstand bij het ding. Bewaar het park
// hierna niet.
import { S } from './studio.js';

const z = () => window.__zoo;
const data = await import('/src/data.ts');
const gridM = await import('/src/grid.ts');

/** Waar het speelgoed in het proefverblijf staat (zie PEN in studio.js), en waar de toestellen komen. */
const TOY_AT = [15, 15];
const SHOP_AT = [26, 20];

/** Alle onderdelen van een model met hun plek in de wereld, om later te zien wat er verschoof. */
function snap(root) {
  root.updateMatrixWorld(true);
  const parts = [];
  root.traverse(o => parts.push({ o, m: o.matrixWorld.elements.slice() }));
  return parts;
}
/** Hoe ver het verst bewogen onderdeel van zijn plek is: `pos` in tegels, `turn` de grootste verandering in stand of maat. */
function drift(parts, root, most) {
  root.updateMatrixWorld(true);
  for (const p of parts) {
    const e = p.o.matrixWorld.elements, m = p.m;
    const pos = Math.hypot(e[12] - m[12], e[13] - m[13], e[14] - m[14]);
    let turn = 0;
    for (let i = 0; i < 11; i++) turn = Math.max(turn, Math.abs(e[i] - m[i]));
    most.pos = Math.max(most.pos, pos);
    most.turn = Math.max(most.turn, turn);
  }
}

export const T = {
  S,
  kids: [],
  shopObj: null,

  /** Het spel stil, overdag, en in de loopstand: zo kijk je van dichtbij. */
  async ready() {
    const g = z();
    g.save = async () => {};
    S.build();
    S.calm();
    if (!S.frozen) S.freeze();
    if (!g.walk.on) {
      g.walk.set(true);
      await S.step(4);
    }
  },

  /** Alles weg uit het proefverblijf: dieren en speelgoed. */
  clearPen() {
    const g = z();
    S.clear();
    for (const toy of [...g.toys]) {
      if (toy.x < 12 || toy.x > 19 || toy.y < 13 || toy.y > 18) continue;
      toy.mesh.removeFromParent();
      for (const p of toy.loose ?? []) p.obj.removeFromParent();
      g.toys.splice(g.toys.indexOf(toy), 1);
    }
  },

  /** De camera van de loopstand: op `d` tegels van (x, y), onder hoek `a` (0 = van voren, de kant met de hoge y), en zo hoog. */
  look(x, y, d = 2.6, a = 0, pitch = -0.2, h) {
    const w = z().walk;
    w.gx = x + Math.sin(a) * d;
    w.gy = y + Math.cos(a) * d;
    w.yaw = Math.atan2(x - w.gx, y - w.gy);
    w.pitch = pitch;
    if (h !== undefined) z().view.eyeAt.h = h;
  },

  /**
   * Een dier speelt met een stuk speelgoed. Geeft terug hoe ver het speelgoed zelf bewoog (`toyMoved`, `toyTurned`),
   * hoe ver het dier van zijn plek kwam en hoe hoog (`walked`, `lift`), welke kunstjes het deed, en of het ding
   * aan het spelen meedeed (`played`). `stop`: houd op na zoveel tellen (voor een foto midden in het spel).
   */
  async toy(kind, species = 'monkey', { seconds = 14, rot = 0, from = [2, 0], stop = 0 } = {}) {
    await this.ready();
    const g = z(), models = await import('/src/models.ts');
    this.clearPen();
    await models.loadSpecies(species);
    const [x, y] = TOY_AT, water = data.TERRAINS.indexOf('water'), grass = data.TERRAINS.indexOf('grass');
    // een zeedier krijgt een bak water, de rest gras
    const wet = data.AQUATIC.includes(species);
    for (let ty = 13; ty <= 18; ty++) for (let tx = 12; tx <= 19; tx++) g.grid.setTerrain(tx, ty, wet ? water : grass);
    g.gridChanged();
    g.view.paintTerrain(g.grid);
    const toy = g.addToy(x, y, kind, rot);
    const a = g.addAnimal(species, 'male', x + 0.5 + from[0], y + 0.5 + from[1], species);
    a.hunger = 0;
    await S.step(0.2);
    const parts = snap(toy.mesh), loose = (toy.loose ?? []).map(p => snap(p.obj));
    const ok = a.comePlay(g, toy);
    const most = { pos: 0, turn: 0 }, tricks = new Set(), seen = { lift: 0, far: 0, played: false };
    const x0 = a.gx, y0 = a.gy;
    this.last = { toy, animal: a };
    for (let t = 0; t < (stop || seconds); t += 1 / 30) {
      S.tick(1 / 30);
      drift(parts, toy.mesh, most);
      loose.forEach((l, i) => drift(l, toy.loose[i].obj, most));
      if (a.trick) tricks.add(a.trick.kind ?? String(a.trick));
      if (toy.playUntil !== undefined) seen.played = true;
      seen.lift = Math.max(seen.lift, a.lift ?? 0);
      seen.far = Math.max(seen.far, Math.hypot(a.gx - x0, a.gy - y0));
    }
    g.view.render();
    return { kind, species, ok, toyMoved: +most.pos.toFixed(3), toyTurned: +most.turn.toFixed(3), played: seen.played, tricks: [...tricks].join(','), lift: +seen.lift.toFixed(2), walked: +seen.far.toFixed(2) };
  },

  /** Alle speelgoed, elk met een dier dat ervan houdt. */
  async allToys(seconds = 14) {
    const out = [];
    for (const kind of data.TOYS) {
      const species = Object.keys(data.TOY_LIKES).find(sp => data.TOY_LIKES[sp].includes(kind) && (kind === 'hoop' || !data.AQUATIC.includes(sp))) ?? 'monkey';
      out.push(await this.toy(kind, species, { seconds }));
    }
    return out;
  },

  /** Haal het proeftoestel weer weg, met de kinderen die erop zaten. */
  clearShop() {
    const g = z();
    for (const p of this.kids) {
      p.mesh.removeFromParent();
      const i = g.guests.guests.indexOf(p);
      if (i >= 0) g.guests.guests.splice(i, 1);
    }
    this.kids = [];
    if (this.shopObj && g.shops.includes(this.shopObj)) g.removeShop(this.shopObj);
    this.shopObj = null;
  },

  /**
   * Een speeltoestel met `n` kinderen erop. Geeft terug hoe ver het toestel zelf bewoog (`rideMoved`, `rideTurned`),
   * hoeveel kinderen er echt op kwamen (`on`), en hoe ver de kinderen op het toestel van hun plek kwamen
   * (`kidMoved`) en hun armen, benen en hoofd bewogen (`kidLimbs`). `stop`: houd op na zoveel tellen.
   */
  async shop(kind, n = 2, { seconds = 16, stop = 0 } = {}) {
    await this.ready();
    const g = z();
    this.clearShop();
    const [x, y] = SHOP_AT, [w, h] = data.shopSpan(kind, 0), path = data.TERRAINS.indexOf('path');
    // een pad langs de voorkant (de kant met de hoge y), tot aan de ingang van het park
    for (let ty = y + h; ty < gridM.H; ty++) for (let tx = x - 1; tx <= x + 6; tx++) if (ty === y + h || tx === 26) g.grid.setTerrain(tx, ty, path);
    g.gridChanged();
    g.view.paintTerrain(g.grid);
    const shop = (this.shopObj = g.addShop(x, y, kind, undefined, undefined, undefined, 0));
    g.gridChanged();
    await S.step(0.3);
    const parts = snap(shop.mesh), most = { pos: 0, turn: 0 };
    let on = 0, kidMoved = 0, kidLimbs = 0, tried = 0;
    const marks = new Map();
    for (let t = 0; t < (stop || seconds); t += 1 / 30) {
      // om de halve tel stapt er een kind op, tot ze er alle `n` op zitten
      if (tried < n && t >= tried * 0.5) {
        const col = tried % w, tile = gridM.tileIndex(x + col, y + h);
        const kid = g.guests.make({ child: true }, tile);
        tried++;
        kid.gx = x + 0.5 + col;
        kid.gy = y + h + 0.4;
        kid.shop = shop;
        if (kid.serve()) this.kids.push(kid);
        else {
          kid.mesh.removeFromParent();
          g.guests.guests.splice(g.guests.guests.indexOf(kid), 1);
        }
      }
      S.tick(1 / 30);
      drift(parts, shop.mesh, most);
      on = Math.max(on, this.kids.filter(k => k.aboard).length);
      for (const k of this.kids) {
        if (!k.aboard) {
          marks.delete(k);
          continue;
        }
        const limbs = [...k.limbs, k.head].map(l => [l.rotation.x, l.rotation.y, l.rotation.z]).flat();
        const at = [k.mesh.position.x, k.mesh.position.y, k.mesh.position.z, k.mesh.rotation.x, k.mesh.rotation.z];
        const m = marks.get(k);
        if (!m) marks.set(k, { at, limbs });
        else {
          kidMoved = Math.max(kidMoved, Math.hypot(at[0] - m.at[0], at[1] - m.at[1], at[2] - m.at[2]), Math.abs(at[3] - m.at[3]), Math.abs(at[4] - m.at[4]));
          for (let i = 0; i < limbs.length; i++) kidLimbs = Math.max(kidLimbs, Math.abs(limbs[i] - m.limbs[i]));
        }
      }
    }
    g.view.render();
    return { kind, kids: this.kids.length, on, rideMoved: +most.pos.toFixed(3), rideTurned: +most.turn.toFixed(3), kidMoved: +kidMoved.toFixed(3), kidLimbs: +kidLimbs.toFixed(2) };
  },

  /** Alle speeltoestellen van de gasten, elk met kinderen erop. */
  async allShops(seconds = 16) {
    const out = [];
    for (const kind of data.PLAY) if (kind !== 'playground') out.push(await this.shop(kind, 3, { seconds }));
    return out;
  },

  /**
   * De grote attracties waar een gast zo in kan stappen (het treintje, de kabelbaan en de safari hebben een spoor,
   * een tweede station of een verblijf nodig en doen hier niet mee). Een ritje duurt langer: vandaar meer tellen.
   */
  async allRides(seconds = 40) {
    const out = [];
    for (const kind of ['carousel', 'ferris', 'bumper', 'swinger', 'ship', 'airballoon', 'flume', 'coaster']) out.push(await this.shop(kind, 3, { seconds }));
    return out;
  },

  /** Uit de loopstand, terug naar het gewone bovenaanzicht, met de camera boven (x, y). */
  async above(x, y, zoom = 6) {
    const g = z(), view = await import('/src/view.ts');
    if (g.walk.on) {
      g.walk.set(false);
      await S.step(4);
    }
    // (het beeld van boven kijkt schuin: het punt midden in beeld ligt zo'n vier tegels voor het punt waar de camera op richt)
    g.view.target.set(view.toWorldX(x) + 0.2, 0, view.toWorldZ(y) - 4.1);
    g.view.zoom = zoom;
    await S.step(0.05);
  },

  /** De camera bij het proeftoestel of het speelgoed: `a` 0 is van voren. */
  lookShop(d = 4, a = 0, pitch = -0.2, h) {
    const s = this.shopObj;
    if (s) this.look(s.x + s.w / 2, s.y + s.h / 2, d, a, pitch, h);
  },
  lookToy(d = 2.4, a = 0.5, pitch = -0.2, h) {
    this.look(TOY_AT[0] + 0.5, TOY_AT[1] + 0.5, d, a, pitch, h);
  },
};
window.T = T;
