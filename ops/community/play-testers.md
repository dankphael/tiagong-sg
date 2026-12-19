# Play Store closed test: recruiting 12+ testers

Owner: Community. Status: draft for the owner to send. Last checked: 2026-12-19.

## Google's rule, in short

Checked on Google's help pages on 2026-12-19:

- Personal developer accounts created after 13 November 2023 must run a
  **closed test with at least 12 testers** who have each been **opted in
  continuously for at least 14 days** before the app can apply for
  production (the public Play Store).
  ([Google: App testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465))
- The 14 days must be **consecutive**. A tester who opts out early, or opts
  out and back in, does not count. (Same page, FAQ.)
- Google can ask for **more testing** if fewer than 12 testers are opted in
  or if tester **engagement** was too low. Review of the production
  application usually takes 7 days or less. (Same page.)
- The production application asks about the test: how easy testers were to
  recruit, how engaged they were, a summary of their feedback, and what we
  changed because of it. (Same page.) So we should **collect feedback** in
  writing during the 14 days.
- Testers need a **Google account**. We add them by **email list** or a
  **Google Group**; each then opens the **opt-in link** and taps to join.
  The link only works once the closed-test release is published, and the app
  cannot be found by searching the Play Store until it is public, so testers
  must use our link.
  ([Google: Set up an open, closed, or internal test](https://support.google.com/googleplay/android-developer/answer/9845334))

**Our target: 20 testers, not 12.** People drop out (new phone, uninstall,
forgot). If anyone falls off, the 14-day clock is judged on whoever is still
continuously opted in, so a buffer protects the date.

**Recommended way to manage the list:** a Google Group (e.g.
"tiagongSG testers"), because the owner can add people without touching the
Play Console each time and testers join the group themselves. The email list
works too. Either way, testers' emails stay in Google / with the owner, never
in this repo.

## Invitation message

For: friends, family, clan association members, students with an Android
phone. The owner sends it (WhatsApp, Telegram, email). Keep `[link]` for the
Google Group or opt-in link.

### English

> Hi! I'm building **tiagongSG**, a free app for learning and keeping our
> dialects alive: Hokkien, Cantonese, Teochew, Hakka and Hainanese. Words,
> real recordings from native speakers, games, and a way to find a teacher.
>
> Before Google lets it into the Play Store, I need **12 or more people with
> an Android phone** to test it for **14 days**. Would you help?
>
> **What I'm asking:** join the test (2 minutes), install the app, open it a
> few times over two weeks, and tell me what's confusing or broken.
> **Please don't uninstall or leave the test before [end date].**
>
> **What you get:** early access, your name in the app's thank-you list (if
> you want), and a big thank-you from me and many aunties and uncles.
>
> Join here: [link]. Steps are below. Thank you! 多谢 / 唔该 / 感谢!

### 中文

> 你好！我在做一个叫 **tiagongSG** 的免费应用程序，帮助大家学习和保留我们的方言：
> 福建话、广东话、潮州话、客家话和海南话。里面有词典、母语者的真实录音、小游戏，还可以找老师。
>
> 在 Google 允许它上架 Play 商店之前，我需要 **至少 12 位使用安卓手机的朋友** 帮忙测试 **14 天**。
> 可以帮我吗？
>
> **请你帮忙：** 加入测试（大约 2 分钟），安装应用，两周内打开几次，告诉我哪里看不懂或有问题。
> **在 [结束日期] 之前请不要卸载，也不要退出测试。**
>
> **你会得到：** 抢先使用，名字可以放在应用的感谢名单上（如果你愿意），还有我和许多
> 阿姨叔叔们的感谢。
>
> 加入链接：[link]。步骤在下面。谢谢！

(The app keeps its English name in Chinese text until the CMO decides on a
Chinese name. Any dialect greeting or romanisation in public copy goes past
the CLO first.)

## How to join (send with the invitation)

Big text, one step per line. Works on any Android phone with the Play Store.

### English

1. On your **Android phone**, make sure you're signed in to the Play Store
   with the **same Google account (Gmail)** you gave me.
2. (If I sent a group link) Open the group link and tap **Join group**.
3. Open the **test link** I sent. Tap **Become a tester**.
4. Tap **Download it on Google Play**. Tap **Install**.
5. Open **tiagongSG**. Sign in with Google.
6. That's it. **Keep the app** on your phone until [end date].

If the link says "not available": wait 30 minutes (Google can be slow), check
you're using the right Gmail account, then message me.

### 中文

1. 在你的 **安卓手机** 上，确认 Play 商店登录的是你给我的 **同一个 Google（Gmail）账号**。
2. （如果我发了群组链接）打开群组链接，点 **加入群组（Join group）**。
3. 打开我发的 **测试链接**，点 **成为测试人员（Become a tester）**。
4. 点 **在 Google Play 上下载**，然后点 **安装**。
5. 打开 **tiagongSG**，用 Google 登录。
6. 完成！在 [结束日期] 之前 **请保留这个应用**。

如果显示"无法使用"：等 30 分钟（Google 有时比较慢），确认用的是正确的 Gmail 账号，再联系我。

## What testers do over 14 days

Light on purpose; elders should manage it. Google judges "engagement", so we
ask for a few real uses, and we write their feedback down for the
production application.

| When | Ask testers to | Owner does |
|---|---|---|
| Day 1 | Join, install, sign in, look up one word, play one game. | Confirm in Play Console that each tester shows as opted in. Note the start date. |
| Days 2–7 | Open the app 3 or more times. Try: listen to a recording, keep a streak, save a word. | Day 3 check-in message: "Any problems so far?" |
| Day 7 | Answer 3 questions (below). | Collect answers in one private note (not in the repo). |
| Days 8–13 | Open it a few more times. If they speak a dialect: record one word. | Day 10 reminder: "Please keep the app until [end date]." |
| Day 14 | Answer the 3 questions again. Don't uninstall yet. | Count testers still opted in (need 12+, all continuous). Apply for production. |
| After | They can keep or uninstall the app. | Thank-you message; add names (with permission) to the thank-you list. |

**The three questions** (send in English and Chinese):

1. What was easy or fun? / 什么地方容易用或好玩？
2. What was confusing or broken? / 哪里看不懂或有问题？
3. Would you tell a friend or family member about it? Why? / 你会介绍给家人朋友吗？为什么？

A summary of these answers (no names) goes into Google's "feedback summary"
and "changes we made" questions, and into `ops/status/`.

## Where to find 12–20 Android users

Aim for a mix of ages: Google wants real use, and we want feedback from
grandparents, parents and students.

| Source | How many | Approach | Notes |
|---|---|---|---|
| **Owner's own family and friends** | 6–10 | Personal WhatsApp message, above. | Fastest and most reliable. Ask "do you use Android?" first; iPhones can't join. |
| **Friends' parents and grandparents** | 3–5 | Ask friends to forward to their parents. | Good for elder feedback; may need help installing. Offer to install it with them in person. |
| **Clan association members** (see `partners.md`) | 3–6 | Via the association's youth wing or culture committee, after the owner's first contact. | Builds the relationship early; members who test may become custodians. |
| **University / JC dialect groups** | 3–6 | NUS, NTU, SMU, SUSS student Chinese societies; junior college dialect interest groups (e.g. [Nanyang JC "NYDialects"](https://www.nanyangjc.moe.edu.sg/life-at-nyjc/student-interest-groups/languages--cultural-and-heritage/nydialects/)). | Students are dependable testers and give detailed feedback. For school students under 18, go through the teacher-in-charge, not directly. |
| **Dialect class classmates** | 2–4 | If the owner or a friend attends a clan association dialect class, ask classmates. | Already motivated learners. |
| **Owner's workplace / church / CC interest group** | 2–4 | Short notice in a group chat. | Easy extras for the buffer. |

**Avoid** paid "12 testers" services. Google's page says it looks at
engagement; bought testers tend to install and never open the app, and it
puts the developer account at risk.

## Thank-you list

Ask each tester: "May we list your first name (or a nickname) as a founding
tester in the app's thank-you page?" Record yes/no with the owner. The CTO
can add a simple list to the About page later (request through the GM).

## Checklist for the owner

- [ ] CTO confirms the closed-test release is published and gives the opt-in link.
- [ ] Create the Google Group (or email list) in the Play Console.
- [ ] Fill in `[link]` and `[end date]` (start date + 15 days, one day of buffer).
- [ ] Send invitations; aim for 20 opted in by day 1.
- [ ] Day 3, 7, 10, 14 messages (above).
- [ ] Keep the feedback summary for the production application.
