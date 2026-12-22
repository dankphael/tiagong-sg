'use client';

import { Fragment, useState, useEffect, useMemo, useRef, useId, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search, X, ChevronUp, ChevronDown, Filter, ArrowLeft, ArrowRight,
  Users, Heart, Home, Smile, Plane, Clock, Utensils, Briefcase, MapPin,
  PawPrint, Coffee, Languages, BookOpen, User, CupSoda, Handshake, Hash,
  Waves, Car, Palette, Ruler, Flag, PersonStanding, Package, Sparkles,
  Repeat, MessageCircle, ScrollText, Mic, Bookmark, MoreHorizontal, PenLine, Quote, AlertTriangle, SquareCheck,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { SealChip, ContributeCallout, DraftBadge, RealVoiceBadge, isDraftEntry } from "@/components/ui";
import { dialects } from "@/data/staticData";
import { communityWordId } from "@/lib/wordId";
import ContributionModal from "@/components/ContributionModal";
import WordDetailModal from "@/components/WordDetailModal";
import VariantChips from "@/components/VariantChips";
import HearItButton, { topPronunciation } from "@/components/HearItButton";
import { useCheckMap, isChecked, CheckedBadge } from "@/lib/useCheckStatus";
import { canonicalWordId } from "@/lib/mergedWords";
import { entryForLessonId } from "@/lib/lessonLinks";
import Link from "next/link";
import { formatCount } from "@/lib/wordCount";
import Signboard from "@/components/Signboard";
import EmptyState from "@/components/EmptyState";
import { buildKeys, spellingSearch } from "@/lib/spellingSearch";

const CATEGORY_ICONS = {
  family: Users, body: Heart, daily_life: Home, emotions: Smile, travel: Plane,
  time: Clock, hawker: Utensils, hawker_culture: Utensils, profession: Briefcase,
  place: MapPin, animal: PawPrint, beverage: Coffee, language: Languages,
  other: BookOpen, person: User, drink: CupSoda, politeness: Handshake,
  food: Utensils, numbers: Hash, greetings: Waves, transport: Car, color: Palette,
  size: Ruler, singapore: Flag, verb: PersonStanding, noun: Package,
  adjective: Sparkles, adverb: Repeat, interjection: MessageCircle,
  by_pos: ScrollText,
};

const PAGE_SIZE = 60;
// Phones get a shorter list that grows with "Show more" instead of
// 60-card pages: each card is tall on a narrow screen, and Previous/Next
// at the bottom of a very long page is easy to miss.
const PHONE_BATCH = 15;
const PHONE_QUERY = "(max-width: 768px)";

// True on phone-width screens. Starts false so the server render and the
// first client render agree, then follows the media query.
function useIsPhone() {
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const update = () => setIsPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isPhone;
}

// Secondary contribution actions for a dictionary card, folded into one
// menu so "Hear it" and "Record it" are the obvious next steps. Closes on
// outside click, Escape, or after choosing an item.
// A plain show/hide list of buttons (not role="menu", which promises
// arrow-key navigation that this doesn't have).
function CardMoreMenu({ onPick, onComments, commentCount = 0 }) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  const item = (type, Icon, label, cls) => (
    <button type="button" className={cls} onClick={() => { setOpen(false); onPick(type); }}>
      <Icon size={15} aria-hidden /> {label}
    </button>
  );
  return (
    <div className="card-more" ref={ref}>
      <button type="button" className="card-more-btn" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(o => !o)}>
        <MoreHorizontal size={16} aria-hidden /> More
      </button>
      {open && (
        <div className="card-more-menu" id={listId}>
          <button type="button" onClick={() => { setOpen(false); onComments(); }}>
            <MessageCircle size={15} aria-hidden /> {commentCount > 0 ? `Comments (${commentCount})` : "Comment"}
          </button>
          {item("interpretation", PenLine, "Add your meaning")}
          {item("usage_example", Quote, "Add an example")}
          {item("correction", Repeat, "Suggest an edit")}
          {item("error_flag", AlertTriangle, "Flag a problem", "danger")}
        </div>
      )}
    </div>
  );
}

const RETURN_FORMS = ["correction", "usage_example", "interpretation", "error_flag", "pronunciation_audio"];

export default function DictionaryPage() {
  const router = useRouter();
  const { apiWords, wordsLoading, wordsError, loadDictionary, overlay, currentUser, showToast, bookmarks, toggleBookmark, refreshOverlay, selectedDialect } = useApp();
  useEffect(() => { loadDictionary(); }, [loadDictionary]);
  const [contributionModal, setContributionModal] = useState(null); // { word, type } when composing
  const [wordModal, setWordModal] = useState(null); // flattened phrase object when viewing an entry
  const [commentCounts, setCommentCounts] = useState({});
  const [voteMap, setVoteMap] = useState({}); // { [variantId]: myVote } — bulk-fetched once per page instead of per card
  const [myReports, setMyReports] = useState({}); // { [wordId]: { status, reviewNote } } — latest error_flag per word
  const [searchQuery, setSearchQuery] = useState("");
  const [searchDebouncedQuery, setSearchDebouncedQuery] = useState("");
  const [searchDialects, setSearchDialects] = useState(["hokkien", "cantonese", "teochew", "hakka", "hainanese"]);
  const [searchCategory, setSearchCategory] = useState("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [needsVoiceOnly, setNeedsVoiceOnly] = useState(false);
  const [checkedOnly, setCheckedOnly] = useState(false);
  const checks = useCheckMap();
  const [searchFilterOpen, setSearchFilterOpen] = useState(false);
  const [searchPage, setSearchPage] = useState(1);
  const [searchSort, setSearchSort] = useState("relevance");
  const isPhone = useIsPhone();
  const [phoneVisible, setPhoneVisible] = useState(PHONE_BATCH);

  // /dictionary?q=<word> opens with that search already typed and applied;
  // ?show=needs-voice opens on the words nobody has recorded yet.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("q");
    if (initial) { setSearchQuery(initial); setSearchDebouncedQuery(initial); }
    if (params.get("show") === "needs-voice") setNeedsVoiceOnly(true);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setSearchDebouncedQuery(searchQuery), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => { setSearchPage(1); setPhoneVisible(PHONE_BATCH); }, [searchDebouncedQuery, searchDialects, searchCategory, searchSort, savedOnly, needsVoiceOnly, checkedOnly]);

  // The signed-in caller's own error-flag reports, so a card can show
  // "You reported this — pending/accepted/rejected" rather than the reporter
  // submitting into a void.
  useEffect(() => {
    if (!currentUser) { setMyReports({}); return; }
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    fetch("/api/contributions", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(rows => {
        const map = {};
        for (const row of Array.isArray(rows) ? rows : []) {
          if (row.type !== "error_flag" || !row.word_id) continue;
          const id = canonicalWordId(row.word_id);
          const existing = map[id];
          if (!existing || new Date(row.created_at) > new Date(existing.createdAt)) {
            map[id] = { status: row.status, reviewNote: row.review_note, createdAt: row.created_at };
          }
        }
        setMyReports(map);
      })
      .catch(() => {});
  }, [currentUser?.id]);

  // Build a flat, searchable list across all dialects. The dictionary
  // (public/dictionary.json) is the single source here: the static lesson
  // phrases in src/data/staticData.js stay in lessons, flashcards and games
  // but are no longer mixed into the dictionary. Accepted community
  // new-words are added on top. Every card has a stable wordId (DB uuid, or
  // a synthetic id from src/lib/wordId.js for community words) so comments,
  // reports, edits and recordings can anchor to it.
  const allPhrases = useMemo(() => {
    const result = [];
    for (const word of apiWords) {
      const dialectInfo = dialects.find(d => d.id === word.dialect);
      const cat = word.tags?.[0] || "other";
      result.push({
        wordId: word.id,
        phrase: word.headword?.romanized || "",
        chinese: word.headword?.traditional || "",
        meaning: word.definitions?.[0]?.english || "",
        romanisation: word.headword?.romanized || "",
        dialect: word.dialect,
        dialectName: dialectInfo?.name || word.dialect,
        dialectColor: dialectInfo?.color || "#666",
        dialectIcon: dialectInfo?.icon || "",
        category: cat,
        variants: overlay.variants[word.id] || [],
        verifiedBy: word.verified_by || null,
        frequency: word.frequency || null,
        sgSpelling: Array.isArray(word.headword?.sg_spelling) ? word.headword.sg_spelling.filter(Boolean) : [],
        search: {
          romanisations: [
            word.headword?.romanized,
            ...(word.pronunciations || []).map(pr => pr.romanization || pr.romanized),
            ...(Array.isArray(word.headword?.sg_spelling) ? word.headword.sg_spelling : []),
          ],
          chinese: [word.headword?.traditional, word.headword?.simplified],
          meanings: (word.definitions || []).flatMap(d => [d.english, d.mandarin]),
        },
      });
    }
    for (const nw of overlay.newWords || []) {
      const dialectInfo = dialects.find(d => d.id === nw.dialect);
      const wordId = communityWordId(nw.id);
      result.push({
        wordId,
        phrase: nw.payload?.romanized || "",
        chinese: nw.payload?.traditional || "",
        meaning: nw.payload?.english || "",
        romanisation: nw.payload?.romanized || "",
        dialect: nw.dialect,
        dialectName: dialectInfo?.name || nw.dialect,
        dialectColor: dialectInfo?.color || "#666",
        dialectIcon: dialectInfo?.icon || "",
        category: nw.payload?.partOfSpeech || "other",
        variants: overlay.variants[wordId] || [],
        isCommunity: true,
        contributorName: nw.contributor_name,
        search: {
          romanisations: [nw.payload?.romanized],
          chinese: [nw.payload?.traditional, nw.payload?.simplified],
          meanings: [nw.payload?.english],
        },
      });
    }
    return result;
  }, [apiWords, overlay]);

  // Deep-link support: /dictionary?word=<id> opens that entry's detail modal
  // once the dictionary has loaded — resolves against dictionary entries and
  // community new-words. An old link to a lesson phrase opens its dictionary
  // entry if the two were merged; otherwise it just opens the dictionary.
  useEffect(() => {
    if (allPhrases.length === 0) return;
    const id = new URLSearchParams(window.location.search).get('word');
    if (!id) return;
    const match = allPhrases.find(p => p.wordId === canonicalWordId(id)) || entryForLessonId(id, allPhrases);
    if (!match) return;
    setWordModal(match);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allPhrases.length]);

  // Back from sign-in with ?word=<id>&add=<type>: open that form, once.
  useEffect(() => {
    if (!currentUser || allPhrases.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const type = params.get('add');
    if (!RETURN_FORMS.includes(type)) return;
    const word = allPhrases.find(p => p.wordId === params.get('word'));
    if (!word) return; // community words arrive a little later
    window.history.replaceState(null, '', `?word=${encodeURIComponent(word.wordId)}`);
    setContributionModal({ word, type });
  }, [currentUser, allPhrases]);

  const q = searchDebouncedQuery.toLowerCase().trim();

  // Search keys for every card, built once per dictionary load (see
  // src/lib/spellingSearch.js): any romanisation, Singapore spelling or
  // tone-free typing finds the word.
  const searchIndex = useMemo(
    () => allPhrases.map(entry => ({ entry, keys: buildKeys({ dialect: entry.dialect, ...entry.search }) })),
    [allPhrases],
  );

  const { filteredPhrases, closeIds } = useMemo(() => {
    const inFilters = searchIndex.filter(({ entry: p }) => {
      if (!searchDialects.includes(p.dialect)) return false;
      if (searchCategory !== "all" && p.category !== searchCategory) return false;
      if (savedOnly && !bookmarks[p.wordId]) return false;
      if (needsVoiceOnly && topPronunciation(p.variants)) return false;
      if (checkedOnly && !isChecked(checks[p.wordId])) return false;
      return true;
    });

    let result;
    const close = new Set();
    if (q) {
      // Ranked: exact, starts with, contains, same sounds, then "Close
      // matches" (only when the first levels find fewer than 5).
      const hits = spellingSearch(inFilters, searchDebouncedQuery, { preferredDialect: selectedDialect });
      result = hits.map(h => h.entry);
      for (const h of hits) if (h.close) close.add(h.entry.wordId);
    } else {
      result = inFilters.map(({ entry }) => entry);
    }

    if (searchSort === "a-z") result.sort((a, b) => a.phrase.localeCompare(b.phrase));
    else if (searchSort === "z-a") result.sort((a, b) => b.phrase.localeCompare(a.phrase));
    return { filteredPhrases: result, closeIds: close };
  }, [searchIndex, searchDialects, searchCategory, savedOnly, bookmarks, needsVoiceOnly, checkedOnly, checks, q, searchDebouncedQuery, searchSort, selectedDialect]);

  const totalPages = isPhone ? 1 : Math.ceil(filteredPhrases.length / PAGE_SIZE);
  const start = isPhone ? 0 : (searchPage - 1) * PAGE_SIZE;
  const end = isPhone
    ? Math.min(phoneVisible, filteredPhrases.length)
    : Math.min(start + PAGE_SIZE, filteredPhrases.length);
  const pageResults = filteredPhrases.slice(start, end);
  const pageWordIds = pageResults.map(p => p.wordId).filter(Boolean).join(',');

  useEffect(() => {
    if (!pageWordIds) return;
    fetch(`/api/comments?counts=${pageWordIds}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => setCommentCounts(prev => ({ ...prev, ...data })))
      .catch(() => {});
  }, [pageWordIds]);

  // Bulk-fetch the caller's own votes for every variant on this page in one
  // request — VariantChips would otherwise fire its own request per card
  // (up to PAGE_SIZE requests just to load one page of results).
  const pageVariantIds = pageResults.flatMap(p => (p.variants || []).map(v => v.id)).join(',');
  useEffect(() => {
    if (!pageVariantIds || !currentUser) { setVoteMap({}); return; }
    const token = localStorage.getItem("auth_token");
    if (!token) { setVoteMap({}); return; }
    fetch(`/api/recordings/vote?variantIds=${pageVariantIds}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : {})
      .then(setVoteMap)
      .catch(() => {});
  }, [pageVariantIds, currentUser]);

  function openContribution(word, type) {
    if (!currentUser) {
      // Keep the word. "Record it" goes to the word's own recorder, which
      // works without an account and offers sign-in. Everything else signs
      // in, then comes back to this word with the same form open.
      if (type === "pronunciation_audio" && !word.wordId.startsWith("n_")) {
        router.push(`/record/${encodeURIComponent(word.wordId)}`);
        return;
      }
      showToast("Sign in to contribute", "error");
      router.push("/signin?next=" + encodeURIComponent(`/dictionary?word=${encodeURIComponent(word.wordId)}&add=${type}`));
      return;
    }
    setContributionModal({ word, type });
  }

  function canModerateDialect(dialect) {
    return !!currentUser && (currentUser.accountType === 'admin' || (currentUser.custodianDialects || []).includes(dialect));
  }

  // Custodian/admin takedown of a published community contribution —
  // separate from the community's own up/down votes, which sink and hide a
  // variant on their own (VariantChips.HIDDEN_SCORE_THRESHOLD).
  async function handleRemoveVariant(variant) {
    const token = localStorage.getItem("auth_token");
    try {
      const res = await fetch(`/api/variants/${variant.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error();
      showToast("Removed", "success");
      refreshOverlay();
    } catch {
      showToast("Couldn't remove this contribution", "error");
    }
  }

  // The pop-up shows the current copy of its word. A shared link opens it
  // before the community recordings have loaded; a copy kept from then had
  // no vote or Remove controls, and didn't change after a removal.
  const openWord = useMemo(
    () => wordModal && (allPhrases.find(p => p.wordId === wordModal.wordId) || wordModal),
    [wordModal, allPhrases]
  );

  function openWordModal(word) {
    setWordModal(word);
    if (word.wordId) {
      const q = new URLSearchParams(window.location.search).get('q');
      window.history.replaceState(null, '', `?${q ? `q=${encodeURIComponent(q)}&` : ''}word=${word.wordId}`);
    }
  }

  // Stable, so the modal doesn't reset its focus each time this page renders.
  const closeWordModal = useCallback(() => {
    setWordModal(null);
    // Keep a ?q= search in the address so a reload or share still shows it.
    const q = new URLSearchParams(window.location.search).get('q');
    window.history.replaceState(null, '', q ? `${window.location.pathname}?q=${encodeURIComponent(q)}` : window.location.pathname);
  }, []);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px" }} className="fade-up">

      {/* Page header */}
      <Signboard className="page-signboard dictionary-board" chinese="词典" eyebrow="Dictionary" title="Search all five dialects">
        Hokkien, Cantonese, Teochew, Hakka and Hainanese at once, by English meaning, romanisation or Chinese characters.
        <div className="signboard-actions">
          <Link href="/contribute?type=new_word" className="btn-on-dark">+ Add a new word</Link>
        </div>
      </Signboard>

      {openWord && (
        <WordDetailModal
          word={openWord}
          fullWord={apiWords.find(w => w.id === openWord.wordId) || null}
          onClose={closeWordModal}
          onContribute={openContribution}
          onRemoveVariant={handleRemoveVariant}
          commentCount={commentCounts[openWord.wordId] || 0}
          isSaved={!!bookmarks[openWord.wordId]}
          onToggleSave={() => toggleBookmark(openWord.wordId, openWord.dialect)}
          reportStatus={myReports[openWord.wordId] || null}
        />
      )}

      {contributionModal && (
        <ContributionModal word={contributionModal.word} type={contributionModal.type} onClose={() => setContributionModal(null)} />
      )}

      {/* Search bar */}
      <div style={{ position: "relative", marginBottom: 16 }}>
        <Search size={18} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-faint)", pointerEvents: "none" }} />
        <input
          className="search-input"
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder={isPhone ? "Search a word" : "Search meanings, romanisation, or Chinese characters in any dialect…"}
          aria-label="Search all dialects"
          style={{ width: "100%", padding: "15px 52px 15px 48px", borderRadius: "var(--radius-md)", border: "2px solid var(--color-border)", fontSize: "1rem", fontFamily: "inherit", background: "var(--color-surface)", outline: "none", transition: "border-color 0.2s, box-shadow 0.2s" }}
        />
        {searchQuery && (
          <button onClick={() => { setSearchQuery(""); setSearchDebouncedQuery(""); }}
            aria-label="Clear search"
            style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", width: 44, height: 44, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-secondary)" }}>
            <X size={20} />
          </button>
        )}
      </div>

      {/* What the list needs most, and what's most trusted */}
      <div className="quick-filters" role="group" aria-label="Show only">
        <button type="button" className="filter-chip" aria-pressed={needsVoiceOnly} onClick={() => setNeedsVoiceOnly(v => !v)}>
          <Mic size={16} aria-hidden /> Needs a voice
        </button>
        <button type="button" className="filter-chip" aria-pressed={checkedOnly} onClick={() => setCheckedOnly(v => !v)}>
          <SquareCheck size={16} aria-hidden /> Checked
        </button>
      </div>

      {/* Active filter chips */}
      {(searchDialects.length < 5 || searchCategory !== "all" || searchSort !== "relevance") && (
        <div className="active-filters" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
          <span style={{ fontSize: "0.875rem", color: "#6E5B46", fontWeight: 600 }}>Active:</span>
          {searchDialects.length < 5 && searchDialects.map(id => {
            const info = dialects.find(d => d.id === id);
            return (
              <span key={id} style={{ background: `${info.color}18`, border: `1.5px solid ${info.color}55`, borderRadius: 20, padding: "3px 10px 3px 8px", fontSize: "0.875rem", color: info.color, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 6 }}>
                <SealChip dialect={info} size="sm" /> {info.name}
                <button onClick={() => setSearchDialects(prev => prev.filter(x => x !== id))}
                  aria-label={`Remove ${info.name} filter`}
                  style={{ background: "none", border: "none", cursor: "pointer", color: info.color, fontSize: "0.875rem", padding: "0 0 0 2px", lineHeight: 1 }}>×</button>
              </span>
            );
          })}
          {searchCategory !== "all" && (
            <span style={{ background: "#EFE6D6", border: "1.5px solid #CDB894", borderRadius: 20, padding: "3px 10px 3px 10px", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
              {searchCategory.split(/[_\s]+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ")}
              <button onClick={() => setSearchCategory("all")} aria-label="Remove category filter" style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", padding: 0 }}>×</button>
            </span>
          )}
          {searchSort !== "relevance" && (
            <span style={{ background: "#EFE6D6", border: "1.5px solid #CDB894", borderRadius: 20, padding: "3px 10px 3px 10px", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
              Sort: {searchSort === "a-z" ? "A – Z" : "Z – A"}
              <button onClick={() => setSearchSort("relevance")} aria-label="Remove sorting" style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", padding: 0 }}>×</button>
            </span>
          )}
          <button onClick={() => { setSearchDialects(["hokkien", "cantonese", "teochew", "hakka", "hainanese"]); setSearchCategory("all"); setSearchSort("relevance"); }}
            style={{ background: "none", border: "1.5px solid #E3D7C3", borderRadius: 20, padding: "3px 12px", fontSize: "0.875rem", color: "#6E5B46", cursor: "pointer", fontFamily: "inherit" }}>
            Clear all
          </button>
        </div>
      )}

      {/* Mobile filter toggle */}
      <button onClick={() => setSearchFilterOpen(o => !o)}
        style={{ display: "none", width: "100%", padding: "12px", background: "white", border: "1.5px solid #E3D7C3", borderRadius: 10, marginBottom: 16, fontSize: "0.875rem", fontWeight: 600, color: "#1B1511", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}
        className="search-mobile-toggle">
        <><Filter size={16} /> Filters {searchFilterOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</>
      </button>

      {/* Main layout: sidebar + results */}
      <div className="search-layout">

        {/* ── Filter sidebar ── */}
        <div className={`search-filter-panel${searchFilterOpen ? " open" : " search-filter-hidden"}`}
          style={{ background: "white", borderRadius: 16, padding: "20px", border: "1.5px solid #E3D7C3" }}>
          <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "#1B1511", marginBottom: 18, letterSpacing: 1, textTransform: "uppercase" }}>Filters</div>

          {/* Dialect checkboxes */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "#6E5B46", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.8 }}>Dialect</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <button onClick={() => setSearchDialects(["hokkien", "cantonese", "teochew", "hakka", "hainanese"])}
                  style={{ fontSize: "0.875rem", color: "#A3271F", background: "none", border: "none", cursor: "pointer", padding: "0 6px", minWidth: 44, minHeight: 44, fontFamily: "inherit" }}>All</button>
                <span style={{ color: "#E3D7C3" }}>|</span>
                <button onClick={() => setSearchDialects([])}
                  style={{ fontSize: "0.875rem", color: "#6E5B46", background: "none", border: "none", cursor: "pointer", padding: "0 6px", minWidth: 44, minHeight: 44, fontFamily: "inherit" }}>None</button>
              </div>
              {dialects.map(d => (
                <label key={d.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", borderRadius: 8, cursor: "pointer", background: searchDialects.includes(d.id) ? `${d.color}0d` : "transparent", transition: "background 0.15s" }}>
                  <input
                    type="checkbox"
                    checked={searchDialects.includes(d.id)}
                    onChange={() => setSearchDialects(prev => prev.includes(d.id) ? prev.filter(x => x !== d.id) : [...prev, d.id])}
                    aria-label={`Filter by ${d.name}`}
                    style={{ accentColor: d.color, width: 20, height: 20, cursor: "pointer" }}
                  />
                  <SealChip dialect={d} size="sm" active={searchDialects.includes(d.id)} />
                  <span style={{ fontSize: "0.875rem", color: "var(--color-text)", fontWeight: searchDialects.includes(d.id) ? 600 : 400 }}>{d.name}</span>
                  {!searchDialects.includes(d.id) && <span style={{ fontSize: "0.875rem", color: "#6E5B46", marginLeft: "auto" }}>off</span>}
                </label>
              ))}
            </div>
          </div>

          {/* Category filter */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "#6E5B46", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.8 }}>Category</div>
            {(() => {
              const capitalize = s => s.split(/[_\s]+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
              const apiCats = [...new Set(apiWords.map(w => w.tags?.[0] || "other"))].filter(c => !["greetings", "food", "numbers"].includes(c));
              const allSearchCats = [["all", "All categories"], ["greetings", "Greetings"], ["food", "Food & Drink"], ["numbers", "Numbers"], ...apiCats.map(c => [c, capitalize(c)])];
              return allSearchCats.map(([v, label]) => {
                const CatIcon = CATEGORY_ICONS[v] || Languages;
                return (
                  <button key={v} onClick={() => setSearchCategory(v)}
                    role="radio" aria-checked={searchCategory === v}
                    style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 10px", marginBottom: 4, borderRadius: 8, background: searchCategory === v ? "var(--color-dark)" : "transparent", color: searchCategory === v ? "var(--color-cream)" : "var(--color-text-secondary)", border: searchCategory === v ? "none" : "1.5px solid transparent", fontSize: "0.875rem", fontWeight: searchCategory === v ? 700 : 400, cursor: "pointer", textAlign: "left", fontFamily: "inherit", transition: "all 0.15s" }}>
                    {v !== "all" && <CatIcon size={15} />}
                    {label}
                  </button>
                );
              });
            })()}
          </div>

          {/* Sort */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "#6E5B46", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.8 }}>Sort By</div>
            {[["relevance", "Relevance"], ["a-z", "A – Z"], ["z-a", "Z – A"]].map(([v, label]) => (
              <button key={v} onClick={() => setSearchSort(v)}
                role="radio" aria-checked={searchSort === v}
                style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 10px", marginBottom: 4, borderRadius: 8, background: searchSort === v ? "#1B1511" : "transparent", color: searchSort === v ? "#F4EDE1" : "#5E4F3E", border: searchSort === v ? "none" : "1.5px solid transparent", fontSize: "0.875rem", fontWeight: searchSort === v ? 700 : 400, cursor: "pointer", textAlign: "left", fontFamily: "inherit", transition: "all 0.15s" }}>
                {label}
              </button>
            ))}
          </div>

          {/* Saved */}
          {currentUser && (
            <div>
              <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "#6E5B46", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.8 }}>Saved</div>
              <label style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", borderRadius: 8, cursor: "pointer", background: savedOnly ? "#2F6B5A0d" : "transparent" }}>
                <input type="checkbox" checked={savedOnly} onChange={() => setSavedOnly(v => !v)}
                  aria-label="Show only saved entries"
                  style={{ accentColor: "#2F6B5A", width: 20, height: 20, cursor: "pointer" }} />
                <Bookmark size={15} color="#2F6B5A" fill={savedOnly ? "#2F6B5A" : "none"} />
                <span style={{ fontSize: "0.875rem", color: "var(--color-text)", fontWeight: savedOnly ? 600 : 400 }}>Show saved only</span>
              </label>
            </div>
          )}
        </div>

        {/* ── Results ── */}
        <div>
          <div style={{ marginBottom: 14, fontSize: "0.875rem", color: "#6E5B46", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span>
              {filteredPhrases.length === 0
                ? "Not in the dictionary yet"
                : <><strong style={{ color: "#1B1511" }}>{start + 1}–{end}</strong> of <strong style={{ color: "#1B1511" }}>{formatCount(filteredPhrases.length)}</strong>{filteredPhrases.length === 1 ? " phrase" : " phrases"}</>
              }
              {q && <> for &quot;<em>{q}</em>&quot;</>}
            </span>
            {filteredPhrases.length > 0 && !q && !savedOnly && !needsVoiceOnly && !checkedOnly && searchCategory === "all" && searchDialects.length === 5 && (
              <span className="dictionary-all-hint" style={{ fontSize: "0.875rem", color: "#6E5B46" }}>Showing all · use search or filters to narrow</span>
            )}
          </div>

          {wordsError ? (
            <div style={{ textAlign: "center", padding: "60px 24px", background: "var(--color-surface)", borderRadius: "var(--radius-lg)", border: "1.5px solid var(--color-border)" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16, color: "#A3271F" }}><Search size={48} /></div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", color: "#1B1511", marginBottom: 8 }}>Couldn&apos;t load the dictionary</div>
              <p style={{ color: "#5E4F3E", fontSize: "0.875rem", marginBottom: 20 }}>
                Something went wrong fetching entries — this isn&apos;t about your search, try again.
              </p>
              <button className="btn-hover" onClick={loadDictionary}
                style={{ padding: "10px 24px", background: "#1B1511", color: "#F4EDE1", border: "none", borderRadius: 10, fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Retry
              </button>
            </div>
          ) : wordsLoading && filteredPhrases.length === 0 ? (
            <div className="search-results-grid">
              {[0, 1, 2, 3, 4, 5].map(i => (
                <div key={i} className="shimmer" style={{ height: 180, borderRadius: 14, background: "#EBE1CF" }} />
              ))}
            </div>
          ) : filteredPhrases.length === 0 ? (
            <div style={{ background: "var(--color-surface)", borderRadius: "var(--radius-lg)", border: "1.5px solid var(--color-border)", paddingBottom: 32 }}>
              {checkedOnly ? (
                <EmptyState image="birdcage" title="Nothing checked here yet">
                  A word counts as checked once two dialect speakers agree on it. Turn off &quot;Checked&quot; to see the rest.
                </EmptyState>
              ) : (
                <EmptyState image="birdcage" title="No matches found">
                  Try a different word or broaden your dialect and category filters.
                </EmptyState>
              )}
              <div style={{ fontSize: "0.875rem", color: "#6E5B46" }}>
                Try: <em>&quot;rice&quot;</em>, <em>&quot;hello&quot;</em>, <em>&quot;thank you&quot;</em>, <em>&quot;morning&quot;</em>, <em>&quot;eat&quot;</em>
              </div>
              {searchDialects.length === 0 && (
                <div style={{ marginTop: 16, fontSize: "0.875rem", color: "#A3271F", fontWeight: 600 }}>
                   No dialects selected — check at least one dialect in the filter panel.
                </div>
              )}
              {q && (
                <div style={{ marginTop: 24, maxWidth: 460, marginLeft: "auto", marginRight: "auto", textAlign: "left" }}>
                  <ContributeCallout
                    title="Know this word?"
                    body="It's not in the dictionary yet — add it and it'll be here for the next person."
                    href={`/contribute?type=new_word&q=${encodeURIComponent(q)}`}
                    cta="Add a new word →"
                  />
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="search-results-grid">
                {pageResults.map((p, i) => (
                  <Fragment key={p.wordId}>
                  {closeIds.has(p.wordId) && (i === 0 || !closeIds.has(pageResults[i - 1].wordId)) && (
                    <h3 className="close-matches-heading">Close matches</h3>
                  )}
                  {/* The card isn't a button itself (it held other buttons, which
                      screen readers and keyboards can't use). The word is the
                      "open details" button, stretched over the card by
                      .card-open::after, so a tap anywhere still opens it; the
                      other controls sit above that layer (.card-layer). */}
                  <div className="result-card btn-hover"
                    style={{ background: "white", borderRadius: 14, padding: "16px", border: "1.5px solid #E3D7C3", cursor: "pointer", transition: "all 0.2s", position: "relative" }}>
                    <button type="button" className="card-layer" onClick={() => toggleBookmark(p.wordId, p.dialect)}
                      aria-label={bookmarks[p.wordId] ? `Remove ${p.phrase} from saved` : `Save ${p.phrase}`}
                      aria-pressed={!!bookmarks[p.wordId]}
                      style={{ position: "absolute", top: 2, right: 2, width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer", color: bookmarks[p.wordId] ? "#2F6B5A" : "var(--color-text-muted)", padding: 0 }}>
                      <Bookmark size={20} fill={bookmarks[p.wordId] ? "#2F6B5A" : "none"} />
                    </button>
                    <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap", paddingRight: 40 }}>
                      <span style={{ background: `${p.dialectColor}16`, border: `1.5px solid ${p.dialectColor}50`, borderRadius: 20, padding: "3px 10px", fontSize: "0.875rem", color: p.dialectColor, fontWeight: 700, letterSpacing: 0.3 }}>
                        {p.dialectName}
                      </span>
                      <span style={{ background: "#EFE6D6", borderRadius: 20, padding: "3px 10px", fontSize: "0.875rem", color: "#6E5B46" }}>
                        {p.category}
                      </span>
                      {p.isCommunity && (
                        <span style={{ background: "#EAFAF1", border: "1.5px solid #2F6B5A50", borderRadius: 20, padding: "3px 10px", fontSize: "0.875rem", color: "#2F6B5A", fontWeight: 700 }}>
                          Community
                        </span>
                      )}
                      {topPronunciation(p.variants) && <RealVoiceBadge />}
                      {checks[p.wordId] ? <CheckedBadge status={checks[p.wordId]} /> : isDraftEntry(p) && <DraftBadge />}
                    </div>
                    <h3 className="romanized" style={{ fontSize: "1.375rem", fontWeight: 700, color: "#1B1511", marginBottom: 2 }}>
                      <button type="button" className="card-open" onClick={() => openWordModal(p)}>
                        {p.phrase}<span className="sr-only">, {p.dialectName}: view details</span>
                      </button>
                    </h3>
                    {p.sgSpelling?.length > 0 && (
                      <div className="often-written">Often written: {p.sgSpelling.join(", ")}</div>
                    )}
                    <div lang="zh" style={{ fontFamily: "var(--font-chinese)", fontSize: "1.0625rem", color: "#5E4F3E", marginBottom: 6 }}>
                      {p.chinese}
                    </div>
                    <div style={{ fontSize: "0.875rem", color: "#2F6B5A", fontWeight: 600, marginBottom: 3 }}>
                      {p.meaning}
                    </div>
                    <div className="result-romanized" style={{ marginBottom: 10 }}>
                      /{p.romanisation}/
                    </div>
                    {p.isCommunity && p.contributorName && (
                      <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: 10 }}>Contributed by {p.contributorName}</div>
                    )}
                    {myReports[p.wordId] && (
                      <div style={{ fontSize: "0.875rem", color: myReports[p.wordId].status === "rejected" ? "#A3271F" : myReports[p.wordId].status === "accepted" ? "#2F6B5A" : "#7A5718", marginBottom: 10, fontWeight: 600 }}>
                        You reported this — {myReports[p.wordId].status}
                      </div>
                    )}
                    <div className="card-layer">
                      <VariantChips variants={p.variants} canModerate={canModerateDialect(p.dialect)} onRemove={handleRemoveVariant} voteMap={voteMap} wordLabel={[p.chinese, p.phrase].filter(Boolean).join(" ")} />
                    </div>
                    <div className="card-actions card-layer">
                      <HearItButton wordId={p.wordId} dialect={p.dialect} phrase={p.phrase} label="Hear it" hideDisclaimer hideName
                        style={{ fontSize: "0.9375rem", padding: "0 4px", minHeight: 48 }} />
                      <button type="button" className="card-action-primary" onClick={() => openContribution(p, "pronunciation_audio")}>
                        <Mic size={16} aria-hidden /> Record it
                      </button>
                      {/* Comments open in the word's detail view, which has the
                          full thread, so each card keeps two visible actions. */}
                      <CardMoreMenu onPick={type => openContribution(p, type)} onComments={() => openWordModal(p)} commentCount={commentCounts[p.wordId] || 0} />
                    </div>
                  </div>
                  </Fragment>
                ))}
              </div>
              {isPhone && end < filteredPhrases.length && (
                <div style={{ display: "flex", justifyContent: "center", marginTop: 24 }}>
                  <button type="button" onClick={() => setPhoneVisible(n => n + PHONE_BATCH)}
                    style={{ padding: "12px 24px", minHeight: 48, width: "100%", maxWidth: 360, borderRadius: 10, border: "1.5px solid #E3D7C3", background: "white", color: "#1B1511", fontWeight: 600, fontSize: "0.9375rem", cursor: "pointer", fontFamily: "inherit" }}>
                    Show more ({filteredPhrases.length - end} left)
                  </button>
                </div>
              )}
              {totalPages > 1 && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 24 }}>
                  <button onClick={() => { setSearchPage(p => p - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    disabled={searchPage === 1}
                    style={{ padding: "9px 20px", minHeight: 44, display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 10, border: "1.5px solid #E3D7C3", background: searchPage === 1 ? "#EFE6D6" : "white", color: searchPage === 1 ? "var(--color-text-muted)" : "#1B1511", fontWeight: 600, fontSize: "0.875rem", cursor: searchPage === 1 ? "default" : "pointer", fontFamily: "inherit" }}>
                    <ArrowLeft size={15} /> Previous
                  </button>
                  <span style={{ fontSize: "0.875rem", color: "#5E4F3E" }}>
                    Page <strong>{searchPage}</strong> of <strong>{totalPages}</strong>
                  </span>
                  <button onClick={() => { setSearchPage(p => p + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    disabled={searchPage === totalPages}
                    style={{ padding: "9px 20px", minHeight: 44, display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 10, border: "1.5px solid #E3D7C3", background: searchPage === totalPages ? "#EFE6D6" : "white", color: searchPage === totalPages ? "var(--color-text-muted)" : "#1B1511", fontWeight: 600, fontSize: "0.875rem", cursor: searchPage === totalPages ? "default" : "pointer", fontFamily: "inherit" }}>
                    Next <ArrowRight size={15} />
                  </button>
                </div>
              )}
              {/* On phones the board above is just its title, so its button is here. */}
              <Link href="/contribute?type=new_word" className="btn-secondary dictionary-add-phone">+ Add a new word</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
