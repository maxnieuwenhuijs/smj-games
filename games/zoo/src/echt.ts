// Het echte dier: echte foto's (en soms een kort filmpje) van elke diersoort, om te bekijken in een kaart. De beelden
// komen van Wikimedia Commons, met een vrije licentie; bij elk beeld staat wie het gemaakt heeft (zie tools/echt).
import { t } from '@smj/shared';
import { hush, isMuted } from './audio';
import { icon } from './icons';
import './echt.css';

/** Eén foto of filmpje, met wie het gemaakt heeft en onder welke licentie (verplicht om erbij te zetten). */
export interface RealShot {
  src: string;
  by: string;
  license: string;
  /** De pagina van het beeld op Wikimedia Commons. */
  url: string;
}
export interface RealFilm extends RealShot {
  /** Een stilstaand beeld uit het filmpje, voor het filmpje begint. */
  poster: string;
}
export interface RealAnimal {
  photos: RealShot[];
  film?: RealFilm;
  /** Een klein vierkant plaatje voor het dierenboek. */
  thumb: string;
}

const BASE = './echt/';
let list: Promise<Record<string, RealAnimal>> | null = null;

/** De lijst met alle echte beelden (één keer opgehaald; lukt dat niet, dan de volgende keer opnieuw proberen). */
export function realAnimals(): Promise<Record<string, RealAnimal>> {
  list ??= fetch(`${BASE}echt.json`)
    .then(res => (res.ok ? (res.json() as Promise<Record<string, RealAnimal>>) : Promise.reject(new Error(String(res.status)))))
    .catch(() => {
      list = null;
      return {};
    });
  return list;
}

export const realSrc = (path: string): string => BASE + path;

/** Zo heet de licentie in de kaart: zonder 'Public domain' te vertalen staat er gewoon wat er staat. */
const credit = (shot: RealShot, film: boolean): string =>
  `${t(film ? 'real.filmBy' : 'real.photoBy')} ${shot.by || t('real.unknown')}, ${shot.license}, Wikimedia Commons`;

/**
 * De kaart met het echte dier: een grote foto (met pijlen en vegen naar de volgende), bolletjes eronder, en als er
 * een filmpje is een knop om dat te bekijken (heeft het geluid, dan staat de rest van het park zachter). Onder het beeld in
 * kleine letters wie het gemaakt heeft. `text`: een weetje erbij, als dat er is. `kind`: de precieze soort op de beelden.
 */
export function realCard(title: string, real: RealAnimal, text = '', kind = ''): HTMLElement {
  const card = document.createElement('div');
  card.className = 'card real';
  card.innerHTML =
    '<div class="big"></div><div class="kind"></div>' +
    '<div class="frame"><div class="blur"></div><img alt=""><video playsinline preload="none" hidden></video>' +
    `<button class="nav prev" type="button">${icon('next')}</button><button class="nav next" type="button">${icon('next')}</button>` +
    `<button class="bigplay" type="button" hidden>${icon('play')}</button></div>` +
    '<div class="dots"></div><div class="say"></div><div class="modes"></div><div class="credit"><a target="_blank" rel="noopener noreferrer"></a></div>';
  card.querySelector('.big')!.textContent = title;
  // de precieze soort op de foto's (een haai is hier de witte haai)
  const kindLine = card.querySelector<HTMLElement>('.kind')!;
  kindLine.textContent = kind;
  kindLine.hidden = !kind;
  const say = card.querySelector<HTMLElement>('.say')!;
  say.textContent = text;
  say.hidden = !text;
  const frame = card.querySelector<HTMLElement>('.frame')!;
  const blur = card.querySelector<HTMLElement>('.blur')!;
  const img = card.querySelector('img')!;
  const video = card.querySelector('video')!;
  const big = card.querySelector<HTMLButtonElement>('.bigplay')!;
  const dots = card.querySelector<HTMLElement>('.dots')!;
  const link = card.querySelector('a')!;
  const navs = card.querySelectorAll<HTMLButtonElement>('.nav');
  img.alt = title;
  dots.innerHTML = real.photos.map(() => '<i></i>').join('');

  let at = 0;
  let film = false;
  const show = (i: number): void => {
    film = false;
    at = (i + real.photos.length) % real.photos.length;
    const shot = real.photos[at];
    video.pause();
    video.hidden = true;
    big.hidden = true;
    img.hidden = false;
    img.src = realSrc(shot.src);
    blur.style.backgroundImage = `url("${realSrc(shot.src)}")`;
    dots.querySelectorAll('i').forEach((d, n) => d.classList.toggle('on', n === at));
    dots.hidden = real.photos.length < 2;
    navs.forEach(b => (b.hidden = real.photos.length < 2));
    link.textContent = credit(shot, false);
    link.href = shot.url;
    modes.forEach(b => b.classList.toggle('on', b.dataset.m === 'photo'));
  };
  const watch = (): void => {
    const f = real.film;
    if (!f) return;
    film = true;
    img.hidden = true;
    navs.forEach(b => (b.hidden = true));
    dots.hidden = true;
    blur.style.backgroundImage = `url("${realSrc(f.poster)}")`;
    video.hidden = false;
    if (!video.src) {
      video.poster = realSrc(f.poster);
      video.src = realSrc(f.src);
    }
    video.muted = isMuted();
    video.currentTime = 0;
    void video.play().catch(() => (big.hidden = false));
    big.hidden = true;
    link.textContent = credit(f, true);
    link.href = f.url;
    modes.forEach(b => b.classList.toggle('on', b.dataset.m === 'film'));
  };

  // de knoppen Foto's en Filmpje (alleen als er een filmpje is)
  const modesBox = card.querySelector<HTMLElement>('.modes')!;
  if (real.film) {
    for (const [m, ic, key] of [['photo', 'photo', 'real.photos'], ['film', 'play', 'real.film']] as const) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tool small';
      b.dataset.m = m;
      b.innerHTML = `${icon(ic)}<b></b>`;
      b.querySelector('b')!.textContent = t(key);
      b.addEventListener('click', () => (m === 'film' ? watch() : show(at)));
      modesBox.append(b);
    }
  }
  const modes = [...modesBox.querySelectorAll<HTMLElement>('button')];

  navs[0].addEventListener('click', () => show(at - 1));
  navs[1].addEventListener('click', () => show(at + 1));
  // vegen met je vinger naar de volgende of de vorige foto
  let down: { x: number; y: number } | null = null;
  frame.addEventListener('pointerdown', e => (down = { x: e.clientX, y: e.clientY }));
  frame.addEventListener('pointerup', e => {
    const d = down;
    down = null;
    if (!d || film) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - d.y)) show(at + (dx < 0 ? 1 : -1));
  });
  // een tik op het filmpje: stil zetten of verder spelen; aan het eind de grote knop om opnieuw te kijken
  video.addEventListener('click', () => (video.paused ? void video.play() : video.pause()));
  video.addEventListener('pause', () => (big.hidden = !film));
  video.addEventListener('play', () => (big.hidden = true));
  big.addEventListener('click', () => {
    if (video.ended) video.currentTime = 0;
    void video.play();
  });
  // zolang het filmpje speelt, staat de rest van het park zachter; gaat de kaart dicht, dan stopt het filmpje
  const tick = window.setInterval(() => {
    const open = card.isConnected && !card.closest<HTMLElement>('#overlay')?.hidden;
    if (!open) {
      video.pause();
      window.clearInterval(tick);
      return;
    }
    // staat het geluid van het spel uit, dan is het filmpje ook stil
    video.muted = isMuted();
    if (film && !video.paused) hush(0.6);
  }, 250);

  show(0);
  return card;
}

/** Eén dier in het dierenboek. `seen`: je hebt het in je park gehad, dan zie je de foto en kun je hem openen. */
export interface BookEntry {
  id: string;
  name: string;
  seen: boolean;
  /** Het plaatje van de diersoort uit het spel (voor dieren zonder echte foto, en grijs voor wie je nog niet hebt). */
  pic: string;
}

/**
 * Het dierenboek: alle diersoorten per wereld. Dieren die je al in je park gehad hebt, staan er met een echte foto in
 * en gaan met een tik open (zie realCard); de rest staat er als grijs silhouet in (raad maar wie het is), tot je ze hebt.
 */
export function realBook(title: string, count: string, groups: { title: string; entries: BookEntry[] }[], real: Record<string, RealAnimal>, pick: (id: string) => void): HTMLElement {
  const card = document.createElement('div');
  card.className = 'card realbook';
  card.innerHTML = '<div class="big"></div><div class="count"></div><div class="pages"></div>';
  card.querySelector('.big')!.textContent = title;
  card.querySelector('.count')!.textContent = count;
  const pages = card.querySelector<HTMLElement>('.pages')!;
  for (const g of groups) {
    const head = document.createElement('div');
    head.className = 'world';
    head.textContent = g.title;
    const grid = document.createElement('div');
    grid.className = 'grid';
    for (const e of g.entries) {
      const r = real[e.id];
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `page${e.seen ? ' seen' : ''}`;
      tile.dataset.id = e.id;
      tile.innerHTML = e.seen && r ? `<img alt="" loading="lazy"><b></b>` : `<span class="pic">${e.pic}</span><b></b>`;
      // alleen de echte foto (het plaatje uit het spel in .pic is ook een img)
      const img = e.seen ? tile.querySelector<HTMLImageElement>(':scope > img') : null;
      if (img && r) {
        img.src = realSrc(r.thumb);
        img.alt = e.name;
      }
      tile.querySelector('b')!.textContent = e.seen ? e.name : '';
      tile.disabled = !e.seen || !r;
      tile.addEventListener('click', () => pick(e.id));
      grid.append(tile);
    }
    pages.append(head, grid);
  }
  return card;
}
