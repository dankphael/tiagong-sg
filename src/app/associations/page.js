'use client';

import { Landmark, MapPin, Phone, MessageCircle, Printer, Clock, Mail, Globe, Building2 } from "lucide-react";
import Link from "next/link";
import { dialects, huayKuan, sfcca } from "@/data/staticData";
import Signboard from "@/components/Signboard";
import Image from "next/image";

// Each association's seal (public/icons/seal-*.svg), by its dialect.
const SEALS = ["hokkien", "teochew", "cantonese", "hakka", "hainanese", "foochow"];

// "+65 6222 8212 (Main)" -> { number: "+65 6222 8212", note: "Main" }
function phoneParts(text) {
  const m = text.match(/^([+\d\s]+?)\s*(?:\((.+)\))?$/);
  return m ? { number: m[1].trim(), note: m[2] || null } : { number: text, note: null };
}
const digits = number => number.replace(/\D/g, "");

function ContactButton({ icon: Icon, label, detail, ...props }) {
  return (
    <a className="assoc-contact" {...props}>
      <Icon size={18} aria-hidden="true" />
      <span className="assoc-contact-label">{label}</span>
      <span className="assoc-contact-detail">{detail}</span>
    </a>
  );
}

// Not for Foochow: we don't teach it.
function DialectLinks({ id }) {
  const d = dialects.find(x => x.id === id);
  if (!d) return null;
  return (
    <div className="assoc-learn">
      <Link href={`/learn/${d.id}`}>Learn {d.name} →</Link>
      <Link href={`/record/start/${d.id}`} prefetch={false}>Record {d.name} words →</Link>
    </div>
  );
}

export default function AssociationsPage() {
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px" }} className="assoc-page">

      {/* Header */}
      <div className="assoc-banner">
        <Image src="/images/page-associations.webp" alt="Illustration: the courtyard of a clan association hall, with red lanterns and an ancestral altar" fill sizes="(max-width: 1100px) 100vw, 1060px" preload />
      </div>
      <Signboard className="page-signboard" chinese="会馆" eyebrow="Huay kuan" title="Clan associations">
        The huay kuan of Singapore&apos;s dialect communities, guardians of language, culture and identity since the 1800s.
      </Signboard>

      {/* DIRECTORY */}
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.75rem", fontWeight: 700, color: "#1B1511", marginBottom: 4 }}>Directory</h2>
        <p style={{ fontSize: "1rem", color: "#6E5B46" }}>Full contact and background information for each huay kuan</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(340px, 100%), 1fr))", gap: 20 }}>
        {huayKuan.map(hk => (
          <div key={hk.id}
            style={{ background: "white", borderRadius: 18, border: "1.5px solid #E3D7C3", padding: "22px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s" }}
            className="btn-hover">
            {/* Card header */}
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 14 }}>
              {SEALS.includes(hk.dialect) && (
                <Image src={`/icons/seal-${hk.dialect}.svg`} alt="" width={48} height={48} unoptimized style={{ flexShrink: 0 }} />
              )}
              <div style={{ flex: 1 }}>
                <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "1.0625rem", fontWeight: 700, color: "#1B1511", lineHeight: 1.3, margin: "0 0 4px" }}>{hk.name}</h3>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ background: `${hk.color}18`, border: `1.5px solid ${hk.color}44`, borderRadius: 20, padding: "2px 9px", fontSize: "0.875rem", color: hk.color, fontWeight: 700 }}>{hk.dialectLabel}</span>
                  {hk.founded && <span style={{ fontSize: "0.875rem", color: "#6E5B46", padding: "2px 0" }}>est. {hk.founded}</span>}
                  {hk.members && <span style={{ fontSize: "0.875rem", color: "#6E5B46", padding: "2px 0" }}>· {hk.members} members</span>}
                </div>
              </div>
            </div>

            {/* Description */}
            <p style={{ fontSize: "1rem", color: "#5E4F3E", lineHeight: 1.65, marginBottom: 16, borderLeft: `3px solid ${hk.color}40`, paddingLeft: 10 }}>{hk.description}</p>

            {/* Address and hours, then one full-width button per way to get in touch */}
            <div className="assoc-facts">
              <div><MapPin size={16} aria-hidden="true" /><span>{hk.address}</span></div>
              {hk.hours && <div><Clock size={16} aria-hidden="true" /><span>{hk.hours}</span></div>}
              {hk.fax && <div><Printer size={16} aria-hidden="true" /><span>Fax {hk.fax}</span></div>}
            </div>
            <div className="assoc-contacts">
              {(hk.tel || []).map(t => {
                const { number, note } = phoneParts(t);
                return <ContactButton key={t} icon={Phone} label={note ? `Call (${note})` : "Call"} detail={number} href={`tel:+${digits(number)}`} />;
              })}
              {(hk.hallRental || []).map(t => (
                <ContactButton key={t} icon={Building2} label="Call (hall rental)" detail={t} href={`tel:+${digits(t)}`} />
              ))}
              {hk.whatsapp && (
                <ContactButton icon={MessageCircle} label="WhatsApp" detail={hk.whatsapp} href={`https://wa.me/${digits(hk.whatsapp)}`} target="_blank" rel="noopener noreferrer" />
              )}
              {hk.email && <ContactButton icon={Mail} label="Email" detail={hk.email} href={`mailto:${hk.email}`} />}
              {hk.website && <ContactButton icon={Globe} label="Website" detail={hk.website} href={hk.websiteUrl} target="_blank" rel="noopener noreferrer" />}
            </div>
            <DialectLinks id={hk.dialect} />
          </div>
        ))}
      </div>

      {/* SFCCA footnote */}
      <div style={{ marginTop: 36, padding: "18px 22px", background: "#FDF6EE", borderRadius: 14, border: "1px solid #EDE0CC", fontSize: "1rem", color: "#5E4F3E", lineHeight: 1.7 }}>
        <strong style={{ color: "#1B1511" }}><Landmark size={16} /> Singapore Federation of Chinese Clan Associations (SFCCA)</strong><br/>
        The umbrella body that unites over 200 Chinese clan associations in Singapore. Most of the huay kuan listed here are founding or key member associations of the SFCCA, which works to preserve Chinese culture, language, and heritage across all dialect groups.
        <div className="assoc-contacts" style={{ marginTop: 14, maxWidth: 420 }}>
          <ContactButton icon={Phone} label="Call" detail={sfcca.tel} href={`tel:+${digits(sfcca.tel)}`} />
          <ContactButton icon={Globe} label="Website" detail={sfcca.website} href={sfcca.websiteUrl} target="_blank" rel="noopener noreferrer" />
        </div>
      </div>

      {/* Non-affiliation disclaimer */}
      <div style={{ marginTop: 16, padding: "16px 22px", background: "#FBF2F0", borderRadius: 14, border: "1px solid #E9D3CD", fontSize: "0.9375rem", color: "#7A5C55", lineHeight: 1.7 }}>
        <strong style={{ color: "#8A3324" }}>Disclaimer:</strong> tiagongSG is an independent, community-driven social project. We are <strong>not affiliated with, endorsed by, or officially connected to</strong> any of the huay kuan listed above, the Singapore Federation of Chinese Clan Associations (SFCCA), or any of their member associations. All association details are shared for public reference and heritage-awareness purposes only. If you represent one of these organisations and would like something corrected or removed, please <Link href="/about#contact" style={{ color: "#A3271F", fontWeight: 700, textDecoration: "underline", padding: "10px 0" }}>reach out to us</Link>.
      </div>
    </div>
  );
}
