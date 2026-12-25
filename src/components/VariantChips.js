'use client';

import { useEffect, useRef, useState } from "react";
import { Play, ChevronUp, ChevronDown, ChevronsDown } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { ReportButton } from "@/components/SafetyActions";
import { playClip as playClipShared } from "@/lib/audioPlayback";

const VARIANT_LABELS = {
  spelling: "Alternative spelling",
  romanisation: "Alternative romanisation",
  definition: "Alternative meaning",
  usage_context: "Usage note",
  usage_example: "Example",
  new_word: "Community submission",
  pronunciation: "Pronunciation recording",
  interpretation: "Community interpretation",
};

// A custodian's "Fix this word" (api/review/fix).
const FIX_LABELS = {
  spelling: "Custodian's fix, characters",
  romanisation: "Custodian's fix, romanisation",
  definition: "Custodian's fix, meaning",
};

// Variants at or below this net score are collapsed behind a "show hidden"
// toggle rather than deleted — reversible, so a good entry that gets
// brigaded is one click from visible again. Custodians can still remove a
// variant outright (see the Remove action below) for content that needs to
// come down regardless of vote count.
export const HIDDEN_SCORE_THRESHOLD = -3;

function variantValue(v) {
  if (v.variant_type === "usage_example") return v.payload?.exampleText;
  if (v.variant_type === "new_word") return v.payload?.english;
  if (v.variant_type === "interpretation") return v.payload?.meaning;
  return v.payload?.proposedValue;
}

// Renders the "Community Contributions" section on a dictionary card —
// published community corrections/examples/recordings/interpretations that
// coexist with the original entry rather than replacing it, each credited
// to its contributor. Every variant carries up/down votes now (not just
// recordings) since the community's votes are what decides a submission's
// fate instead of a custodian queue — see api/recordings/vote/route.js.
// Sorted highest-score first; heavily downvoted entries collapse behind a
// toggle instead of disappearing.
// `voteMap` is an optional { [variantId]: myVote } map the parent has
// already fetched in bulk (dictionary/page.js does one request for every
// card on the page instead of one per card). When omitted — WordDetailModal
// renders a single card at a time — this component fetches its own votes.
// The contributor's name, linked to their member page when we know who
// they are (the overlay includes contributor_id for member contributions).
function Credit({ v }) {
  if (!v.contributor_id) return <>{v.contributor_name}</>;
  return (
    <Link prefetch={false} href={`/member/${v.contributor_id}`} onClick={e => e.stopPropagation()} style={{ color: "inherit", fontWeight: 600 }}>
      {v.contributor_name}
    </Link>
  );
}

// A checker's Remove asks first, naming the word and the speaker. Keep it
// comes first and has the focus, so Enter or a slip keeps the recording.
function RemoveConfirm({ v, wordLabel, onKeep, onRemove }) {
  const keepRef = useRef(null);
  useEffect(() => { keepRef.current?.focus(); }, []);
  const what = v.variant_type === "pronunciation" ? "recording" : "contribution";
  const who = v.contributor_name || "a guest";
  const big = { flex: "1 1 140px", minHeight: 52, borderRadius: "var(--radius-sharp)", fontSize: "1.0625rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" };
  return (
    <div role="alertdialog" aria-labelledby={`rm-${v.id}`} aria-describedby={`rm-${v.id}-d`}
      onKeyDown={e => { if (e.key === "Escape") { e.stopPropagation(); onKeep(); } }}
      style={{ flexBasis: "100%", marginTop: 8, padding: 14, borderRadius: "var(--radius-sharp)", background: "#FDF1EF", border: "2px solid #A3271F" }}>
      <p id={`rm-${v.id}`} style={{ margin: "0 0 4px", fontSize: "1.0625rem", fontWeight: 700, color: "#1B1511" }}>
        <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)", marginRight: 6 }}>{v.variant_type === "pronunciation" ? "确定要撤下这个录音吗？" : "确定要撤下吗？"}</span>Take down this {what}?
      </p>
      <p id={`rm-${v.id}-d`} style={{ margin: "0 0 12px", fontSize: "1rem", color: "#5E4F3E", lineHeight: 1.5 }}>
        {wordLabel ? <><strong>{wordLabel}</strong>, </> : null}by <strong>{who}</strong>. It won&apos;t be public any more, and you can&apos;t put it back.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button ref={keepRef} type="button" onClick={onKeep}
          style={{ ...big, background: "#2F6B5A", color: "white", border: "none" }}>Keep it</button>
        <button type="button" onClick={onRemove}
          style={{ ...big, background: "var(--folio)", color: "#A3271F", border: "2px solid #A3271F" }}>Take it down</button>
      </div>
    </div>
  );
}

// `card`: each entry is its own card, with Play and who it's by on top and
// votes, Report and Remove in one row below (the record page and the word pop-up).
export default function VariantChips({ variants, canModerate, onRemove, voteMap, heading, wordLabel, card }) {
  const { currentUser, showToast, refreshOverlay } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(null); // variant id
  const [deletingId, setDeletingId] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(null); // variant id
  const [voteState, setVoteState] = useState({}); // { [variantId]: {up, down, score, myVote} }
  const [showHidden, setShowHidden] = useState(false);

  const list = Array.isArray(variants) ? variants : [];
  const variantIds = list.map(v => v.id).join(',');

  // Seed local vote counts from the (cached, public) overlay whenever the
  // set of variants for this card changes.
  useEffect(() => {
    const seed = {};
    for (const v of list) {
      seed[v.id] = { up: v.up || 0, down: v.down || 0, score: v.score || 0, myVote: 0 };
    }
    setVoteState(seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variantIds]);

  // Fetch the signed-in caller's own votes on these variants (per-user,
  // never cached) so their active vote is highlighted. Skipped when the
  // parent already supplies a bulk-fetched voteMap.
  useEffect(() => {
    if (voteMap) return;
    if (!variantIds || !currentUser) return;
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    fetch(`/api/recordings/vote?variantIds=${variantIds}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : {})
      .then(map => {
        setVoteState(prev => {
          const next = { ...prev };
          for (const [id, value] of Object.entries(map)) {
            if (next[id]) next[id] = { ...next[id], myVote: value };
          }
          return next;
        });
      })
      .catch(() => {});
     
  }, [variantIds, currentUser, voteMap]);

  // Merge in a parent-supplied bulk voteMap whenever it updates.
  useEffect(() => {
    if (!voteMap) return;
    setVoteState(prev => {
      const next = { ...prev };
      for (const [id, value] of Object.entries(voteMap)) {
        if (next[id]) next[id] = { ...next[id], myVote: value };
      }
      return next;
    });
  }, [voteMap]);

  if (list.length === 0) return null;

  function playClip(audioClipId) {
    playClipShared(`/api/audio/${audioClipId}`).catch(() => showToast("Couldn't play this recording", "error"));
  }

  function castVote(variantId, value) {
    if (!currentUser) {
      showToast("Sign in to vote", "error");
      return;
    }
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    fetch("/api/recordings/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ variantId, value }),
    })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        setVoteState(prev => ({ ...prev, [variantId]: { up: data.up, down: data.down, score: data.score, myVote: data.myVote } }));
      })
      .catch(() => showToast("Couldn't save your vote", "error"));
  }

  const scored = list.map(v => ({ v, score: voteState[v.id]?.score ?? (v.score || 0) }));
  const visible = scored.filter(x => x.score > HIDDEN_SCORE_THRESHOLD).sort((a, b) => b.score - a.score).map(x => x.v);
  const hidden = scored.filter(x => x.score <= HIDDEN_SCORE_THRESHOLD).sort((a, b) => b.score - a.score).map(x => x.v);

  // The member deletes their own word, meaning, example or recording
  // (terms of use, section 3). The server removes it entirely.
  async function deleteOwn(v) {
    setDeletingId(v.id);
    try {
      const res = await fetch(`/api/variants/${v.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { showToast(data.error || "Couldn't delete it. Please try again.", "error"); return; }
      showToast("Deleted", "success");
      setConfirmDelete(null);
      refreshOverlay();
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  function renderVariant(v) {
    const vs = voteState[v.id] || { up: v.up || 0, down: v.down || 0, score: v.score || 0, myVote: 0 };
    const isPronunciation = v.variant_type === "pronunciation";
    const votes = (
      <div className="vc-votes" style={{ display: "inline-flex", alignItems: "center", gap: 0, flexShrink: 0, paddingTop: isPronunciation ? 0 : 1 }}>
        <button onClick={() => castVote(v.id, 1)} aria-label="Upvote this contribution"
          style={{ display: "inline-flex", alignItems: "center", background: "none", border: "none", cursor: "pointer", padding: 0, minWidth: 44, minHeight: 44, justifyContent: "center", color: vs.myVote === 1 ? "#2F6B5A" : "var(--color-text-muted)" }}>
          <ChevronUp size={16} />
        </button>
        <span style={{ fontSize: "0.875rem", fontWeight: 700, color: vs.score > 0 ? "#2F6B5A" : vs.score < 0 ? "#A3271F" : "var(--color-text-muted)", minWidth: 14, textAlign: "center" }}>
          {vs.score}
        </span>
        <button onClick={() => castVote(v.id, -1)} aria-label="Downvote this contribution"
          style={{ display: "inline-flex", alignItems: "center", background: "none", border: "none", cursor: "pointer", padding: 0, minWidth: 44, minHeight: 44, justifyContent: "center", color: vs.myVote === -1 ? "#A3271F" : "var(--color-text-muted)" }}>
          <ChevronDown size={16} />
        </button>
      </div>
    );
    const body = (
      <div className="vc-main" style={card ? undefined : { flex: "1 1 140px", minWidth: 0 }}>
        {isPronunciation ? (
          <>
            <button onClick={() => playClip(v.payload?.audioClipId)}
              style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#EAFAF1", border: "1px solid #2F6B5A40", borderRadius: "var(--radius-sharp)", minHeight: 44, padding: "4px 14px", fontSize: "0.875rem", color: "#2F6B5A", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
              <Play size={14} fill="currentColor" /> {v.contributor_name ? "Play" : "Recording"}
            </button>
            {v.contributor_name && (
              <span style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginLeft: 6 }}>
                Voice by <Credit v={v} />
              </span>
            )}
          </>
        ) : (
          <div style={{ fontSize: "0.875rem", color: "#1B1511" }}>
            <span style={{ fontWeight: 600, color: "#2F6B5A" }}>{(v.payload?.fix && FIX_LABELS[v.variant_type]) || VARIANT_LABELS[v.variant_type] || v.variant_type}:</span>{" "}
            {variantValue(v)}
            {v.context_note && <span style={{ color: "#6E5B46", fontStyle: "italic" }}> — &quot;{v.context_note}&quot;</span>}
            {v.contributor_name && <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Contributed by <Credit v={v} /></div>}
          </div>
        )}
      </div>
    );
    return (
      <div key={v.id} className={card ? "variant-row variant-card" : "variant-row"} style={card ? undefined : { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 4, padding: "4px 0" }}>
        {/* Same order on screen, for Tab and for screen readers. */}
        {card ? <>{body}{votes}</> : <>{votes}{body}</>}

        {currentUser?.id !== v.contributor_id && (
          <ReportButton targetType="variant" targetId={v.id} what={v.variant_type === "pronunciation" ? "this recording" : "this contribution"}
            style={{ minHeight: 44, padding: "2px 4px", flexShrink: 0 }} />
        )}
        {currentUser && currentUser.id === v.contributor_id && (
          confirmDelete === v.id ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
              <button onClick={() => deleteOwn(v)} disabled={deletingId === v.id}
                style={{ background: "#A3271F", color: "white", border: "none", borderRadius: "var(--radius-sharp)", cursor: "pointer", fontSize: "0.875rem", fontWeight: 700, padding: "0 10px", minHeight: 44, fontFamily: "inherit" }}>
                Delete it
              </button>
              <button onClick={() => setConfirmDelete(null)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", color: "#6E5B46", padding: "0 6px", minHeight: 44, fontFamily: "inherit" }}>
                Keep
              </button>
            </span>
          ) : (
            <button onClick={() => setConfirmDelete(v.id)} title="Delete what you added"
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", color: "#A3271F", fontWeight: 600, padding: "2px 4px", minHeight: 44, fontFamily: "inherit", flexShrink: 0 }}>
              <span lang="zh-Hans">删除</span> Delete
            </button>
          )
        )}
        {canModerate && currentUser?.id !== v.contributor_id && (
          <button onClick={() => setConfirmRemove(v.id)} aria-expanded={confirmRemove === v.id} title="Remove this contribution"
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", color: "#A3271F", fontWeight: 600, padding: "2px 8px", minHeight: 44, fontFamily: "inherit", flexShrink: 0 }}>
            Remove
          </button>
        )}
        {canModerate && confirmRemove === v.id && (
          <RemoveConfirm v={v} wordLabel={wordLabel} onKeep={() => setConfirmRemove(null)}
            onRemove={() => { setConfirmRemove(null); onRemove?.(v); }} />
        )}
      </div>
    );
  }

  return (
    <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #EBE1CF" }}>
      <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "#6E5B46", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 6 }}>
        {heading || <>Community Contributions ({list.length})</>}
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        {visible.map(renderVariant)}
      </div>

      {hidden.length > 0 && (
        <div style={{ marginTop: 4 }}>
          <button onClick={() => setShowHidden(s => !s)}
            style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 600, padding: "4px 0", minHeight: 44, fontFamily: "inherit" }}>
            <ChevronsDown size={12} />
            {showHidden ? "Hide" : `Show ${hidden.length} hidden contribution${hidden.length !== 1 ? "s" : ""}`}
          </button>
          {showHidden && (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {hidden.map(renderVariant)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
