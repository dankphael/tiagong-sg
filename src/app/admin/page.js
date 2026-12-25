'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import FamilyHeldNotice from "@/components/admin/FamilyHeldNotice";
import { useApp } from "@/components/AppProvider";
import Masthead from "@/components/Masthead";
import ReportsTab from "@/components/admin/ReportsTab";

export default function AdminPage() {
  const { currentUser, ready, showToast, setRegisteredUsers } = useApp();
  const [tab, setTab] = useState("reports");
  const [openReports, setOpenReports] = useState(null);
  const [loading, setLoading] = useState(true);

  const [applications, setApplications] = useState([]);
  const [rejectingId, setRejectingId] = useState(null);

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState(null); // user id pending confirmation

  const isAdmin = currentUser?.accountType === "admin";

  async function loadApplications() {
    const token = localStorage.getItem("auth_token");
    if (!token) { setLoading(false); return; }
    try {
      const res = await fetch("/api/admin/applications", { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setApplications(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to load applications:", e);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers(searchTerm = "") {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    try {
      const params = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "";
      const res = await fetch(`/api/admin/users${params}`, { headers: { Authorization: `Bearer ${token}` } });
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
    if (isAdmin) loadApplications();
    else setLoading(false);
  }, [currentUser?.id, isAdmin]);

  useEffect(() => {
    if (isAdmin && tab === "users" && !usersLoaded) loadUsers();
  }, [isAdmin, tab, usersLoaded]);

  async function reviewApplication(id, action, note) {
    const token = localStorage.getItem("auth_token");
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
    } catch (e) {
      console.error("Failed to review application:", e);
      showToast("Network error — please try again", "error");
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
        .then(users => setRegisteredUsers(Array.isArray(users) ? users : []))
        .catch(err => console.error("Failed to refresh profiles:", err));
    } catch (e) {
      setUsers(u => u.map(x => x.id === user.id ? { ...x, deactivated: user.deactivated } : x));
      console.error("Failed to update user:", e);
      showToast("Network error — please try again", "error");
    }
  }

  if (!ready || loading) {
    return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[0, 1, 2].map(i => <div key={i} className="card shimmer" style={{ padding: 20, height: 100, background: "#EBE1CF" }} />)}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "80px 24px", textAlign: "center" }}>
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.75rem", color: "#1B1511", marginBottom: 12 }}>Admin Access Required</div>
        <p style={{ color: "#6E5B46", fontSize: "0.875rem" }}>This page is restricted to platform administrators.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px" }}>
      <Masthead title="Manage tiagongSG" chinese="管理">
        <Link href="/custodian" style={{ color: "var(--vermilion)", fontWeight: 600 }}>Review the contribution queue for all dialects →</Link>
        <br />
        <Link href="/admin/fixes" style={{ color: "var(--vermilion)", fontWeight: 600 }}>Words checkers said need a fix →</Link>
      </Masthead>

      <FamilyHeldNotice />

      <div className="tabs" style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
        {[["reports", openReports == null ? "Reports" : `Reports (${openReports})`], ["applications", `Applications (${applications.length})`], ["users", "Users"]].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={tab === id ? "active" : ""}
            style={{ padding: "9px 18px", borderRadius: "var(--radius-sharp)", background: tab === id ? "#A3271F" : "white", color: tab === id ? "white" : "#5E4F3E", fontSize: "0.875rem", border: "2px solid " + (tab === id ? "#A3271F" : "#E3D7C3"), fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            {label}
          </button>
        ))}
      </div>

      {tab === "reports" && <ReportsTab onCount={setOpenReports} />}

      {tab === "applications" && (
        applications.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 24px", color: "var(--color-text-muted)" }}>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.5rem", color: "#1B1511", marginBottom: 8 }}>No pending applications</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {applications.map(app => (
              <div key={app.id} className="card" style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.9375rem", color: "#1B1511" }}>{app.first_name} {app.last_name}</div>
                    <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>{app.email}</div>
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>{new Date(app.created_at).toLocaleDateString()}</div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                  {(Array.isArray(app.dialects) ? app.dialects : []).map(d => (
                    <span key={d} style={{ fontSize: "0.875rem", background: "#F5F0EA", color: "#5E4F3E", padding: "3px 10px", borderRadius: "var(--radius-sharp)", fontWeight: 600, textTransform: "capitalize" }}>{d}</span>
                  ))}
                </div>
                {app.background && (
                  <div style={{ fontSize: "0.875rem", color: "#1B1511", marginBottom: 6 }}><strong>Background:</strong> {app.background}</div>
                )}
                {app.credentials && (
                  <div style={{ fontSize: "0.875rem", color: "#1B1511", marginBottom: 6 }}><strong>Credentials:</strong> {app.credentials}</div>
                )}
                {app.huay_kuan && (
                  <div style={{ fontSize: "0.875rem", color: "#1B1511", marginBottom: 10 }}><strong>Huay kuan:</strong> {app.huay_kuan}</div>
                )}

                {rejectingId === app.id ? (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setRejectingId(null)}
                      style={{ flex: 1, padding: "9px", borderRadius: "var(--radius-sharp)", background: "#F5F0EA", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", color: "#5E4F3E" }}>
                      Cancel
                    </button>
                    <button onClick={() => reviewApplication(app.id, "reject")}
                      style={{ flex: 1, padding: "9px", borderRadius: "var(--radius-sharp)", background: "#A3271F", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                      Confirm Reject
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setRejectingId(app.id)}
                      style={{ flex: 1, padding: "9px", borderRadius: "var(--radius-sharp)", background: "#FDEDEC", color: "#A3271F", border: "1px solid #A3271F40", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                      Reject
                    </button>
                    <button onClick={() => reviewApplication(app.id, "approve")}
                      style={{ flex: 1, padding: "9px", borderRadius: "var(--radius-sharp)", background: "#2F6B5A", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                      Approve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {tab === "users" && (
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") loadUsers(search); }}
              placeholder="Search by name or email..." className="input" style={{ flex: 1 }} />
            <button onClick={() => loadUsers(search)} className="btn-secondary">Search</button>
          </div>

          {!Array.isArray(users) || users.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 24px", color: "var(--color-text-muted)" }}>
              <p style={{ fontSize: "0.875rem" }}>No users found.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {users.map(u => (
                <div key={u.id} className="card" style={{ padding: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "#1B1511" }}>
                      {u.first_name} {u.last_name}
                      {u.account_type === "admin" && <span style={{ marginLeft: 8, fontSize: "0.875rem", background: "#1B1511", color: "#F4EDE1", padding: "2px 8px", borderRadius: "var(--radius-sharp)", fontWeight: 700 }}>ADMIN</span>}
                      {u.deactivated && <span style={{ marginLeft: 8, fontSize: "0.875rem", background: "#FDEDEC", color: "#A3271F", padding: "2px 8px", borderRadius: "var(--radius-sharp)", fontWeight: 700 }}>DEACTIVATED</span>}
                    </div>
                    <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>{u.email} · {u.role}</div>
                    {Array.isArray(u.custodian_dialects) && u.custodian_dialects.length > 0 && (
                      <div style={{ fontSize: "0.875rem", color: "#5E4F3E", marginTop: 2 }}>Custodian: {u.custodian_dialects.join(", ")}</div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button onClick={() => toggleVerified(u)}
                      style={{ padding: "7px 14px", borderRadius: "var(--radius-sharp)", background: u.verified ? "#EAFAF1" : "#F5F0EA", color: u.verified ? "#2F6B5A" : "#5E4F3E", border: "1px solid " + (u.verified ? "#2F6B5A40" : "#E3D7C3"), fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                      {u.verified ? "✓ Verified" : "Verify"}
                    </button>
                    {confirmDeactivate === u.id ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => setConfirmDeactivate(null)}
                          style={{ padding: "7px 10px", borderRadius: "var(--radius-sharp)", background: "#F5F0EA", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", color: "#5E4F3E" }}>
                          Cancel
                        </button>
                        <button onClick={() => toggleDeactivated(u)}
                          style={{ padding: "7px 10px", borderRadius: "var(--radius-sharp)", background: "#A3271F", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                          Confirm
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => u.deactivated ? toggleDeactivated(u) : setConfirmDeactivate(u.id)}
                        style={{ padding: "7px 14px", borderRadius: "var(--radius-sharp)", background: u.deactivated ? "#EAFAF1" : "#FDEDEC", color: u.deactivated ? "#2F6B5A" : "#A3271F", border: "1px solid " + (u.deactivated ? "#2F6B5A40" : "#A3271F40"), fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                        {u.deactivated ? "Reactivate" : "Deactivate"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
