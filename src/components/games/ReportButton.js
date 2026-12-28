'use client';

import { useState } from "react";
import { Flag as FlagIcon } from "lucide-react";
import ContributionModal from "@/components/ContributionModal";

// Small flag icon that opens the error_flag ContributionModal for a learn-page
// card. `card` can be dictionary-backed (has wordId) or static (no wordId,
// carries staticSource) — ContributionModal snapshots static content into the
// payload since there's no DB row to attach a correction to.
export default function ReportButton({ dialectId, card, gameMode, category, staticSource, className = "", label = "Report an issue with this entry" }) {
  const [open, setOpen] = useState(false);
  if (!card) return null;

  const word = {
    wordId: card.wordId || null,
    dialect: dialectId,
    phrase: card.phrase,
    chinese: card.chinese,
    meaning: card.meaning,
    romanisation: card.romanisation,
    gameMode,
    category,
    staticSource: card.staticSource || staticSource,
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        aria-label={label}
        title="Report an issue"
        className={`icon-btn ${className}`.trim()}
      >
        <FlagIcon size={16} aria-hidden />
      </button>
      {open && <ContributionModal word={word} type="error_flag" onClose={() => setOpen(false)} />}
    </>
  );
}
