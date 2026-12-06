// Proefhulpje voor de levendige dieren: klimmen, vliegen en de gebaartjes (zie aloft.ts, climb.ts, flight.ts en
// sauce.ts). Alleen voor het ontwikkelen. Start het spel (npm run dev), begin een nieuw spel en typ in de console:
//
//   const { L } = await import('/@fs/<pad naar de repo>/tools/playtest/levendig.js');
//   await L.setup();               // vier verblijven: klimmers, vogels in de bomen, watervogels, kippen en een pauw
//   L.look('climb');               // de camera boven het verblijf van de klimmers
//   L.climb(L.of('monkey'), 'hang'); // de aap gaat nu aan een tak hangen (of 'top', 'cling', 'upside', 'lounge')
//   L.fly(L.of('parrot'));         // de papegaai vliegt op
//   L.nap(L.of('monkey'));         // de aap klimt in de klimboom en slaapt op een plank
//   L.flourish(L.of('owl'), 'owl'); // de uil draait zijn kop om
//
// Met `L.S` (studio.js) zet je het spel stil en ga je stap voor stap verder: L.S.freeze(), await L.S.step(1.5).
import { S } from './studio.js';

const z = () => window.__zoo;
const data = await import('/src/data.ts');
const models = await import('/src/models.ts');
const climb = await import('/src/climb.ts');
const gridM = await import('/src/grid.ts');

/** De verblijven: waar (tegels, van tot), welke grond, welk hek, wat erin staat en welke dieren. */
const PENS = {
  climb: {
    x0: 20, y0: 19, x1: 26, y1: 24, ground: 'forest', fence: 4,
    trees: [['oak', 22, 21], ['oak', 23, 21], ['coco', 25, 23], ['oak', 21, 23]],
    beds: [['climb', 25, 20, 0]],
    animals: [['monkey', 'male'], ['monkey', 'female'], ['lemur', 'male'], ['sloth', 'female'], ['koala', 'male'], ['redpanda', 'female']],
  },
  birds: {
    x0: 28, y0: 19, x1: 33, y1: 24, ground: 'forest', fence: 4,
    trees: [['oak', 30, 21], ['fir', 32, 23], ['coco', 29, 23]],
    beds: [['nest', 32, 20, 0]],
    animals: [['parrot', 'male'], ['parrot', 'female'], ['toucan', 'male'], ['owl', 'female']],
  },
  water: {
    x0: 35, y0: 19, x1: 41, y1: 24, ground: 'water', fence: 1, grass: [[35, 19, 37, 24]],
    trees: [], beds: [['nest', 36, 20, 0]],
    animals: [['duck', 'male'], ['duck', 'female'], ['flamingo', 'male'], ['pelican', 'female']],
  },
  farm: {
    x0: 20, y0: 27, x1: 25, y1: 31, ground: 'grass', fence: 1,
    trees: [], beds: [['nest', 24, 28, 0]],
    animals: [['chicken', 'male'], ['chicken', 'female'], ['peacock', 'male'], ['ostrich', 'female'], ['horse', 'male'], ['sheep', 'female'], ['sheep', 'male']],
  },
};

export const L = {
  S,
  PENS,
  animals: [],

  /** Alles klaarzetten: level 40, genoeg munten, overdag, niemand wordt ziek of ontsnapt, en de vier verblijven. */
  async setup(which = Object.keys(PENS)) {
    const g = z();
    g.save = async () => {};
    g.level = 40;
    g.coins = 99999;
    g.refreshTools?.(true);
    S.calm();
    for (const name of which) await this.pen(name);
    g.gridChanged();
    g.view.paintTerrain(g.grid);
    return this.animals.map(a => a.species);
  },

  async pen(name) {
    const g = z(), p = PENS[name], T = data.TERRAINS;
    for (let y = p.y0; y <= p.y1; y++) for (let x = p.x0; x <= p.x1; x++) g.grid.setTerrain(x, y, T.indexOf(p.ground));
    for (const [x0, y0, x1, y1] of p.grass ?? []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g.grid.setTerrain(x, y, T.indexOf('grass'));
    for (let x = p.x0; x <= p.x1; x++) for (const y of [p.y0, p.y1 + 1]) g.grid.setEdge({ o: 'h', x, y }, p.fence);
    for (let y = p.y0; y <= p.y1; y++) for (const x of [p.x0, p.x1 + 1]) g.grid.setEdge({ o: 'v', x, y }, p.fence);
    g.gridChanged();
    for (const [kind, x, y] of p.trees) g.props.push({ kind, sx: x * 2, sy: y * 2, rot: 0 });
    g.syncProps();
    for (const [kind, x, y, rot] of p.beds) g.addBed(x, y, kind, rot);
    await Promise.all(p.animals.map(([sp]) => models.loadSpecies(sp)));
    p.animals.forEach(([sp, v], i) => {
      const x = p.x0 + 0.5 + (i % 3) * 1.3, y = p.y1 - 0.5 - Math.floor(i / 3) * 0.9;
      const a = g.addAnimal(sp, v, x, y);
      a.hunger = 0;
      this.animals.push(a);
    });
  },

  /** Het eerste dier van deze soort (of het n-de). */
  of(species, n = 0) {
    return z().animals.filter(a => a.species === species)[n];
  },

  /** De camera boven een verblijf (of een punt), van dichtbij. */
  look(where, zoom = 7) {
    const g = z(), p = typeof where === 'string' ? PENS[where] : null;
    const [gx, gy] = p ? [(p.x0 + p.x1 + 1) / 2, (p.y0 + p.y1 + 1) / 2] : where;
    g.view.target.set(gx - gridM.W / 2, 0, gy - gridM.H / 2);
    g.view.zoom = zoom;
    g.view.resize();
  },

  /** Laat een klimmer nu in een boom klimmen (de dichtstbijzijnde), met dit kunstje boven: 'top', 'hang', 'cling', 'upside' of 'lounge'. */
  climb(a, move) {
    const g = z(), [x, y] = gridM.tileXY(a.tile), region = g.grid.enclosureAt(x, y), style = climb.CLIMBERS[a.species];
    if (!region || !style) return 'geen klimmer in een verblijf';
    const trees = g.wildSpots(region.id).filter(s => s.kind === 'tree' && s.prop && (style.trees ?? climb.CLIMB_TREES).includes(s.prop));
    trees.sort((p, q) => Math.hypot(p.gx - a.gx, p.gy - a.gy) - Math.hypot(q.gx - a.gx, q.gy - a.gy));
    const spot = trees[0];
    if (!spot) return 'geen boom';
    const tree = { x: spot.gx, y: spot.gy, prop: spot.prop }, blocked = i => g.solidAt(i);
    const feet = a.treeFeet(g, tree, region.id, blocked);
    if (!feet.length) return 'geen plek naast de boom';
    // eerst naast de boom gaan staan (zonder te lopen)
    a.moveTo(feet[0][0], feet[0][1]);
    const v = g.viewer();
    const ctx = { body: a.airBody(), style, from: [a.gx, a.gy], view: Math.atan2(v.gx - tree.x, v.gy - tree.y), feet, next: style.across ? a.nearTree(g, tree, region.id, style, blocked) : null, rnd: Math.random };
    const plan = climb.treePlan(tree, move ?? climb.pickMove(style, Math.random), ctx);
    a.startAloft(plan);
    return { seconds: +plan.seconds.toFixed(1), segs: plan.segs.map(s => s.kind).join(' '), next: !!ctx.next };
  },

  /** Laat een vogel nu opvliegen. */
  async fly(a) {
    const g = z(), [x, y] = gridM.tileXY(a.tile), region = g.grid.enclosureAt(x, y), flight = await import('/src/flight.ts');
    if (!region) return 'niet in een verblijf';
    a.moveTo(a.gx, a.gy);
    const ok = a.goFly(g, region, flight.FLYERS[a.species]);
    return ok ? { seconds: +a.air.seconds.toFixed(1), segs: a.air.segs.map(s => s.kind).join(' '), to: a.air.segs.at(-1).b.map(v => +v.toFixed(2)) } : 'geen plek';
  },

  /** Laat een klimmer nu in de klimboom klimmen en op een plank slapen. */
  nap(a, seconds = 8, clip = 'Sleep') {
    const g = z(), bed = g.beds.find(b => b.kind === 'climb' && g.grid.regionOf[gridM.tileIndex(b.x, b.y)] === g.grid.regionOf[a.tile]);
    if (!bed) return 'geen klimboom';
    a.moveTo(bed.x + 0.5, bed.y + 0.5);
    a.napFor = seconds;
    a.napClip = clip;
    a.napBed = bed;
    return a.napClimb(g);
  },

  /** Laat een dier nu dit gebaartje doen (zie sauce.ts). */
  flourish(a, f) {
    a.moveTo(a.gx, a.gy);
    a.timeLeft = 8;
    Object.assign(a.sauce, { act: f, t: 0, side: Math.random() < 0.5 ? -1 : 1 });
    return f;
  },
};
