'use client';

import Image from "next/image";
import { useApp } from "@/components/AppProvider";
import { SealChip } from "@/components/ui";
import { getLevel, getLevelProgress, getNextLevel } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";

// The dialect they're learning, with their learning points and level, and
// the dialects they already know.
export default function ProfileDialects({ dialect, known, onContinue, onChange }) {
  const { xp } = useApp();
  const level = getLevel(xp), next = getNextLevel(xp);
  const knows = (known || []).map(k => dialects.find(d => d.name === k || d.id === k)).filter(Boolean);
  return (
    <div className="set-card me-dialects" style={dialect && { "--tile": dialect.color }}>
      <h3>My dialects</h3>
      {dialect ? (
        <div className="me-learning">
          <span className="me-dish"><Image src={`/images/dialect-${dialect.id}.webp`} alt="" fill sizes="112px" /></span>
          <div>
            <strong>{dialect.name} <span lang="zh-Hans" className="me-cn">{dialect.chinese}</span></strong>
            <p>You&apos;re learning this one</p>
            <button type="button" className="btn btn-ink" onClick={() => onContinue(dialect.id)}>Continue learning</button>
          </div>
        </div>
      ) : (
        <p>You haven&apos;t picked a dialect to learn. <button type="button" className="btn-text-rule" onClick={onChange}>Pick one</button></p>
      )}
      <div className="me-level">
        <p><strong>Learning level: {level.name}</strong></p>
        <div className="you-bar" {...(next ? { role: "progressbar", "aria-label": `Progress to ${next.name}`, "aria-valuenow": getLevelProgress(xp), "aria-valuemin": 0, "aria-valuemax": 100 } : { "aria-hidden": true })}>
          <span style={{ width: `${getLevelProgress(xp)}%` }} />
        </div>
        <p>{xp.toLocaleString("en-SG")} learning points in all{next ? `, ${(next.minXP - xp).toLocaleString("en-SG")} to ${next.name}` : ". That's the highest level."}</p>
      </div>
      <div>
        <p><strong>Dialects I know</strong></p>
        {knows.length ? (
          <ul className="me-knows">{knows.map(d => <li key={d.id}><SealChip dialect={d} size="sm" /> {d.name}</li>)}</ul>
        ) : <p>None added yet. <button type="button" className="btn-text-rule" onClick={onChange}>Add the ones you know</button></p>}
      </div>
    </div>
  );
}
