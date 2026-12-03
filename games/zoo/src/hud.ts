// De knoppen, balken, menu's en het praatvenster bovenop het spelbeeld. Alles is gewone HTML.
import { t } from '@smj/shared';
import { isMuted, setMuted, sfx, type Voice } from './audio';
import { portrait, type FigureId, type Mood, type Mouth } from './figures';
import { icon } from './icons';

/** Vijf sterren op een rij: de eerste `n` goud, de rest grijs. */
const starRow = (n: number): string => [1, 2, 3, 4, 5].map(i => icon(i <= n ? 'star' : 'star_empty')).join('');

/** Een knop: `icon` is kant-en-klare HTML (een plaatje uit icons.ts). */
export interface ToolOption {
  id: string;
  icon: string;
  label: string;
  /** Extra kleur, bijvoorbeeld blauw voor jongen en roze voor meisje. */
  tone?: 'boy' | 'girl';
  /** Prijs in munten, en of je die nu kunt betalen. */
  price?: number;
  cant?: boolean;
  /** De prijs is loon per uur, niet eenmalig. */
  per?: boolean;
  /** Net vrijgespeeld: er staat een sterretje op tot je het gekozen hebt. */
  fresh?: boolean;
  /** Een dier in je park vraagt hierom: er staat een hartje op. */
  wanted?: boolean;
  /** Geen knop maar een kopje in de rij (bijvoorbeeld de wereld waar de dieren erna bij horen). */
  divider?: boolean;
  /** Munten die je ervoor terugkrijgt. */
  gain?: number;
  /** In een menu: deze keuze staat aan. */
  on?: boolean;
}
export interface ToolDef extends ToolOption {
  /** Het groepje in de balk waar de knop bij hoort; knoppen van één groep staan samen in een gekleurd vak. */
  group?: string;
  /** Rijen met keuzes die boven de knop verschijnen als hij aan staat. */
  rows?: { key: string; active: string; options: ToolOption[] }[];
}
export interface GoalView {
  icon: string;
  label: string;
  n: number;
  who: FigureId;
  /** Een dier van een eerder level dat terug moet: die regel valt op, want zonder kun je niet verder. */
  back?: boolean;
  /** Een regel voor nog zoveel andere dingen: dan staat er '+zoveel' in plaats van een balkje. */
  more?: number;
}

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, html = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = cls;
  node.innerHTML = html;
  return node;
}

function button(opt: ToolOption, cls: string): HTMLButtonElement {
  const price = opt.gain ? `<i class="price gain">+${opt.gain}</i>` : opt.price ? `<i class="price${opt.cant ? ' cant' : ''}">${opt.price}${opt.per ? t('per.hour') : ''}</i>` : '';
  const b = el('button', `tool ${cls} ${opt.tone ?? ''}`, `${opt.icon}<b>${opt.label}</b>${price}${opt.fresh ? `<i class="new">${icon('star')}</i>` : ''}${opt.wanted ? `<i class="want">${icon('heart')}</i>` : ''}`);
  b.dataset.id = opt.id;
  if (opt.price) b.dataset.price = String(opt.price);
  return b;
}

/**
 * Het personeel in het overzicht van je park (een tik op de poort): hoeveel mensen er in dienst zijn en wat ze per
 * uur kosten, en per werker wat hij doet, met knoppen om hem een karretje te geven of naar huis te sturen.
 */
export interface StaffView {
  title: string;
  /** Kant-en-klaar stukje rechts in de kop: hoeveel in dienst, en het loon per uur (alleen cijfers en plaatjes). */
  summary: string;
  /** Als er nog niemand is. */
  empty: string;
  rows: {
    icon: string;
    label: string;
    note: string;
    /** Uitleg bij een tik op het plaatje: het beeld gaat naar de werker toe. */
    where: string;
    tap: () => void;
    buttons: (ToolOption & { tap: () => void })[];
  }[];
}

export class Hud {
  private toolbar = $('toolbar');
  private options = $('options');
  private goals = $('goals');
  private layer = $('bubbles');
  private menu = $('menu');
  private overlay = $('overlay');
  private speech = $('speech');
  /** Wat er gebeurt als je op de melding tikt (naast dichtgaan): naar de plek gaan waar hij over gaat. */
  private speechTap: (() => void) | null = null;
  private wallet = $('wallet');
  private walletKey = '';
  private canvasHost = $('app');
  private goalRows: { fill: HTMLElement; count: HTMLElement; row: HTMLElement; n: number; more?: boolean }[] = [];
  private mouthTimer = 0;
  private voice: Voice | null = null;
  /** De laatste meldingen, de nieuwste eerst: terug te lezen in het venster onder de knop met het praatwolkje. */
  private log: { who: FigureId; mood: Mood; text: string; tap: (() => void) | null; again: (() => Voice | null) | null; at: number }[] = [];
  /** Hoeveel meldingen er zijn bijgekomen sinds het venster voor het laatst open was. */
  private unread = 0;
  private inboxBtn = el('button', 'tool small', `${icon('inbox')}<i class="count" hidden></i>`);
  private inbox = el('div', '');

  private need = el('div', '');
  private needKey = '';
  /** Het kaartje van een evenement (een gast vraagt om hulp). */
  private offer = el('div', '');
  /** Het handje dat wijst waar je kunt tikken. */
  private hand = el('div', '', `<i class="ring"></i><span class="arm">${icon('hand')}</span>`);
  /** Wat er gebeurt als je naast de kaart tikt. */
  private overlayTap: (() => void) | null = null;

  constructor(private on: { tool(id: string, row?: string, option?: string): void; home(): void; goal(index: number): void; need(index: number): void; turn(dir: 1 | -1): void; spin(): void; walk(): void }) {
    this.need.id = 'needs';
    this.need.hidden = true;
    this.need.setAttribute('aria-label', t('need'));
    // links in het midden van het scherm, los van de knoppenbalk
    document.getElementById('ui')!.append(this.need);
    this.offer.id = 'offer';
    this.offer.hidden = true;
    document.getElementById('ui')!.append(this.offer);
    // het handje ligt boven de knoppen, maar onder een kaart
    this.hand.id = 'pointer';
    this.hand.hidden = true;
    this.overlay.before(this.hand);
    this.overlay.addEventListener('click', e => {
      if (e.target === this.overlay) this.overlayTap?.();
    });
    const home = $('home');
    home.innerHTML = icon('home');
    home.setAttribute('aria-label', t('home'));
    home.addEventListener('click', () => this.on.home());
    this.speech.querySelector('.goto')!.innerHTML = icon('goto');
    this.speech.addEventListener('click', () => {
      // eerst dicht, dan pas erheen: de melding zelf zit anders in de weg
      const go = this.speechTap;
      this.hush();
      go?.();
    });
    // de meldingen terugzien: een knop met een praatwolkje rechtsboven, met een venster eronder
    this.inboxBtn.id = 'inbox';
    this.inboxBtn.setAttribute('aria-label', t('inbox'));
    this.inboxBtn.title = t('inbox');
    this.inboxBtn.addEventListener('click', () => (this.inbox.hidden ? this.openInbox() : this.closeInbox()));
    this.inbox.id = 'inboxpanel';
    this.inbox.hidden = true;
    document.getElementById('ui')!.append(this.inboxBtn, this.inbox);
    // ergens anders tikken doet het venster dicht
    document.addEventListener('pointerdown', e => {
      const at = e.target as Node;
      if (!this.inbox.hidden && !this.inbox.contains(at) && !this.inboxBtn.contains(at)) this.closeInbox();
    }, true);
    // twee pijlen rechtsboven: het beeld een kwartslag naar links of naar rechts draaien
    for (const dir of [-1, 1] as const) {
      const b = el('button', 'tool small', icon('camturn'));
      b.id = dir < 0 ? 'turnL' : 'turnR';
      b.setAttribute('aria-label', t(dir < 0 ? 'turn.left' : 'turn.right'));
      b.addEventListener('click', () => this.on.turn(dir));
      document.getElementById('ui')!.append(b);
    }
    // de loopstand: onder de draaipijlen een knop met een lopend kindje (zie walkmode.ts)
    this.walkBtn.id = 'walk';
    this.walkBtn.hidden = true;
    this.walkBtn.addEventListener('click', () => this.on.walk());
    document.getElementById('ui')!.append(this.walkBtn);
    // de draaiknop: staat er alleen als je iets gaat neerzetten wat je kunt draaien
    this.spinBtn.id = 'spin';
    this.spinBtn.hidden = true;
    this.spinBtn.setAttribute('aria-label', t('spin'));
    this.spinBtn.addEventListener('click', () => this.on.spin());
    document.getElementById('ui')!.append(this.spinBtn);
    this.pick.id = 'pick';
    this.pick.hidden = true;
    document.getElementById('ui')!.append(this.pick);
    // schuift de keuzerij of verandert het scherm, dan schuift de draaiknop mee
    this.options.addEventListener('scroll', () => this.placeSpin(), true);
    addEventListener('resize', () => this.placeSpin());
    const sound = $('sound');
    const showSound = (): void => {
      sound.innerHTML = icon(isMuted() ? 'sound_off' : 'sound_on');
    };
    sound.setAttribute('aria-label', t('sound'));
    sound.addEventListener('click', () => {
      setMuted(!isMuted());
      if (isMuted()) this.hush();
      showSound();
    });
    showSound();
    // elke knop geeft een tikje; de knoppen onderin (kiezen wat je gaat neerzetten) een eigen, heel klein klikje
    document.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest?.('button');
      if (!b) return;
      // (alleen de eerste klik van het geluid: het is een klik-klak)
      if (b.closest('#toolbar')) return sfx('ui.click', { volume: 0.4, every: 0.03, from: 0.04, cut: 0.075 });
      // het ding zelf gekozen: nu kun je het neerzetten, en dat klinkt net iets hoger
      if (b.closest('#options')) return sfx('ui.click', { volume: 0.45, rate: 1.25, every: 0.03, from: 0.04, cut: 0.075 });
      sfx('tap', { volume: 0.7 });
    }, true);
  }

  // ------------------------------------------------------------ knoppen
  /**
   * Dieren die hulp nodig hebben: per diersoort één knop met dat dier en wat het mist, onder elkaar links in het
   * midden van het scherm. Er passen er vijf in beeld; zijn het er meer, dan kun je in het lijstje scrollen. Een tik
   * brengt je naar dat dier.
   */
  setNeeds(needs: { icon: string; badge: string }[]): void {
    const key = needs.map(n => `${n.icon}|${n.badge}`).join('/');
    if (key === this.needKey) return;
    this.needKey = key;
    this.need.hidden = !needs.length;
    const top = this.need.scrollTop;
    this.need.replaceChildren();
    needs.forEach((n, i) => {
      const b = el('button', 'tool small', `${n.icon}<i class="what">${n.badge}</i>`);
      b.addEventListener('click', () => this.on.need(i));
      this.need.append(b);
    });
    this.need.scrollTop = top;
  }

  /** Een kaart met uitleg in stappen (plaatje en zin per stap) en een knop om verder te gaan. */
  /**
   * Het kaartje van een evenement: een plaatje, een paar woorden en een groene speelknop. Tik je erop, dan gebeurt
   * `onYes` (het puzzeltje begint); met het rode kruisje doe je het weg. Zonder `onYes` is het alleen een
   * briefje met een opdracht (bijvoorbeeld: tik op het verblijf van dit dier), dat je wel kunt wegklikken.
   */
  showOffer(picture: string, label: string, onYes: (() => void) | null, onNo: () => void): void {
    const go = el('button', onYes ? 'go' : 'go still', `<span class="pic">${picture}</span><span class="label">${label}</span>${onYes ? `<span class="play">${icon('play')}</span>` : ''}`);
    go.type = 'button';
    if (onYes) go.addEventListener('click', onYes);
    const no = el('button', 'no', '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 10 L38 38 M38 10 L10 38" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>');
    no.type = 'button';
    no.setAttribute('aria-label', t('event.no'));
    no.addEventListener('click', onNo);
    this.offer.replaceChildren(go, no);
    this.offer.hidden = false;
  }

  hideOffer(): void {
    this.offer.hidden = true;
    this.offer.replaceChildren();
  }

  showGuide(title: string, steps: { icon: string; text: string }[], ok: string): void {
    this.overlayTap = null;
    this.overlay.replaceChildren();
    const card = el('div', 'card guide');
    const head = el('div', 'big');
    head.textContent = title;
    card.append(head);
    steps.forEach((step, i) => {
      const row = el('div', 'step', `<i class="nr">${i + 1}</i>${step.icon}<span></span>`);
      row.querySelector('span')!.textContent = step.text;
      card.append(row);
    });
    const go = el('button', 'tool go', `${icon('check')}<b></b>`);
    go.querySelector('b')!.textContent = ok;
    go.addEventListener('click', () => {
      this.overlay.hidden = true;
    });
    card.append(go);
    this.overlay.append(card);
    this.overlay.hidden = false;
  }

  private spinBtn = el('button', 'tool small', `${icon('turn')}<b>${t('spin')}</b>`);
  private walkBtn = el('button', 'tool small');
  private walkKey = '';

  /**
   * De knop van de loopstand: `show` of hij er staat, `on` of je nu rondloopt. Rondlopen laat het lopende kindje zien,
   * en terwijl je loopt staat er de camera met een pijl omhoog: terug naar boven.
   */
  setWalk(show: boolean, on: boolean): void {
    const key = `${show}/${on}`;
    if (key === this.walkKey) return;
    this.walkKey = key;
    this.walkBtn.hidden = !show;
    this.walkBtn.innerHTML = icon(on ? 'flyup' : 'walk');
    this.walkBtn.classList.toggle('on', on);
    this.walkBtn.setAttribute('aria-label', t(on ? 'walk.back' : 'walk'));
    // tijdens het lopen verstopt style.css de knoppenbalk, de menu's en de draaipijlen
    document.getElementById('ui')!.classList.toggle('walking', on);
  }
  /** Een paar keuzeknoppen die boven het gekozen ding hangen, net als de draaiknop (bij een hek: hok slepen of los). */
  private pick = el('div', '');
  private pickAt = '';

  /**
   * Keuzeknoppen boven het gekozen ding in de balk tonen (`anchor`: die keuze), of weghalen (`options` leeg).
   * Een tik op een knop geeft zijn id door aan `choose`.
   */
  setPick(options: { id: string; icon: string; label: string; on: boolean }[] | null, anchor = '', choose: (id: string) => void = () => undefined): void {
    this.pick.replaceChildren();
    this.pick.hidden = !options?.length;
    this.pickAt = anchor;
    for (const o of options ?? []) {
      const b = el('button', `tool small${o.on ? ' on' : ''}`, `${o.icon}<b>${o.label}</b>`);
      b.type = 'button';
      b.addEventListener('click', () => choose(o.id));
      this.pick.append(b);
    }
    this.placePick();
  }

  /** Zet de keuzeknoppen recht boven het gekozen ding, boven de bovenste rij. */
  private placePick(): void {
    if (this.pick.hidden) return;
    const at = this.options.querySelector<HTMLElement>(`[data-option="${this.pickAt}"].on`) ?? this.toolbar.querySelector<HTMLElement>('.tool.on');
    if (!at) return;
    const b = this.pick.getBoundingClientRect(), r = at.getBoundingClientRect();
    const tops = [...this.options.querySelectorAll<HTMLElement>('.tool')].map(k => k.getBoundingClientRect()).filter(k => k.width > 0).map(k => k.top);
    const top = tops.length ? Math.min(...tops) : r.top;
    this.pick.style.left = `${Math.max(6, Math.min(innerWidth - b.width - 6, r.left + r.width / 2 - b.width / 2))}px`;
    this.pick.style.top = `${Math.max(6, top - b.height - 10)}px`;
  }
  /** Het strookje boven het gekozen speelgoed: de dieren uit je park die dat ding leuk vinden. */
  private fans = el('div', '');
  private fansAt = '';

  /**
   * Het strookje met dieren boven het gekozen ding in de balk tonen (`html`: hun plaatjes; `anchor`: die keuze) of
   * weghalen (leeg). Het hangt boven de draaiknop, zodat het er niet doorheen staat.
   */
  setFans(html: string, anchor = ''): void {
    if (!this.fans.id) {
      this.fans.id = 'fans';
      document.getElementById('ui')!.append(this.fans);
    }
    this.fans.hidden = !html;
    this.fans.innerHTML = html;
    this.fansAt = anchor;
    this.placeFans();
  }

  /** Zet het strookje recht boven het gekozen ding: boven de draaiknop als die er is, anders boven de bovenste rij. */
  private placeFans(): void {
    if (!this.fans.id || this.fans.hidden) return;
    const at = this.options.querySelector<HTMLElement>(`[data-option="${this.fansAt}"].on`) ?? this.toolbar.querySelector<HTMLElement>('.tool.on');
    if (!at) return;
    const b = this.fans.getBoundingClientRect(), r = at.getBoundingClientRect();
    const tops = [...this.options.querySelectorAll<HTMLElement>('.tool')].map(k => k.getBoundingClientRect()).filter(k => k.width > 0).map(k => k.top);
    let top = tops.length ? Math.min(...tops) : r.top;
    if (!this.spinBtn.hidden) top = Math.min(top, this.spinBtn.getBoundingClientRect().top);
    this.fans.style.left = `${Math.max(6, Math.min(innerWidth - b.width - 6, r.left + r.width / 2 - b.width / 2))}px`;
    this.fans.style.top = `${Math.max(6, top - b.height - 8)}px`;
  }

  /** Het ding in de balk onderaan waar de draaiknop boven hangt. */
  private spinAt: HTMLElement | null = null;

  /**
   * De draaiknop tonen of verbergen. Hij hangt in de balk onderaan, recht boven het ding dat je gekozen hebt
   * (`anchor`: die keuze; zonder keuzerij boven de knop zelf). `quarters`: hoe vaak er al gedraaid is, zodat het
   * pijltje mee draait.
   */
  setSpin(show: boolean, quarters = 0, anchor = ''): void {
    this.spinBtn.hidden = !show;
    this.spinBtn.style.setProperty('--q', String(quarters));
    this.spinAt = show ? (anchor && this.options.querySelector<HTMLElement>(`[data-option="${anchor}"].on`)) || this.toolbar.querySelector<HTMLElement>('.tool.on') : null;
    this.placeSpin();
  }

  /**
   * Zet de draaiknop op zijn plek. Zijn er keuzerijen, dan staat hij in de bovenste rij, links naast de eerste
   * knop (of rechts naast de laatste als daar geen plek is): zo hoort hij bij de balk en zweeft hij niet los boven
   * het park. Zonder keuzerijen staat hij recht boven de gekozen knop.
   */
  private placeSpin(): void {
    this.placePick();
    const at = this.spinAt;
    if (!at || !at.isConnected || this.spinBtn.hidden) return this.placeFans();
    const b = this.spinBtn.getBoundingClientRect();
    const boxes = [...this.options.querySelectorAll<HTMLElement>('.tool')].map(k => k.getBoundingClientRect()).filter(k => k.width > 0);
    if (boxes.length) {
      // de knop Draai staat helemaal bovenaan: boven de bovenste rij, links, recht boven de eerste knop van die rij.
      // Zo is de volgorde van onder naar boven steeds: de grote knop, de groep, de dingen zelf, en dan draaien.
      const top = Math.min(...boxes.map(k => k.top)), row = boxes.filter(k => k.top < top + 8);
      // recht boven het gekozen ding in die rij (staat het gekozen ding niet in de bovenste rij, dan boven het midden)
      const r = at.getBoundingClientRect(), chosen = r.width > 0 && r.top < top + 8;
      const mid = chosen ? r.left + r.width / 2 : (Math.min(...row.map(k => k.left)) + Math.max(...row.map(k => k.right))) / 2;
      this.spinBtn.style.left = `${Math.max(6, Math.min(innerWidth - b.width - 6, mid - b.width / 2))}px`;
      this.spinBtn.style.top = `${Math.max(6, top - b.height - 10)}px`;
      return this.placeFans();
    }
    const r = at.getBoundingClientRect();
    this.spinBtn.style.left = `${Math.max(6, Math.min(innerWidth - b.width - 6, r.left + r.width / 2 - b.width / 2))}px`;
    this.spinBtn.style.top = `${r.top - b.height - 12}px`;
    this.placeFans();
  }

  /** `open`: de knop waarvan de keuzerij open blijft staan terwijl het handje aan staat (net iets neergezet). */
  setTools(defs: ToolDef[], active: string, hint: string | null, open: string | null = null): void {
    document.getElementById('ui')!.dataset.tool = active;
    // waar de rijen stonden (bij veel dieren scrol je opzij): dat blijft zo als de rij opnieuw wordt opgebouwd
    const scrolled = new Map([...this.options.children].map(row => [(row as HTMLElement).dataset.sig, row.scrollLeft]));
    this.toolbar.replaceChildren();
    this.options.replaceChildren();
    // hoe meer knoppen, hoe smaller ze worden, zodat alles naast elkaar past
    this.toolbar.classList.toggle('some', defs.length >= 8);
    this.toolbar.classList.toggle('many', defs.length >= 10);
    this.toolbar.classList.toggle('full', defs.length >= 12);
    let box: HTMLElement | null = null;
    for (const def of defs) {
      const b = button(def, '');
      b.dataset.tool = def.id;
      b.classList.toggle('on', def.id === active);
      b.classList.toggle('open', def.id === open);
      b.classList.toggle('hint', def.id === hint && def.id !== active);
      b.addEventListener('click', () => this.on.tool(def.id));
      // een nieuw vak zodra de groep wisselt
      if (!box || box.dataset.group !== (def.group ?? '')) {
        box = el('div', 'grp');
        box.dataset.group = def.group ?? '';
        this.toolbar.append(box);
      }
      box.append(b);
      if (def.id !== (open ?? active)) continue;
      for (const row of def.rows ?? []) {
        const line = el('div', 'row');
        line.dataset.sig = `${def.id}/${row.key}/${row.options.map(o => o.id).join(',')}`;
        for (const opt of row.options) {
          if (opt.divider) {
            line.append(el('div', 'sep', `${opt.icon}<b>${opt.label}</b>`));
            continue;
          }
          const o = button(opt, 'small');
          o.dataset.option = opt.id;
          o.classList.toggle(def.id === active ? 'on' : 'last', opt.id === row.active);
          o.addEventListener('click', () => this.on.tool(def.id, row.key, opt.id));
          line.append(o);
        }
        this.options.append(line);
        // veel knoppen (of past de rij niet op het scherm): twee rijen onder elkaar in plaats van één lange
        const n = line.children.length;
        if (n >= 12 || (n >= 6 && line.scrollWidth > line.clientWidth + 2)) {
          line.classList.add('two');
          line.style.setProperty('--cols', String(Math.ceil(n / 2)));
        }
      }
    }
    // dezelfde rij als net: weer op dezelfde plek; een nieuwe rij: de gekozen knop in beeld
    [...this.options.children].forEach(row => {
      const was = scrolled.get((row as HTMLElement).dataset.sig);
      if (was !== undefined) row.scrollLeft = was;
      else (row.querySelector('.tool.on, .tool.last') as HTMLElement | null)?.scrollIntoView({ inline: 'center', block: 'nearest' });
    });
  }

  /** Kleurt de prijskaartjes: grijs als er niet genoeg munten zijn. De knoppen zelf blijven staan. */
  setAfford(coins: number): void {
    for (const b of document.querySelectorAll<HTMLElement>('#bottom [data-price]'))
      b.querySelector('.price')?.classList.toggle('cant', Number(b.dataset.price) > coins);
  }

  setCursor(css: string): void {
    this.canvasHost.style.cursor = css;
  }

  /** De kas (munten) en het aantal gasten in het park. */
  /** `sky`: zon of maan naast het uur (vanaf het level waarin het ook nacht wordt); anders een klokje. */
  /** `extra`: kant-en-klaar plaatje (het seizoen, het weer) dat als laatste vakje onder het uur komt. */
  /** `worn`: in de loopstand de hoed en de schmink van de loper (zie walkhand.ts), naast de munten. */
  setWallet(coins: number, cap: number, guests: number | null, hour: number | string | null = null, sky: 'sun' | 'moon' | null = null, extra = '', worn = ''): void {
    const key = `${coins}/${cap}/${guests}/${hour}/${sky}/${extra}/${worn}`;
    if (key === this.walletKey) return;
    this.walletKey = key;
    // twee rijen: bovenaan de sterren naast de munten, daaronder de tijd naast het aantal gasten
    this.wallet.innerHTML =
      `<div class="wrow">${worn ? `<span class="pill worn">${worn}</span>` : ''}<span class="pill${coins >= cap ? ' full' : ''}" title="${t('wallet.coins')}">${icon('coin')}<b>${coins}</b></span></div>` +
      `<div class="wrow">` +
      (hour === null ? '' : `<span class="pill" title="${t('wallet.hour')}">${icon(sky ?? 'clock')}<b>${hour}</b></span>`) +
      (guests === null ? '' : `<span class="pill" title="${t('wallet.guests')}">${icon('guest')}<b>${guests}</b></span>`) +
      `</div>` +
      (extra ? `<span class="pill extra">${extra}</span>` : '');
    this.walletGuests = guests !== null;
    this.placeStars();
  }

  // ------------------------------------------------------------ doelen
  setGoals(levelNumber: number | null, goals: GoalView[], world = ''): void {
    this.goals.replaceChildren();
    this.goalRows = [];
    const head = el('div', 'level', levelNumber === null ? icon('trophy') : `${icon('star')}<b>${levelNumber}</b>`);
    const where = el('span', 'world');
    where.textContent = world;
    head.append(where);
    this.goals.append(head);
    goals.forEach((g, i) => {
      const row = el('button', g.back ? 'goal back' : 'goal');
      row.title = g.label;
      row.setAttribute('aria-label', g.label);
      row.addEventListener('click', () => this.on.goal(i));
      const fill = el('div', 'fill');
      const bar = el('div', 'bar');
      bar.append(fill);
      const count = el('div', 'count', g.more ? `+${g.more}` : `0/${g.n}`);
      if (g.more) row.classList.add('more');
      row.append(el('div', 'who', portrait(g.who)), el('div', 'what', g.icon), bar, count);
      this.goals.append(row);
      this.goalRows.push({ fill, count, row, n: g.n, more: !!g.more });
    });
  }

  updateGoals(values: number[]): void {
    this.goalRows.forEach((r, i) => {
      if (r.more) return;
      const v = values[i] ?? 0;
      r.fill.style.width = `${(v / r.n) * 100}%`;
      r.count.textContent = `${v}/${r.n}`;
      r.row.classList.toggle('done', v >= r.n);
    });
  }

  // ------------------------------------------------------------ in het park
  makeBubble(): HTMLElement {
    const b = el('div', 'bubble');
    b.hidden = true;
    this.layer.append(b);
    return b;
  }

  /** Bordje boven een verblijf dat even dicht is. De naam van een verblijf zie je pas als je erop tikt. */
  /** Een bordje boven iets wat niet aan het pad staat: gasten kunnen er niet bij. */
  makeNoPath(): HTMLElement {
    const b = el('div', 'bubble nopath', `${icon('path')}${icon('cross', 'badge')}`);
    b.hidden = true;
    this.layer.append(b);
    return b;
  }

  /**
   * Een rond bordje met een plaatje (vieze stal, jarig, kind kwijt). Het spel zet het zelf op zijn plek met
   * `style.transform`. Met de klas `tap` erbij kun je erop tikken.
   */
  makeBadge(html: string, cls = ''): HTMLElement {
    const b = el('div', `bubble badge ${cls}`, html);
    b.hidden = true;
    this.layer.append(b);
    return b;
  }

  /** Een grote ring om iets wat je kunt vangen (een ballon die wegvliegt): groot genoeg voor een klein vingertje. */
  makeCatch(tap: () => void): HTMLElement {
    const b = el('div', 'catchring');
    b.hidden = true;
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      tap();
    });
    this.layer.append(b);
    return b;
  }

  /** Het prijskaartje boven een strook grond die te koop is; een tik erop opent het koopmenu. */
  makeForSale(price: number, tap: () => void): HTMLElement {
    const b = el('div', 'bubble forsale', `${icon('land')}<b>${price}</b>${icon('coin')}`);
    b.hidden = true;
    b.addEventListener('click', tap);
    this.layer.append(b);
    return b;
  }

  makeSign(text: string): HTMLElement {
    const b = el('div', 'penname closed', `${icon('pen')}<b></b>`);
    b.querySelector('b')!.textContent = text;
    b.hidden = true;
    this.layer.append(b);
    return b;
  }

  /** Plaatje of woord dat even omhoog zweeft. */
  float(html: string, x: number, y: number, cls = '', ms = 1200): void {
    const f = el('div', `float ${cls}`, html);
    f.style.left = `${x}px`;
    f.style.top = `${y}px`;
    this.layer.append(f);
    setTimeout(() => f.remove(), ms);
  }

  // ------------------------------------------------------------ het wijzende handje
  get pointing(): boolean {
    return !this.hand.hidden;
  }

  /** Het handje wijst met zijn vingertop naar dit punt op het scherm en tikt rustig, tot `hidePointer`. */
  pointAt(x: number, y: number): void {
    // onderin komt het handje van boven, helemaal rechts leunt het naar links: zo blijft het in beeld
    this.hand.classList.toggle('down', y > innerHeight - 190);
    this.hand.classList.toggle('left', x > innerWidth - 70);
    this.hand.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    this.hand.hidden = false;
  }

  /** Het handje wijst naar een knop in de balk, of naar een keuze in de rij erboven als die er staat. */
  pointAtTool(toolId: string, option?: string): void {
    let target = this.toolbar.querySelector<HTMLElement>(`[data-tool="${CSS.escape(toolId)}"]`);
    if (option) target = this.options.querySelector<HTMLElement>(`[data-option="${CSS.escape(option)}"]`) ?? target;
    const r = target?.getBoundingClientRect();
    if (!r || !r.width) {
      this.hidePointer();
      return;
    }
    // een keuze die buiten beeld geschoven is: het handje blijft aan de rand staan
    const x = Math.max(24, Math.min(innerWidth - 24, r.left + r.width / 2));
    this.pointAt(x, r.top + r.height * 0.55);
  }

  hidePointer(): void {
    this.hand.hidden = true;
  }

  // ------------------------------------------------------------ kaarten
  private openCard(card: HTMLElement, outside: (() => void) | null = null): void {
    this.overlayTap = outside;
    this.overlay.replaceChildren(card);
    this.overlay.hidden = false;
  }

  /** De grote groene knop met een vinkje onderaan een kaart. */
  private okButton(card: HTMLElement, ok: string, then?: () => void): HTMLButtonElement {
    const go = el('button', 'tool go', `${icon('check')}<b></b>`);
    go.querySelector('b')!.textContent = ok;
    go.addEventListener('click', () => {
      if (card.isConnected) this.overlay.hidden = true;
      then?.();
    });
    return go;
  }

  /**
   * Het gastenboek: een prikbord met tekeningen van het dier dat gasten het leukst vonden, met hartjes erbij
   * (hooguit vijf, daarna het getal). Er passen twaalf tekeningen op.
   */
  showBook(title: string, entries: { icon: string; n: number }[], empty: string, ok: string): void {
    const card = el('div', 'card book');
    const head = el('div', 'big');
    head.textContent = title;
    const board = el('div', 'board');
    if (!entries.length) {
      const none = el('div', 'none');
      none.textContent = empty;
      board.append(none);
    }
    const tilt = [-5, 3, -2, 6, -4, 2, 5, -3];
    entries.slice(0, 12).forEach((entry, i) => {
      const n = Math.max(0, Math.floor(entry.n));
      const note = el('div', 'note', `<span class="draw">${entry.icon}</span><span class="likes">${icon('heart').repeat(Math.min(5, n))}${n > 5 ? `<b>${n}</b>` : ''}</span>`);
      note.style.setProperty('--r', `${tilt[i % tilt.length]}deg`);
      note.style.setProperty('--d', `${i * 0.05}s`);
      board.append(note);
    });
    card.append(head, board, this.okButton(card, ok));
    this.openCard(card);
  }

  /**
   * Het overzicht van je park (een tik op de poort): bovenin hoe het gaat (sterren, gasten, blije dieren, munten),
   * daaronder grote knoppen om iets te doen, zoals de optocht. Een knop met `rest` is grijs met een schaduw die
   * rondloopt (nog even wachten); een tik op een knop sluit de kaart en doet het.
   */
  showPark(title: string, stats: { icon: string; text: string; tip: string }[], acts: { icon: string; label: string; rest: number; on: boolean; tap: () => void }[], panels: ParkPanel[], ok: string, staff?: StaffView): void {
    // opnieuw getekend (na wegsturen of een karretje): op dezelfde plek blijven staan
    const keep = this.overlay.hidden ? 0 : (this.overlay.querySelector<HTMLElement>('.card.park')?.scrollTop ?? 0);
    const card = el('div', 'card park');
    const head = el('div', 'big');
    head.textContent = title;
    const row = el('div', 'stats');
    for (const st of stats) {
      const pill = el('span', 'pill', `${st.icon}<b></b>`);
      pill.querySelector('b')!.textContent = st.text;
      pill.title = st.tip;
      row.append(pill);
    }
    card.append(head, row);
    if (acts.length) {
      const deeds = el('div', 'acts');
      for (const act of acts) {
        const b = el('button', `tool act${act.rest > 0 ? ' rest' : ''}${act.on ? ' on' : ''}`, `${act.icon}<b></b><i class="wait"></i>`) as HTMLButtonElement;
        b.type = 'button';
        b.querySelector('b')!.textContent = act.label;
        b.style.setProperty('--rest', act.rest.toFixed(3));
        b.addEventListener('click', () => {
          if (card.isConnected) this.overlay.hidden = true;
          act.tap();
        });
        deeds.append(b);
      }
      card.append(deeds);
    }
    if (staff) card.append(this.staffBox(staff));
    if (panels.length) {
      const grid = el('div', 'panels');
      for (const pn of panels) grid.append(parkPanel(pn));
      card.append(grid);
    }
    card.append(this.okButton(card, ok));
    this.openCard(card, () => (this.overlay.hidden = true));
    card.scrollTop = keep;
  }

  /** Het vak Personeel in het overzicht van je park (zie StaffView). */
  private staffBox(staff: StaffView): HTMLElement {
    const box = el('div', 'staff');
    const head = el('div', 'phead', `${icon('keeper')}<b></b><span class="sum">${staff.summary}</span>`);
    head.querySelector('b')!.textContent = staff.title;
    box.append(head);
    if (!staff.rows.length) {
      const none = el('div', 'none');
      none.textContent = staff.empty;
      box.append(none);
      return box;
    }
    const crew = el('div', 'crew');
    for (const row of staff.rows) {
      const mate = el('div', 'mate');
      const who = el('button', 'who', row.icon) as HTMLButtonElement;
      who.type = 'button';
      who.title = row.where;
      who.addEventListener('click', () => {
        this.overlay.hidden = true;
        row.tap();
      });
      const text = el('div', 'txt', '<b></b><i></i>');
      text.querySelector('b')!.textContent = row.label;
      text.querySelector('i')!.textContent = row.note;
      const does = el('div', 'do');
      for (const opt of row.buttons) {
        const b = button(opt, 'small');
        b.classList.toggle('on', !!opt.on);
        b.addEventListener('click', () => opt.tap());
        does.append(b);
      }
      mate.append(who, text, does);
      crew.append(mate);
    }
    box.append(crew);
    return box;
  }

  /** Wist je dat? Een groot plaatje van het dier, zijn naam, één weetje en een knop om verder te gaan. */
  showFact(pic: string, name: string, text: string, ok: string, onOk?: () => void, peek?: { src: string; tap: () => void }): void {
    const card = el('div', 'card fact');
    card.append(el('div', 'reward', `<span class="pic">${pic}</span><b></b><i class="deco">${icon('sparkle')}</i>`), el('div', 'say'));
    card.querySelector('.reward b')!.textContent = name;
    card.querySelector('.say')!.textContent = text;
    // een echte foto van het dier (zie echt.ts): een tik en je ziet hem groot, met meer foto's en soms een filmpje
    if (peek) {
      const look = el('button', 'peek', `<img alt=""><span class="cam">${icon('photo')}</span>`) as HTMLButtonElement;
      look.type = 'button';
      const img = look.querySelector('img')!;
      img.src = peek.src;
      img.alt = name;
      look.addEventListener('click', () => peek.tap());
      card.append(look);
    }
    card.append(this.okButton(card, ok, onOk));
    this.openCard(card);
  }

  /** Een kaart die ergens anders gemaakt is (zie echt.ts), met de groene knop eronder. Een tik ernaast sluit hem. */
  showCustom(card: HTMLElement, ok: string): void {
    card.append(this.okButton(card, ok));
    this.openCard(card, () => (this.overlay.hidden = true));
  }

  // ------------------------------------------------------------ menu
  get menuOpen(): boolean {
    return !this.menu.hidden;
  }

  showMenu(x: number, y: number, title: string, items: ToolOption[], choose: (id: string) => void, header = '', kind = ''): void {
    this.menu.replaceChildren();
    // `kind`: het soort menu, voor een eigen opmaak (het menu van een dier heeft kleine knoppen)
    this.menu.dataset.kind = kind;
    const head = el('div', 'title');
    head.textContent = title;
    this.menu.append(head);
    if (header) this.menu.append(el('div', 'header', header));
    const row = el('div', 'row');
    for (const item of items) {
      const b = button(item, 'small');
      b.dataset.item = item.id;
      b.classList.toggle('on', !!item.on);
      b.addEventListener('click', () => {
        this.hideMenu();
        choose(item.id);
      });
      row.append(b);
    }
    this.menu.append(row);
    this.menu.hidden = false;
    const w = this.menu.offsetWidth, h = this.menu.offsetHeight;
    this.menu.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, x - w / 2))}px`;
    this.menu.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, y - h - 26))}px`;
  }

  hideMenu(): void {
    this.menu.hidden = true;
  }

  // ------------------------------------------------------------ praten
  get speaking(): boolean {
    return !this.speech.hidden;
  }

  /**
   * Een figuur zegt iets. Met een ingesproken zin beweegt het mondje mee met het geluid en gaat het
   * venster dicht als de zin uit is; zonder stem praat het figuur op een klokje.
   */
  say(who: FigureId, mood: Mood, text: string, voice: Voice | null = null, onTap: (() => void) | null = null, again: (() => Voice | null) | null = null, remember = true): void {
    this.hush();
    if (remember) this.note(who, mood, text, onTap, again);
    // `onTap`: de melding gaat over een plek in het park; tik erop en het beeld gaat erheen
    this.speechTap = onTap;
    this.speech.querySelector<HTMLElement>('.goto')!.hidden = !onTap;
    const face = this.speech.querySelector<HTMLElement>('.portrait')!;
    this.speech.querySelector('.name')!.textContent = t(`figure.${who}`);
    this.speech.querySelector('.text')!.textContent = text;
    this.speech.dataset.mood = mood;
    this.speech.hidden = false;
    face.innerHTML = portrait(who, mood, 0);
    this.voice = voice;
    const talkMs = Math.max(1200, Math.min(4500, text.length * 60));
    const frames: Mouth[] = [1, 2, 1, 0];
    const start = performance.now();
    let shown: Mouth = 0, quiet = 0, tick = 0, peak = 0.03;
    const show = (m: Mouth): void => {
      if (m === shown) return;
      shown = m;
      face.innerHTML = portrait(who, mood, m);
    };
    this.mouthTimer = window.setInterval(() => {
      const ms = performance.now() - start;
      tick++;
      if (voice && !voice.done && (voice.started || ms < 2500)) {
        // hoe hard er nu gepraat wordt, afgezet tegen het hardste stukje van deze zin
        const level = voice.level();
        peak = Math.max(peak * 0.99, level, 0.03);
        show(level > peak * 0.5 ? 2 : level > peak * 0.18 ? 1 : 0);
      } else if (voice?.started) {
        // de zin is uit: nog even laten staan
        show(0);
        quiet += 65;
        if (quiet > 1100) this.hush();
      } else {
        if (tick % 2 === 0) show(ms < talkMs ? frames[(tick / 2) % frames.length] : 0);
        if (ms > talkMs + 3000) this.hush();
      }
    }, 65);
  }

  /**
   * Bewaart een melding voor het venster. Dezelfde zin vlak achter elkaar staat er maar één keer in (alleen de tijd
   * schuift op), en er blijven er hooguit dertig staan. Het spel roept dit ook zelf aan voor een bericht dat niet
   * gezegd is omdat het te druk was: dat staat dan stil in het venster.
   */
  note(who: FigureId, mood: Mood, text: string, tap: (() => void) | null, again: (() => Voice | null) | null): void {
    const same = this.log.findIndex(m => m.text === text);
    if (same >= 0 && same < 3) this.log.splice(same, 1);
    this.log.unshift({ who, mood, text, tap, again, at: performance.now() });
    this.log.length = Math.min(this.log.length, 30);
    this.unread++;
    this.showUnread();
  }

  private showUnread(): void {
    const count = this.inboxBtn.querySelector<HTMLElement>('.count')!;
    count.hidden = !this.unread;
    count.textContent = this.unread > 9 ? '9+' : String(this.unread);
    if (!this.inbox.hidden) this.fillInbox();
  }

  /** Het venster met de meldingen: de nieuwste bovenaan. Tik op een melding en je hoort hem weer en gaat erheen. */
  private openInbox(): void {
    this.inbox.hidden = false;
    this.inboxBtn.classList.add('on');
    this.unread = 0;
    this.showUnread();
    this.fillInbox();
  }

  closeInbox(): void {
    this.inbox.hidden = true;
    this.inboxBtn.classList.remove('on');
  }

  private fillInbox(): void {
    const head = el('div', 'head', `<b>${t('inbox')}</b>`);
    const shut = el('button', 'shut', '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 12 L36 36 M36 12 L12 36" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>');
    shut.type = 'button';
    shut.setAttribute('aria-label', t('event.no'));
    shut.addEventListener('click', () => this.closeInbox());
    head.append(shut);
    const list = el('div', 'list');
    if (!this.log.length) list.append(el('p', 'empty', t('inbox.empty')));
    const now = performance.now();
    for (const m of this.log) {
      const min = Math.floor((now - m.at) / 60000);
      const ago = min < 1 ? t('inbox.now') : t('inbox.min', { n: min });
      const b = el('button', `msg${m.tap ? ' go' : ''}`, `<span class="portrait">${portrait(m.who, m.mood, 0)}</span><span class="words"><span class="name">${t(`figure.${m.who}`)}<i>${ago}</i></span><span class="text"></span></span>${m.tap ? `<span class="goto">${icon('goto')}</span>` : ''}`);
      b.type = 'button';
      b.dataset.mood = m.mood;
      b.querySelector('.text')!.textContent = m.text;
      b.addEventListener('click', () => {
        // nog een keer: de zin opnieuw in het praatvenster (met stem als die er is), en erheen als het over een plek gaat
        this.closeInbox();
        this.say(m.who, m.mood, m.text, m.again?.() ?? null, m.tap, m.again, false);
        m.tap?.();
      });
      list.append(b);
    }
    const top = this.inbox.querySelector('.list')?.scrollTop ?? 0;
    this.inbox.replaceChildren(head, list);
    list.scrollTop = top;
  }

  hush(): void {
    clearInterval(this.mouthTimer);
    this.voice?.stop();
    this.voice = null;
    this.speech.hidden = true;
    this.speechTap = null;
  }

  // ------------------------------------------------------------ sterren
  /** De sterren van het park: een rijtje van vijf onder het aantal gasten. Een tik laat zien waarom. */
  private starPill = el('button', 'pill rating');
  private starCount = 0;
  private walletGuests = false;
  /** Wat er gebeurt als je op de sterren tikt. */
  onStars: (() => void) | null = null;

  /** Toont `n` van de vijf sterren (null: nog geen sterren in dit level). */
  setStars(n: number | null): void {
    if (!this.starPill.dataset.ready) {
      this.starPill.dataset.ready = '1';
      this.starPill.setAttribute('aria-label', t('stars'));
      this.starPill.title = t('stars');
      this.starPill.addEventListener('click', () => this.onStars?.());
    }
    this.starPill.hidden = n === null;
    if (n !== null && n !== this.starCount) {
      this.starCount = n;
      this.starPill.innerHTML = starRow(n);
    }
    this.placeStars();
  }

  /** De sterren staan links naast de munten; zonder gasten staan ze er niet. */
  private placeStars(): void {
    const row = this.walletGuests ? this.wallet.querySelector('.wrow') : null;
    if (row && !this.starPill.hidden) {
      if (row.firstChild !== this.starPill) row.prepend(this.starPill);
    } else this.starPill.remove();
  }

  /** Er is een ster bij: de sterren springen op en er vliegen glinsters omheen. */
  starsUp(): void {
    this.starPill.classList.remove('up');
    void this.starPill.offsetWidth;
    this.starPill.classList.add('up');
    for (let i = 0; i < 6; i++) {
      const spark = el('i', 'spark', icon('sparkle'));
      spark.style.left = `${8 + Math.random() * 84}%`;
      spark.style.top = `${Math.random() * 100}%`;
      spark.style.animationDelay = `${i * 0.12}s`;
      this.starPill.append(spark);
      setTimeout(() => spark.remove(), 1600);
    }
  }

  /**
   * Waarom het park zoveel sterren heeft, alleen met plaatjes: per ding een plaatje en een groen of oranje gezichtje.
   * `rows`: wat goed gaat (good) en wat beter kan.
   */
  showStars(n: number, rows: { icon: string; label: string; good: boolean }[], ok: string): void {
    const card = el('div', 'card guide parkstars');
    card.append(el('div', 'row5', starRow(n)));
    for (const r of rows) {
      const row = el('div', `why ${r.good ? 'good' : 'ok'}`, `${r.icon}${icon(r.good ? 'smile_good' : 'smile_ok')}`);
      row.setAttribute('aria-label', r.label);
      row.title = r.label;
      card.append(row);
    }
    card.append(this.okButton(card, ok));
    this.openCard(card, () => {
      this.overlay.hidden = true;
    });
  }

  // ------------------------------------------------------------ level gehaald
  /** `extras`: plaatjes van wat er naast het dier nog vrijkomt (iets voor het park, een speeltoestel). */
  showLevelDone(levelNumber: number, rewardIcon: string, rewardName: string, text: string, next: () => void, who: FigureId = 'director', extras: string[] = []): void {
    this.hush();
    this.overlayTap = null;
    this.overlay.replaceChildren();
    const card = el('div', 'card');
    card.append(
      el('div', 'stars', icon('star')),
      el('div', 'boss', `<div class="portrait">${portrait(who, 'happy', 1)}</div><div class="big"></div>`),
      el('div', 'sub', t('level', { n: levelNumber })),
      el('div', 'reward', `${rewardIcon}<span>${t('level.new')}</span><b>${rewardName}</b>`),
    );
    card.querySelector('.big')!.textContent = text;
    if (extras.length) card.append(el('div', 'also', `<span>+</span>${extras.join('')}`));
    const go = el('button', 'tool go', `${icon('next')}<b>${t('level.next')}</b>`);
    go.addEventListener('click', () => {
      this.overlay.hidden = true;
      next();
    });
    card.append(go);
    this.overlay.append(card);
    this.overlay.hidden = false;
  }
}

/**
 * Een vakje in het overzicht van je park: een kopje met een plaatje, en daaronder een staafgrafiek over de tijd
 * (`chart`, oudste links, `slots` plekken breed) of een lijstje met balkjes (`rows`). `now` staat groot naast het
 * kopje; `empty` staat er als er nog niets te zien is.
 */
export type ParkPanel = { icon: string; title: string; now?: string; empty: string } & (
  | { chart: number[]; slots: number; color: string }
  | { rows: { icon: string; n: number; tail?: string; color?: string }[] }
);

function parkPanel(pn: ParkPanel): HTMLElement {
  const box = el('div', 'panel');
  const head = el('div', 'phead', `${pn.icon}<span class="pt"></span>${pn.now ? '<b class="now"></b>' : ''}`);
  head.querySelector('.pt')!.textContent = pn.title;
  if (pn.now) head.querySelector('.now')!.textContent = pn.now;
  box.append(head);
  const none = (): void => {
    const e = el('div', 'none');
    e.textContent = pn.empty;
    box.append(e);
  };
  if ('chart' in pn) {
    if (pn.chart.length < 2) none();
    else {
      const w = 240, h = 70, slot = w / Math.max(pn.slots, pn.chart.length), top = Math.max(1, ...pn.chart);
      const bars = pn.chart.map((v, i) => {
        const bh = Math.max(v > 0 ? 3 : 0, (v / top) * (h - 8));
        return `<rect x="${(i * slot + 1).toFixed(1)}" y="${(h - bh).toFixed(1)}" width="${Math.max(1, slot - 2).toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${pn.color}"/>`;
      }).join('');
      box.append(el('div', 'chart', `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="${h - 0.5}" x2="${w}" y2="${h - 0.5}"/>${bars}</svg><span class="top"></span>`));
      box.querySelector('.chart .top')!.textContent = String(Math.round(top));
    }
  } else if (!pn.rows.length) none();
  else {
    const top = Math.max(1, ...pn.rows.map(r => r.n));
    for (const r of pn.rows) {
      const row = el('div', 'brow', `${r.icon}<span class="bar"><i style="width:${Math.round((r.n / top) * 100)}%${r.color ? `;background:${r.color}` : ''}"></i></span><b></b>${r.tail ?? ''}`);
      row.querySelector('b')!.textContent = String(r.n);
      box.append(row);
    }
  }
  return box;
}
