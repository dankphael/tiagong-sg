'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Download } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";

// "Needs a fix": words marked "Not quite" about the entry as it is today,
// most-flagged by custodians first. For periodic linguistics review; the CSV
// has the same rows. Server: api/admin/review/fixes.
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
      const res = await fetch("/api/admin/review/fixes?format=csv", {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = "needs-a-fix.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Couldn't download the list", "error");
    }
  }

  if (!ready) return null;
  if (!isAdmin) {
    return (
      <div className="adm-page">
        <section className="adm-gate">
          <span className="adm-seal adm-seal--lg" lang="zh-Hans" aria-hidden>管</span>
          <h1 className="adm-gate-title">Admin access required</h1>
          <p className="adm-gate-desc">This page is restricted to platform administrators.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="adm-page">
      <div className="adm-subhead">
        <div>
          <Link href="/admin" className="adm-back-link">
            <ArrowLeft size={16} aria-hidden /> Back to Admin
          </Link>
          <h1 className="adm-subhead-title">Flagged Words &amp; Fixes</h1>
          <p className="adm-subhead-desc">
            Entries flagged for spelling, sound, or meaning corrections. Answers drop off automatically once an entry is updated; custodian flags sort first.
          </p>
        </div>
        <button type="button" onClick={downloadCsv} className="cust-cta cust-cta--primary">
          <Download size={16} aria-hidden /> Download CSV
        </button>
      </div>

      {rows === null ? (
        <div className="adm-skeleton-card shimmer" style={{ height: 220 }} />
      ) : rows.length === 0 ? (
        <div className="cust-empty">
          <div className="cust-empty-icon" aria-hidden>
            <CheckCircle2 size={28} />
          </div>
          <h2 className="cust-empty-title">Nothing flagged yet</h2>
          <p className="cust-empty-desc">Entries needing review will appear here for bulk inspection or CSV export.</p>
        </div>
      ) : (
        <div className="adm-table-card">
          <div className="adm-table-scroll">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Word</th>
                  <th>Dialect</th>
                  <th>Total</th>
                  <th>Custodians</th>
                  <th>Word</th>
                  <th>Sound</th>
                  <th>Meaning</th>
                  <th>Also said</th>
                  <th>Audio</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => {
                  const d = dialects.find(x => x.id === r.dialect);
                  return (
                    <tr key={r.entryId}>
                      <td>
                        <Link href={`/dictionary?word=${encodeURIComponent(r.entryId)}`} className="adm-table-word">
                          <span className="adm-table-zh" lang="zh-Hant">{r.characters}</span>
                          <span className="romanized">{r.romanisation}</span>
                        </Link>
                        <div className="adm-table-en">{r.english}</div>
                        {r.proposed && (
                          <div className="adm-table-fix">
                            Fix: {[...r.proposed.spelling, ...r.proposed.romanisation, ...r.proposed.definition].join(" · ")}
                            {r.proposed.notes.length > 0 && (
                              <div className="adm-table-fix-note">{r.proposed.notes.join(" · ")}</div>
                            )}
                          </div>
                        )}
                      </td>
                      <td>
                        {d ? (
                          <span className="cust-dialect-pill" style={{ "--d-color": d.color, "--d-bg": d.bg }}>
                            <span className="cust-dialect-seal" lang="zh-Hans" aria-hidden>{d.seal}</span>
                            {d.name}
                          </span>
                        ) : r.dialect}
                      </td>
                      <td className="adm-num">{r.notQuite}</td>
                      <td className="adm-num">{r.byCustodians}</td>
                      <td className="adm-num">{r.word}</td>
                      <td className="adm-num">{r.sound}</td>
                      <td className="adm-num">{r.meaning}</td>
                      <td className="adm-num">{r.alsoSaid}</td>
                      <td className="adm-num">{r.recordings.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
