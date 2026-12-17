#!/usr/bin/env python3
"""Fetch real market data for Kota Cikgu -> data/*.json

Sources
  - Yahoo Finance chart API (Bursa Malaysia stocks, FBM KLCI, related markets), daily OHLCV, 2 years
  - TradingView public scanner (Bursa Malaysia Derivatives FCPO: latest + previous session,
    indicators, all contract months / forward curve)

FCPO daily history is not offered free by either source, so data/fcpo_hist.json is grown
one bar per run (run this once a day after the close, ~18:15 MYT).
"""
import json, os, sys, time, urllib.request, datetime as dt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data')
os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (kota-cikgu data refresh)'}
MYT = dt.timezone(dt.timedelta(hours=8))

STOCKS = [
    # symbol, short name, sector
    ('^KLSE', 'FBM KLCI', 'Indeks'),
    ('1155.KL', 'Maybank', 'Kewangan'),
    ('1295.KL', 'Public Bank', 'Kewangan'),
    ('1023.KL', 'CIMB', 'Kewangan'),
    ('5819.KL', 'Hong Leong Bank', 'Kewangan'),
    ('1818.KL', 'Bursa Malaysia', 'Kewangan'),
    ('5347.KL', 'Tenaga Nasional', 'Utiliti'),
    ('6947.KL', 'CelcomDigi', 'Telekom'),
    ('4863.KL', 'Telekom Malaysia', 'Telekom'),
    ('5225.KL', 'IHH Healthcare', 'Kesihatan'),
    ('5183.KL', 'Petronas Chemicals', 'Tenaga'),
    ('3816.KL', 'MISC', 'Pengangkutan'),
    ('5398.KL', 'Gamuda', 'Pembinaan'),
    ('5211.KL', 'Sunway', 'Hartanah'),
    ('0166.KL', 'Inari Amertron', 'Teknologi'),
    ('7084.KL', 'QL Resources', 'Pengguna'),
    ('4707.KL', 'Nestle Malaysia', 'Pengguna'),
    ('2445.KL', 'KL Kepong', 'Perladangan'),
    ('1961.KL', 'IOI Corp', 'Perladangan'),
    ('5285.KL', 'SD Guthrie', 'Perladangan'),
    ('2291.KL', 'Genting Plantations', 'Perladangan'),
    ('5126.KL', 'Sarawak Oil Palms', 'Perladangan'),
]
MACRO = [  # markets FCPO traders watch
    ('ZL=F', 'Minyak soya CBOT', 'USc/lb'),
    ('BZ=F', 'Minyak mentah Brent', 'USD/tong'),
    ('MYR=X', 'USD/MYR', 'MYR'),
]


def get(url, data=None, tries=4):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers={**UA, **({'Content-Type': 'application/json'} if data else {})})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read())
        except Exception as e:  # noqa
            if i == tries - 1:
                raise
            time.sleep(3 * (i + 1))


def yahoo(sym, rng='2y'):
    j = get(f'https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym)}?range={rng}&interval=1d')
    r = j['chart']['result'][0]
    m, q = r['meta'], r['indicators']['quote'][0]
    rows = []
    for i, t in enumerate(r.get('timestamp') or []):
        o, h, l, c, v = (q[k][i] for k in ('open', 'high', 'low', 'close', 'volume'))
        if None in (o, h, l, c):
            continue
        d = dt.datetime.fromtimestamp(t + (m.get('gmtoffset') or 0), dt.timezone.utc).strftime('%Y-%m-%d')
        p = 4 if c < 10 else 3 if c < 100 else 2
        rows.append([d, round(o, p), round(h, p), round(l, p), round(c, p), int(v or 0)])
    # de-dup dates (keep last)
    seen = {}
    for row in rows:
        seen[row[0]] = row
    rows = list(seen.values())
    return {
        'sym': sym, 'name': m.get('longName') or m.get('shortName') or sym, 'cur': m.get('currency'),
        'price': m.get('regularMarketPrice'), 'prev': m.get('chartPreviousClose'),
        'hi52': m.get('fiftyTwoWeekHigh'), 'lo52': m.get('fiftyTwoWeekLow'),
        'at': m.get('regularMarketTime'), 'rows': rows,
    }


def tv(body):
    return get('https://scanner.tradingview.com/futures/scan', json.dumps(body).encode())


def fcpo():
    cols = ['name', 'description', 'close', 'open', 'high', 'low', 'change', 'change_abs', 'volume', 'open_interest',
            'close[1]', 'open[1]', 'high[1]', 'low[1]', 'volume[1]', 'time',
            'Perf.W', 'Perf.1M', 'Perf.3M', 'Perf.6M', 'Perf.Y', 'Perf.YTD',
            'High.1M', 'Low.1M', 'High.3M', 'Low.3M', 'High.6M', 'Low.6M', 'price_52_week_high', 'price_52_week_low',
            'RSI', 'ATR', 'ADX', 'EMA20', 'EMA50', 'EMA200', 'SMA20', 'BB.upper', 'BB.lower', 'MACD.macd', 'MACD.signal',
            'Recommend.All', 'Recommend.MA', 'Recommend.Other',
            'Pivot.M.Classic.S2', 'Pivot.M.Classic.S1', 'Pivot.M.Classic.Middle', 'Pivot.M.Classic.R1', 'Pivot.M.Classic.R2']
    j = tv({'symbols': {'tickers': ['MYX:FCPO1!']}, 'columns': cols})
    d = dict(zip(cols, j['data'][0]['d']))
    curve_cols = ['name', 'description', 'close', 'change', 'volume', 'open_interest', 'expiration', 'high', 'low']
    c = tv({'filter': [{'left': 'exchange', 'operation': 'equal', 'right': 'MYX'}, {'left': 'name', 'operation': 'match', 'right': 'FCPO'}],
            'columns': curve_cols, 'sort': {'sortBy': 'expiration', 'sortOrder': 'asc'}, 'range': [0, 40]})
    curve = []
    for row in c['data']:
        x = dict(zip(curve_cols, row['d']))
        if not x.get('expiration') or not row['s'].startswith('MYX:FCPO') or '!' in row['s']:
            continue
        curve.append({'k': x['name'], 'm': x['description'].split('(')[-1].rstrip(')'), 'exp': x['expiration'],
                      'c': x['close'], 'chg': x['change'], 'v': x['volume'], 'oi': x['open_interest'], 'h': x['high'], 'l': x['low']})
    # the "front" (most active) contract matches FCPO1! close + volume
    act = next((x['k'] for x in curve if x['v'] == d['volume'] and x['c'] == d['close']), None)
    return d, curve, act


def main():
    now = dt.datetime.now(MYT)
    meta = {'at': now.isoformat(timespec='minutes'), 'src': {}}
    out = {'at': meta['at'], 'src': 'Yahoo Finance (harian, 2 tahun)', 'list': []}
    for sym, short, sec in STOCKS:
        try:
            r = yahoo(sym)
            r.update(short=short, sec=sec)
            out['list'].append(r)
            print('ok', sym, len(r['rows']), r['rows'][-1])
        except Exception as e:
            print('FAIL', sym, e, file=sys.stderr)
        time.sleep(1.2)
    json.dump(out, open(os.path.join(OUT, 'saham.json'), 'w'), separators=(',', ':'))

    macro = {'at': meta['at'], 'src': 'Yahoo Finance', 'list': []}
    for sym, name, unit in MACRO:
        try:
            r = yahoo(sym, '1y')
            r.update(short=name, unit=unit)
            macro['list'].append(r)
            print('ok', sym, len(r['rows']))
        except Exception as e:
            print('FAIL', sym, e, file=sys.stderr)
        time.sleep(1.2)

    d, curve, act = fcpo()
    snap = {'at': meta['at'], 'src': 'TradingView (MYX:FCPO1!, Bursa Malaysia Derivatives, tertunda ~15 min)',
            'q': d, 'curve': curve, 'active': act, 'macro': macro['list']}
    json.dump(snap, open(os.path.join(OUT, 'fcpo.json'), 'w'), separators=(',', ':'))

    # grow FCPO daily history: previous session (final) + today's bar (may be partial)
    hp = os.path.join(OUT, 'fcpo_hist.json')
    hist = json.load(open(hp)) if os.path.exists(hp) else {'src': 'TradingView MYX:FCPO1! (kontrak aktif), dikumpul harian', 'rows': []}
    bars = {r[0]: r for r in hist['rows']}
    t = (dt.datetime.fromtimestamp(d['time'], MYT) + dt.timedelta(hours=3)).date()  # trading day opens with the 21:00 night session
    # previous trading day (skip weekends)
    p = t - dt.timedelta(days=1)
    while p.weekday() >= 5:
        p -= dt.timedelta(days=1)
    if d.get('close[1]') is not None and p.isoformat() not in bars:
        bars[p.isoformat()] = [p.isoformat(), d['open[1]'], d['high[1]'], d['low[1]'], d['close[1]'], d['volume[1]'] or 0]
    bars[t.isoformat()] = [t.isoformat(), d['open'], d['high'], d['low'], d['close'], d['volume'] or 0]
    hist['rows'] = sorted(bars.values())
    hist['at'] = meta['at']
    json.dump(hist, open(hp, 'w'), separators=(',', ':'))
    print('FCPO', d['close'], 'active', act, 'curve', len(curve), 'hist', len(hist['rows']))


if __name__ == '__main__':
    import urllib.parse  # noqa
    main()
