'use client';

import {
  Trophy, Languages, Users, Heart, Home, Smile, Plane, Clock,
  Utensils, Briefcase, MapPin, PawPrint, Coffee, User, CupSoda, Handshake,
  Hash, Waves, Car, Palette, Ruler, Flag, PersonStanding, Package, Sparkles,
  Repeat, MessageCircle, ScrollText, BookOpen,
} from "lucide-react";

export const CATEGORY_ICONS = {
  family: Users, body: Heart, daily_life: Home, emotions: Smile, travel: Plane,
  time: Clock, hawker: Utensils, hawker_culture: Utensils, profession: Briefcase,
  place: MapPin, animal: PawPrint, beverage: Coffee, language: Languages,
  other: BookOpen, person: User, drink: CupSoda, politeness: Handshake,
  food: Utensils, numbers: Hash, greetings: Waves, transport: Car, color: Palette,
  size: Ruler, singapore: Flag, verb: PersonStanding, noun: Package,
  adjective: Sparkles, adverb: Repeat, interjection: MessageCircle,
  by_pos: ScrollText,
};

// Topic names as learners read them. Dictionary tags and the static
// category list use ids like "emotions" or "interrogative"; these are the
// plain-English names shown on the topic tabs.
const TOPIC_LABELS = {
  emotions: "Feelings", interrogative: "Questions", daily_life: "Daily life",
  hawker: "Hawker", hawker_culture: "Hawker",
  more_words: "More words",
};
export function topicLabel(id, fallback) {
  if (TOPIC_LABELS[id]) return TOPIC_LABELS[id];
  if (fallback) return fallback;
  const s = String(id).replace(/[_\s]+/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

// The topics a beginner sees first; the rest sit behind "More topics".
export const MAIN_TOPICS = ["greetings", "family", "food", "numbers", "daily_life", "emotions", "time", "hawker"];

export function gradeFor(pct) {
  if (pct >= 80) return { label: "Excellent!", color: "#2F6B5A", bg: "#EAFAF1" };
  if (pct >= 60) return { label: "Good job!", color: "#8E44AD", bg: "#F5EEF8" };
  return { label: "Keep practising!", color: "#9A4A0A", bg: "#FEF9E7" };
}

// Shared completion/results screen used by every scored game (Story Quiz,
// Fill in Blank, Speed Round, Daily Challenge, Reverse Cards) so "finishing a
// game" always looks and behaves the same way.
export function ResultsScreen({ title, subtitle, score, total, extraLine, dialectColor = "#A3271F", actions = [] }) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const grade = gradeFor(pct);
  return (
    <div style={{ textAlign: "center" }} className="fade-up">
      <div style={{ marginBottom: 16, display: "flex", justifyContent: "center" }}><Trophy size={56} /></div>
      <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(1.625rem, 7vw, 2.25rem)", color: "#1B1511", marginBottom: 8 }}>{title}</h2>
      {subtitle && <p style={{ color: "#5E4F3E", fontSize: "0.9375rem", marginBottom: 32 }}>{subtitle}</p>}
      <div style={{ background: grade.bg, border: `2px solid ${grade.color}40`, borderRadius: 20, padding: "32px 24px", marginBottom: 32, maxWidth: 400, margin: "0 auto 32px" }}>
        <div style={{ fontSize: "3.5rem", fontWeight: 800, color: grade.color, fontFamily: "var(--font-serif)" }}>{score}<span style={{ fontSize: "1.75rem" }}>/{total}</span></div>
        <div style={{ fontSize: "1.25rem", color: grade.color, fontWeight: 700, marginTop: 4 }}>{grade.label}</div>
        <div style={{ fontSize: "0.875rem", color: "#5E4F3E", marginTop: 8 }}>{pct}% correct</div>
        {extraLine && <div style={{ fontSize: "0.875rem", color: grade.color, fontWeight: 600, marginTop: 8 }}>{extraLine}</div>}
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        {actions.map((a, i) => (
          <button key={i} className="btn-hover" onClick={a.onClick}
            style={{
              padding: "12px 24px", borderRadius: 10, fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
              display: "inline-flex", alignItems: "center", gap: 6,
              background: a.primary ? dialectColor : "white",
              color: a.primary ? "white" : dialectColor,
              border: a.primary ? "none" : `2px solid ${dialectColor}`,
            }}>
            {a.icon}{a.label}
          </button>
        ))}
      </div>
    </div>
  );
}
