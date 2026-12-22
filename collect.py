#!/usr/bin/env python3
"""Sækir veðurspá (met.no) og færð + vegaveður (Vegagerðin) og skrifar data/live.json fyrir vefsíðuna.
Keyrsla: python3 -I collect.py <úttaksskrá>"""
import json, sys, time, math, urllib.request, concurrent.futures as cf, datetime as dt, os
UA = 'Jordin-vefsida/1.0 (personal weather page; github.com/Reynir-Kerfi)'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'site/data/live.json')

def get(url, accept='application/json', tries=3):
    for i in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': accept}), timeout=40)
            return json.loads(r.read().decode('utf-8'))
        except Exception as e:
            if i == tries - 1: raise
            time.sleep(2 + 3 * i)

towns = []
for s in open(os.path.join(HERE, 'towns.txt'), encoding='utf-8').read().split(';'):
    p = s.strip().split(' ')
    towns.append({'n': ' '.join(p[:-2]), 'la': float(p[-2]), 'lo': float(p[-1]), 'k': 't'})

faerd = get('https://gagnaveita.vegagerdin.is/api/faerd2017_1')
obs = get('https://gagnaveita.vegagerdin.is/api/vedur2014_1')

def km(a, b):
    kx = math.cos(math.radians(a['la'])) * 111.32
    return math.hypot((a['lo'] - b['lo']) * kx, (a['la'] - b['la']) * 111.32)

points = list(towns)
for o in obs:
    if not o.get('Breidd') or not o.get('Lengd'): continue
    p = {'n': o['Nafn'], 'la': round(o['Breidd'], 4), 'lo': round(o['Lengd'], 4), 'k': 's'}
    if all(km(p, q) > 2.5 for q in points): points.append(p)

SYM = []
def sym(c):
    if c is None: return -1
    if c not in SYM: SYM.append(c)
    return SYM.index(c)

def forecast(p):
    d = get('https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=%.4f&lon=%.4f' % (p['la'], p['lo']))
    rows = {}
    for s in d['properties']['timeseries']:
        t = int(dt.datetime.fromisoformat(s['time'].replace('Z', '+00:00')).timestamp() // 3600)
        i = s['data']['instant']['details']
        nx = s['data'].get('next_1_hours') or s['data'].get('next_6_hours') or {}
        rows[t] = [i.get('air_temperature'), i.get('wind_speed'), i.get('wind_speed_of_gust'), i.get('wind_from_direction'),
                   (nx.get('details') or {}).get('precipitation_amount'), (nx.get('summary') or {}).get('symbol_code')]
    return rows

res = {}
with cf.ThreadPoolExecutor(6) as ex:
    futs = {ex.submit(forecast, p): i for i, p in enumerate(points)}
    for f in cf.as_completed(futs):
        try: res[futs[f]] = f.result()
        except Exception as e: print('villa', points[futs[f]]['n'], e, file=sys.stderr)

now_h = int(time.time() // 3600)
allt = sorted({t for r in res.values() for t in r if t >= now_h - 1})
# common time axis: hourly for first 60 h, then every 3 h up to 7 days
axis = [t for t in allt if t - now_h <= 60 or (t - now_h <= 168 and t % 3 == 0)]
out_p = []
for i, p in enumerate(points):
    r = res.get(i)
    if not r: continue
    ax = axis if p['k'] == 't' else [t for t in axis if t - now_h <= 48]
    def col(j, k=10):
        v = []
        last = None
        for t in ax:
            x = r.get(t)
            val = x[j] if x else None
            if val is None and x is None:
                # fill gaps in coarser forecast tails with previous value
                val = last
            last = val
            v.append(None if val is None else round(val * k))
        return v
    S = []
    for t in ax:
        x = r.get(t)
        S.append(sym(x[5]) if x else (S[-1] if S else -1))
    out_p.append({'n': p['n'], 'k': p['k'], 'la': p['la'], 'lo': p['lo'],
                  'T': col(0), 'W': col(1), 'D': col(3, 1), 'R': col(4), 'S': S})

f_out = {}
for x in faerd:
    f_out[str(int(x['IdButur']))] = [x['AstandYfirbord'], x['AstandLysing'], x.get('AstandVidbotaruppl'), x.get('DagsSkrad'),
                                     x.get('FrkvLysing'), x.get('Snjomokstursregla')]
o_out = []
for o in obs:
    if not o.get('Breidd'): continue
    o_out.append([o['Nafn'], round(o['Breidd'], 4), round(o['Lengd'], 4), o.get('Dags'),
                  None if o.get('Vindhradi') is None else round(o['Vindhradi'], 1),
                  None if o.get('Vindhvida') is None else round(o['Vindhvida'], 1),
                  o.get('Vindatt'), None if o.get('Hiti') is None else round(o['Hiti'], 1),
                  None if o.get('Veghiti') is None else round(o['Veghiti'], 1),
                  int(o['IdButur1']) if o.get('IdButur1') else None, int(o['IdButur2']) if o.get('IdButur2') else None])

live = {'u': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'ax': axis, 'sy': SYM,
        'p': out_p, 'f': f_out, 'o': o_out}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
tmp = OUT + '.tmp'
json.dump(live, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
os.replace(tmp, OUT)
print('OK', len(out_p), 'spástaðir,', len(f_out), 'vegkaflar,', len(o_out), 'veðurstöðvar,', os.path.getsize(OUT) // 1024, 'kB')
