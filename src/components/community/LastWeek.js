import Link from "next/link";

// A member who shows a nickname or no name isn't linked to their page.
export function MemberName({ entry }) {
  return entry.linkable === false ? <span>{entry.name}</span> : <Link prefetch={false} href={`/member/${entry.userId}`}>{entry.name}</Link>;
}

// "Last week's top builder: Mei, 125 points". Everyone on a tie is named.
// Nothing if nobody scored last week.
export default function LastWeek({ champions, who }) {
  const top = (champions || []).filter(c => c.rank === 1);
  if (!top.length) return null;
  return (
    <p className="last-week">
      Last week&apos;s top {who}{top.length > 1 ? "s" : ""}: {top.map((c, i) => <span key={c.userId || i}>{i > 0 && " and "}<MemberName entry={c} /></span>)}, <strong>{top[0].score} points</strong>
    </p>
  );
}
