import Link from "next/link";
import { CONTRIB_XP, CONTRIB_RANKS, CHECK_POINTS, DAILY_CHECK_XP_CAP, DAILY_SUBMIT_XP_CAP } from "@/data/contribRules";

// "How points add up": /contribute#points, for members. The numbers come from
// the rules the server pays by.
const UPVOTE = "The rest comes when someone upvotes it.";
const WAYS = [
  ["var(--vermilion)", "Record a word", CONTRIB_XP.pronunciation_audio, UPVOTE],
  ["var(--jade)", "Add an example or fix", CONTRIB_XP.usage_example, UPVOTE], // a correction pays the same
  ["var(--dialect-hakka)", "Check a draft word", { now: CHECK_POINTS, confirmed: 0 }, `Straight away, up to ${DAILY_CHECK_XP_CAP} points a day.`],
];
const REWARD_ROWS = [
  ["pronunciation_audio", "Record a word", "when someone upvotes it"],
  ["new_word", "Add a missing word", "when a custodian approves it"],
  ["usage_example", "Add an example sentence", "when someone upvotes it"],
  ["interpretation", "Add what a word means to you", "when someone upvotes it"],
  ["correction", "Suggest a correction", "when someone upvotes it"],
  ["error_flag", "Report a problem", "when a custodian confirms it"],
];

export default function PointsAddUp() {
  return (
    <section id="points" className="home-block adds-up" aria-labelledby="points-title">
      <div className="words-head">
        <div>
          <h2 id="points-title">How points add up</h2>
          <p>You get some for helping, and more when others agree with you.</p>
        </div>
      </div>
      <ul className="adds-ways">
        {WAYS.map(([colour, what, { now, confirmed }, note]) => (
          <li key={what} style={{ "--tile": colour }}>
            <strong className="adds-total">+{now + confirmed}</strong>
            <h3>{what}</h3>
            <p className="adds-bar">
              <span style={{ flexGrow: now }}>+{now} now</span>
              {confirmed > 0 && <span className="adds-later" style={{ flexGrow: confirmed }}>+{confirmed} later</span>}
            </p>
            <p>{note}</p>
          </li>
        ))}
      </ul>
      <details className="rewards-details">
        <summary>All the ways to earn, and the ranks</summary>
        <table>
          <thead><tr><th scope="col">You</th><th scope="col">Right away</th><th scope="col">Later</th></tr></thead>
          <tbody>
            {REWARD_ROWS.map(([type, label, when]) => (
              <tr key={type}>
                <th scope="row">{label}</th>
                <td>{CONTRIB_XP[type].now ? `+${CONTRIB_XP[type].now}` : "–"}</td>
                <td>+{CONTRIB_XP[type].confirmed} {when}{CONTRIB_XP[type].audioBonus ? ` (+${CONTRIB_XP[type].audioBonus} more if you record it)` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul>
          <li>Right-away points are capped at {DAILY_SUBMIT_XP_CAP} a day. Points for confirmed work have no cap.</li>
          <li>If a custodian removes something, or turns a new word down, the points it earned are taken back.</li>
          <li>Contributing anything keeps your daily streak going, just like the daily challenge. The challenge&apos;s own points are still there to earn.</li>
          <li>Builder points reset every Monday. Last week&apos;s top builder in each dialect becomes its <Link href="/community/leaderboard">Voice</Link>.</li>
          <li>Ranks: {CONTRIB_RANKS.map(r => `${r.name} (${r.minXp} points)`).join(", ")}.</li>
        </ul>
      </details>
    </section>
  );
}
