'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Bookmark, Share2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import Drawer from "@/components/Drawer";
import EntryStamp from "@/components/EntryStamp";
import VariantChips from "@/components/VariantChips";
import QuickFix from "@/components/check/QuickFix";
import WordComments from "@/components/WordComments";
import HearItButton from "@/components/HearItButton";
import { DraftNote, isDraftEntry } from "@/components/ui";
import { RecordMicIcon } from "@/components/icons";
import { romanisationSystemName } from "@/lib/romanisation";
import { wordPicture } from "@/lib/wordPictures.mjs";
import { useCheckStatus } from "@/lib/useCheckStatus";

const REPORT_STATUS_COLORS = { pending: "#7A5718", accepted: "#2F6B5A", rejected: "#A3271F" };

// Full detail view for a dictionary word — opened by tapping a result card.
// `word` is the flattened card object (always present — every card, DB-backed
// or not, carries a stable `wordId`, see src/lib/wordId.js); `fullWord` is the
// raw dictionary.json entry when this word is DB-backed (null otherwise),
// which unlocks multiple definitions, example sentences, pronunciations,
// etymology, and synonyms.
export default function WordDetailModal({ word, fullWord, onClose, onContribute, onRemoveVariant, commentCount, isSaved, onToggleSave, reportStatus }) {
  const { showToast, currentUser } = useApp();
  // Checked by native speakers on /check or fixed by a custodian: replaces "AI draft".
  const checkStatus = useCheckStatus(word?.wordId);
  const showDraft = isDraftEntry(word) && !checkStatus && !word?.custodianFix;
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
  // The panel is drawn straight into document.body, so only after the first paint.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const titleId = useId();

  if (!word || !mounted) return null;

  const picture = wordPicture(word.wordId, word.meaning);
  const definitions = fullWord?.definitions?.length > 0 ? fullWord.definitions : null;
  const pronunciations = fullWord?.pronunciations || [];
  const synonyms = fullWord?.synonyms || [];
  const relatedWords = fullWord?.related_words || [];
  const headwords = [word.chinese, fullWord?.headword?.simplified].filter(Boolean);
  // Systems other than the headword's own; the same reading isn't printed twice.
  const otherReadings = pronunciations.filter(pr => pr.romanization && pr.romanization !== word.phrase);
  const system = pronunciations.find(pr => pr.romanization === word.phrase && pr.romanization_system)?.romanization_system;
  const grammar = [fullWord?.part_of_speech, fullWord?.frequency, fullWord?.register].filter(Boolean).map(x => x.replace(/_/g, " "));

  return (
    <Drawer centre onClose={onClose} className="folio" labelledBy={word.chinese ? `${titleId} ${titleId}-say` : titleId}
      head={<EntryStamp word={word} checkStatus={checkStatus} />}
      tools={<>
        <button type="button" className="icon-btn" onClick={onToggleSave} aria-label={isSaved ? "Remove from saved" : "Save this entry"} aria-pressed={!!isSaved}
          style={isSaved ? { color: "var(--jade)" } : undefined}>
          <Bookmark size={20} fill={isSaved ? "currentColor" : "none"} aria-hidden />
        </button>
        {/* Phones open the share sheet, which has Copy in it; computers copy the link. */}
        <button type="button" className="icon-btn" onClick={handleShare} aria-label="Copy link or send to family" title="Copy link or send to family"><Share2 size={20} aria-hidden /></button>
      </>}
      foot={<>
        <HearItButton wordId={word.wordId} dialect={word.dialect} phrase={word.phrase} hideDisclaimer hideName tag className="btn btn-rule btn-lg" />
        <button type="button" className="btn btn-ink btn-lg" onClick={() => onContribute(word, "pronunciation_audio")}><RecordMicIcon /> Record it</button>
      </>}>
      {/* Characters first, then the romanisation. An entry with no characters
          has its romanisation as the title. */}
      <div className="folio-top">
        <div>
          {word.chinese
            ? <h2 id={titleId} lang="zh-Hant" className="folio-word">{word.chinese}</h2>
            : <h2 id={titleId} className="romanized folio-say">{word.phrase}</h2>}
          {word.chinese && <p id={`${titleId}-say`} className="romanized folio-say">{word.phrase}</p>}
          <p className="folio-quiet">
            {word.phonetic && word.phonetic !== word.phrase && <span className="romanized"><em>/{word.phonetic}/</em></span>}
            <Link href="/how-we-write">{system ? `${romanisationSystemName(system)}: how we spell it` : "How we spell it"}</Link>
          </p>
          {grammar.length > 0 && <p className="folio-grammar">{grammar.join(" · ")}</p>}
        </div>
        {picture && <span className="word-picture"><Image src={picture.src} alt={picture.alt} fill sizes="168px" /></span>}
      </div>

      {definitions ? (
        <ol className={`folio-defs${definitions.length === 1 ? " folio-defs--one" : ""}`}>
          {definitions.map((def, i) => (
            <li key={i}>
              <p className="folio-meaning">{def.english}</p>
              {/* The Mandarin meaning, unless it's the same characters as the word. */}
              {def.mandarin && !headwords.includes(def.mandarin) && <p className="folio-zh" lang="zh-Hans">意思：{def.mandarin}</p>}
              {def.notes && <p className="folio-quiet">{def.notes}</p>}
              {(def.examples || []).map((ex, j) => (
                <p key={j} className="folio-example">
                  {ex.text_source_chars && <><span className="chinese" lang="zh-Hant">{ex.text_source_chars}</span> </>}
                  <span className="romanized">{ex.text_source_lang}</span>
                  {ex.text_target_lang && <> <em>{ex.text_target_lang}</em></>}
                  {(ex.context || ex.formality) && <span className="folio-quiet"> ({[ex.context, ex.formality].filter(Boolean).join(", ").replace(/_/g, " ")})</span>}
                </p>
              ))}
            </li>
          ))}
        </ol>
      ) : <p className="folio-meaning">{word.meaning}</p>}

      {word.sgSpelling?.length > 0 && <p className="folio-line">Often written: {word.sgSpelling.join(", ")}</p>}
      {word.custodianFix && (
        <p className="folio-line" style={{ color: "var(--jade)", fontWeight: 600 }}>
          Corrected by {word.custodianFix.by || "a custodian"} (supersedes the original AI draft)
        </p>
      )}
      {word.isCommunity && word.contributorName && <p className="folio-line">Added by {word.contributorName}</p>}
      {reportStatus && (
        <p className="folio-line" style={{ color: REPORT_STATUS_COLORS[reportStatus.status] || "#7A5718", fontWeight: 600 }}>
          You reported this: {reportStatus.status}
          {reportStatus.status === "rejected" && reportStatus.reviewNote && <em style={{ display: "block", fontWeight: 400 }}>Custodian note: {reportStatus.reviewNote}</em>}
        </p>
      )}

      {showDraft && <DraftNote />}

      {canModerate && fullWord && <QuickFix key={fullWord.id} entry={fullWord} checkStatus={checkStatus} isDraft={showDraft} />}

      {otherReadings.length > 0 && (
        <>
          <h3 className="folio-label">Also said</h3>
          {otherReadings.map((pr, i) => (
            <p key={i} className="folio-line"><span className="romanized">{pr.romanization}</span>{pr.romanization_system && <span className="folio-quiet"> {romanisationSystemName(pr.romanization_system)}</span>}</p>
          ))}
        </>
      )}
      {fullWord?.etymology && <><h3 className="folio-label">Where it comes from</h3><p className="folio-line">{fullWord.etymology}</p></>}
      {fullWord?.notes && <><h3 className="folio-label">Note</h3><p className="folio-line">{fullWord.notes}</p></>}
      {synonyms.length > 0 && <><h3 className="folio-label">Same meaning</h3><p className="folio-line">{synonyms.join(", ")}</p></>}
      {relatedWords.length > 0 && <><h3 className="folio-label">Related words</h3><p className="folio-line">{relatedWords.join(", ")}</p></>}

      <div className="big-chips">
        <VariantChips card variants={word.variants} canModerate={canModerate} onRemove={onRemoveVariant} wordLabel={[word.chinese, word.phrase].filter(Boolean).join(" ")} />
      </div>

      <section aria-labelledby={`${titleId}-help`}>
        <h3 id={`${titleId}-help`} className="folio-label">Say it or use it differently?</h3>
        <p className="folio-line">What you add shows next to this entry and doesn&apos;t replace it.</p>
        <div className="ledger">
          {[
            ["interpretation", "Add a meaning or note"],
            ["usage_example", "Add an example sentence"],
            ["correction", "Suggest an edit"],
            ["error_flag", "Flag a problem"],
          ].map(([type, label]) => (
            <button key={type} type="button" className="ledger-row" onClick={() => onContribute(word, type)}>
              <span className="ledger-main">{label}</span><span className="ledger-go" aria-hidden>→</span>
            </button>
          ))}
          <WordComments wordId={word.wordId} dialect={word.dialect} count={commentCount || 0} />
        </div>
      </section>
      {picture?.by && <p className="folio-photo">Photo: {picture.by}</p>}
    </Drawer>
  );
}
