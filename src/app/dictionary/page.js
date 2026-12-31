'use client';

import { Fragment, useState, useEffect, useMemo, useRef, useId, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search, X, Filter, ArrowLeft, ArrowRight, Repeat, MessageCircle, Bookmark, MoreHorizontal, PenLine, Quote, AlertTriangle,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import { communityWordId } from "@/lib/wordId";
import ContributionModal from "@/components/ContributionModal";
import WordDetailModal from "@/components/WordDetailModal";
import { EntryTags } from "@/components/EntryStamp";
import WordPicture from "@/components/WordPicture";
import { wordPicture } from "@/lib/wordPictures.mjs";
import { mixFirstPage } from "@/lib/firstPage.mjs";
import { ALL_DIALECTS, SORTS, categoryName, FilterFields, FilterSheet } from "@/components/DictionaryFilters";
import { RecordMicIcon } from "@/components/icons";
import { guestRecordingOn } from "@/lib/guestRecording";
import HearItButton from "@/components/HearItButton";
import { passesVoiceFilter } from "@/lib/topVoice";
import { useCheckMap, isChecked } from "@/lib/useCheckStatus";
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

// The tabs beside the search box. The word after ?audio= is kept in the
// address, so a filtered list can be shared.
const SHOW = [
  ["all", "All"],
  ["needs-voice", "Needs a voice"],
  ["real-voice", "Real voices"],
  ["checked", "Checked"],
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
// `push` adds a step to the history, so Back undoes the change.
function writeAddress(changes, push = false) {
  const params = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(changes)) if (v) params.set(k, v); else params.delete(k);
  const search = params.toString().replace(/%2C/g, ",");
  const next = window.location.pathname + (search ? `?${search}` : "");
  if (next !== window.location.pathname + window.location.search) window.history[push ? "pushState" : "replaceState"](null, "", next);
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
      <button type="button" className="entry-tool card-more-btn" aria-label="More actions" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(o => !o)}>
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

// Meanings, examples and notes members added; recordings are in the stamp.
const memberNotes = p => (p.variants || []).filter(v => v.variant_type !== "pronunciation").length;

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
        custodianFix: word.custodianFix || null,
        verifiedBy: word.verified_by || null,
        frequency: word.frequency || null,
        phonetic: (word.pronunciations?.[0]?.ipa || "").replace(/^[[/]|[\]/]$/g, ""),
        sgSpelling: Array.isArray(word.headword?.sg_spelling) ? word.headword.sg_spelling.filter(Boolean) : [],
        search: {
          romanisations: [
            word.headword?.romanized,
            word.custodianFix?.original?.romanized,
            ...(word.pronunciations || []).map(pr => pr.romanization || pr.romanized),
            ...(Array.isArray(word.headword?.sg_spelling) ? word.headword.sg_spelling : []),
          ],
          chinese: [word.headword?.traditional, word.custodianFix?.original?.traditional, word.headword?.simplified],
          meanings: [
            ...(word.definitions || []).flatMap(d => [d.english, d.mandarin]),
            word.custodianFix?.original?.english,
          ],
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
        photoId: nw.payload?.photoId || null,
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
      if (!passesVoiceFilter(show, p.variants)) return false;
      if (show === "checked" && !isChecked(checks[p.wordId]) && !p.custodianFix) return false;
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
      const untouched = searchDialects.length === ALL_DIALECTS.length && searchCategory === "all" && !savedOnly && show === "all" && searchSort === "relevance";
      if (untouched) result = mixFirstPage(result);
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

  // Opening a word adds a step to the history, so the phone's Back button
  // closes it again instead of leaving the dictionary.
  const openedHere = useRef(false);
  function openWordModal(word) {
    setWordModal(word);
    if (!word.wordId) return;
    writeAddress({ word: word.wordId }, true);
    openedHere.current = true;
  }
  const phrasesRef = useRef(allPhrases);
  useEffect(() => { phrasesRef.current = allPhrases; }, [allPhrases]);
  useEffect(() => {
    const onPop = () => {
      const id = new URLSearchParams(window.location.search).get("word");
      openedHere.current = !!id;
      setWordModal(id ? phrasesRef.current.find(p => p.wordId === id) || null : null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Stable, so the modal doesn't reset its focus each time this page renders.
  const closeWordModal = useCallback(() => {
    setWordModal(null);
    // The search and filters stay either way.
    if (openedHere.current) { openedHere.current = false; window.history.back(); }
    else writeAddress({ word: '' });
  }, []);

  // The page as built, before the address is read, is still opening too: it must
  // not say "Not in the dictionary yet".
  const opening = wordsLoading || !addressRead;

  return (
    <div className="dictionary-page">

      <Masthead className="masthead--tight" title="Dictionary" chinese="词典"
        action={<Link href="/contribute?type=new_word" className="btn-text-rule">+ Submit a word →</Link>}>
        Hokkien, Cantonese, Teochew, Hakka and Hainanese, side by side.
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

      <div className="dictionary-find">
        <div className="search-line">
          <Search size={20} aria-hidden />
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search meaning, romanisation, or 汉字…" aria-label="Search all dialects" />
          {searchQuery && (
            <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => { setSearchQuery(""); setSearchDebouncedQuery(""); }}>
              <X size={22} aria-hidden />
            </button>
          )}
        </div>
        {/* What the list needs most, and what's most trusted */}
        <div className="tabs" role="group" aria-label="Show">
          {SHOW.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={show === id} onClick={() => setShow(id)}>{label}</button>
          ))}
        </div>
      </div>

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
                ? (opening ? "Opening the dictionary…" : "Not in the dictionary yet")
                : <><strong>{start + 1}–{end}</strong> of <strong>{formatCount(filteredPhrases.length)}</strong>{filteredPhrases.length === 1 ? " phrase" : " phrases"}</>
              }
              {q && <> for &quot;<em>{q}</em>&quot;</>}
            </span>
            {/* Phones: the filters open in a sheet */}
            <button type="button" className="btn-text-rule search-mobile-toggle" aria-haspopup="dialog" aria-expanded={searchFilterOpen} aria-controls="dictionary-filters"
              onClick={() => setSearchFilterOpen(true)}>
              <Filter size={18} aria-hidden /> Filters{filterCount > 0 && ` (${filterCount})`}
            </button>
          </div>

          {wordsError ? (
            <div className="dictionary-empty">
              <h2>Couldn&apos;t load the dictionary</h2>
              <p>Something went wrong fetching entries. It isn&apos;t about your search.</p>
              <button type="button" className="btn btn-ink" onClick={loadDictionary}>Try again</button>
            </div>
          ) : opening && filteredPhrases.length === 0 ? (
            <div className="entries" aria-hidden />
          ) : filteredPhrases.length === 0 ? (
            <div className="dictionary-empty">
              {show === "checked" ? (
                <EmptyState image="birdcage" title="Nothing checked here yet">
                  A word counts as checked once two dialect speakers agree on it. Choose &quot;All&quot; to see the rest.
                </EmptyState>
              ) : (
                <EmptyState image="birdcage" title="No matches found">
                  Try a different word or broaden your dialect and category filters.
                </EmptyState>
              )}
              <p>Try: <em>rice</em>, <em>hello</em>, <em>thank you</em>, <em>morning</em>, <em>eat</em></p>
              {searchDialects.length === 0 && <p><strong>No dialects are chosen. Choose at least one in the filters.</strong></p>}
              {q && (
                <p>Know this word? <Link href={`/contribute?type=new_word&q=${encodeURIComponent(q)}`} className="btn-text-rule">Add it for the next person →</Link></p>
              )}
            </div>
          ) : (
            <>
              <div className="entries">
                {pageResults.map((p, i) => (
                  <Fragment key={p.wordId}>
                  {closeIds.has(p.wordId) && (i === 0 || !closeIds.has(pageResults[i - 1].wordId)) && (
                    <h3 className="close-matches-heading">Close matches</h3>
                  )}
                  {/* The card isn't a button itself (it holds other buttons, which
                      screen readers and keyboards couldn't use). The word is the
                      "open details" button, stretched over the card by
                      .card-open::after, so a tap anywhere still opens it; the
                      other controls sit above that layer (.card-layer). */}
                  <article className="entry">
                    <EntryTags word={p} checkStatus={checks[p.wordId]} />
                    <div className="entry-main">
                      <div className="entry-text">
                        <h3 className="entry-title">
                          <button type="button" className="card-open" onClick={() => openWordModal(p)}>
                            {/* Characters first. With none, the romanisation is the title. */}
                            <span className="entry-word">
                              {p.chinese && <span lang="zh-Hant" className="entry-hanzi">{p.chinese}</span>}
                              <span className="romanized entry-roman">{p.phrase}</span>
                            </span>
                            <span className="entry-meaning">{p.meaning}</span>
                            {p.phonetic && p.phonetic !== p.phrase && <span className="romanized entry-phonetic">/{p.phonetic}/</span>}
                            <span className="sr-only">{p.dialectName}: view details</span>
                          </button>
                        </h3>
                        {p.sgSpelling?.length > 0 && <p className="entry-extra">Often written: {p.sgSpelling.join(", ")}</p>}
                        {(p.isCommunity && p.contributorName || myReports[p.wordId] || memberNotes(p) > 0) && (
                          <p className="entry-extra">
                            {[
                              p.isCommunity && p.contributorName && `Added by ${p.contributorName}`,
                              memberNotes(p) > 0 && `${memberNotes(p)} ${memberNotes(p) === 1 ? "note" : "notes"} from members`,
                              myReports[p.wordId] && `You reported this: ${myReports[p.wordId].status}`,
                            ].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </div>
                      <WordPicture picture={p.photoId ? { src: `/api/photo/${p.photoId}` } : wordPicture(p.wordId, p.meaning)} dialect={p.dialect} eager={i < 4} />
                    </div>
                    {/* Everything else is in the ••• menu, so the buttons stay on one line. */}
                    <div className="entry-tools card-layer">
                      <HearItButton wordId={p.wordId} dialect={p.dialect} phrase={p.phrase} label="Hear it" hideDisclaimer hideName className="entry-tool" />
                      <button type="button" className="entry-tool entry-tool--record" onClick={() => openContribution(p, "pronunciation_audio")}>
                        <RecordMicIcon size={18} /> Record it
                      </button>
                      <button type="button" className="entry-tool entry-save" onClick={() => toggleBookmark(p.wordId, p.dialect)}
                        aria-label={`Save this entry: ${p.phrase}`} aria-pressed={!!bookmarks[p.wordId]}>
                        <Bookmark size={18} fill={bookmarks[p.wordId] ? "currentColor" : "none"} aria-hidden /> <span aria-hidden>{bookmarks[p.wordId] ? "Saved" : "Save"}</span>
                      </button>
                      <CardMoreMenu onPick={type => openContribution(p, type)} onComments={() => openWordModal(p)} commentCount={commentCounts[p.wordId] || 0} />
                    </div>
                  </article>
                  </Fragment>
                ))}
              </div>
              {isPhone && end < filteredPhrases.length && (
                <button type="button" className="btn btn-rule btn-lg entries-more" onClick={() => setPhoneVisible(n => n + PHONE_BATCH)}>
                  Show more ({filteredPhrases.length - end} left)
                </button>
              )}
              {totalPages > 1 && (
                <nav className="entries-pages" aria-label="Pages">
                  <button type="button" className="btn btn-rule" disabled={searchPage === 1} onClick={() => { setSearchPage(p => p - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                    <ArrowLeft size={16} aria-hidden /> Previous
                  </button>
                  <span>Page <strong>{searchPage}</strong> of <strong>{totalPages}</strong></span>
                  <button type="button" className="btn btn-rule" disabled={searchPage === totalPages} onClick={() => { setSearchPage(p => p + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                    Next <ArrowRight size={16} aria-hidden />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
