import Image from "next/image";
import Link from "next/link";
import { dialects } from "@/data/staticData";
import { CONTRIB_RANKS, getContribRank, getNextContribRank } from "@/data/contribRules";

// The top of the member's own profile: who they are, in their dialect's
// colour. Every line but the name can be missing.
export function ProfileHeader({ user, dialect, stats, onEdit }) {
  const rank = stats && getContribRank(stats.lifetimeXp); // the line waits, so nothing moves
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || "Your profile";
  const known = dialects.filter(d => (user.dialectsKnown || []).some(k => k === d.name || k === d.id)).map(d => d.name).join(", ");
  const speaks = dialect ? `Learning ${dialect.name}` : known && `Knows ${known}`;
  return (
    <section className="me" style={dialect && { "--tile": dialect.color }} aria-label="About you">
      <div className="me-photo">
        <Image src={dialect ? `/images/dialect-${dialect.id}.webp` : "/images/hero-street.webp"} alt="" fill loading="eager" fetchPriority="high" sizes="(max-width: 767px) 100vw, 400px" />
      </div>
      <div className="me-text">
        <span className="me-seal" lang={dialect ? "zh-Hans" : undefined} aria-hidden>{dialect ? dialect.seal : [...name][0]}</span>
        <div className="me-words">
          <h1 tabIndex={-1} id="me-name">{name}</h1>
          {user.username && <p>@{user.username}</p>}
          {user.occupation && <p>{user.occupation}</p>}
          <p>{!stats ? "\u00a0" : rank ? <><strong>{rank.name}</strong> <span lang="zh-Hans" className="me-cn">{rank.chinese}</span></> : "Not ranked yet"}</p>
          {speaks && <p>{speaks}</p>}
          <div className="me-buttons">
            <button type="button" id="open-edit" className="btn me-main" onClick={onEdit}>Edit profile</button>
            {user.id && <Link href={`/member/${user.id}`} className="btn me-other">See what others see</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}

const show = n => (typeof n === "number" ? n.toLocaleString("en-SG") : "–");

export function ProfileNumbers({ words, streak, points }) {
  return (
    <dl className="me-numbers">
      <div className="you-box"><dd style={{ color: "var(--jade)" }}>{show(words)}</dd><dt>{words === 1 ? "word" : "words"} in your voice</dt></div>
      <div className="you-box"><dd style={{ color: "var(--vermilion)" }}>{show(streak)}</dd><dt>day streak</dt></div>
      <div className="you-box"><dd style={{ color: "#7A5718" }}>{show(points)}</dd><dt>Builder points in all</dt></div>
    </dl>
  );
}

// The contributor ranks (contribRules.js) as steps, with how far the member is.
export function RankPath({ stats }) {
  const xp = stats?.lifetimeXp || 0;
  const rank = stats && getContribRank(xp);
  const next = stats && getNextContribRank(xp);
  const at = rank ? CONTRIB_RANKS.indexOf(rank) : -1;
  const done = next ? (xp - (rank?.minXp || 0)) / (next.minXp - (rank?.minXp || 0)) * 100 : 100;
  return (
    <section className="home-block" aria-labelledby="path-title">
      <div className="words-head">
        <div>
          <h2 id="path-title">Your path</h2>
          <p>{!stats ? "Builder points move you along."
            : <>Recording, adding and checking words earns Builder points. <strong>{show(stats.weekXp)}</strong> this week.</>}</p>
        </div>
      </div>
      <ol className="path">
        {CONTRIB_RANKS.map((r, i) => {
          const here = i === at, past = i < at;
          return (
            <li key={r.id} className={here ? "path-here" : past ? "path-past" : undefined} aria-current={here ? "step" : undefined}
              style={{ "--done": `${here ? done : past ? 100 : 0}%` }}>
              <span className="path-seal" lang="zh-Hans" aria-hidden>{[...r.chinese][0]}</span>
              <div>
                <strong>{r.name}</strong>
                <span lang="zh-Hans" className="me-cn">{r.chinese}</span>
                <span>{here ? "You are here" : past ? "Reached ✓" : r === next ? `${show(r.minXp - xp)} points to go` : `${show(r.minXp)} points`}</span>
              </div>
            </li>
          );
        })}
      </ol>
      <Link href="/contribute" className="btn-text-rule">{rank ? "Keep contributing" : "Make your first contribution"} →</Link>
    </section>
  );
}
