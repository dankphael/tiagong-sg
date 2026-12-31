'use client';

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserMinus,
  Users,
  Wrench,
  X,
} from "lucide-react";
import FamilyHeldNotice from "@/components/admin/FamilyHeldNotice";
import ReportsTab from "@/components/admin/ReportsTab";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";

const ROLE_LABELS = {
  mentor: "Sin Seh (Mentor)",
  mentee: "Learner",
  both: "Mentor & Learner",
  none: "Member",
};

function initials(first, last, email) {
  const f = (first || "").trim()[0] || "";
  const l = (last || "").trim()[0] || "";
  return (f + l).toUpperCase() || (email || "?")[0].toUpperCase();
}

function formatDate(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminPage() {
  const { currentUser, ready, showToast, setRegisteredUsers } = useApp();
  const [tab, setTab] = useState("reports");
  const [openReports, setOpenReports] = useState(null);
  const [held, setHeld] = useState(null);
  const [loading, setLoading] = useState(true);

  const [applications, setApplications] = useState([]);
  const [rejectingId, setRejectingId] = useState(null);
  const [busyAppId, setBusyAppId] = useState(null);

  const [users, setUsers] = useState([]);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [userFilter, setUserFilter] = useState("all");
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);

  const isAdmin = currentUser?.accountType === "admin";

  async function loadUsers(searchTerm = "") {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    try {
      const params = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "";
      const res = await fetch(`/api/admin/users${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to load users:", e);
      setUsers([]);
    } finally {
      setUsersLoaded(true);
    }
  }

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      fetch("/api/admin/applications", { headers }).then(r => (r.ok ? r.json() : [])).catch(() => []),
      fetch("/api/admin/family-held", { headers }).then(r => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/admin/users", { headers }).then(r => (r.ok ? r.json() : [])).catch(() => []),
    ]).then(([appsData, heldData, usersData]) => {
      if (!active) return;
      setApplications(Array.isArray(appsData) ? appsData : []);
      setHeld(heldData);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setUsersLoaded(true);
      setLoading(false);
    });

    return () => { active = false; };
  }, [currentUser?.id, isAdmin]);

  async function reviewApplication(id, action) {
    const token = localStorage.getItem("auth_token");
    setBusyAppId(id);
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to review application", "error");
        return;
      }
      setApplications(a => a.filter(x => x.id !== id));
      setRejectingId(null);
      showToast(action === "approve" ? "Approved — custodian access granted" : "Application rejected", "success");
      if (action === "approve") loadUsers(search);
    } catch (e) {
      console.error("Failed to review application:", e);
      showToast("Network error — please try again", "error");
    } finally {
      setBusyAppId(null);
    }
  }

  async function toggleVerified(user) {
    const token = localStorage.getItem("auth_token");
    const nextVerified = !user.verified;
    setUsers(u => u.map(x => x.id === user.id ? { ...x, verified: nextVerified } : x));
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ verified: nextVerified }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUsers(u => u.map(x => x.id === user.id ? { ...x, verified: user.verified } : x));
        showToast(data.error || "Failed to update user", "error");
        return;
      }
      showToast(nextVerified ? "Verified badge granted" : "Verified badge revoked", "success");
    } catch (e) {
      setUsers(u => u.map(x => x.id === user.id ? { ...x, verified: user.verified } : x));
      console.error("Failed to update user:", e);
      showToast("Network error — please try again", "error");
    }
  }

  async function toggleDeactivated(user) {
    const token = localStorage.getItem("auth_token");
    const nextDeactivated = !user.deactivated;
    setUsers(u => u.map(x => x.id === user.id ? { ...x, deactivated: nextDeactivated } : x));
    setConfirmDeactivate(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ deactivated: nextDeactivated }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUsers(u => u.map(x => x.id === user.id ? { ...x, deactivated: user.deactivated } : x));
        showToast(data.error || "Failed to update user", "error");
        return;
      }
      showToast(nextDeactivated ? "Account deactivated" : "Account reactivated", "success");
      fetch("/api/users/profiles")
        .then(r => r.json())
        .then(list => setRegisteredUsers(Array.isArray(list) ? list : []))
        .catch(err => console.error("Failed to refresh profiles:", err));
    } catch (e) {
      setUsers(u => u.map(x => x.id === user.id ? { ...x, deactivated: user.deactivated } : x));
      console.error("Failed to update user:", e);
      showToast("Network error — please try again", "error");
    }
  }

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter(u => {
      if (userFilter === "custodians" && !(Array.isArray(u.custodian_dialects) && u.custodian_dialects.length > 0) && u.account_type !== "admin") return false;
      if (userFilter === "verified" && !u.verified) return false;
      if (userFilter === "deactivated" && !u.deactivated) return false;
      if (!q) return true;
      const hay = `${u.first_name || ""} ${u.last_name || ""} ${u.email || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [users, userFilter, search]);

  if (!ready || loading) {
    return (
      <div className="adm-page">
        <div className="adm-skeleton-hero shimmer" />
        <div className="adm-shortcuts">
          <div className="adm-skeleton-card shimmer" />
          <div className="adm-skeleton-card shimmer" />
          <div className="adm-skeleton-card shimmer" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="adm-page">
        <section className="adm-gate" aria-labelledby="adm-gate-title">
          <span className="adm-seal adm-seal--lg" lang="zh-Hans" aria-hidden>管</span>
          <h1 id="adm-gate-title" className="adm-gate-title">Admin access required</h1>
          <p className="adm-gate-desc">
            This control desk is restricted to tiagongSG platform administrators.
          </p>
          <Link href="/" className="cust-cta cust-cta--ghost">
            Back to tiagongSG <ArrowRight size={16} aria-hidden />
          </Link>
        </section>
      </div>
    );
  }

  const heldPct = held && held.cap > 0 ? Math.min(100, Math.round((held.held / held.cap) * 100)) : 0;
  const heldWarn = held && held.cap > 0 && held.held >= held.cap * 0.8;

  return (
    <div className="adm-page">
      {/* Dark Lacquer Admin Hero */}
      <section className="adm-hero" aria-labelledby="adm-title">
        <div className="adm-hero-top">
          <div>
            <div className="adm-eyebrow">
              <span className="adm-seal" lang="zh-Hans" aria-hidden>管</span>
              <span>Admin Control · 管理室</span>
            </div>
            <h1 id="adm-title" className="adm-title">
              Manage tiagongSG <span lang="zh-Hans" className="adm-title-zh">管理</span>
            </h1>
            <p className="adm-subtitle">
              Keep the kampung safe, approve Language Custodians, and manage member accounts across all five dialects.
            </p>
          </div>
          <span className="adm-admin-badge">
            <ShieldCheck size={15} aria-hidden />
            Administrator
          </span>
        </div>

        <div className="adm-kpi-grid" role="region" aria-label="Platform overview">
          <button type="button" onClick={() => setTab("reports")} className="adm-kpi-tile">
            <span className="adm-kpi-label">
              <span className={`adm-dot ${(openReports || 0) > 0 ? "adm-dot--alert" : "adm-dot--ok"}`} aria-hidden />
              Open reports
            </span>
            <strong className="adm-kpi-val">{openReports ?? "—"}</strong>
          </button>

          <button type="button" onClick={() => setTab("applications")} className="adm-kpi-tile">
            <span className="adm-kpi-label">
              <span className={`adm-dot ${applications.length > 0 ? "adm-dot--warn" : "adm-dot--ok"}`} aria-hidden />
              Custodian apps
            </span>
            <strong className="adm-kpi-val">{applications.length}</strong>
          </button>

          <Link href="/custodian/listen" className="adm-kpi-tile">
            <span className="adm-kpi-label">
              <span className={`adm-dot ${heldWarn ? "adm-dot--alert" : (held?.held || 0) > 0 ? "adm-dot--warn" : "adm-dot--ok"}`} aria-hidden />
              Held clips
            </span>
            <strong className="adm-kpi-val">
              {held ? `${held.held}` : "—"}
              {held && <span className="adm-kpi-sub">/{held.cap}</span>}
            </strong>
          </Link>

          <button type="button" onClick={() => setTab("users")} className="adm-kpi-tile">
            <span className="adm-kpi-label">
              <span className="adm-dot adm-dot--ok" aria-hidden />
              Members
            </span>
            <strong className="adm-kpi-val">{usersLoaded ? users.length : "—"}</strong>
          </button>
        </div>
      </section>

      {/* High-priority capacity warning if held queue >= 80% */}
      <FamilyHeldNotice status={held} warnOnly />

      {/* 3 Quick Workspace Shortcuts */}
      <section className="adm-shortcuts" aria-label="Admin workspaces">
        <Link href="/custodian" className="adm-shortcut">
          <div className="adm-shortcut-head">
            <span className="adm-shortcut-icon adm-shortcut-icon--vermilion" aria-hidden>
              <ClipboardCheck size={19} />
            </span>
            <ArrowRight size={16} className="adm-shortcut-arrow" aria-hidden />
          </div>
          <h2 className="adm-shortcut-title">Custodian Review Desk</h2>
          <p className="adm-shortcut-desc">Approve new words and resolve flagged entries across all five dialects.</p>
        </Link>

        <Link href="/custodian/listen" className="adm-shortcut">
          <div className="adm-shortcut-head">
            <span className="adm-shortcut-icon adm-shortcut-icon--ochre" aria-hidden>
              <Headphones size={19} />
            </span>
            <ArrowRight size={16} className="adm-shortcut-arrow" aria-hidden />
          </div>
          <h2 className="adm-shortcut-title">Held Audio Queue</h2>
          <p className="adm-shortcut-desc">
            {held ? `${held.held} of ${held.cap} held slots used — listen and approve clips.` : "Listen and approve family-link and guest voice clips."}
          </p>
          {held && (
            <div className="adm-cap-bar" aria-hidden="true">
              <span className={heldWarn ? "is-warn" : ""} style={{ transform: `scaleX(${heldPct / 100})` }} />
            </div>
          )}
        </Link>

        <Link href="/admin/fixes" className="adm-shortcut">
          <div className="adm-shortcut-head">
            <span className="adm-shortcut-icon adm-shortcut-icon--jade" aria-hidden>
              <Wrench size={19} />
            </span>
            <ArrowRight size={16} className="adm-shortcut-arrow" aria-hidden />
          </div>
          <h2 className="adm-shortcut-title">Flagged Words &amp; CSV</h2>
          <p className="adm-shortcut-desc">Inspect words marked as needing fixes and export CSV for linguistics review.</p>
        </Link>
      </section>

      {/* Main Segmented Tabs */}
      <div className="adm-tabs-wrap">
        <div className="adm-tabs" role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "reports"}
            onClick={() => setTab("reports")}
            className={`adm-tab${tab === "reports" ? " is-active" : ""}`}
          >
            <ShieldAlert size={16} aria-hidden />
            <span>Safety Reports</span>
            {openReports != null && (
              <span className={`adm-tab-badge${openReports > 0 ? " is-alert" : ""}`}>{openReports}</span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === "applications"}
            onClick={() => setTab("applications")}
            className={`adm-tab${tab === "applications" ? " is-active" : ""}`}
          >
            <UserCheck size={16} aria-hidden />
            <span>Applications</span>
            <span className={`adm-tab-badge${applications.length > 0 ? " is-warn" : ""}`}>{applications.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === "users"}
            onClick={() => setTab("users")}
            className={`adm-tab${tab === "users" ? " is-active" : ""}`}
          >
            <Users size={16} aria-hidden />
            <span>Members</span>
            {usersLoaded && <span className="adm-tab-badge">{users.length}</span>}
          </button>
        </div>
      </div>

      {/* Tab 1: Safety Reports */}
      {tab === "reports" && <ReportsTab onCount={setOpenReports} />}

      {/* Tab 2: Custodian Applications */}
      {tab === "applications" && (
        applications.length === 0 ? (
          <div className="cust-empty">
            <div className="cust-empty-icon" aria-hidden>
              <CheckCircle2 size={28} />
            </div>
            <h3 className="cust-empty-title">No pending applications</h3>
            <p className="cust-empty-desc">
              New Language Custodian applications submitted from the Contribute page will appear here for approval.
            </p>
          </div>
        ) : (
          <div className="adm-list">
            {applications.map(app => {
              const busy = busyAppId === app.id;
              const appDialects = (Array.isArray(app.dialects) ? app.dialects : [])
                .map(id => dialects.find(d => d.id === id) || { id, name: id, color: "var(--ink-2)", bg: "var(--paper-warm)", seal: "" });
              return (
                <article key={app.id} className="adm-card">
                  <div className="adm-app-head">
                    <div className="adm-person">
                      <span className="adm-avatar adm-avatar--warm" aria-hidden>
                        {initials(app.first_name, app.last_name, app.email)}
                      </span>
                      <div>
                        <div className="adm-person-name">{app.first_name} {app.last_name}</div>
                        <div className="adm-person-sub">{app.email}</div>
                      </div>
                    </div>
                    <span className="adm-date">{formatDate(app.created_at)}</span>
                  </div>

                  <div className="cust-dialects">
                    {appDialects.map(d => (
                      <span
                        key={d.id}
                        className="cust-dialect-pill"
                        style={{ "--d-color": d.color, "--d-bg": d.bg }}
                      >
                        {d.seal && <span className="cust-dialect-seal" lang="zh-Hans" aria-hidden>{d.seal}</span>}
                        {d.name}
                      </span>
                    ))}
                  </div>

                  <dl className="adm-app-details">
                    {app.background && (
                      <div>
                        <dt>Background</dt>
                        <dd>{app.background}</dd>
                      </div>
                    )}
                    {app.credentials && (
                      <div>
                        <dt>Credentials</dt>
                        <dd>{app.credentials}</dd>
                      </div>
                    )}
                    {app.huay_kuan && (
                      <div>
                        <dt>Clan association / Huay kuan</dt>
                        <dd>{app.huay_kuan}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="sub-actions">
                    {rejectingId === app.id ? (
                      <>
                        <button type="button" onClick={() => setRejectingId(null)} disabled={busy} className="sub-btn sub-btn--ghost">
                          Cancel
                        </button>
                        <button type="button" onClick={() => reviewApplication(app.id, "reject")} disabled={busy} className="sub-btn sub-btn--danger-solid">
                          <X size={16} aria-hidden /> Confirm Reject
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" onClick={() => setRejectingId(app.id)} disabled={busy} className="sub-btn sub-btn--danger">
                          <X size={16} aria-hidden /> Reject
                        </button>
                        <button type="button" onClick={() => reviewApplication(app.id, "approve")} disabled={busy} className="sub-btn sub-btn--accept">
                          <Check size={16} aria-hidden /> Approve Custodian
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )
      )}

      {/* Tab 3: Members */}
      {tab === "users" && (
        <div className="adm-users-wrap">
          <div className="adm-users-toolbar">
            <div className="adm-search-box">
              <Search size={17} className="adm-search-icon" aria-hidden />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") loadUsers(search); }}
                placeholder="Search members by name or email..."
                className="adm-search-input"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => { setSearch(""); loadUsers(""); }}
                  className="adm-search-clear"
                  aria-label="Clear search"
                >
                  <X size={15} aria-hidden />
                </button>
              )}
            </div>

            <div className="cust-filter-pills" role="group" aria-label="Filter members">
              {[
                ["all", "All"],
                ["custodians", "Custodians"],
                ["verified", "Verified"],
                ["deactivated", "Deactivated"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={userFilter === id}
                  onClick={() => setUserFilter(id)}
                  className={`cust-pill${userFilter === id ? " is-active" : ""}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="cust-empty">
              <h3 className="cust-empty-title">No members found</h3>
              <p className="cust-empty-desc">Try a different search term or reset the filter.</p>
            </div>
          ) : (
            <div className="adm-list adm-list--compact">
              {filteredUsers.map(u => {
                const isSelf = u.id === currentUser?.id;
                const isMemberAdmin = u.account_type === "admin";
                const userDialects = (Array.isArray(u.custodian_dialects) ? u.custodian_dialects : [])
                  .map(id => dialects.find(d => d.id === id) || { id, name: id, color: "var(--ink-2)", bg: "var(--paper-warm)", seal: "" });

                return (
                  <article key={u.id} className={`adm-user-card${u.deactivated ? " is-deactivated" : ""}`}>
                    <div className="adm-user-main">
                      <span
                        className={`adm-avatar ${isMemberAdmin ? "adm-avatar--dark" : u.verified ? "adm-avatar--jade" : "adm-avatar--warm"}`}
                        aria-hidden
                      >
                        {initials(u.first_name, u.last_name, u.email)}
                      </span>
                      <div className="adm-user-info">
                        <div className="adm-user-name-row">
                          <Link href={`/member/${u.id}`} className="adm-user-name">
                            {`${u.first_name || ""} ${u.last_name || ""}`.trim() || "Unnamed member"}
                          </Link>
                          {isMemberAdmin && <span className="adm-tag adm-tag--admin">Admin</span>}
                          {u.verified && (
                            <span className="adm-tag adm-tag--verified">
                              <BadgeCheck size={13} aria-hidden /> Verified
                            </span>
                          )}
                          {u.deactivated && <span className="adm-tag adm-tag--danger">Deactivated</span>}
                        </div>
                        <div className="adm-user-meta">
                          <span>{u.email}</span>
                          <span>· {ROLE_LABELS[u.role] || u.role || "Member"}</span>
                          {u.created_at && <span>· Joined {formatDate(u.created_at)}</span>}
                        </div>
                        {userDialects.length > 0 && (
                          <div className="adm-user-dialects">
                            {userDialects.map(d => (
                              <span
                                key={d.id}
                                className="cust-dialect-pill"
                                style={{ "--d-color": d.color, "--d-bg": d.bg }}
                              >
                                {d.seal && <span className="cust-dialect-seal" lang="zh-Hans" aria-hidden>{d.seal}</span>}
                                {d.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="adm-user-actions">
                      <button
                        type="button"
                        onClick={() => toggleVerified(u)}
                        className={`adm-mini-btn ${u.verified ? "adm-mini-btn--jade" : "adm-mini-btn--ghost"}`}
                      >
                        <BadgeCheck size={15} aria-hidden />
                        {u.verified ? "Verified" : "Verify"}
                      </button>

                      {!isSelf && (
                        confirmDeactivate === u.id ? (
                          <div className="adm-confirm-group">
                            <button type="button" onClick={() => setConfirmDeactivate(null)} className="adm-mini-btn adm-mini-btn--ghost">
                              Cancel
                            </button>
                            <button type="button" onClick={() => toggleDeactivated(u)} className="adm-mini-btn adm-mini-btn--danger-solid">
                              Confirm
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => u.deactivated ? toggleDeactivated(u) : setConfirmDeactivate(u.id)}
                            className={`adm-mini-btn ${u.deactivated ? "adm-mini-btn--jade" : "adm-mini-btn--danger"}`}
                          >
                            <UserMinus size={15} aria-hidden />
                            {u.deactivated ? "Reactivate" : "Deactivate"}
                          </button>
                        )
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
