'use client';

import { use, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, BadgeCheck, MessageCircle, ArrowRight, SlidersHorizontal } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { useModalA11y } from "@/lib/useModalA11y";
import { useConnections } from "@/lib/useConnections";
import { rankSinSehs, INTENTS } from "@/lib/matching";
import { dialects, huayKuan } from "@/data/staticData";
import EmptyState from "@/components/EmptyState";
import ContribRank from "@/components/ContribRank";

const HUAY_KUAN_BY_ID = Object.fromEntries(huayKuan.map(h => [h.id, h]));
const DIALECT_COLOR = Object.fromEntries(dialects.map(d => [d.name, d.color]));
const SHOW = [["everyone", "Everyone"], ["sinsehs", "Sin Sehs"], ["learners", "Learners"]];
const AGES = ["18–24", "25–34", "35–44", "45+"];
const ROLE_LABEL = { mentor: "Sin Seh", both: "Sin Seh · learner", mentee: "Learner", none: "Member" };

const isSinSeh = u => u.role === "mentor" || u.role === "both";
const isLearner = u => u.role === "mentee" || u.role === "both";

function Chips({ label, options, value, onChange }) {
  return (
    <div className="chip-row" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" className="filter-chip" aria-pressed={value === id} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  );
}

// Signed-out visitors can't open the directory, so say plainly how many
// Sin Sehs are in it, from 3 up. Below that, or if the count can't load,
// only the "We're looking for Sin Sehs" invitation shows.
function SinSehCount() {
  const [data, setData] = useState(null);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/community/sinsehs").then(r => (r.ok ? r.json() : null)).then(d => { if (!cancelled) setData(d); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);
  if (!data || data.count < 3) return null;
  const names = new Intl.ListFormat("en-SG").format(data.dialects);
  return <p><strong>{data.count} Sin Sehs are here{names ? `, for ${names}` : ""}.</strong></p>;
}

// Community → People: one directory of every member. Sin Sehs (mentors) are
// listed first and, for a signed-in learner, ranked by how well they match.
export default function PeoplePage({ searchParams }) {
  const params = use(searchParams);
  const { currentUser, registeredUsers, profilesLoading, profilesError, loadProfiles } = useApp();
  useEffect(() => { loadProfiles(); }, [loadProfiles, currentUser?.id]);
  const conn = useConnections();

  const [show, setShow] = useState(SHOW.some(([id]) => id === params?.show) ? params.show : "everyone");
  const [query, setQuery] = useState("");
  const [dialect, setDialect] = useState("All");
  const [gender, setGender] = useState("All");
  const [age, setAge] = useState("All");
  const [intent, setIntent] = useState("All");
  const [requestTo, setRequestTo] = useState(null); // member being sent a request
  const [requestMessage, setRequestMessage] = useState("");

  const moreFilters = (gender !== "All" ? 1 : 0) + (age !== "All" ? 1 : 0) + (intent !== "All" && show === "sinsehs" ? 1 : 0);
  const anyFilter = query || dialect !== "All" || moreFilters > 0;

  const { sinSehs, others } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = registeredUsers.filter(u => {
      if (u.id === currentUser?.id) return false;
      if (show === "sinsehs" && !isSinSeh(u)) return false;
      if (show === "learners" && !isLearner(u)) return false;
      if (dialect !== "All" && u.languageInterest !== dialect) return false;
      if (gender !== "All" && u.gender !== gender) return false;
      if (age !== "All" && u.ageBand !== age) return false;
      if (q && !`${u.firstName} ${u.lastName}`.toLowerCase().includes(q) && !(u.username || "").toLowerCase().includes(q)) return false;
      return true;
    });
    let mentors = matches.filter(isSinSeh);
    if (show === "sinsehs" && intent !== "All") {
      mentors = mentors.filter(u => !Array.isArray(u.offerings) || u.offerings.length === 0 || u.offerings.includes(intent));
    }
    return {
      sinSehs: currentUser ? rankSinSehs(currentUser, mentors) : mentors,
      others: matches.filter(u => !isSinSeh(u)),
    };
  }, [registeredUsers, currentUser, show, query, dialect, gender, age, intent]);

  const closeRequest = () => { setRequestTo(null); setRequestMessage(""); conn.setError(null); };
  const { containerRef: requestRef, titleId: requestTitleId } = useModalA11y(closeRequest, { active: !!requestTo });

  async function submitRequest() {
    const ok = await conn.sendRequest(requestTo.id, requestMessage, requestTo.firstName);
    if (ok) closeRequest();
  }

  const signinHref = `/signin?next=${encodeURIComponent(show === "everyone" ? "/community/people" : `/community/people?show=${show}`)}`;
  const total = sinSehs.length + others.length;

  function action(m) {
    if (!currentUser) {
      return <Link href={signinHref} className="person-action person-action--quiet">Sign in to connect</Link>;
    }
    const status = conn.statusWith(m.id);
    if (status === "accepted") {
      return (
        <Link href={`/messages?c=${conn.acceptedConnectionId(m.id)}`} className="person-action person-action--chat">
          <MessageCircle size={15} aria-hidden /> Message
        </Link>
      );
    }
    if (status === "sent") return <div className="person-action person-action--done">Request sent ✓</div>;
    if (status === "received") {
      return (
        <Link href="/messages?view=requests" className="person-action person-action--respond">
          Respond to their request <ArrowRight size={15} aria-hidden />
        </Link>
      );
    }
    return (
      <button type="button" className="person-action person-action--primary" onClick={() => { setRequestTo(m); setRequestMessage(""); }}>
        {isSinSeh(m) ? "Ask to be my Sin Seh" : "Connect"}
      </button>
    );
  }

  function card(m) {
    const color = DIALECT_COLOR[m.languageInterest] || "#6E5B46";
    const hk = m.huayKuan ? HUAY_KUAN_BY_ID[m.huayKuan] : null;
    const great = currentUser && isSinSeh(m) && m._matchScore >= 50;
    const sameDialect = currentUser && isSinSeh(m) && currentUser.languageInterest === m.languageInterest;
    return (
      <article key={m.id} className="card person-card">
        {great ? <span className="person-match">⭐ Great match</span>
          : sameDialect ? <span className="person-match person-match--dialect">Your dialect ✓</span> : null}
        <div className="person-card-head">
          <div className="person-avatar" aria-hidden>{m.avatar}</div>
          <div style={{ minWidth: 0 }}>
            <div className="person-name">
              <Link prefetch={false} href={`/member/${m.id}`}>{m.firstName} {m.lastName}</Link>
              {m.verified && <span title="Verified Sin Seh" style={{ display: "inline-flex", color: "#7A5718" }}><BadgeCheck size={16} aria-label="Verified" /></span>}
            </div>
            {m.username && <div className="person-meta">@{m.username}</div>}
            <div className="person-meta">{[m.ageBand, m.occupation].filter(Boolean).join(" · ")}</div>
          </div>
        </div>
        <div className="person-tags">
          {m.languageInterest && <span className="person-tag" style={{ background: color + "18", color }}>{m.languageInterest}</span>}
          <span className={`person-tag${isSinSeh(m) ? " person-tag--sinseh" : ""}`}>{ROLE_LABEL[m.role] || "Member"}</span>
          {m.menteeCount > 0 && <span className="person-tag">{m.menteeCount} mentee{m.menteeCount > 1 ? "s" : ""}</span>}
          {hk && <span className="person-tag">{hk.shortName || hk.name}</span>}
          <ContribRank xp={m.contribXp} />
        </div>
        {m.bio && <p className="person-bio">{m.bio}</p>}
        {currentUser && m._matchReasons?.length > 0 && (
          <div className="person-reasons">{m._matchReasons.map((r, i) => <span key={i}>{r}</span>)}</div>
        )}
        {action(m)}
      </article>
    );
  }

  // The member directory is only shown to members (the API is auth-gated so
  // names, age brackets and occupations can't be scraped).
  if (!currentUser) {
    return (
      <div className="art-panel" style={{ maxWidth: 900, margin: "0 auto" }}>
        <div className="art-panel-img">
          <Image src="/images/record-elder.webp" alt="" fill sizes="(max-width: 640px) 100vw, 450px" preload />
        </div>
        <div className="art-panel-body">
          <h2>Meet a Sin Seh</h2>
          <p>A <strong>Sin Seh</strong> (先生) is a fluent speaker who mentors learners for free. Sign in to see who&apos;s here and ask one to mentor you.</p>
          <SinSehCount />
          <div><Link href={signinHref} className="btn-primary" style={{ textDecoration: "none" }}>Sign in to see who&apos;s here</Link></div>
          <h3 className="sinseh-invite">We&apos;re looking for fluent dialect speakers to mentor learners for free. Become a Sin Seh.</h3>
          <p>Sign in, then choose &ldquo;Sin Seh&rdquo; in your profile. Learners can then find you and send you a request. You decide whether to accept.</p>
          <div><Link href="/signin?next=%2Fprofile" className="btn-secondary" style={{ textDecoration: "none" }}>Become a Sin Seh</Link></div>
          <p style={{ fontSize: "0.875rem" }}>Only members can see the list, to keep people&apos;s details private.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="people-hint">
        {isSinSeh(currentUser) ? <>You&apos;re a Sin Seh, so learners can find you here. Their requests arrive in <Link href="/messages?view=requests">Messages</Link>.</>
          : currentUser.role === "none" ? <>Want a mentor, or to be one? <Link href="/profile">Set your role in your profile</Link>.</>
          : <>Ask a Sin Seh to mentor you. Once they accept, you can chat in <Link href="/messages">Messages</Link>.</>}
      </p>

      <div className="people-toolbar">
        <div className="people-search">
          <Search size={16} aria-hidden />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search by name or username" aria-label="Search people" />
        </div>
        <Chips label="Show" options={SHOW} value={show} onChange={setShow} />
        <Chips label="Dialect" options={[["All", "All dialects"], ...dialects.map(d => [d.name, d.name])]} value={dialect} onChange={setDialect} />
        <details className="people-more">
          <summary><SlidersHorizontal size={14} aria-hidden /> More filters{moreFilters > 0 ? ` (${moreFilters})` : ""}</summary>
          <Chips label="Gender" options={[["All", "Any gender"], ["male", "Male"], ["female", "Female"]]} value={gender} onChange={setGender} />
          <Chips label="Age" options={[["All", "Any age"], ...AGES.map(a => [a, a])]} value={age} onChange={setAge} />
          {show === "sinsehs" && (
            <Chips label="What they offer" options={[["All", "Any kind of help"], ...INTENTS.map(i => [i.id, i.label])]} value={intent} onChange={setIntent} />
          )}
        </details>
      </div>

      {profilesLoading ? (
        <div className="people-grid">
          {[0, 1, 2].map(i => <div key={i} className="card shimmer" style={{ height: 180, background: "#EBE1CF" }} />)}
        </div>
      ) : profilesError ? (
        <div style={{ textAlign: "center", padding: "48px 24px", color: "var(--color-text-muted)" }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", color: "var(--color-text)", marginBottom: 8 }}>Couldn&apos;t load the directory</div>
          <p style={{ fontSize: "0.875rem", marginBottom: 20 }}>Something went wrong on our end. Please try again.</p>
          <button type="button" className="btn-primary" onClick={loadProfiles}>Retry</button>
        </div>
      ) : total === 0 ? (
        <EmptyState image="radio" title={anyFilter ? "Nobody matches those filters" : "Nobody here yet"}>
          <p>{anyFilter ? "Try another dialect, or clear the search." : "Be the first: set up your profile and you'll appear here."}</p>
        </EmptyState>
      ) : (
        <>
          {sinSehs.length > 0 && (
            <section className="people-group" aria-labelledby="sinsehs-title">
              <h2 id="sinsehs-title" className="people-group-title">
                Sin Sehs ({sinSehs.length}){currentUser && !isSinSeh(currentUser) ? " · best matches first" : ""}
              </h2>
              <div className="people-grid">{sinSehs.map(card)}</div>
            </section>
          )}
          {others.length > 0 && (
            <section className="people-group" aria-labelledby="others-title">
              <h2 id="others-title" className="people-group-title" style={{ color: "var(--color-text-muted)" }}>
                {show === "learners" ? "Learners" : "Learners and members"} ({others.length})
              </h2>
              <div className="people-grid">{others.map(card)}</div>
            </section>
          )}
        </>
      )}

      {requestTo && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
          onClick={closeRequest}>
          <div ref={requestRef} role="dialog" aria-modal="true" aria-labelledby={requestTitleId} tabIndex={-1} className="card"
            style={{ padding: 32, maxWidth: 480, width: "100%", maxHeight: "85vh", overflowY: "auto", outline: "none" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 20 }}>
              <div className="person-avatar" aria-hidden>{requestTo.avatar}</div>
              <div>
                <h2 id={requestTitleId} style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", color: "var(--color-text)", margin: 0 }}>
                  {isSinSeh(requestTo) ? `Ask ${requestTo.firstName} to be your Sin Seh` : `Connect with ${requestTo.firstName}`}
                </h2>
                <div className="person-meta">{[ROLE_LABEL[requestTo.role], requestTo.languageInterest].filter(Boolean).join(" · ")}</div>
              </div>
            </div>
            <label htmlFor="request-message" style={{ display: "block", fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 600, marginBottom: 8 }}>
              Say hello (optional)
            </label>
            <textarea id="request-message" value={requestMessage} onChange={e => setRequestMessage(e.target.value)} maxLength={500} rows={4}
              placeholder={isSinSeh(requestTo) ? "A little about you, and what you'd like to learn" : "Why you'd like to connect"}
              className="input" style={{ width: "100%", resize: "vertical", marginBottom: 16 }} />
            {conn.error && (
              <div role="alert" style={{ background: "#FDEDEC", color: "#A3271F", borderRadius: "var(--radius-sharp)", padding: "10px 14px", fontSize: "0.875rem", marginBottom: 16 }}>{conn.error}</div>
            )}
            <p style={{ fontSize: "0.875rem", color: "var(--color-text-faint)", margin: "0 0 16px" }}>
              Once they accept, a private chat opens in your Messages.
            </p>
            <div style={{ display: "flex", gap: 12 }}>
              <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={closeRequest}>Cancel</button>
              <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={submitRequest}>Send request</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
