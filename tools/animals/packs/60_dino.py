"""Dinosaurussen: vijftien soorten op hetzelfde skelet als de andere dieren, met dezelfde twaalf animaties.

Dit bestand draait in de module van build_animals.py, als laatste pakket, en gebruikt dus alles wat daar en
in de eerdere pakketten staat (Builder, merge, ice_stick, sea_turn, sea2_wedge, bip_fk, bip_low, bip_fix,
bip_touch, bip_fold, bip_rest, ...). Eigen namen beginnen met dino_ (behalve de <soort>_decor-functies).
Alle soorten bouwen via dino_build; de soort tekent zelf alles (decor) en zet alle draaipunten.

Vier bouwplannen, elk met eigen vaste onderdelen en eigen houdingen:
  twee poten   trex, raptor, spino, dilo, parasaur, pachy, iguanodon (dino_bi_core, dino_bi_pose)
               leg_HL/HR de poten, draaipunt in de heup; leg_FL/FR de armen, draaipunt in de schouder.
               De dikke dij zit vast aan het lijf; aan het poot-bot hangt alleen het onderbeen met de voet.
               Zo schuift een poot bij zitten en liggen ver het lijf in terwijl de voet plat blijft staan.
  vier poten   brachio, diplo, stego, tricera, ankylo (dino_q_core, dino_q_pose)
               leg_FL/FR de voorpoten, leg_HL/HR de achterpoten; voor en achter mogen anders lang zijn,
               de romp ligt dan schuin. dino_q_stance laat elke poot recht omlaag staan en zo ver in- of
               uitschuiven (of naar voren klappen) dat zijn voet op de grond blijft.
  vleugels     ptero (ptero_decor, dino_p_pose)
               leg_FL/FR de vleugels, draaipunt in de schouder. In rust opgevouwen: de voorrand loopt als
               voorpoot naar de knokkel op de grond. ry draait een vleugel open (links -95, rechts +95
               graden): dan ligt het vlies plat opzij. leg_HL/HR de korte achterpoten.
  zee          mosa, plesio (dino_sea_core, dino_s_pose)
               vier vinnen aan de vier poot-botten (draaipunt waar de vin aan het lijf zit); de vinnen
               raken de grond niet, zodat het spel ze als vinnen ziet. De buik ligt op z = 0, zoals bij
               de dolfijn: het spel laat het dier in het water zakken.
Overal hangt het lijf aan body (draaipunt in de heup), de kop met de nek aan head (draaipunt onderaan de
nek, in het lijf), de oogleden aan lids (verstopt in de kop, schuiven naar voren) en de staart aan tail1
en tail2.

Elke houding gaat door bip_fix (zie 10_biped.py): het laagste punt van lijf, poten en armen komt precies op
de grond, en kop en staart gaan omhoog als ze erdoor zouden zakken. Bij zitten, liggen en slapen zakt de
staart juist tot hij op de grond ligt (dino_rest_tail). De sleutelbeelden krijgen rechte lijnen ertussen
(bip_linear), zodat dat ook tussen twee sleutelbeelden klopt.

Brullen: trex, raptor, spino en dilo brullen in de clip Play (36 beeldjes van 24 per tel, 1,5 tel, roar=True):
beeld 1 tot 7 de aanloop (door de knieen, romp en kop naar achteren), beeld 8 tot 11 de ruk naar voren, beeld 11
tot 28 brullen met de kop schuin omhoog, een trillende kop en een zwiepende staart (het geluid past vanaf beeld
9 of 10, ongeveer 0,35 tel), en beeld 29 tot 36 terug naar rust. Eén keer Play afspelen is dus één brul.
De andere tweevoeters spelen anders (play: honk, butt, stomp), net als de
viervoeters (rear, whip, bow, charge, club), de ptero (vleugels open) en de zeereptielen.

Controleren: render, check en sheet zoals bij elk dier; icons maakt de kopplaatjes (bij stego, ankylo en
spino gaat de romp mee op het plaatje, zie dino_icon).
"""
import numpy as dino_np


# ---------------------------------------------------------------- rekenhulpjes
def dino_ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def dino_win(t, a, b, c, d):
    """Venster: 0 tot a, stijgt zacht tot 1 bij b, blijft 1 tot c en zakt weer tot 0 bij d."""
    up = dino_ease((t - a) / (b - a)) if b > a else float(t >= a)
    down = dino_ease((t - c) / (d - c)) if d > c else float(t >= c)
    return up * (1 - down)


def dino_dir(a):
    """Richting in het zijvlak: 0 = recht naar achteren (+Y), plus = omhoog (zoals bij tail_chain)."""
    r = math.radians(a)
    return Vector((0, math.cos(r), math.sin(r)))


# ---------------------------------------------------------------- vormhulpjes
def dino_beam(b, bone, col, p0, p1, w, h, k1=1.0, k0=1.0, seg=2, bevel=None, ext=0.0, kh=None):
    """Balk van p0 naar p1 in het zijvlak: w breed (x) en h dik (haaks op de balk). k0 en k1 maken het
    begin en het eind smaller; met kh loopt de dikte aan het eind los van de breedte toe (k1 is dan alleen
    de breedte). ext verlengt de balk aan beide kanten, zodat delen in elkaar steken."""
    p0, p1 = Vector(p0), Vector(p1)
    v = p1 - p0
    a = math.degrees(math.atan2(v.z, v.y))
    if kh is not None:
        size = (w, v.length + 2 * ext, h)
        off = min(size) * min(1.0, k1, kh) * (0.3 if bevel is None else bevel)
        sea2_wedge(b, bone, col, size, (p0 + p1) / 2, 1, 1, (k1, kh), bevel=off, seg=seg, rx=a)
        return
    tap = (1, k0, k1) if abs(k0 - 1) > 1e-6 or abs(k1 - 1) > 1e-6 else None
    b.box(bone, col, (w, v.length + 2 * ext, h), (p0 + p1) / 2, rx=a, taper=tap, hard=True, seg=seg, bevel=bevel)


def dino_torso(c, col, size, center, tilt=0.0, bevel=None, bone='body'):
    """Romp: een doos waarvan de voorkant `tilt` graden omhoog wijst. De maten blijven bewaard voor strepen,
    vlekken en buik (dino_tloc, dino_stripe, dino_belly)."""
    c.b.box(bone, col, size, center, bevel=bevel, rx=-tilt)
    c.tw, c.tl, c.th = size
    c.tc, c.tilt = Vector(center), tilt
    c.tbev = min(size) * (0.3 if bevel is None else bevel)


def dino_tloc(c, y, z=0.0, x=0.0):
    """Punt in het stelsel van de romp (y langs de romp naar achteren, z omhoog) naar het model."""
    return c.tc + Matrix.Rotation(math.radians(-c.tilt), 3, 'X') @ Vector((x, y, z))


def dino_stripe(c, col, y, width, keep=0.4, out=0.016, bone='body'):
    """Streep over de rug: een schil om de romp op plek y, waarvan alleen het bovenste deel blijft
    (keep = het deel van de hoogte, gemeten vanaf de rug)."""
    c.b.band(bone, col, (c.tw + out, width, c.th + out), dino_tloc(c, y), c.tbev, seg=1, rx=-c.tilt,
             cut=(2, c.th / 2 - keep * c.th, -1))


def dino_belly(c, col, frac=0.36, out=0.014, bone='body'):
    """Lichte buik: schil om de onderste strook van de romp."""
    L = c.tl - 2 * c.tbev + 0.04
    c.b.band(bone, col, (c.tw + out, L, c.th + out), c.tc, c.tbev, rx=-c.tilt, cut=(2, -c.th / 2 + c.th * frac, 1))


def dino_spot(c, col, y, x, z=None, size=(0.08, 0.08), bone='body'):
    """Vlekje op de rug of de flank van de romp; zonder z ligt het boven op de rug."""
    if z is None:
        c.b.box(bone, col, (size[0], size[1], 0.02), dino_tloc(c, y, c.th / 2 + 0.002, x), rx=-c.tilt, seg=1)
    else:
        sx = 1 if x > 0 else -1
        c.b.box(bone, col, (0.02, size[0], size[1]), dino_tloc(c, y, z, sx * (c.tw / 2 + 0.002)), rx=-c.tilt, seg=1)


def dino_eyes(c, x, z, e, face=None, out=0.0, lid=None):
    """Grote donkere ogen met een wit lichtje op het vlak `face` (de voorkant van de kop). De oogleden hangen
    aan het lids-bot, zitten verstopt in de kop en schuiven bij knipperen en slapen naar voren."""
    b, C, k = c.b, c.C, c.k
    face = c.face if face is None else face
    for sx in (1, -1):
        ex = sx * x
        b.box('head', C['eye'], (e, 0.03 * k, e * 1.15), (ex, face - 0.005 * k - out, z), bevel=0.35, seg=1)
        b.box('head', C['white'], (e * 0.36, 0.014 * k, e * 0.36), (ex + e * 0.2, face - 0.02 * k - out, z + e * 0.26),
              bevel=0)
        b.box('lids', lid or C['lid'], (e * 1.3, 0.05 * k, e * 1.5), (ex, face + 0.03 * k, z), bevel=0)
        b.box('lids', C['lidline'], (e * 0.9, 0.008 * k, e * 0.14), (ex, face + 0.003 * k, z - e * 0.2), bevel=0)
    c.extra['lid_slide'] = 0.045 * k + out


def dino_tail(c, tp, a1, a2, L1, L2, s1, s2, tip=0.2, col=None, col2=None, seg=2):
    """Staart in twee taps toelopende stukken; s1 en s2 = (breedte, dikte) aan het begin van elk stuk.
    Het eerste stuk loopt toe tot de maat van het tweede. Hoeken als bij tail_chain."""
    b, C = c.b, c.C
    tp = Vector(tp)
    d1, d2 = dino_dir(a1), dino_dir(a2)
    p2 = tp + d1 * L1
    end = p2 + d2 * L2
    dino_beam(b, 'tail1', col or C['tail'], tp, p2, s1[0], s1[1], k1=s2[0] / s1[0], kh=s2[1] / s1[1], ext=0.04, seg=seg)
    dino_beam(b, 'tail2', col2 or col or C['tail'], p2, end, s2[0], s2[1], k1=tip, ext=0.03, seg=seg)
    c.piv['tail1'], c.piv['tail2'] = tp, p2
    c.tail = SimpleNamespace(tp=tp, p2=p2, end=end, d1=d1, d2=d2, L1=L1, L2=L2, s1=s1, s2=s2, tip=tip, a1=a1, a2=a2)
    return c.tail


def dino_tail_at(c, part, f):
    """Plek en doorsnede op de staart: stuk 1 of 2, f van 0 (begin) tot 1 (eind)."""
    T = c.tail
    if part == 1:
        kw, kh = 1 + (T.s2[0] / T.s1[0] - 1) * f, 1 + (T.s2[1] / T.s1[1] - 1) * f
        return T.tp + T.d1 * (T.L1 * f), T.s1[0] * kw, T.s1[1] * kh, T.a1
    k = 1 + (T.tip - 1) * f
    return T.p2 + T.d2 * (T.L2 * f), T.s2[0] * k, T.s2[1] * k, T.a2


def dino_tail_band(c, col, part, f, width, keep=None):
    """Ring om de staart (keep: alleen het bovenste deel, als een streep over de rug van de staart)."""
    p, w, h, a = dino_tail_at(c, part, f)
    bev = min(w, h) * 0.3
    cut = (2, h / 2 + 0.01 - keep * (h + 0.02), -1) if keep else None
    c.b.band('tail%d' % part, col, (w + 0.02, width, h + 0.02), p, min(bev, min(w, h) * 0.3), seg=1, rx=a, cut=cut)


def dino_spikes(c, col, part, fs, size, up=0.0, tip=0.3):
    """Rij stekels boven op de staart (part 1 of 2) op de plekken fs."""
    for f in fs:
        p, w, h, a = dino_tail_at(c, part, f)
        n = Vector((0, -math.sin(math.radians(a)), math.cos(math.radians(a))))
        base = p + n * (h / 2 - 0.01)
        ice_stick(c.b, 'tail%d' % part, col, base, base + n * size + dino_dir(a) * size * 0.4 + Vector((0, 0, up)),
                  size * 0.8, tip=tip, ext=0.01)


# ---------------------------------------------------------------- tweevoeters: vaste onderdelen
def dino_bi_core(c):
    """De vaste onderdelen van een tweevoeter, uit dims: romp, buik, billen, onderbenen met voeten, armen, nek,
    kop, ogen en staart. Daarna tekent de soort zelf snuit, kam, hoorns en vlekken."""
    b, C, P, D, k = c.b, c.C, c.P, c.D, c.k
    bl, lk, nk, tk = P.get('body_l', 1.0), P.get('leg_k', 1.0), P.get('neck_k', 1.0), P.get('tail_k', 1.0)
    L = D['L'] * lk
    hy, lx = D['hip'][0] * bl, D['hip'][1]
    c.L, c.hy, c.lx, c.bl_k = L, hy, lx, bl
    tw, tl, th = D['torso']
    ty, tz = D['torso_at']
    dino_torso(c, C['body'], (tw, tl * bl, th), (0, ty * bl, L + tz), D.get('tilt', 0.0), bevel=D.get('torso_bevel'))
    if D.get('chest'):   # bollere borst: een tweede doos voor in de romp
        cw, cl, ch, cy, cz = D['chest']
        b.box('body', C['body'], (cw, cl * bl, ch), (0, cy * bl, L + cz), rx=-D.get('tilt', 0.0), bevel=0.36)
    dino_belly(c, C['belly'], D.get('belly', 0.34))
    # dikke billen aan het lijf
    hw_, hl_, hh_ = D['haunch']
    hx, hdz = D['haunch_at']
    for sx in (1, -1):
        b.box('body', C['thigh'], (hw_, hl_ * (0.5 + 0.5 * bl), hh_), (sx * hx, hy, L + hdz), bevel=0.42)
    # onderbeen en voet aan het poot-bot; het onderbeen steekt boven de heup de bil in
    sw, sd = D['shin']
    top = D.get('shin_top', 0.10)
    fw, fl, fh = D['foot']
    nt, tl_ = D.get('toes', (3, 0.12))
    c.legs = []
    for bone, sx in (('leg_HL', 1), ('leg_HR', -1)):
        x = sx * lx
        dino_beam(b, bone, C['leg'], (x, hy + 0.04, fh * 0.5), (x, hy, L + top), sw, sd, k0=0.82, ext=0.0)
        fy = hy - fl * 0.18
        b.box(bone, C['foot'], (fw, fl, fh), (x, fy, fh / 2), bevel=0.3, seg=1)
        for i in range(nt):
            dx = (i - (nt - 1) / 2) * fw * 0.36
            ln = tl_ * (1.0 if i == (nt - 1) / 2 or nt == 2 else 0.82)
            ty0 = fy - fl / 2 - ln / 2 + 0.02
            b.box(bone, C['foot'], (fw * 0.30, ln, fh * 0.9), (x + dx, ty0, fh * 0.45), bevel=0.3, seg=1)
            if D.get('claws', True):
                ice_stick(b, bone, C['claw'], (x + dx, ty0 - ln / 2 + 0.01, fh * 0.55),
                          (x + dx, ty0 - ln / 2 - fh * 0.55, fh * 0.12), fw * 0.18, tip=0.35, ext=0.0)
        c.piv[bone] = Vector((x, hy, L))
        c.legs.append((bone, x, hy))
    c.piv['body'] = Vector((0, hy, L))
    # armen: bovenarm schuin omlaag, onderarm naar voren, klauwtjes
    (ax, ay, adz), ul, fa, aw = D['arm']
    ak = P.get('arm_k', 1.0)
    for bone, sx in (('leg_FL', 1), ('leg_FR', -1)):
        S = Vector((sx * ax, ay * bl, L + adz))
        E = S + Vector((sx * 0.015, 0.02, -ul * ak))
        H = E + Vector((0, -fa * ak, -0.03 * ak))
        ice_stick(b, bone, C['arm'], S + Vector((0, 0, aw * 0.4)), E, aw, ext=aw * 0.3)
        ice_stick(b, bone, C['arm'], E, H, aw * 0.85, ext=aw * 0.4)
        for dx in (-0.35, 0.35):
            ice_stick(b, bone, C['claw'], H + Vector((dx * aw, 0, 0)), H + Vector((dx * aw, -aw * 0.7, -aw * 0.6)),
                      aw * 0.36, tip=0.35, ext=0.0)
        c.piv[bone] = S
        c.extra.setdefault('arms', []).append((bone, S, E, H))
    # nek en kop
    (nby, nbz), (nty, ntz) = D['neck_from'], D['neck_to']
    NB = Vector((0, nby * bl, L + nbz))
    T = NB + Vector((0, nty, ntz)) * nk
    nw, nd, nkk = D['neck']
    dino_beam(b, 'head', C['neck'], NB - (T - NB).normalized() * 0.06, T, nw, nd, k1=nkk, ext=0.04)
    c.piv['head'] = c.piv['lids'] = NB.copy()
    hw, hl, hh = (v * k for v in D['head'])
    ho = D.get('head_off', (-0.10, 0.10))
    hcy, hz = T.y + ho[0] * k, T.z + ho[1] * k
    b.box('head', C['head'], (hw, hl, hh), (0, hcy, hz), bevel=D.get('head_bevel', 0.28))
    c.hw, c.hl, c.hh, c.hcy, c.hz, c.face = hw, hl, hh, hcy, hz, hcy - hl / 2
    c.NB, c.NT = NB, T
    c.extra['icon_low'] = hz - hh / 2 - D.get('icon_neck', 0.10) * k
    ex, ez, ee = D['eye']
    dino_eyes(c, ex * k, hz + ez * k, ee * k * P.get('eye_k', 1.0), out=D.get('eye_out', 0.0) * k)
    # staart
    (tby, tbz), a1, a2, L1, L2, s1, s2 = D['tail']
    dino_tail(c, (0, tby * bl, L + tbz), a1, a2, L1 * tk, L2 * tk, s1, s2, tip=D.get('tail_tip', 0.18))


# ---------------------------------------------------------------- bouwen
# houdingen: standaardwaarden, per soort bij te stellen met dims['pose'] en per variant met P['pose']
#   walk, run      hoe ver de poten zwaaien (graden)        tear      vleeseter: scheuren in plaats van grazen
#   roar           brullen in de clip Play                  play      wat de anderen in Play doen (zie de play-functies)
#   browse         eten hoog in de bomen (graden omhoog)    lag       viervoeter: achterpoot iets na de voorpoot
#   fins           zee: 'paddle' (mosa) of 'fly' (plesio)   curl      staart opgekruld bij slapen (tail1, tail2)
DINO_POSE = dict(
    walk=22, run=34, walk_lean=2, run_lean=12, roll=3.0, shift=0.012, yaw=3.0, wag=1.0, arm=1.0, look=12,
    eat_pitch=20, eat_max=70, tear=False, peck=12, sit_pitch=-12, lie_pitch=2, lie_head=6,
    sleep_max=40, sleep_turn=26, sleep_tilt=12, curl=(28, 36), sad_max=30, hop=0.10, run_air=0.03,
    tail_up=34, poop_pitch=-8, squat=0.3, roar=False, play='stomp', lag=0.0, browse=0, rear=30,
    fins='paddle', sit_up=16, roar_arms=0, eat_arm=0, qlean=3)


def dino_build(species, variant, style, name):
    """Bouwt een dinosaurus: de soort tekent alles zelf (decor) en zet alle draaipunten in c.piv."""
    R = SPECIES[species]
    P, D = R['variants'][variant], R['dims']
    C = dict(BASE_COL, **R.get('col', {}))
    C.update(P.get('col', {}))
    for key, fb in (('head', 'body'), ('neck', 'head'), ('leg', 'body'), ('thigh', 'leg'), ('arm', 'leg'),
                    ('foot', 'leg'), ('claw', 'cream'), ('lid', 'head'), ('lidline', 'eye'), ('belly', 'cream'),
                    ('tail', 'body'), ('snout', 'head'), ('jaw', 'belly'), ('mouth', 'eye'), ('tooth', 'white'),
                    ('nostril', 'eye'), ('stripe', 'body'), ('spot', 'stripe'), ('beak', 'cream'), ('nail', 'cream'),
                    ('fspot', 'cream')):
        C.setdefault(key, C[fb])
    k, s = P.get('head_k', 1.0), P['s']
    b = Builder(style)
    c = SimpleNamespace(b=b, C=C, P=P, D=D, style=style, k=k, s=s, piv={'root': Vector((0, 0, 0))}, extra={})
    R['decor'](c)

    obj, tris = b.finish(name, s)
    obj.data.materials.append(get_material())
    bpy.context.scene.collection.objects.link(obj)

    # skelet (zelfde opbouw als bij de andere dieren)
    arm = bpy.data.armatures.new(name + '_rig')
    rig = bpy.data.objects.new(name + '_rig', arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for bn in BONES:
        eb = arm.edit_bones.new(bn)
        eb.head = c.piv[bn] * s
        eb.tail = c.piv[bn] * s + Vector((0, 0, 0.15 * s))
        eb.roll = 0
    for bn in BONES:
        if PARENT[bn]:
            arm.edit_bones[bn].parent = arm.edit_bones[PARENT[bn]]
    bpy.ops.object.mode_set(mode='OBJECT')
    rig.select_set(False)
    obj.parent = rig
    obj.modifiers.new('Armature', 'ARMATURE').object = rig

    # maten voor het spel (oogleden tellen niet mee) en de punten per bot voor het rekenwerk
    names = {g.index: g.name for g in obj.vertex_groups}
    pts = {bn: [] for bn in BONES}
    for v in obj.data.vertices:
        for g in v.groups:
            pts[names[g.group]].append(tuple(v.co))
    ys = [p[1] for bn in BONES if bn != 'lids' for p in pts[bn]]
    zs = [p[2] for bn in BONES if bn != 'lids' for p in pts[bn]]
    A = dict(DINO_POSE, **D.get('pose', {}))
    A.update(P.get('pose', {}))
    M = dict(A=A, rest={}, rig=rig, plan=R['plan'], tail_rest=False, lid_slide=c.extra['lid_slide'],
             piv={bn: dino_np.array(c.piv[bn], dtype=float) * s for bn in BONES},
             pts={bn: dino_np.array(pts[bn], dtype=float).reshape(-1, 3) for bn in BONES})
    back = max(p[1] for p in pts['body']) if pts['body'] else 0.0
    G = dict(s=s, k=k, tris=tris, height=round(max(zs), 3), length=round(max(ys) - min(ys), 3),
             body_back=round(back, 3), icon_low=c.extra.get('icon_low'), bip=M, leg_len=c.extra.get('L', 0.5),
             d=0.0, h=0.0, back=back / s, lie_hp=0.06)
    DINO_SETUP[R['plan']](G, c)
    return rig, obj, G


def dino_lids(G, closed):
    return {'lids': {'loc': (0, -G['bip']['lid_slide'] * closed, 0)}}


def dino_room(G, x, y, top, w):
    """Hoe ver een poot omhoog het lijf in kan schuiven voordat de bovenkant (nu op hoogte top) boven uit
    de rug of de bil steekt: de bovenkant van het lijf recht boven de poot, min een marge."""
    pts = G['bip']['pts']['body'] / G['s']
    near = pts[(abs(abs(pts[:, 0]) - abs(x)) < w * 0.5) & (abs(pts[:, 1] - y) < w * 0.5)]
    if not len(near):
        return 0.0
    return max(0.0, float(near[:, 2].max()) - top - 0.04)


def dino_rest_tail(G, pose):
    """Rusten: de staart zakt (of komt omhoog) tot hij op de grond ligt, eerst het eerste stuk, dan de punt."""
    bip_touch(G, pose, 'tail1', BIP_TAIL, 1, True)
    bip_touch(G, pose, 'tail2', ('tail2',), 1, True)
    return pose


def dino_lift_tail(G, pose):
    """Staart omhoog tot hij niet meer door de grond gaat (eerst het eerste stuk, dan de punt)."""
    bip_touch(G, pose, 'tail1', BIP_TAIL, 1, False)
    bip_touch(G, pose, 'tail2', ('tail2',), 1, False)
    return pose


# ---------------------------------------------------------------- tweevoeters: houdingen
def dino_bi_setup(G, c):
    """Vaste gegevens voor de houdingen van een tweevoeter: hoe ver de poten het lijf in kunnen, hoe ver de
    romp kantelt bij eten, en hoe ver de kop omlaag mag bij slapen en verdriet."""
    M, s, D = G['bip'], G['s'], c.D
    A = M['A']
    L = c.L
    top = D.get('shin_top', 0.10)
    hide = min(D.get('hide', 0.72) * L, dino_room(G, c.lx, c.hy, L + top, D['shin'][0]))
    M.update(L=L, hide=hide, hide_a=0.0, ltop=top, ext=max(0.0, top - 0.02), trail=60.0, max_drop=None,
             step=min(max(0.25 * L, 0.03), hide, 0.11))
    G['poser'] = dino_bi_pose
    G['leg_len'] = L
    clear = bip_low(G, {'body': {'rx': A['poop_pitch']}}, BIP_BODY) / s
    M['squat'] = max(0.0, min(max(A['squat'] * L, 0.05), hide, 0.16, clear - 0.01))
    M['eat_drop'] = min(hide * 0.5, 0.2 * L)
    M['eat_p'], M['eat_a'] = dino_bi_solve_eat(G)
    lie = bip_fix(G, merge(bip_rest(G, A['lie_pitch'], 'fold', None),
                           {'head': {'rz': -A['sleep_turn'], 'ry': A['sleep_tilt']}}), ground=BIP_CORE)
    M['sleep_a'] = bip_solve_head(G, lie, A['lie_head'], A['sleep_max'], BIP_CORE)
    M['sad_a'] = bip_solve_head(G, {'body': {'rx': 6}, 'leg_HL': {'rx': -6}, 'leg_HR': {'rx': -6}}, 0.0, A['sad_max'],
                                BIP_LEGS)
    G['eat'], G['sleep'], G['lie'], G['sad'] = (int(round(v)) for v in (M['eat_a'], M['sleep_a'], A['lie_head'],
                                                                         M['sad_a']))
    G['eat_pitch'] = M['eat_p']


def dino_bi_eat_pose(G, p, a, drop):
    """Eten: de romp kiept p graden voorover om de heup en zakt drop door de knieen; de kop nog eens a graden."""
    M = G['bip']
    lp = bip_fold(M, M['L'] - drop, p)
    return {'body': {'rx': p, 'loc': (0, 0, -drop)}, 'leg_HL': lp, 'leg_HR': dict(lp), 'head': {'rx': a}}


def dino_bi_solve_eat(G):
    """Kleinste kanteling van de romp (vanaf eat_pitch) waarbij de snuit met een kop van hoogstens eat_max graden
    de grond haalt, en de hoek van de kop erbij. Zo duikt een grote kop niet loodrecht de grond in."""
    M, s = G['bip'], G['s']
    A = M['A']
    drop = M['eat_drop']
    last = (float(A['eat_pitch']), float(A['eat_max']))
    for p in range(int(A['eat_pitch']), 76, 3):
        base = dino_bi_eat_pose(G, p, 0.0, drop)
        z0 = bip_low(G, base, BIP_CORE)
        prev = None
        for a in range(-30, int(A['eat_max']) + 1, 2):
            base['head']['rx'] = float(a)
            if (bip_low(G, base, ('head',)) - z0) / s < 0.0:
                if prev is None:
                    return float(p), float(a)
                a0, a1 = prev, float(a)
                for _ in range(8):
                    am = (a0 + a1) / 2
                    base['head']['rx'] = am
                    if (bip_low(G, base, ('head',)) - z0) / s < 0.0:
                        a1 = am
                    else:
                        a0 = am
                return float(p), a0
            prev = float(a)
        last = (float(p), float(A['eat_max']))
    return last


def dino_bi_pose(name, t, G):
    """Houding op lus-moment t (0..1) voor een tweevoeter; hoeken in graden om de wereld-assen."""
    bip_linear(G)
    M = G['bip']
    A, L = M['A'], M['L']
    w = 2 * math.pi * t
    sn, cs = math.sin(w), math.cos(w)
    blink = dino_lids(G, 1.0 if 0.60 <= t < 0.65 else 0.0)

    def tail(a1=5, a2=9, up=0.0, speed=1, ph=0.0):
        return {'tail1': {'rz': a1 * A['wag'] * math.sin(speed * w + ph), 'rx': up},
                'tail2': {'rz': a2 * A['wag'] * math.sin(speed * w + ph - 0.9), 'rx': up * 0.3}}

    def arms(fwd=0.0, out=0.0, fl=0.0, fr=0.0):
        a = A['arm']
        return {'leg_FL': {'rx': -(fwd + fl) * a, 'ry': -out * a}, 'leg_FR': {'rx': -(fwd + fr) * a, 'ry': out * a}}

    def stand(p):
        """Romp p graden voorover om de heup; de poten blijven recht onder de heup staan."""
        return {'body': {'rx': p}, 'leg_HL': {'rx': -p}, 'leg_HR': {'rx': -p}}

    def squat(drop, p):
        lp = bip_fold(M, L - drop, p)
        return {'body': {'rx': p, 'loc': (0, 0, -drop)}, 'leg_HL': lp, 'leg_HR': dict(lp)}

    if name == 'Idle':
        br = math.sin(w)
        pose = merge(stand(1.2 * br), tail(5, 9), blink, arms(3 + 3 * math.sin(2 * w)),
                     {'head': {'rz': A['look'] * sn, 'rx': -1.0 * br + 2 * math.sin(2 * w), 'ry': 3 * sn},
                      'tail1': {'rx': 1.5 * math.sin(w - 0.6)}})
        return bip_fix(G, pose)
    if name in ('Walk', 'Run'):
        run = name == 'Run'
        th = (A['run'] if run else A['walk']) * sn
        p = A['run_lean' if run else 'walk_lean'] + (2.5 if run else 1.5) * math.cos(2 * w)
        lift = min(M['step'] * (1.7 if run else 1.0), M['hide'])
        yaw, roll = A['yaw'] * (1.3 if run else 1.0), A['roll'] * (1.2 if run else 1.0)
        pose = merge(
            {'body': {'rx': p, 'rz': -yaw * sn, 'ry': -roll * cs, 'loc': (-A['shift'] * cs, 0, 0)},
             'leg_HL': {'rx': -th - p, 'ry': roll * cs, 'loc': (0, 0, lift * max(0.0, cs))},
             'leg_HR': {'rx': th - p, 'ry': roll * cs, 'loc': (0, 0, lift * max(0.0, -cs))},
             'head': {'rx': -p * 0.85 + (4 if run else 3) * math.cos(2 * w + 0.7), 'rz': yaw * 0.8 * sn,
                      'ry': roll * 0.5 * cs},
             'tail1': {'rz': (yaw + 4) * A['wag'] * math.sin(w + 0.5), 'rx': -p * 0.6 + 2 * math.cos(2 * w - 0.4)},
             'tail2': {'rz': (8 if run else 7) * A['wag'] * math.sin(w - 0.4), 'rx': 2 * math.cos(2 * w - 1.0)}},
            arms(-8 if run else 4, fl=(12 if run else 6) * sn, fr=-(12 if run else 6) * sn))
        return bip_fix(G, pose, hop=A['run_air'] * (0.5 - 0.5 * math.cos(2 * w)) if run else 0.0)
    if name == 'Eat':
        p0, a0 = M['eat_p'], M['eat_a']
        if A['tear']:   # vleeseter: omlaag, bijten, met een ruk omhoog en schudden
            ph = (2 * t) % 1.0
            low = dino_win(ph, 0.0, 0.24, 0.40, 0.64)
            yank = dino_win(ph, 0.40, 0.58, 0.74, 1.0)
            shake = math.sin(ph * 2 * math.pi * 5) * dino_win(ph, 0.44, 0.54, 0.70, 0.80)
            p = p0 * (0.45 + 0.55 * low) - 6 * yank
            a = a0 * low - 16 * yank
            pose = merge(dino_bi_eat_pose(G, p, a, M['eat_drop'] * (0.4 + 0.6 * low)), tail(3, 6, up=6 * yank),
                         arms(10 * low - 6 * yank), {'head': {'rz': 9 * shake, 'ry': 7 * shake}})
        else:           # planteneter: grazen met kleine hapjes
            nib = 0.5 - 0.5 * math.sin(3 * w)
            pose = merge(dino_bi_eat_pose(G, p0, a0 - A['peck'] * nib, M['eat_drop']), tail(4, 7), arms(8 + A['eat_arm']),
                         {'head': {'rz': 4 * math.sin(w)}})
            if A['eat_arm']:   # lange armen: op de voeten staan en de handen op de grond zetten
                pose = bip_fix(G, pose, ground=BIP_LEGS + ('body',))
                for bone in BIP_WINGS:
                    bip_touch(G, pose, bone, (bone,), 1, True)
                return pose
        return bip_fix(G, pose, ground=BIP_CORE)
    if name == 'Sit':
        p = A['sit_pitch']
        pose = merge(bip_rest(G, p, 'fold', None), blink, arms(6), tail(2, 4),
                     {'head': {'rx': -p * 0.8 + 2 * sn, 'rz': A['look'] * 0.8 * sn}})
        return dino_rest_tail(G, bip_fix(G, pose, ground=BIP_CORE))
    if name in ('Lie', 'Sleep'):
        base = bip_rest(G, A['lie_pitch'], 'fold', None)
        if name == 'Sleep':
            br = 0.5 + 0.5 * sn
            pose = merge(base, dino_lids(G, 1.0), arms(0),
                         {'body': {'rx': 0.8 * br},
                          'head': {'rx': M['sleep_a'] + 1.5 * sn, 'rz': -A['sleep_turn'], 'ry': A['sleep_tilt']},
                          'tail1': {'rz': A['curl'][0]}, 'tail2': {'rz': A['curl'][1]}})
        else:
            pose = merge(base, blink, arms(2), tail(2, 5),
                         {'head': {'rx': A['lie_head'] + 2 * math.sin(2 * w), 'rz': A['look'] * 0.7 * sn}})
        return dino_rest_tail(G, bip_fix(G, pose, ground=BIP_CORE))
    if name == 'Poop':
        squeeze = dino_lids(G, 1.0 if 0.30 <= t < 0.62 else 0.0)
        p = A['poop_pitch']
        pose = merge(squat(M['squat'], p), squeeze, arms(8),
                     {'body': {'rz': 1.5 * math.sin(6 * w)}, 'head': {'rx': -p * 0.6 - 3},
                      'tail1': {'rx': A['tail_up'], 'rz': 2 * math.sin(6 * w)}, 'tail2': {'rx': A['tail_up'] * 0.3}})
        return bip_fix(G, pose, ground=BIP_CORE)
    if name == 'Pee':
        p = A['poop_pitch'] * 0.5
        wig = math.sin(4 * w)
        pose = merge(squat(M['squat'] * 0.5, p), blink, arms(6),
                     {'body': {'rz': 3 * wig, 'ry': 2 * wig}, 'head': {'rx': -p * 0.5, 'rz': 10 + 3 * sn - 3 * wig},
                      'tail1': {'rx': A['tail_up'] * 0.6, 'rz': -18 + 6 * wig}, 'tail2': {'rz': -10}})
        return bip_fix(G, pose, ground=BIP_CORE)
    if name == 'Play':
        if A['roar']:
            return dino_roar(G, t, arms, squat, tail)
        return dino_bi_play(G, t, arms, squat, tail, stand)
    if name == 'Happy':
        hop = abs(math.sin(2 * w))
        pose = merge({'body': {'rx': -5 * hop}, 'leg_HL': {'rx': 5 * hop - 8 * hop}, 'leg_HR': {'rx': 5 * hop + 8 * hop}},
                     arms(14 + 22 * math.sin(4 * w), out=8), tail(16, 22, up=10 * hop, speed=4),
                     {'head': {'rx': -10 - 4 * hop, 'ry': 8 * sn}})
        return bip_fix(G, pose, hop=A['hop'] * hop)
    if name == 'Sad':
        pose = merge(stand(6), {'body': {'ry': 1.5 * sn}}, arms(-4),
                     {'head': {'rx': M['sad_a'], 'rz': 6 * sn},
                      'tail1': {'rx': -16, 'rz': 3 * sn}, 'tail2': {'rx': -12}})
        return dino_lift_tail(G, bip_fix(G, pose))
    return {}


def dino_roar(G, t, arms, squat, tail):
    """Brullen (clip Play): aanloop met de kop naar achteren (tot t = 0,2), dan met een ruk naar voren en
    de kop omhoog, brullen met een trillende kop en zwiepende staart (t = 0,25 tot 0,78), en terug naar rust."""
    M = G['bip']
    A = M['A']
    wind = dino_win(t, 0.0, 0.17, 0.19, 0.30)
    roar = dino_win(t, 0.20, 0.30, 0.76, 0.96)
    shake = math.sin(2 * math.pi * t * 13) * dino_win(t, 0.27, 0.34, 0.72, 0.84)
    lash = math.sin(2 * math.pi * t * 2.5)
    p = -12 * wind + 12 * roar
    drop = M['squat'] * (0.6 * wind + 0.4 * roar)
    pose = merge(squat(drop, p),
                 {'body': {'ry': 2 * shake, 'rz': 1.5 * shake},
                  'leg_HL': {'rx': -7 * roar}, 'leg_HR': {'rx': 7 * roar}},
                 arms(-18 * wind + 30 * roar, out=(14 + A['roar_arms']) * roar + 5 * shake),
                 {'head': {'rx': -26 * wind - p - 24 * roar + 3 * shake, 'rz': 5 * shake, 'ry': 4 * shake},
                  'tail1': {'rx': -8 * wind + 14 * roar, 'rz': 14 * roar * lash},
                  'tail2': {'rx': 8 * roar, 'rz': 18 * roar * math.sin(2 * math.pi * t * 2.5 - 0.9)}})
    return bip_fix(G, pose, ground=BIP_CORE)


def dino_bi_play(G, t, arms, squat, tail, stand):
    """Spelen voor de tweevoeters die niet brullen: om en om stampen met een sprongetje (stomp), toeteren met
    de kop omhoog (honk) of kopstoten oefenen (butt)."""
    M = G['bip']
    A = M['A']
    w = 2 * math.pi * t
    kind = A['play']
    if kind == 'honk':   # kop recht omhoog, kam naar achteren, en zwaaien op de maat
        up = dino_win(t, 0.05, 0.25, 0.75, 0.95)
        pose = merge(stand(-8 * up), arms(10 * up, out=6 * up), tail(10, 14, up=8 * up, speed=2),
                     {'head': {'rx': -34 * up + 8 * up, 'rz': 10 * up * math.sin(3 * w)}})
        return bip_fix(G, pose)
    if kind == 'butt':   # kop omlaag, en drie keer een kopstoot naar voren
        lowr = dino_win(t, 0.0, 0.15, 0.85, 1.0)
        jab = max(0.0, math.sin(3 * w)) * lowr
        pose = merge(stand(10 * lowr + 6 * jab), arms(6), tail(8, 12, up=6 * lowr, speed=3),
                     {'body': {'loc': (0, -0.05 * jab, 0)}, 'head': {'rx': 26 * lowr - 6 * jab}})
        return bip_fix(G, pose)
    # stomp: stamp links, stamp rechts, en een sprongetje met de staart omhoog
    step = math.sin(2 * w)
    lift_l, lift_r = max(0.0, step), max(0.0, -step)
    hop = max(0.0, math.sin(2 * math.pi * (t - 0.5))) if t >= 0.5 else 0.0
    pose = merge(stand(-3),
                 {'leg_HL': {'rx': -12 * lift_l, 'loc': (0, 0, M['step'] * 1.2 * lift_l)},
                  'leg_HR': {'rx': -12 * lift_r, 'loc': (0, 0, M['step'] * 1.2 * lift_r)},
                  'body': {'ry': 4 * step}},
                 arms(16 + 12 * math.sin(4 * w), out=6), tail(14, 20, up=8 + 10 * hop, speed=2),
                 {'head': {'rx': -8 + 6 * abs(step), 'rz': 8 * step}})
    return bip_fix(G, pose, hop=A['hop'] * 1.3 * hop)


DINO_SETUP = {'bi': dino_bi_setup}


def dino_add(name, **recipe):
    recipe['build'] = dino_build
    SPECIES[name] = recipe


# ---------------------------------------------------------------- koppen en patronen
def dino_jaws(c, sw, sl, sh, drop=0.10, teeth=4, jaw=0.10, tooth=1.0, nostril=True):
    """Snuit van een vleeseter: bovenkaak in de kleur van de kop, een donkere lachlijn, een lichte onderkaak
    die iets korter is, en witte tandjes die over de lachlijn hangen. sw, sl, sh = breedte, lengte (vanaf de
    voorkant van de kop) en hoogte van de bovenkaak; drop = hoogte van de onderkant boven de onderkant van
    de kop. Geeft de punt (y) en de bovenkant (z) van de snuit terug."""
    b, C, k = c.b, c.C, c.k
    face, hz, hh = c.face, c.hz, c.hh
    sy, sz = face - sl / 2 + 0.05 * k, hz - hh / 2 + sh / 2 + drop * k
    b.box('head', C['snout'], (sw, sl + 0.10 * k, sh), (0, sy, sz), bevel=0.3)
    jl, jh = sl + 0.16 * k, jaw * k
    b.box('head', C['mouth'], (sw * 0.94, jl - 0.03 * k, 0.03 * k), (0, sy + 0.05 * k, sz - sh / 2 + 0.004 * k), bevel=0)
    b.box('head', C['jaw'], (sw * 0.90, jl - 0.04 * k, jh), (0, sy + 0.06 * k, sz - sh / 2 - jh / 2 + 0.006 * k), bevel=0.3)
    tz = sz - sh / 2 - 0.004 * k
    for i in range(teeth):
        y = face - sl + 0.05 * k + i * (sl * 0.78 / max(1, teeth - 1))
        for sx in (1, -1):
            b.box('head', C['tooth'], (0.03 * k * tooth, 0.035 * k * tooth, 0.05 * k * tooth),
                  (sx * (sw / 2 - 0.018 * k), y, tz), taper=(2, 0.25, 1.0), hard=True, bevel=0)
    tip = face - sl
    if nostril:
        for sx in (1, -1):
            b.box('head', C['nostril'], (0.04 * k, 0.03 * k, 0.022 * k),
                  (sx * min(0.07 * k, sw * 0.28), tip + 0.05 * k, sz + sh / 2), bevel=0)
    return tip, sz + sh / 2


def dino_beak(c, sw, sl, sh, drop=0.06, wide=1.0, line=True):
    """Snuit van een planteneter: een snuit met een lichte snavelpunt (wide > 1: een eendensnavel),
    een lachlijntje opzij en neusgaten. Geeft de punt (y) en de bovenkant (z) terug."""
    b, C, k = c.b, c.C, c.k
    face, hz, hh = c.face, c.hz, c.hh
    sy, sz = face - sl / 2 + 0.05 * k, hz - hh / 2 + sh / 2 + drop * k
    b.box('head', C['snout'], (sw, sl + 0.10 * k, sh), (0, sy, sz), bevel=0.3)
    tip = face - sl
    b.box('head', C['beak'], (sw * wide, 0.11 * k, sh * 0.80), (0, tip + 0.035 * k, sz - sh * 0.08), bevel=0.35, seg=1)
    if line:
        for sx in (1, -1):
            b.box('head', C['mouth'], (0.012 * k, sl * 0.70, 0.016 * k), (sx * (sw / 2 + 0.004 * k), sy + sl * 0.10, sz - sh * 0.18),
                  bevel=0)
    for sx in (1, -1):
        b.box('head', C['nostril'], (0.035 * k, 0.03 * k, 0.02 * k), (sx * sw * 0.24, tip + 0.11 * k, sz + sh / 2), bevel=0)
    return tip, sz + sh / 2


def dino_pattern(c, width=0.08, keep=0.36):
    """Strepen over rug en staart, en vlekjes, uit de variant: stripes (plekken langs de romp, -0.5..0.5),
    tail_stripes ((stuk, plek)), spots ((plek, x) boven op de rug) en flank ((plek, x, hoogte) opzij)."""
    C, P = c.C, c.P
    for y in P.get('stripes', ()):
        dino_stripe(c, C['stripe'], y * c.tl, width, keep=keep)
    for part, f in P.get('tail_stripes', ()):
        dino_tail_band(c, C['stripe'], part, f, width * 0.8, keep=0.62)
    for y, x in P.get('spots', ()):
        dino_spot(c, C['spot'], y * c.tl, x, size=(0.075, 0.075))
    for y, x, z in P.get('flank', ()):
        dino_spot(c, C['spot'], y * c.tl, x, z * c.th, size=(0.085, 0.075))


def dino_brows(c, col, x=0.13, w=0.13, back=0.03):
    """Wenkbrauwbulten boven de ogen."""
    k = c.k
    for sx in (1, -1):
        c.b.box('head', col, (w * k, 0.11 * k, 0.06 * k), (sx * x * k, c.face + back * k, c.hz + c.hh / 2 - 0.01 * k),
                bevel=0.4, seg=1)


def dino_icon(c, low):
    """Kopplaatje (modus icons): render_icons houdt alleen over wat aan het kop-bot hangt. Bij stegosaurus,
    ankylosaurus en spinosaurus zit het herkenbaarste aan de romp (platen, pantser, zeil): alleen voor dat
    plaatje gaat de romp mee aan het kop-bot (net als bij sea_icon), en het beeld begint op hoogte low.
    In de modellen voor het spel verandert er niets."""
    if globals().get('mode') != 'icons':
        return
    bm = c.b.bm
    dv = bm.verts.layers.deform.verify()
    bi, hi = BONES.index('body'), BONES.index('head')
    for v in bm.verts:
        if bi in v[dv]:
            del v[dv][bi]
            v[dv][hi] = 1.0
    # de bouwfunctie meet de romp op aan het romp-bot: een blokje binnenin houdt die maten geldig
    c.b.box('body', c.C['body'], (0.02, 0.02, 0.02), c.tc, bevel=0)
    c.extra['icon_low'] = low


def dino_cheeks(c, col, z=-0.04, y=0.13):
    """Blosjes opzij van de kop."""
    k = c.k
    for sx in (1, -1):
        c.b.box('head', col, (0.02 * k, 0.09 * k, 0.05 * k), (sx * (c.hw / 2 + 0.002), c.face + y * k, c.hz + z * k), seg=1)


# ---------------------------------------------------------------- tyrannosaurus
def trex_decor(c):
    dino_bi_core(c)
    C, P, k = c.C, c.P, c.k
    dino_jaws(c, c.hw * 0.86, 0.36 * k * P.get('snout_k', 1.0), c.hh * 0.52, drop=0.10, teeth=P.get('teeth', 4))
    dino_brows(c, C['brow'])
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'])
    dino_pattern(c, width=0.09, keep=0.32)


dino_add('trex', decor=trex_decor, plan='bi', view=1.6,
         dims=dict(L=0.66, hip=(0.10, 0.21), torso=(0.60, 1.00, 0.62), torso_at=(-0.08, 0.22), tilt=14,
                   chest=(0.56, 0.40, 0.56, -0.38, 0.34), haunch=(0.25, 0.52, 0.56), haunch_at=(0.26, 0.03),
                   shin=(0.19, 0.21), shin_top=0.08, foot=(0.25, 0.30, 0.08), toes=(3, 0.12),
                   arm=((0.24, -0.42, 0.18), 0.12, 0.11, 0.065),
                   neck_from=(-0.46, 0.42), neck_to=(-0.20, 0.22), neck=(0.36, 0.34, 0.9),
                   head=(0.50, 0.44, 0.42), head_off=(-0.10, 0.12), eye=(0.13, 0.11, 0.085), icon_neck=0.10,
                   tail=((0.42, 0.18), -8, 2, 0.48, 0.46, (0.40, 0.36), (0.25, 0.23)), tail_tip=0.16,
                   pose=dict(tear=True, roar=True, eat_pitch=30, eat_max=52, sit_pitch=-10, lie_pitch=10, lie_head=8)),
         col=dict(claw='#F3EAD0', tooth='#FFFFFF', mouth='#6A2E2E', nostril='#2A3A22'),
         variants={
             'male':    dict(s=1.60, teeth=4, stripes=(-0.30, -0.10, 0.10, 0.30), tail_stripes=((1, 0.3), (1, 0.75), (2, 0.3)),
                             col=dict(body='#4E9E48', stripe='#2E6E34', belly='#EADBA0', jaw='#E3D196', brow='#3E8A3E')),
             'female':  dict(s=1.50, teeth=4, cheeks=True, stripes=(-0.25, 0.0, 0.25), tail_stripes=((1, 0.4), (2, 0.25)),
                             col=dict(body='#5AAE86', stripe='#3D8068', belly='#F0E4B8', jaw='#E8D9A8', brow='#4C9A76',
                                      cheek='#F2A0A0')),
             'young_m': dict(s=0.84, head_k=1.34, leg_k=0.86, body_l=0.84, neck_k=0.7, tail_k=0.78, snout_k=0.72,
                             eye_k=1.3, teeth=3, spots=((-0.2, 0.12), (0.05, -0.1), (0.28, 0.08)),
                             flank=((-0.15, 1, 0.1), (0.2, -1, 0.05)),
                             col=dict(body='#7CC45A', spot='#B6E07A', belly='#F2EDB6', jaw='#ECE4A8', brow='#6AB44E')),
             'young_f': dict(s=0.84, head_k=1.34, leg_k=0.86, body_l=0.84, neck_k=0.7, tail_k=0.78, snout_k=0.72,
                             eye_k=1.3, teeth=3, cheeks=True, spots=((-0.15, -0.1), (0.15, 0.11)),
                             flank=((0.0, 1, 0.08), (0.05, -1, 0.1)),
                             col=dict(body='#8ED1A0', spot='#C8EEC0', belly='#F6F0C8', jaw='#EFE8BC', brow='#78BE8C',
                                      cheek='#F5A8B0')),
         })


# ---------------------------------------------------------------- velociraptor
def raptor_decor(c):
    dino_bi_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_jaws(c, c.hw * 0.74, 0.27 * k * P.get('snout_k', 1.0), c.hh * 0.46, drop=0.07, teeth=P.get('teeth', 3), jaw=0.08,
              tooth=0.8)
    fc = (C['feather'], C['feather2'])
    # veren: een kuif die van de kop naar achteren omhoog waaiert
    n, ck = P.get('crest', 3), P.get('crest_k', 1.0)
    for i in range(n):
        f = (i + 0.5) / n
        base = Vector((0, c.hcy + (f - 0.62) * c.hl * 0.8, c.hz + c.hh / 2 - 0.03 * k))
        ln = (0.09 + 0.07 * math.sin(math.pi * f)) * k * ck
        ice_stick(b, 'head', fc[i % 2], base, base + Vector((0, ln * 0.75, ln)), 0.05 * k, tip=0.45, ext=0.0)
    # veren onder de onderarm: twee platte plaatjes, als kleine vleugeltjes
    wk = P.get('wing_k', 1.0)
    for bone, S, E, H in c.extra['arms']:
        for j, (f, h) in enumerate(((0.35, 0.13), (0.85, 0.10))):
            p = E + (H - E) * f
            hh_ = h * wk
            b.box(bone, fc[j % 2], (0.024, 0.10, hh_), (p.x, p.y + 0.03, p.z - hh_ / 2 + 0.01), seg=1, taper=(2, 0.6, 1.0),
                  hard=True)
    # sikkelklauw: een grote omhoog gebogen klauw aan de binnenste teen
    fw, fl, fh = c.D['foot']
    for bone, x, y in c.legs:
        sx = 1 if x > 0 else -1
        p = Vector((x - sx * fw * 0.30, y - fl * 0.30, fh * 0.9))
        ice_stick(b, bone, C['sickle'], p, p + Vector((0, -0.04, 0.09)), 0.04, tip=0.3, ext=0.01)
    # waaier van veren aan de punt van de staart
    T = c.tail
    b.box('tail2', fc[0], (0.20 * P.get('fan_k', 1.0), 0.18, 0.03), T.end - T.d2 * 0.08, rx=T.a2, seg=1,
          taper=(1, 0.5, 1.0), hard=True)
    if P.get('fluff'):   # jong: pluisje op de kop
        b.ball('head', fc[1], (0.07 * k, 0.07 * k, 0.05 * k), (0, c.hcy + 0.02 * k, c.hz + c.hh / 2 + 0.01 * k), sub=1)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.03, y=0.10)
    dino_pattern(c, width=0.05, keep=0.4)


dino_add('raptor', decor=raptor_decor, plan='bi', view=1.0,
         dims=dict(L=0.42, hip=(0.04, 0.12), torso=(0.30, 0.56, 0.31), torso_at=(-0.06, 0.12), tilt=8,
                   haunch=(0.13, 0.28, 0.30), haunch_at=(0.14, 0.02), shin=(0.085, 0.095), shin_top=0.06,
                   foot=(0.13, 0.18, 0.05), toes=(3, 0.07), arm=((0.15, -0.22, 0.08), 0.11, 0.14, 0.048),
                   neck_from=(-0.24, 0.18), neck_to=(-0.10, 0.20), neck=(0.15, 0.15, 0.85),
                   head=(0.24, 0.28, 0.22), head_off=(-0.10, 0.07), eye=(0.068, 0.04, 0.062), icon_neck=0.08,
                   tail=((0.24, 0.11), -3, 1, 0.40, 0.44, (0.19, 0.17), (0.12, 0.11)), tail_tip=0.3,
                   pose=dict(tear=True, roar=True, walk=26, run=40, run_lean=14, eat_pitch=28, eat_max=60, hop=0.14,
                             run_air=0.05, arm=1.4, yaw=4, lie_pitch=6, lie_head=8, roar_arms=20)),
         col=dict(claw='#3A3330', tooth='#FFFFFF', mouth='#5A2A2A', sickle='#F5EEDC'),
         variants={
             'male':    dict(s=0.98, teeth=3, crest=3, stripes=(-0.25, -0.05, 0.15, 0.35),
                             tail_stripes=((1, 0.25), (1, 0.7), (2, 0.2), (2, 0.55)),
                             col=dict(body='#E0883A', stripe='#8A4520', belly='#F6E3B4', feather='#2B8FD8',
                                      feather2='#F2C53A')),
             'female':  dict(s=0.92, teeth=3, crest=3, crest_k=0.8, cheeks=True, spots=((-0.2, 0.06), (0.0, -0.06), (0.2, 0.05)),
                             flank=((-0.15, 1, 0.1), (0.1, -1, 0.12), (0.25, 1, 0.0)),
                             tail_stripes=((1, 0.4), (2, 0.3)),
                             col=dict(body='#D8B06A', stripe='#9A6A3A', spot='#A8763E', belly='#F8ECCB', feather='#45B26A',
                                      feather2='#E8DC5A', cheek='#F2A08A')),
             'young_m': dict(s=0.52, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.75, eye_k=1.3,
                             teeth=2, crest=2, crest_k=0.6, wing_k=0.6, fan_k=0.7, fluff=True,
                             spots=((-0.15, 0.06), (0.15, -0.05)),
                             col=dict(body='#F0A860', spot='#FFD08A', belly='#FBF0D2', feather='#5FB2F2', feather2='#FFE07A')),
             'young_f': dict(s=0.52, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.75, eye_k=1.3,
                             teeth=2, crest=2, crest_k=0.6, wing_k=0.6, fan_k=0.7, fluff=True, cheeks=True,
                             spots=((-0.1, -0.06), (0.18, 0.05)),
                             col=dict(body='#E8C88A', spot='#C89A5A', belly='#FCF4DC', feather='#7ACB8A', feather2='#F4EC8A',
                                      cheek='#F5A898')),
         })


# ---------------------------------------------------------------- spinosaurus
def spino_decor(c):
    dino_bi_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    tip, top = dino_jaws(c, 0.19 * k, 0.46 * k * P.get('snout_k', 1.0), 0.12 * k, drop=0.05, teeth=P.get('teeth', 5),
                         jaw=0.07, tooth=0.8)
    # langwerpig bultje boven op de snuit, vlak voor de ogen
    b.box('head', C['stripe'], (0.06 * k, 0.18 * k, 0.06 * k), (0, c.face - 0.08 * k, top + 0.015 * k), bevel=0.45, seg=1)
    # zeil: een vlies in boogvorm met stekels erin die er net bovenuit steken, om en om in twee kleuren
    hs = [h * P.get('sail_k', 1.0) for h in (0.24, 0.40, 0.50, 0.50, 0.40, 0.24)]
    n, seg_l = len(hs), 0.15 * c.bl_k
    for i, h in enumerate(hs):
        y = (i - (n - 1) / 2) * seg_l - 0.04
        p = dino_tloc(c, y, c.th / 2 - 0.05 + (h + 0.03) / 2)
        b.box('body', C['sail2'], (0.035, seg_l + 0.02, h + 0.02), p, rx=-c.tilt, taper=(2, 1.0, 0.8), hard=True, seg=1)
        q = dino_tloc(c, y, c.th / 2 - 0.05 + (h + 0.10) / 2)
        b.box('body', C['sail'], (0.05, 0.045, h + 0.10), q, rx=-c.tilt, taper=(2, 1.0, 0.45), hard=True, seg=1)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.02, y=0.10)
    dino_pattern(c, width=0.08, keep=0.34)
    dino_icon(c, c.hz - c.hh / 2 - 0.04 * k)


dino_add('spino', decor=spino_decor, plan='bi', view=1.55,
         dims=dict(L=0.50, hip=(0.10, 0.18), torso=(0.48, 1.06, 0.50), torso_at=(-0.12, 0.20), tilt=6,
                   haunch=(0.20, 0.42, 0.44), haunch_at=(0.22, 0.03), shin=(0.15, 0.17), shin_top=0.07,
                   foot=(0.20, 0.26, 0.07), toes=(3, 0.10), arm=((0.21, -0.52, 0.10), 0.16, 0.16, 0.07),
                   neck_from=(-0.58, 0.30), neck_to=(-0.24, 0.14), neck=(0.26, 0.26, 0.85),
                   head=(0.30, 0.32, 0.28), head_off=(-0.10, 0.06), eye=(0.085, 0.07, 0.072), icon_neck=0.10,
                   tail=((0.48, 0.16), -6, 0, 0.52, 0.56, (0.34, 0.32), (0.15, 0.26)), tail_tip=0.3,
                   pose=dict(tear=True, roar=True, walk=20, eat_pitch=24, eat_max=56, sit_pitch=-8, lie_pitch=4, lie_head=6)),
         col=dict(claw='#F0E6CC', tooth='#FFFFFF', mouth='#5A2A2A', nostril='#2A3040'),
         variants={
             'male':    dict(s=1.42, teeth=5, stripes=(-0.36, -0.18, 0.18, 0.36),
                             tail_stripes=((1, 0.3), (1, 0.7), (2, 0.25), (2, 0.6)),
                             col=dict(body='#5B7FA8', stripe='#3E5C82', belly='#E4ECF2', jaw='#DCE4EC', crest='#E2553A',
                                      sail='#E8553A', sail2='#F59A3A')),
             'female':  dict(s=1.33, teeth=5, sail_k=0.8, cheeks=True, spots=((-0.3, 0.1), (0.3, -0.1)),
                             tail_stripes=((1, 0.4), (2, 0.3)),
                             col=dict(body='#6E9AB0', stripe='#4E7A92', spot='#4E7A92', belly='#EDF3F5', jaw='#E4ECEF',
                                      crest='#F08A3A', sail='#F28C3C', sail2='#F7C25A', cheek='#F2A0A0')),
             'young_m': dict(s=0.74, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.7, eye_k=1.3,
                             teeth=3, sail_k=0.5, spots=((-0.2, 0.1), (0.1, -0.1)),
                             col=dict(body='#7FA2CA', spot='#B4CCE6', belly='#F0F5F8', jaw='#E8EEF3', crest='#F07A5A',
                                      sail='#F2785A', sail2='#F8B260')),
             'young_f': dict(s=0.74, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.7, eye_k=1.3,
                             teeth=3, sail_k=0.45, cheeks=True, spots=((-0.1, -0.1), (0.2, 0.1)),
                             col=dict(body='#8DBACB', spot='#C2DEE8', belly='#F3F8F9', jaw='#EAF1F3', crest='#F4A05A',
                                      sail='#F6A25A', sail2='#FAD27A', cheek='#F5A8B0')),
         })


# ---------------------------------------------------------------- dilophosaurus
def dilo_decor(c):
    dino_bi_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    tip, top = dino_jaws(c, c.hw * 0.70, 0.30 * k * P.get('snout_k', 1.0), c.hh * 0.48, drop=0.07, teeth=P.get('teeth', 3),
                         jaw=0.08, tooth=0.8)
    # twee kammen naast elkaar, van de snuit tot boven op de kop
    ch = P.get('crest', 0.13) * k
    for sx in (1, -1):
        p0 = Vector((sx * 0.05 * k, tip + 0.07 * k, top - 0.01 * k))
        p1 = Vector((sx * 0.05 * k, c.hcy + 0.05 * k, c.hz + c.hh / 2 - 0.01 * k))
        dino_beam(b, 'head', C['crest'], p0, p1, 0.03 * k, ch * 2, k0=0.5, seg=1, bevel=0.45)
    # nekkraag: twee waaiers opzij achter de kop, met een rand in een tweede kleur
    fr = P.get('frill', 0.0)
    if fr:
        fw, fh = 0.22 * k * fr, 0.26 * k * fr
        for sx in (1, -1):
            p = Vector((sx * (c.hw / 2 + fw * 0.30), c.hcy + c.hl / 2 - 0.03 * k, c.hz - 0.01 * k))
            n0 = len(b.bm.verts)
            b.ball('head', C['frill2'], (fw / 2 + 0.018 * k, 0.014 * k, fh / 2 + 0.018 * k), Vector((0, 0.012 * k, 0)), sub=1)
            b.ball('head', C['frill'], (fw / 2, 0.02 * k, fh / 2), Vector((0, 0, 0)), sub=1)
            for dx, dz, r in ((0.10, 0.18, 0.05), (-0.12, 0.10, 0.04), (0.02, -0.16, 0.045)):
                b.ball('head', C['frill2'], (r * k * fr, 0.012 * k, r * k * fr), Vector((dx * fw, -0.016 * k, dz * fh)), sub=1)
            sea_turn(b, n0, rz=sx * 22, loc=p)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.03, y=0.11)
    dino_pattern(c, width=0.07, keep=0.38)


dino_add('dilo', decor=dilo_decor, plan='bi', view=1.15,
         dims=dict(L=0.48, hip=(0.06, 0.15), torso=(0.38, 0.72, 0.40), torso_at=(-0.08, 0.15), tilt=10,
                   haunch=(0.16, 0.34, 0.36), haunch_at=(0.17, 0.03), shin=(0.11, 0.12), shin_top=0.07,
                   foot=(0.16, 0.22, 0.06), toes=(3, 0.10), arm=((0.18, -0.32, 0.10), 0.13, 0.13, 0.055),
                   neck_from=(-0.34, 0.24), neck_to=(-0.15, 0.20), neck=(0.20, 0.20, 0.85),
                   head=(0.28, 0.32, 0.26), head_off=(-0.10, 0.08), eye=(0.075, 0.05, 0.068), icon_neck=0.08,
                   tail=((0.32, 0.14), -6, 0, 0.46, 0.50, (0.24, 0.22), (0.15, 0.14)), tail_tip=0.22,
                   pose=dict(tear=True, roar=True, walk=24, run=38, eat_pitch=28, eat_max=60, hop=0.12, lie_pitch=8, lie_head=8)),
         col=dict(claw='#F0E6CC', tooth='#FFFFFF', mouth='#5A2A2A', nostril='#2A3A22'),
         variants={
             'male':    dict(s=1.12, teeth=3, crest=0.15, frill=1.0, stripes=(-0.3, -0.12, 0.06, 0.24),
                             tail_stripes=((1, 0.3), (1, 0.7), (2, 0.3), (2, 0.65)),
                             col=dict(body='#A6C64A', stripe='#3E6A2A', belly='#F4EFC0', jaw='#ECE6B4', crest='#E0402A',
                                      frill='#F7B23B', frill2='#E0402A')),
             'female':  dict(s=1.05, teeth=3, crest=0.11, frill=0.75, cheeks=True, spots=((-0.2, 0.08), (0.0, -0.08), (0.2, 0.06)),
                             tail_stripes=((1, 0.4), (2, 0.4)),
                             col=dict(body='#6DB88E', stripe='#3E7A5A', spot='#3E7A5A', belly='#F2F2CC', jaw='#E8EAC0',
                                      crest='#F06A4A', frill='#F2D04A', frill2='#F06A4A', cheek='#F2A0A0')),
             'young_m': dict(s=0.60, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.75, eye_k=1.3,
                             teeth=2, crest=0.07, spots=((-0.15, 0.08), (0.15, -0.07)),
                             col=dict(body='#C2DE70', spot='#86AE3E', belly='#FAF6D4', jaw='#F2EEC8', crest='#F07A5A')),
             'young_f': dict(s=0.60, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.75, eye_k=1.3,
                             teeth=2, crest=0.06, cheeks=True, spots=((-0.1, -0.08), (0.18, 0.07)),
                             col=dict(body='#9AD4AE', spot='#5EA67E', belly='#F8F8DC', jaw='#F0F0D0', crest='#F48A6A',
                                      cheek='#F5A8B0')),
         })


# ---------------------------------------------------------------- parasaurolophus
def parasaur_decor(c):
    dino_bi_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_beak(c, 0.24 * k, 0.26 * k * P.get('snout_k', 1.0), 0.16 * k, drop=0.06, wide=1.3)
    # lange holle kam die van de kop schuin naar achteren omhoog loopt, met een lichter puntje
    ln, ca = P.get('crest', 0.6) * k, P.get('crest_a', 30)
    p0 = Vector((0, c.hcy - 0.10 * k, c.hz + c.hh / 2 - 0.07 * k))
    p1 = p0 + dino_dir(ca) * ln
    dino_beam(b, 'head', C['crest'], p0, p1, 0.10 * k, 0.13 * k, k1=0.85, ext=0.02)
    if ln > 0.15 * k:
        b.box('head', C['crest2'], (0.10 * k, 0.11 * k, 0.12 * k), p1 + dino_dir(ca) * 0.02 * k, rx=ca, bevel=0.45, seg=1)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.03, y=0.12)
    dino_pattern(c, width=0.09, keep=0.34)


dino_add('parasaur', decor=parasaur_decor, plan='bi', view=1.4,
         dims=dict(L=0.56, hip=(0.08, 0.18), torso=(0.50, 0.92, 0.52), torso_at=(-0.08, 0.20), tilt=8,
                   haunch=(0.20, 0.42, 0.46), haunch_at=(0.22, 0.04), shin=(0.15, 0.17), shin_top=0.07,
                   foot=(0.20, 0.24, 0.07), toes=(3, 0.09), claws=False, arm=((0.22, -0.40, 0.10), 0.18, 0.15, 0.07),
                   neck_from=(-0.44, 0.30), neck_to=(-0.16, 0.24), neck=(0.26, 0.26, 0.85),
                   head=(0.28, 0.32, 0.28), head_off=(-0.08, 0.08), eye=(0.08, 0.06, 0.07), icon_neck=0.08,
                   tail=((0.38, 0.16), -8, -2, 0.50, 0.50, (0.32, 0.32), (0.20, 0.20)), tail_tip=0.22,
                   pose=dict(play='honk', eat_pitch=26, eat_max=62, walk=20, lie_pitch=6, lie_head=8, eat_arm=14)),
         col=dict(claw='#E8DCC0', mouth='#7A4A30', nostril='#5A3A20'),
         variants={
             'male':    dict(s=1.42, crest=0.62, stripes=(-0.30, -0.12, 0.06, 0.24), tail_stripes=((1, 0.3), (1, 0.7), (2, 0.3)),
                             col=dict(body='#DE7A4A', stripe='#9E4428', belly='#F8E2C4', crest='#F2B43A', crest2='#FFE28A',
                                      beak='#F2C890', foot='#A85A34')),
             'female':  dict(s=1.34, crest=0.42, crest_a=26, cheeks=True, spots=((-0.25, 0.1), (0.0, -0.1), (0.25, 0.08)),
                             tail_stripes=((1, 0.4), (2, 0.35)),
                             col=dict(body='#EAA06A', stripe='#B4643E', spot='#C06E44', belly='#FAEAD4', crest='#F7D25A',
                                      crest2='#FFF0A8', beak='#F6D4A4', foot='#B8724A', cheek='#F2A08A')),
             'young_m': dict(s=0.74, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.8, eye_k=1.3,
                             crest=0.14, spots=((-0.15, 0.1), (0.15, -0.1)),
                             col=dict(body='#EE9A6E', spot='#FFCAA4', belly='#FBEEDC', crest='#F4C24A', crest2='#FFE28A',
                                      beak='#F6D6AE', foot='#C47A52')),
             'young_f': dict(s=0.74, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.8, eye_k=1.3,
                             crest=0.10, cheeks=True, spots=((-0.1, -0.1), (0.2, 0.1)),
                             col=dict(body='#F2B892', spot='#DE8E64', belly='#FCF2E6', crest='#F8DA6A', crest2='#FFF0A8',
                                      beak='#F8DEC0', foot='#CC8C64', cheek='#F5A898')),
         })


# ---------------------------------------------------------------- pachycephalosaurus
def pachy_decor(c):
    dino_bi_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_beak(c, 0.19 * k, 0.14 * k, 0.12 * k, drop=0.03)
    # dikke ronde koepel boven op de kop, met een krans van knobbels erachter en opzij
    dk = P.get('dome', 1.0)
    dw, dl, dh = c.hw * 1.04, c.hl * 1.0, 0.24 * k * dk
    dc = Vector((0, c.hcy + 0.03 * k, c.hz + c.hh / 2 + dh / 2 - 0.10 * k))
    b.box('head', C['dome'], (dw, dl, dh + 0.10 * k), dc, bevel=0.48)
    for a in P.get('knobs', (-70, -35, 0, 35, 70)):
        r = math.radians(a)
        base = dc + Vector((math.sin(r) * dw * 0.46, math.cos(r) * dl * 0.46, -dh * 0.30))
        out = Vector((math.sin(r), math.cos(r), 0.25)).normalized()
        ice_stick(b, 'head', C['knob'], base, base + out * 0.075 * k, 0.05 * k, tip=0.4, ext=0.0)
    for sx in (1, -1):   # twee knobbeltjes op de snuit
        b.box('head', C['knob'], (0.035 * k, 0.035 * k, 0.03 * k), (sx * 0.05 * k, c.face - 0.04 * k, c.hz + 0.04 * k),
              bevel=0.4, seg=1)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.05, y=0.10)
    dino_pattern(c, width=0.07, keep=0.36)


dino_add('pachy', decor=pachy_decor, plan='bi', view=1.0,
         dims=dict(L=0.42, hip=(0.05, 0.14), torso=(0.40, 0.62, 0.40), torso_at=(-0.04, 0.16), tilt=12,
                   haunch=(0.16, 0.32, 0.36), haunch_at=(0.18, 0.03), shin=(0.12, 0.13), shin_top=0.06,
                   foot=(0.16, 0.20, 0.06), toes=(3, 0.08), claws=False, arm=((0.18, -0.26, 0.12), 0.12, 0.11, 0.055),
                   neck_from=(-0.28, 0.24), neck_to=(-0.13, 0.16), neck=(0.22, 0.22, 0.85),
                   head=(0.30, 0.30, 0.26), head_off=(-0.08, 0.08), eye=(0.08, 0.02, 0.072), icon_neck=0.06,
                   tail=((0.30, 0.14), -6, 0, 0.40, 0.42, (0.24, 0.22), (0.15, 0.14)), tail_tip=0.22,
                   pose=dict(play='butt', eat_pitch=26, eat_max=62, walk=24, hop=0.14, lie_pitch=10, lie_head=8)),
         col=dict(claw='#E8DCC0', mouth='#6A4028', nostril='#5A3A20'),
         variants={
             'male':    dict(s=1.02, dome=1.0, spots=((-0.25, 0.08), (-0.05, -0.08), (0.15, 0.07), (0.32, -0.05)),
                             flank=((-0.15, 1, 0.1), (0.05, -1, 0.05), (0.2, 1, 0.0)), tail_stripes=((1, 0.4), (2, 0.3)),
                             col=dict(body='#C9844A', spot='#E8AE6E', stripe='#9A5E32', belly='#F6E4C4', dome='#EDB25E',
                                      knob='#8A522C', beak='#E8C496', foot='#9A5E32')),
             'female':  dict(s=0.96, dome=0.75, cheeks=True, stripes=(-0.25, 0.0, 0.25), tail_stripes=((1, 0.35), (2, 0.3)),
                             col=dict(body='#B9A260', stripe='#8A7440', belly='#F8F0D4', dome='#E8D08A', knob='#7A6438',
                                      beak='#F6E8C4', foot='#8A7440', cheek='#F2A08A')),
             'young_m': dict(s=0.56, head_k=1.30, leg_k=0.86, body_l=0.84, neck_k=0.8, tail_k=0.8, eye_k=1.3, dome=0.45,
                             knobs=(-50, 0, 50), spots=((-0.1, 0.07), (0.15, -0.06)),
                             col=dict(body='#DDA060', spot='#F4CC8E', belly='#FBF0D8', dome='#F6D488', knob='#B07A44',
                                      beak='#F6E8C8', foot='#B07A44')),
             'young_f': dict(s=0.56, head_k=1.30, leg_k=0.86, body_l=0.84, neck_k=0.8, tail_k=0.8, eye_k=1.3, dome=0.4,
                             knobs=(-50, 0, 50), cheeks=True, spots=((-0.15, -0.06), (0.1, 0.07)),
                             col=dict(body='#CDBA78', spot='#E6D69E', belly='#FCF6E0', dome='#F0DC9C', knob='#9A8450',
                                      beak='#F8EED4', foot='#9A8450', cheek='#F5A898')),
         })


# ---------------------------------------------------------------- iguanodon
def iguanodon_decor(c):
    dino_bi_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_beak(c, 0.20 * k, 0.30 * k * P.get('snout_k', 1.0), 0.17 * k, drop=0.05)
    # duimstekel: een witte punt die van de hand schuin omhoog en naar binnen steekt
    sk = P.get('spike', 1.0)
    for bone, S, E, H in c.extra['arms']:
        sx = 1 if S.x > 0 else -1
        p = H + Vector((-sx * 0.015, 0.0, 0.01))
        ice_stick(b, bone, C['spike'], p, p + Vector((-sx * 0.05, -0.03, 0.11)) * sk, 0.05 * max(sk, 0.6), tip=0.3, ext=0.01)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.04, y=0.12)
    dino_pattern(c, width=0.09, keep=0.34)


dino_add('iguanodon', decor=iguanodon_decor, plan='bi', view=1.4,
         dims=dict(L=0.56, hip=(0.08, 0.19), torso=(0.50, 0.96, 0.52), torso_at=(-0.10, 0.20), tilt=10,
                   haunch=(0.20, 0.42, 0.46), haunch_at=(0.22, 0.04), shin=(0.15, 0.17), shin_top=0.07,
                   foot=(0.21, 0.24, 0.07), toes=(3, 0.09), claws=False, arm=((0.22, -0.46, 0.10), 0.22, 0.20, 0.08),
                   neck_from=(-0.48, 0.30), neck_to=(-0.18, 0.22), neck=(0.26, 0.26, 0.85),
                   head=(0.26, 0.34, 0.28), head_off=(-0.10, 0.06), eye=(0.072, 0.07, 0.07), icon_neck=0.08,
                   tail=((0.40, 0.16), -8, -2, 0.52, 0.52, (0.32, 0.32), (0.20, 0.20)), tail_tip=0.22,
                   pose=dict(play='stomp', eat_pitch=30, eat_max=60, walk=20, arm=0.8, lie_pitch=8, lie_head=8, eat_arm=24)),
         col=dict(claw='#E8DCC0', mouth='#4A5A30', nostril='#3A4A28', spike='#F6EEDA'),
         variants={
             'male':    dict(s=1.30, stripes=(-0.32, -0.14, 0.04, 0.22), tail_stripes=((1, 0.3), (1, 0.7), (2, 0.3)),
                             col=dict(body='#4FA88E', stripe='#2E7A64', belly='#EEEBC8', beak='#E6DCB0', foot='#3E8C74')),
             'female':  dict(s=1.22, cheeks=True, spike=0.85, spots=((-0.25, 0.1), (0.0, -0.1), (0.25, 0.08)),
                             tail_stripes=((1, 0.4), (2, 0.35)),
                             col=dict(body='#7EBFAE', stripe='#4E9482', spot='#4E9482', belly='#F2F2D8', beak='#EEE6C6',
                                      foot='#62A492', cheek='#F2A0A0')),
             'young_m': dict(s=0.68, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.75, eye_k=1.3,
                             spike=0.5, spots=((-0.15, 0.1), (0.15, -0.1)),
                             col=dict(body='#78C4AA', spot='#B4E2D2', belly='#F6F4DA', beak='#F0E8C8', foot='#5EA890')),
             'young_f': dict(s=0.68, head_k=1.32, leg_k=0.86, body_l=0.84, neck_k=0.75, tail_k=0.8, snout_k=0.75, eye_k=1.3,
                             spike=0.45, cheeks=True, spots=((-0.1, -0.1), (0.2, 0.1)),
                             col=dict(body='#A2D6C6', spot='#D0EEE4', belly='#F8F8E6', beak='#F2EED6', foot='#84BCAA',
                                      cheek='#F5A8B0')),
         })


# ---------------------------------------------------------------- viervoeters: vaste onderdelen
def dino_q_core(c):
    """De vaste onderdelen van een viervoeter, uit dims: romp, buik, schouders en billen, vier zuilpoten met
    zolen en nagels, nek, kop, ogen en staart. Voor- en achterpoten mogen anders lang zijn: de romp ligt
    dan schuin (tilt). Daarna tekent de soort zelf hoorns, platen, kraag en vlekken."""
    b, C, P, D, k = c.b, c.C, c.P, c.D, c.k
    bl, lk, nk, tk = P.get('body_l', 1.0), P.get('leg_k', 1.0), P.get('neck_k', 1.0), P.get('tail_k', 1.0)
    Lf, Lh = D['Lf'] * lk, D['Lh'] * lk
    fy, hy = D['legs_y'][0] * bl, D['legs_y'][1] * bl
    lxf, lxh = D['legs_x']
    c.L, c.Lf, c.Lh, c.fy, c.hy, c.bl_k = Lh, Lf, Lh, fy, hy, bl
    tw, tl, th = D['torso']
    ty, tz = D['torso_at']
    tilt = math.degrees(math.atan2(Lf - Lh, hy - fy)) + D.get('tilt', 0.0)
    dino_torso(c, C['body'], (tw, tl * bl, th), (0, ty * bl, (Lf + Lh) / 2 + tz), tilt, bevel=D.get('torso_bevel'))
    dino_belly(c, C['belly'], D.get('belly', 0.30))
    lw, ld = D['leg']
    top = D.get('leg_top', 0.12)
    pad = D.get('pad', 0.06)
    up = D.get('upper', (0.20, 0.30, 0.32))
    c.legs = []
    for bone, sx, front in (('leg_FL', 1, True), ('leg_FR', -1, True), ('leg_HL', 1, False), ('leg_HR', -1, False)):
        L, y, x = (Lf, fy, sx * lxf) if front else (Lh, hy, sx * lxh)
        w_ = lw * (D.get('front_w', 1.0) if front else 1.0)
        # schouder of bil aan het lijf, poot (zuil met zool en nagels) aan het poot-bot
        b.box('body', C['thigh'], (up[0], up[1] * (0.6 + 0.4 * bl), up[2]), (x + sx * D.get('upper_out', 0.0), y, L + 0.02),
              bevel=0.42)
        b.box(bone, C['leg'], (w_, ld, L + top), (x, y, (L + top) / 2), taper=(2, 0.9, 1.08), hard=True)
        b.box(bone, C['foot'], (w_ * 1.14, ld * 1.12, pad), (x, y - 0.006, pad / 2), seg=1)
        for dx in (-0.3, 0.0, 0.3):
            b.box(bone, C['nail'], (w_ * 0.22, 0.03, pad * 0.8), (x + dx * w_, y - ld * 0.56 - 0.006, pad * 0.45), bevel=0.3, seg=1)
        c.piv[bone] = Vector((x, y, L))
        c.legs.append((bone, x, y, L))
    c.piv['body'] = Vector((0, hy, Lh))
    # nek en kop
    (nby, nbz), (nty, ntz) = D['neck_from'], D['neck_to']
    NB = dino_tloc(c, nby * c.tl, nbz)
    T = NB + Vector((0, nty, ntz)) * nk
    nw, nd, nkk = D['neck']
    dino_beam(b, 'head', C['neck'], NB - (T - NB).normalized() * 0.08, T, nw, nd, k1=nkk, ext=0.04)
    c.piv['head'] = c.piv['lids'] = NB.copy()
    hw, hl, hh = (v * k for v in D['head'])
    ho = D.get('head_off', (-0.08, 0.06))
    hcy, hz = T.y + ho[0] * k, T.z + ho[1] * k
    b.box('head', C['head'], (hw, hl, hh), (0, hcy, hz), bevel=D.get('head_bevel', 0.28))
    c.hw, c.hl, c.hh, c.hcy, c.hz, c.face = hw, hl, hh, hcy, hz, hcy - hl / 2
    c.NB, c.NT = NB, T
    c.extra['icon_low'] = hz - hh / 2 - D.get('icon_neck', 0.10) * k
    ex, ez, ee = D['eye']
    dino_eyes(c, ex * k, hz + ez * k, ee * k * P.get('eye_k', 1.0), out=D.get('eye_out', 0.0) * k)
    # staart
    (tby, tbz), a1, a2, L1, L2, s1, s2 = D['tail']
    tp = dino_tloc(c, tby * c.tl, tbz)
    dino_tail(c, tp, a1, a2, L1 * tk, L2 * tk, s1, s2, tip=D.get('tail_tip', 0.2))


# ---------------------------------------------------------------- viervoeters: houdingen
def dino_q_setup(G, c):
    """Vaste gegevens voor de houdingen van een viervoeter: per poot de lengte, het draaipunt en hoe ver hij
    het lijf in kan; hoe ver de kop omlaag mag bij eten, slapen en verdriet; hoe schuin hij zit."""
    M, s, D = G['bip'], G['s'], c.D
    A = M['A']
    top = D.get('leg_top', 0.12)
    M['hip'] = c.piv['body'].copy()
    M['legs'] = {}
    for bone, x, y, L in c.legs:
        room = dino_room(G, x, y, L + top, D['leg'][0])
        M['legs'][bone] = dict(L=L, piv=c.piv[bone].copy(), hide=min(D.get('hide', 0.6) * L, room), ext=max(0.0, top - 0.03),
                               front=bone in ('leg_FL', 'leg_FR'))
    M['L'] = c.Lh
    M['step'] = min(0.11, 0.22 * min(c.Lf, c.Lh))
    G['poser'] = dino_q_pose
    G['leg_len'] = c.Lh
    # eten: romp iets voorover, kop zo ver omlaag als de grond toelaat (of omhoog, bij de brachiosaurus)
    base = bip_fix(G, dino_q_stance(G, A['eat_pitch']), ground=BIP_CORE)
    M['eat_a'] = -A['browse'] if A['browse'] else bip_solve_head(G, base, 0.0, A['eat_max'], BIP_CORE) - 4
    # zitten: zo ver achterover dat de bil de grond raakt terwijl de voorpoten recht blijven
    M['sit'] = dino_q_sit_solve(G)
    lie = bip_fix(G, merge(dino_q_rest(G, A['lie_pitch']), {'head': {'rz': -A['sleep_turn'], 'ry': A['sleep_tilt']}}),
                  ground=BIP_CORE)
    M['sleep_a'] = bip_solve_head(G, lie, 0.0, A['sleep_max'], BIP_CORE) - 2
    M['lie_a'] = min(A['lie_head'], bip_solve_head(G, bip_fix(G, dino_q_rest(G, A['lie_pitch']), ground=BIP_CORE), -20.0,
                                                    A['lie_head'], BIP_CORE))
    M['sad_a'] = bip_solve_head(G, bip_fix(G, dino_q_stance(G, 0.0, 0.03), ground=BIP_CORE), 0.0, A['sad_max'], BIP_CORE)
    G['eat'], G['sleep'], G['lie'], G['sad'] = (int(round(v)) for v in (M['eat_a'], M['sleep_a'], M['lie_a'], M['sad_a']))
    G['eat_pitch'] = A['eat_pitch']


def dino_rot(rx=0.0, ry=0.0, rz=0.0):
    return (Matrix.Rotation(math.radians(rz), 3, 'Z') @ Matrix.Rotation(math.radians(ry), 3, 'Y')
            @ Matrix.Rotation(math.radians(rx), 3, 'X'))


def dino_q_stance(G, pitch=0.0, drop=0.0, roll=0.0, only=None, tuck=False):
    """Romp kantelt pitch graden om de heup (plus = voorkant omlaag), helt roll graden en zakt drop. Elke poot
    blijft recht omlaag staan en schuift zo ver in of uit dat zijn voet net op de grond komt; past dat niet,
    dan klapt hij naar voren (met tuck klappen de voorpoten juist naar achteren, onder de borst).
    only = alleen deze poten (de rest staat recht onder het lijf)."""
    M = G['bip']
    Rb = dino_rot(pitch, roll)
    Ri = Rb.inverted()
    pb = M['hip']
    pose = {'body': {'rx': pitch, 'ry': roll, 'loc': (0, 0, -drop)}}
    for bone, leg in M['legs'].items():
        if only and bone not in only:
            pose[bone] = {'rx': -pitch, 'ry': -roll}
            continue
        p = Rb @ (leg['piv'] - pb) + pb
        h, L = p.z - drop, leg['L']
        need = L - h
        a = 0.0
        if need <= 0:
            u = max(need, -leg['ext'])
        elif need <= leg['hide']:
            u = need
        else:
            u = leg['hide']
            a = math.degrees(math.acos(max(0.0, min(1.0, h / max(1e-6, L - u)))))
        if tuck and leg['front']:
            a = -a
        pose[bone] = {'rx': -pitch - a, 'ry': -roll, 'loc': tuple(Ri @ Vector((0, 0, u)))}
    return pose


def dino_q_rest(G, pitch=0.0):
    """Liggen: de romp zo laag dat de buik op de grond komt; de poten schuiven in of klappen naar voren."""
    M = G['bip']
    key = ('qrest', pitch)
    if key not in M['rest']:
        low = bip_low(G, {'body': {'rx': pitch}}, ('body',)) / G['s']
        M['rest'][key] = dino_q_stance(G, pitch, low + 0.005, tuck=True)
    return M['rest'][key]


def dino_q_sit_solve(G):
    """Zitten als een hond: de voorpoten blijven recht en zo lang als ze zijn, het achterlijf zakt. Zoek de
    kanteling waarbij de bil net de grond raakt."""
    M = G['bip']
    s = G['s']
    pb = M['hip']
    fl = M['legs']['leg_FL']
    best = (0.0, 0.0)
    for p in range(0, -46, -2):
        Rb = dino_rot(p)
        h = (Rb @ (fl['piv'] - pb) + pb).z
        drop = h - fl['L']
        pose = dino_q_stance(G, p, drop)
        if bip_low(G, pose, ('body',)) / s <= 0.01:
            return (float(p), drop)
        best = (float(p), drop)
    return best


def dino_q_pose(name, t, G):
    """Houding op lus-moment t (0..1) voor een viervoeter; hoeken in graden om de wereld-assen."""
    bip_linear(G)
    M = G['bip']
    A = M['A']
    w = 2 * math.pi * t
    sn, cs = math.sin(w), math.cos(w)
    blink = dino_lids(G, 1.0 if 0.60 <= t < 0.65 else 0.0)
    PH = {'leg_FL': 0.0, 'leg_HR': 0.0 + A['lag'], 'leg_FR': math.pi, 'leg_HL': math.pi + A['lag']}

    def tail(a1=5, a2=9, up=0.0, speed=1, ph=0.0):
        return {'tail1': {'rz': a1 * A['wag'] * math.sin(speed * w + ph), 'rx': up},
                'tail2': {'rz': a2 * A['wag'] * math.sin(speed * w + ph - 0.9), 'rx': up * 0.3}}

    def gait(amp, lift, freq=1.0):
        """Stappen: diagonale paren (links voor met rechts achter), de poot die naar voren gaat komt omhoog."""
        out = {}
        for bone, ph in PH.items():
            a = w * freq + ph
            out[bone] = {'rx': -amp * math.sin(a), 'loc': (0, 0, lift * max(0.0, math.cos(a)))}
        return out

    if name == 'Idle':
        br = math.sin(w)
        pose = merge(dino_q_stance(G, 0.6 * br), tail(5, 8), blink,
                     {'head': {'rz': A['look'] * sn, 'rx': 2 * math.sin(2 * w) - 1.0 * br, 'ry': 2 * sn},
                      'tail1': {'rx': 1.5 * math.sin(w - 0.6)}})
        return dino_lift_tail(G, bip_fix(G, pose))
    if name in ('Walk', 'Run'):
        run = name == 'Run'
        amp = A['run'] if run else A['walk']
        lift = M['step'] * (1.5 if run else 1.0)
        roll = A['roll'] * (1.3 if run else 1.0)
        pose = merge(dino_q_stance(G, 1.0 * math.cos(2 * w) + (A['qlean'] if run else 0.0), roll=roll * cs),
                     gait(amp, lift),
                     {'body': {'rz': -A['yaw'] * sn},
                      'head': {'rz': A['yaw'] * 1.4 * sn, 'rx': (3 if run else 2) * math.cos(2 * w + 0.8)},
                      'tail1': {'rz': (A['yaw'] + 5) * A['wag'] * math.sin(w + 0.6), 'rx': 2 * math.cos(2 * w - 0.4)},
                      'tail2': {'rz': (9 if run else 8) * A['wag'] * math.sin(w - 0.3)}})
        pose = bip_fix(G, pose, hop=A['run_air'] * (0.5 - 0.5 * math.cos(2 * w)) if run else 0.0)
        return dino_lift_tail(G, pose)
    if name == 'Eat':
        if A['browse']:   # hoog in de bomen: kop omhoog en kauwen
            chew = math.sin(3 * w)
            pose = merge(dino_q_stance(G, A['eat_pitch']), tail(4, 7), blink,
                         {'head': {'rx': M['eat_a'] + 3 * chew, 'rz': 8 * math.sin(w)}})
        else:
            nib = 0.5 - 0.5 * math.sin(3 * w)
            pose = merge(dino_q_stance(G, A['eat_pitch']), tail(4, 7),
                         {'head': {'rx': M['eat_a'] - A['peck'] * nib, 'rz': 5 * math.sin(w)}})
        return dino_lift_tail(G, bip_fix(G, pose))
    if name == 'Sit':
        p, drop = M['sit']
        pose = merge(dino_q_stance(G, p, drop), blink, tail(2, 4),
                     {'head': {'rx': -p * 0.7 + 2 * sn, 'rz': A['look'] * 0.8 * sn}})
        return dino_rest_tail(G, bip_fix(G, pose))
    if name in ('Lie', 'Sleep'):
        base = dino_q_rest(G, A['lie_pitch'])
        if name == 'Sleep':
            br = 0.5 + 0.5 * sn
            pose = merge(base, dino_lids(G, 1.0),
                         {'body': {'rx': 0.6 * br},
                          'head': {'rx': M['sleep_a'] + 1.5 * sn, 'rz': -A['sleep_turn'], 'ry': A['sleep_tilt']},
                          'tail1': {'rz': A['curl'][0]}, 'tail2': {'rz': A['curl'][1]}})
        else:
            pose = merge(base, blink, tail(2, 5),
                         {'head': {'rx': M['lie_a'] + 2 * math.sin(2 * w), 'rz': A['look'] * 0.7 * sn}})
        return dino_rest_tail(G, bip_fix(G, pose))
    if name == 'Poop':
        squeeze = dino_lids(G, 1.0 if 0.30 <= t < 0.62 else 0.0)
        hind = M['legs']['leg_HL']
        drop = hind['L'] * 0.30
        pose = merge(dino_q_stance(G, -math.degrees(math.atan2(drop, abs(M['legs']['leg_FL']['piv'].y - hind['piv'].y))), drop),
                     squeeze, {'body': {'rz': 1.2 * math.sin(6 * w)}, 'head': {'rx': -4},
                               'tail1': {'rx': A['tail_up'], 'rz': 2 * math.sin(6 * w)}, 'tail2': {'rx': A['tail_up'] * 0.3}})
        return bip_fix(G, pose)
    if name == 'Pee':
        wig = math.sin(4 * w)
        pose = merge(dino_q_stance(G, -4, 0.04), blink,
                     {'body': {'rz': 2 * wig}, 'head': {'rz': 10 + 3 * sn},
                      'leg_HL': {'ry': -10},
                      'tail1': {'rx': A['tail_up'] * 0.6, 'rz': -16 + 5 * wig}, 'tail2': {'rz': -10}})
        return bip_fix(G, pose)
    if name == 'Play':
        return dino_q_play(G, t, tail, gait)
    if name == 'Happy':
        hop = abs(math.sin(2 * w))
        pose = merge(dino_q_stance(G, -3 * hop),
                     {'leg_FL': {'rx': -10 * hop}, 'leg_FR': {'rx': -10 * hop}, 'leg_HL': {'rx': 8 * hop}, 'leg_HR': {'rx': 8 * hop}},
                     tail(18, 24, up=8 * hop, speed=4), blink,
                     {'head': {'rx': -8 - 6 * hop, 'ry': 7 * sn}})
        return dino_lift_tail(G, bip_fix(G, pose, hop=A['hop'] * hop))
    if name == 'Sad':
        pose = merge(dino_q_stance(G, 0.0, 0.03), {'body': {'ry': 1.2 * sn}},
                     {'head': {'rx': M['sad_a'], 'rz': 6 * sn}, 'tail1': {'rx': -8, 'rz': 3 * sn}, 'tail2': {'rx': -8}})
        return dino_lift_tail(G, bip_fix(G, pose))
    return {}


def dino_q_play(G, t, tail, gait):
    """Spelen voor de viervoeters: steigeren op de achterpoten (rear), met de staart zwiepen (whip), een
    speelbuiging met een sprongetje (bow), stormlopen met de kop omlaag (charge) of met de knots zwaaien (club)."""
    M = G['bip']
    A = M['A']
    w = 2 * math.pi * t
    kind = A['play']
    if kind == 'rear':   # opstaan op de achterpoten, met de voorpoten trappelen, en met een plof weer neer
        up = dino_win(t, 0.08, 0.38, 0.62, 0.86)
        thud = dino_win(t, 0.86, 0.90, 0.90, 1.0)
        p = -A['rear'] * up
        pose = merge(dino_q_stance(G, p, only=('leg_HL', 'leg_HR')),
                     {'leg_FL': {'rx': -22 * up + 14 * up * math.sin(6 * w)},
                      'leg_FR': {'rx': -22 * up - 14 * up * math.sin(6 * w)},
                      'head': {'rx': -p * 0.5 - 6 * up + 4 * up * math.sin(4 * w), 'rz': 6 * up * math.sin(2 * w)},
                      'body': {'loc': (0, 0, -0.03 * thud)}},
                     tail(6, 10, speed=2))
        return dino_rest_tail(G, bip_fix(G, pose)) if up > 0.05 else dino_lift_tail(G, bip_fix(G, pose))
    if kind == 'whip':   # de lange staart zwiept heen en weer, de kop kijkt mee de andere kant op
        on = dino_win(t, 0.0, 0.12, 0.85, 1.0)
        swing = math.sin(2 * w) * on
        hop = max(0.0, math.sin(4 * w)) * 0.5 * on
        pose = merge(dino_q_stance(G, -2 * hop),
                     {'body': {'rz': 6 * swing},
                      'tail1': {'rz': -34 * swing, 'rx': 6}, 'tail2': {'rz': -46 * math.sin(2 * w - 0.8) * on},
                      'head': {'rz': -10 * swing, 'rx': -6}})
        return dino_lift_tail(G, bip_fix(G, pose, hop=A['hop'] * 0.6 * hop))
    if kind == 'charge':   # kop omlaag, drie stormloopjes naar voren met een kopstoot, kop omhoog
        lowr = dino_win(t, 0.0, 0.14, 0.86, 1.0)
        jab = max(0.0, math.sin(3 * w)) * lowr
        pose = merge(dino_q_stance(G, 4 * lowr + 3 * jab), gait(10 * lowr, M['step'] * 0.6 * lowr, 3.0),
                     {'body': {'loc': (0, -0.06 * jab, 0)}, 'head': {'rx': 16 * lowr - 18 * jab}},
                     tail(10, 14, up=6 * lowr, speed=3))
        return dino_lift_tail(G, bip_fix(G, pose))
    if kind == 'club':   # met de knots zwaaien: de staart slaat naar links en rechts, het lijf draait mee
        swing = math.sin(2 * w) * dino_win(t, 0.0, 0.12, 0.85, 1.0)
        pose = merge(dino_q_stance(G, 0.0),
                     {'body': {'rz': 8 * swing},
                      'tail1': {'rz': -30 * swing, 'rx': 8},
                      'tail2': {'rz': -36 * math.sin(2 * w - 0.6) * dino_win(t, 0.0, 0.12, 0.85, 1.0), 'rx': 4},
                      'head': {'rz': -8 * swing, 'rx': -4}})
        return dino_lift_tail(G, bip_fix(G, pose))
    # bow: speelbuiging (voor omlaag, kont omhoog) en dan een sprongetje
    if t < 0.5:
        bw = math.sin(2 * w)
        pose = merge(dino_q_stance(G, 10 * bw, 0.0), tail(16, 22, up=10 * max(0.0, bw), speed=6),
                     {'head': {'rx': -12 * bw, 'ry': 8 * bw}})
        return dino_lift_tail(G, bip_fix(G, pose))
    j = max(0.0, math.sin(2 * math.pi * (t - 0.5)))
    pose = merge(dino_q_stance(G, -6 * j),
                 {'leg_FL': {'rx': -20 * j}, 'leg_FR': {'rx': -20 * j}, 'leg_HL': {'rx': 16 * j}, 'leg_HR': {'rx': 16 * j}},
                 tail(16, 22, up=8 * j, speed=6), {'head': {'rx': -6 * j}})
    return dino_lift_tail(G, bip_fix(G, pose, hop=A['hop'] * 1.4 * j))


DINO_SETUP['quad'] = dino_q_setup


def dino_neck_at(c, f, side=0.0, up=1.0):
    """Punt op de nek: f van 0 (onder) tot 1 (boven); up = 1 boven op de nek, 0 midden, -1 onder."""
    v = c.NT - c.NB
    u = v.normalized()
    n = Vector((0, -u.z, u.y)) if u.y <= 0 else Vector((0, u.z, -u.y))
    if n.z < 0:
        n = -n
    nw, nd, nkk = c.D['neck']
    kf = 1 + (nkk - 1) * f
    return c.NB + v * f + n * (up * nd * kf / 2) + Vector((side, 0, 0)), math.degrees(math.atan2(v.z, v.y)), nw * kf, nd * kf


def dino_neck_spots(c, col, fs, size=0.07):
    """Vlekjes boven op de nek op de plekken fs (0 onder, 1 boven)."""
    for f in fs:
        p, a, w, d = dino_neck_at(c, f)
        c.b.box('head', col, (min(size, w * 0.8), size, 0.02), p, rx=a, seg=1)


def dino_back_spikes(c, col, n, h, part_fs=(), y0=-0.4, y1=0.42, neck_fs=()):
    """Rij kleine stekels over de rug (n stuks), over de nek (neck_fs) en over de staart ((stuk, plek))."""
    for i in range(n):
        y = (y0 + (y1 - y0) * i / max(1, n - 1)) * c.tl
        base = dino_tloc(c, y, c.th / 2 - 0.02)
        up = dino_rot(-c.tilt) @ Vector((0, 0.35, 1)).normalized()
        ice_stick(c.b, 'body', col, base, base + up * h, h * 0.8, tip=0.3, ext=0.01)
    for f in neck_fs:
        p, a, w, d = dino_neck_at(c, f, up=0.9)
        nrm = (p - (c.NB + (c.NT - c.NB) * f)).normalized()
        ice_stick(c.b, 'head', col, p, p + nrm * h * 0.8, h * 0.7, tip=0.3, ext=0.01)
    if part_fs:
        dino_spikes(c, col, 1, [f for part, f in part_fs if part == 1], h * 0.9)
        dino_spikes(c, col, 2, [f for part, f in part_fs if part == 2], h * 0.75)


# ---------------------------------------------------------------- brachiosaurus
def brachio_decor(c):
    dino_q_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_beak(c, 0.20 * k, 0.15 * k, 0.14 * k, drop=0.03)
    # bult boven op de kop (de neuskam), bij het mannetje het hoogst
    bump = P.get('bump', 1.0)
    b.box('head', C['crest'], (0.15 * k, 0.17 * k, (0.06 + 0.08 * bump) * k), (0, c.face + 0.05 * k, c.hz + c.hh / 2 + 0.02 * k * bump),
          bevel=0.45)
    dino_neck_spots(c, C['spot'], P.get('neck_spots', (0.25, 0.5, 0.75)), 0.08)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.04, y=0.10)
    dino_pattern(c, width=0.08, keep=0.30)


dino_add('brachio', decor=brachio_decor, plan='quad', view=2.0,
         dims=dict(Lf=0.66, Lh=0.52, legs_y=(-0.34, 0.30), legs_x=(0.22, 0.22), torso=(0.66, 1.04, 0.64), torso_at=(-0.02, 0.20),
                   leg=(0.20, 0.22), leg_top=0.14, pad=0.07, upper=(0.22, 0.34, 0.36), hide=0.55,
                   neck_from=(-0.42, 0.18), neck_to=(-0.38, 0.90), neck=(0.25, 0.27, 0.62),
                   head=(0.24, 0.30, 0.22), head_off=(-0.08, 0.05), eye=(0.07, 0.04, 0.07), icon_neck=0.14,
                   tail=((0.48, 0.02), -22, -8, 0.50, 0.52, (0.30, 0.30), (0.17, 0.17)), tail_tip=0.2,
                   pose=dict(browse=26, eat_pitch=-4, walk=16, run=22, roll=2.0, yaw=2.0, run_air=0.02, lie_pitch=-6,
                             lie_head=-10, sleep_max=70, sleep_turn=40, sleep_tilt=10, sad_max=40, play='rear', rear=26,
                             hop=0.06, look=10, curl=(30, 40))),
         col=dict(nail='#EDE6D2', mouth='#3E4E6A', nostril='#3E4E6A'),
         variants={
             'male':    dict(s=1.62, bump=1.0, spots=((-0.30, 0.12), (-0.10, -0.12), (0.10, 0.10), (0.30, -0.10)),
                             flank=((-0.2, 1, 0.12), (0.15, -1, 0.1), (0.25, 1, 0.0)),
                             col=dict(body='#6E9ED4', spot='#4E7EB4', belly='#E6EEF6', crest='#5A8AC4', beak='#DCE6F0',
                                      foot='#5A88BE', leg='#6898CE')),
             'female':  dict(s=1.50, bump=0.6, cheeks=True, stripes=(-0.25, 0.0, 0.25), neck_spots=(0.3, 0.6),
                             col=dict(body='#8CB8D8', stripe='#6A98BE', spot='#6A98BE', belly='#EEF4F8', crest='#7AA8CC',
                                      beak='#E4ECF4', foot='#76A2C4', cheek='#F2A8B4')),
             'young_m': dict(s=0.80, head_k=1.34, leg_k=0.86, body_l=0.84, neck_k=0.62, tail_k=0.8, eye_k=1.3, bump=0.2,
                             spots=((-0.15, 0.1), (0.15, -0.1)), neck_spots=(0.4,),
                             col=dict(body='#8CC0EC', spot='#B8DAF6', belly='#F2F7FB', crest='#7AB0E0', beak='#E8F0F8',
                                      foot='#7AAEDC')),
             'young_f': dict(s=0.80, head_k=1.34, leg_k=0.86, body_l=0.84, neck_k=0.62, tail_k=0.8, eye_k=1.3, bump=0.15,
                             cheeks=True, spots=((-0.1, -0.1), (0.2, 0.1)), neck_spots=(0.4,),
                             col=dict(body='#A4CCE6', spot='#CCE4F2', belly='#F4F9FC', crest='#92BCDA', beak='#EEF4FA',
                                      foot='#90BAD6', cheek='#F5B0BC')),
         })


# ---------------------------------------------------------------- diplodocus
def diplo_decor(c):
    dino_q_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_beak(c, 0.18 * k, 0.16 * k, 0.12 * k, drop=0.03)
    # rij kleine stekels over nek, rug en staart
    dino_back_spikes(c, C['spike'], 5, 0.07, part_fs=((1, 0.2), (1, 0.55), (1, 0.9), (2, 0.25), (2, 0.55)),
                     neck_fs=(0.3, 0.55, 0.8))
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.03, y=0.10)
    dino_pattern(c, width=0.09, keep=0.32)


dino_add('diplo', decor=diplo_decor, plan='quad', view=1.6,
         dims=dict(Lf=0.52, Lh=0.58, legs_y=(-0.32, 0.30), legs_x=(0.19, 0.19), torso=(0.52, 0.96, 0.52), torso_at=(-0.02, 0.20),
                   leg=(0.15, 0.17), leg_top=0.13, pad=0.055, upper=(0.18, 0.30, 0.30), hide=0.55,
                   neck_from=(-0.44, 0.16), neck_to=(-0.74, 0.28), neck=(0.20, 0.22, 0.6),
                   head=(0.20, 0.26, 0.18), head_off=(-0.08, 0.02), eye=(0.06, 0.03, 0.062), icon_neck=0.10,
                   tail=((0.46, 0.04), -12, -3, 0.62, 0.78, (0.30, 0.30), (0.16, 0.15)), tail_tip=0.12,
                   pose=dict(eat_pitch=6, eat_max=80, walk=16, run=22, roll=2.0, yaw=2.5, run_air=0.02, lie_pitch=0,
                             lie_head=4, sleep_max=60, sleep_turn=50, sleep_tilt=8, sad_max=40, play='whip', hop=0.06,
                             look=12, curl=(34, 46), wag=1.3)),
         col=dict(nail='#ECE6CC', mouth='#4A5A2A', nostril='#4A5A2A'),
         variants={
             'male':    dict(s=1.42, stripes=(-0.32, -0.14, 0.04, 0.22, 0.40),
                             tail_stripes=((1, 0.25), (1, 0.6), (1, 0.92), (2, 0.25), (2, 0.5)),
                             col=dict(body='#9A84C6', stripe='#6A549E', belly='#F2ECF8', spike='#F6A43A', beak='#ECE4F4',
                                      foot='#7A64A8')),
             'female':  dict(s=1.34, cheeks=True, spots=((-0.3, 0.1), (-0.05, -0.1), (0.2, 0.1)),
                             flank=((-0.2, 1, 0.1), (0.1, -1, 0.1)), tail_stripes=((1, 0.4), (2, 0.3)),
                             col=dict(body='#C49AC6', stripe='#946A98', spot='#946A98', belly='#F8F0F8', spike='#F6C24A',
                                      beak='#F2EAF2', foot='#A47AA8', cheek='#F2A0B4')),
             'young_m': dict(s=0.70, head_k=1.34, leg_k=0.86, body_l=0.84, neck_k=0.7, tail_k=0.75, eye_k=1.3,
                             spots=((-0.15, 0.1), (0.15, -0.1)),
                             col=dict(body='#B2A2DA', spot='#D8CEF0', belly='#F6F2FA', spike='#F8C06A', beak='#F2EEF8',
                                      foot='#9280C0')),
             'young_f': dict(s=0.70, head_k=1.34, leg_k=0.86, body_l=0.84, neck_k=0.7, tail_k=0.75, eye_k=1.3, cheeks=True,
                             spots=((-0.1, -0.1), (0.2, 0.1)),
                             col=dict(body='#D6B8DA', spot='#EEDCF0', belly='#FBF6FB', spike='#F8D47A', beak='#F6F0F6',
                                      foot='#B696BC', cheek='#F5A8BC')),
         })


# ---------------------------------------------------------------- stegosaurus
def stego_decor(c):
    dino_q_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_beak(c, 0.17 * k, 0.14 * k, 0.12 * k, drop=0.03)
    # platen: twee rijen om en om over rug en staart, het hoogst boven de heupen, met een lichte rand
    pk = P.get('plate_k', 1.0)
    plates = P.get('plates', ((-0.40, 0.17), (-0.24, 0.24), (-0.07, 0.30), (0.10, 0.32), (0.27, 0.27), (0.42, 0.20)))
    for i, (y, h) in enumerate(plates):
        sx = 1 if i % 2 == 0 else -1
        h *= pk
        base = dino_tloc(c, y * c.tl, c.th / 2 - 0.06, sx * 0.055)
        up = dino_rot(-c.tilt) @ Vector((0, 0.12, 1)).normalized()
        cen = base + up * (h / 2 + 0.02)
        ln = 0.16 + 0.35 * h
        b.box('body', C['plate2'], (0.05, ln + 0.03, h + 0.06), cen + up * 0.01, rx=-c.tilt + 6, ry=sx * 8,
              taper=(2, 1.0, 0.35), hard=True, seg=1)
        b.box('body', C['plate'], (0.06, ln, h), cen, rx=-c.tilt + 6, ry=sx * 8, taper=(2, 1.0, 0.35), hard=True, seg=1)
    for i, (part, f, h) in enumerate(P.get('tail_plates', ((1, 0.35, 0.16), (1, 0.75, 0.12)))):
        p, w, hh, a = dino_tail_at(c, part, f)
        sx = 1 if i % 2 == 0 else -1
        n = Vector((0, -math.sin(math.radians(a)), math.cos(math.radians(a))))
        h *= pk
        b.box('tail%d' % part, C['plate'], (0.05, 0.12 + 0.3 * h, h), p + n * (hh / 2 + h / 2 - 0.04) + Vector((sx * 0.03, 0, 0)),
              rx=a, ry=sx * 8, taper=(2, 1.0, 0.35), hard=True, seg=1)
    # vier stekels aan het eind van de staart (de thagomizer)
    sk = P.get('spike_k', 1.0)
    for f, out in ((0.55, 0.9), (0.85, 0.7)):
        p, w, hh, a = dino_tail_at(c, 2, f)
        for sx in (1, -1):
            d = Vector((sx * out, 0.55, 0.5)).normalized()
            ice_stick(b, 'tail2', C['spike'], p + Vector((sx * w * 0.3, 0, hh * 0.2)), p + d * 0.20 * sk + Vector((sx * w * 0.3, 0, 0)),
                      0.06 * max(sk, 0.6), tip=0.25, ext=0.01)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.03, y=0.10)
    dino_pattern(c, width=0.08, keep=0.30)
    dino_icon(c, c.hz - c.hh / 2 - 0.02 * k)


dino_add('stego', decor=stego_decor, plan='quad', view=1.45,
         dims=dict(Lf=0.40, Lh=0.56, legs_y=(-0.34, 0.24), legs_x=(0.20, 0.20), torso=(0.56, 0.90, 0.56), torso_at=(-0.04, 0.16),
                   leg=(0.15, 0.17), leg_top=0.13, pad=0.055, upper=(0.18, 0.30, 0.30), hide=0.6,
                   neck_from=(-0.44, -0.06), neck_to=(-0.20, -0.04), neck=(0.22, 0.22, 0.85),
                   head=(0.22, 0.28, 0.20), head_off=(-0.08, 0.04), eye=(0.065, 0.03, 0.064), icon_neck=0.06,
                   tail=((0.44, 0.06), -10, 2, 0.42, 0.46, (0.30, 0.30), (0.18, 0.18)), tail_tip=0.25,
                   pose=dict(eat_pitch=6, eat_max=70, walk=18, run=26, roll=2.5, yaw=2.5, run_air=0.03, lie_pitch=6,
                             lie_head=2, sleep_max=40, sleep_turn=34, sleep_tilt=10, sad_max=30, play='bow', hop=0.08,
                             look=10, curl=(26, 30))),
         col=dict(nail='#ECE4CC', mouth='#3E5A2E', nostril='#3E5A2E', spike='#F4ECD8'),
         variants={
             'male':    dict(s=1.45, spots=((-0.30, 0.15), (-0.05, -0.15), (0.20, 0.15)),
                             flank=((-0.25, 1, 0.05), (0.0, -1, 0.1), (0.2, 1, 0.12), (0.3, -1, -0.02)),
                             tail_stripes=((1, 0.2), (1, 0.55), (2, 0.25)),
                             col=dict(body='#7AA65A', stripe='#4E7A38', spot='#A6CC72', belly='#EEEBC4', plate='#EE6A3A',
                                      plate2='#F7C24A', beak='#EAE6C4', foot='#5E8A44')),
             'female':  dict(s=1.36, plate_k=0.82, spike_k=0.85, cheeks=True, stripes=(-0.25, -0.05, 0.15, 0.35),
                             tail_stripes=((1, 0.4), (2, 0.3)),
                             col=dict(body='#8CB88A', stripe='#5E8A5E', belly='#F2F0D2', plate='#F2A23A', plate2='#FFE07A',
                                      beak='#EEEAD0', foot='#6E9A6E', cheek='#F2A0A0')),
             'young_m': dict(s=0.74, head_k=1.34, leg_k=0.86, body_l=0.84, neck_k=0.8, tail_k=0.8, eye_k=1.3, plate_k=0.5,
                             spike_k=0.5, plates=((-0.30, 0.20), (-0.10, 0.28), (0.10, 0.30), (0.30, 0.22)),
                             tail_plates=((1, 0.5, 0.12),), spots=((-0.15, 0.12), (0.15, -0.12)),
                             col=dict(body='#9CC478', spot='#C8E4A0', belly='#F4F2D6', plate='#F48A5A', plate2='#FFD27A',
                                      beak='#F0ECD2', foot='#7AA65E')),
             'young_f': dict(s=0.74, head_k=1.34, leg_k=0.86, body_l=0.84, neck_k=0.8, tail_k=0.8, eye_k=1.3, plate_k=0.45,
                             spike_k=0.45, plates=((-0.30, 0.20), (-0.10, 0.28), (0.10, 0.30), (0.30, 0.22)),
                             tail_plates=((1, 0.5, 0.12),), cheeks=True, spots=((-0.1, -0.12), (0.2, 0.12)),
                             col=dict(body='#A8D0A6', spot='#D0E8CC', belly='#F6F6E0', plate='#F6B45A', plate2='#FFE69A',
                                      beak='#F2F0DA', foot='#86AE84', cheek='#F5A8B0')),
         })


# ---------------------------------------------------------------- triceratops
def tricera_decor(c):
    dino_q_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    tip, top = dino_beak(c, 0.26 * k, 0.20 * k, 0.20 * k, drop=0.03)
    # snavel: donkere haak aan de punt van de snuit
    b.box('head', C['hook'], (0.14 * k, 0.08 * k, 0.16 * k), (0, tip + 0.02 * k, c.hz - c.hh / 2 + 0.11 * k), taper=(2, 0.6, 1.0),
          hard=True, bevel=0.3, seg=1)
    hk = P.get('horn_k', 1.0)
    # neushoorn en twee lange hoorns boven de ogen, schuin naar voren omhoog
    nb = Vector((0, tip + 0.10 * k, top - 0.01 * k))
    ice_stick(b, 'head', C['horn'], nb, nb + Vector((0, -0.04, 0.10)) * k * max(hk, 0.5), 0.07 * k, tip=0.3, ext=0.01)
    for sx in (1, -1):
        hb = Vector((sx * 0.10 * k, c.face + 0.06 * k, c.hz + c.hh / 2 - 0.03 * k))
        ice_stick(b, 'head', C['horn'], hb, hb + Vector((sx * 0.05, -0.70, 0.60)).normalized() * 0.36 * k * hk,
                  0.085 * k, tip=0.22, ext=0.01)
    # kraag: een grote ronde plaat achter de kop die schuin naar achteren omhoog staat, met een rand,
    # twee vlekken en knobbeltjes langs de bovenkant
    fk = P.get('frill_k', 1.0)
    W, H = 0.66 * k * fk, 0.52 * k * fk
    back = -38
    R = dino_rot(back)
    cen = Vector((0, c.hcy + c.hl / 2 - 0.02 * k, c.hz + 0.02 * k)) + R @ Vector((0, 0, H * 0.42))
    b.band('head', C['frill2'], (W + 0.05 * k, 0.05 * k, H + 0.05 * k), cen + R @ Vector((0, 0.012 * k, 0)), min(W, H) * 0.44,
           seg=2, rx=back)
    b.band('head', C['frill'], (W, 0.06 * k, H), cen, min(W, H) * 0.42, seg=2, rx=back)
    for sx in (1, -1):
        b.band('head', C['fspot'], (W * 0.22, 0.065 * k, H * 0.26), cen + R @ Vector((sx * W * 0.22, 0, H * 0.12)),
               W * 0.08, seg=1, rx=back)
    for a in (-60, -30, 0, 30, 60):
        r = math.radians(a)
        rim = cen + R @ Vector((math.sin(r) * W * 0.48, 0.0, math.cos(r) * H * 0.48))
        out = R @ Vector((math.sin(r), 0.0, math.cos(r)))
        ice_stick(b, 'head', C['frill2'], rim, rim + out * 0.06 * k * fk, 0.05 * k, tip=0.35, ext=0.0)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.06, y=0.12)
    dino_pattern(c, width=0.09, keep=0.30)


dino_add('tricera', decor=tricera_decor, plan='quad', view=1.45,
         dims=dict(Lf=0.42, Lh=0.46, legs_y=(-0.30, 0.26), legs_x=(0.22, 0.22), torso=(0.62, 0.90, 0.56), torso_at=(-0.02, 0.18),
                   leg=(0.17, 0.19), leg_top=0.13, pad=0.06, upper=(0.20, 0.30, 0.32), hide=0.6,
                   neck_from=(-0.42, 0.06), neck_to=(-0.14, 0.02), neck=(0.30, 0.30, 0.9),
                   head=(0.38, 0.40, 0.36), head_off=(-0.10, 0.04), eye=(0.10, 0.04, 0.078), icon_neck=0.04,
                   tail=((0.42, 0.04), -16, -6, 0.36, 0.36, (0.30, 0.30), (0.17, 0.17)), tail_tip=0.22,
                   pose=dict(eat_pitch=6, eat_max=60, walk=18, run=28, roll=2.5, yaw=2.5, run_air=0.03, lie_pitch=2,
                             lie_head=0, sleep_max=30, sleep_turn=24, sleep_tilt=10, sad_max=24, play='charge', hop=0.08,
                             look=10, curl=(26, 30))),
         col=dict(nail='#EEE6D0', mouth='#5A3A28', nostril='#5A3A28', horn='#F6EEDA', hook='#6A4A34'),
         variants={
             'male':    dict(s=1.55, stripes=(-0.30, -0.10, 0.10, 0.30), tail_stripes=((1, 0.35), (2, 0.3)),
                             col=dict(body='#C97A48', stripe='#8E4E2A', belly='#F4E2C4', frill='#EE9A50', frill2='#8E4E2A',
                                      fspot='#F7D25A', beak='#E8D4B4', foot='#A2603A')),
             'female':  dict(s=1.45, horn_k=0.8, frill_k=0.9, cheeks=True, spots=((-0.25, 0.12), (0.0, -0.12), (0.25, 0.1)),
                             tail_stripes=((1, 0.4),),
                             col=dict(body='#E3967E', stripe='#B4644E', spot='#B4644E', belly='#FAEAE2', frill='#F4B89A',
                                      frill2='#B4644E', fspot='#7FC8C0', beak='#F2E2DA', foot='#C4785E', cheek='#F28A9A')),
             'young_m': dict(s=0.78, head_k=1.30, leg_k=0.86, body_l=0.84, neck_k=0.9, tail_k=0.8, eye_k=1.3, horn_k=0.35,
                             frill_k=0.65, spots=((-0.15, 0.12), (0.15, -0.12)),
                             col=dict(body='#DE9A68', spot='#F4C49A', belly='#F8EED8', frill='#F4B270', frill2='#B06A42',
                                      fspot='#F8DE7A', beak='#F0E2CA', foot='#B87A52')),
             'young_f': dict(s=0.78, head_k=1.30, leg_k=0.86, body_l=0.84, neck_k=0.9, tail_k=0.8, eye_k=1.3, horn_k=0.3,
                             frill_k=0.6, cheeks=True, spots=((-0.1, -0.12), (0.2, 0.12)),
                             col=dict(body='#EEB4A0', spot='#F8D6CA', belly='#FCF2EE', frill='#F8CCB6', frill2='#C88470',
                                      fspot='#9AD6CE', beak='#F6EAE4', foot='#D0907A', cheek='#F5A0B0')),
         })


# ---------------------------------------------------------------- ankylosaurus
def ankylo_decor(c):
    dino_q_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_beak(c, 0.26 * k, 0.12 * k, 0.13 * k, drop=0.03)
    # hoorntjes achter op de kop, schuin naar achteren en opzij
    for sx in (1, -1):
        hb = Vector((sx * c.hw * 0.42, c.hcy + c.hl * 0.30, c.hz + c.hh * 0.30))
        ice_stick(b, 'head', C['horn'], hb, hb + Vector((sx * 0.07, 0.07, 0.03)) * k, 0.06 * k, tip=0.3, ext=0.01)
    # pantser: een schild over de rug, met rijen knobbels en stekels langs de flanken
    sk = P.get('stud_k', 1.0)
    L = c.tl - 2 * c.tbev + 0.08
    b.band('body', C['shell'], (c.tw + 0.04, L, c.th + 0.04), c.tc, c.tbev + 0.02, rx=-c.tilt, cut=(2, c.th / 2 - 0.62 * c.th, -1))
    for y in (-0.28, 0.0, 0.28):
        for x in (-0.20, 0.0, 0.20):
            base = dino_tloc(c, y * c.tl, c.th / 2 + 0.015, x * c.tw * 1.4)
            ice_stick(b, 'body', C['stud'], base, base + Vector((x * 0.25, 0, 0.06 * sk)), 0.075, tip=0.45, ext=0.01)
    for y in (-0.28, 0.0, 0.26):
        for sx in (1, -1):
            base = dino_tloc(c, y * c.tl, c.th * 0.12, sx * (c.tw / 2 + 0.01))
            ice_stick(b, 'body', C['stud'], base, base + Vector((sx * 0.10 * sk, 0.02, -0.02)), 0.07, tip=0.3, ext=0.01)
    dino_spikes(c, C['stud'], 1, (0.3, 0.7), 0.05 * sk)
    # knots aan het eind van de staart: een dikke ronde bol met twee lobben
    T = c.tail
    ck = P.get('club_k', 1.0)
    cen = T.end - T.d2 * 0.06
    b.box('tail2', C['club'], (0.24 * ck, 0.20 * ck, 0.15 * ck), cen, rx=T.a2, bevel=0.45)
    for sx in (1, -1):
        b.box('tail2', C['club'], (0.14 * ck, 0.16 * ck, 0.12 * ck), cen + Vector((sx * 0.10 * ck, 0.01, 0)), rx=T.a2, bevel=0.45)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.04, y=0.08)
    dino_pattern(c, width=0.08, keep=0.30)
    dino_icon(c, c.hz - c.hh / 2 - 0.02 * k)


dino_add('ankylo', decor=ankylo_decor, plan='quad', view=1.4,
         dims=dict(Lf=0.30, Lh=0.32, legs_y=(-0.30, 0.30), legs_x=(0.27, 0.27), torso=(0.78, 0.96, 0.44), torso_at=(0.0, 0.14),
                   leg=(0.17, 0.19), leg_top=0.12, pad=0.055, upper=(0.18, 0.28, 0.26), hide=0.6, upper_out=0.02,
                   neck_from=(-0.44, 0.0), neck_to=(-0.14, 0.0), neck=(0.30, 0.26, 0.9),
                   head=(0.38, 0.30, 0.24), head_off=(-0.08, 0.02), eye=(0.11, 0.03, 0.07), icon_neck=0.04,
                   tail=((0.46, 0.04), -8, -2, 0.40, 0.46, (0.24, 0.20), (0.12, 0.10)), tail_tip=0.5,
                   pose=dict(eat_pitch=4, eat_max=60, walk=20, run=28, roll=3.0, yaw=3.0, run_air=0.02, lie_pitch=0,
                             lie_head=0, sleep_max=26, sleep_turn=24, sleep_tilt=8, sad_max=24, play='club', hop=0.06,
                             look=12, curl=(28, 34))),
         col=dict(nail='#EEE6D0', mouth='#4A4A2A', nostril='#4A4A2A', horn='#E8DCB8'),
         variants={
             'male':    dict(s=1.45, col=dict(body='#E0A848', shell='#A2602E', stud='#FFF0C8', belly='#F8EAC4', club='#7A4422',
                                              beak='#F2DEB0', foot='#B87A3A')),
             'female':  dict(s=1.36, stud_k=0.8, club_k=0.85, cheeks=True,
                             col=dict(body='#9ACB7A', shell='#5E8E4A', stud='#FBF4CE', belly='#F4F4D6', club='#3E6A34',
                                      beak='#EEEACC', foot='#6E9E5A', cheek='#F2A08A')),
             'young_m': dict(s=0.74, head_k=1.30, leg_k=0.9, body_l=0.84, tail_k=0.8, eye_k=1.3, stud_k=0.5, club_k=0.6,
                             col=dict(body='#EEC070', shell='#C07E44', stud='#FFF6DA', belly='#FBF0D6', club='#94582E',
                                      beak='#F6E6C4', foot='#CC9050')),
             'young_f': dict(s=0.74, head_k=1.30, leg_k=0.9, body_l=0.84, tail_k=0.8, eye_k=1.3, stud_k=0.45, club_k=0.55,
                             cheeks=True,
                             col=dict(body='#B6DA9C', shell='#7EAE6A', stud='#FDF8E0', belly='#F8F8E4', club='#5A8A4C',
                                      beak='#F2F0DC', foot='#8EBA7A', cheek='#F5A898')),
         })


# ---------------------------------------------------------------- vlakke vormen
def dino_plate4(b, bone, col, x, pts, thick, bevel=0.012):
    """Platte plaat in het zijvlak op hoogte x, met vier hoeken pts = (voor-boven, voor-onder, achter-onder,
    achter-boven), elk (y, z). Voor de vleugels van de ptero en de vinnen."""
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1.0)
    fu, fd, bd, bu = pts
    for v in tmp.verts:
        front, upper = v.co.y < 0, v.co.z > 0
        y, z = (fu if upper else fd) if front else (bu if upper else bd)
        v.co = Vector((x + (thick / 2 if v.co.x > 0 else -thick / 2), y, z))
    if bevel > 0:
        bmesh.ops.bevel(tmp, geom=list(tmp.edges), offset=min(bevel, thick * 0.45), segments=1, profile=0.5, affect='EDGES')
    b._add(tmp, bone, col, (0, 0, 0), 0.0)


def dino_paddle(b, bone, col, root, length, width, thick, sweep, droop, sx, tip=0.45, col2=None):
    """Vin: een platte, taps toelopende peddel die vanaf root opzij steekt (sx = 1 links, -1 rechts),
    sweep graden naar achteren en droop graden omlaag. Met col2 een lichte rand aan de achterkant."""
    n = len(b.bm.verts)
    b.box(bone, col, (length, width, thick), (sx * length / 2, 0, 0), taper=(0, 1.0, tip) if sx > 0 else (0, tip, 1.0),
          hard=True, seg=1, bevel=0.45)
    if col2:
        b.box(bone, col2, (length * 0.8, width * 0.35, thick * 1.1), (sx * length * 0.45, width * 0.36, 0),
              taper=(0, 1.0, tip) if sx > 0 else (0, tip, 1.0), hard=True, seg=1, bevel=0.4)
    new = list(b.bm.verts)[n:]
    bmesh.ops.rotate(b.bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(sx * droop), 3, 'Y'), verts=new)
    bmesh.ops.rotate(b.bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(sx * sweep), 3, 'Z'), verts=new)
    bmesh.ops.translate(b.bm, vec=Vector(root), verts=new)


# ---------------------------------------------------------------- ptero: bouwen
def ptero_decor(c):
    """Pterodactylus: klein lijf, lange snavel met een kam naar achteren, korte achterpoten en grote vleugels
    aan leg_FL/FR. In rust is de vleugel opgevouwen: de voorrand loopt als voorpoot van de schouder naar de
    knokkel op de grond, de lange vingerpunt ligt naar achteren langs de grond en het vlies hangt ertussen
    tot aan de heup. Draait de vleugel om de lengte-as (ry) omhoog, dan ligt hij plat opzij: de voorrand
    wijst naar buiten, de vingerpunt naar achteren en het vlies vormt een brede vleugel."""
    b, C, P, D, k = c.b, c.C, c.P, c.D, c.k
    bl, lk, wk = P.get('body_l', 1.0), P.get('leg_k', 1.0), P.get('wing_k', 1.0)
    Lh = D['Lh'] * lk
    hy, lx = D['hip'][0] * bl, D['hip'][1]
    c.L, c.hy, c.bl_k = Lh, hy, bl
    tw, tl, th = D['torso']
    ty, tz = D['torso_at']
    dino_torso(c, C['body'], (tw, tl * bl, th), (0, ty * bl, Lh + tz), D['tilt'])
    dino_belly(c, C['belly'], 0.40)
    # korte achterpoten met een voetje van drie tenen
    c.legs = []
    for bone, sx in (('leg_HL', 1), ('leg_HR', -1)):
        x = sx * lx
        b.box('body', C['body'], (0.10, 0.16, 0.16), (x, hy, Lh + 0.02), bevel=0.42)
        dino_beam(b, bone, C['leg'], (x, hy + 0.01, 0.03), (x, hy, Lh + 0.06), 0.05, 0.055, ext=0.0, seg=1)
        for dx in (-0.025, 0.0, 0.025):
            b.box(bone, C['foot'], (0.022, 0.08, 0.03), (x + dx, hy - 0.04, 0.015), bevel=0.3, seg=1)
        c.piv[bone] = Vector((x, hy, Lh))
        c.legs.append((bone, x, hy))
    c.piv['body'] = Vector((0, hy, Lh))
    # vleugels
    (sxw, sy, sz), (ky, kz), (fy, fz), (hy2, hz2) = D['wing']
    S0 = Vector((sxw, sy * bl, sz * lk))
    for bone, sx in (('leg_FL', 1), ('leg_FR', -1)):
        S = Vector((sx * S0.x, S0.y, S0.z))
        x = sx * (S0.x + 0.03)
        K = Vector((x, ky, kz))
        F = Vector((x, fy * wk, fz))
        H = Vector((x, hy2, hz2))
        dino_plate4(b, bone, C['wing'], x, ((S.y + 0.02, S.z - 0.02), (K.y + 0.02, K.z + 0.04), (F.y, F.z), (H.y, H.z)), 0.03)
        dino_plate4(b, bone, C['wing2'], x + sx * 0.012, ((S.y + 0.12, S.z - 0.16), (K.y + 0.10, K.z + 0.10),
                                                           (F.y - 0.05, F.z + 0.03), (H.y - 0.03, H.z - 0.05)), 0.02)
        ice_stick(b, bone, C['arm'], S, K + Vector((0, 0, 0.03)), 0.06, ext=0.02)
        ice_stick(b, bone, C['arm'], K + Vector((0, 0, 0.03)), F, 0.035, tip=0.6, ext=0.01)
        for dx in (-0.025, 0.0, 0.025):   # klauwtjes aan de knokkel
            ice_stick(b, bone, C['claw'], K + Vector((sx * 0.02 + dx, -0.01, 0.02)), K + Vector((sx * 0.02 + dx, -0.06, -0.01)),
                      0.02, tip=0.4, ext=0.0)
        c.piv[bone] = S.copy()
    # nek, kop met lange snavel en kam
    (nby, nbz), (nty, ntz) = D['neck_from'], D['neck_to']
    NB = Vector((0, nby * bl, Lh + nbz))
    T = NB + Vector((0, nty, ntz)) * P.get('neck_k', 1.0)
    nw, nd, nkk = D['neck']
    dino_beam(b, 'head', C['neck'], NB - (T - NB).normalized() * 0.05, T, nw, nd, k1=nkk, ext=0.03)
    c.piv['head'] = c.piv['lids'] = NB.copy()
    hw, hl, hh = (v * k for v in D['head'])
    ho = D.get('head_off', (-0.06, 0.06))
    hcy, hz = T.y + ho[0] * k, T.z + ho[1] * k
    b.box('head', C['head'], (hw, hl, hh), (0, hcy, hz), bevel=0.3)
    c.hw, c.hl, c.hh, c.hcy, c.hz, c.face = hw, hl, hh, hcy, hz, hcy - hl / 2
    c.NB, c.NT = NB, T
    c.extra['icon_low'] = hz - hh / 2 - 0.05 * k
    bk = P.get('beak_k', 1.0)
    bl_ = 0.36 * k * bk
    face = c.face
    dino_beam(b, 'head', C['beak'], (0, face + 0.04 * k, hz - 0.02 * k), (0, face - bl_, hz - 0.06 * k), 0.10 * k, 0.075 * k,
              k1=0.25, ext=0.0, seg=1)
    dino_beam(b, 'head', C['beak2'], (0, face + 0.03 * k, hz - 0.065 * k), (0, face - bl_ * 0.9, hz - 0.085 * k), 0.085 * k,
              0.04 * k, k1=0.3, ext=0.0, seg=1)
    ck = P.get('crest_k', 1.0)
    if ck > 0:
        p0 = Vector((0, hcy - 0.02 * k, hz + hh / 2 - 0.03 * k))
        p1 = p0 + dino_dir(22) * 0.34 * k * ck
        dino_beam(b, 'head', C['crest'], p0, p1, 0.035 * k, 0.15 * k * max(ck, 0.6), k1=0.25, ext=0.02, seg=1)
    ex, ez, ee = D['eye']
    dino_eyes(c, ex * k, hz + ez * k, ee * k * P.get('eye_k', 1.0))
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.02, y=0.07)
    # piepklein staartje
    dino_tail(c, dino_tloc(c, c.tl / 2 - 0.04, -0.02), -30, -30, 0.06, 0.06, (0.06, 0.06), (0.04, 0.04), tip=0.3, seg=1)
    for y, x in P.get('spots', ()):
        dino_spot(c, C['spot'], y * c.tl, x, size=(0.06, 0.06))


# ---------------------------------------------------------------- ptero: houdingen
def dino_p_setup(G, c):
    M, s = G['bip'], G['s']
    A = M['A']
    M['L'] = c.L
    M['step'] = 0.07
    G['poser'] = dino_p_pose
    G['leg_len'] = c.L
    base = bip_fix(G, dino_p_stand(G, A['eat_pitch']), ground=BIP_CORE)
    M['eat_a'] = bip_solve_head(G, base, 0.0, A['eat_max'], BIP_CORE) - 4
    lie = bip_fix(G, merge(dino_p_lie(G), {'head': {'rz': -A['sleep_turn'], 'ry': A['sleep_tilt']}}), ground=BIP_CORE)
    M['sleep_a'] = bip_solve_head(G, lie, -10.0, A['sleep_max'], BIP_CORE) - 2
    M['sad_a'] = bip_solve_head(G, bip_fix(G, dino_p_stand(G, 4.0), ground=BIP_CORE), 0.0, A['sad_max'], BIP_CORE)
    G['eat'], G['sleep'], G['lie'], G['sad'] = (int(round(v)) for v in (M['eat_a'], M['sleep_a'], 0, M['sad_a']))
    G['eat_pitch'] = A['eat_pitch']


def dino_p_stand(G, pitch=0.0, drop=0.0):
    """Op vier poten: de romp kantelt om de heup, de vleugels draaien terug zodat de knokkels blijven staan."""
    return {'body': {'rx': pitch, 'loc': (0, 0, -drop)}, 'leg_HL': {'rx': -pitch}, 'leg_HR': {'rx': -pitch},
            'leg_FL': {'rx': -pitch}, 'leg_FR': {'rx': -pitch}}


def dino_p_lie(G):
    """Liggen: buik op de grond, achterpoten naar voren onder het lijf, en de vleugels half open plat op de
    grond (zoals een vogel die in de zon ligt): ze draaien net zo ver omhoog dat de punt de grond raakt."""
    M = G['bip']
    s = G['s']
    key = ('plie',)
    if key not in M['rest']:
        pose = {'body': {'rx': 12}, 'leg_HL': {'rx': -70}, 'leg_HR': {'rx': -70},
                'leg_FL': {'rx': -12, 'rz': -8}, 'leg_FR': {'rx': -12, 'rz': 8}}
        low = bip_low(G, pose, ('body',)) / s
        pose['body']['loc'] = (0, 0, -low)
        for a in range(0, 120, 3):
            pose['leg_FL']['ry'], pose['leg_FR']['ry'] = -float(a), float(a)
            if bip_low(G, pose, ('leg_FL', 'leg_FR')) / s >= 0.004:
                break
        M['rest'][key] = pose
    return M['rest'][key]


def dino_p_pose(name, t, G):
    """Houdingen voor de ptero. Vleugels: rx zwaait ze als voorpoten naar voren (min) of achteren (plus),
    ry draait ze omhoog en naar buiten (open = -95 links, +95 rechts)."""
    bip_linear(G)
    M = G['bip']
    A = M['A']
    w = 2 * math.pi * t
    sn, cs = math.sin(w), math.cos(w)
    blink = dino_lids(G, 1.0 if 0.60 <= t < 0.65 else 0.0)

    def tail(a=8, speed=1):
        return {'tail1': {'rz': a * math.sin(speed * w)}, 'tail2': {'rz': a * 1.2 * math.sin(speed * w - 0.9)}}

    def spread(open_, flap=0.0, fwd=0.0):
        """Vleugels open: open 0..1 (helemaal open = 95 graden omhoog), flap slaat erbij op en neer."""
        a = 95 * open_ + flap
        return {'leg_FL': {'ry': -a, 'rx': -fwd}, 'leg_FR': {'ry': a, 'rx': -fwd}}

    if name == 'Idle':
        br = math.sin(w)
        pose = merge(dino_p_stand(G, 0.8 * br), tail(6), blink,
                     {'head': {'rz': A['look'] * sn, 'rx': 3 * math.sin(2 * w) - br, 'ry': 4 * sn},
                      'leg_FL': {'ry': -2 * max(0.0, math.sin(2 * w))}, 'leg_FR': {'ry': 2 * max(0.0, math.sin(2 * w))}})
        return bip_fix(G, pose)
    if name == 'Walk':
        amp, lift = A['walk'], M['step']
        legs = {}
        for bone, ph in (('leg_FL', 0.0), ('leg_HR', 0.0), ('leg_FR', math.pi), ('leg_HL', math.pi)):
            a = w + ph
            legs[bone] = {'rx': -amp * math.sin(a), 'loc': (0, 0, lift * max(0.0, math.cos(a)))}
        pose = merge(dino_p_stand(G, 1.2 * math.cos(2 * w)), legs, tail(5),
                     {'body': {'rz': -3 * sn, 'ry': -2 * cs}, 'head': {'rx': 4 * math.cos(2 * w + 0.6), 'rz': 4 * sn}})
        return bip_fix(G, pose)
    if name == 'Run':   # rennen met halfopen vleugels die meeslaan, op de achterpoten huppend
        flap = 22 * math.sin(2 * w)
        hop = 0.5 - 0.5 * math.cos(2 * w)
        th = 30 * sn
        pose = merge({'body': {'rx': -10}, 'leg_HL': {'rx': 10 - th, 'loc': (0, 0, 0.05 * max(0.0, cs))},
                      'leg_HR': {'rx': 10 + th, 'loc': (0, 0, 0.05 * max(0.0, -cs))}},
                     spread(0.55, flap, fwd=10), tail(6, 2), {'head': {'rx': 12 + 4 * math.cos(2 * w)}})
        return bip_fix(G, pose, ground=BIP_LEGS, hop=A['hop'] * 0.5 * hop)
    if name == 'Eat':
        nib = 0.5 - 0.5 * math.sin(3 * w)
        pose = merge(dino_p_stand(G, A['eat_pitch']), tail(4), {'head': {'rx': M['eat_a'] - A['peck'] * nib, 'rz': 4 * sn}})
        return bip_fix(G, pose)
    if name == 'Sit':   # rechtop op de achterpoten, de vleugels opgevouwen langs het lijf
        pose = merge({'body': {'rx': -42}, 'leg_HL': {'rx': -10}, 'leg_HR': {'rx': -10},
                      'leg_FL': {'rx': 34, 'ry': -4}, 'leg_FR': {'rx': 34, 'ry': 4}}, blink, tail(3),
                     {'head': {'rx': 36 + 2 * sn, 'rz': A['look'] * sn}})
        return bip_fix(G, pose)
    if name in ('Lie', 'Sleep'):
        base = dino_p_lie(G)
        if name == 'Sleep':
            br = 0.5 + 0.5 * sn
            pose = merge(base, dino_lids(G, 1.0),
                         {'body': {'rx': 0.8 * br}, 'head': {'rx': M['sleep_a'] + sn, 'rz': -A['sleep_turn'], 'ry': A['sleep_tilt']}})
        else:
            pose = merge(base, blink, tail(3), {'head': {'rx': -10 + 2 * math.sin(2 * w), 'rz': A['look'] * 0.7 * sn}})
        return bip_fix(G, pose, ground=BIP_CORE)
    if name == 'Poop':
        squeeze = dino_lids(G, 1.0 if 0.30 <= t < 0.62 else 0.0)
        pose = merge(dino_p_stand(G, -10, 0.04), squeeze,
                     {'body': {'rz': 1.5 * math.sin(6 * w)}, 'tail1': {'rx': 50}, 'head': {'rx': 4}})
        return bip_fix(G, pose)
    if name == 'Pee':
        wig = math.sin(4 * w)
        pose = merge(dino_p_stand(G, -6, 0.02), blink,
                     {'body': {'rz': 3 * wig}, 'head': {'rz': 10 + 3 * sn}, 'tail1': {'rx': 30, 'rz': -20}})
        return bip_fix(G, pose)
    if name == 'Play':   # vleugels wijd open en klapwieken, met een sprongetje
        o = dino_win(t, 0.0, 0.18, 0.85, 1.0)
        flap = 26 * math.sin(4 * w) * o
        hop = max(0.0, math.sin(4 * w)) * o
        pose = merge({'body': {'rx': -16 * o}, 'leg_HL': {'rx': 16 * o}, 'leg_HR': {'rx': 16 * o}},
                     spread(o, flap, fwd=8 * o), tail(10, 4), {'head': {'rx': -6 * o + 4 * math.sin(4 * w), 'ry': 6 * sn}})
        return bip_fix(G, pose, ground=BIP_LEGS, hop=A['hop'] * hop)
    if name == 'Happy':
        hop = abs(math.sin(2 * w))
        pose = merge({'body': {'rx': -12}, 'leg_HL': {'rx': 12}, 'leg_HR': {'rx': 12}},
                     spread(0.8, 20 * math.sin(4 * w), fwd=6), tail(10, 4), {'head': {'rx': -8, 'ry': 8 * sn}})
        return bip_fix(G, pose, ground=BIP_LEGS, hop=A['hop'] * 0.7 * hop)
    if name == 'Sad':
        pose = merge(dino_p_stand(G, 4.0, 0.02), {'body': {'ry': 1.2 * sn}},
                     {'leg_FL': {'ry': -6}, 'leg_FR': {'ry': 6}, 'head': {'rx': M['sad_a'], 'rz': 5 * sn},
                      'tail1': {'rx': -10}})
        return bip_fix(G, pose)
    return {}


DINO_SETUP['ptero'] = dino_p_setup

dino_add('ptero', decor=ptero_decor, plan='ptero', view=1.3,
         dims=dict(Lh=0.26, hip=(0.12, 0.07), torso=(0.26, 0.44, 0.28), torso_at=(-0.04, 0.20), tilt=30,
                   wing=((0.12, -0.20, 0.64), (-0.40, 0.02), (0.36, 0.06), (0.10, 0.34)),
                   neck_from=(-0.22, 0.42), neck_to=(-0.10, 0.22), neck=(0.10, 0.10, 0.8),
                   head=(0.16, 0.20, 0.16), head_off=(-0.04, 0.06), eye=(0.045, 0.02, 0.05),
                   pose=dict(walk=18, eat_pitch=10, eat_max=80, sleep_max=30, sleep_turn=40, sleep_tilt=10, sad_max=30,
                             hop=0.14, look=14, peck=14)),
         col=dict(claw='#3A3330', beak2='#F6E6B8', foot='#E8A040', leg='#E8A040'),
         variants={
             'male':    dict(s=1.30, crest_k=1.0, spots=((-0.15, 0.06), (0.10, -0.05)),
                             col=dict(body='#7FB2DA', spot='#5A8CBA', belly='#EEF4F8', wing='#F0904A', wing2='#F7C060',
                                      arm='#5A8CBA', beak='#F2C24A', crest='#E0402A')),
             'female':  dict(s=1.22, crest_k=0.6, cheeks=True,
                             col=dict(body='#A9C9E6', belly='#F4F8FA', wing='#F2A6B8', wing2='#F8D0D8', arm='#7EA6C8',
                                      beak='#F6D26A', crest='#F07AA0', cheek='#F2A0A0')),
             'young_m': dict(s=0.66, head_k=1.32, leg_k=0.9, body_l=0.9, neck_k=0.8, eye_k=1.3, beak_k=0.65, crest_k=0.3,
                             wing_k=0.85,
                             col=dict(body='#9CC6E8', belly='#F4F8FB', wing='#F4AA6A', wing2='#FAD08A', arm='#78A6CC',
                                      beak='#F6D46A', crest='#F07A5A')),
             'young_f': dict(s=0.66, head_k=1.32, leg_k=0.9, body_l=0.9, neck_k=0.8, eye_k=1.3, beak_k=0.65, crest_k=0.25,
                             wing_k=0.85, cheeks=True,
                             col=dict(body='#BCD8EE', belly='#F6FAFC', wing='#F6BCC8', wing2='#FBDCE2', arm='#90B8D8',
                                      beak='#F8DC80', crest='#F496B4', cheek='#F5A8B0')),
         })


# ---------------------------------------------------------------- zeereptielen: bouwen
def dino_sea_core(c):
    """De vaste onderdelen van mosa en plesio, uit dims: een laag lijf met een lichte buik, vier vinnen aan de
    vier poot-botten (draaipunt waar de vin aan het lijf zit), nek en kop, en de staart. De vinnen raken de
    grond niet: het spel ziet ze dan als vinnen en niet als poten."""
    b, C, P, D, k = c.b, c.C, c.P, c.D, c.k
    bl, nk, tk = P.get('body_l', 1.0), P.get('neck_k', 1.0), P.get('tail_k', 1.0)
    tw, tl, th = D['torso']
    tz = th / 2 + 0.01
    dino_torso(c, C['body'], (tw, tl * bl, th), (0, D.get('torso_y', 0.0) * bl, tz), 0.0, bevel=D.get('torso_bevel', 0.36))
    dino_belly(c, C['belly'], D.get('belly', 0.38))
    c.L = tz
    c.piv['body'] = Vector((0, tl * bl * 0.3, tz))
    fk = P.get('fin_k', 1.0)
    for bone, sx, key in (('leg_FL', 1, 'fin_f'), ('leg_FR', -1, 'fin_f'), ('leg_HL', 1, 'fin_h'), ('leg_HR', -1, 'fin_h')):
        (rx_, ry_, rz_), ln, wd, sweep, droop = D[key]
        root = Vector((sx * rx_, ry_ * bl, rz_))
        dino_paddle(b, bone, C['fin'], root, ln * fk, wd * fk, 0.045, sweep, droop, sx, col2=C['fin2'])
        c.piv[bone] = root
    # nek en kop
    (nby, nbz), (nty, ntz) = D['neck_from'], D['neck_to']
    NB = Vector((0, nby * bl, nbz))
    T = NB + Vector((0, nty, ntz)) * nk
    nw, nd, nkk = D['neck']
    dino_beam(b, 'head', C['neck'], NB - (T - NB).normalized() * 0.06, T, nw, nd, k1=nkk, ext=0.04)
    c.piv['head'] = c.piv['lids'] = NB.copy()
    hw, hl, hh = (v * k for v in D['head'])
    ho = D.get('head_off', (-0.06, 0.03))
    hcy, hz = T.y + ho[0] * k, T.z + ho[1] * k
    b.box('head', C['head'], (hw, hl, hh), (0, hcy, hz), bevel=D.get('head_bevel', 0.3))
    c.hw, c.hl, c.hh, c.hcy, c.hz, c.face = hw, hl, hh, hcy, hz, hcy - hl / 2
    c.NB, c.NT = NB, T
    c.extra['icon_low'] = hz - hh / 2 - D.get('icon_neck', 0.06) * k
    ex, ez, ee = D['eye']
    dino_eyes(c, ex * k, hz + ez * k, ee * k * P.get('eye_k', 1.0))
    (tby, tbz), a1, a2, L1, L2, s1, s2 = D['tail']
    dino_tail(c, (0, tby * bl, tbz), a1, a2, L1 * tk, L2 * tk, s1, s2, tip=D.get('tail_tip', 0.3))


def mosa_decor(c):
    dino_sea_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_jaws(c, 0.20 * k, 0.34 * k * P.get('snout_k', 1.0), 0.12 * k, drop=0.04, teeth=P.get('teeth', 5), jaw=0.07, tooth=0.85)
    # donkere rug over lijf en kop
    dino_stripe(c, C['back'], 0.0, c.tl - 2 * c.tbev + 0.04, keep=0.30)
    b.box('head', C['back'], (c.hw * 0.6, c.hl * 0.7, 0.02 * k), (0, c.hcy + 0.02 * k, c.hz + c.hh / 2 - 0.002 * k), seg=1)
    # staartvin: een grote onderste lob en een kleinere bovenste, rechtop
    T = c.tail
    fk = P.get('fluke_k', 1.0)
    base = T.end - T.d2 * 0.05
    for ln, w_, ang in ((0.30 * fk, 0.15 * fk, -42), (0.20 * fk, 0.11 * fk, 34)):
        d = dino_dir(ang)
        b.box('tail2', C['fin'], (0.045, ln, w_), base + d * (ln / 2 - 0.04), rx=ang, taper=(1, 1.0, 0.35), hard=True, seg=1)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.02, y=0.10)
    dino_pattern(c, width=0.07, keep=0.42)


def plesio_decor(c):
    dino_sea_core(c)
    b, C, P, k = c.b, c.C, c.P, c.k
    dino_jaws(c, 0.13 * k, 0.15 * k * P.get('snout_k', 1.0), 0.08 * k, drop=0.03, teeth=P.get('teeth', 3), jaw=0.05, tooth=0.6)
    dino_neck_spots(c, C['spot'], P.get('neck_spots', (0.3, 0.55, 0.8)), 0.06)
    if P.get('cheeks'):
        dino_cheeks(c, C['cheek'], z=-0.02, y=0.07)
    dino_pattern(c, width=0.07, keep=0.40)


# ---------------------------------------------------------------- zeereptielen: houdingen
def dino_s_setup(G, c):
    M, s = G['bip'], G['s']
    A = M['A']
    M['L'] = c.L
    G['poser'] = dino_s_pose
    G['leg_len'] = c.L
    M['eat_a'] = bip_solve_head(G, bip_fix(G, {}, ground=('body',)), 0.0, A['eat_max'], ('body',)) - 2
    lie = bip_fix(G, {'head': {'rz': -A['sleep_turn'], 'ry': A['sleep_tilt']}}, ground=('body',))
    M['sleep_a'] = bip_solve_head(G, lie, 0.0, A['sleep_max'], ('body',)) - 2
    M['sad_a'] = bip_solve_head(G, bip_fix(G, {}, ground=('body',)), 0.0, A['sad_max'], ('body',))
    G['eat'], G['sleep'], G['lie'], G['sad'] = (int(round(v)) for v in (M['eat_a'], M['sleep_a'], 0, M['sad_a']))
    G['eat_pitch'] = 0


def dino_s_pose(name, t, G):
    """Houdingen voor mosa en plesio: zwemmen met slaande vinnen en een slingerende staart. De buik blijft op
    z = 0 (het spel laat het dier in het water zakken); kop en staart gaan nooit door de bodem."""
    bip_linear(G)
    M = G['bip']
    A = M['A']
    w = 2 * math.pi * t
    sn, cs = math.sin(w), math.cos(w)
    blink = dino_lids(G, 1.0 if 0.60 <= t < 0.65 else 0.0)
    plesio = A['fins'] == 'fly'

    def fins(f_up=0.0, h_up=0.0, f_back=0.0, h_back=0.0):
        """Vinnen: up tilt de punt omhoog (min = omlaag), back zwaait hem naar achteren."""
        return {'leg_FL': {'ry': -f_up, 'rz': f_back}, 'leg_FR': {'ry': f_up, 'rz': -f_back},
                'leg_HL': {'ry': -h_up, 'rz': h_back}, 'leg_HR': {'ry': h_up, 'rz': -h_back}}

    def sway(a1, a2, ph=0.0, speed=1, up=0.0):
        return {'tail1': {'rz': a1 * math.sin(speed * w + ph), 'rx': up},
                'tail2': {'rz': a2 * math.sin(speed * w + ph - 1.0), 'rx': up * 0.4}}

    def fix(pose, hop=0.0):
        pose = bip_fix(G, pose, ground=('body', 'leg_FL', 'leg_FR', 'leg_HL', 'leg_HR'), hop=hop)
        return dino_lift_tail(G, pose)

    if name == 'Idle':
        pose = merge(fins(6 + 6 * sn, 5 + 5 * math.sin(w + 1.5), 4 * cs, 4 * math.cos(w + 1.5)), sway(6, 9), blink,
                     {'body': {'ry': 1.5 * sn}, 'head': {'rz': A['look'] * sn, 'rx': 2 * math.sin(2 * w)}})
        return fix(pose)
    if name in ('Walk', 'Run'):
        big = 1.0 if name == 'Walk' else 1.5
        if plesio:   # vliegen onder water: voor- en achtervinnen slaan om en om
            pose = merge(fins(8 + 22 * big * sn, 8 + 18 * big * math.sin(w + math.pi), 6 * cs, 6 * math.cos(w + math.pi)),
                         sway(5, 8), {'body': {'rx': 1.5 * math.cos(2 * w)},
                                      'head': {'rz': 4 * sn, 'rx': 3 * math.sin(2 * w + 0.6)}})
            return fix(pose, hop=0.01 * big * (0.5 + 0.5 * math.sin(2 * w)))
        pose = merge(fins(8 + 8 * big * sn, 6 + 6 * big * math.sin(w + 1.0), 6 * cs, 6 * math.cos(w + 1.0)),
                     sway(14 * big, 24 * big, ph=-0.8),
                     {'body': {'rz': 4 * big * sn}, 'head': {'rz': -5 * big * math.sin(w + 0.5), 'rx': 2 * math.sin(2 * w)}})
        return fix(pose)
    if name == 'Eat':
        if plesio:   # nek omlaag en kleine hapjes
            nib = 0.5 - 0.5 * math.sin(3 * w)
            pose = merge(fins(6, 5), sway(4, 6), {'head': {'rx': M['eat_a'] - 10 * nib, 'rz': 6 * math.sin(w)}})
        else:        # happen: kop naar voren omlaag, bijten en schudden
            ph = (2 * t) % 1.0
            bite = dino_win(ph, 0.0, 0.25, 0.45, 0.7)
            shake = math.sin(ph * 2 * math.pi * 5) * dino_win(ph, 0.4, 0.5, 0.65, 0.75)
            pose = merge(fins(6, 5), sway(6, 10), {'head': {'rx': min(M['eat_a'], 14) * bite, 'rz': 10 * shake}})
        return fix(pose)
    if name == 'Sit':   # kop omhoog en rondkijken
        pose = merge(fins(10, 6), sway(4, 6), blink, {'head': {'rx': -A['sit_up'] + 2 * sn, 'rz': A['look'] * sn}})
        return fix(pose)
    if name in ('Lie', 'Sleep'):
        if name == 'Sleep':
            pose = merge(fins(-2, -2, -6, -6), dino_lids(G, 1.0),
                         {'body': {'loc': (0, 0, 0.004 * sn)},
                          'head': {'rx': M['sleep_a'] + sn, 'rz': -A['sleep_turn'], 'ry': A['sleep_tilt']},
                          'tail1': {'rz': A['curl'][0]}, 'tail2': {'rz': A['curl'][1]}})
        else:
            pose = merge(fins(0, 0, -4, -4), sway(3, 5), blink, {'head': {'rx': 4 + 2 * math.sin(2 * w), 'rz': A['look'] * 0.6 * sn}})
        return fix(pose)
    if name == 'Poop':
        squeeze = dino_lids(G, 1.0 if 0.30 <= t < 0.62 else 0.0)
        pose = merge(fins(8, 4), squeeze, {'body': {'rz': 1.5 * math.sin(6 * w)}, 'tail1': {'rx': A['tail_up']}, 'tail2': {'rx': 10},
                                           'head': {'rx': -4}})
        return fix(pose)
    if name == 'Pee':
        wig = math.sin(4 * w)
        pose = merge(fins(8, 4), blink, {'body': {'ry': -5}, 'head': {'rz': 12 + 3 * sn},
                                         'tail1': {'rx': A['tail_up'] * 0.5, 'rz': -16 + 5 * wig}, 'tail2': {'rz': -10}})
        return fix(pose)
    if name == 'Play':
        if plesio:   # nek in een rondje zwaaien en met de vinnen klappen
            o = dino_win(t, 0.0, 0.15, 0.85, 1.0)
            pose = merge(fins(o * (20 + 18 * math.sin(6 * w)), o * (14 + 12 * math.sin(6 * w + 1))), sway(12, 16, speed=2),
                         {'head': {'rx': -14 * o + 10 * o * math.sin(2 * w), 'rz': 18 * o * math.cos(2 * w)}})
            return fix(pose, hop=0.04 * o * max(0.0, math.sin(4 * w)))
        # mosa: kop omhoog, een boog met het lijf en hard met de staart slaan
        up = dino_win(t, 0.05, 0.3, 0.55, 0.85)
        pose = merge(fins(14 * up + 10 * math.sin(6 * w), 10 * up), sway(18, 30, speed=2, up=10 * up),
                     {'body': {'rx': -10 * up}, 'head': {'rx': -14 * up}})
        return fix(pose, hop=0.10 * up)
    if name == 'Happy':
        hop = abs(math.sin(2 * w))
        pose = merge(fins(14 + 14 * math.sin(4 * w), 10 + 10 * math.sin(4 * w + 1)), sway(16, 22, speed=4, up=6 * hop),
                     {'head': {'rx': -10, 'ry': 8 * sn}})
        return fix(pose, hop=A['hop'] * hop)
    if name == 'Sad':
        pose = merge(fins(-4, -4, -8, -8), {'body': {'ry': 1.2 * sn}},
                     {'head': {'rx': M['sad_a'], 'rz': 5 * sn}, 'tail1': {'rz': 3 * sn}})
        return fix(pose)
    return {}


DINO_SETUP['sea'] = dino_s_setup

dino_add('mosa', decor=mosa_decor, plan='sea', view=1.5,
         dims=dict(torso=(0.44, 0.96, 0.40), torso_y=0.0, fin_f=((0.19, -0.26, 0.17), 0.38, 0.17, 35, 6),
                   fin_h=((0.17, 0.30, 0.17), 0.30, 0.15, 42, 6),
                   neck_from=(-0.40, 0.25), neck_to=(-0.12, 0.0), neck=(0.32, 0.32, 0.95),
                   head=(0.30, 0.32, 0.27), head_off=(-0.08, 0.03), eye=(0.09, 0.055, 0.072),
                   tail=((0.42, 0.22), 4, 6, 0.55, 0.55, (0.32, 0.32), (0.17, 0.17)), tail_tip=0.35,
                   pose=dict(fins='paddle', eat_max=20, sleep_max=10, sleep_turn=24, sleep_tilt=6, sad_max=12, sit_up=16,
                             tail_up=20, hop=0.06, look=10, curl=(30, 40))),
         col=dict(tooth='#FFFFFF', mouth='#4A2A3A', nostril='#1E3A4E'),
         variants={
             'male':    dict(s=1.30, teeth=5, stripes=(-0.3, -0.1, 0.1, 0.3), tail_stripes=((1, 0.3), (1, 0.7), (2, 0.3)),
                             col=dict(body='#3A78A8', back='#24507A', stripe='#24507A', belly='#E0F0F4', jaw='#D6EAF0',
                                      fin='#2C6090', fin2='#7FB8DA')),
             'female':  dict(s=1.22, teeth=5, cheeks=True, spots=((-0.25, 0.1), (0.0, -0.1), (0.25, 0.08)),
                             tail_stripes=((1, 0.4), (2, 0.3)),
                             col=dict(body='#3E9AA4', back='#2A7280', stripe='#2A7280', spot='#7ACCD2', belly='#E6F6F4',
                                      jaw='#DCF0EE', fin='#2E7E8A', fin2='#8AD4D8', cheek='#F2A0A8')),
             'young_m': dict(s=0.66, head_k=1.32, body_l=0.84, tail_k=0.8, snout_k=0.7, eye_k=1.3, teeth=3, fin_k=0.9, fluke_k=0.8,
                             spots=((-0.15, 0.1), (0.15, -0.1)),
                             col=dict(body='#5A9ACC', back='#3E78A8', spot='#A8D2EE', belly='#EEF8FA', jaw='#E4F2F6',
                                      fin='#4A88B8', fin2='#9ACAE6')),
             'young_f': dict(s=0.66, head_k=1.32, body_l=0.84, tail_k=0.8, snout_k=0.7, eye_k=1.3, teeth=3, fin_k=0.9, fluke_k=0.8,
                             cheeks=True, spots=((-0.1, -0.1), (0.2, 0.1)),
                             col=dict(body='#5EB6BE', back='#3E929C', spot='#A8E0E4', belly='#F0FAF8', jaw='#E6F4F2',
                                      fin='#4AA0AA', fin2='#A0DCE0', cheek='#F5A8B0')),
         })

dino_add('plesio', decor=plesio_decor, plan='sea', view=1.4,
         dims=dict(torso=(0.50, 0.70, 0.32), torso_y=0.05, torso_bevel=0.42, fin_f=((0.22, -0.14, 0.21), 0.42, 0.16, 30, 0),
                   fin_h=((0.20, 0.24, 0.21), 0.34, 0.14, 40, 0),
                   neck_from=(-0.26, 0.22), neck_to=(-0.48, 0.64), neck=(0.16, 0.16, 0.7),
                   head=(0.17, 0.22, 0.15), head_off=(-0.06, 0.03), eye=(0.05, 0.03, 0.05), icon_neck=0.08,
                   tail=((0.36, 0.17), -4, -2, 0.22, 0.20, (0.20, 0.18), (0.11, 0.10)), tail_tip=0.25,
                   pose=dict(fins='fly', eat_max=60, sleep_max=50, sleep_turn=40, sleep_tilt=8, sad_max=40, sit_up=20,
                             tail_up=20, hop=0.06, look=14, curl=(26, 34))),
         col=dict(tooth='#FFFFFF', mouth='#3A2A3A', nostril='#1E3A3A'),
         variants={
             'male':    dict(s=1.40, teeth=3, spots=((-0.25, 0.12), (-0.05, -0.12), (0.15, 0.1), (0.3, -0.08)),
                             flank=((-0.15, 1, 0.1), (0.1, -1, 0.1)),
                             col=dict(body='#3FA39A', spot='#2A7A72', belly='#E8F6F0', jaw='#DDF0EA', fin='#2E8A82',
                                      fin2='#8AD4CC')),
             'female':  dict(s=1.30, teeth=3, cheeks=True, stripes=(-0.25, 0.0, 0.25), neck_spots=(0.35, 0.7),
                             col=dict(body='#6FAED8', stripe='#4A88B6', spot='#4A88B6', belly='#EEF6FA', jaw='#E2EEF6',
                                      fin='#4E90C0', fin2='#A6D2EE', cheek='#F2A0A8')),
             'young_m': dict(s=0.70, head_k=1.34, body_l=0.86, neck_k=0.7, tail_k=0.8, eye_k=1.3, teeth=2, fin_k=0.9,
                             spots=((-0.1, 0.1), (0.15, -0.1)), neck_spots=(0.5,),
                             col=dict(body='#62C0B6', spot='#A2E2DA', belly='#F2FAF6', jaw='#E6F4F0', fin='#4AA89E',
                                      fin2='#A8E2DA')),
             'young_f': dict(s=0.70, head_k=1.34, body_l=0.86, neck_k=0.7, tail_k=0.8, eye_k=1.3, teeth=2, fin_k=0.9,
                             cheeks=True, spots=((-0.15, -0.1), (0.1, 0.1)), neck_spots=(0.5,),
                             col=dict(body='#8CC4E6', spot='#C2E0F4', belly='#F4FAFC', jaw='#E8F2FA', fin='#70AAD4',
                                      fin2='#B8DAF2', cheek='#F5A8B0')),
         })
