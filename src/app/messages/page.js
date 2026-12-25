'use client';

import { use, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { useConnections } from "@/lib/useConnections";
import { useModalA11y } from "@/lib/useModalA11y";
import { dialects } from "@/data/staticData";
import ChatPanel from "@/components/ChatPanel";
import Masthead from "@/components/Masthead";
import EmptyState from "@/components/EmptyState";

const DIALECT_COLOR = Object.fromEntries(dialects.map(d => [d.name, d.color]));
const ROLE_LABEL = { mentor: "Sin Seh", both: "Sin Seh · learner", mentee: "Learner", none: "Member" };

function DialectTag({ name }) {
  if (!name) return null;
  const color = DIALECT_COLOR[name] || "#6E5B46";
  return <span className="person-tag" style={{ background: color + "18", color }}>{name}</span>;
}

// A connection is a mentorship when one side teaches and the other learns.
// If both now have the same role it has "lapsed": the chat still works, but
// it's listed separately so the member can tidy it up.
function isMentorship(me, c) {
  if (me.role === "mentor") return c.connected_user_role !== "mentor";
  if (me.role === "mentee") return c.connected_user_role !== "mentee";
  if (me.role === "both") return c.connected_user_role !== "none";
  return false;
}

// Messages: the member's inbox. Chats with accepted connections, plus
// connection requests (incoming and sent) and the list of connections.
// Reached from the inbox icon in the nav.
export default function MessagesPage({ searchParams }) {
  const params = use(searchParams);
  const view = params?.view === "requests" ? "requests" : "chats";
  const linkedChat = Number(params?.c) || null;
  const { currentUser, registeredUsers } = useApp();
  const conn = useConnections();
  const [removeConfirm, setRemoveConfirm] = useState(null); // { id, name }
  const closeRemove = () => { setRemoveConfirm(null); conn.setError(null); };
  const { containerRef: removeRef, titleId: removeTitleId } = useModalA11y(closeRemove, { active: !!removeConfirm });

  if (!currentUser) {
    return (
      <div className="messages-page">
        <div className="art-panel">
          <div className="art-panel-img">
            <Image src="/images/onboard-listen.webp" alt="" fill sizes="(max-width: 640px) 100vw, 550px" />
          </div>
          <div className="art-panel-body">
            <h1 style={{ fontFamily: "var(--font-serif)" }}>Sign in to see your messages</h1>
            <p>Your chats with Sin Sehs and fellow learners, and any connection requests, live here.</p>
            <div><Link href={`/signin?next=${encodeURIComponent("/messages")}`} className="btn-primary" style={{ textDecoration: "none" }}>Sign in</Link></div>
          </div>
        </div>
      </div>
    );
  }

  const incoming = conn.pendingRequests;
  const sent = conn.connections.filter(c => c.requester_id === currentUser.id && c.status === "pending");
  const accepted = conn.connections.filter(c => c.status === "accepted");
  const mentorships = accepted.filter(c => isMentorship(currentUser, c));
  const others = accepted.filter(c => !isMentorship(currentUser, c));

  const tab = (id, label, count) => (
    <Link href={id === "chats" ? "/messages" : "/messages?view=requests"} className={view === id ? "active" : ""}
      aria-current={view === id ? "page" : undefined}>
      {label}
      {count > 0 && <span className="inbox-count" aria-label={`${count} new`}>{count}</span>}
    </Link>
  );

  const connectionCard = (c, lapsed) => (
    <div key={c.id} className="card" style={{ padding: 20, opacity: lapsed ? 0.75 : 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 10 }}>
        <Link href={`/member/${c.connected_user_id}`} style={{ fontWeight: 700, fontSize: "1rem", color: "var(--color-text)", textDecoration: "none" }}>{c.connected_user_name}</Link>
        <span className={`person-tag${c.connected_user_role === "mentor" || c.connected_user_role === "both" ? " person-tag--sinseh" : ""}`}>
          {ROLE_LABEL[c.connected_user_role] || "Member"}
        </span>
      </div>
      <div className="person-tags"><DialectTag name={c.connected_user_dialect} /></div>
      <Link href={`/messages?c=${c.id}`} className="person-action person-action--chat" style={{ marginBottom: 8 }}>
        <MessageCircle size={15} aria-hidden /> Open chat
        {conn.unreadCounts[c.id] > 0 && <span className="inbox-count">{conn.unreadCounts[c.id]}</span>}
      </Link>
      <button type="button" onClick={() => setRemoveConfirm({ id: c.id, name: c.connected_user_name })}
        style={{ width: "100%", padding: 8, borderRadius: "var(--radius-sharp)", background: "transparent", color: "#A3271F", border: "1px solid #A3271F40", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
        Remove connection
      </button>
    </div>
  );

  return (
    <div className="messages-page">
      <Masthead title="Messages" chinese="信">
        Chat with your Sin Sehs and fellow learners, and answer connection requests.
      </Masthead>

      <nav aria-label="Inbox sections" className="tabs community-tabs inbox-tabs" style={{ marginLeft: 0 }}>
        {tab("chats", "Chats", conn.totalUnread)}
        {tab("requests", "Requests and connections", incoming.length)}
      </nav>

      {view === "chats" ? (
        accepted.length === 0 && !conn.loading ? (
          <EmptyState image="radio" title="No chats yet">
            <p>{incoming.length > 0
              ? <>You have {incoming.length} request{incoming.length > 1 ? "s" : ""} waiting. <Link href="/messages?view=requests">Answer {incoming.length > 1 ? "them" : "it"}</Link> to start chatting.</>
              : <>Chats open once someone accepts your request. <Link href="/community/people">Find a Sin Seh or a fellow learner</Link>.</>}
            </p>
          </EmptyState>
        ) : (
          <ChatPanel currentUser={currentUser} connections={conn.connections} users={registeredUsers} connectionsLoading={conn.loading}
            openConnectionId={linkedChat} onOpenConnection={id => { conn.markRead(id); conn.refresh(); }} />
        )
      ) : conn.loading ? (
        <div className="people-grid">
          {[0, 1, 2].map(i => <div key={i} className="card shimmer" style={{ height: 120, background: "#EBE1CF" }} />)}
        </div>
      ) : incoming.length + sent.length + accepted.length === 0 ? (
        <EmptyState image="radio" title="No requests or connections yet">
          <p><Link href="/community/people">Browse people</Link> and send a request to get started.</p>
        </EmptyState>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          {conn.error && !removeConfirm && (
            <div role="alert" style={{ background: "#FDEDEC", color: "#A3271F", borderRadius: "var(--radius-sharp)", padding: "12px 16px", fontSize: "0.875rem" }}>{conn.error}</div>
          )}

          {incoming.length > 0 && (
            <section aria-labelledby="incoming-title">
              <h2 id="incoming-title" className="people-group-title">Waiting for your answer ({incoming.length})</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {incoming.map(r => (
                  <div key={r.id} className="card request-card">
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <Link href={`/member/${r.requester_id}`} style={{ fontWeight: 700, fontSize: "1rem", color: "var(--color-text)", textDecoration: "none" }}>{r.first_name} {r.last_name}</Link>
                      <div className="person-meta" style={{ marginBottom: 8 }}>{[r.ageBand, r.occupation].filter(Boolean).join(" · ")}</div>
                      <div className="person-tags" style={{ marginBottom: 0 }}>
                        <DialectTag name={r.language_interest} />
                        <span className="person-tag">{ROLE_LABEL[r.role] || "Member"}</span>
                      </div>
                      {r.message && (
                        <blockquote style={{ margin: "10px 0 0", fontSize: "0.875rem", color: "var(--color-text-muted)", fontStyle: "italic", background: "var(--color-surface-warm)", borderRadius: "var(--radius-sharp)", padding: "8px 12px" }}>
                          &ldquo;{r.message}&rdquo;
                        </blockquote>
                      )}
                    </div>
                    <div className="request-actions">
                      <button type="button" className="btn-secondary" onClick={() => conn.declineRequest(r.id)}>Decline</button>
                      <button type="button" className="btn-primary" style={{ background: "#2F6B5A" }} onClick={() => conn.acceptRequest(r.id)}>Accept</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {sent.length > 0 && (
            <section aria-labelledby="sent-title">
              <h2 id="sent-title" className="people-group-title" style={{ color: "var(--color-text-muted)" }}>Sent ({sent.length})</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {sent.map(c => (
                  <div key={c.id} className="card request-card">
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--color-text)" }}>{c.connected_user_name}</div>
                      <div className="person-tags" style={{ margin: "6px 0 0" }}><DialectTag name={c.connected_user_dialect} /></div>
                      {c.message && <div style={{ marginTop: 8, fontSize: "0.875rem", color: "var(--color-text-muted)", fontStyle: "italic" }}>&ldquo;{c.message}&rdquo;</div>}
                    </div>
                    <div style={{ fontSize: "0.875rem", color: "#7A5718", fontWeight: 600 }}>Waiting for a reply</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {mentorships.length > 0 && (
            <section aria-labelledby="mentorships-title">
              <h2 id="mentorships-title" className="people-group-title" style={{ color: "#2F6B5A" }}>Mentorships ({mentorships.length})</h2>
              <div className="people-grid">{mentorships.map(c => connectionCard(c, false))}</div>
            </section>
          )}

          {others.length > 0 && (
            <section aria-labelledby="others-title">
              <h2 id="others-title" className="people-group-title" style={{ color: "var(--color-text-muted)" }}>Other connections ({others.length})</h2>
              {currentUser.role !== "none" && (
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", margin: "0 0 14px" }}>
                  You and these members are both learners or both Sin Sehs, so these aren&apos;t mentorships. You can still chat.
                </p>
              )}
              <div className="people-grid">{others.map(c => connectionCard(c, true))}</div>
            </section>
          )}
        </div>
      )}

      {removeConfirm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
          onClick={closeRemove}>
          <div ref={removeRef} role="dialog" aria-modal="true" aria-labelledby={removeTitleId} tabIndex={-1} className="card"
            style={{ padding: 32, maxWidth: 420, width: "100%", outline: "none" }} onClick={e => e.stopPropagation()}>
            <h2 id={removeTitleId} style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", color: "var(--color-text)", margin: "0 0 12px" }}>Remove this connection?</h2>
            <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
              This disconnects you from <strong>{removeConfirm.name}</strong>{" "}and permanently deletes your chat history with them. You can send a new request later, but the old conversation can&apos;t be recovered.
            </p>
            {conn.error && (
              <div role="alert" style={{ background: "#FDEDEC", color: "#A3271F", borderRadius: "var(--radius-sharp)", padding: "10px 14px", fontSize: "0.875rem", marginBottom: 16 }}>{conn.error}</div>
            )}
            <div style={{ display: "flex", gap: 12 }}>
              <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={closeRemove}>Cancel</button>
              <button type="button" className="btn-primary" style={{ flex: 1 }}
                onClick={async () => { if (await conn.removeConnection(removeConfirm.id)) setRemoveConfirm(null); }}>
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
