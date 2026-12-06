// Proefspeler: speelt het spel automatisch door, level voor level, en meet hoe lang elk level duurt.
// Alleen voor het ontwikkelen. Start het spel (npm run dev), begin een nieuw spel en typ in de console:
//
//   const { T } = await import('/@fs/<pad naar de repo>/tools/playtest/autoplay.js');
//   await T.run(50);          // speelt tot en met level 50 (of tot er geen modellen meer zijn)
//   T.log                     // per level: speltijd in seconden en of de kas is bijgevuld
//
// De proefspeler bouwt verblijven, voert, ruimt op, geneest en vangt zoals een speler dat doet, maar
// zonder muis. Met T.honest = true vult hij de kas nooit bij: dan zie je of de munten kloppen.
// Met T.kid = 8 doet hij maar één ding per acht seconden, zoals een kind: dan zie je of het zorgen bij
// te houden is. T.lost telt de dieren die door verwaarlozing zijn opgehaald. Vanaf FEATURE.guard neemt hij een
// bewaker aan en laat hij een ontsnapt dier eerst even aan hem over; T.byGuard telt de dieren die hij thuisbracht.
const data = await import('/src/data.ts');
const { bedsShort } = await import('/src/beds.ts');
const { goalProgress } = await import('/src/levels.ts');
const models = await import('/src/models.ts');
const { SPECIES, LEVELS, TERRAINS, FEATURE, SHOP_PRICE, PRODUCTS, PRICE } = data;
// LET OP: de proefspeler bouwt vaste verblijven van 3 bij 3. Grote dieren willen in het echte spel veel meer ruimte
// (zie SPACE in data.ts: twee olifanten willen samen 24 tegels). Daarom zet hij de ruimte-eis hier laag: of een
// speler genoeg ruimte kan maken, test de proefspeler dus NIET.
for (const sp of Object.keys(data.SPACE)) data.SPACE[sp] = Math.min(data.SPACE[sp], 2);
/** Personeel loopt door het park: zet een werker op het pad bij de ingang. */
const hire = role => {
  const game = window.__zoo;
  const n = game.workers.length;
  game.addWorker(role, 10.5 + OX, 15.5 + OY - (n % 8));
};
/** Elk verblijf krijgt een poort aan de kant van het pad, zodat het personeel naar binnen kan. */
const gate = n => {
  const game = window.__zoo, slot = SLOTS[n], south = Math.floor(n / 6) % 2 === 0;
  // een bak van glas krijgt geen poort: de voerder vult de emmer van buiten
  if (slot.tank) return;
  const e = { o: 'h', x: slot.x0 + 1, y: south ? slot.y1 + 1 : slot.y0 };
  if (game.grid.getEdge(e) !== 2 && game.grid.setEdge(e, 2)) game.gridChanged();
};

const { W, H } = await import('/src/grid.ts');
// De indeling is getekend op 20 bij 20 en ligt midden tegen de voorkant van het park, bij de ingang.
const OX = Math.floor((W - 20) / 2), OY = H - 20;
const z = () => window.__zoo;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const KIND = { wall: 3, net: 4, glass: 5 };
/** De zeedieren: die wonen in een bak van glas op de strook links van het park (zie `tank`). */
const AQ = data.AQUATIC ?? [];

// Plekken voor verblijven: vier rijen van zes, elk 3 bij 3 en los van elkaar, langs twee dwarspaden (y = 4 en y = 12).
const SLOTS = [];
for (const y0 of [1, 5, 9, 13]) for (const [x0, x1] of [[-1, 1], [3, 5], [7, 9], [11, 13], [15, 17], [19, 21]]) SLOTS.push({ x0: x0 + OX, y0: y0 + OY, x1: x1 + OX, y1: y0 + 2 + OY });
// Daarna vier plekken voor bakken van glas, op de strook links van het park: één per soort zeedier, in de volgorde van AQUATIC.
const LAND_SLOTS = SLOTS.length;
for (const y0 of [1, 5, 9, 13]) SLOTS.push({ x0: -9 + OX, y0: y0 + OY, x1: -7 + OX, y1: y0 + 2 + OY, tank: true });
// Plekken voor winkels en attracties. Onder het zijpad bij de ingang (y = 17) is plek voor wat hooguit twee tegels
// diep is; achter in het park liggen twee paden boven de verblijven (y = -1 en y = -5) met daarboven elk drie rijen.
// Per pad: de rij van het pad, of het gebouw eronder of erboven staat, en waar een gebouw van twee breed het eerst komt.
const SHOP_ROWS = [
  { py: 17, below: true, deep: 2, xs: [7, 11, 5, 13, 3, 15, 1, 17, 19, -1, 21, -3] },
  { py: -1, below: false, deep: 3, xs: [8, 11, 6, 13, 4, 15, 2, 17, 0, 19, -2, 21, -4] },
  { py: -5, below: false, deep: 3, xs: [8, 11, 6, 13, 4, 15, 2, 17, 0, 19, -2, 21, -4] },
  // is er geen plek meer, of is iets vier tegels diep (de zweefmolen, de achtbaan), dan koopt hij de strook achter het
  // park erbij: daar komt een pad (y = -9) met een rij erboven
  { py: -9, below: false, deep: 4, back: true, xs: [8, 11, 6, 13, 4, 15, 2, 17, 0, 19, -2, 21, -4] },
];
// losse dingen staan op de noordrand van het zijpad
const SMALL_SPOTS = [9, 11, 8, 12, 7, 13, 6, 14, 5, 15, 4, 16, 3, 17, 2, 18, 1, 19].map(x => [x + OX, 17 + OY]);

export const T = {
  log: [],
  topups: 0,
  honest: false,
  kid: 0,
  noHelp: false,   // true: neemt alleen verzorgers aan als een level erom vraagt
  nextAct: 0,
  lost: 0,
  byGuard: 0,
  looseSince: new Map(),
  home: {},        // soort -> nummer van de plek
  mates: {},       // soort die bij een vriendje inwoont -> nummer van die plek
  variety: true,   // speelgoed: liefst een soort die nog nergens staat
  order: [],       // soorten in volgorde van bouwen
  pathsDone: false,

  step(seconds, dt = 0.1) {
    const game = z();
    for (let t = 0; t < seconds; t += dt) game.update(dt);
  },

  /** Betalen zoals het spel dat doet. Is de kas leeg, dan vult de proefspeler hem bij (en telt dat). */
  pay(cost) {
    const game = z();
    if (game.coins < cost) {
      if (this.honest) return false;
      this.topups++;
      game.coins = Math.max(30, cost);
    }
    game.coins -= cost;
    game.debt += cost;
    return true;
  },

  fence(slot, kind) {
    const game = z();
    for (let x = slot.x0; x <= slot.x1; x++) for (const y of [slot.y0, slot.y1 + 1]) game.grid.setEdge({ o: 'h', x, y }, kind);
    for (let y = slot.y0; y <= slot.y1; y++) for (const x of [slot.x0, slot.x1 + 1]) game.grid.setEdge({ o: 'v', x, y }, kind);
    game.gridChanged();
  },

  terrain(x0, y0, x1, y1, name) {
    const game = z();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) game.grid.setTerrain(x, y, TERRAINS.indexOf(name));
    game.view.paintTerrain(game.grid);
  },

  animalsOf(sp) {
    const game = z();
    return game.animals.filter(a => a.species === sp && !a.escaped);
  },

  /** Een verblijf dat past bij de soort, met voerbak en slaapplek. Is alles vol, dan maakt de oudste soort plaats. */
  pen(sp) {
    const game = z();
    if (this.home[sp] !== undefined) return SLOTS[this.home[sp]];
    if (AQ.includes(sp)) return this.tank(sp);
    const info = SPECIES[sp];
    let n = this.order.filter(s => !AQ.includes(s)).length;
    if (n >= LAND_SLOTS) {
      const goals = game.levelDef()?.goals ?? [];
      const needed = new Set([...goals.flatMap(g => [g.species, g.mate]), ...goals.filter(g => g.world).flatMap(g => LEVELS.map(l => l.reward).filter(r => data.homeWorld(r) === g.world))].filter(Boolean));
      const old = this.order.find(s => !needed.has(s) && !AQ.includes(s));
      n = this.home[old];
      const slot = SLOTS[n];
      const within = o => Math.floor(o.gx ?? o.x) >= slot.x0 && Math.floor(o.gx ?? o.x) <= slot.x1 && Math.floor(o.gy ?? o.y) >= slot.y0 && Math.floor(o.gy ?? o.y) <= slot.y1;
      // ook het vriendje van een andere soort dat erbij woonde, en zijn eigen voerbak
      for (const a of game.animals.filter(a => a.species === old || (!a.escaped && within(a)))) game.removeAnimal(a);
      for (const tr of game.troughs.filter(t => within(t) && !(t.x === slot.x0 && t.y === slot.y0))) {
        game.view.scene.remove(tr.mesh.group);
        game.troughs = game.troughs.filter(k => k !== tr);
      }
      for (const mate of Object.keys(this.mates)) if (this.mates[mate] === n) delete this.mates[mate];
      delete this.home[old];
      this.order = this.order.filter(s => s !== old);
      for (const b of game.beds.filter(b => b.x >= slot.x0 && b.x <= slot.x1 && b.y >= slot.y0 && b.y <= slot.y1)) {
        game.view.scene.remove(b.mesh);
        game.beds = game.beds.filter(k => k !== b);
      }
      for (const b of game.toys.filter(b => b.x >= slot.x0 && b.x <= slot.x1 && b.y >= slot.y0 && b.y <= slot.y1)) {
        game.view.scene.remove(b.mesh);
        game.toys = game.toys.filter(k => k !== b);
      }
      // ook het groen en de stenen van het vorige dier gaan weg
      if (game.props) {
        game.props = game.props.filter(p => !((p.sx >> 1) >= slot.x0 && (p.sx >> 1) <= slot.x1 && (p.sy >> 1) >= slot.y0 && (p.sy >> 1) <= slot.y1));
        game.syncProps();
      }
    }
    const slot = SLOTS[n];
    this.home[sp] = n;
    this.order.push(sp);
    this.terrain(slot.x0, slot.y0, slot.x1, slot.y1, info.terrain);
    // de mix: twee tegels per extra soort grond, op plekken waar geen voerbak, slaapplek of speelgoed komt
    (data.ALSO?.[sp] ?? []).forEach((kind, i) => {
      const tiles = i === 0 ? [[slot.x1, slot.y1], [slot.x0 + 1, slot.y1]] : [[slot.x0, slot.y1], [slot.x0, slot.y0 + 1]];
      for (const [x, y] of tiles) z().grid.setTerrain(x, y, TERRAINS.indexOf(kind));
    });
    z().view.paintTerrain(z().grid);
    this.fence(slot, info.need ? KIND[info.need] : 1);
    // vanaf het personeel willen de dieren een poort (de wens 'gate'): een nieuw verblijf krijgt er meteen een
    if (game.level >= FEATURE.keeper) gate(n);
    this.furnish(sp);
    return slot;
  },

  /** De dwarspaden doortrekken over de strook links van het park: daar staan de bakken van glas en de treinhalte. */
  leftPaths() {
    if (!this.land('left')) return false;
    for (const py of [4, 12]) this.terrain(-12 + OX, py + OY, -5 + OX, py + OY, 'path');
    return true;
  },

  /** Een bak van glas vol water voor een zeedier, op de strook links van het park, met een voeremmer aan het glas. */
  tank(sp) {
    const n = LAND_SLOTS + AQ.indexOf(sp), slot = SLOTS[n];
    if (!this.leftPaths()) return null;
    this.home[sp] = n;
    this.order.push(sp);
    this.terrain(slot.x0, slot.y0, slot.x1, slot.y1, 'water');
    this.fence(slot, KIND.glass);
    this.furnish(sp);
    return slot;
  },

  /** Voerbak en slaapplek; lukt het nu niet (geen munten), dan een volgende keer. */
  furnish(sp) {
    const game = z();
    const slot = SLOTS[this.home[sp]];
    if (!game.troughs.some(t => t.x === slot.x0 && t.y === slot.y0) && this.pay(PRICE.trough)) {
      // in een bak van glas: een voeremmer die aan het glas hangt
      const rot = slot.tank ? game.bucketRot(slot.x0, slot.y0) : null;
      if (rot === null || rot === undefined) game.addTrough(slot.x0, slot.y0, null, 0);
      else game.addTrough(slot.x0, slot.y0, null, 0, 'bucket', rot);
    }
    if (!game.beds.some(b => b.x === slot.x1 && b.y === slot.y0) && this.pay(PRICE.bed)) game.addBed(slot.x1, slot.y0, SPECIES[sp].bed);
    this.moreBeds(sp, this.home[sp]);
    // vanaf level 10 willen dieren iets leuks in hun verblijf
    const inSlot = b => b.x >= slot.x0 && b.x <= slot.x1 && b.y >= slot.y0 && b.y <= slot.y1;
    const liked = game.level >= FEATURE.fun ? data.likedToys(sp, game.level) : [];
    if (liked.length && !game.toys.some(b => inSlot(b) && liked.includes(b.kind)) && !game.taken(slot.x1, slot.y0 + 1)) {
      // voor de afwisseling in het park: het liefste ding dat nog nergens staat, anders het lievelingsding
      const fresh = liked.find(k => !game.toys.some(b => b.kind === k)) ?? liked[0];
      const kind = this.variety ? fresh : liked[0];
      if (this.pay(data.TOY_PRICE?.[kind] ?? PRICE.toy)) game.addToy(slot.x1, slot.y0 + 1, kind);
    }
    // warmte of kou: een lamp of een blok ijs op de eerste vrije tegel
    const climate = data.CLIMATE?.[sp];
    if (climate && game.level >= FEATURE.climate && !game.toys.some(b => inSlot(b) && b.kind === climate)) {
      place: for (let y = slot.y0; y <= slot.y1; y++)
        for (let x = slot.x0; x <= slot.x1; x++) {
          if (game.taken(x, y) || (x === slot.x1 && y === slot.y0 + 1)) continue;
          if (this.pay(data.TOY_PRICE?.[climate] ?? PRICE.toy)) game.addToy(x, y, climate);
          break place;
        }
    }
  },

  /**
   * Genoeg slaapplekken voor de soort `sp` in verblijf nummer `n`: een groot dier neemt twee plekjes, een jong de helft
   * (zie beds.ts). Er komen er hooguit drie bij, op de onderste rij en links (niet voor de poort).
   */
  moreBeds(sp, n) {
    const game = z(), slot = SLOTS[n], kind = SPECIES[sp].bed;
    if (!slot) return;
    const inSlot = o => Math.floor(o.gx ?? o.x) >= slot.x0 && Math.floor(o.gx ?? o.x) <= slot.x1 && Math.floor(o.gy ?? o.y) >= slot.y0 && Math.floor(o.gy ?? o.y) <= slot.y1;
    for (const [x, y] of [[slot.x1, slot.y1], [slot.x0, slot.y1], [slot.x0, slot.y0 + 1]]) {
      const here = game.animals.filter(a => !a.escaped && SPECIES[a.species].bed === kind && inSlot(a));
      const have = game.beds.filter(b => b.kind === kind && inSlot(b)).map(b => b.kind);
      if (!bedsShort(here, have, kind)) return;
      if (!game.taken(x, y) && this.pay(PRICE.bed)) game.addBed(x, y, kind);
    }
  },

  /**
   * Twee vriendjes samen in één verblijf: de tweede soort (`mate`) komt bij de eerste (`sp`) in zijn hok wonen, met
   * een eigen voerbak en slaapplek als die anders zijn, en zijn eigen stukjes grond op de twee middelste tegels.
   */
  async together(sp, mate) {
    const game = z();
    if (!models.hasSpecies(sp) || !models.hasSpecies(mate)) return false;
    await models.loadSpecies(mate);
    const total = Math.max(data.HERD[sp] ?? 2, data.HERD[mate] ?? 2, 4);
    if (!(await this.stock(sp, Math.max(2, total - 2)))) return false;
    const n = this.home[sp], slot = SLOTS[n], a = SPECIES[sp], b = SPECIES[mate];
    this.mates[mate] = n;
    // de grond die het vriendje erbij wil en die er nog niet ligt: op de twee middelste tegels
    const spare = [[slot.x0 + 1, slot.y0], [slot.x0 + 1, slot.y0 + 1]];
    const here = kind => {
      let count = 0;
      for (let y = slot.y0; y <= slot.y1; y++) for (let x = slot.x0; x <= slot.x1; x++) if (game.grid.terrain[x + y * W] === TERRAINS.indexOf(kind)) count++;
      return count;
    };
    for (const kind of data.ALSO?.[mate] ?? []) if (here(kind) < 2) for (const [x, y] of spare) game.grid.setTerrain(x, y, TERRAINS.indexOf(kind));
    game.view.paintTerrain(game.grid);
    if (b.food !== a.food && !game.troughs.some(t => t.x === spare[0][0] && t.y === spare[0][1]) && !game.taken(...spare[0]) && this.pay(PRICE.trough)) game.addTrough(...spare[0], null, 0);
    if (b.bed !== a.bed && !game.beds.some(k => k.x === spare[1][0] && k.y === spare[1][1]) && !game.taken(...spare[1]) && this.pay(PRICE.bed)) game.addBed(...spare[1], b.bed);
    let friends = game.animals.filter(k => k.species === mate && !k.young && !k.escaped && Math.floor(k.gx) >= slot.x0 && Math.floor(k.gx) <= slot.x1 && Math.floor(k.gy) >= slot.y0 && Math.floor(k.gy) <= slot.y1);
    while (friends.length < 2) {
      if (!this.pay(b.cost)) return false;
      friends.push(game.addAnimal(mate, friends.length ? 'female' : 'male', slot.x0 + 0.5 + friends.length, slot.y1 + 0.5));
    }
    this.plant(sp);
    return true;
  },

  /** De voerbak van het vriendje dat bij een andere soort inwoont (zie together). */
  mateTrough(mate) {
    const slot = SLOTS[this.mates[mate]];
    return slot && z().troughs.find(t => t.x === slot.x0 + 1 && t.y === slot.y0);
  },

  /** Zoveel verschillende soorten speelgoed in de verblijven: er komt speelgoed bij op de vrije tegel naast de voerbak. */
  moreToys(n) {
    const game = z();
    const kinds = () => new Set(game.toys.filter(b => !['lamp', 'icebox', 'filter'].includes(b.kind)).map(b => b.kind));
    const fun = data.TOYS.filter(k => data.TOY_FROM[k] <= game.level && !['lamp', 'icebox', 'filter', 'hoop'].includes(k));
    for (const sp of this.order) {
      if (kinds().size >= n) return;
      const slot = SLOTS[this.home[sp]], kind = fun.find(k => !kinds().has(k));
      if (!kind || slot.tank || game.taken(slot.x0 + 1, slot.y0) || Object.values(this.mates).includes(this.home[sp])) continue;
      if (this.pay(data.TOY_PRICE?.[kind] ?? PRICE.toy)) game.addToy(slot.x0 + 1, slot.y0, kind);
    }
  },

  /** Groen en steen: zet neer wat de dieren in dit verblijf vragen, één munt per stuk. */
  plant(sp) {
    const game = z();
    if (!FEATURE.wild || game.level < FEATURE.wild || !game.plantOne || this.home[sp] === undefined) return;
    const slot = SLOTS[this.home[sp]];
    const region = game.grid.enclosureAt(slot.x0, slot.y0);
    for (let i = 0; region && i < 40; i++) {
      if (game.coins < 1 || !game.plantOne(region)) break;
      this.pay(1);
    }
  },

  /** Zorgt dat er minstens `n` volwassen dieren van de soort zijn (om en om jongen en meisje). */
  async stock(sp, n = 2) {
    const game = z();
    if (!models.hasSpecies(sp)) return false;
    await models.loadSpecies(sp);
    const slot = this.pen(sp);
    if (!slot) return false;
    let adults = this.animalsOf(sp).filter(a => !a.young);
    while (adults.length < n) {
      if (!this.pay(SPECIES[sp].cost)) return false;
      const sex = adults.filter(a => a.variant === 'male').length <= adults.filter(a => a.variant === 'female').length ? 'male' : 'female';
      game.addAnimal(sp, sex, slot.x0 + 0.5 + (adults.length % 2), slot.y1 + 0.5 - Math.floor(adults.length / 2));
      adults = this.animalsOf(sp).filter(a => !a.young);
    }
    this.plant(sp);
    return true;
  },

  paths() {
    if (this.pathsDone) return;
    this.pathsDone = true;
    this.terrain(10 + OX, -5 + OY, 10 + OX, 19 + OY, 'path');
    for (const py of [-5, -1, 4, 12, 17]) this.terrain(OX - 4, py + OY, 23 + OX, py + OY, 'path');
  },

  /**
   * Een vrije plek voor dit gebouw (de linkerbovenhoek), of null. Het staat met een lange of korte kant tegen een
   * van de paden; het spel zelf zegt of het er past (`shopFits`), dus dit werkt voor elke maat: een wipkip van 1 bij 1,
   * een glijbaan van 2 bij 3 en een reuzenrad van 8 bij 2. Wat twee breed is, komt op de vaste plekken naast elkaar.
   */
  spotFor(kind) {
    const game = z();
    const [w, h] = data.shopSpan(kind, 0);
    for (const row of SHOP_ROWS) {
      if (h > row.deep) continue;
      // (de strook achter het park erbij kopen)
      if (row.back && !this.land('back')) continue;
      const y = (row.below ? row.py + 1 : row.py - h) + OY;
      // andere breedtes: elke plek langs het pad, het dichtst bij het middenpad eerst
      const xs = w === 2 ? row.xs : Array.from({ length: 28 - w }, (_, i) => i - 4).sort((a, b) => Math.abs(a + w / 2 - 10.5) - Math.abs(b + w / 2 - 10.5));
      const x = xs.find(x => game.shopFits(x + OX, y, kind, 0));
      if (x !== undefined) return [x + OX, y];
    }
    return null;
  },

  shop(kind, n = 1) {
    const game = z();
    while (game.shops.filter(s => s.kind === kind).length < n) {
      const big = !data.onEdge(kind);
      const spot = kind === 'safari' ? this.safariSpot() : kind === 'show' ? this.showSpot() : kind === 'station' ? this.stationSpot() : big ? this.spotFor(kind) : SMALL_SPOTS.find(([x, y]) => !game.shops.some(s => s.x === x && s.y === y && s.edge));
      if (!spot || !this.pay(SHOP_PRICE[kind])) return;
      game.addShop(spot[0], spot[1], kind, undefined, big ? undefined : 'h');
    }
  },

  /** Een strook grond erbij kopen (links, rechts of achter). Geeft terug of hij nu van het park is. */
  land(side) {
    const game = z();
    if (game.grid.owns(side)) return true;
    if (!this.pay(data.LAND_PRICE)) return false;
    game.coins += data.LAND_PRICE;
    game.buyLand(side);
    game.hud.hush();
    // achter het park: het middenpad doortrekken en een dwarspad leggen
    if (side === 'back' && game.grid.owns(side)) {
      this.terrain(10 + OX, -9 + OY, 10 + OX, -5 + OY, 'path');
      this.terrain(OX - 4, -9 + OY, 23 + OX, -9 + OY, 'path');
    }
    return game.grid.owns(side);
  },

  /**
   * Een bak van glas met een glazen tunnel erdoor, voor het level dat erom vraagt: op de strook rechts van het park
   * een bak van 3 bij 3 met water, en de tunnel over de middelste rij met aan beide kanten een pad.
   */
  tunnel(n) {
    const game = z(), G = game.grid, x0 = 24 + OX, y0 = -4 + OY, water = TERRAINS.indexOf('water'), path = TERRAINS.indexOf('path');
    if (G.terrain.filter(k => k === data.TUBE).length >= n || !this.land('right')) return;
    for (let x = x0; x < x0 + 3; x++) {
      G.setEdge({ o: 'h', x, y: y0 }, 5);
      G.setEdge({ o: 'h', x, y: y0 + 3 }, 5);
    }
    for (let y = y0; y < y0 + 3; y++) {
      G.setEdge({ o: 'v', x: x0, y }, 5);
      G.setEdge({ o: 'v', x: x0 + 3, y }, 5);
    }
    game.gridChanged();
    for (let y = y0; y < y0 + 3; y++) for (let x = x0; x < x0 + 3; x++) game.layGround(x, y, water);
    // het pad: vanaf het achterste pad naar de bak, en de tunnel dwars door de middelste rij
    for (let y = -5 + OY; y <= y0 + 1; y++) game.layGround(x0 - 1, y, path);
    game.layGround(x0 + 3, y0 + 1, path);
    for (let x = x0; x < x0 + 3; x++) {
      const lay = game.groundFor(x, y0 + 1, 'seatunnel');
      if (lay) game.layGround(x, y0 + 1, lay[0], lay[1]);
    }
    game.hud.hush();
  },

  /**
   * De plek voor het station van de safaritrein: dat moet tegen een verblijf aan staan. Op de strook rechts van het
   * park komt daarom een leeg verblijf van 5 bij 4 met het station ervoor, en een pad naar het dwarspad.
   */
  safariSpot() {
    const game = z(), G = game.grid, sx = 24 + OX, sy = 2 + OY, path = TERRAINS.indexOf('path');
    if (!this.land('right')) return null;
    for (let x = sx + 2; x < sx + 7; x++) {
      G.setEdge({ o: 'h', x, y: sy - 1 }, 1);
      G.setEdge({ o: 'h', x, y: sy + 3 }, 1);
    }
    for (let y = sy - 1; y < sy + 3; y++) {
      G.setEdge({ o: 'v', x: sx + 2, y }, 1);
      G.setEdge({ o: 'v', x: sx + 7, y }, 1);
    }
    game.gridChanged();
    for (let y = sy; y <= 4 + OY; y++) game.layGround(sx - 1, y, path);
    return game.shopFits(sx, sy, 'safari', 0) ? [sx, sy] : null;
  },

  /** De tribune voor de dierenshow: met haar rug tegen de bak van de dolfijnen, aan het dwarspad. */
  showSpot() {
    const game = z(), tank = SLOTS[LAND_SLOTS + AQ.indexOf('dolphin')];
    if (this.home.dolphin === undefined) return null;
    const x = tank.x1 + 1, y = tank.y0 + 1;
    return game.shopFits(x, y, 'show', 0) ? [x, y] : null;
  },

  /** De treinhalte: op de strook links van het park, onder het dwarspad, met een stuk spoor van zeven tegels erlangs. */
  stationSpot() {
    const game = z(), x = -12 + OX, y = 13 + OY;
    if (!this.leftPaths()) return null;
    for (let ry = 11 + OY; ry <= 17 + OY; ry++) {
      const lay = game.groundFor(x - 1, ry, 'rails');
      if (lay) game.layGround(x - 1, ry, lay[0], lay[1]);
    }
    game.hud.hush();
    return game.shopFits(x, y, 'station', 0) ? [x, y] : null;
  },

  /** Versiering voor het level dat erom vraagt: rozen op de vrije rij boven het zijpad. */
  decor(n) {
    const game = z();
    for (let x = -3; game.decors.length < n && x <= 21; x++) {
      if (game.taken(x + OX, 16 + OY)) continue;
      if (!this.pay(data.DECOR.roses.price)) return;
      game.addDecor(x + OX, 16 + OY, 'roses');
    }
  },

  /** Het vangen van een ontsnapt dier, met dezelfde tik als bij een speler. */
  catch(a) {
    const game = z();
    const slot = SLOTS[this.home[a.species]];
    if (!slot) return;
    game.moving = a;
    const s = game.view.toScreen(slot.x0 + 1.5, slot.y1 + 0.5, 0);
    game.tap(s.x, s.y);
    if (a.escaped) {
      game.moving = null;
      a.moveTo(slot.x0 + 1.5, slot.y1 + 0.5);
      game.caught++;
    }
  },

  /** Maakt bakken van glas schoon waarvan het water minstens zo vies is als `from` (hooguit `max` bakken). Geeft het aantal. */
  cleanTanks(from, max = Infinity) {
    const game = z();
    if (!game.cleanTank || !game.tankPens) return 0;
    let n = 0;
    for (const pen of [...game.tankPens]) {
      if (n >= max || (pen.murk ?? 0) < from) continue;
      game.cleanTank(pen, true);
      n++;
    }
    return n;
  },

  /** Is er een bewaker aan het werk, dan krijgt hij 45 tellen om een ontsnapt dier zelf thuis te brengen. */
  leaveToGuard(a) {
    const game = z();
    if (!game.workers.some(w => w.role === 'guard' && !w.away && w.paid)) return false;
    if (!this.looseSince.has(a)) this.looseSince.set(a, game.clock);
    return game.clock - this.looseSince.get(a) < 45;
  },

  /** Zoals een kind: één handeling per keer, het dringendste eerst. */
  careLikeAKid() {
    const game = z();
    if (game.clock < this.nextAct) return;
    this.nextAct = game.clock + this.kid;
    const sick = game.animals.find(a => a.sick);
    if (sick) return game.heal(sick);
    const loose = game.animals.find(a => a.escaped && !this.leaveToGuard(a));
    if (loose) return this.catch(loose);
    // de bak van de dieren met de meeste honger
    let worst = null;
    for (const sp of this.order) {
      const slot = SLOTS[this.home[sp]];
      const tr = game.troughs.find(t => t.x === slot.x0 && t.y === slot.y0);
      const mine = this.animalsOf(sp);
      if (!tr || !mine.length || (tr.food === SPECIES[sp].food && tr.amount > 0)) continue;
      const hunger = Math.max(...mine.map(a => a.hunger));
      if (!worst || hunger > worst.hunger) worst = { tr, sp, hunger };
    }
    for (const mate of Object.keys(this.mates)) {
      const tr = this.mateTrough(mate), mine = this.animalsOf(mate);
      if (!tr || !mine.length || (tr.food === SPECIES[mate].food && tr.amount > 0)) continue;
      const hunger = Math.max(...mine.map(a => a.hunger));
      if (!worst || hunger > worst.hunger) worst = { tr, sp: mate, hunger };
    }
    if (worst && worst.hunger > 0.35) return game.feed(worst.tr, SPECIES[worst.sp].food);
    // het vieste verblijf: alle poepjes daar
    const dirty = game.pens.map(p => ({ p, n: game.poopsIn(p.region.id) })).sort((a, b) => b.n - a.n)[0];
    if (dirty && dirty.n >= 2) return game.poopsOf(dirty.p.region.id).forEach(p => game.cleanPoop(p));
    if (game.litter.length) return game.cleanLitter(game.litter[0]);
    // een bak met vies water: één tik met de veger
    if (this.cleanTanks(data.MURK?.dirty ?? 0.6, 1)) return;
    // een stoffig dier: wassen met de slang
    const dusty = game.animals.find(a => !a.escaped && (a.dust ?? 0) >= 0.6);
    if (dusty && game.washed) return game.washed(dusty, { gx: dusty.gx, gy: dusty.gy + 2 });
    if (worst) return game.feed(worst.tr, SPECIES[worst.sp].food);
    if (dirty && dirty.n) game.cleanPoop(game.poopsOf(dirty.p.region.id)[0]);
  },

  /** Wat een speler tussendoor doet: voeren, opruimen, genezen en vangen. */
  care() {
    const game = z();
    if (!game.takeAwayCounted) {
      const original = game.takeAway.bind(game);
      game.takeAway = a => {
        this.lost++;
        original(a);
      };
      game.takeAwayCounted = true;
      const done = game.guardDone.bind(game);
      game.guardDone = (job, guard, force) => {
        const was = job.animal.escaped;
        const ok = done(job, guard, force);
        if (ok && was && !job.animal.escaped) this.byGuard++;
        return ok;
      };
    }
    if (this.kid) return this.careLikeAKid();
    for (const sp of this.order) {
      const slot = SLOTS[this.home[sp]];
      const tr = game.troughs.find(t => t.x === slot.x0 && t.y === slot.y0);
      if (tr && this.animalsOf(sp).length && (tr.food !== SPECIES[sp].food || tr.amount <= 1)) game.feed(tr, SPECIES[sp].food);
    }
    for (const mate of Object.keys(this.mates)) {
      const tr = this.mateTrough(mate);
      if (tr && (tr.food !== SPECIES[mate].food || tr.amount <= 1)) game.feed(tr, SPECIES[mate].food);
    }
    for (const p of [...game.poops]) game.cleanPoop(p);
    for (const p of [...game.litter]) game.cleanLitter(p);
    // het water in de bakken van glas: met de veger schoonmaken voordat de zeedieren het vies vinden
    this.cleanTanks(data.MURK?.job ?? 0.45);
    // stoffige dieren wassen met de slang
    if (game.washed) for (const a of game.animals) if (!a.escaped && (a.dust ?? 0) >= 0.6) game.washed(a, { gx: a.gx, gy: a.gy + 2 });
    for (const a of game.animals) if (a.sick) game.heal(a);
    for (const a of game.animals.filter(k => k.escaped && !this.leaveToGuard(k))) this.catch(a);
  },

  /** Alles klaarzetten wat de doelen van dit level vragen. */
  async prepare() {
    const game = z();
    const level = game.levelDef();
    if (!level) return;
    const done = game.level;
    const have = LEVELS.slice(0, done).map(l => l.reward).filter(models.hasSpecies);
    if (done === 0) this.pen('pig');
    for (const sp of this.order) this.furnish(sp);
    // een vriendje van een andere soort dat bij iemand inwoont, wil ook genoeg slaapplekken
    for (const mate of Object.keys(this.mates)) this.moreBeds(mate, this.mates[mate]);
    // een kind dat het druk krijgt, neemt hulp aan zodra dat kan en er munten over zijn
    // een hek dat flink versleten is, timmert de proefspeler weer vast
    for (const [key, phase] of [...game.wear]) if (phase >= 2) game.repair({ o: key[0], x: Number(key.slice(1).split(',')[0]), y: Number(key.split(',')[1]) });
    if (done >= FEATURE.keeper) for (const sp of this.order) gate(this.home[sp]);
    // een bewaker brengt ontsnapte dieren weer naar huis
    if (!this.noHelp && done >= FEATURE.guard && game.coins >= 12 && !game.workers.some(w => w.role === 'guard')) hire('guard');
    // een kind dat het druk krijgt, neemt personeel aan: van elk soort één per vijf verblijven
    if (this.kid && !this.noHelp && done >= FEATURE.keeper && game.coins >= 12 && game.pens.length >= 5) {
      const want = Math.ceil(game.pens.length / 5);
      for (const role of ['feed', 'clean']) if (game.workers.filter(w => w.role === role).length < want) hire(role);
    }
    // groepsdieren willen met meer zijn: vul elke soort aan tot zijn groep
    for (const sp of this.order) if (this.animalsOf(sp).length) await this.stock(sp, data.HERD[sp] ?? 2);
    for (const g of level.goals) if (g.species) await this.stock(g.species, Math.max(data.HERD[g.species] ?? 2, g.type === 'animals' || g.type === 'happy' ? g.n : 2));
    for (const g of level.goals) {
      if (g.type === 'together') await this.together(g.species, g.mate);
      if (g.type === 'toys') this.moreToys(g.n);
      // zoveel blije dieren uit één wereld: van elke soort uit die wereld zijn hele groep, en dan nog wat erbij
      if (g.type === 'happyworld') {
        const mine = have.filter(sp => data.homeWorld(sp) === g.world);
        for (const sp of mine) await this.stock(sp, data.HERD[sp] ?? 2);
        for (let extra = 3; extra <= 4 && mine.reduce((sum, sp) => sum + this.animalsOf(sp).length, 0) < g.n + 2; extra++) for (const sp of mine) await this.stock(sp, Math.max(data.HERD[sp] ?? 2, extra));
      }
    }
    if (done >= FEATURE.paths) this.paths();
    for (const kind of ['foodstall', 'drinkstall', 'toilet', 'bench', 'slide', 'icecream', 'balloon', 'bin', 'hats', 'souvenir']) if (done >= FEATURE[kind]) this.shop(kind, game.shopsNeeded(kind));
    for (const g of level.goals) {
      if (g.type === 'shop') this.shop(g.shop, g.n);
      // zoveel gasten in een attractie: die moet er dan staan
      if (g.type === 'rode') this.shop(g.shop, 1);
      if (g.type === 'tunnel') this.tunnel(g.n);
      if (g.type === 'decor') this.decor(g.n);
      if (g.type === 'wild') for (const sp of this.order) this.plant(sp);
      if (g.type === 'sold' && g.shop) this.shop(g.shop, 1);
      if (g.type === 'sold' && g.product) {
        // de kraam zo instellen dat hij verkoopt waar het level om vraagt
        const kind = PRODUCTS.find(p => p.id === g.product).shop;
        this.shop(kind, 1);
        const stall = game.shops.find(sh => sh.kind === kind);
        if (stall && !stall.sells.includes(g.product)) stall.sells = [g.product, ...stall.sells].slice(0, 2);
      }
      if (g.type === 'kinds') for (const sp of have.slice(-Math.min(have.length, g.n + 1))) await this.stock(sp, 2);
      if (g.type === 'happyany') {
        for (const sp of have.slice(-LAND_SLOTS)) await this.stock(sp, 2);
        for (let extra = 3; extra <= 4 && game.animals.length < g.n + 3; extra++)
          for (const sp of [...this.order].reverse()) {
            const slot = SLOTS[this.home[sp]];
            const room = Math.max(2, Math.floor(((slot.x1 - slot.x0 + 1) * 3) / 2));
            if (game.animals.length < g.n + 3 && extra <= room) await this.stock(sp, extra);
          }
      }
      if (g.type === 'keeper') {
        for (const pen of game.pens) {
          if (game.workers.length >= g.n) break;
          hire(game.workers.length % 2 ? 'clean' : 'feed');
        }
      }
    }
  },

  state() {
    const game = z();
    const level = game.levelDef();
    return {
      level: game.level + 1,
      coins: game.coins,
      animals: game.animals.length,
      happy: game.stats.happyAll,
      kinds: game.stats.kinds,
      guests: `${game.stats.guests}/${game.guests.guests.length}`,
      pens: game.pens.length,
      goals: level ? level.goals.map(g => `${g.type}${g.species ? ':' + g.species : ''}${g.shop ? ':' + g.shop : ''} ${goalProgress(g, game.stats)}/${g.n}`) : 'vrij spelen',
    };
  },

  /** Speelt door tot en met level `to`. Stopt als een level langer duurt dan `maxMinutes` speltijd. */
  async run(to = 50, maxMinutes = 15) {
    const game = z();
    while (game.level < to && game.levelDef()) {
      const L = game.level, start = game.clock, tops = this.topups;
      await this.prepare();
      let turns = 0;
      while (game.level === L) {
        this.step(2);
        this.care();
        const go = document.querySelector('#overlay:not([hidden]) .go');
        if (go) {
          go.click();
          for (let i = 0; i < 200 && game.level === L; i++) await sleep(25);
          break;
        }
        if (++turns % 15 === 0) await this.prepare();   // een opgehaald dier of een weggelopen gast: opnieuw aanvullen
        if (turns % 40 === 0) await sleep(0);
        if (game.clock - start > maxMinutes * 60) {
          this.log.push({ level: L + 1, stuck: true, state: this.state() });
          return this.log;
        }
      }
      this.log.push({ level: L + 1, seconds: Math.round(game.clock - start), topups: this.topups - tops, coins: game.coins, lost: this.lost, byGuard: this.byGuard });
    }
    return this.log;
  },
};
window.T = T;
