// Vuil op de vacht van een dier: stof en modder als vlekken in de kleur van de vacht zelf. De vlekken worden door de
// tekenkaart getekend op de plek van het model in rust, dus ze zitten vast aan het lijf: het dier kan liggen, rollen
// of springen en de vlekken gaan mee. Van dichtbij (de loopstand) zie je vlekken met een donkere kern, geen losse
// dingen die om het dier heen hangen. Hoeveel vuil er is, staat in care.ts (dirtCover en mudCover).
import * as THREE from 'three';

/** Wat de tekenkaart per dier moet weten. Elk dier heeft een eigen stel; de tekenkaart zelf delen ze allemaal. */
export interface DirtLook {
  /** De drempels voor stof en modder (hoger dan 1: niets te zien). */
  dirt: { value: THREE.Vector2 };
  /**
   * De maten van de vorm: waar hij onderaan begint, één gedeeld door zijn hoogte, en hoe fijn de vlekken zijn. In de
   * eenheden van de vorm zelf: de modellen zijn ingepakt, en dan loopt elke vorm van -1 tot 1, hoe groot het dier ook is.
   */
  dirtBox: { value: THREE.Vector3 };
  /** Een eigen verschuiving per dier, zodat niet elk dier dezelfde vlekken heeft. */
  dirtShift: { value: THREE.Vector3 };
  /** De botten van de kop en de oogleden: het gezicht blijft bijna schoon. */
  dirtHead: { value: THREE.Vector2 };
}

/** Zo'n drempel betekent: geen vlekken. */
const NONE = 2;
/** De drempel loopt van `few` (een paar vlekjes) naar `lots` (het halve dier): lager is meer vuil. */
const DUST_AT = { few: 0.72, lots: 0.57 };
const MUD_AT = { few: 0.7, lots: 0.52 };
/** Droog stof en natte modder, op een lichte vacht; op een donkere vacht wordt het licht en stoffig. */
const DUST_DARK = new THREE.Color(0x8b6a45), DUST_LIGHT = new THREE.Color(0xc9b596);
const MUD_DARK = new THREE.Color(0x5e4126), MUD_LIGHT = new THREE.Color(0x9c7b56);
/** Zoveel vlekken per model-eenheid, voor een dier van één eenheid hoog: een groot dier krijgt grotere vlekken. */
const FINE = 9;

/** De drempel bij zoveel vuil (0 = niets, 1 = helemaal vies). */
export function dirtThreshold(cover: number, at: { few: number; lots: number }): number {
  if (!(cover > 0)) return NONE;
  return at.few + (at.lots - at.few) * Math.min(1, cover);
}

/**
 * Een nieuw stel voor één dier. `height`: de hoogte van het model (model-eenheden); `low` en `high`: waar de vorm
 * onderaan begint en bovenaan ophoudt (in zijn eigen eenheden); `seed`: een eigen getal van het dier; `head` en
 * `lids`: het nummer van het kopbot en van het bot van de oogleden.
 */
export function dirtLook(height: number, low: number, high: number, seed: number, head: number, lids: number): DirtLook {
  const tall = Math.max(0.3, height), span = Math.max(1e-3, high - low);
  // een klein dier krijgt fijnere vlekken, maar niet zo fijn dat het korrels worden
  const fine = (FINE / Math.sqrt(tall)) * (tall / span);
  const r = (k: number): number => ((seed * (k * 2 + 1) * 0.6180339887) % 1) * 40;
  return {
    dirt: { value: new THREE.Vector2(NONE, NONE) },
    dirtBox: { value: new THREE.Vector3(low, 1 / span, fine) },
    dirtShift: { value: new THREE.Vector3(r(1), r(2), r(3)) },
    dirtHead: { value: new THREE.Vector2(head, lids) },
  };
}

/** Zoveel stof en modder is er nu te zien (allebei van 0 tot 1). */
export function setDirt(look: DirtLook, dust: number, mud: number): void {
  look.dirt.value.x = dirtThreshold(dust, DUST_AT);
  look.dirt.value.y = dirtThreshold(mud, MUD_AT);
}

const VERTEX_PARS = /* glsl */ `
uniform vec2 dirtHead;
varying vec3 vDirtAt;
varying float vDirtKeep;`;
const VERTEX = /* glsl */ `
vDirtAt = position;
vDirtKeep = 1.0;
#ifdef USE_SKINNING
  vec4 dirtFace = vec4( equal( skinIndex, vec4( dirtHead.x ) ) ) + vec4( equal( skinIndex, vec4( dirtHead.y ) ) );
  vDirtKeep = 1.0 - clamp( dot( dirtFace, skinWeight ), 0.0, 1.0 );
#endif`;
const FRAGMENT_PARS = /* glsl */ `
uniform vec2 dirt;
uniform vec3 dirtBox;
uniform vec3 dirtShift;
uniform vec3 dirtDustDark;
uniform vec3 dirtDustLight;
uniform vec3 dirtMudDark;
uniform vec3 dirtMudLight;
varying vec3 vDirtAt;
varying float vDirtKeep;
float dirtHash( vec3 p ) {
  p = fract( p * 0.3183099 + vec3( 0.1, 0.2, 0.3 ) );
  p *= 17.0;
  return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}
float dirtNoise( vec3 x ) {
  vec3 i = floor( x ), f = fract( x );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix(
    mix( mix( dirtHash( i ), dirtHash( i + vec3( 1.0, 0.0, 0.0 ) ), f.x ), mix( dirtHash( i + vec3( 0.0, 1.0, 0.0 ) ), dirtHash( i + vec3( 1.0, 1.0, 0.0 ) ), f.x ), f.y ),
    mix( mix( dirtHash( i + vec3( 0.0, 0.0, 1.0 ) ), dirtHash( i + vec3( 1.0, 0.0, 1.0 ) ), f.x ), mix( dirtHash( i + vec3( 0.0, 1.0, 1.0 ) ), dirtHash( i + vec3( 1.0, 1.0, 1.0 ) ), f.x ), f.y ),
    f.z );
}
// een vlek met een scherpe rand en een donkerdere kern, in een kleur die bij de vacht past
vec3 dirtPatch( vec3 coat, float n, float at, vec3 dark, vec3 light ) {
  float edge = smoothstep( at, at + 0.025, n );
  float core = smoothstep( at + 0.09, at + 0.115, n );
  float lum = dot( coat, vec3( 0.299, 0.587, 0.114 ) );
  // op een lichte vacht: donkerder en bruiner; op een donkere vacht: lichter en stoffig
  vec3 onLight = mix( coat * 0.35, dark, 0.75 );
  vec3 onDark = mix( coat, light, 0.55 );
  vec3 tone = mix( onDark, onLight, smoothstep( 0.03, 0.11, lum ) );
  return mix( coat, tone * ( 1.0 - 0.16 * core ), edge * 0.88 );
}`;
const FRAGMENT = /* glsl */ `
if ( min( dirt.x, dirt.y ) < 1.0 ) {
  vec3 dirtP = vDirtAt * dirtBox.z + dirtShift;
  // het gezicht blijft bijna schoon: daar ligt de drempel hoger
  float dirtFace = ( 1.0 - vDirtKeep ) * 0.16;
  float dirtLow = clamp( ( vDirtAt.y - dirtBox.x ) * dirtBox.y, 0.0, 1.0 );
  if ( dirt.x < 1.0 ) {
    float n = dirtNoise( dirtP ) * 0.68 + dirtNoise( dirtP * 2.3 + 7.1 ) * 0.32;
    diffuseColor.rgb = dirtPatch( diffuseColor.rgb, n, dirt.x + dirtFace, dirtDustDark, dirtDustLight );
  }
  if ( dirt.y < 1.0 ) {
    // modder zit vooral onderaan: aan de poten, de buik en de flanken
    float n = dirtNoise( dirtP * 0.8 + 19.3 ) * 0.7 + dirtNoise( dirtP * 2.1 + 3.4 ) * 0.3 + ( 0.45 - dirtLow ) * 0.22;
    diffuseColor.rgb = dirtPatch( diffuseColor.rgb, n, dirt.y + dirtFace, dirtMudDark, dirtMudLight );
  }
}`;

const COLORS = { dirtDustDark: { value: DUST_DARK }, dirtDustLight: { value: DUST_LIGHT }, dirtMudDark: { value: MUD_DARK }, dirtMudLight: { value: MUD_LIGHT } };

/** Laat dit materiaal (een eigen kopie voor één dier) het vuil van `look` tekenen. */
export function dirtSkin(m: THREE.MeshStandardMaterial, look: DirtLook): void {
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, look, COLORS);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>${VERTEX_PARS}`).replace('#include <begin_vertex>', `#include <begin_vertex>${VERTEX}`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>${FRAGMENT_PARS}`).replace('#include <color_fragment>', `#include <color_fragment>${FRAGMENT}`);
  };
  m.customProgramCacheKey = () => 'dirt';
  m.needsUpdate = true;
}
