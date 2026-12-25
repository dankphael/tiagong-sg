'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mars, Venus } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { getAvatar } from "@/lib/avatar";
import PublicCreditName from "@/components/PublicCreditName";
import VoiceSetting from "@/components/VoiceSetting";
import NamePreview from "@/components/NamePreview";
import { Bi } from "@/components/SignUpForm";
import { ROLE_OPTIONS, MEMBER_LINE } from "@/lib/signUpCopy";
import { useCreditName } from "@/lib/useCreditName";
import { getLevel, getNextLevel, getLevelProgress } from "@/data/xpSystem";
import ContributorCard from "@/components/contribute/ContributorCard";
import { dialects } from "@/data/staticData";
import { SealChip } from "@/components/ui";
import MatchPreferencesFields from "@/components/MatchPreferencesFields";
import NotificationSettings from "@/components/NotificationSettings";
import DeleteAccount from "@/components/DeleteAccount";
import CheckWordsCard from "@/components/check/CheckWordsCard";
import FamilyLinksCard from "@/components/family/FamilyLinksCard";

export default function ProfilePage() {
  const router = useRouter();
  const {
    currentUser, xp, streak, authError, setAuthError, successMessage,
    pendingGoogle, saveProfile: ctxSaveProfile, handleLogout,
    setSelectedDialect, ready,
  } = useApp();

  const [profileForm, setProfileForm] = useState({
    firstName: "", lastName: "", username: "", occupation: "", email: "", languageInterest: "Hokkien", role: "mentee", gender: "", dialectsKnown: [],
    intent: "", offerings: [], availability: [], formats: [], region: "", interests: [], proficiency: "", bio: "", huayKuan: "",
    heritageStory: "", leaderboardOptOut: false,
  });
  const [profileEditMode, setProfileEditMode] = useState(false);
  const [focusName, setFocusName] = useState(false);
  const [credit, setCredit] = useCreditName(currentUser?.id);

  // atName: opened from "Change" on the name note, so start in that field.
  function openEdit(atName = false) {
    setProfileForm({
      firstName: currentUser.firstName || '',
      lastName: currentUser.lastName || '',
      username: currentUser.username || '',
      occupation: currentUser.occupation || '',
      email: currentUser.email || '',
      languageInterest: currentUser.languageInterest || '',
      gender: currentUser.gender || '',
      role: currentUser.role || 'mentee',
      dialectsKnown: currentUser.dialectsKnown || [],
      intent: currentUser.intent || "",
      offerings: currentUser.offerings || [],
      availability: currentUser.availability || [],
      formats: currentUser.formats || [],
      region: currentUser.region || "",
      interests: currentUser.interests || [],
      proficiency: currentUser.proficiency || "",
      bio: currentUser.bio || "",
      huayKuan: currentUser.huayKuan || "",
      heritageStory: currentUser.heritageStory || "",
      leaderboardOptOut: !!currentUser.leaderboardOptOut,
    });
    setFocusName(atName);
    setProfileEditMode(true);
  }

  function saveProfile() { return ctxSaveProfile(profileForm).then(ok => { if (ok) setProfileEditMode(false); }); }

  function continueLearning(dialectId) {
    if (!dialectId) return;
    setSelectedDialect(dialectId);
    router.push(`/learn/${dialectId}`);
  }

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "48px 24px" }}>
      {!ready ? (
        <><h1 className="sr-only">Your profile</h1>
        <div className="card shimmer" style={{ padding: 36, height: 220, background: "#EBE1CF" }} /></>
      ) : currentUser ? (
        <div>
          {profileEditMode ? (
            <div className="card" style={{ padding: 32 }}>
              <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", color: "#1B1511", margin: "0 0 20px", fontWeight: 400 }}>Edit Profile</h1>

              <div className="form-grid-2" style={{ display: "grid", gap: 12, marginBottom: 16 }}>
                {[[credit.ok && credit.mode === "first" ? "Name people will see" : "First name", "text", "profile-first-name", profileForm.firstName, v => setProfileForm(f => ({ ...f, firstName: v }))],
                  ["Last name", "text", "profile-last-name", profileForm.lastName, v => setProfileForm(f => ({ ...f, lastName: v }))]].map(([label, type, id, val, setter]) => (
                  <div key={id}>
                    <label htmlFor={id} style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 6 }}>{label}</label>
                    <input id={id} className="input" type={type} value={val} onChange={e => setter(e.target.value)} placeholder={label}
                      autoFocus={focusName && id === "profile-first-name"} />
                  </div>
                ))}
              </div>
              {credit.ok && <NamePreview firstName={profileForm.firstName} lastName={profileForm.lastName} mode={credit.mode} alias={credit.alias} />}

              <div style={{ marginBottom: 16 }}>
                <label htmlFor="profile-username" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 6 }}>Username</label>
                <div style={{ display: "flex", alignItems: "center", position: "relative" }}>
                  <span style={{ position: "absolute", left: 16, fontSize: "0.875rem", color: "var(--color-text-muted)", pointerEvents: "none", zIndex: 1 }}>@</span>
                  <input id="profile-username" className="input" type="text" value={profileForm.username} onChange={e => setProfileForm(f => ({ ...f, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30) }))} placeholder="pick a username"
                    style={{ paddingLeft: 28 }} />
                </div>
                <div style={{ fontSize: "0.875rem", color: "#6E5B46", marginTop: 4 }}>Lowercase letters, numbers and underscores. 3–30 characters.</div>
              </div>

              {[["Occupation", "text", "profile-occupation", profileForm.occupation, v => setProfileForm(f => ({ ...f, occupation: v }))]].map(([label, type, id, val, setter]) => (
                <div key={label} style={{ marginBottom: 16 }}>
                  <label htmlFor={id} style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 6 }}>{label}</label>
                  <input id={id} className="input" type={type} value={val} onChange={e => setter(e.target.value)} placeholder={label} />
                </div>
              ))}

              <div style={{ marginBottom: 16 }}>
                <label htmlFor="profile-dialect-interest" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 6 }}>Dialect Interest (Optional)</label>
                <select id="profile-dialect-interest" value={profileForm.languageInterest} onChange={e => setProfileForm(f => ({ ...f, languageInterest: e.target.value }))} className="input"
                  style={{ height: 44 }}>
                  <option value="">—  Not interested in learning</option>
                  {["Hokkien", "Cantonese", "Teochew", "Hakka", "Hainanese"].map(d => <option key={d}>{d}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div id="profile-dialects-known-label" style={{ fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 10 }}>Dialects I already know</div>
                <div role="group" aria-labelledby="profile-dialects-known-label" className="tabs" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {["Hokkien", "Cantonese", "Teochew", "Hakka", "Hainanese"].map(d => {
                    const checked = (profileForm.dialectsKnown || []).includes(d);
                    return (
                      <button key={d} type="button"
                        onClick={() => setProfileForm(f => ({
                          ...f,
                          dialectsKnown: checked
                            ? f.dialectsKnown.filter(x => x !== d)
                            : [...(f.dialectsKnown || []), d],
                        }))}
                        className={checked ? "active" : ""}
                        style={{ padding: "8px 16px", borderRadius: "var(--radius-sharp)", border: "2px solid " + (checked ? "#A3271F" : "#E3D7C3"), background: checked ? "#F8E9E4" : "white", color: checked ? "#A3271F" : "#5E4F3E", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}>
                        {checked ? "✓ " : ""}{d}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginBottom: 28 }}>
                <div id="profile-gender-label" style={{ fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 10 }}>My gender <span style={{ fontWeight: 400, color: "var(--color-text-muted)" }}>(optional, tap again to clear)</span></div>
                <div role="group" aria-labelledby="profile-gender-label" style={{ display: "flex", gap: 12 }}>
                  {[["male", Mars, "Male"], ["female", Venus, "Female"]].map(([val, Icon, label]) => (
                    <button key={val} type="button" aria-pressed={profileForm.gender === val} onClick={() => setProfileForm(f => ({ ...f, gender: f.gender === val ? "" : val }))}
                      style={{ flex: 1, padding: "14px 12px", borderRadius: "var(--radius-sharp)", border: "2px solid " + (profileForm.gender === val ? "#A3271F" : "#E3D7C3"), background: profileForm.gender === val ? "#F8E9E4" : "white", cursor: "pointer", fontFamily: "inherit", textAlign: "center", transition: "all 0.2s" }}>
                      <div style={{ fontSize: "1.5rem", marginBottom: 4, display: "flex", justifyContent: "center" }}><Icon size={22} /></div>
                      <div style={{ fontWeight: 700, fontSize: "0.875rem", color: profileForm.gender === val ? "#A3271F" : "#1B1511" }}>{label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 28 }}>
                <div id="profile-role-label" style={{ fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 10 }}>I am a</div>
                <div role="group" aria-labelledby="profile-role-label" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  {ROLE_OPTIONS.map(({ value: val, more, ...label }) => {
                    const emoji = val === "both" || val === "none" ? "👤" : getAvatar(profileForm.gender, val);
                    return (
                      <button key={val} type="button" aria-pressed={profileForm.role === val} onClick={() => setProfileForm(f => ({ ...f, role: val }))}
                        style={{ flex: 1, minWidth: 120, padding: "14px 12px", borderRadius: "var(--radius-sharp)", border: "2px solid " + (profileForm.role === val ? "#A3271F" : "#E3D7C3"), background: profileForm.role === val ? "#F8E9E4" : "white", cursor: "pointer", fontFamily: "inherit", textAlign: "center", transition: "all 0.2s" }}>
                        <div style={{ fontSize: "1.5rem", marginBottom: 4 }}>{emoji}</div>
                        <div style={{ fontWeight: 700, fontSize: "0.875rem", color: profileForm.role === val ? "#A3271F" : "#1B1511" }}><Bi t={label} /></div>
                        <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: 2 }}><Bi t={more} /></div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ borderTop: "1px solid #E3D7C3", paddingTop: 20, marginBottom: 20 }}>
                <div style={{ fontSize: "0.875rem", letterSpacing: 2, color: "#A3271F", textTransform: "uppercase", fontWeight: 700, marginBottom: 16 }}>Matchmaking Preferences</div>
                <MatchPreferencesFields form={profileForm} setForm={setProfileForm} />
              </div>

              <div style={{ borderTop: "1px solid #E3D7C3", paddingTop: 20, marginBottom: 20 }}>
                <div style={{ fontSize: "0.875rem", letterSpacing: 2, color: "#A3271F", textTransform: "uppercase", fontWeight: 700, marginBottom: 16 }}>Community Profile</div>
                <label htmlFor="profile-heritage-story" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>My Dialect Journey</label>
                <textarea id="profile-heritage-story" value={profileForm.heritageStory || ""} onChange={e => setProfileForm(f => ({ ...f, heritageStory: e.target.value.slice(0, 1000) }))}
                  placeholder="Which dialect did your family speak? Why are you learning it? Share your story — it'll show on your public community profile."
                  className="input" style={{ minHeight: 100, resize: "vertical", marginBottom: 4 }} />
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", textAlign: "right", marginBottom: 16 }}>{(profileForm.heritageStory || "").length}/1000</div>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.875rem", color: "#5E4F3E", cursor: "pointer" }}>
                  <input type="checkbox" checked={!!profileForm.leaderboardOptOut}
                    onChange={e => setProfileForm(f => ({ ...f, leaderboardOptOut: e.target.checked }))} />
                  Hide me from public leaderboards
                </label>
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button className="btn-primary" onClick={saveProfile} style={{ flex: 1 }}>
                  Save Changes
                </button>
                <button className="btn-secondary" onClick={() => { setProfileEditMode(false); setAuthError(null); }}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              {(() => {
                const level = getLevel(xp);
                const nextLevel = getNextLevel(xp);
                const progress = getLevelProgress(xp);
                const dialectObj = currentUser.languageInterest ? dialects.find(d => d.name === currentUser.languageInterest) : null;
                const ringColor = dialectObj?.color || "#A3271F";

                return (
                  <>
                    {/* Identity Header */}
                    <div className="card" style={{ padding: 28, marginBottom: 20 }}>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 20, marginBottom: 24 }}>
                        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <div style={{ position: "absolute", width: 88, height: 88, borderRadius: "50%", background: ringColor + "20", border: "3px solid " + ringColor }}></div>
                          <div style={{ fontSize: "3.5rem", zIndex: 1 }}>{currentUser.avatar}</div>
                        </div>
                        <div style={{ flex: 1 }}>
                          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", color: "#1B1511", margin: "0 0 2px", fontWeight: 400 }}>{currentUser.firstName} {currentUser.lastName}</h1>
                          {currentUser.username && <div style={{ fontSize: "0.875rem", color: "#6E5B46", marginBottom: 2 }}>@{currentUser.username}</div>}
                          <div style={{ fontSize: "0.875rem", color: "#6E5B46", marginBottom: 12 }}>{currentUser.occupation}</div>
                          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
                            {level && (
                              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: "var(--radius-sharp)", background: level.color + "20", color: level.color, fontWeight: 700, fontSize: "0.875rem" }}>
                                <span>{level.icon}</span>{level.name}
                              </div>
                            )}
                            <div style={{ fontSize: "0.875rem", background: currentUser.role === "mentor" ? "#FEF3E2" : currentUser.role === "both" ? "#E8D5F2" : currentUser.role === "none" ? "#EBE1CF" : "#EEF2FF", color: currentUser.role === "mentor" ? "#7A5718" : currentUser.role === "both" ? "#6B21A8" : currentUser.role === "none" ? "#5E4F3E" : "#5B21B6", padding: "4px 10px", borderRadius: "var(--radius-sharp)", fontWeight: 700, textTransform: "capitalize" }}>{currentUser.role}</div>
                          </div>
                        </div>
                      </div>
                      <PublicCreditName credit={credit} onSaved={setCredit} onChangeName={() => openEdit(true)} />
                      <VoiceSetting />
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn-secondary" onClick={() => openEdit()} style={{ flex: 1 }}>
                          Edit Profile
                        </button>
                        <button className="btn-ghost" onClick={handleLogout} style={{ flex: 1 }}>
                          Sign Out
                        </button>
                      </div>
                      {currentUser.id && (
                        <div style={{ marginTop: 12, textAlign: "center" }}>
                          <Link href={`/member/${currentUser.id}`} style={{ fontSize: "0.875rem", color: "var(--color-primary)", fontWeight: 600, textDecoration: "none" }}>
                            View your public community profile →
                          </Link>
                        </div>
                      )}
                    </div>

                    {/* Learning Journey */}
                    {currentUser.languageInterest && (
                      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
                        <div style={{ fontSize: "0.875rem", letterSpacing: 2, color: "#A3271F", textTransform: "uppercase", fontWeight: 700, marginBottom: 16 }}>Learning Journey</div>
                        {nextLevel ? (
                          <>
                            <div style={{ marginBottom: 12 }}>
                              <div style={{ fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>
                                Progress to {nextLevel.name}
                              </div>
                              <div className="progress" style={{ height: 8 }}>
                                <div className="progress-fill" style={{ width: progress + "%", background: level?.color || "#A3271F" }}></div>
                              </div>
                              <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: 6 }}>
                                {xp} points · {nextLevel.minXP - xp} points to {nextLevel.name}
                              </div>
                            </div>
                          </>
                        ) : (
                          <div style={{ fontSize: "0.875rem", color: "#2F6B5A", fontWeight: 600 }}>Max level reached!</div>
                        )}
                        <div className="form-grid-3" style={{ display: "grid", gap: 12, marginTop: 16 }}>
                          <div style={{ background: "#F4EDE1", borderRadius: "var(--radius-sharp)", padding: 12, textAlign: "center" }}>
                            <div style={{ fontSize: "0.875rem", color: "#5E4F3E", marginBottom: 4 }}>Streak</div>
                            <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#A3271F" }}>
                              🔥 {streak}
                            </div>
                          </div>
                          <div style={{ background: "#F4EDE1", borderRadius: "var(--radius-sharp)", padding: 12, textAlign: "center" }}>
                            <div style={{ fontSize: "0.875rem", color: "#5E4F3E", marginBottom: 4 }}>Total points</div>
                            <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#1B1511" }}>{xp}</div>
                          </div>
                          <div style={{ background: "#F4EDE1", borderRadius: "var(--radius-sharp)", padding: 12, textAlign: "center" }}>
                            <div style={{ fontSize: "0.875rem", color: "#5E4F3E", marginBottom: 4 }}>Dialects</div>
                            <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#1B1511" }}>{(currentUser.dialectsKnown || []).length}</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* My Dialects */}
                    <div className="card" style={{ padding: 24, marginBottom: 20 }}>
                      <div style={{ fontSize: "0.875rem", letterSpacing: 2, color: "#A3271F", textTransform: "uppercase", fontWeight: 700, marginBottom: 16 }}>My Dialects</div>

                      {currentUser.languageInterest && (
                        <div style={{ marginBottom: 20 }}>
                          <div style={{ fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 10 }}>Currently Learning</div>
                          {dialectObj && <SealChip dialect={dialectObj} size="md" />}
                          <button className="btn-primary" onClick={() => continueLearning(dialectObj?.id)} style={{ marginTop: 12, width: "100%", fontSize: "0.875rem" }}>
                            Continue Learning
                          </button>
                        </div>
                      )}

                      <div>
                        <div style={{ fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 10 }}>Heritage — Dialects I Know</div>
                        {(currentUser.dialectsKnown || []).length > 0 ? (
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            {currentUser.dialectsKnown.map(d => {
                              const dObj = dialects.find(x => x.name === d);
                              return dObj ? <SealChip key={d} dialect={dObj} size="md" /> : null;
                            })}
                          </div>
                        ) : (
                          <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", fontStyle: "italic" }}>
                            Add dialects you know in your profile to celebrate your heritage.
                          </div>
                        )}
                      </div>
                    </div>

                    <ContributorCard userId={currentUser.id} />

                    <CheckWordsCard />
                    <FamilyLinksCard />

                    <NotificationSettings />

                    {/* Community Role */}
                    <div className="card" style={{ padding: 24 }}>
                      <div style={{ fontSize: "0.875rem", letterSpacing: 2, color: "#A3271F", textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>Community Role</div>
                      <div style={{ fontSize: "0.875rem", color: "#1B1511", marginBottom: 8 }}>
                        {currentUser.role === "mentor" && "You are a Sin Seh (先生) — an experienced mentor. Learners can find you in the People directory under Community."}
                        {currentUser.role === "mentee" && "You are a learner. Browse Sin Sehs under Community to find a mentor for your dialect journey."}
                        {currentUser.role === "both" && "You are both a mentor and learner. Help others while continuing your own dialect journey."}
                        {currentUser.role === "none" && <Bi t={MEMBER_LINE} />}
                      </div>
                      <button className="btn-primary" onClick={() => router.push("/community/people")} style={{ marginTop: 12, width: "100%" }}>
                        Find people
                      </button>
                    </div>

                    <DeleteAccount />
                  </>
                );
              })()}
            </div>
          )}
        </div>
      ) : (
        <div className="card" style={{ padding: 36, textAlign: "center" }}>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.75rem", color: "#1B1511", margin: "0 0 12px", fontWeight: 400 }}>
            {pendingGoogle ? "Almost there" : "Welcome to tiagongSG"}
          </h1>
          <p style={{ color: "#6E5B46", fontSize: "0.875rem", marginBottom: 32 }}>
            {pendingGoogle
              ? "Just a few essentials left to finish setting up your account."
              : "A language lost is a worldview lost. Sign in to start your dialect learning journey and connect with native speakers across Singapore."}
          </p>
          <Link href="/signin?next=/profile" className="btn-primary" style={{ textDecoration: "none", display: "inline-block", padding: "12px 28px" }}>
            {pendingGoogle ? "Finish setting up" : "Sign In"}
          </Link>
        </div>
      )}

      {authError && (
        <div style={{ marginTop: 16, padding: 12, background: "#F8E9E4", border: "1px solid #A3271F", borderRadius: "var(--radius-sharp)", color: "#A3271F", fontSize: "0.875rem" }}>
          {authError}
        </div>
      )}
      {successMessage && (
        <div style={{ marginTop: 16, padding: 12, background: "#EAFAF1", border: "1px solid #2F6B5A", borderRadius: "var(--radius-sharp)", color: "#2F6B5A", fontSize: "0.875rem" }}>
          {successMessage}
        </div>
      )}
    </div>
  );
}
