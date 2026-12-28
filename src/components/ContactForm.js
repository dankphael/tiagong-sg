'use client';

import { useState } from "react";
import { Mail, Copy } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/contact";

// About, #contact. The form only prepares an email: nothing goes to our
// server. Wording: C19 in the CMO's prescription copy.
const TOPICS = ["General feedback", "My recordings or privacy", "A clan association's details", "Partnership", "Language Custodian application", "Something else"];

export default function ContactForm() {
  const [f, setF] = useState({ name: "", reply: "", topic: TOPICS[0], message: "" });
  const [note, setNote] = useState(null); // "empty" | "copied" | "failed"
  const set = k => e => { setF(v => ({ ...v, [k]: e.target.value })); setNote(null); };

  const subject = `tiagongSG: ${f.topic}`;
  const body = [f.message.trim(), [f.name.trim(), f.reply.trim()].filter(Boolean).join("\n")].filter(Boolean).join("\n\n");
  const q = encodeURIComponent;
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${q(subject)}&body=${q(body)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${q(CONTACT_EMAIL)}&su=${q(subject)}&body=${q(body)}`;

  // Links stay links, but not until there's something to send.
  function needMessage(e) {
    if (f.message.trim()) return true;
    e.preventDefault();
    setNote("empty");
    document.getElementById("contact-message")?.focus();
    return false;
  }
  async function copy(e) {
    if (!needMessage(e)) return;
    try { await navigator.clipboard.writeText(`${subject}\n\n${body}`); setNote("copied"); } catch { setNote("failed"); }
  }

  return (
    <form className="contact-form" onSubmit={e => e.preventDefault()}>
      <div className="contact-form-pair">
        <label>Name<input className="input" autoComplete="name" value={f.name} onChange={set("name")} /></label>
        <label>Email or WhatsApp number<input className="input" value={f.reply} onChange={set("reply")} /></label>
      </div>
      <label>Topic
        <select className="input" value={f.topic} onChange={set("topic")}>{TOPICS.map(t => <option key={t}>{t}</option>)}</select>
      </label>
      <label htmlFor="contact-message">Message</label>
      <textarea id="contact-message" className="input" rows={5} value={f.message} onChange={set("message")} aria-invalid={note === "empty"} aria-describedby="contact-note" />
      <p>Your message isn&apos;t sent yet. Choose how to send it, then press Send there.</p>
      <div className="contact-form-send">
        <a className="btn-primary btn-lg" href={mailto} onClick={needMessage}><Mail size={18} aria-hidden="true" /> Open in your email app</a>
        <a className="btn-secondary btn-lg" href={gmail} target="_blank" rel="noopener noreferrer" onClick={needMessage}>Open in Gmail</a>
        <button type="button" className="btn-secondary btn-lg" onClick={copy}><Copy size={18} aria-hidden="true" /> Copy message</button>
      </div>
      <p id="contact-note" role="status" className={note === "empty" || note === "failed" ? "contact-form-error" : undefined}>
        {note === "empty" ? "Please write a message first."
          : note === "failed" ? "Couldn't copy. Press and hold your message to copy it."
          : note === "copied" ? `Copied. Now paste it into an email to ${CONTACT_EMAIL}.`
          : `Or paste it into an email to ${CONTACT_EMAIL}.`}
      </p>
    </form>
  );
}
