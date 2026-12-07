// De mensen die in het restaurant werken: de kok in de keuken, vanaf niveau 2 een ober die het eten naar de tafels
// brengt, en op het hoogste niveau een muzikant. 's Nachts gaan ze naar huis en 's ochtends komen ze terug.
//
// Dit is de afspraak tussen het spel en het beeld: het spel maakt bij elk restaurant een RestaurantCrew (zie addShop
// in game.ts), hangt `mesh` in het gebouw en roept elk beeldje `update` aan. Waar de tafels en de keuken staan, staat
// in restaurantplan.ts. (Nog leeg: de kok staat nog als vast stuk in het gebouw, zie SHOP_PARTS.restaurant in view.ts.)
import * as THREE from 'three';
import type { Tier } from './restaurantplan';

export class RestaurantCrew {
  /** Alles wat beweegt, in de maat van het gebouw (het midden is 0, 0; de voorkant is +z). */
  readonly mesh = new THREE.Group();

  constructor(readonly tier: Tier) {}

  /**
   * Elk beeldje. `seated`: op welke krukken nu een gast zit, een bit per kruk (zie ShopSpot.aboard en seatSpot in
   * restaurantplan.ts). `home`: het is nacht, het personeel gaat naar huis (en komt 's ochtends terug).
   */
  update(dt: number, seated: number, home: boolean): void {
    void dt;
    void seated;
    void home;
  }
}
