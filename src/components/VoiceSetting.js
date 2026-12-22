'use client';

import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import PrivateVoiceNote from "@/components/PrivateVoiceNote";

// Profile: change the answer to "Can everyone hear your voice?" (first asked
// on /check). Changing to No asks first, because it hides the recordings
// already public and changing back doesn't bring them back.
const zh = { fontFamily: "var(--font-chinese)", display: "block" };

export default function VoiceSetting() {
  const { currentUser, setCurrentUser, showToast, refreshOverlay } = useApp();
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const why = currentUser?.voicePrivate || null;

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
      showToast(voicePublic ? "Saved. New recordings will be public." : "Saved. Your recordings aren't public now.", "success");
      if (!voicePublic) refreshOverlay();
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <fieldset className="credit-name" disabled={saving}>
      <legend className="credit-name-title"><span lang="zh-Hans" style={zh}>可以让大家听到您的声音吗？</span>Can everyone hear your voice?</legend>
      {why === "age" ? <PrivateVoiceNote reason="age" /> : (
        <>
          {[[true, "可以", "Yes. Anyone can hear my recordings."], [false, "不可以", "No. Only the people checking words can hear them."]].map(([v, cn, en]) => (
            <label key={en} className="credit-name-option">
              <input type="radio" name="voice-public" checked={asking ? !v : v === !why}
                onChange={() => (v ? (asking ? setAsking(false) : save(true)) : setAsking(true))} />
              <span><span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)", marginRight: 6 }}>{cn}</span>{en}</span>
            </label>
          ))}
          {why === "said_no" && (
            <p className="credit-name-help"><span lang="zh-Hans" style={zh}>如果改成“可以”，只有新的录音会公开。以前的录音还是不公开。</span>If you change to Yes, only new recordings are public. Earlier ones stay private.</p>
          )}
          {asking && (
            <div role="alertdialog" aria-labelledby="voice-no" style={{ padding: 14, borderRadius: 12, background: "#FDF1EF", border: "2px solid #A3271F", marginTop: 8 }}>
              <p id="voice-no" style={{ margin: "0 0 12px", fontSize: "1.0625rem", lineHeight: 1.5 }}>
                <strong lang="zh-Hans" style={zh}>您以前的录音也不会再公开。以后就算改回“可以”，这些录音也不会再公开。</strong>
                The recordings you&apos;ve already made stop being public too. If you change back to Yes later, they stay private.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <button type="button" autoFocus className="btn-secondary" style={{ flex: "1 1 130px", minHeight: 48 }} onClick={() => setAsking(false)}><span lang="zh-Hans">不改</span> Cancel</button>
                <button type="button" className="btn-primary" style={{ flex: "1 1 130px", minHeight: 48 }} onClick={() => save(false)}><span lang="zh-Hans">确定</span> {saving ? "Saving…" : "Change to No"}</button>
              </div>
            </div>
          )}
          {error && <p className="credit-name-error" role="alert"><span lang="zh-Hans">没有保存。</span>Not saved. Please try again.</p>}
        </>
      )}
    </fieldset>
  );
}
