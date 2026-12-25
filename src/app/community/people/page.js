'use client';

import { use, useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useApp } from "@/components/AppProvider";
import { useConnections } from "@/lib/useConnections";
import { rankSinSehs, INTENTS } from "@/lib/matching";
import { dialects, huayKuan } from "@/data/staticData";
import Drawer from "@/components/Drawer";
import DialectSeal from "@/components/DialectSeal";
import EmptyState from "@/components/EmptyState";
import ContribRank from "@/components/ContribRank";

const HUAY_KUAN_BY_ID = Object.fromEntries(huayKuan.map(h => [h.id, h]));
const DIALECT_BY_NAME = Object.fromEntries(dialects.map(d => [d.name, d]));
const SHOW = [["everyone", "Everyone"], ["sinsehs", "Sin Sehs"], ["learners", "Learners"]];
const AGES = ["18–24", "25–34", "35–44", "45+"];
const ROLE_LABEL = { mentor: "Sin Seh", both: "Sin Seh · learner", mentee: "Learner", none: "Member" };

const isSinSeh = u => u.role === "mentor" || u.role === "both";
const isLearner = u => u.role === "mentee" || u.role === "both";

function Chips({ label, options, value, onChange, className = "dialect-strip" }) {
  return (
    <div className={className} role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" className={className === "tabs" ? undefined : "filter-chip"} aria-pressed={value === id} onClick={() => onChange(id)}>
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

  const setConnError = conn.setError;
  const closeRequest = useCallback(() => { setRequestTo(null); setRequestMessage(""); setConnError(null); }, [setConnError]);

  async function submitRequest() {
    const ok = await conn.sendRequest(requestTo.id, requestMessage, requestTo.firstName);
    if (ok) closeRequest();
  }

  const signinHref = `/signin?next=${encodeURIComponent(show === "everyone" ? "/community/people" : `/community/people?show=${show}`)}`;
  const total = sinSehs.length + others.length;

  function action(m) {
    const status = conn.statusWith(m.id);
    if (status === "accepted") return <Link href={`/messages?c=${conn.acceptedConnectionId(m.id)}`} className="btn-text-rule">Message →</Link>;
    if (status === "sent") return <span className="stamp stamp--jade">Request sent ✓</span>;
    if (status === "received") return <Link href="/messages?view=requests" className="btn-text-rule">Respond to their request →</Link>;
    return (
      <button type="button" className="btn btn-rule" onClick={() => { setRequestTo(m); setRequestMessage(""); }}>
        {isSinSeh(m) ? "Ask to be my Sin Seh" : "Connect"}
      </button>
    );
  }

  function person(m) {
    const d = DIALECT_BY_NAME[m.languageInterest];
    const hk = m.huayKuan ? HUAY_KUAN_BY_ID[m.huayKuan] : null;
    const match = !isSinSeh(m) ? null : m._matchScore >= 50 ? "Great match" : currentUser.languageInterest === m.languageInterest ? "Your dialect" : null;
    const facts = [ROLE_LABEL[m.role] || "Member", m.languageInterest, m.ageBand, m.occupation, hk && (hk.shortName || hk.name),
      m.menteeCount > 0 && `${m.menteeCount} mentee${m.menteeCount > 1 ? "s" : ""}`].filter(Boolean);
    return (
      <article key={m.id} className="person">
        {d && <DialectSeal dialect={d} size={44} />}
        <div className="person-main">
          <h3>
            <Link prefetch={false} href={`/member/${m.id}`}>{m.firstName} {m.lastName}</Link>
            {m.verified && <span className="fact fact--jade">✓ Verified</span>}
            {match && <span className="fact fact--jade">{match}</span>}
          </h3>
          <p>{facts.join(" · ")}{m.username ? ` · @${m.username}` : ""}</p>
          {m.bio && <p className="person-bio">{m.bio}</p>}
          {m._matchReasons?.length > 0 && <p className="person-why">{m._matchReasons.join(" · ")}</p>}
          <ContribRank xp={m.contribXp} />
          <div>{action(m)}</div>
        </div>
      </article>
    );
  }

  // The member directory is only shown to members (the API is auth-gated so
  // names, age brackets and occupations can't be scraped).
  if (!currentUser) {
    return (
      <div className="people-door">
        <div className="people-door-art"><Image src="/images/record-elder.webp" alt="" fill sizes="(max-width: 767px) 100vw, 520px" preload /></div>
        <div>
          <h2>Meet a Sin Seh</h2>
          <p>A <strong>Sin Seh</strong> (先生) is a fluent speaker who mentors learners for free. Sign in to see who&apos;s here and ask one to mentor you.</p>
          <SinSehCount />
          <Link href={signinHref} className="btn btn-ink">Sign in to see who&apos;s here</Link>
          <p>Only members can see the list, to keep people&apos;s details private.</p>
          <div className="people-door-invite">
            <h3>We&apos;re looking for fluent dialect speakers to mentor learners for free. Become a Sin Seh.</h3>
            <p>Sign in, then choose &ldquo;Sin Seh&rdquo; in your profile. Learners can then find you and send you a request. You decide whether to accept.</p>
            <Link href="/signin?next=%2Fprofile" className="btn-text-rule">Become a Sin Seh →</Link>
          </div>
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
        <Chips label="Which people" options={SHOW} value={show} onChange={setShow} className="tabs" />
        <div>
          <input type="search" className="input" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search by name or username" aria-label="Search people" />
        </div>
        <Chips label="Dialect" options={[["All", "All dialects"], ...dialects.map(d => [d.name, d.name])]} value={dialect} onChange={setDialect} />
        <details className="people-more">
          <summary>More filters{moreFilters > 0 ? ` (${moreFilters})` : ""}</summary>
          <Chips label="Gender" options={[["All", "Any gender"], ["male", "Male"], ["female", "Female"]]} value={gender} onChange={setGender} />
          <Chips label="Age" options={[["All", "Any age"], ...AGES.map(a => [a, a])]} value={age} onChange={setAge} />
          {show === "sinsehs" && (
            <Chips label="What they offer" options={[["All", "Any kind of help"], ...INTENTS.map(i => [i.id, i.label])]} value={intent} onChange={setIntent} />
          )}
        </details>
      </div>

      {profilesLoading ? (
        <p role="status" className="board-wait">Loading people…</p>
      ) : profilesError ? (
        <div className="board-empty">
          <h2>Couldn&apos;t load the directory</h2>
          <p>Something went wrong on our end. Please try again.</p>
          <button type="button" className="btn btn-ink" onClick={loadProfiles}>Retry</button>
        </div>
      ) : total === 0 ? (
        <EmptyState image="radio" title={anyFilter ? "Nobody matches those filters" : "Nobody here yet"}>
          <p>{anyFilter ? "Try another dialect, or clear the search." : "Be the first: set up your profile and you'll appear here."}</p>
        </EmptyState>
      ) : (
        <>
          {sinSehs.length > 0 && (
            <section className="people-group" aria-labelledby="sinsehs-title">
              <h2 id="sinsehs-title">
                Sin Sehs ({sinSehs.length}){!isSinSeh(currentUser) ? ", best matches first" : ""}
              </h2>
              <div className="people-list">{sinSehs.map(person)}</div>
            </section>
          )}
          {others.length > 0 && (
            <section className="people-group" aria-labelledby="others-title">
              <h2 id="others-title">
                {show === "learners" ? "Learners" : "Learners and members"} ({others.length})
              </h2>
              <div className="people-list">{others.map(person)}</div>
            </section>
          )}
        </>
      )}

      {requestTo && (
        <Drawer sheet title={isSinSeh(requestTo) ? `Ask ${requestTo.firstName} to be your Sin Seh` : `Connect with ${requestTo.firstName}`} onClose={closeRequest}
          foot={<>
            <button type="button" className="btn btn-rule" onClick={closeRequest}>Cancel</button>
            <button type="button" className="btn btn-ink" onClick={submitRequest}>Send request</button>
          </>}>
          <div className="request">
            <p>{[ROLE_LABEL[requestTo.role], requestTo.languageInterest].filter(Boolean).join(" · ")}</p>
            <label htmlFor="request-message">Say hello (optional)</label>
            <textarea id="request-message" value={requestMessage} onChange={e => setRequestMessage(e.target.value)} maxLength={500} rows={5}
              placeholder={isSinSeh(requestTo) ? "A little about you, and what you'd like to learn" : "Why you'd like to connect"} className="input" />
            {conn.error && <p role="alert" className="request-error">{conn.error}</p>}
            <p>Once they accept, a private chat opens in your Messages.</p>
          </div>
        </Drawer>
      )}
    </div>
  );
}
