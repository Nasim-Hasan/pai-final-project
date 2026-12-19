# Sources

| Data | Where it came from | License |
| --- | --- | --- |
| app/epl_train.json, app/epl_locked.json | English Premier League match results for 2018/19, 2019/20 and 2020/21 from openfootball (https://github.com/openfootball), downloaded by the student as epl_2018_19.json, epl_2019_20.json and epl_2020_21.json and rebuilt by `make_split.py`. (Student: please confirm the exact repository link you downloaded from.) | Public domain (CC0), as stated by openfootball |

Changes made to the data (not in the original files):
- 66 matches in the 2019/20 file are dated July 2019, but were played in July 2020 (the year is wrong in the source). Their dates were shifted by one year.
- Each match was labelled "fans" or "nofans" by date (rule in AI-NOTES.md). The files have no attendance numbers.
- The matches were split into a training file and a locked test file (a random 20% of each group, seed 134).
- Scores stored as a plain [0, 0] in the source were read as 0-0 draws.
