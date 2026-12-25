'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

// "Needs a fix": words someone answered "Not quite" for on /check, about
// the entry as it is today, most-flagged by custodians first. For the CLO's
// weekly fix run; the CSV has the same rows. Server: api/admin/review/fixes.
export default function NeedsAFixPage() {
  const { currentUser, ready, showToast } = useApp();
  const [rows, setRows] = useState(null);
  const isAdmin = currentUser?.accountType === "admin";

  useEffect(() => {
    if (!isAdmin) return;
    let live = true;
    fetch("/api/admin/review/fixes", { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })
      .then(r => (r.ok ? r.json() : []))
      .then(d => { if (live) setRows(Array.isArray(d) ? d : []); })
      .catch(() => { if (live) setRows([]); });
    return () => { live = false; };
  }, [isAdmin]);

  async function downloadCsv() {
    try {
      const res = await fetch("/api/admin/review/fixes?format=csv", { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url; a.download = "needs-a-fix.csv"; a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Couldn't download the list", "error");
    }
  }

  if (!ready) return null;
  if (!isAdmin) {
    return (
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "80px 24px", textAlign: "center" }}>
        <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", color: "#1B1511" }}>Admin access required</h1>
      </div>
    );
  }

  const cell = { padding: "10px 8px", borderBottom: "1px solid #EBE1CF", fontSize: "0.875rem", verticalAlign: "top", textAlign: "left" };
  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 20px" }}>
      <Link href="/admin" style={{ color: "#A3271F", fontWeight: 600, display: "inline-flex", alignItems: "center", minHeight: 44 }}>← Admin</Link>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.75rem", color: "#1B1511", margin: "4px 0 8px" }}>Needs a fix</h1>
      <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", lineHeight: 1.55, margin: "0 0 16px" }}>
        Words checkers answered &quot;Not quite&quot; for. Answers about an older version of a word drop off once it&apos;s fixed.
        Custodians&apos; answers sort first.
      </p>
      <button type="button" onClick={downloadCsv}
        style={{ minHeight: 44, padding: "0 18px", borderRadius: "var(--radius-sharp)", background: "var(--vermilion)", color: "var(--folio)", border: "none", fontSize: "0.9375rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginBottom: 16 }}>
        Download CSV for the CLO
      </button>

      {rows === null ? (
        <p style={{ fontSize: "0.9375rem", color: "#5E4F3E" }}>Loading…</p>
      ) : rows.length === 0 ? (
        <div className="card" style={{ padding: 24, textAlign: "center", color: "#5E4F3E" }}>Nothing flagged yet.</div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 640, background: "var(--folio)" }}>
            <thead>
              <tr>
                {["Word", "Dialect", "Not quite", "By custodians", "Wrong word", "Said differently", "Wrong meaning", "Also said", "Recordings"].map(h => (
                  <th key={h} style={{ ...cell, fontWeight: 700, color: "#6E5B46" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.entryId}>
                  <td style={cell}>
                    <Link href={`/dictionary?word=${encodeURIComponent(r.entryId)}`} style={{ color: "#1B1511", fontWeight: 700 }}>
                      <span style={{ fontFamily: "var(--font-chinese)" }}>{r.characters}</span> {r.romanisation}
                    </Link>
                    <div style={{ color: "#5E4F3E" }}>{r.english}</div>
                    {r.proposed && (
                      <div style={{ marginTop: 6, color: "#2F6B5A", fontWeight: 600 }}>
                        Fix: {[...r.proposed.spelling, ...r.proposed.romanisation, ...r.proposed.definition].join(" · ")}
                        {r.proposed.notes.length > 0 && <div style={{ fontWeight: 400, color: "#5E4F3E" }}>{r.proposed.notes.join(" · ")}</div>}
                      </div>
                    )}
                  </td>
                  <td style={cell}>{r.dialect}</td>
                  <td style={cell}>{r.notQuite}</td>
                  <td style={cell}>{r.byCustodians}</td>
                  <td style={cell}>{r.word}</td>
                  <td style={cell}>{r.sound}</td>
                  <td style={cell}>{r.meaning}</td>
                  <td style={cell}>{r.alsoSaid}</td>
                  <td style={cell}>{r.recordings.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
