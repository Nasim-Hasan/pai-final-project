import { useMemo, useState } from 'react';
import styled from 'styled-components';
import Swal from 'sweetalert2';
import { FaLock, FaUnlock } from 'react-icons/fa';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import trainData from './epl_train.json';
import lockedData from './epl_locked.json';

// Data: English Premier League 2018/19 to 2020/21, openfootball (public domain, CC0).
// These are real results, not simulated. See SOURCES.md for the date fix and the split.

interface Match {
  homeWin: number; // 1 if the home team won, 0 for a draw or an away win
  group: string; // 'fans' or 'nofans'
}
const train = trainData as Match[];
const locked = lockedData as Match[];

const wins = (rows: Match[]) => rows.reduce((s, r) => s + r.homeWin, 0);
const rate = (rows: Match[]) => wins(rows) / rows.length;
const byGroup = (rows: Match[], g: string) => rows.filter((r) => r.group === g);
// Score = log10 likelihood of the matches, if the home team wins with probability p
const score = (rows: Match[], p: number) =>
  wins(rows) * Math.log10(p) + (rows.length - wins(rows)) * Math.log10(1 - p);
const pct = (x: number) => `${(x * 100).toFixed(1)}%`;

const Page = styled.main`
  max-width: 760px;
  margin: 0 auto;
  padding: 24px 16px 48px;
  font-family: system-ui, sans-serif;
  font-size: 18px;
  line-height: 1.5;
  color: #1a1a1a;
  background: #ffffff;
`;
const Card = styled.section`
  border: 1px solid #767676;
  border-radius: 8px;
  padding: 16px 20px;
  margin: 20px 0;
`;
const H2 = styled.h2`
  font-size: 22px;
  margin: 0 0 8px;
`;
const Table = styled.table`
  border-collapse: collapse;
  width: 100%;
  th,
  td {
    border: 1px solid #767676;
    padding: 8px;
    text-align: left;
    font-size: 17px;
  }
`;
const Button = styled.button`
  font-size: 18px;
  padding: 10px 18px;
  border-radius: 6px;
  border: 2px solid #1f4e9c;
  background: #1f4e9c;
  color: #ffffff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  &:focus-visible {
    outline: 3px solid #b34700;
    outline-offset: 2px;
  }
`;
const Small = styled.p`
  font-size: 16px;
  color: #404040;
`;

export default function App() {
  const [opened, setOpened] = useState(false);

  // Parameters: the observed home win rate in the TRAINING data
  const fit = useMemo(() => {
    const f = byGroup(train, 'fans');
    const n = byGroup(train, 'nofans');
    return {
      f,
      n,
      p1: rate(f),
      p2: rate(n),
      p: rate(train),
      scoreA: score(f, rate(f)) + score(n, rate(n)),
      scoreB: score(train, rate(train)),
    };
  }, []);

  // The locked test set is only used after the button is pressed
  const test = useMemo(() => {
    if (!opened) return null;
    const f = byGroup(locked, 'fans');
    const n = byGroup(locked, 'nofans');
    return {
      nF: f.length,
      nN: n.length,
      rateF: rate(f),
      rateN: rate(n),
      scoreA: score(f, fit.p1) + score(n, fit.p2),
      scoreB: score(f, fit.p) + score(n, fit.p),
    };
  }, [opened, fit]);

  const openLocked = async () => {
    const answer = await Swal.fire({
      title: 'Open the locked test set?',
      text: 'The rule for reading the result is already fixed. Open it once, at the end.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Open it',
      cancelButtonText: 'Not yet',
    });
    if (answer.isConfirmed) setOpened(true);
  };

  const chartData = [
    { group: 'With fans', rate: Math.round(fit.p1 * 1000) / 10 },
    { group: 'No fans', rate: Math.round(fit.p2 * 1000) / 10 },
  ];

  return (
    <Page>
      <h1 style={{ fontSize: 30 }}>Do football teams win more at home when fans are in the stadium?</h1>
      <p>English Premier League, 2018/19 to 2020/21. Measured by the home win rate: the fraction of matches the home team wins.</p>

      <Card aria-labelledby="guess">
        <H2 id="guess">My guess before looking</H2>
        <p>The home win rate will drop a little without fans.</p>
      </Card>

      <Card aria-labelledby="model">
        <H2 id="model">The models (stories with parameters)</H2>
        <p>
          <strong>Model A:</strong> in a match with fans the home team wins with probability p₁. In a match with no fans it
          wins with probability p₂.
        </p>
        <p>
          <strong>Model B:</strong> in every match the home team wins with the same probability p.
        </p>
        <p>
          Each parameter is the observed home win rate in the <em>training</em> matches. "With fans" means 2018/19 and
          2019/20 before the March 2020 pause. "No fans" means every match from the June 2020 restart to the end of
          2020/21 (a few of these may have had limited crowds). The score is log₁₀ likelihood, and higher is better.
        </p>
      </Card>

      <Card aria-labelledby="train">
        <H2 id="train">Training data ({train.length} matches)</H2>
        <Table>
          <caption style={{ textAlign: 'left', paddingBottom: 6 }}>Home wins in the training matches</caption>
          <thead>
            <tr>
              <th scope="col">Group</th>
              <th scope="col">Matches</th>
              <th scope="col">Home wins</th>
              <th scope="col">Home win rate</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">With fans (p₁)</th>
              <td>{fit.f.length}</td>
              <td>{wins(fit.f)}</td>
              <td>{pct(fit.p1)}</td>
            </tr>
            <tr>
              <th scope="row">No fans (p₂)</th>
              <td>{fit.n.length}</td>
              <td>{wins(fit.n)}</td>
              <td>{pct(fit.p2)}</td>
            </tr>
            <tr>
              <th scope="row">All together (p)</th>
              <td>{train.length}</td>
              <td>{wins(train)}</td>
              <td>{pct(fit.p)}</td>
            </tr>
          </tbody>
        </Table>
        <div
          role="img"
          aria-label={`Bar chart of the home win rate in training matches: with fans ${pct(fit.p1)}, no fans ${pct(fit.p2)}.`}
          style={{ height: 260, marginTop: 16 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 24, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#767676" />
              <XAxis dataKey="group" tick={{ fontSize: 16, fill: '#1a1a1a' }} />
              <YAxis
                domain={[0, 60]}
                unit="%"
                tick={{ fontSize: 16, fill: '#1a1a1a' }}
                label={{ value: 'Home win rate', angle: -90, position: 'insideLeft', fontSize: 16, fill: '#1a1a1a' }}
              />
              <Bar dataKey="rate" fill="#1f4e9c" isAnimationActive={false}>
                <LabelList dataKey="rate" position="top" formatter={(v) => `${v}%`} style={{ fontSize: 16, fill: '#1a1a1a' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p>
          Training scores: Model A {fit.scoreA.toFixed(2)}, Model B {fit.scoreB.toFixed(2)}. Model A has an extra parameter, so
          it always scores at least as high on the matches it was built from. That is why we need the locked test set.
        </p>
      </Card>

      <Card aria-labelledby="locked">
        <H2 id="locked">Locked test set ({locked.length} matches)</H2>
        <p>
          The rule, fixed before opening: if Model A scores higher than Model B on the locked matches, fans seem to matter.
          If Model B scores higher, there is no clear evidence that fans matter. I also report whether the home win rate
          in the locked matches drops without fans.
        </p>
        {!opened && (
          <Button type="button" onClick={openLocked}>
            <FaLock aria-hidden="true" /> Open the locked test set (once)
          </Button>
        )}
        {test && (
          <div aria-live="polite">
            <p>
              <FaUnlock aria-hidden="true" /> <strong>Opened.</strong>
            </p>
            <Table>
              <caption style={{ textAlign: 'left', paddingBottom: 6 }}>Results on the locked matches</caption>
              <thead>
                <tr>
                  <th scope="col">What</th>
                  <th scope="col">Value</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Home win rate, with fans ({test.nF} matches)</th>
                  <td>{pct(test.rateF)}</td>
                </tr>
                <tr>
                  <th scope="row">Home win rate, no fans ({test.nN} matches)</th>
                  <td>{pct(test.rateN)}</td>
                </tr>
                <tr>
                  <th scope="row">Score of Model A</th>
                  <td>{test.scoreA.toFixed(2)}</td>
                </tr>
                <tr>
                  <th scope="row">Score of Model B</th>
                  <td>{test.scoreB.toFixed(2)}</td>
                </tr>
              </tbody>
            </Table>
            <p>
              <strong>What the rule says:</strong>{' '}
              {test.scoreA > test.scoreB
                ? 'Model A scored higher, so fans seem to matter.'
                : 'Model B scored higher, so there is no clear evidence that fans matter.'}{' '}
              {test.rateN < test.rateF
                ? 'The home win rate also dropped without fans in the locked matches.'
                : 'The home win rate did not drop without fans in the locked matches.'}
            </p>
          </div>
        )}
      </Card>

      <Small>
        Caution: other things changed during COVID besides the crowds (for example a crowded schedule), so this comparison
        cannot prove that fans cause a difference. Only a few hundred matches are in each group, so rates can move a few
        points by luck.
      </Small>
      <Small>
        Data: English Premier League results from{' '}
        <a href="https://github.com/openfootball" target="_blank" rel="noreferrer">
          openfootball
        </a>{' '}
        (public domain). The year was corrected on 66 matches in the 2019/20 file. Real data, nothing simulated.
      </Small>
    </Page>
  );
}
