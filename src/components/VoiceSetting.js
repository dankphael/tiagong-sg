'use client';

import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import PrivateVoiceNote from "@/components/PrivateVoiceNote";

// Profile: change the answer to "Can everyone hear your voice?" (first asked
// on /check). Changing to No asks first, because it hides the recordings
// already public and changing back doesn't bring them back. Members whose
// account doesn't show they're 18 or over can only make old ones private.
const zh = { fontFamily: "var(--font-chinese)", display: "block" };

export default function VoiceSetting() {
  const { currentUser, setCurrentUser, showToast, refreshOverlay } = useApp();
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const why = currentUser?.voicePrivate || null;
  const [hasPublic, setHasPublic] = useState(false);

  useEffect(() => {
    if (why !== "age") return;
    let live = true;
    fetch("/api/users/voice-consent", { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (live) setHasPublic(d?.publicRecordings > 0); })
      .catch(() => {});
    return () => { live = false; };
  }, [why]);

  async function save(voicePublic) {
    setSaving(true); setError(false);
    try {
      const res = await fetch("/api/users/voice-consent", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        body: JSON.stringify({ voicePublic }),
      });
      if (!res.ok) throw new Error();
      const d = await res.json();
      setCurrentUser(u => (u ? { ...u, voicePrivate: d.voicePrivate } : u));
      setAsking(false);
      showToast(voicePublic ? "已经保存。新的录音会公开。Saved. New recordings will be public." : "已经保存。您的录音现在不公开了。Saved. Your recordings aren't public now.", "success");
      if (!voicePublic) { setHasPublic(false); refreshOverlay(); }
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <fieldset className="credit-name" disabled={saving}>
      <legend className="credit-name-title"><span lang="zh-Hans" style={zh}>可以让大家听到您的声音吗？</span>Can everyone hear your voice?</legend>
      {why === "age" ? (
        <>
          <PrivateVoiceNote reason="age" more={hasPublic} />
          {hasPublic && !asking && (
            <button type="button" className="btn-secondary" style={{ width: "100%", minHeight: 48, marginTop: 12 }} onClick={() => setAsking(true)}>
              <span><span lang="zh-Hans" style={zh}>不再公开我以前的录音</span>Make my old recordings private</span>
            </button>
          )}
          {hasPublic && asking && (
            <div role="alertdialog" aria-labelledby="hide-old" aria-describedby="hide-old-what" style={{ padding: 14, borderRadius: "var(--radius-sharp)", background: "#FDF1EF", border: "2px solid #A3271F", marginTop: 12 }}>
              <p id="hide-old" style={{ margin: "0 0 8px", fontSize: "1.125rem", fontWeight: 700, lineHeight: 1.45 }}><span lang="zh-Hans" style={zh}>要让您以前的录音不再公开吗？</span>Make your old recordings private?</p>
              <p id="hide-old-what" style={{ margin: "0 0 12px", fontSize: "1.0625rem", lineHeight: 1.5 }}>
                <span lang="zh-Hans" style={zh}>以后只有您自己和检查的人能听到。这些录音不能再改回公开。别人用您的链接录的音不受影响。</span>
                Only you and the people checking words will be able to hear them. You can&apos;t make them public again. Recordings other people made through your links don&apos;t change.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <button type="button" className="btn-primary" style={{ flex: "1 1 130px", minHeight: 48 }} onClick={() => save(false)}><span lang="zh-Hans">不再公开</span> {saving ? "Saving…" : "Make them private"}</button>
                <button type="button" autoFocus className="btn-secondary" style={{ flex: "1 1 130px", minHeight: 48 }} onClick={() => setAsking(false)}><span lang="zh-Hans">不改</span> Cancel</button>
              </div>
            </div>
          )}
          {error && <p className="credit-name-error" role="alert"><span lang="zh-Hans">没有保存。请再试一次。</span>Not saved. Please try again.</p>}
        </>
      ) : (
        <>
          {[[true, "可以。大家都能听到我的录音。", "Yes. Anyone can hear my recordings."], [false, "不可以。只有检查的人能听到。", "No. Only the people checking words can hear them."]].map(([v, cn, en]) => (
            <label key={en} className="credit-name-option" style={{ marginBottom: 10 }}>
              <input type="radio" name="voice-public" checked={asking ? !v : v === !why}
                onChange={() => (v ? (asking ? setAsking(false) : save(true)) : setAsking(true))} />
              <span><span lang="zh-Hans" style={zh}>{cn}</span>{en}</span>
            </label>
          ))}
          {why === "said_no" && (
            <p className="credit-name-help"><span lang="zh-Hans" style={zh}>如果改成“可以”，只有新的录音会公开。以前的录音还是不公开。</span>If you change to Yes, only new recordings are public. Earlier ones stay private.</p>
          )}
          {asking && (
            <div role="alertdialog" aria-labelledby="voice-no" style={{ padding: 14, borderRadius: "var(--radius-sharp)", background: "#FDF1EF", border: "2px solid #A3271F", marginTop: 8 }}>
              <p id="voice-no" style={{ margin: "0 0 12px", fontSize: "1.0625rem", lineHeight: 1.5 }}>
                <strong lang="zh-Hans" style={zh}>您以前的录音也不会再公开。以后就算改回“可以”，这些录音也不会再公开。别人用您的链接录的音不受影响。</strong>
                The recordings you&apos;ve already made stop being public too. If you change back to Yes later, they stay private. Recordings other people made through your links don&apos;t change.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <button type="button" autoFocus className="btn-secondary" style={{ flex: "1 1 130px", minHeight: 48 }} onClick={() => setAsking(false)}><span lang="zh-Hans">不改</span> Cancel</button>
                <button type="button" className="btn-primary" style={{ flex: "1 1 130px", minHeight: 48 }} onClick={() => save(false)}><span lang="zh-Hans">改成“不可以”</span> {saving ? "Saving…" : "Change to No"}</button>
              </div>
            </div>
          )}
          {error && <p className="credit-name-error" role="alert"><span lang="zh-Hans">没有保存。请再试一次。</span>Not saved. Please try again.</p>}
        </>
      )}
    </fieldset>
  );
}
