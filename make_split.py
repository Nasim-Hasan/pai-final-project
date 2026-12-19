"""Builds app/epl_train.json and app/epl_locked.json from the three openfootball files.

Student's choices (see AI-NOTES.md):
  - "no fans" = every match from the 17 June 2020 restart to the end of 2020/21
  - "with fans" = 2018/19, plus 2019/20 matches before the March 2020 pause
  - locked test set = a random 20% of each group, picked once with seed 134
Data fix: 66 matches in epl_2019_20.json are dated July 2019 but were played in July 2020
(the year is wrong in the source file), so those dates are shifted by one year.
"""
import json, random

SEED = 134
RESTART = '2020-06-17'            # first match after the pause
FILES = [('2018/19', 'epl_2018_19.json'), ('2019/20', 'epl_2019_20.json'), ('2020/21', 'epl_2020_21.json')]

rows = []
for season, fname in FILES:
    for m in json.load(open('/mnt/user-data/uploads/' + fname))['matches']:
        date = m['date']
        if season == '2019/20' and date.startswith('2019-07'):
            date = '2020' + date[4:]                      # year typo in the source file
        score = m['score']
        hg, ag = score['ft'] if isinstance(score, dict) else score   # plain [0, 0] means a 0-0 draw
        group = 'nofans' if date >= RESTART else 'fans'
        rows.append({'season': season, 'date': date, 'home': m['team1'], 'away': m['team2'],
                     'homeGoals': hg, 'awayGoals': ag, 'homeWin': 1 if hg > ag else 0, 'group': group})

rows.sort(key=lambda r: (r['date'], r['home'], r['away']))   # fixed order, so the seed gives the same split every time
rng = random.Random(SEED)
train, locked = [], []
for g in ('fans', 'nofans'):
    grp = [r for r in rows if r['group'] == g]
    k = round(0.2 * len(grp))
    pick = set(rng.sample(range(len(grp)), k))
    for i, r in enumerate(grp):
        (locked if i in pick else train).append(r)

for name, data in (('epl_train.json', train), ('epl_locked.json', locked)):
    data.sort(key=lambda r: (r['date'], r['home']))
    json.dump(data, open('app/' + name, 'w'), separators=(',', ':'))

# counts only: the locked matches' results are not looked at
from collections import Counter
print('all  :', Counter(r['group'] for r in rows))
print('train:', Counter(r['group'] for r in train))
print('lock :', Counter(r['group'] for r in locked))
print('overlap:', len({(r['date'], r['home']) for r in train} & {(r['date'], r['home']) for r in locked}))
