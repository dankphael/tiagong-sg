'use client';

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Mic, Pencil, SpellCheck, UserRound, Users, UsersRound } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import PublicCreditName from "@/components/PublicCreditName";
import VoiceSetting from "@/components/VoiceSetting";
import NotificationSettings from "@/components/NotificationSettings";
import DeleteAccount from "@/components/DeleteAccount";
import { Bi } from "@/components/SignUpForm";
import { MEMBER_LINE } from "@/lib/signUpCopy";

const ROLES = {
  mentor: "You are a Sin Seh (先生) — an experienced mentor. Learners can find you in the People directory under Community.",
  mentee: "You are a learner. Browse Sin Sehs under Community to find a mentor for your dialect journey.",
  both: "You are both a mentor and learner. Help others while continuing your own dialect journey.",
};
// What VoiceSetting's own answers say, in one line.
const VOICE = {
  yes: ["可以。大家都能听到我的录音。", "Yes. Anyone can hear my recordings."],
  said_no: ["不可以。只有检查的人能听到。", "No. Only the people checking words can hear them."],
  age: ["您现在录的音，只有检查的人能听到。", "Only the people checking words can hear the recordings you make now."],
};

function Row({ id, icon: Icon, title, children, action, ...button }) {
  return (
    <button type="button" id={id} className="set-row" {...button}>
      <span className="set-icon" aria-hidden><Icon size={24} /></span>
      <span className="set-text"><strong>{title}</strong><span>{children}</span></span>
      <span className="set-go">{action}</span>
    </button>
  );
}

export default function ProfileSettings({ credit, onCredit, onEdit }) {
  const { currentUser, handleLogout } = useApp();
  const router = useRouter();
  const [voiceOpen, setVoiceOpen] = useState(false);
  const voice = VOICE[currentUser.voicePrivate || "yes"] || VOICE.age;

  return (
    <section className="home-block" aria-labelledby="settings-title">
      <h2 id="settings-title">Settings</h2>
      <div className="set-card set-rows">
        <Row id="row-name" icon={Pencil} title="Your details" action="Change ›" onClick={() => onEdit("name")}>Your name, username, dialects, role and story</Row>
        <div className="set-block">
          <span className="set-icon" aria-hidden><UserRound size={24} /></span>
          <PublicCreditName credit={credit} onSaved={onCredit} onChangeName={() => onEdit("name", true)} />
        </div>
        <Row id="row-people" icon={Users} title="Finding people to talk to" action="Change ›" onClick={() => onEdit("people")}>What you&apos;re looking for and when you&apos;re free</Row>
      </div>

      <div className="set-card set-rows">
        <Row icon={Mic} title={<><span lang="zh-Hans" className="set-cn">可以让大家听到您的声音吗？</span>Can everyone hear your voice?</>}
          action={voiceOpen ? "Close" : "Change ›"} aria-expanded={voiceOpen} aria-controls="voice-setting" onClick={() => setVoiceOpen(o => !o)}>
          <span lang="zh-Hans" className="set-cn">{voice[0]}</span>{voice[1]}
        </Row>
        <div id="voice-setting" className="set-open" hidden={!voiceOpen}>{voiceOpen && <VoiceSetting />}</div>
      </div>

      <NotificationSettings />

      <div className="set-card set-rows">
        <Link href="/check" className="set-row">
          <span className="set-icon" aria-hidden><SpellCheck size={24} /></span>
          <span className="set-text"><strong><span lang="zh-Hans" className="me-cn">帮忙看字</span> Check words</strong><span>Speak a dialect? Tell us if a word is right, ten at a time.</span></span>
          <span className="set-go">Start ›</span>
        </Link>
        <Row icon={UsersRound} title="Community role" action="Find people ›" onClick={() => router.push("/community/people")}>
          {currentUser.role === "none" ? <Bi t={MEMBER_LINE} /> : ROLES[currentUser.role] || ROLES.mentee}
        </Row>
      </div>

      <div className="set-card set-rows">
        <Row icon={LogOut} title="Sign out" action="Sign out ›" onClick={handleLogout}>On this device only. You stay signed in on any others.</Row>
      </div>

      <DeleteAccount />
    </section>
  );
}
