import { RecordMicIcon } from "@/components/icons";
import { DAILY_SUBMIT_XP_CAP, WEEKLY_RECORDING_GOAL, getContribRank, getNextContribRank } from "@/data/contribRules";

// The member's rank, Builder points this week and weekly goal, from
// /api/contributions/stats. `stats` is null while loading or if that failed.
export default function Standing({ stats }) {
  const xp = stats?.lifetimeXp || 0;
  const rank = stats && getContribRank(xp);
  const next = stats && getNextContribRank(xp);
  const floor = rank?.minXp || 0;
  const pct = next ? Math.min(100, Math.round((xp - floor) / (next.minXp - floor) * 100)) : 100;
  const goal = Math.min(stats?.weekRecordings || 0, WEEKLY_RECORDING_GOAL);
  return (
    <section aria-label="Your contributor standing">
      <div className="you-row">
        <div className="you-box">
          {rank
            ? <span className="you-seal" lang="zh-Hans" aria-hidden>{[...rank.chinese][0]}</span>
            : <span className="you-seal you-seal--none" aria-hidden><RecordMicIcon size={28} /></span>}
          <div className="you-rank">
            <strong>{!stats ? "Your rank" : rank ? <>{rank.name} <span lang="zh-Hans">{rank.chinese}</span></> : "Not ranked yet"}</strong>
            <div className="you-bar" {...(next ? { role: "progressbar", "aria-label": `Progress to ${next.name}`, "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 } : { "aria-hidden": true })}>
              <span style={{ width: stats ? `${pct}%` : 0 }} />
            </div>
            <p>{!stats ? "\u00a0" : next ? `${next.minXp - xp} points to ${next.name}` : "The highest rank. Thank you for all you've given."}</p>
          </div>
        </div>
        <div className="you-box"><strong className="you-number">{stats?.weekXp ?? "–"}</strong><p>Builder points this week</p></div>
        <div className="you-box">
          <div>
            <strong>{goal >= WEEKLY_RECORDING_GOAL ? "Weekly goal done!" : `Record ${WEEKLY_RECORDING_GOAL} words this week`}</strong>
            <p className="you-dots">
              <span aria-hidden>{Array.from({ length: WEEKLY_RECORDING_GOAL }, (_, i) => <i key={i} className={i < goal ? "on" : ""}>{i < goal && "✓"}</i>)}</span>
              {goal} of {WEEKLY_RECORDING_GOAL}
            </p>
          </div>
        </div>
      </div>
      {(stats?.todaySubmitXp || 0) >= DAILY_SUBMIT_XP_CAP && (
        <p className="standing-cap">You&apos;ve earned today&apos;s {DAILY_SUBMIT_XP_CAP} right-away points. Keep going: the rest still pays when your work is confirmed.</p>
      )}
    </section>
  );
}
