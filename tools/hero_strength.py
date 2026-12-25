"""Print the match data behind each hero's "When" advice (last 30 days, both teams averaging Emissary or higher; needs curl).

Run after a balance patch: python3 tools/hero_strength.py [folder for downloads]
Win rate by match length says when a hero is strong; the lane column is their pair's soul lead at 9 minutes.
"""
import json
import subprocess
import sys
import tempfile
import time

API = 'https://api.deadlock-api.com/v1/'
OUT = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()
SINCE = int(time.time()) // 86400 * 86400 - 30 * 86400
FILTER = f'min_unix_timestamp={SINCE}&min_average_badge=71'
LENGTHS = {'<30': (0, 1799), '30-35': (1800, 2099), '35-40': (2100, 2399), '>40': (2400, 99999)}


def get(name, path):
    file = f'{OUT}/{name}.json'
    subprocess.run(['curl', '-sf', '--retry', '3', '-o', file, API + path], check=True)
    with open(file) as f:
        return json.load(f)


names = {h['id']: h['name'] for h in get('heroes', 'assets/heroes?only_active=true')}
wins = {}
for i, (label, (low, high)) in enumerate(LENGTHS.items()):
    rows = get(f'length-{i}', f'analytics/hero-stats?{FILTER}&min_duration_s={low}&max_duration_s={high}')
    wins[label] = {r['hero_id']: 100 * r['wins'] / r['matches'] for r in rows}
totals = {}
for r in get('lane', f'analytics/lane-matchup-stats?{FILTER}&sample_time_s=540&group_by=hero_ids&min_matches=20'):
    for hero in r['hero_ids']:
        t = totals.setdefault(hero, [0, 0])
        t[0] += r['sample_matches']
        t[1] += r['sample_matches'] * r['net_worth_diff']

print(f"{'hero':14}" + ''.join(f'{label:>8}' for label in LENGTHS) + '    lane')
for hero in sorted(names, key=names.get):
    if hero in totals:
        cells = ''.join(f'{wins[label].get(hero, 0):8.1f}' for label in LENGTHS)
        print(f'{names[hero]:14}{cells}{totals[hero][1] / totals[hero][0]:+8.0f}')
