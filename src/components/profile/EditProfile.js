'use client';

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mars, Venus } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { Bi } from "@/components/SignUpForm";
import NamePreview from "@/components/NamePreview";
import MatchPreferencesFields from "@/components/MatchPreferencesFields";
import { getAvatar } from "@/lib/avatar";
import { ROLE_OPTIONS } from "@/lib/signUpCopy";

const DIALECTS = ["Hokkien", "Cantonese", "Teochew", "Hakka", "Hainanese"];

const formFrom = u => ({
  firstName: u.firstName || "", lastName: u.lastName || "", username: u.username || "", occupation: u.occupation || "", email: u.email || "",
  // Until they pick one, the account says Hokkien: don't save that for them.
  languageInterest: (u.dialectPicked && u.languageInterest) || "",
  gender: u.gender || "", role: u.role || "mentee", dialectsKnown: u.dialectsKnown || [],
  intent: u.intent || "", offerings: u.offerings || [], availability: u.availability || [], formats: u.formats || [],
  region: u.region || "", interests: u.interests || [], proficiency: u.proficiency || "", bio: u.bio || "", huayKuan: u.huayKuan || "",
  heritageStory: u.heritageStory || "", leaderboardOptOut: !!u.leaderboardOptOut,
});

function Section({ id, title, children }) {
  return (
    <section className="set-card edit-part" aria-labelledby={`edit-${id}`}>
      <h2 id={`edit-${id}`} tabIndex={-1}>{title}</h2>
      {children}
    </section>
  );
}

// `part`: the section to open at. `atName`: start in the first-name field.
// Leaving with changes that aren't saved always asks first: Cancel, the Back
// button, a link, signing out from the menu, or closing the page.
export default function EditProfile({ part = "name", atName, credit, onClose }) {
  const { currentUser, saveProfile, authError, setAuthError, handleLogout } = useApp();
  const router = useRouter();
  const [start] = useState(() => formFrom(currentUser));
  const [form, setForm] = useState(start);
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(null); // what to do if they throw the changes away
  const dialog = useRef(null);
  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const dirty = JSON.stringify(form) !== JSON.stringify(start);

  const now = useRef({});
  const done = useRef(false); // saved or thrown away: nothing asks again on the way out
  useEffect(() => { now.current = { dirty: dirty && !done.current, onClose, handleLogout, router }; });

  useEffect(() => {
    setAuthError(null);
    const at = document.getElementById(atName ? "profile-first-name" : `edit-${part}`);
    if (part === "name" && !atName) window.scrollTo({ top: 0, behavior: "instant" });
    else at?.scrollIntoView({ block: atName ? "center" : "start", behavior: "instant" });
    at?.focus({ preventScroll: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps -- on opening only
  }, []);

  // Back closes the form, so it needs its own step in the history.
  const stepped = useRef(false);
  useEffect(() => {
    if (!stepped.current) { stepped.current = true; window.history.pushState(null, "", window.location.href); }
    const onBack = () => {
      if (!now.current.dirty) { now.current.onClose(); return; }
      window.history.pushState(null, "", window.location.href);
      setLeaving(() => () => window.history.back());
    };
    const onUnload = e => { if (now.current.dirty) e.preventDefault(); };
    const onClick = e => {
      if (!now.current.dirty || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest?.("a[href]");
      const signOut = e.target.closest?.(".site-nav button")?.textContent.trim() === "Sign out";
      if (!signOut && (!link || link.target === "_blank" || link.getAttribute("href").startsWith("#"))) return;
      e.preventDefault(); e.stopPropagation();
      setLeaving(() => () => {
        if (signOut) now.current.handleLogout();
        else if (link.origin === window.location.origin) now.current.router.push(link.pathname + link.search + link.hash);
        else window.location.assign(link.href);
        if (signOut || link.pathname === window.location.pathname) now.current.onClose();
      });
    };
    window.addEventListener("popstate", onBack);
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("popstate", onBack);
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => { if (leaving && !dialog.current?.open) dialog.current?.showModal(); }, [leaving]);

  function throwAway() {
    done.current = true;
    now.current.dirty = false;
    dialog.current?.close();
    leaving();
  }
  function cancel() {
    if (dirty) setLeaving(() => () => window.history.back());
    else window.history.back();
  }
  async function save(e) {
    e.preventDefault();
    setSaving(true);
    const ok = await saveProfile(form);
    setSaving(false);
    if (!ok) return;
    done.current = true;
    now.current.dirty = false;
    window.history.back();
  }

  const text = (key, id, label, more) => (
    <div className="edit-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" type="text" value={form[key]} onChange={e => set(key, e.target.value)} {...more} />
    </div>
  );
  const nameLabel = credit.ok && credit.mode === "first" ? "Name people will see" : "First name";

  return (
    <form className="edit-form" onSubmit={save} aria-labelledby="edit-title">
      <h1 id="edit-title">Edit profile</h1>

      <Section id="name" title="Your name">
        <div className="edit-two">
          {text("firstName", "profile-first-name", nameLabel, { autoComplete: "given-name" })}
          {text("lastName", "profile-last-name", "Last name", { autoComplete: "family-name" })}
        </div>
        {credit.ok && <NamePreview firstName={form.firstName} lastName={form.lastName} mode={credit.mode} alias={credit.alias} />}
        <div className="edit-field">
          <label htmlFor="profile-username">Username</label>
          <div className="edit-at">
            <span aria-hidden>@</span>
            <input id="profile-username" className="input" type="text" value={form.username} autoCapitalize="none" spellCheck={false} placeholder="pick a username" aria-describedby="profile-username-help"
              onChange={e => set("username", e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 30))} />
          </div>
          <p id="profile-username-help" className="edit-help">Lowercase letters, numbers and underscores. 3–30 characters.</p>
        </div>
        {text("occupation", "profile-occupation", "Occupation")}
      </Section>

      <Section id="dialects" title="Your dialects">
        <div className="edit-field">
          <label htmlFor="profile-dialect-interest">Dialect Interest (Optional)</label>
          <select id="profile-dialect-interest" className="input" value={form.languageInterest} onChange={e => set("languageInterest", e.target.value)}>
            <option value="">—  Not interested in learning</option>
            {DIALECTS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="edit-field" role="group" aria-labelledby="profile-dialects-known-label">
          <p id="profile-dialects-known-label" className="edit-label">Dialects I already know</p>
          <div className="pill-row">
            {DIALECTS.map(d => {
              const on = form.dialectsKnown.includes(d);
              return <button key={d} type="button" className="pill" aria-pressed={on} onClick={() => set("dialectsKnown", on ? form.dialectsKnown.filter(x => x !== d) : [...form.dialectsKnown, d])}>{on && "✓ "}{d}</button>;
            })}
          </div>
        </div>
      </Section>

      <Section id="about" title="About you">
        <div className="edit-field" role="group" aria-labelledby="profile-gender-label">
          <p id="profile-gender-label" className="edit-label">My gender <span>(optional, tap again to clear)</span></p>
          <div className="edit-choices">
            {[["male", Mars, "Male"], ["female", Venus, "Female"]].map(([val, Icon, label]) => (
              <button key={val} type="button" className="edit-choice" aria-pressed={form.gender === val} onClick={() => set("gender", form.gender === val ? "" : val)}>
                <Icon size={24} aria-hidden /><strong>{form.gender === val && "✓ "}{label}</strong>
              </button>
            ))}
          </div>
        </div>
        <div className="edit-field" role="group" aria-labelledby="profile-role-label">
          <p id="profile-role-label" className="edit-label">I am a</p>
          <div className="edit-choices">
            {ROLE_OPTIONS.map(({ value: val, more, ...label }) => (
              <button key={val} type="button" className="edit-choice" aria-pressed={form.role === val} onClick={() => set("role", val)}>
                <span className="edit-emoji" aria-hidden>{val === "both" || val === "none" ? "👤" : getAvatar(form.gender, val)}</span>
                <strong>{form.role === val && "✓ "}<Bi t={label} /></strong>
                <span><Bi t={more} /></span>
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section id="people" title="Finding people to talk to">
        <MatchPreferencesFields form={form} setForm={setForm} />
      </Section>

      <Section id="story" title="Your public page">
        <div className="edit-field">
          <label htmlFor="profile-heritage-story">My Dialect Journey</label>
          <textarea id="profile-heritage-story" className="input" rows={5} value={form.heritageStory} onChange={e => set("heritageStory", e.target.value.slice(0, 1000))}
            placeholder="Which dialect did your family speak? Why are you learning it? Share your story — it'll show on your public community profile." />
          <p className="edit-help">{form.heritageStory.length}/1000</p>
        </div>
        <label className="credit-name-option">
          <input type="checkbox" checked={form.leaderboardOptOut} onChange={e => set("leaderboardOptOut", e.target.checked)} />
          Hide me from public leaderboards
        </label>
      </Section>

      <div className="edit-bar">
        {authError && <p role="alert">{authError}</p>}
        <div>
          <span className="edit-state" role="status">{dirty ? "Not saved yet" : "No changes yet"}</span>
          <button type="button" className="btn btn-rule" onClick={cancel} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-ink" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </div>

      <dialog ref={dialog} className="edit-ask" aria-labelledby="edit-ask-title" onClose={() => setLeaving(null)}>
        <h2 id="edit-ask-title">You have changes that aren&apos;t saved</h2>
        <p>If you leave now, they&apos;ll be lost.</p>
        <button type="button" className="btn btn-ink" autoFocus onClick={() => dialog.current.close()}>Keep editing</button>
        <button type="button" className="btn btn-rule" onClick={throwAway}>Leave without saving</button>
      </dialog>
    </form>
  );
}
