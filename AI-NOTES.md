# AI notes

## Question
Do football teams win more often at home when fans are in the stadium? (English Premier League, openfootball data)

## What the student did or decided
- Chose the question.
- Chose the English Premier League and home win rate (the fraction of matches the home team wins).
- Guess before looking: the home win rate will drop a little without fans.
- Chose to compare two models: A (a separate home-win probability for fans and no fans) and B (one shared probability).
- Chose to compare 2018/19 with the COVID period.
- Defined "no fans" as every match from the June 2020 restart to the end of 2020/21. Matches in 2019/20 before the pause count as "with fans".
- Chose the locked test set: a random 20% of each group.
- Chose the seed (134) for the random pick.
- Approved fixing the wrong years in the 2019/20 file.
- Downloaded the three openfootball files.
- Chose to fit each parameter as the observed home win rate in the training data.
- Chose how to read the locked test set (option 3): Model A vs Model B by score (higher wins), plus whether the home win rate in the locked matches also drops without fans.

## What the AI did
- Suggested options for each decision and explained them.
- Looked up openfootball: its license is public domain (CC0), and its files have scores but no attendance.
- Checked the three files. Found 66 matches in the 2019/20 file with the wrong year (July 2019 instead of July 2020) and fixed them in the copies it made.
- While checking the files, saw each season's totals of home wins, draws and away wins (before the split). The student was not shown them.
- Wrote `make_split.py`, which labels each match "fans" or "nofans" and makes the locked split with seed 134: 534 + 378 matches for training, 134 + 94 locked. It did not look at the locked matches' results.
- Made a spreadsheet of the training results and scores (home_win_rate_training_summary.xlsx).
- Wrote `app/App.tsx`: the question, the guess, the model stories, the training table and chart, and a button that opens the locked test set once and applies the student's rule. Checked that it type-checks with the course's packages. It has not been run in a preview, and `node tools/check.mjs` has not been run (the AI could not run it).
