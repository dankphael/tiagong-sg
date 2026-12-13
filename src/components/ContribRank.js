import { getContribRank } from "@/data/contribRules";

// A member's contributor rank as a small chip ("守字人 Keeper of Words").
// Renders nothing until they've earned the first rank.
export default function ContribRank({ xp, className = "" }) {
  const rank = getContribRank(xp);
  if (!rank) return null;
  return (
    <span className={`contrib-rank contrib-rank--${rank.id} ${className}`} title={`Contributor rank: ${rank.name}`}>
      <span lang="zh" aria-hidden>{rank.chinese}</span> {rank.name}
    </span>
  );
}
