# Maakt de echte foto's en filmpjes voor het dierenboek (games/zoo/public/echt) uit keuzes.json.
#
#   python tools/echt/maak.py --ffmpeg "pad/naar/ffmpeg.exe" [soort ...]
#
# keuzes.json zegt per diersoort welke bestanden van Wikimedia Commons erin komen:
#   "giraffe": { "photos": ["Giraffe Mikumi National Park.jpg", ...], "film": { "file": "...webm", "from": 12, "len": 10 } }
# Alleen beelden met een vrije licentie (CC0, publiek domein, CC BY, CC BY-SA); wie het maakte en de licentie komen in
# echt.json, en het spel zet ze onder elk beeld. Foto's worden webp van hooguit 1000 beeldpunten breed, met een klein
# vierkant plaatje voor het dierenboek; een filmpje wordt een stukje van `len` tellen, 480 hoog, H.264, zonder
# geluid. Met "sound": true blijft het geluid erbij; zet dat alleen als je het filmpje zelf beluisterd hebt (er kan
# van alles op staan, zoals pratende mensen).
import argparse, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
from io import BytesIO
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'games', 'zoo', 'public', 'echt')
UA = {'User-Agent': 'SMJZooAssetTool/1.0 (educational kids game; image selection)'}
OK_LICENSE = re.compile(r'^(CC0|Public domain|PD|CC BY(-SA)? [1-4]\.0|CC BY(-SA)? 2\.5)', re.I)


def get(url, tries=6):
    for attempt in range(tries):
        time.sleep(1.0)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            wait = int(e.headers.get('Retry-After') or 0) or 10 * (attempt + 1)
            print('  opnieuw', e.code, wait, file=sys.stderr)
            time.sleep(min(wait, 90))
    raise SystemExit(f'lukt niet: {url}')


def api(**params):
    params.update(format='json', formatversion='2')
    return json.loads(get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)))


NAMEN = json.load(open(os.path.join(HERE, 'namen.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'namen.json')) else {}


def tidy(artist, user=''):
    """Een korte, leesbare naam van de maker uit wat Commons erover zegt (daar staat soms een hele zin)."""
    m = re.match(r'No machine-readable author provided\.\s*(.+?)\s+assumed', artist) or re.match(r'The original uploader was (.+?) at ', artist)
    if m:
        return m.group(1)
    if not artist or artist.lower().startswith('feel free'):
        return user or 'onbekend'
    artist = re.sub(r'\s*,?\s*https?://\S+', '', artist)
    artist = re.split(r'\s+Publicada por|;|, with a retouche|, picture improved', artist)[0]
    before = artist
    artist = re.sub(r'\s*\([^)]*\)', '', artist).strip() or before.strip('() -')
    artist = re.sub(r'^Photograph by\s+', '', artist, flags=re.I)
    artist = re.sub(r'(en:)?User:', '', artist)
    artist = re.sub(r'\s+\d{4}\.?$', '', artist)
    # Flickr: 'Naam from Plaats, Land' wordt 'Naam'
    artist = re.sub(r'\s+from\s+[A-Z].*$', '', artist)
    artist = re.sub(r'^original by\s+', '', artist, flags=re.I)
    if artist.count(',') >= 3:
        artist = artist.split(',')[0] + ' e.a.'
    if len(artist) > 60:
        artist = artist[:57].rsplit(' ', 1)[0] + '...'
    return artist


def meta(m, user='', name=''):
    lic = m.get('LicenseShortName', {}).get('value', '')
    clean = lambda key: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', m.get(key, {}).get('value', ''))).strip()
    if not OK_LICENSE.match(lic):
        raise SystemExit(f'licentie niet vrij genoeg: {lic}')
    return lic, NAMEN.get(name) or tidy(clean('Artist'), user)


def photo(sp, n, name):
    d = api(action='query', titles='File:' + name, prop='imageinfo', iiprop='url|extmetadata|user', iiurlwidth='1280')
    ii = d['query']['pages'][0]['imageinfo'][0]
    lic, artist = meta(ii.get('extmetadata', {}), ii.get('user', ''), name)
    im = ImageOps.exif_transpose(Image.open(BytesIO(get(ii['thumburl'])))).convert('RGB')
    im.thumbnail((1000, 1000), Image.LANCZOS)
    rel = f'{sp}/{n + 1}.webp'
    im.save(os.path.join(OUT, rel), 'WEBP', quality=78, method=6)
    return im, dict(src=rel, by=artist, license=lic, url=ii['descriptionurl'])


def film(sp, pick, ffmpeg, raw_dir=None):
    d = api(action='query', titles='File:' + pick['file'], prop='videoinfo', viprop='url|extmetadata|derivatives|user')
    v = d['query']['pages'][0]['videoinfo'][0]
    lic, artist = meta(v.get('extmetadata', {}), v.get('user', ''), pick['file'])
    ders = [x for x in v.get('derivatives', []) if 'webm' in x.get('type', '')]
    src = next((x['src'] for want in (480, 720, 360) for x in ders if x.get('height') == want), None) or v['url']
    with tempfile.TemporaryDirectory() as tmp:
        raw = os.path.join(tmp, 'raw.webm')
        # al eens opgehaald (zie --raw): dan dat bestand, anders van Commons
        have = [f for f in os.listdir(raw_dir) if f.startswith(sp + '_') and f.endswith('.webm')] if raw_dir and os.path.isdir(raw_dir) else []
        open(raw, 'wb').write(open(os.path.join(raw_dir, have[0]), 'rb').read() if have else get(src))
        rel, poster = f'{sp}/film.mp4', f'{sp}/film.webp'
        start, length = float(pick.get('from', 0)), float(pick.get('len', 10))
        fade = max(0.0, length - 0.6)
        vf = f'scale=-2:480,fade=t=in:st=0:d=0.3,fade=t=out:st={fade}:d=0.6'
        base = [ffmpeg, '-y', '-hide_banner', '-loglevel', 'error', '-ss', str(start), '-t', str(length), '-i', raw]
        audio = ['-c:a', 'aac', '-b:a', '96k', '-af', f'afade=t=in:d=0.3,afade=t=out:st={fade}:d=0.6'] if pick.get('sound') else ['-an']
        for enc in (['-c:v', 'h264_nvenc', '-preset', 'p6', '-cq', '30', '-b:v', '0', '-maxrate', '900k', '-bufsize', '1800k'],
                    ['-c:v', 'h264_mf', '-b:v', '800k']):
            r = subprocess.run(base + ['-vf', vf, '-pix_fmt', 'yuv420p'] + enc + audio + ['-movflags', '+faststart', os.path.join(OUT, rel)], capture_output=True, text=True)
            if r.returncode == 0:
                break
            print('  encoder lukt niet:', enc[1], r.stderr.strip()[-200:], file=sys.stderr)
        else:
            raise SystemExit('geen encoder werkt')
        # het eerste beeld (na het invagen) als plaatje voor het filmpje begint
        still = os.path.join(tmp, 'still.png')
        subprocess.run([ffmpeg, '-y', '-hide_banner', '-loglevel', 'error', '-ss', str(start + 0.5), '-i', raw, '-frames:v', '1', '-vf', 'scale=-2:480', still], check=True)
        Image.open(still).convert('RGB').save(os.path.join(OUT, poster), 'WEBP', quality=75, method=6)
    return dict(src=rel, poster=poster, by=artist, license=lic, url=v['descriptionurl'])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ffmpeg', default='ffmpeg')
    ap.add_argument('--namen', action='store_true', help='alleen de makersnamen in echt.json opnieuw netjes maken (zie tidy, namen.json)')
    ap.add_argument('--raw', help='map met eerder opgehaalde filmpjes ({soort}_*.webm)')
    ap.add_argument('--alleen-film', action='store_true', help='de fotos laten staan, alleen het filmpje (opnieuw) maken')
    ap.add_argument('soorten', nargs='*')
    args = ap.parse_args()
    keuzes = json.load(open(os.path.join(HERE, 'keuzes.json'), encoding='utf-8'))
    path = os.path.join(OUT, 'echt.json')
    os.makedirs(OUT, exist_ok=True)
    have = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
    if args.namen:
        for entry in have.values():
            for shot in entry['photos'] + ([entry['film']] if 'film' in entry else []):
                file = urllib.parse.unquote(shot['url'].rsplit('File:', 1)[1]).replace('_', ' ')
                shot['by'] = NAMEN.get(file) or tidy(shot['by'])
        json.dump(have, open(path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
        return
    for sp in args.soorten or list(keuzes):
        k = keuzes[sp]
        os.makedirs(os.path.join(OUT, sp), exist_ok=True)
        if args.alleen_film and sp in have:
            if k.get('film'):
                have[sp]['film'] = film(sp, k['film'], args.ffmpeg, args.raw)
                json.dump(have, open(path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
                print(sp, 'filmpje')
            continue
        shots, first = [], None
        for n, name in enumerate(k['photos']):
            im, shot = photo(sp, n, name)
            first = first or im
            shots.append(shot)
        # het plaatje in het dierenboek: vierkant uit het midden van de eerste foto (of waar `focus` zegt)
        fx, fy = k.get('focus', [0.5, 0.5])
        thumb = ImageOps.fit(first, (240, 240), Image.LANCZOS, centering=(fx, fy))
        thumb.save(os.path.join(OUT, sp, 'thumb.webp'), 'WEBP', quality=76, method=6)
        entry = dict(photos=shots, thumb=f'{sp}/thumb.webp')
        if k.get('film'):
            entry['film'] = film(sp, k['film'], args.ffmpeg, args.raw)
        have[sp] = entry
        json.dump(have, open(path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
        print(sp, len(shots), 'foto\'s', '+ filmpje' if 'film' in entry else '')
    # in de volgorde van keuzes.json (en dus van het spel)
    order = {s: i for i, s in enumerate(keuzes)}
    json.dump(dict(sorted(have.items(), key=lambda kv: order.get(kv[0], 999))), open(path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
