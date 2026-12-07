"""Our own maps of the IndyCar venues, drawn from OpenStreetMap data (ODbL),
fetched through Overpass on December 7, 2026. Never traced from official
graphics.

To rerun: save the results of overpass-ims.txt and overpass-bcn.txt as
osm_ims.json and osm_bcn.json in an empty folder, then run

    python3 build_maps.py <that folder> <repository root>

It writes the getting-there maps to public/maps/indycar/ (one file per size
and theme, because an <img> cannot read the page theme) and the small outline
and zone maps to data/indycar-venue-maps.ts, which the page draws inline."""
import json, math, os, re, sys

SOURCE = '.'

def load(name):
    return json.load(open(os.path.join(SOURCE, name)))

def rdp(pts, eps):
    if len(pts) < 3: return pts
    if pts[0] == pts[-1] or (abs(pts[0][0]-pts[-1][0]) < 1e-6 and abs(pts[0][1]-pts[-1][1]) < 1e-6):
        h = len(pts)//2
        return rdp(pts[:h+1], eps)[:-1] + rdp(pts[h:], eps)
    (x1,y1),(x2,y2) = pts[0], pts[-1]
    dx,dy = x2-x1, y2-y1; n = math.hypot(dx,dy) or 1e-9
    dmax, idx = 0, 0
    for i,(x,y) in enumerate(pts[1:-1],1):
        d = abs(dy*x - dx*y + x2*y1 - y2*x1)/n
        if d > dmax: dmax, idx = d, i
    if dmax > eps:
        return rdp(pts[:idx+1],eps)[:-1] + rdp(pts[idx:],eps)
    return [pts[0], pts[-1]]

class Proj:
    def __init__(s, bbox, W, H, pad=24, lat0=None):
        s.la0, s.lo0, s.la1, s.lo1 = bbox
        lat0 = lat0 or (s.la0+s.la1)/2
        s.kx = math.cos(math.radians(lat0))
        w = (s.lo1-s.lo0)*s.kx; h = (s.la1-s.la0)
        s.sc = min((W-2*pad)/w, (H-2*pad)/h)
        s.ox = (W - w*s.sc)/2; s.oy = (H - h*s.sc)/2
        s.W, s.H = W, H
    def __call__(s, lat, lon):
        return ((lon-s.lo0)*s.kx*s.sc + s.ox, (s.la1-lat)*s.sc + s.oy)
    def m_per_unit(s):
        return 111320/ s.sc  # metres per svg unit (lat-based)

def pathd(pts):
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x,y in pts)

def geom(e, P, eps=0.8):
    return rdp([P(p['lat'], p['lon']) for p in e['geometry']], eps)

def scale_bar(P, x, y, km, label, fs):
    L = km*1000 / P.m_per_unit()
    return (f'<g class="m-scale"><line x1="{x}" y1="{y}" x2="{x+L:.1f}" y2="{y}" class="m-scale-line"/>'
            f'<line x1="{x}" y1="{y-5}" x2="{x}" y2="{y+5}" class="m-scale-line"/><line x1="{x+L:.1f}" y1="{y-5}" x2="{x+L:.1f}" y2="{y+5}" class="m-scale-line"/>'
            f'<text x="{x}" y="{y-10}" font-size="{fs}" class="m-muted">{label}</text></g>')

def north(x, y, fs):
    return (f'<g transform="translate({x},{y})"><path d="M0,-16 L8,8 L0,3 L-8,8 z" class="m-ink-fill"/>'
            f'<text x="0" y="{fs+12}" font-size="{fs}" text-anchor="middle" class="m-ink" font-weight="600">N</text></g>')

def pin(x, y, n, fs, kind='solid'):
    r = fs*0.95
    cls = 'm-pin' if kind == 'solid' else 'm-pin-ring'
    return (f'<g class="{cls}"><circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}"/>'
            f'<text x="{x:.1f}" y="{y+fs*0.36:.1f}" font-size="{fs*0.95:.1f}" text-anchor="middle" font-weight="700">{n}</text></g>')

def label(x, y, t, fs, anchor='start', cls='m-ink', weight=600, halo=True):
    h = f'<text x="{x:.1f}" y="{y:.1f}" font-size="{fs}" text-anchor="{anchor}" class="m-halo" font-weight="{weight}">{t}</text>' if halo else ''
    return h + f'<text x="{x:.1f}" y="{y:.1f}" font-size="{fs}" text-anchor="{anchor}" class="{cls}" font-weight="{weight}">{t}</text>'

def svg_open(W, H, title, desc, idp):
    return (f'<svg viewBox="0 0 {W} {H}" class="map-svg" role="img" aria-labelledby="{idp}-t {idp}-d" font-family="Inter, system-ui, sans-serif">'
            f'<title id="{idp}-t">{title}</title><desc id="{idp}-d">{desc}</desc><rect width="{W}" height="{H}" class="m-bg"/>')

# ---------------- IMS getting there ----------------
def ims_getting_there(W, H, fs, idp):
    d = load('osm_ims.json')['elements']
    bbox = (39.700, -86.330, 39.822, -86.140)
    P = Proj(bbox, W, H, pad=10)
    o = [svg_open(W, H, 'Getting to Indianapolis Motor Speedway',
        'Map of west Indianapolis showing Indianapolis International Airport to the southwest, downtown Indianapolis to the east and the Speedway oval to the northwest, with the two official race-day shuttle lots, the rideshare point at 10th and Polco Streets and the main roads.', idp)]
    for e in d:
        t = e.get('tags', {})
        if t.get('waterway') == 'river':
            o.append(f'<path d="{pathd(geom(e,P))}" class="m-water"/>')
    for e in d:
        t = e.get('tags', {}); hw = t.get('highway')
        if hw in ('primary','secondary','tertiary','residential','unclassified'):
            o.append(f'<path d="{pathd(geom(e,P))}" class="m-road"/>')
    for e in d:
        if e.get('tags', {}).get('highway') == 'motorway':
            o.append(f'<path d="{pathd(geom(e,P))}" class="m-motor"/>')
    for e in d:
        if e.get('tags', {}).get('aeroway') == 'runway':
            o.append(f'<path d="{pathd(geom(e,P,0.3))}" class="m-runway"/>')
    for e in d:
        n = e.get('tags', {}).get('name', '')
        if n.startswith('Indianapolis Motor Speedway -'):
            o.append(f'<path d="{pathd(geom(e,P,0.3))}" class="m-track"/>')
    # places
    ims = P(39.7950, -86.2347); air = P(39.7173, -86.2944); dt = P(39.7684, -86.1581)
    lot_air = P(39.7392093, -86.2699325); lot_dt = P(39.7616472, -86.1675658); rs = P(39.780434, -86.234272)
    o.append(label(ims[0]+fs*1.6, ims[1]-fs*0.6, 'Indianapolis Motor Speedway', fs*1.05, cls='m-ink', weight=700))
    o.append(label(air[0]+fs*1.2, air[1]+fs*1.9, 'Indianapolis International (IND)', fs, weight=600))
    o.append(label(dt[0], dt[1]-fs*1.6, 'Downtown', fs, anchor='middle', weight=600))
    o.append(f'<circle cx="{dt[0]:.1f}" cy="{dt[1]:.1f}" r="{fs*0.35:.1f}" class="m-ink-fill"/>')
    for x, y, n in ((lot_air[0], lot_air[1], 1), (lot_dt[0], lot_dt[1]+fs*0.2, 2), (rs[0], rs[1], 3)):
        o.append(pin(x, y, n, fs))
    o.append(scale_bar(P, 20, H-22, 2, '2 km (about 1.2 miles)', fs*0.8))
    o.append(north(W-28, 34, fs*0.8))
    o.append('</svg>')
    return ''.join(o)

# ---------------- IMS oval picker diagram ----------------
IMS_ZONES = [  # zone key, OSM segment names, number
    ('front', ['Indianapolis Motor Speedway - Main Straight', 'Indianapolis Motor Speedway - Main Straigt'], 1),
    ('t1', ['Indianapolis Motor Speedway - Turn 1'], 2),
    ('south', ['Indianapolis Motor Speedway - South Straight'], 3),
    ('t2', ['Indianapolis Motor Speedway - Turn 2'], 4),
    ('back', ['Indianapolis Motor Speedway - Backstretch'], 5),
    ('t3', ['Indianapolis Motor Speedway - Turn 3'], 6),
    ('north', ['Indianapolis Motor Speedway - North Straight'], 7),
    ('t4', ['Indianapolis Motor Speedway - Turn 4'], 8),
]
def ims_oval(W, H, fs, idp):
    d = load('osm_ims.json')['elements']
    segs = {}
    allp = []
    for e in d:
        n = e.get('tags', {}).get('name', '')
        if n.startswith('Indianapolis Motor Speedway -'):
            segs.setdefault(n, []).append(e); allp += e['geometry']
    la = [p['lat'] for p in allp]; lo = [p['lon'] for p in allp]
    P = Proj((min(la), min(lo), max(la), max(lo)), W, H, pad=fs*4.2)
    o = [svg_open(W, H, 'Indianapolis Motor Speedway oval with grandstand zones',
        'North-up outline of the 2.5-mile oval. The pit-side main straight runs north to south on the west side. Numbered zones mark the main straight, Turn 1, the south short chute, Turn 2, the backstretch, Turn 3, the north short chute and Turn 4. Zones are approximate.', idp)]
    for segl in segs.values():
        for e in segl:
            o.append(f'<path d="{pathd(geom(e,P,0.3))}" class="m-track-base"/>')
    for e in d:
        pass
    cx = sum(P(p['lat'], p['lon'])[0] for p in allp)/len(allp); cy = sum(P(p['lat'], p['lon'])[1] for p in allp)/len(allp)
    for key, names, num in IMS_ZONES:
        pts = []
        for nm in names:
            for e in segs.get(nm, []):
                g = geom(e, P, 0.3)
                o.append(f'<path d="{pathd(g)}" class="m-zone" data-zone="{key}"/>')
                pts += g
        mx = sum(x for x, _ in pts)/len(pts); my = sum(y for _, y in pts)/len(pts)
        vx, vy = mx-cx, my-cy; n = math.hypot(vx, vy) or 1
        px, py = mx + vx/n*fs*2.3, my + vy/n*fs*2.3
        o.append(f'<g data-zone-pin="{key}">' + pin(px, py, num, fs*1.1) + '</g>')
    o.append(label(cx, cy-fs*0.4, 'Infield', fs*0.9, anchor='middle', cls='m-muted', weight=500, halo=False))
    o.append(label(cx, cy+fs*0.9, 'mounds (general admission)', fs*0.75, anchor='middle', cls='m-muted', weight=400, halo=False))
    o.append(north(W-24, 30, fs*0.75))
    o.append('</svg>')
    return ''.join(o)

# ---------------- Barcelona circuit ----------------
BCN_CHAIN = [831804327, 1560896065, 1560896066, 1560896061, 1560896063, 1560896062, 1560896068, 1560896067]
def bcn_lap():
    d = {e['id']: e for e in load('osm_bcn.json')['elements'] if e['type'] == 'way'}
    pts = []
    for i in BCN_CHAIN:
        g = d[i]['geometry']; pts += (g if not pts else g[1:])
    return pts

def straightest(pts):
    """Return index range (a,b) of the longest run with heading change < 6 deg."""
    import math
    k = math.cos(math.radians(41.57))
    xy = [(p['lon']*111320*k, p['lat']*110540) for p in pts]
    best = (0, 0, 0)
    n = len(xy)
    for a in range(n-1):
        h0 = math.atan2(xy[a+1][1]-xy[a][1], xy[a+1][0]-xy[a][0]); L = 0
        b = a
        while b < n-1:
            h = math.atan2(xy[b+1][1]-xy[b][1], xy[b+1][0]-xy[b][0])
            dh = abs((h-h0+math.pi) % (2*math.pi) - math.pi)
            if dh > math.radians(6): break
            L += math.dist(xy[b], xy[b+1]); b += 1
        if L > best[2]: best = (a, b, L)
    return best

def bcn_circuit(W, H, fs, idp):
    pts = bcn_lap()
    la = [p['lat'] for p in pts]; lo = [p['lon'] for p in pts]
    P = Proj((min(la), min(lo), max(la), max(lo)), W, H, pad=fs*3.6)
    xy = [P(p['lat'], p['lon']) for p in pts]
    a, b, L = straightest(pts)
    n = len(xy)
    # Turn 1 = the first ~12% of track after the straight; final corners = ~10% before it
    def run(i, j): return [xy[k % n] for k in range(i, j+1)]
    seg_main = run(a, b)
    seg_t1 = run(b, b+max(6, n//14))
    seg_last = run(a-max(8, n//10), a)
    o = [svg_open(W, H, 'Circuit de Barcelona-Catalunya: where the views point',
        'North-up outline of the 4.657 km (2.894 miles) Grand Prix layout. Highlighted: the main straight with the start and pits, the Turn 1 braking zone at its end, and the final corners before the straight. Stand positions are not shown.', idp)]
    o.append(f'<path d="{pathd(rdp(xy,0.4))} Z" class="m-track-base"/>')
    for key, seg, num in (('main', seg_main, 1), ('t1', seg_t1, 2), ('last', seg_last, 3)):
        o.append(f'<path d="{pathd(seg)}" class="m-zone" data-zone="{key}"/>')
    cx = sum(x for x, _ in xy)/n; cy = sum(y for _, y in xy)/n
    for key, seg, num in (('main', seg_main, 1), ('t1', seg_t1, 2), ('last', seg_last, 3)):
        mx = sum(x for x, _ in seg)/len(seg); my = sum(y for _, y in seg)/len(seg)
        vx, vy = mx-cx, my-cy; nn = math.hypot(vx, vy) or 1
        o.append(pin(mx+vx/nn*fs*2.0, my+vy/nn*fs*2.0, num, fs*1.1))
    # race direction arrow along main straight
    (x1, y1), (x2, y2) = seg_main[len(seg_main)//4], seg_main[len(seg_main)*3//4]
    dx, dy = x2-x1, y2-y1; nn = math.hypot(dx, dy); ox, oy = -dy/nn*fs*1.4, dx/nn*fs*1.4
    if (x1+ox-cx)*ox + (y1+oy-cy)*oy < 0: ox, oy = -ox, -oy
    o.append(f'<defs><marker id="{idp}-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="m-muted-fill"/></marker></defs>')
    o.append(f'<line x1="{x1-ox:.1f}" y1="{y1-oy:.1f}" x2="{x2-ox:.1f}" y2="{y2-oy:.1f}" class="m-arrow" marker-end="url(#{idp}-ar)"/>')
    o.append(label((x1+x2)/2-ox*2.2, (y1+y2)/2-oy*2.2, 'Race direction', fs*0.8, anchor='middle', cls='m-muted', weight=500))
    o.append(north(W-24, 30, fs*0.75))
    o.append('</svg>')
    return ''.join(o), L

def bcn_getting_there(W, H, fs, idp):
    d = load('osm_bcn.json')['elements']
    bbox = (41.285, 2.045, 41.625, 2.335)
    P = Proj(bbox, W, H, pad=10)
    o = [svg_open(W, H, 'Getting to Circuit de Barcelona-Catalunya',
        'Map of the Barcelona area. Barcelona-El Prat airport is on the coast to the southwest, Barcelona centre on the coast, and the circuit inland to the northeast beside Montmeló and Granollers. The R2 Nord rail line and the AP-7 and C-17 roads link them. Girona airport is off the map to the northeast.', idp)]
    for e in d:
        t = e.get('tags', {})
        if t.get('natural') == 'coastline': o.append(f'<path d="{pathd(geom(e,P))}" class="m-coast"/>')
    for e in d:
        t = e.get('tags', {})
        if t.get('highway') == 'trunk': o.append(f'<path d="{pathd(geom(e,P))}" class="m-road"/>')
    for e in d:
        t = e.get('tags', {})
        if t.get('railway') == 'rail': o.append(f'<path d="{pathd(geom(e,P))}" class="m-rail"/>')
    for e in d:
        t = e.get('tags', {})
        if t.get('highway') == 'motorway': o.append(f'<path d="{pathd(geom(e,P))}" class="m-motor"/>')
    for e in d:
        t = e.get('tags', {})
        if t.get('aeroway') == 'runway': o.append(f'<path d="{pathd(geom(e,P,0.3))}" class="m-runway"/>')
    lap = [P(p['lat'], p['lon']) for p in bcn_lap()]
    o.append(f'<path d="{pathd(rdp(lap,0.3))} Z" class="m-track"/>')
    circ = P(41.5700, 2.2590); air = P(41.2974, 2.0833); bcn = P(41.3910, 2.1806)
    mont = P(41.5497166, 2.2453803); gran = P(41.5996549, 2.291612)
    o.append(label(circ[0]+fs*1.3, circ[1]+fs*0.4, 'Circuit', fs*1.05, weight=700))
    o.append(label(air[0]+fs*0.8, air[1]-fs*1.0, 'Barcelona-El Prat (BCN)', fs, weight=600))
    o.append(f'<circle cx="{bcn[0]:.1f}" cy="{bcn[1]:.1f}" r="{fs*0.35:.1f}" class="m-ink-fill"/>')
    o.append(label(bcn[0]+fs*0.7, bcn[1]-fs*0.6, 'Barcelona centre', fs, weight=600))
    o.append(pin(mont[0], mont[1], 1, fs)); o.append(pin(gran[0], gran[1], 2, fs))
    o.append(label(W*0.62, H*0.9, 'Mediterranean Sea', fs*0.85, cls='m-muted', weight=400, halo=False))
    # Girona off-map arrow
    o.append(f'<defs><marker id="{idp}-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="m-muted-fill"/></marker></defs>')
    o.append(f'<line x1="{W-fs*5:.1f}" y1="{fs*5.2:.1f}" x2="{W-fs*1.6:.1f}" y2="{fs*2.6:.1f}" class="m-arrow" marker-end="url(#{idp}-ar)"/>')
    o.append(label(W-fs*0.8, fs*6.6, 'To Girona (GRO)', fs*0.85, anchor='end', cls='m-muted', weight=500))
    o.append(scale_bar(P, 20, H-22, 5, '5 km (3 miles)', fs*0.8))
    o.append(north(W-28, H-60, fs*0.8))
    o.append('</svg>')
    return ''.join(o)

def outline(kind, W, H, idp):
    if kind == 'ims':
        d = load('osm_ims.json')['elements']
        ways = [e for e in d if e.get('tags', {}).get('name', '').startswith('Indianapolis Motor Speedway -')]
        allp = [p for e in ways for p in e['geometry']]
        title, desc = 'Indianapolis Motor Speedway oval outline', 'North-up outline of the 2.5-mile oval with four turns.'
    else:
        pts = bcn_lap(); allp = pts; ways = None
        title, desc = 'Circuit de Barcelona-Catalunya outline', 'North-up outline of the Grand Prix layout.'
    la = [p['lat'] for p in allp]; lo = [p['lon'] for p in allp]
    P = Proj((min(la), min(lo), max(la), max(lo)), W, H, pad=18)
    o = [svg_open(W, H, title, desc, idp)]
    if ways:
        for e in ways: o.append(f'<path d="{pathd(geom(e,P,0.3))}" class="m-track"/>')
    else:
        o.append(f'<path d="{pathd(rdp([P(p["lat"],p["lon"]) for p in allp],0.3))} Z" class="m-track"/>')
    o.append(north(W-16, 22, 12)); o.append('</svg>')
    return ''.join(o)

LIGHT = {'bg':'#faf8f4','card':'#fffcf8','fg':'#1c1916','mfg':'#5c574f','brand':'#8b5a2e','brand-fg':'#ffffff',
         'map-bg':'#f6f2eb','road':'#d8cfc2','motor':'#8e8476','water':'#bfcbd0','rail':'#5c574f','track':'#8b5a2e'}
DARK = {'bg':'#141210','card':'#1c1916','fg':'#f6f3ee','mfg':'#d4cdc3','brand':'#d9a273','brand-fg':'#1c1916',
        'map-bg':'#1a1714','road':'#3a342e','motor':'#8a8075','water':'#3c4a50','rail':'#b8b0a4','track':'#d9a273'}

def style(c):
    return ('<style>'
        f".m-bg{{fill:{c['map-bg']}}}.m-road{{fill:none;stroke:{c['road']};stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}}"
        f".m-motor{{fill:none;stroke:{c['motor']};stroke-width:3;stroke-linecap:round;stroke-linejoin:round}}"
        f".m-rail{{fill:none;stroke:{c['rail']};stroke-width:1.6;stroke-dasharray:6 4}}"
        f".m-water{{fill:none;stroke:{c['water']};stroke-width:4;stroke-linecap:round}}.m-coast{{fill:none;stroke:{c['water']};stroke-width:3}}"
        f".m-runway{{fill:none;stroke:{c['fg']};stroke-width:5}}"
        f".m-track{{fill:none;stroke:{c['track']};stroke-width:6;stroke-linejoin:round;stroke-linecap:round}}"
        f".m-pin circle{{fill:{c['brand']};stroke:{c['card']};stroke-width:2.5}}.m-pin text{{fill:{c['brand-fg']}}}"
        f".m-ink{{fill:{c['fg']}}}.m-ink-fill{{fill:{c['fg']}}}.m-muted{{fill:{c['mfg']}}}.m-muted-fill{{fill:{c['mfg']}}}"
        f".m-halo{{fill:none;stroke:{c['map-bg']};stroke-width:5;stroke-linejoin:round}}"
        f".m-scale-line{{stroke:{c['fg']};stroke-width:2}}.m-arrow{{stroke:{c['mfg']};stroke-width:2.5}}"
        '</style>')

def standalone(svg, colours):
    """An SVG file that draws itself. The page gives the text alternative."""
    opening = svg[:svg.index('>')+1]
    box = re.search(r'viewBox="([^"]+)"', opening).group(1)
    w, h = box.split()[2:]
    body = svg[len(opening):]
    body = re.sub(r'<title id="[^"]*">.*?</title><desc id="[^"]*">.*?</desc>', '', body, flags=re.S)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" width="{w}" height="{h}" '
            f'font-family="Inter, system-ui, sans-serif">{style(colours)}{body}\n')

def parts(svg):
    """viewBox, title, description and drawing of an inline map."""
    box = re.search(r'viewBox="([^"]+)"', svg).group(1)
    title = re.search(r'<title id="[^"]*">(.*?)</title>', svg, re.S).group(1)
    desc = re.search(r'<desc id="[^"]*">(.*?)</desc>', svg, re.S).group(1)
    body = svg[svg.index('</desc>')+len('</desc>'):svg.rindex('</svg>')]
    return {'viewBox': box, 'title': title, 'desc': desc, 'body': body}

def main(source, root):
    global SOURCE
    SOURCE = source
    maps = {
        'indianapolis-motor-speedway': {
            'getting-there': (ims_getting_there(1200, 700, 20, 'imsgtd'), ims_getting_there(600, 640, 17, 'imsgtm')),
            'zones': (ims_oval(560, 640, 18, 'imsovd'), ims_oval(560, 640, 22, 'imsovm')),
            'outline': outline('ims', 320, 220, 'imsol'),
        },
        'circuit-de-barcelona-catalunya': {
            'getting-there': (bcn_getting_there(1200, 760, 20, 'bcngtd'), bcn_getting_there(600, 700, 17, 'bcngtm')),
            'zones': (bcn_circuit(720, 520, 18, 'bcnckd')[0], bcn_circuit(560, 460, 22, 'bcnckm')[0]),
            'outline': outline('bcn', 320, 220, 'bcnol'),
        },
    }
    folder = os.path.join(root, 'public', 'maps', 'indycar')
    os.makedirs(folder, exist_ok=True)
    data = {}
    for slug, entry in maps.items():
        desktop, mobile = entry['getting-there']
        for size, svg in (('desktop', desktop), ('mobile', mobile)):
            for theme, colours in (('light', LIGHT), ('dark', DARK)):
                with open(os.path.join(folder, f'{slug}-getting-there-{size}-{theme}.svg'), 'w') as out:
                    out.write(standalone(svg, colours))
        meta = parts(desktop)
        w, h = (int(float(v)) for v in meta['viewBox'].split()[2:])
        mw, mh = (int(float(v)) for v in parts(mobile)['viewBox'].split()[2:])
        data[slug] = {
            'outline': parts(entry['outline']),
            'zonesDesktop': parts(entry['zones'][0]),
            'zonesMobile': parts(entry['zones'][1]),
            'gettingThere': {
                'title': meta['title'], 'desc': meta['desc'],
                'desktop': {'width': w, 'height': h}, 'mobile': {'width': mw, 'height': mh},
            },
        }
    with open(os.path.join(root, 'data', 'indycar-venue-maps.ts'), 'w') as out:
        out.write('/**\n * Generated by scripts/maps/indycar/build_maps.py from OpenStreetMap data\n'
                  ' * (ODbL). Do not edit by hand.\n */\n\n'
                  'export type InlineMap = {\n  viewBox: string\n  title: string\n  desc: string\n  body: string\n}\n\n'
                  'export type IndyCarVenueMaps = {\n  outline: InlineMap\n  zonesDesktop: InlineMap\n  zonesMobile: InlineMap\n'
                  '  gettingThere: {\n    title: string\n    desc: string\n    desktop: { width: number; height: number }\n'
                  '    mobile: { width: number; height: number }\n  }\n}\n\n'
                  'export const INDYCAR_VENUE_MAPS: Readonly<Record<string, IndyCarVenueMaps>> = ')
        out.write(json.dumps(data, ensure_ascii=False, indent=2))
        out.write('\n')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
