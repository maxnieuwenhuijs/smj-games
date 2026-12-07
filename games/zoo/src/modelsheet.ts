// Ontwikkelpagina (modellen.html): alle zelfgebouwde modellen op een rij, om ze van dichtbij te bekijken en te
// fotograferen. Alleen te zien met `npm run dev`; de pagina zit niet in het gepubliceerde spel.
//
// In de adresbalk: ?groep=bedden (zie GROUPS), &alleen=nest,grot (alleen die modellen, groot in beeld),
// &bos=1 (de bomen rond het park), &seizoen=winter, &nacht=1, &spook=1 (het doorzichtige voorbeeld), &draai=1 (kwartslagen), &druk=1 (alsof er
// gasten zijn), &t=2.5 (het moment van de foto), &zoom=6 (tegels in beeld).
// Bij de restaurants (groep 'gebouwen'): het personeel werkt en er komen gasten aan tafel zitten (&druk=1: alle
// krukken vol, &leeg=1: niemand). Met de knop 'nacht' bovenaan wordt het nacht: dan zie je de kok het rolluik
// dichtdoen en naar huis lopen, en met de knop 'dag' weer terugkomen (&nacht=1: het begint 's nachts).
import * as THREE from 'three';
import { BEDS, DECORS, EDGE_DECOR, FOODS, PARK_PROPS, WILD_PROPS, SHOPS, TERRAINS, TOYS, TROUGHS, CROSSING, RAILS, TRAIN, onEdge, shopSpan, type BedKind, type DecorKind, type FoodId, type PropKind, type Season, type ShopKind, type Terrain, type ToyKind, type TroughKind } from './data';
import { BASE_LAND, FULL_LAND, Grid, edgeKey, tileIndex, type Edge, type EdgeKind } from './grid';
import { View, toWorldX, toWorldZ } from './view';
import { CABLE, cableAt, cableChairs, cablePath, cablePoles, cableSpot, type P2 } from './cable';
import { FACES, sampleHead, showSample } from './faces';
import { SAMPLE_PEOPLE, SAMPLE_THINGS, samplePerson, sampleThing } from './people';
import { sampleTruck } from './road';
import { RIDE_SEATS, isRide, newRide, rideStep } from './rides';
import { RestaurantCrew } from './restaurantcrew';
import { TIERS, tierSeats, tierSpan, type Tier } from './restaurantplan';
import { ROCK_LOOKS, rockTurnFor, type RockKind } from './rocks';

const query = new URLSearchParams(location.search);
const num = (key: string, fallback: number): number => (query.has(key) ? Number(query.get(key)) : fallback);
const ghost = query.get('spook') === '1', rot = num('draai', 0), night = query.get('nacht') === '1', busy = num('druk', 0);
const season = (query.get('seizoen') ?? 'summer') as Season;
const only = query.get('alleen')?.split(',') ?? null;
/** De bomen rond het park bekijken: dan houdt het park zijn gewone grootte en staat het beeld op de bosrand. */
const forest = query.get('bos') === '1';

/** Eén model op de plaat: zijn naam, hoeveel tegels het breed is en hoe het op tegel (x, y) gezet wordt. */
interface Item {
  name: string;
  size: number;
  /** Hoeveel tegels het diep is, als dat anders is dan gewoon (iets van drie breed is anders één diep). */
  deep?: number;
  put: (x: number, y: number) => void;
}
const deepOf = (item: Item): number => item.deep ?? (item.size === 3 ? 1 : item.size);

const view = new View(document.body);
view.renderer.setPixelRatio(1);
const grid = new Grid(FULL_LAND);
view.setLand(forest ? BASE_LAND : FULL_LAND, []);
view.setSeason(season);

/** Wat elk beeldje moet bewegen. */
const live: ((t: number) => void)[] = [];
const wear = new Map<string, number>();
/** De natuurdingen: die tekent het beeld allemaal in een keer (zie View.syncProps). */
const props: { kind: PropKind; gx: number; gy: number; rot: number }[] = [];

const bed = (kind: BedKind): Item => ({
  name: kind, size: 1,
  put: (x, y) => (ghost ? view.ghostBed(x, y, kind, true, rot) : view.makeBed(x, y, kind, rot)),
});
const toy = (kind: ToyKind): Item => ({
  name: kind, size: 1,
  put: (x, y) => (ghost ? view.ghostToy(x, y, kind, true, rot) : view.makeToy(x, y, kind, rot)),
});
const decor = (kind: DecorKind): Item => ({
  name: kind, size: 1,
  put: (x, y) => {
    // wat op een rand hoort, staat hier ook op een rand: de noordrand van de tegel ervoor
    const edge = EDGE_DECOR.includes(kind) ? 'h' : undefined, py = edge ? y + 1 : y;
    if (ghost) return view.ghostDecor(x, py, kind, true, edge, rot);
    const group = view.makeDecor(x, py, kind, edge, rot);
    const seed = x * 1.3 + y * 0.7;
    live.push(t => view.animateDecor(group, kind, t, seed));
    if (query.get('tik') === '1') view.pokeDecor(group, kind, num('t', 1.3) - 0.3);
  },
});
/** De vijvers van de groep 'vijvers': het beeld laat buren in elkaar overlopen (zie View.syncPonds). */
const ponds: { x: number; y: number; rot: number; mesh: THREE.Object3D }[] = [];
/** Een vijver van meer tegels; `tiles` zijn de tegels, geteld vanaf de hoek linksboven. */
const pond = (name: string, size: number, tiles: [number, number][]): Item => ({
  name, size,
  put: (x, y) => {
    // het voorbeeld is altijd één losse vijver
    if (ghost) return view.ghostDecor(x, y, 'pond', true, undefined, rot);
    for (const [dx, dy] of tiles) {
      const mesh = view.makeDecor(x + dx, y + dy, 'pond', undefined, rot);
      ponds.push({ x: x + dx, y: y + dy, rot, mesh });
      const seed = (x + dx) * 2 + y + dy;
      live.push(t => view.animateDecor(mesh, 'pond', t, seed));
      if (query.get('tik') === '1') view.pokeDecor(mesh, 'pond', num('t', 1.3) - 0.3);
    }
  },
});
const shop = (kind: ShopKind): Item => ({
  // (zoveel tegels beslaat het zoals het hier gedraaid staat: niet elk gebouw is vierkant)
  name: kind, size: onEdge(kind) ? 1 : shopSpan(kind, rot)[0], deep: onEdge(kind) ? 1 : shopSpan(kind, rot)[1],
  put: (x, y) => {
    // een bankje, bloembak of afvalbak staat op de rand van een pad en kijkt naar het pad (hier: naar voren)
    const edge = onEdge(kind) ? { o: 'h' as const, face: 1 } : undefined, py = edge ? y + 1 : y;
    if (ghost) return view.ghostShop(x, py, kind, true, edge, rot);
    const group = view.makeShop(x, py, kind, edge, rot);
    const seed = x * 1.3 + y * 0.7;
    if (kind === 'bin' && query.get('tik') === '1') view.flapLid(group);
    // een attractie uit rides.ts: dezelfde stand en dezelfde stappen als in het spel; met &druk=1 zit hij vol gasten
    const ride = isRide(kind) ? newRide(kind) : null, riders = busy && isRide(kind) ? 2 ** RIDE_SEATS[kind] - 1 : 0;
    live.push(t => {
      view.animateShop(group, kind, t, busy, seed);
      if (!ride) return;
      while (ride.clock < t - 1e-6) rideStep(kind, ride, Math.min(1 / 30, t - ride.clock), riders);
      view.animateRide(group, kind, ride);
    });
  },
});
/**
 * Het restaurant op niveau `tier` (zie restaurantplan.ts), met het personeel dat werkt (zie restaurantcrew.ts). Er
 * komen steeds gasten zitten en weer opstaan (op de plaat zie je alleen hun borden), zodat de ober wat te doen heeft.
 */
const restaurant = (tier: Tier): Item => ({
  name: tier === 1 ? 'restaurant' : `restaurant ${tier}`, size: tierSpan(tier, rot)[0], deep: tierSpan(tier, rot)[1],
  put: (x, y) => {
    if (ghost) return view.ghostShop(x, y, 'restaurant', true, undefined, rot);
    const group = view.makeShop(x, y, 'restaurant', undefined, rot, tier), crew = new RestaurantCrew(tier), seed = x * 1.3 + y * 0.7;
    group.add(crew.mesh);
    let last = -1;
    live.push(t => {
      // elke kruk om de beurt bezet: zo'n negen tellen zitten en dan weer even leeg
      let seated = 0;
      for (let s = 0; s < tierSeats(tier); s++) {
        const cycle = busy ? 10 : 14 + (s % 5) * 2, u = (t + s * 3.7 + tier) % cycle;
        if (!query.has('leeg') && u < 9) seated |= 1 << s;
      }
      view.animateShop(group, 'restaurant', t, seated ? 1 : 0, seed);
      crew.update(last < 0 ? 0 : t - last, seated, nightOn);
      last = t;
    });
  },
});
const trough = (kind: TroughKind, food: FoodId | null, amount: number): Item => ({
  name: food ? `${kind}: ${food}` : kind, size: 1,
  put: (x, y) => {
    if (ghost) return view.ghostTrough(x, y, true, rot, kind === 'bucket');
    view.fillTrough(view.makeTrough(x, y, kind, rot), food, amount);
  },
});
/** Drie hekdelen naast elkaar; `worn` is hoe versleten het hek is. */
const fence = (name: string, kind: EdgeKind, worn = 0): Item => ({
  name, size: 3,
  put: (x, y) => {
    for (let i = 0; i < 3; i++) {
      const e: Edge = { o: 'h', x: x + i, y: y + 1 };
      grid.setEdge(e, kind);
      if (worn) wear.set(edgeKey(e), worn);
    }
    // en een stukje de hoek om, zodat je het ook van opzij ziet
    const side: Edge = { o: 'v', x, y };
    grid.setEdge(side, kind === 2 || kind === 6 || kind === 8 ? 1 : kind);
    if (worn) wear.set(edgeKey(side), worn);
  },
});
const litter = (i: number): Item => ({
  name: `afval ${i + 1}`, size: 1,
  put: (x, y) => {
    // makeLitter kiest zelf een soort: hier krijgt hij vaste getallen, zodat elke soort een keer voorkomt
    const real = Math.random;
    Math.random = () => (i + 0.5) / 4;
    view.makeLitter(x + 0.5, y + 0.5);
    Math.random = real;
  },
});
const prop = (kind: PropKind): Item => ({
  name: kind, size: 1,
  put: (x, y) => {
    if (ghost) view.ghostProp(kind, x + 0.5, y + 0.5, rot, true);
    else props.push({ kind, gx: x + 0.5, gy: y + 0.5, rot });
  },
});
/**
 * Eén vorm van een rots (zie rocks.ts): de steen, de kiezels, de rots en de lavasteen uit Natuur, de kei, de rotsen om
 * op te klimmen en de rots om op te slapen. Hij staat zo gedraaid dat hij op deze plek vorm `look` krijgt.
 */
const rock = (kind: RockKind, look: number): Item => ({
  name: `${kind} ${look + 1}`, size: 1,
  put: (x, y) => {
    const turn = rockTurnFor(kind, x + 0.5, y + 0.5, look);
    if (kind === 'boulder') return void (ghost ? view.ghostDecor(x, y, kind, true, undefined, turn) : view.makeDecor(x, y, kind, undefined, turn));
    if (kind === 'rocks') return void (ghost ? view.ghostToy(x, y, kind, true, turn) : view.makeToy(x, y, kind, turn));
    if (kind === 'rock') return void (ghost ? view.ghostBed(x, y, kind, true, turn) : view.makeBed(x, y, kind, turn));
    if (ghost) view.ghostProp(kind, x + 0.5, y + 0.5, turn, true);
    else props.push({ kind, gx: x + 0.5, gy: y + 0.5, rot: turn });
  },
});
/** Drie tegels pad naast elkaar (het bloemenpad heeft bloemetjes langs de rand). */
const path = (kind: 'flowerpath' | 'bridge' | 'planks'): Item => ({
  name: kind, size: 3,
  put: (x, y) => {
    for (let i = 0; i < 3; i++) grid.setTerrain(x + i, y, TERRAINS.indexOf(kind));
  },
});
/** Een veldje van drie bij drie tegels van één soort grond. */
const patch = (kind: Terrain): Item => ({
  name: kind, size: 3, deep: 3,
  put: (x, y) => {
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) grid.setTerrain(x + dx, y + dy, TERRAINS.indexOf(kind));
  },
});
/** Een groot los hoofd met gezicht nummer `i`; de uitdrukkingen komen om de beurt langs (zie faces.ts). */
const face = (i: number): Item => ({
  name: `${i}`, size: 1,
  put: (x, y) => {
    const head = sampleHead(i);
    head.position.set(toWorldX(x + 0.5), 0, toWorldZ(y + 0.5));
    view.scene.add(head);
    live.push(t => showSample(head, i + Math.floor(t / 1.5)));
  },
});
/** Een heel poppetje (zie people.ts): gasten en kinderen met elk ander haar en andere kleren, een werker en een verkoper. */
const person = (name: string, i: number): Item => ({
  name, size: 1,
  put: (x, y) => {
    const figure = samplePerson(i);
    figure.position.set(toWorldX(x + 0.5), 0, toWorldZ(y + 0.5));
    view.scene.add(figure);
  },
});
/**
 * Een treintje op een recht stuk spoor: de locomotief, de wagons en de tweede locomotief (die rijdt alleen mee op een
 * lijn heen en weer). `n`: de hoeveelste trein het is; elke trein heeft zijn eigen kleuren. De wielen draaien.
 */
const train = (n: number): Item => ({
  name: `trein ${n + 1}`, size: 6, deep: 1,
  put: (x, y) => {
    for (let i = 0; i < 6; i++) grid.setTerrain(x + i, y, RAILS);
    const model = view.makeTrain(n);
    [model.loco, ...model.wagons, model.tail].forEach((part, i, all) => {
      part.visible = true;
      part.position.set(toWorldX(x + 5.3 - i * TRAIN.gap), TRAIN.top, toWorldZ(y + 0.5));
      part.rotation.y = i === all.length - 1 ? -Math.PI / 2 : Math.PI / 2;
    });
    live.push(t => {
      model.roll(t * 0.4);
      if (Math.floor(t * 2.5) !== Math.floor((t - 0.016) * 2.5)) model.puff(model.loco);
    });
  },
});
/** De overwegen op de plaat: met &druk=1 zijn de spoorbomen dicht en knipperen de lampen. */
const shutTiles = new Uint8Array(grid.terrain.length);
/**
 * Een stukje park met spoor in alle vormen: recht, bochten, een wissel, een kruising, een eindje met een stootblok,
 * een los stukje, en twee overwegen waar een pad het spoor kruist (R = rails, P = pad, X = overweg).
 */
const track: Item = {
  name: 'spoor', size: 7, deep: 6,
  put: (x, y) => {
    ['RRRRR..', 'R.P.R..', 'RRXRRRR', 'R.P.R..', 'RRXRR.R', '..P....'].forEach((row, dy) => [...row].forEach((ch, dx) => {
      if (ch === '.') return;
      grid.setTerrain(x + dx, y + dy, ch === 'R' ? RAILS : ch === 'X' ? CROSSING : TERRAINS.indexOf('path'));
      if (ch === 'X' && busy) shutTiles[tileIndex(x + dx, y + dy)] = 1;
    }));
    live.push(() => view.stepCrossings(shutTiles, 0.05));
  },
};
/**
 * Een stukje kabelbaan: twee huisjes met twee tussenpalen ertussen (een bocht naar links en een naar rechts), de
 * palen die er vanzelf onder komen en de stoeltjes die rondgaan. Met &spook=1: een stuk in aanbouw, met het
 * voorbeeld van de volgende paal en de lijn ernaartoe.
 */
const cable: Item = {
  name: 'kabelbaan', size: 14, deep: 7,
  put: (x, y) => {
    const from = { x, y: y + 4 }, to = { x: x + 12, y: y + 1 }, masts: P2[] = [[x + 5.5, y + 5.5], [x + 8.5, y + 2.5]];
    const pts: P2[] = [cableSpot(from), ...masts, cableSpot(to)];
    const first = view.makeShop(from.x, from.y, 'cablecar', undefined, rot);
    if (ghost) {
      view.makeCableDraft([pts.slice(0, 2)]);
      view.ghostPylon(x + 8, y + 2, true);
      view.ghostCable(...masts[0], ...masts[1], true);
      return;
    }
    const path = cablePath(pts), model = view.makeCable(path, cablePoles(path), cableChairs(path.len)), n = pts.length - 1;
    const second = view.makeShop(to.x, to.y, 'cablecar', undefined, rot);
    const unit = (a: P2, b: P2): P2 => [(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])];
    view.cableHouse(first, [unit(pts[0], pts[1])]);
    view.cableHouse(second, [unit(pts[n], pts[n - 1])]);
    // de stoeltjes rijden rond en de wielen draaien mee, zoals in het spel (zie CableCar in people.ts)
    live.push(t => {
      model.chairs.forEach((chair, i) => {
        const c = cableAt(path, t * CABLE.speed + (i * path.loop) / model.chairs.length);
        chair.position.set(toWorldX(c.gx), c.h, toWorldZ(c.gy));
        chair.rotation.set(0, Math.atan2(c.mx, c.my), (c.h > CABLE.low + 0.5 ? c.turn : -c.turn) * 0.1, 'YXZ');
      });
      for (const wheel of model.wheels) wheel.rotation.y = ((t * CABLE.speed) / CABLE.r) * (wheel.userData.dir as number);
    });
  },
};

const DECOR_SETS: Record<string, DecorKind[]> = {
  bomen: ['tree', 'pine', 'palm', 'cherry', 'bamboogrove', 'topiary', 'cactus', 'hedge', 'arch'],
  bloemen: ['roses', 'tulips', 'sunflowers', 'mushrooms', 'pumpkins', 'boulder', 'pond', 'well', 'birdbath', 'waterfall', 'pump'],
  borden: ['signpost', 'flag', 'lantern', 'gardenlight', 'lampion', 'torch', 'streetlamp', 'bunting', 'lightstring', 'mapboard', 'guestbook', 'picnic'],
  beelden: ['scarecrow', 'totem', 'snowman', 'campfire', 'windmill', 'statue', 'clocktower'],
};
const SHOP_SETS: Record<string, ShopKind[]> = {
  kramen: ['foodstall', 'drinkstall', 'icecream', 'balloon', 'hats', 'souvenir', 'facepaint', 'candy'],
  gebouwen: ['toilet', 'restaurant', 'shelter', 'station'],
  klein: ['bench', 'flowers', 'bin', 'umbrellas'],
  // (het hoogste achteraan, op de eerste rij: anders staat het voor de rest)
  speeltuin: ['climber', 'slide', 'trampoline', 'swing', 'seesaw', 'springer', 'springer', 'springer'],
  // de grote speeltuin
  speeltuin2: ['pirate', 'zipline', 'crawlhill', 'bouncy', 'splash', 'sandbox', 'roundabout', 'nestswing', 'ballpit'],
  attracties: ['ferris', 'tower', 'carousel', 'bumper', 'fountain', 'show', 'cablecar'],
  // de grote attracties van het eind
  groot: ['coaster', 'flume', 'ship', 'swinger', 'airballoon', 'safari'],
};
/** Iets wat een gast draagt, koopt of rijdt (zie sampleThing in people.ts): eten, drinken, hoeden, een knuffel, ballonnen, de rolstoel en de kinderwagen. */
const thing = (name: string, i: number): Item => ({
  name, size: 1,
  put: (x, y) => {
    const model = sampleThing(i);
    model.position.set(toWorldX(x + 0.5), 0, toWorldZ(y + 0.5));
    view.scene.add(model);
  },
});
/** De vrachtwagen met voer die bij de poort stopt (zie road.ts), schuin neergezet. */
const truck: Item = {
  name: 'vrachtwagen', size: 3, deep: 2,
  put: (x, y) => {
    const model = sampleTruck();
    model.position.set(toWorldX(x + 1.5), 0, toWorldZ(y + 1));
    model.rotation.y = Math.PI / 2 + 0.5;
    view.scene.add(model);
  },
};
const GROUPS: Record<string, Item[]> = {
  bedden: BEDS.map(bed),
  voer: [...TROUGHS.map(kind => trough(kind, null, 0)), ...FOODS.map(food => trough('wood', food, 4)), trough('big', 'hay', 8), trough('silo', 'grain', 12), trough('bucket', null, 0), trough('bucket', 'fish', 8)],
  speeltjes: TOYS.map(toy),
  hekken: [fence('hek', 1), fence('hek, versleten 1', 1, 1), fence('hek, versleten 2', 1, 2), fence('hek, versleten 3', 1, 3), fence('poort', 2), fence('muur', 3), fence('net', 4), fence('glas', 5), fence('kijkvenster', 6), fence('wit hekje', 7), fence('poortje', 8)],
  // elk soort hek dat slijt, in zijn drie fases (zie wear.ts)
  slijtage: ([['hek', 1], ['wit hekje', 7], ['muur', 3], ['net', 4], ['glas', 5]] as [string, EdgeKind][]).flatMap(([name, kind]) => [1, 2, 3].map(worn => fence(`${name} ${worn}`, kind, worn))),
  ...Object.fromEntries(Object.entries(DECOR_SETS).map(([name, kinds]) => [name, kinds.map(decor)])),
  ...Object.fromEntries(Object.entries(SHOP_SETS).map(([name, kinds]) => [name, kinds.map(shop)])),
  afval: [0, 1, 2, 3].map(litter),
  // de drie treinen (elk met eigen kleuren), en het spoor in alle vormen met twee overwegen (&druk=1: de bomen dicht)
  trein: [0, 1, 2].map(train),
  spoor: [track],
  kabelbaan: [cable],
  // alle gezichten van de poppetjes, elk met een andere uitdrukking (&t=... kiest het moment)
  gezichten: Array.from({ length: FACES }, (_, i) => face(i)),
  // hele poppetjes: elk kapsel, kinderen, een paar met een hoedje, een werker en een verkoper
  poppetjes: SAMPLE_PEOPLE.map(person),
  // wat de gasten dragen, kopen en rijden, en de vrachtwagen met voer
  spullen: [...SAMPLE_THINGS.map(thing), truck],
  pad: [path('flowerpath'), path('bridge')],
  // elke soort ondergrond als een veldje, tegen elkaar aan: zo zie je ook de overgangen
  grond: TERRAINS.filter(kind => kind !== 'rails' && kind !== 'crossing').map(patch),
  natuur: WILD_PROPS.map(prop),
  // het kleine spul voor het park, elk in het midden van een eigen tegel
  parkjes: PARK_PROPS.map(prop),
  // elke rots in al zijn vormen: per soort een rij, de gewone vorm voorop (zie rocks.ts)
  rotsen: (Object.keys(ROCK_LOOKS) as RockKind[]).flatMap(kind => Array.from({ length: ROCK_LOOKS[kind] }, (_, look) => rock(kind, look))),
  // vijvers die aan elkaar haken: los, twee naast elkaar, een blok, een hoek, drie op een rij en een grillige grote
  vijvers: [
    pond('vijver los', 1, [[0, 0]]),
    pond('vijver 2', 2, [[0, 0], [1, 0]]),
    pond('vijver 2x2', 2, [[0, 0], [1, 0], [0, 1], [1, 1]]),
    pond('vijver hoek', 2, [[0, 0], [0, 1], [1, 1]]),
    pond('vijver 3', 3, [[0, 0], [1, 0], [2, 0]]),
    pond('vijver groot', 4, [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [1, 3]]),
  ],
};
// niets vergeten: wat in geen enkel rijtje staat, komt in 'rest'
const listed = new Set([...Object.values(DECOR_SETS).flat(), ...Object.values(SHOP_SETS).flat()] as string[]);
const rest = [...DECORS.filter(k => !listed.has(k)).map(decor), ...SHOPS.filter(k => !listed.has(k)).map(shop)];
if (rest.length) GROUPS.rest = rest;

// het restaurant in al zijn vijf niveaus, in plaats van alleen het eerste
GROUPS.gebouwen = SHOP_SETS.gebouwen.flatMap(kind => (kind === 'restaurant' ? TIERS.map(restaurant) : [shop(kind)]));

const groupName = query.get('groep') ?? 'bedden';
const items = (GROUPS[groupName] ?? []).filter(item => !only || only.includes(item.name));

// Per groep: hoe hoog de modellen ongeveer zijn, hoeveel ruimte ertussen moet en hoeveel er op een rij staan. Met
// `wide` begint een nieuwe rij zodra een rij breder zou worden dan zoveel tegels: zo staat iets groots (het
// reuzenrad van acht tegels) niet naast een hele rij andere dingen. `rowGap`: zoveel ruimte tussen twee rijen (iets
// hoogs op de voorste rij staat anders voor de rij erachter).
const LOOK: Record<string, { tall?: number; gap?: number; row?: number; wide?: number; rowGap?: number }> = {
  kramen: { tall: 3.2 }, gebouwen: { tall: 3.4, gap: 2, wide: 14 }, speeltuin: { tall: 3.6, gap: 2, wide: 8 }, speeltuin2: { tall: 3.4, gap: 2, wide: 9 }, attracties: { tall: 8.6, gap: 2, wide: 14, rowGap: 4 }, afval: { tall: 0.5 }, klein: { tall: 1.2 },
  voer: { tall: 1.4 }, hekken: { tall: 1.4 }, slijtage: { tall: 1.4, row: 3 }, trein: { tall: 1.2, row: 1 }, spoor: { tall: 1.2 }, kabelbaan: { tall: 3.4 }, parkjes: { tall: 0.7, gap: 0, row: 5 }, grond: { tall: 0.4, gap: 0, row: 7 }, gezichten: { tall: 0.8, gap: 0, row: 8 },
  poppetjes: { tall: 1.2, gap: 0, row: 8 }, spullen: { tall: 1.6, gap: 0, row: 7 },
  rotsen: { tall: 1.1, row: 4 },
};
const look = only ? {} : LOOK[groupName] ?? {};
const perRow = num('rij', look.row ?? (look.wide ? Infinity : Math.ceil(Math.sqrt(items.length * 1.6))));
const gap = num('ruimte', look.gap ?? 1), rowGap = num('rijruimte', look.rowGap ?? Math.max(2, look.gap ?? 1));
const rowWide = num('breed', look.wide ?? Infinity);
// Op een rij zetten: van links naar rechts; na `perRow` modellen, of als de rij te breed zou worden, begint een nieuwe rij.
const labels: { name: string; gx: number; gy: number }[] = [];
const lights: { gx: number; gy: number; r: number }[] = [];
let x0 = 22, y0 = 18, maxX = x0, maxY = y0, rowDeep = 0, cx = x0, cy = y0, inRow = 0;
items.forEach(item => {
  if (inRow && (inRow >= perRow || cx + item.size > x0 + rowWide)) {
    cx = x0;
    cy += rowDeep + rowGap;
    rowDeep = 0;
    inRow = 0;
  }
  inRow++;
  item.put(cx, cy);
  labels.push({ name: item.name, gx: cx + item.size + 0.1, gy: cy + deepOf(item) + 0.1 });
  lights.push({ gx: cx + item.size / 2, gy: cy + deepOf(item) / 2, r: Math.max(2.2, Math.max(item.size, deepOf(item)) * 0.6 + 1) });
  rowDeep = Math.max(rowDeep, deepOf(item));
  maxX = Math.max(maxX, cx + item.size);
  maxY = Math.max(maxY, cy + rowDeep);
  cx += item.size + gap;
});
view.paintTerrain(grid);
view.syncFences(grid, wear);
view.syncProps(props);
view.syncPonds(ponds);

// De camera: midden boven de modellen, en zo ver uitgezoomd dat alles past.
const wide = maxX - x0, deep = maxY - y0, tall = num('hoog', look.tall ?? 1.9);
// (iets omhoog: de modellen steken boven de grond uit)
view.target.set(toWorldX(x0 + wide / 2), tall * 0.3, toWorldZ(y0 + deep / 2));
// (schuin van boven is een tegel 0,71 breed en 0,41 hoog; daarbovenop komt de hoogte van de modellen)
view.zoom = num('zoom', Math.max(1.6, (wide + deep) * 0.41 + tall, ((wide + deep) * 0.71 + 1) * (innerHeight / innerWidth)));
if (forest) {
  view.target.set(toWorldX(4), 0.6, toWorldZ(24));
  view.zoom = num('zoom', 9);
}
view.resize();
view.setNight(night ? 1 : 0);

let clock = num('t', 1.3);
const frozen = query.has('t');
/** Is het nu nacht (met de knop te wisselen), en hoe donker het al is: dat schuift rustig mee. */
let nightOn = night, dark = night ? 1 : 0;
function frame(t: number, dt = 0.016): void {
  for (const move of live) move(t);
  const was = dark;
  dark = Math.max(0, Math.min(1, dark + (nightOn ? dt : -dt) * 0.6));
  if (dark !== was) view.setNight(dark);
  view.update(dt);
  view.drawNight(dark, lights);
  view.render();
}
let last = performance.now();
function loop(now: number): void {
  const dt = frozen ? 0 : Math.min(0.1, (now - last) / 1000);
  clock += dt;
  last = now;
  frame(clock, dt || 0.016);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/** Het beeld van nu, met de namen erbij, als plaatje. */
function picture(): HTMLCanvasElement {
  frame(clock, 0);
  const gl = view.renderer.domElement, out = document.createElement('canvas');
  out.width = gl.width;
  out.height = gl.height;
  const ctx = out.getContext('2d')!;
  ctx.drawImage(gl, 0, 0);
  const shadow = document.getElementById('night') as HTMLCanvasElement | null;
  if (dark > 0 && shadow) ctx.drawImage(shadow, 0, 0, out.width, out.height);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.fillStyle = '#1d2b3a';
  for (const label of labels) {
    const p = view.toScreen(label.gx, label.gy);
    ctx.strokeText(label.name, p.x, p.y);
    ctx.fillText(label.name, p.x, p.y);
  }
  return out;
}

/**
 * Bewaart een foto via het hulpje `node tools/modellen/fotos.mjs` (dat moet dan draaien), bijvoorbeeld
 * `foto('voor/bedden')`. Geeft terug wat het hulpje antwoordt.
 */
async function foto(name: string): Promise<string> {
  const blob = await new Promise<Blob | null>(done => picture().toBlob(done, 'image/jpeg', 0.9));
  // zonder soort erbij: dan stuurt de browser het zonder eerst toestemming te vragen
  const res = await fetch(`http://127.0.0.1:5198/${name}.jpg`, { method: 'POST', body: new Blob([blob!]) });
  return res.text();
}
/** Een paar tellen vooruit, ook als de pagina verborgen is en er geen beeldjes komen (om na te kijken). */
function skip(seconds: number, dt = 1 / 30): void {
  for (let t = 0; t < seconds; t += dt) {
    clock += dt;
    frame(clock, dt);
  }
}
/** Dag of nacht (zie de knop bovenaan). */
function setNightOn(on: boolean): void {
  nightOn = on;
  const button = document.getElementById('dagnacht');
  if (button) button.textContent = on ? 'dag' : 'nacht';
}
Object.assign(window, { foto, modellen: { view, groepen: Object.keys(GROUPS), items: items.map(i => i.name), skip, nacht: setNightOn } });

// ?reeks=voor: maakt van elke groep een foto (voor/bedden, voor/voer, ...) en gaat vanzelf naar de volgende.
const series = query.get('reeks');
if (series) {
  const names = Object.keys(GROUPS), at = names.indexOf(groupName);
  void foto(`${series}/${groupName}`).then(() => {
    if (at + 1 >= names.length) return void (document.title = 'klaar');
    const next = new URLSearchParams(location.search);
    next.set('groep', names[at + 1]);
    location.search = `?${next}`;
  });
}

// De knoppen bovenaan: van groep wisselen.
const bar = document.getElementById('balk')!;
for (const name of Object.keys(GROUPS)) {
  const a = document.createElement('a');
  const next = new URLSearchParams(location.search);
  next.set('groep', name);
  next.delete('alleen');
  a.href = `?${next}`;
  a.textContent = name;
  if (name === groupName) a.className = 'aan';
  bar.append(a);
}
// en een knop om het nacht (en weer dag) te laten worden: dan gaat het personeel van het restaurant naar huis
{
  const a = document.createElement('a');
  a.id = 'dagnacht';
  a.href = '#';
  a.textContent = night ? 'dag' : 'nacht';
  a.addEventListener('click', e => {
    e.preventDefault();
    setNightOn(!nightOn);
  });
  bar.append(a);
}
