import { CONTRIB_XP, CHECK_POINTS, DAILY_CHECK_XP_CAP } from "@/data/contribRules";

// "How to earn Builder points": /contribute#points, linked from the
// leaderboard. The numbers come from the rules the server pays by.
const total = r => r.now + r.confirmed;
const ROWS = [
  [total(CONTRIB_XP.pronunciation_audio), "Record a word", `${CONTRIB_XP.pronunciation_audio.now} now, ${CONTRIB_XP.pronunciation_audio.confirmed} when someone upvotes it`],
  [total(CONTRIB_XP.usage_example), "Add an example or correction", `${CONTRIB_XP.usage_example.now} now, ${CONTRIB_XP.usage_example.confirmed} when someone upvotes it`],
  [CHECK_POINTS, "Check a draft word", `Straight away, up to ${DAILY_CHECK_XP_CAP} points a day`],
];

export default function PointsTable() {
  return (
    <section id="points" className="card points-card" aria-labelledby="points-title">
      <h2 id="points-title">How to earn Builder points</h2>
      <table className="points-table">
        <thead><tr><th scope="col">Points</th><th scope="col">For</th><th scope="col">When</th></tr></thead>
        <tbody>
          {ROWS.map(([n, what, when]) => (
            <tr key={what}><td><strong>+{n}</strong></td><th scope="row">{what}</th><td>{when}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
