'use client';

import { useApp } from "@/components/AppProvider";
import VariantChips from "@/components/VariantChips";
import { sprintRecordings } from "@/lib/sprintRecordings";

// The public recordings of a sprint word, on its record page: sprint words
// aren't in the dictionary, so this is where people play, vote on and report
// them. Remove shows only for admins and that dialect's custodians; the
// server checks it again. Credits come from the overlay as saved.
export default function SprintRecordings({ wordId, dialect }) {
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
    <section className="big-chips" aria-label="Recordings of this word" style={{ marginTop: 24 }}>
      <VariantChips variants={list} canModerate={canModerate} onRemove={remove}
        heading={<><span style={{ fontFamily: "var(--font-chinese)" }}>大家的录音</span> Recordings ({list.length})</>} />
    </section>
  );
}
