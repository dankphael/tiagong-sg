# Picture guide: How to help Ah Ma record in 2 minutes

One page for grandchildren (or any younger relative) to show an older speaker on a phone, or print. Chinese first, big type, one picture per step.

It follows the CTO's **family link** as built in draft PR #100 (`ops/tech/family-link.md`, "Screen labels"). Button labels below are copied from there: if the CTO changes them, this changes too.

> ⚠️ **Matches the owner's 21 Dec decision:** on a family link, a Yes recording is public straight away and No stays private (CLO 中文: #104, 7c27ea2). The family member who made the link can play a "No" recording too (CLO, read in the CTO's code, eec9e5d), and step ② says so. **Don't use it** until the app's screens say the same.

> ⛔ **Don't hand this out yet (21 Dec).** Engineer 2 found two privacy bugs that must be fixed and live first:
> - [ ] recordings the speaker has **not** said Yes to must never go public (#130 stopped waiting clips being published; recheck it against the new rule);
> - [ ] the link maker's full name shows whatever credit was chosen (fix: #134, needs #117 and its stack first).

**Status:**
- **Chinese:** the CLO's text is in the appendix below (from PR #104 §3; #104 wins if it changes). The [CLO 中文] marks show where each line goes. Families who say 阿媽 or 阿婆 can swap that word on their own copy.
- **Screenshots:** in `guide-images/`, made from Engineer 2's screens (PR #133) with the red outlines added and the test web address covered. "Mei Tan" is a made-up person. Largest-text versions are in #133. Retake after #134: see `print/README.md`.
- **Dialect words:** none appear in the guide itself.

**Format:**
- **Size and font:** A4 portrait, plus a 1080 × 1920 phone image to send on WhatsApp. Step text 24 pt or more, numbers 60 pt, a sans-serif font, black on white with deep-red step numbers.
- **Pictures:** each step is a phone screenshot with a red circle on the one thing to tap.

---

## Part 1: for the grandchild (small print at the top, or a separate WhatsApp message)

> **Make the link on your phone (1 minute):**
> 1. tiagongsg.com → **Profile** → the card **"录音 Record with your family"** → **[Make a family link]**
> 2. Choose the dialect. Type who it's for (e.g. "Ah Ma"; only you see this). Choose the credit shown on the recordings: "A tiagongSG family", "{your name}'s family", or "Recorded at …" for a centre or event (the last two are for 18 and over). → **[Make link]**
> 3. **[Send on WhatsApp]**, or **[Open on this phone]** and hand her your phone.
>
> Pictures: ![](guide-images/01-profile-card.jpg) ![](guide-images/03-make-link-form.jpg) ![](guide-images/04-link-ready.jpg)
>
> The link works for 14 days or 40 recordings. If they say Yes, their recordings are public as soon as they send them. If they say No, only you and our checkers can hear them. You can play, check and **[Delete]** every recording from the same Profile card.

---

## Part 2: the guide (show this to Ah Ma)

**[CLO 中文] 两分钟，帮阿嬷录音**
**How to help Ah Ma record in 2 minutes**

**① 打开 · Open the link and agree**
[CLO 中文] Tap the link. No sign-in, no app, no password. Read the three short points, **scroll down**, then tap **[我已满18岁，同意 I'm 18 or older and I agree]**.
![](guide-images/05-r-welcome-top.jpg) ![](guide-images/06-r-agree.jpg)

**② 选择 · Choose who can hear you**
[CLO 中文] Can everyone hear your voice? Tap **[可以 Yes]**, and anyone can hear your recordings as soon as you send them. Tap **[不可以 No]**, and only your family member and our checkers can. Both are fine.
![](guide-images/07-r-who-can-hear.jpg)

**③ 说 · Look at the word and say it**
[CLO 中文] One big word shows. Words too small? Tap **[A+]**. Tap the black button **[按一下开始说 Tap and speak]**. It turns red while recording. Say it the way *your family* says it, then tap **[停 Stop]**.
![](guide-images/08-r-word.jpg) ![](guide-images/09-r-recording.jpg)

**④ 听 · Listen, then send**
[CLO 中文] Your voice plays back by itself. Happy? Tap **[发送 Send]**. Not happy? Tap **[再录 Again]**. Don't know the word? Tap **[跳过 Skip]**.
![](guide-images/10-r-listen-send.jpg)

**⑤ 完成 · Done after 5 words, or any time**
[CLO 中文] Tap **[停一下 Stop for now]** whenever you like. You'll see **"谢谢您！Thank you!"** Want to do more? Tap **[再录几个 Record more]**.
![](guide-images/11-r-thank-you.jpg)

---

**Small print at the bottom (both languages, 16 pt): [CLO 中文]**
> If you tapped Yes, your recordings are public as soon as you send them. No name is shown unless your family chose one or you added one. Your family member can delete these recordings for you, any time. tiagongsg.com · [project email]

---

## Tips for the grandchild (back of the sheet, or a WhatsApp follow-up)
- **Quiet room:** sit somewhere quiet, with the TV and fan off. Hold the phone about a hand's width from the mouth. Each recording stops by itself after 10 seconds.
- **No reading aloud:** let them say it naturally. If they say "we don't say it like that", that's the most useful recording of all, so record their way.
- **No pressure:** two words is fine. The link keeps working, so come back another day (up to 14 days).
- **Only adults:** if a child wants to try, the link asks them to fetch an adult instead.
- **Adding a name:** a nickname is best. After a Yes, it shows as soon as she taps Send, so no phone numbers or addresses.
- **Don't record:** anyone who hasn't said yes, or any other person's name, address or phone number.
- **If you see these:**
  - "This link has ended": make a new link.
  - "We're catching up on recordings": try again in a few days.

---

## Appendix: 中文 (CLO, from PR #104 §3)

For the CMO's `ops/marketing/guide-help-ah-ma-record.md` (PR #97), every
**[CLO 中文]** mark. The button labels in 【 】 are the CTO's on-screen text
(PR #100), copied exactly; if the CTO changes a label, change it here too.
阿嬷 is used in the title because most readers know it. Families who say 阿媽
(Teochew) or 婆婆 / 阿婆 (Cantonese, Hakka) can swap the word on their own
copy.

**Title (48 pt+):**
> **两分钟，帮阿嬷录音**

**① 打开 · Open the link and agree**
> 按一下链接。不用登入，不用下载，也不用密码。看完三个简单的说明，往下滑，再按【我已满18岁，同意】。

**② 选择 · Choose who can hear you**
> 可以让大家听到您的声音吗？按【可以】，录音一发送，大家就能听到。按【不可以】，只有您的家人和检查的人能听到。两个都没问题。

**③ 说 · Look at the word and say it**
> 屏幕上会出现一个大字。字太小？按【A+】。按黑色的【按一下开始说】。按钮变红，就是在录音了。用您家里平时的说法讲出来，讲完按【停】。

**④ 听 · Listen, then send**
> 录音会自己播出来给您听。满意的话，按【发送】。不满意，按【再录】。不认识这个词，按【跳过】。

**⑤ 完成 · Done after 5 words, or any time**
> 想停就按【停一下】。屏幕会出现"谢谢您！"。还想多录几个，就按【再录几个】。

**Small print at the bottom (16 pt):**
> 如果您按了"可以"，录音一发送就会公开。除非您的家人选择显示名字，或者您自己加上名字，否则不会显示任何名字。您的家人随时可以帮您删除这些录音。tiagongsg.com · ［项目电邮］

Notes:
- **Step ② wording** matches the app's screens in #135, with 大家 / "everyone" in the question (the CLO has asked the CTO to change it there too).
- **The small print must match the family-link build.** It now says a Yes recording is public straight away. Don't use it before the CTO's screens say the same.
