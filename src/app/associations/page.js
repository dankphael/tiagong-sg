'use client';

import { MapPin, Phone, MessageCircle, Printer, Clock, Mail, Globe, Building2 } from "lucide-react";
import Link from "next/link";
import { dialects, huayKuan, sfcca } from "@/data/staticData";
import Masthead from "@/components/Masthead";
import Image from "next/image";

// "+65 6222 8212 (Main)" -> { number: "+65 6222 8212", note: "Main" }
function phoneParts(text) {
  const m = text.match(/^([+\d\s]+?)\s*(?:\((.+)\))?$/);
  return m ? { number: m[1].trim(), note: m[2] || null } : { number: text, note: null };
}
const digits = number => number.replace(/\D/g, "");

function Contact({ icon: Icon, label, detail, ...props }) {
  return (
    <li>
      <a {...props}>
        <Icon size={18} aria-hidden="true" />
        <span className="almanac-label">{label}</span>
        <span className="almanac-detail">{detail}</span>
      </a>
    </li>
  );
}

// Not for Foochow: we don't teach it.
function DialectLinks({ id }) {
  const d = dialects.find(x => x.id === id);
  if (!d) return null;
  return (
    <div className="almanac-go">
      <Link href={`/learn/${d.id}`}>Explore {d.name} →</Link>
      <Link href={`/record/start/${d.id}`} prefetch={false}>Record {d.name} →</Link>
    </div>
  );
}

// Oldest first, like an almanac.
const ENTRIES = [...huayKuan].sort((a, b) => a.founded - b.founded);
const FIRST = ENTRIES[0].founded, LAST = ENTRIES[ENTRIES.length - 1].founded;

export default function AssociationsPage() {
  return (
    <>
      <div className="almanac-strip">
        <Image src="/images/page-associations.webp" alt="Illustration: the courtyard of a clan association hall, with red lanterns and an ancestral altar" fill sizes="100vw" preload />
      </div>
      <div className="print-page">
        <Masthead title="Clan associations" chinese="会馆" action={<span className="almanac-span">{FIRST} → {LAST}</span>}>
          The huay kuan of Singapore&apos;s dialect communities, guardians of language, culture and identity since the 1800s.
        </Masthead>

        <section className="almanac-apex" aria-labelledby="sfcca-title">
          <div>
            <h2 id="sfcca-title">Singapore Federation of Chinese Clan Associations</h2>
            <p>The umbrella body, SFCCA, unites over 200 Chinese clan associations in Singapore. Most of the huay kuan listed here are founding or key members. It works to preserve Chinese culture, language and heritage across all dialect groups.</p>
            <p className="almanac-notice">
              tiagongSG is an independent community project. We are <strong>not affiliated with, endorsed by, or officially connected to</strong>{" "}SFCCA, the huay kuan below, or any of their members. We share these details for public reference and heritage awareness only. If you represent one of them and would like something corrected or removed, please <Link href="/about#contact">reach out to us</Link>.
            </p>
          </div>
          <ul className="almanac-contacts">
            <Contact icon={Phone} label="Call" detail={sfcca.tel} href={`tel:+${digits(sfcca.tel)}`} />
            <Contact icon={Globe} label="Website" detail={sfcca.website} href={sfcca.websiteUrl} target="_blank" rel="noopener noreferrer" />
          </ul>
        </section>

        <ol className="almanac">
          {ENTRIES.map(hk => (
            <li key={hk.id} className="almanac-entry">
              <div className="almanac-year"><span className="sr-only">Founded in </span>{hk.founded}</div>
              <div className="almanac-body">
                <div className="almanac-name">
                  <Image src={`/icons/seal-${hk.dialect}.svg`} alt="" width={48} height={48} unoptimized />
                  <div>
                    <h2>{hk.name}</h2>
                    <div className="stamp">{hk.dialectLabel}{hk.members && ` · ${hk.members} members`}</div>
                  </div>
                </div>
                <p>{hk.description}</p>
                <ul className="almanac-facts">
                  <li><MapPin size={16} aria-hidden="true" /><span>{hk.address}</span></li>
                  {hk.hours && <li><Clock size={16} aria-hidden="true" /><span>{hk.hours}</span></li>}
                  {hk.fax && <li><Printer size={16} aria-hidden="true" /><span>Fax {hk.fax}</span></li>}
                </ul>
                <DialectLinks id={hk.dialect} />
              </div>
              <ul className="almanac-contacts">
                {(hk.tel || []).map(t => {
                  const { number, note } = phoneParts(t);
                  return <Contact key={t} icon={Phone} label={note ? `Call (${note})` : "Call"} detail={number} href={`tel:+${digits(number)}`} />;
                })}
                {(hk.hallRental || []).map(t => (
                  <Contact key={t} icon={Building2} label="Call (hall rental)" detail={t} href={`tel:+${digits(t)}`} />
                ))}
                {hk.whatsapp && <Contact icon={MessageCircle} label="WhatsApp" detail={hk.whatsapp} href={`https://wa.me/${digits(hk.whatsapp)}`} target="_blank" rel="noopener noreferrer" />}
                {hk.email && <Contact icon={Mail} label="Email" detail={hk.email} href={`mailto:${hk.email}`} />}
                {hk.website && <Contact icon={Globe} label="Website" detail={hk.website} href={hk.websiteUrl} target="_blank" rel="noopener noreferrer" />}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
