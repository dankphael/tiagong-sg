'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Mic, Bookmark, Share2, PenLine, MessageSquarePlus, Flag } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { useModalA11y } from "@/lib/useModalA11y";
import VariantChips from "@/components/VariantChips";
import QuickFix from "@/components/check/QuickFix";
import WordComments from "@/components/WordComments";
import HearItButton from "@/components/HearItButton";
import { DraftBadge, DraftNote, isDraftEntry } from "@/components/ui";
import { romanisationSystemName } from "@/lib/romanisation";
import { useCheckStatus, CheckedBadge } from "@/lib/useCheckStatus";

const FREQUENCY_LABELS = { very_common: "Very common", common: "Common", uncommon: "Uncommon", rare: "Rare" };
const REPORT_STATUS_COLORS = { pending: "#7A5718", accepted: "#2F6B5A", rejected: "#A3271F" };

// Full detail view for a dictionary word — opened by tapping a result card.
// `word` is the flattened card object (always present — every card, DB-backed
// or not, carries a stable `wordId`, see src/lib/wordId.js); `fullWord` is the
// raw dictionary.json entry when this word is DB-backed (null otherwise),
// which unlocks multiple definitions, example sentences, pronunciations,
// etymology, and synonyms.
export default function WordDetailModal({ word, fullWord, onClose, onContribute, onRemoveVariant, commentCount, isSaved, onToggleSave, reportStatus }) {
  const { showToast, currentUser } = useApp();
  // Checked by native speakers on /check: replaces the "AI draft" label.
  const checkStatus = useCheckStatus(word?.wordId);
  const showDraft = isDraftEntry(word) && !checkStatus;
  const canModerate = !!currentUser && (currentUser.accountType === 'admin' || (currentUser.custodianDialects || []).includes(word?.dialect));

  // "Send to family": built-in words have their own page (/word/[id]) whose
  // link previews the word; other cards link into the dictionary. Tagged
  // ?from=share for the referral count. Share sheet on phones, else copy.
  async function handleShare() {
    const path = fullWord
      ? `/word/${encodeURIComponent(word.wordId)}?from=share`
      : `/dictionary?word=${encodeURIComponent(word.wordId)}&from=share`;
    const url = `${window.location.origin}${path}`;
    const said = [word.chinese, word.romanisation || word.phrase].filter(Boolean).join(" ");
    const text = `Do you say it like this? ${said}: "${word.meaning}" (${word.dialectName}).`;
    if (navigator.share) {
      try { await navigator.share({ text, url }); return; }
      catch (e) { if (e?.name === "AbortError") return; }
    }
    navigator.clipboard.writeText(`${text} ${url}`)
      .then(() => showToast("Copied. Paste it in your family chat", "success"))
      .catch(() => showToast("Couldn't copy the link", "error"));
  }
  // Rendered via a portal straight into document.body: the page content
  // wrapper uses the site-wide .fade-up entrance animation, which ends at
  // (but keeps, via animation-fill-mode) transform: translateY(0) — any
  // non-"none" transform on an ancestor creates a new containing block for
  // position:fixed descendants, which would otherwise size/position this
  // backdrop against the page container instead of the real viewport.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { containerRef, titleId } = useModalA11y(onClose, { active: mounted && !!word });

  if (!word || !mounted) return null;

  const definitions = fullWord?.definitions?.length > 0 ? fullWord.definitions : null;
  const pronunciations = fullWord?.pronunciations || [];
  const synonyms = fullWord?.synonyms || [];
  const relatedWords = fullWord?.related_words || [];

  return createPortal(
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 150, display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(12px, 4vw, 24px)" }}
      onClick={onClose}>
      <div ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        style={{ background: "white", borderRadius: 20, maxWidth: 560, width: "100%", maxHeight: "85vh", overflowY: "auto", padding: "clamp(20px, 5vw, 32px)", boxShadow: "0 8px 40px rgba(0,0,0,0.25)", position: "relative", outline: "none" }}
        onClick={e => e.stopPropagation()}>
        <div style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: 6 }}>
          <button onClick={onToggleSave} aria-label={isSaved ? "Remove from saved" : "Save this entry"}
            style={{ background: "#F5F0EA", border: "none", borderRadius: "50%", width: 44, height: 44, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: isSaved ? "#2F6B5A" : "#5E4F3E" }}>
            <Bookmark size={15} fill={isSaved ? "#2F6B5A" : "none"} />
          </button>
          <button onClick={handleShare} aria-label="Send to family" title="Send to family"
            style={{ background: "#F5F0EA", border: "none", borderRadius: "50%", width: 44, height: 44, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#5E4F3E" }}>
            <Share2 size={15} />
          </button>
          <button onClick={onClose} aria-label="Close"
            style={{ background: "#F5F0EA", border: "none", borderRadius: "50%", width: 44, height: 44, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#5E4F3E" }}>
            <X size={16} />
          </button>
        </div>

        {/* Header */}
        <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap", paddingRight: 116 }}>
          <span style={{ background: `${word.dialectColor}16`, border: `1.5px solid ${word.dialectColor}50`, borderRadius: 20, padding: "3px 10px", fontSize: "0.8125rem", color: word.dialectColor, fontWeight: 700, letterSpacing: 0.3 }}>
            {word.dialectName}
          </span>
          <span style={{ background: "#EFE6D6", borderRadius: 20, padding: "3px 10px", fontSize: "0.8125rem", color: "#6E5B46" }}>{word.category}</span>
          {word.isCommunity && (
            <span style={{ background: "#EAFAF1", border: "1.5px solid #2F6B5A50", borderRadius: 20, padding: "3px 10px", fontSize: "0.8125rem", color: "#2F6B5A", fontWeight: 700 }}>Community</span>
          )}
          {showDraft && <DraftBadge />}
          <CheckedBadge status={checkStatus} />
        </div>

        <div id={titleId} className="romanized" style={{ fontSize: "2rem", fontWeight: 700, color: "#1B1511", marginBottom: 4 }}>{word.phrase}</div>
        {word.sgSpelling?.length > 0 && (
          <div className="often-written">Often written: {word.sgSpelling.join(", ")}</div>
        )}
        <div style={{ fontFamily: "var(--font-chinese)", fontSize: "1.25rem", color: "#6E5B46", marginBottom: 8 }}>{word.chinese}</div>
        <div style={{ fontSize: "1rem", color: "#2F6B5A", fontWeight: 600, marginBottom: 4 }}>{word.meaning}</div>
        <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: 12 }}>
          <span style={{ fontStyle: "italic" }}>/{word.romanisation}/</span>{" "}
          <Link href="/how-we-write" style={{ color: "var(--color-text-secondary)", textUnderlineOffset: 3, whiteSpace: "nowrap" }}>How we spell it</Link>
        </div>

        {showDraft && <DraftNote onFix={() => onContribute(word, "correction")} />}

        {(fullWord?.part_of_speech || fullWord?.frequency || fullWord?.register) && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
            {fullWord?.part_of_speech && <span className="chip">{fullWord.part_of_speech}</span>}
            {fullWord?.frequency && <span className="chip">{FREQUENCY_LABELS[fullWord.frequency] || fullWord.frequency}</span>}
            {fullWord?.register && <span className="chip">{fullWord.register}</span>}
          </div>
        )}

        {word.isCommunity && word.contributorName && (
          <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", marginBottom: 16 }}>Contributed by {word.contributorName}</div>
        )}

        {reportStatus && (
          <div style={{ fontSize: "0.8125rem", color: REPORT_STATUS_COLORS[reportStatus.status] || "#7A5718", fontWeight: 600, marginBottom: 16 }}>
            You reported this — {reportStatus.status}
            {reportStatus.status === "rejected" && reportStatus.reviewNote && (
              <span style={{ display: "block", fontStyle: "italic", fontWeight: 400, marginTop: 2 }}>Custodian note: {reportStatus.reviewNote}</span>
            )}
          </div>
        )}

        {canModerate && fullWord && <QuickFix key={fullWord.id} entry={fullWord} />}

        {/* Hear it */}
        <div style={{ marginBottom: 16 }}>
          <HearItButton
            wordId={word.wordId}
            dialect={word.dialect}
            phrase={word.phrase}
            onRecord={() => onContribute(word, "pronunciation_audio")}
            style={{ padding: "10px 20px", background: `${word.dialectColor}12`, border: `1px solid ${word.dialectColor}40`, borderRadius: "var(--radius-pill)", color: word.dialectColor }}
          />
        </div>

        {pronunciations.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Pronunciation</div>
            {pronunciations.map((pr, i) => (
              <div key={i} style={{ fontSize: "0.875rem", color: "#5E4F3E", marginBottom: 2 }}>
                <span style={{ textTransform: "capitalize" }}>{pr.type}</span>
                {pr.romanization_system && <> · {romanisationSystemName(pr.romanization_system)}</>}
                {pr.romanization && <> {pr.romanization}</>}
                {pr.ipa && <span style={{ color: "var(--color-text-muted)", fontStyle: "italic" }}> {pr.ipa}</span>}
              </div>
            ))}
          </div>
        )}

        {/* Definitions + examples */}
        {definitions && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
              {definitions.length > 1 ? "Definitions" : "Definition"}
            </div>
            {definitions.map((def, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: "0.875rem", color: "#1B1511", fontWeight: 600 }}>
                  {definitions.length > 1 && <span style={{ color: "var(--color-text-muted)", fontWeight: 400 }}>{def.order || i + 1}. </span>}
                  {def.english}
                </div>
                {def.mandarin && <div style={{ fontSize: "0.875rem", color: "#6E5B46", fontFamily: "var(--font-chinese)", marginTop: 2 }}>{def.mandarin}</div>}
                {def.notes && <div style={{ fontSize: "0.8125rem", color: "#6E5B46", fontStyle: "italic", marginTop: 4 }}>{def.notes}</div>}
                {(def.examples || []).map((ex, j) => (
                  <div key={j} style={{ background: "#F4EDE1", borderRadius: 8, padding: "8px 12px", marginTop: 6, fontSize: "0.8125rem", borderLeft: `3px solid ${word.dialectColor}` }}>
                    <div style={{ fontStyle: "italic", color: "#1B1511" }}>&quot;{ex.text_source_lang}&quot;</div>
                    {ex.text_source_chars && <div lang="zh" style={{ fontFamily: "var(--font-chinese)", color: "#5E4F3E", marginTop: 2 }}>{ex.text_source_chars}</div>}
                    <div style={{ color: "#6E5B46", marginTop: 2 }}>{ex.text_target_lang}</div>
                    {(ex.context || ex.formality) && (
                      <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                        {ex.context && <span className="chip" style={{ fontSize: "0.8125rem" }}>{ex.context}</span>}
                        {ex.formality && <span className="chip" style={{ fontSize: "0.8125rem" }}>{ex.formality}</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {fullWord?.etymology && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Etymology</div>
            <div style={{ fontSize: "0.875rem", color: "#5E4F3E", lineHeight: 1.6 }}>{fullWord.etymology}</div>
          </div>
        )}

        {fullWord?.notes && (
          <div style={{ marginBottom: 16, fontSize: "0.8125rem", color: "#6E5B46", fontStyle: "italic" }}>{fullWord.notes}</div>
        )}

        {(synonyms.length > 0 || relatedWords.length > 0) && (
          <div style={{ marginBottom: 16 }}>
            {synonyms.length > 0 && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Synonyms</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {synonyms.map((s, i) => <span key={i} className="chip">{s}</span>)}
                </div>
              </div>
            )}
            {relatedWords.length > 0 && (
              <div>
                <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Related words</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {relatedWords.map((r, i) => <span key={i} className="chip">{r}</span>)}
                </div>
              </div>
            )}
          </div>
        )}

        <VariantChips variants={word.variants} canModerate={canModerate} onRemove={onRemoveVariant} />

        <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: "#F4EDE1", border: "1px solid #EBE1CF" }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "#1B1511", marginBottom: 2 }}>Community-sourced — add your version</div>
          <div style={{ fontSize: "0.8125rem", color: "#6E5B46", marginBottom: 12 }}>
            Anyone can contribute a meaning or pronunciation here — yours is added alongside the entry above, not a replacement for it.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
            <button onClick={() => onContribute(word, "interpretation")}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 14px", borderRadius: 10, background: "white", border: "1.5px solid #2F6B5A40", color: "#2F6B5A", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              <PenLine size={13} /> Add your interpretation
            </button>
            <button onClick={() => onContribute(word, "pronunciation_audio")}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 14px", borderRadius: 10, background: "white", border: "1.5px solid #2F6B5A40", color: "#2F6B5A", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              <Mic size={13} /> Add a pronunciation
            </button>
            <button onClick={() => onContribute(word, "usage_example")}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 14px", borderRadius: 10, background: "white", border: "1.5px solid #2F6B5A40", color: "#2F6B5A", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              <MessageSquarePlus size={13} /> Add an example
            </button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginLeft: -8 }}>
            <button onClick={() => onContribute(word, "correction")}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.8125rem", color: "#6E5B46", fontWeight: 600, padding: "8px", fontFamily: "inherit" }}>
              Suggest an edit
            </button>
            <button onClick={() => onContribute(word, "error_flag")}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.8125rem", color: "#A3271F", fontWeight: 600, padding: "8px", fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 3 }}>
              <Flag size={12} /> Flag issue
            </button>
          </div>
        </div>
        <div style={{ marginTop: 8 }}>
          <WordComments wordId={word.wordId} dialect={word.dialect} count={commentCount || 0} />
        </div>
      </div>
    </div>,
    document.body
  );
}
