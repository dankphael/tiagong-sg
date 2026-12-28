'use client';

import { useApp } from "@/components/AppProvider";
import VariantChips from "@/components/VariantChips";
import { sprintRecordings } from "@/lib/sprintRecordings";

// The public recordings of a sprint word, on its record page: sprint words
// aren't in the dictionary, so this is where people play, vote on and report
// them. Remove shows only for admins and that dialect's custodians; the
// server checks it again. Credits come from the overlay as saved.
// "Hear the recordings (2)": jumps to them past the consent text.
export function JumpToRecordings({ wordId, dialect, style }) {
  const { overlay } = useApp();
  const n = sprintRecordings(overlay, wordId, dialect).length;
  if (!n) return null;
  return (
    <a href="#recordings" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 48, color: "#2F6B5A", fontWeight: 700, ...style }}>
      <span><span style={{ fontFamily: "var(--font-chinese)" }}>听大家的录音</span> Hear the recordings ({n})</span>
    </a>
  );
}

export default function SprintRecordings({ wordId, dialect, wordLabel }) {
  const { overlay, currentUser, showToast, refreshOverlay } = useApp();
  const list = sprintRecordings(overlay, wordId, dialect);
  if (!list.length) return null;
  const canModerate = !!currentUser && (currentUser.accountType === "admin" || (currentUser.custodianDialects || []).includes(dialect));

  async function remove(variant) {
    try {
      const res = await fetch(`/api/variants/${variant.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } });
      if (!res.ok) throw new Error();
      showToast("Removed", "success");
      refreshOverlay();
    } catch {
      showToast("Couldn't remove this recording", "error");
    }
  }

  return (
    <section id="recordings" className="big-chips" aria-label="Recordings of this word" style={{ marginTop: 24 }}>
      <VariantChips card variants={list} canModerate={canModerate} onRemove={remove} wordLabel={wordLabel}
        heading={<><span style={{ fontFamily: "var(--font-chinese)" }}>大家的录音</span> Recordings ({list.length})</>} />
    </section>
  );
}
