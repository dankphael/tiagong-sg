'use client';

import { Fragment, useState, useEffect, useMemo, useRef, useId, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search, X, Filter, ArrowLeft, ArrowRight, Repeat, MessageCircle, Mic, Bookmark, MoreHorizontal, PenLine, Quote,
  AlertTriangle, SquareCheck,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { ContributeCallout, DraftBadge, RealVoiceBadge, isDraftEntry } from "@/components/ui";
import { dialects } from "@/data/staticData";
import { communityWordId } from "@/lib/wordId";
import ContributionModal from "@/components/ContributionModal";
import WordDetailModal from "@/components/WordDetailModal";
import VariantChips from "@/components/VariantChips";
import { ALL_DIALECTS, SORTS, categoryName, FilterFields, FilterSheet } from "@/components/DictionaryFilters";
import { HearAudioIcon, RecordMicIcon } from "@/components/icons";
import { guestRecordingOn } from "@/lib/guestRecording";
import HearItButton, { topPronunciation } from "@/components/HearItButton";
import { useCheckMap, isChecked, CheckedBadge } from "@/lib/useCheckStatus";
import { canonicalWordId } from "@/lib/mergedWords";
import { entryForLessonId } from "@/lib/lessonLinks";
import Link from "next/link";
import { formatCount } from "@/lib/wordCount";
import Masthead from "@/components/Masthead";
import EmptyState from "@/components/EmptyState";
import { buildKeys, spellingSearch } from "@/lib/spellingSearch";

const PAGE_SIZE = 60;
// Phones get a shorter list that grows with "Show more" instead of
// 60-card pages: each card is tall on a narrow screen, and Previous/Next
// at the bottom of a very long page is easy to miss.
const PHONE_BATCH = 15;
const PHONE_QUERY = "(max-width: 767px)";
const NARROW_QUERY = "(max-width: 639px)"; // the short search hint

// What the chips under the search box show. The word after ?audio= is kept
// in the address, so a filtered list can be shared.
const SHOW = [
  ["all", "All", null],
  ["needs-voice", "Needs a voice", Mic],
  ["real-voice", "Real voice recorded", HearAudioIcon],
  ["checked", "Checked", SquareCheck],
];
const NO_FILTERS = { dialects: ALL_DIALECTS, category: "all", sort: "relevance", saved: false };

// The list's settings, to and from the address.
function readAddress() {
  const params = new URLSearchParams(window.location.search);
  const dialect = params.get("dialect");
  const audio = params.get("audio") || (params.get("show") === "needs-voice" ? "needs-voice" : "all");
  return {
    q: params.get("q") || "",
    show: SHOW.some(([id]) => id === audio) ? audio : "all",
    page: Math.max(1, parseInt(params.get("page"), 10) || 1),
    filters: {
      dialects: dialect ? ALL_DIALECTS.filter(id => dialect.split(",").includes(id)) : ALL_DIALECTS,
      category: params.get("cat") || "all",
      sort: SORTS.some(([id]) => id === params.get("sort")) ? params.get("sort") : "relevance",
      saved: false,
    },
  };
}
// Changes only the named parts; ?word= and the rest stay as they are.
function writeAddress(changes) {
  const params = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(changes)) if (v) params.set(k, v); else params.delete(k);
  const search = params.toString().replace(/%2C/g, ",");
  const next = window.location.pathname + (search ? `?${search}` : "");
  if (next !== window.location.pathname + window.location.search) window.history.replaceState(null, "", next);
}

// True while the screen matches. Starts false so the server render and the
// first client render agree, then follows the media query.
function useMedia(query) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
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
      <button type="button" className="btn-card card-more-btn" aria-label="More actions" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(o => !o)}>
        <MoreHorizontal size={20} aria-hidden />
      </button>
      {open && (
        <div className="card-more-menu" id={listId}>
          <button type="button" onClick={() => { setOpen(false); onComments(); }}>
            <MessageCircle size={15} aria-hidden /> {commentCount > 0 ? `Comments (${commentCount})` : "Comment"}
          </button>
          {item("interpretation", PenLine, "Add a meaning or note")}
          {item("usage_example", Quote, "Add an example sentence")}
          {item("correction", Repeat, "Suggest an edit")}
          {item("error_flag", AlertTriangle, "Flag a problem", "danger")}
        </div>
      )}
    </div>
  );
}

function ActiveChip({ label, color = "var(--color-text-secondary)", onRemove }) {
  return (
    <button type="button" className="active-chip" style={{ color }} onClick={onRemove} aria-label={`Remove filter: ${label}`}>
      {label} <X size={16} aria-hidden />
    </button>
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
  const [filters, setFilters] = useState(NO_FILTERS);
  const { dialects: searchDialects, category: searchCategory, sort: searchSort, saved: savedOnly } = filters;
  const [show, setShow] = useState("all"); // one of SHOW
  const checks = useCheckMap();
  const [searchFilterOpen, setSearchFilterOpen] = useState(false);
  const [searchPage, setSearchPage] = useState(1);
  const isPhone = useMedia(PHONE_QUERY);
  const isNarrow = useMedia(NARROW_QUERY);
  const [phoneVisible, setPhoneVisible] = useState(PHONE_BATCH);

  // Opens the way the address says: ?q=, dialect=, cat=, audio=, sort=, page=
  // (?show=needs-voice, in older links, is audio=needs-voice). Read after
  // mount, so the page itself stays static.
  const [addressRead, setAddressRead] = useState(false);
  const firstPage = useRef(1);
  useEffect(() => {
    const a = readAddress();
    setSearchQuery(a.q); setSearchDebouncedQuery(a.q);
    setFilters(a.filters); setShow(a.show);
    firstPage.current = a.page;
    setAddressRead(true);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setSearchDebouncedQuery(searchQuery), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // A changed list starts from its first page (the first one, from ?page=).
  useEffect(() => {
    if (!addressRead) return;
    setSearchPage(firstPage.current); setPhoneVisible(PHONE_BATCH);
    firstPage.current = 1;
  }, [addressRead, searchDebouncedQuery, filters, show]);

  // ...and the address follows, so a reload or a shared link shows the same
  // list. Not "saved", which is personal, or the page on phones, which have none.
  useEffect(() => {
    if (!addressRead) return;
    writeAddress({
      q: searchDebouncedQuery.trim(),
      dialect: searchDialects.length === ALL_DIALECTS.length ? "" : searchDialects.join(",") || "none",
      cat: searchCategory === "all" ? "" : searchCategory,
      audio: show === "all" ? "" : show,
      show: "",
      sort: searchSort === "relevance" ? "" : searchSort,
      page: isPhone || searchPage === 1 ? "" : String(searchPage),
    });
  }, [addressRead, searchDebouncedQuery, searchDialects, searchCategory, searchSort, show, searchPage, isPhone]);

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
        phonetic: (word.pronunciations?.[0]?.ipa || "").replace(/^[[/]|[\]/]$/g, ""),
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

  // Back from sign-in with ?word=<id>&add=<type> (or &action=record): open
  // that form, once.
  useEffect(() => {
    if (!currentUser || allPhrases.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const type = params.get('action') === 'record' ? 'pronunciation_audio' : params.get('add');
    if (!RETURN_FORMS.includes(type)) return;
    const word = allPhrases.find(p => p.wordId === params.get('word'));
    if (!word) return; // community words arrive a little later
    writeAddress({ add: '', action: '' });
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
      if (show === "needs-voice" && topPronunciation(p.variants)) return false;
      if (show === "real-voice" && !topPronunciation(p.variants)) return false;
      if (show === "checked" && !isChecked(checks[p.wordId])) return false;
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
  }, [searchIndex, searchDialects, searchCategory, savedOnly, bookmarks, show, checks, q, searchDebouncedQuery, searchSort, selectedDialect]);

  // The categories the dictionary really has, most familiar first.
  const categories = useMemo(() => {
    const found = [...new Set(allPhrases.map(p => p.category))];
    const first = ["greetings", "food", "numbers"].filter(c => found.includes(c));
    return [...first, ...found.filter(c => !first.includes(c))];
  }, [allPhrases]);
  const filterCount = (searchDialects.length < ALL_DIALECTS.length) + (searchCategory !== "all") + (searchSort !== "relevance") + savedOnly;
  const resetFilters = () => setFilters(NO_FILTERS);
  const closeFilters = useCallback(() => setSearchFilterOpen(false), []);
  const filterFields = <FilterFields filters={filters} setFilters={setFilters} categories={categories} signedIn={!!currentUser} />;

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
      // Keep the word: after signing in they come back to it with the same
      // form open. If recording without an account is switched on, "Record
      // it" goes to the word's own recorder instead.
      const recording = type === "pronunciation_audio";
      if (recording && guestRecordingOn() && !word.wordId.startsWith("n_")) {
        router.push(`/record/${encodeURIComponent(word.wordId)}`);
        return;
      }
      router.push("/signin?next=" + encodeURIComponent(`/dictionary?word=${encodeURIComponent(word.wordId)}&${recording ? "action=record" : `add=${type}`}`));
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
    if (word.wordId) writeAddress({ word: word.wordId });
  }

  // Stable, so the modal doesn't reset its focus each time this page renders.
  const closeWordModal = useCallback(() => {
    setWordModal(null);
    writeAddress({ word: '' }); // the search and filters stay
  }, []);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 20px 32px" }} className="dictionary-page">

      {/* Page header */}
      <Masthead title="Dictionary" chinese="词典">
        <span className="dictionary-board-sub">Search Hokkien, Cantonese, Teochew, Hakka and Hainanese at once.</span>
        <Link href="/contribute?type=new_word" className="btn-on-dark dictionary-board-add">+ Add a new word</Link>
      </Masthead>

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
          placeholder={isNarrow ? "Search English, Hanzi, or romanisation…" : "Search English meanings, Chinese characters (你好), or romanisation…"}
          aria-label="Search all dialects"
          style={{ width: "100%", padding: searchQuery ? "15px 52px 15px 44px" : "15px 12px 15px 44px", borderRadius: "var(--radius-sharp)", border: "2px solid var(--color-border)", fontSize: "1rem", fontFamily: "inherit", background: "var(--color-surface)", transition: "border-color 0.2s, box-shadow 0.2s" }}
        />
        {searchQuery && (
          <button type="button" className="search-clear" aria-label="Clear search" onClick={() => { setSearchQuery(""); setSearchDebouncedQuery(""); }}>
            <span><X size={18} aria-hidden /></span>
          </button>
        )}
      </div>

      {/* What the list needs most, and what's most trusted */}
      <div className="quick-filters" role="group" aria-label="Show">
        {SHOW.map(([id, label, Icon]) => (
          <button key={id} type="button" className="filter-chip" aria-pressed={show === id} onClick={() => setShow(id)}>
            {Icon && <Icon size={16} aria-hidden />} {label}{id === "all" && allPhrases.length > 0 && ` (${formatCount(allPhrases.length)})`}
          </button>
        ))}
      </div>

      {/* Phones: the filters open in a sheet */}
      <button type="button" className="btn-secondary search-mobile-toggle" aria-haspopup="dialog" aria-expanded={searchFilterOpen} aria-controls="dictionary-filters"
        onClick={() => setSearchFilterOpen(true)}>
        <Filter size={18} aria-hidden /> Filters{filterCount > 0 && ` (${filterCount})`}
      </button>
      {searchFilterOpen && (
        <FilterSheet onClose={closeFilters} onReset={resetFilters} count={formatCount(filteredPhrases.length)}>{filterFields}</FilterSheet>
      )}

      {/* What's switched on, each with its own × */}
      {filterCount > 0 && (
        <div className="active-filters">
          {searchDialects.length < ALL_DIALECTS.length && searchDialects.map(id => {
            const info = dialects.find(d => d.id === id);
            return <ActiveChip key={id} label={info.name} color={info.color} onRemove={() => setFilters(f => ({ ...f, dialects: f.dialects.filter(x => x !== id) }))} />;
          })}
          {searchDialects.length === 0 && <ActiveChip label="No dialects" onRemove={() => setFilters(f => ({ ...f, dialects: ALL_DIALECTS }))} />}
          {searchCategory !== "all" && <ActiveChip label={categoryName(searchCategory)} onRemove={() => setFilters(f => ({ ...f, category: "all" }))} />}
          {searchSort !== "relevance" && <ActiveChip label={`Sort: ${SORTS.find(([id]) => id === searchSort)[1]}`} onRemove={() => setFilters(f => ({ ...f, sort: "relevance" }))} />}
          {savedOnly && <ActiveChip label="Saved" onRemove={() => setFilters(f => ({ ...f, saved: false }))} />}
          <button type="button" className="filter-text-btn" onClick={resetFilters}>Clear all</button>
        </div>
      )}

      {/* Main layout: sidebar + results */}
      <div className="search-layout">

        {/* ── Filter sidebar (computers) ── */}
        <div className="search-filter-panel" role="region" aria-label="Filters">{isPhone ? null : filterFields}</div>

        {/* ── Results ── */}
        <div>
          <div className="results-count" role="status">
            <span>
              {filteredPhrases.length === 0
                ? "Not in the dictionary yet"
                : <><strong style={{ color: "#1B1511" }}>{start + 1}–{end}</strong> of <strong style={{ color: "#1B1511" }}>{formatCount(filteredPhrases.length)}</strong>{filteredPhrases.length === 1 ? " phrase" : " phrases"}</>
              }
              {q && <> for &quot;<em>{q}</em>&quot;</>}
            </span>
            {filteredPhrases.length > 0 && !q && show === "all" && filterCount === 0 && (
              <span>Showing all<span className="dictionary-all-hint"> · use search or filters to narrow</span></span>
            )}
          </div>

          {wordsError ? (
            <div style={{ textAlign: "center", padding: "60px 24px", background: "var(--color-surface)", borderRadius: "var(--radius-sharp)", border: "1.5px solid var(--color-border)" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16, color: "#A3271F" }}><Search size={48} /></div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", color: "#1B1511", marginBottom: 8 }}>Couldn&apos;t load the dictionary</div>
              <p style={{ color: "#5E4F3E", fontSize: "0.875rem", marginBottom: 20 }}>
                Something went wrong fetching entries — this isn&apos;t about your search, try again.
              </p>
              <button className="btn-hover" onClick={loadDictionary}
                style={{ padding: "10px 24px", background: "#1B1511", color: "#F4EDE1", border: "none", borderRadius: "var(--radius-sharp)", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Retry
              </button>
            </div>
          ) : wordsLoading && filteredPhrases.length === 0 ? (
            <div className="search-results-grid">
              {[0, 1, 2, 3, 4, 5].map(i => (
                <div key={i} className="shimmer" style={{ height: 180, borderRadius: "var(--radius-sharp)", background: "#EBE1CF" }} />
              ))}
            </div>
          ) : filteredPhrases.length === 0 ? (
            <div style={{ background: "var(--color-surface)", borderRadius: "var(--radius-sharp)", border: "1.5px solid var(--color-border)", paddingBottom: 32 }}>
              {show === "checked" ? (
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
                  <article className="dict-card">
                    <div className="dict-card-top">
                      <div className="dict-card-chips">
                        <span className="tag" style={{ color: p.dialectColor, background: `${p.dialectColor}16`, borderColor: `${p.dialectColor}50` }}>{p.dialectName}</span>
                        <span className="tag">{categoryName(p.category)}</span>
                        {p.isCommunity && <span className="tag tag--jade">Community</span>}
                        {/* Two facts, two labels: a recorded word can still be an unchecked draft. */}
                        {topPronunciation(p.variants) && <RealVoiceBadge />}
                        {checks[p.wordId] ? <CheckedBadge status={checks[p.wordId]} /> : isDraftEntry(p) && <DraftBadge />}
                      </div>
                      <button type="button" className="dict-card-save card-layer" onClick={() => toggleBookmark(p.wordId, p.dialect)}
                        aria-label={`Save this entry: ${p.phrase}`} aria-pressed={!!bookmarks[p.wordId]}>
                        <Bookmark size={20} fill={bookmarks[p.wordId] ? "currentColor" : "none"} aria-hidden />
                      </button>
                    </div>
                    {/* Characters first, then the romanisation beside them. An entry
                        with no characters has its romanisation as the title. */}
                    <h3 className="dict-card-title">
                      <button type="button" className="card-open" onClick={() => openWordModal(p)}>
                        <span className="dict-card-word">
                          {p.chinese && <span lang="zh-Hant" className="dict-card-hanzi">{p.chinese}</span>}
                          <span className="romanized dict-card-roman">{p.phrase}</span>
                        </span>
                        <span className="dict-card-meaning">{p.meaning}</span>
                        {p.phonetic && p.phonetic !== p.phrase && <span className="romanized dict-card-phonetic">/{p.phonetic}/</span>}
                        <span className="sr-only">{p.dialectName}: view details</span>
                      </button>
                    </h3>
                    {p.sgSpelling?.length > 0 && (
                      <div className="often-written">Often written: {p.sgSpelling.join(", ")}</div>
                    )}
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
                    {/* Everything else is in the ••• menu, so the row never wraps. */}
                    <div className="dict-card-actions card-layer">
                      <HearItButton wordId={p.wordId} dialect={p.dialect} phrase={p.phrase} label="Hear it" hideDisclaimer hideName className="btn-card" />
                      <button type="button" className="btn-card btn-card-primary" onClick={() => openContribution(p, "pronunciation_audio")}>
                        <RecordMicIcon size={18} /> Record it
                      </button>
                      <CardMoreMenu onPick={type => openContribution(p, type)} onComments={() => openWordModal(p)} commentCount={commentCounts[p.wordId] || 0} />
                    </div>
                  </article>
                  </Fragment>
                ))}
              </div>
              {isPhone && end < filteredPhrases.length && (
                <div style={{ display: "flex", justifyContent: "center", marginTop: 24 }}>
                  <button type="button" onClick={() => setPhoneVisible(n => n + PHONE_BATCH)}
                    style={{ padding: "12px 24px", minHeight: 48, width: "100%", maxWidth: 360, borderRadius: "var(--radius-sharp)", border: "1.5px solid #E3D7C3", background: "var(--folio)", color: "#1B1511", fontWeight: 600, fontSize: "0.9375rem", cursor: "pointer", fontFamily: "inherit" }}>
                    Show more ({filteredPhrases.length - end} left)
                  </button>
                </div>
              )}
              {totalPages > 1 && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 24 }}>
                  <button onClick={() => { setSearchPage(p => p - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    disabled={searchPage === 1}
                    style={{ padding: "9px 20px", minHeight: 44, display: "inline-flex", alignItems: "center", gap: 6, borderRadius: "var(--radius-sharp)", border: "1.5px solid #E3D7C3", background: searchPage === 1 ? "#EFE6D6" : "white", color: searchPage === 1 ? "var(--color-text-muted)" : "#1B1511", fontWeight: 600, fontSize: "0.875rem", cursor: searchPage === 1 ? "default" : "pointer", fontFamily: "inherit" }}>
                    <ArrowLeft size={15} /> Previous
                  </button>
                  <span style={{ fontSize: "0.875rem", color: "#5E4F3E" }}>
                    Page <strong>{searchPage}</strong> of <strong>{totalPages}</strong>
                  </span>
                  <button onClick={() => { setSearchPage(p => p + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    disabled={searchPage === totalPages}
                    style={{ padding: "9px 20px", minHeight: 44, display: "inline-flex", alignItems: "center", gap: 6, borderRadius: "var(--radius-sharp)", border: "1.5px solid #E3D7C3", background: searchPage === totalPages ? "#EFE6D6" : "white", color: searchPage === totalPages ? "var(--color-text-muted)" : "#1B1511", fontWeight: 600, fontSize: "0.875rem", cursor: searchPage === totalPages ? "default" : "pointer", fontFamily: "inherit" }}>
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
