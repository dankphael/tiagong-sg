'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Bookmark, Share2, PenLine, MessageSquarePlus, Flag, Repeat } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { useModalA11y } from "@/lib/useModalA11y";
import VariantChips from "@/components/VariantChips";
import QuickFix from "@/components/check/QuickFix";
import WordComments from "@/components/WordComments";
import HearItButton, { topPronunciation } from "@/components/HearItButton";
import { DraftBadge, DraftNote, RealVoiceBadge, isDraftEntry } from "@/components/ui";
import { RecordMicIcon } from "@/components/icons";
import { categoryName } from "@/components/DictionaryFilters";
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
  // Rendered via a portal straight into document.body, so nothing on the
  // page (a transform, an overflow) can shift or clip it.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { containerRef, titleId } = useModalA11y(onClose, { active: mounted && !!word, focusPanel: true });

  if (!word || !mounted) return null;

  const hasVoice = !!topPronunciation(word.variants);
  const definitions = fullWord?.definitions?.length > 0 ? fullWord.definitions : null;
  const pronunciations = fullWord?.pronunciations || [];
  const synonyms = fullWord?.synonyms || [];
  const relatedWords = fullWord?.related_words || [];

  return createPortal(
    <div className="word-modal-backdrop" onClick={onClose}>
      {/* The labels and round buttons stay at the top, Hear it and Record it
          at the bottom; only the part between them scrolls. Focus starts on
          the panel, so no button looks chosen. On phones it's a bottom sheet. */}
      <div ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={word.chinese ? `${titleId} ${titleId}-say` : titleId} tabIndex={-1}
        className="word-modal" onClick={e => e.stopPropagation()}>
        <div className="word-modal-head">
          <div className="dict-card-chips">
            <span className="tag" style={{ color: word.dialectColor, background: `${word.dialectColor}16`, borderColor: `${word.dialectColor}50` }}>{word.dialectName}</span>
            <span className="tag">{categoryName(word.category)}</span>
            {word.isCommunity && <span className="tag tag--jade">Community</span>}
            {hasVoice && <RealVoiceBadge />}
            {showDraft && <DraftBadge />}
            <CheckedBadge status={checkStatus} />
          </div>
          <div className="word-modal-tools">
            <button type="button" className="round-btn" onClick={onToggleSave} aria-label={isSaved ? "Remove from saved" : "Save this entry"} aria-pressed={!!isSaved}
              style={isSaved ? { color: "var(--color-jade)" } : undefined}>
              <Bookmark size={20} fill={isSaved ? "currentColor" : "none"} />
            </button>
            {/* Phones open the share sheet, which has Copy in it; computers copy the link. */}
            <button type="button" className="round-btn" onClick={handleShare} aria-label="Copy link or send to family" title="Copy link or send to family"><Share2 size={20} /></button>
            <button type="button" className="round-btn" onClick={onClose} aria-label="Close"><X size={22} /></button>
          </div>
        </div>

        {/* Focusable so arrow keys can scroll it. */}
        <div className="word-modal-body" tabIndex={0} role="group" aria-label="Word details">
        {/* Characters first, then the romanisation. An entry with no characters
            has its romanisation as the title. */}
        {word.chinese
          ? <h2 id={titleId} lang="zh-Hant" className="word-modal-title">{word.chinese}</h2>
          : <h2 id={titleId} className="romanized word-modal-say">{word.phrase}</h2>}
        {word.chinese && <p id={`${titleId}-say`} className="romanized word-modal-say">{word.phrase}</p>}
        <p className="word-modal-meaning">{word.meaning}</p>
        {word.phonetic && word.phonetic !== word.phrase && <p className="romanized word-modal-phonetic">/{word.phonetic}/</p>}

        {word.sgSpelling?.length > 0 && (
          <div className="often-written">Often written: {word.sgSpelling.join(", ")}</div>
        )}
        <div style={{ fontSize: "1rem", marginBottom: 12 }}>
          <Link href="/how-we-write" style={{ color: "var(--color-text-secondary)", textUnderlineOffset: 3, whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", minHeight: 44 }}>How we spell it</Link>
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
          <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: 16 }}>Contributed by {word.contributorName}</div>
        )}

        {reportStatus && (
          <div style={{ fontSize: "0.875rem", color: REPORT_STATUS_COLORS[reportStatus.status] || "#7A5718", fontWeight: 600, marginBottom: 16 }}>
            You reported this: {reportStatus.status}
            {reportStatus.status === "rejected" && reportStatus.reviewNote && (
              <span style={{ display: "block", fontStyle: "italic", fontWeight: 400, marginTop: 2 }}>Custodian note: {reportStatus.reviewNote}</span>
            )}
          </div>
        )}

        {canModerate && fullWord && <QuickFix key={fullWord.id} entry={fullWord} />}

        {pronunciations.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Pronunciation</div>
            {pronunciations.map((pr, i) => (
              <div key={i} style={{ fontSize: "1rem", color: "#5E4F3E", marginBottom: 2 }}>
                <span style={{ textTransform: "capitalize" }}>{pr.type}</span>
                {pr.romanization_system && <> · {romanisationSystemName(pr.romanization_system)}</>}
                {pr.romanization && pr.romanization !== word.phrase && <> {pr.romanization}</>}
              </div>
            ))}
          </div>
        )}

        {/* Definitions + examples */}
        {definitions && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
              {definitions.length > 1 ? "Definitions" : "Definition"}
            </div>
            {definitions.map((def, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: "1.0625rem", color: "#1B1511", fontWeight: 600 }}>
                  {definitions.length > 1 && <span style={{ color: "var(--color-text-muted)", fontWeight: 400 }}>{def.order || i + 1}. </span>}
                  {def.english}
                </div>
                {def.mandarin && <div style={{ fontSize: "1rem", color: "#6E5B46", fontFamily: "var(--font-chinese)", marginTop: 2 }}>{def.mandarin}</div>}
                {def.notes && <div style={{ fontSize: "1rem", color: "#6E5B46", fontStyle: "italic", marginTop: 4 }}>{def.notes}</div>}
                {(def.examples || []).map((ex, j) => (
                  <div key={j} style={{ background: "#F4EDE1", borderRadius: "var(--radius-sharp)", padding: "8px 12px", marginTop: 6, fontSize: "1.0625rem", borderLeft: `3px solid ${word.dialectColor}` }}>
                    <div style={{ fontStyle: "italic", color: "#1B1511" }}>&quot;{ex.text_source_lang}&quot;</div>
                    {ex.text_source_chars && <div lang="zh" style={{ fontFamily: "var(--font-chinese)", color: "#5E4F3E", marginTop: 2 }}>{ex.text_source_chars}</div>}
                    <div style={{ color: "#6E5B46", marginTop: 2 }}>{ex.text_target_lang}</div>
                    {(ex.context || ex.formality) && (
                      <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                        {ex.context && <span className="chip" style={{ fontSize: "0.875rem" }}>{ex.context}</span>}
                        {ex.formality && <span className="chip" style={{ fontSize: "0.875rem" }}>{ex.formality}</span>}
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
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Etymology</div>
            <div style={{ fontSize: "1rem", color: "#5E4F3E", lineHeight: 1.6 }}>{fullWord.etymology}</div>
          </div>
        )}

        {fullWord?.notes && (
          <div style={{ marginBottom: 16, fontSize: "1rem", color: "#6E5B46", fontStyle: "italic" }}>{fullWord.notes}</div>
        )}

        {(synonyms.length > 0 || relatedWords.length > 0) && (
          <div style={{ marginBottom: 16 }}>
            {synonyms.length > 0 && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Synonyms</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {synonyms.map((s, i) => <span key={i} className="chip">{s}</span>)}
                </div>
              </div>
            )}
            {relatedWords.length > 0 && (
              <div>
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Related words</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {relatedWords.map((r, i) => <span key={i} className="chip">{r}</span>)}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="big-chips">
          <VariantChips card variants={word.variants} canModerate={canModerate} onRemove={onRemoveVariant} wordLabel={[word.chinese, word.phrase].filter(Boolean).join(" ")} />
        </div>

        <section className="word-help" aria-label="Help with this word">
          <h3>Say it or use it differently?</h3>
          <p>Add your meaning or an example. It shows next to this entry and doesn&apos;t replace it.</p>
          <div className="word-help-grid">
            {[
              ["interpretation", PenLine, "Add a meaning or note"],
              ["usage_example", MessageSquarePlus, "Add an example sentence"],
              ["correction", Repeat, "Suggest an edit"],
              ["error_flag", Flag, "Flag a problem"],
            ].map(([type, Icon, label]) => (
              <button key={type} type="button" className="btn-secondary" onClick={() => onContribute(word, type)}>
                <Icon size={16} aria-hidden /> {label}
              </button>
            ))}
          </div>
        </section>
        <div style={{ marginTop: 8 }}>
          <WordComments wordId={word.wordId} dialect={word.dialect} count={commentCount || 0} />
        </div>
        </div>

        <div className="word-modal-actions">
          <HearItButton wordId={word.wordId} dialect={word.dialect} phrase={word.phrase} hideDisclaimer hideName tag className="btn-secondary btn-lg" />
          <button type="button" className="btn-primary btn-lg" onClick={() => onContribute(word, "pronunciation_audio")}>
            <RecordMicIcon /> Record it
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
