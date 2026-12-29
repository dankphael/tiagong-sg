'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import FamilyLinksCard from "@/components/family/FamilyLinksCard";
import EditProfile from "@/components/profile/EditProfile";
import ProfileDialects from "@/components/profile/ProfileDialects";
import ProfileSettings from "@/components/profile/ProfileSettings";
import { ProfileHeader, ProfileNumbers, RankPath } from "@/components/profile/ProfileTop";
import SignedOutProfile from "@/components/profile/SignedOutProfile";
import VoiceWords, { useVoiceWords } from "@/components/profile/VoiceWords";
import { dialects } from "@/data/staticData";
import { useCreditName } from "@/lib/useCreditName";

function MemberProfile() {
  const router = useRouter();
  const { currentUser, streak, setSelectedDialect, setAuthError } = useApp();
  const [credit, setCredit] = useCreditName(currentUser.id);
  const [words, retry] = useVoiceWords(currentUser.id);
  const [stats, setStats] = useState(null);
  const [edit, setEdit] = useState(null); // { part, atName }
  const opener = useRef(null);
  // Until a member picks one, the account says Hokkien.
  const dialect = (currentUser.dialectPicked && dialects.find(d => d.name === currentUser.languageInterest)) || null;

  useEffect(() => {
    let live = true;
    fetch("/api/contributions/stats", { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })
      .then(r => (r.ok ? r.json() : null)).then(d => { if (live) setStats(d); }).catch(() => {});
    return () => { live = false; };
  }, [currentUser.id]);

  function openEdit(part = "name", atName = false) {
    opener.current = { id: document.activeElement?.id, y: window.scrollY };
    setEdit({ part, atName });
  }
  const closeEdit = useCallback(() => { setEdit(null); setAuthError(null); }, [setAuthError]);
  // Back to the place they came from.
  useEffect(() => {
    if (edit || !opener.current) return;
    const { id, y } = opener.current;
    opener.current = null;
    window.scrollTo({ top: y, behavior: "instant" });
    (document.getElementById(id) || document.getElementById("me-name"))?.focus({ preventScroll: true });
  }, [edit]);

  if (edit) return <EditProfile {...edit} credit={credit} onClose={closeEdit} />;
  return (
    <>
      <ProfileHeader user={currentUser} dialect={dialect} stats={stats} onEdit={() => openEdit()} />
      <ProfileNumbers words={Array.isArray(words) ? words.length : null} streak={streak} points={stats?.lifetimeXp} />
      <VoiceWords words={words} retry={retry} />
      <RankPath stats={stats} />
      <section className="home-block" aria-labelledby="family-title">
        <h2 id="family-title">Your dialects and family</h2>
        <div className="me-two">
          <ProfileDialects dialect={dialect} known={currentUser.dialectsKnown} onChange={() => openEdit("dialects")}
            onContinue={id => { setSelectedDialect(id); router.push(`/learn/${id}`); }} />
          <FamilyLinksCard />
        </div>
      </section>
      <ProfileSettings credit={credit} onCredit={setCredit} onEdit={openEdit} />
    </>
  );
}

export default function ProfilePage() {
  const { currentUser, ready, pendingGoogle, authError } = useApp();
  return (
    <div className="profile-page">
      {!ready ? (
        <><h1 className="sr-only">Your profile</h1><div className="me me--wait" aria-hidden /></>
      ) : currentUser ? <MemberProfile key={currentUser.id} /> : (
        <SignedOutProfile finishing={!!pendingGoogle} error={authError} />
      )}
    </div>
  );
}
