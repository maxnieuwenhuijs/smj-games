import { describe, expect, it } from 'vitest';
import { HOSE } from './care';
import en from './en.json';
import nl from './nl.json';
import { POUR, SPRAY, SWEEP_TOUCH, TOOL, TOOL_KINDS, jabPose, litterTool, pourPose, ramp, reachOut, sprayPose, sweepPose } from './tooluse';
import { WALK } from './walk';

const steps = (n = 200): number[] => Array.from({ length: n + 1 }, (_, i) => i / n);

describe('gereedschap in je handen in de loopstand', () => {
  it('elk stuk gereedschap heeft zijn eigen maat en duur', () => {
    for (const kind of TOOL_KINDS) {
      const r = TOOL[kind];
      expect(r.seconds, kind).toBeGreaterThan(0.8);
      expect(r.seconds, kind).toBeLessThan(3);
      expect(r.hit, kind).toBeGreaterThan(0);
      expect(r.hit, kind).toBeLessThan(1);
      // je staat niet dichterbij dan je ding lang is toelaat, en dichtbij genoeg om er iets mee te doen
      expect(r.near, kind).toBeLessThan(r.reach);
      expect(r.reach, kind).toBeLessThanOrEqual(WALK.lookRange);
      expect(r.keep, kind).toBeGreaterThan(0);
    }
    // de bezem en de prikker reiken van je hand tot aan de grond een stap voor je
    const toGround = Math.hypot(TOOL.broom.reach, WALK.eye);
    expect(TOOL.broom.length).toBeGreaterThan(toGround - 0.45);
    expect(TOOL.picker.length).toBeGreaterThan(toGround - 0.45);
  });

  it('de bezem maakt twee halen over het poepje, en bij de tweede is het weg', () => {
    let crossings = 0, last = sweepPose(0).side;
    for (const k of steps()) {
      const p = sweepPose(k);
      expect(p.side).toBeGreaterThanOrEqual(-1);
      expect(p.side).toBeLessThanOrEqual(1);
      expect(p.lift).toBeGreaterThanOrEqual(0);
      expect(p.lift).toBeLessThanOrEqual(1);
      expect(p.work).toBeGreaterThanOrEqual(0);
      expect(p.work).toBeLessThanOrEqual(1);
      // van rechts naar links over het midden, op de grond: dat is een haal
      if (last > 0 && p.side <= 0 && p.lift < 0.05) crossings++;
      last = p.side;
    }
    expect(crossings).toBe(2);
    // begin en eind: in rust
    expect(sweepPose(0).work).toBe(0);
    expect(sweepPose(1).work).toBe(0);
    // het poepje gaat weg als de borstel er de tweede keer precies overheen gaat, op de grond
    const hit = sweepPose(TOOL.broom.hit);
    expect(Math.abs(hit.side)).toBeLessThan(0.05);
    expect(hit.lift).toBe(0);
    expect(hit.work).toBe(1);
    // en bij de eerste haal raakt hij het al even
    const touch = sweepPose(SWEEP_TOUCH);
    expect(Math.abs(touch.side)).toBeLessThan(0.05);
    expect(touch.lift).toBe(0);
    expect(SWEEP_TOUCH).toBeLessThan(TOOL.broom.hit);
    // tussen de twee halen tilt hij de bezem op om terug te gaan
    expect(sweepPose(0.5).lift).toBeGreaterThan(0.9);
  });

  it('de bezem beweegt zonder sprongen', () => {
    let prev = sweepPose(0);
    for (const k of steps(400)) {
      const p = sweepPose(k);
      expect(Math.abs(p.side - prev.side)).toBeLessThan(0.05);
      expect(Math.abs(p.lift - prev.lift)).toBeLessThan(0.05);
      expect(Math.abs(p.work - prev.work)).toBeLessThan(0.05);
      prev = p;
    }
  });

  it('de prikker prikt eerst, tilt dan op en stopt het afval daarna weg', () => {
    const hit = TOOL.picker.hit;
    // op het moment van prikken zit de punt in het afval en is er nog niets opgetild
    expect(jabPose(hit).down).toBe(1);
    expect(jabPose(hit).up).toBe(0);
    expect(jabPose(hit).work).toBe(1);
    // daarvoor hangt de punt erboven
    expect(jabPose(0.2).down).toBe(0);
    let prev = jabPose(0);
    for (const k of steps()) {
      const p = jabPose(k);
      // alles gaat maar één kant op: omlaag, omhoog, weg
      expect(p.down).toBeGreaterThanOrEqual(prev.down);
      expect(p.up).toBeGreaterThanOrEqual(prev.up);
      expect(p.stow).toBeGreaterThanOrEqual(prev.stow);
      // wegstoppen begint pas als het helemaal opgetild is
      if (p.stow > 0) expect(p.up).toBe(1);
      if (p.up > 0) expect(p.down).toBe(1);
      prev = p;
    }
    expect(jabPose(1).stow).toBe(1);
    expect(jabPose(1).work).toBe(0);
  });

  it('de voeremmer giet alleen als hij gekanteld is, en de bak is vol terwijl het voer valt', () => {
    for (const k of steps()) {
      const p = pourPose(k);
      expect(p.tilt).toBeGreaterThanOrEqual(0);
      expect(p.tilt).toBeLessThanOrEqual(1);
      if (p.pouring) expect(p.tilt).toBeGreaterThan(0.75);
    }
    expect(pourPose(TOOL.bucket.hit).pouring).toBe(true);
    expect(POUR[0]).toBeLessThan(TOOL.bucket.hit);
    expect(POUR[1]).toBeGreaterThan(TOOL.bucket.hit);
    expect(pourPose(0).tilt).toBe(0);
    expect(pourPose(1).tilt).toBe(0);
  });

  it('de tuinslang spuit lang genoeg om een dier schoon te krijgen', () => {
    const wet = (SPRAY[1] - SPRAY[0]) * TOOL.hose.seconds;
    expect(wet).toBeGreaterThan(HOSE.soak + 0.2);
    expect(sprayPose(SPRAY[0] + 0.01).spraying).toBe(true);
    expect(sprayPose(SPRAY[0] - 0.01).spraying).toBe(false);
    expect(sprayPose(SPRAY[1] + 0.01).spraying).toBe(false);
    // terwijl hij spuit, is de slang op het dier gericht
    for (const k of steps()) if (sprayPose(k).spraying) expect(sprayPose(k).work).toBe(1);
    // je staat er een eindje vandaan: het water maakt een boog
    expect(TOOL.hose.reach).toBeGreaterThan(TOOL.broom.reach);
  });

  it('de punt komt bij het ding, of wijst ernaartoe als het te ver is', () => {
    const grip: [number, number, number] = [0.17, -0.2, -0.36];
    // dichtbij: de punt is er precies, en de hand schuift terug
    const [hand, tip] = reachOut(grip, [0, -0.25, -0.9], 0.8);
    expect(tip).toEqual([0, -0.25, -0.9]);
    expect(Math.hypot(tip[0] - hand[0], tip[1] - hand[1], tip[2] - hand[2])).toBeCloseTo(0.8, 6);
    // de hand blijft op de lijn van de rusthand naar het ding
    expect(hand[2]).toBeGreaterThan(grip[2]);
    // ver weg: de hand blijft waar hij is en de punt komt zo ver als hij kan, de goede kant op
    const [hand2, tip2] = reachOut(grip, [0.17, -0.2, -5], 0.8);
    expect(hand2).toEqual(grip);
    expect(tip2[2]).toBeCloseTo(-0.36 - 0.8, 6);
    // precies op de hand: recht vooruit, zonder te delen door nul
    const [, tip3] = reachOut(grip, grip, 0.5);
    for (const v of tip3) expect(Number.isFinite(v)).toBe(true);
  });

  it('een vlek veeg je, de rest prik je', () => {
    expect(litterTool(true)).toBe('broom');
    expect(litterTool(false)).toBe('picker');
  });

  it('ramp loopt zacht van 0 naar 1', () => {
    expect(ramp(0, 0.2, 0.6)).toBe(0);
    expect(ramp(0.2, 0.2, 0.6)).toBe(0);
    expect(ramp(0.4, 0.2, 0.6)).toBeCloseTo(0.5);
    expect(ramp(0.6, 0.2, 0.6)).toBe(1);
    expect(ramp(1, 0.2, 0.6)).toBe(1);
  });

  it('de teksten voor de loopstand zijn er in beide talen', () => {
    for (const table of [nl, en] as Record<string, string>[]) for (const key of ['walk.wash', 'walk.washed']) expect(table[key], key).toBeTruthy();
  });
});
