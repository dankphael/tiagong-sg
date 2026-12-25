# Member welcome and "your first word" guide

Owner: Community. Drafts for the CTO to place (and the CMO to reuse in posts
and the Play listing screenshots). Chinese and English. Button names match
the site on `origin/main` (2026-12-20); the site's buttons are in English, so
the Chinese guide gives the English label in brackets.

---

## 1. Welcome message for new members

**Where it goes (CTO):** shown once, after a member's first sign-in (e.g. on
`/welcome` above "Pick a dialect to start"), and reusable as the first
in-app notification. Under-13s don't get accounts (`privacy-policy-children.md`,
PR #45), so this is for teens and adults.

### English

> **Welcome to tiagongSG!** 🏮
>
> This is a place to learn and keep our dialects: Hokkien, Teochew,
> Cantonese, Hakka and Hainanese.
>
> **Start here:**
> - **Pick your dialect**, then try today's challenge: 10 quick questions.
> - **Look up a word** your grandparents use, and listen to it.
> - **Know a word that's missing?** Add it. Every word you add helps the next
>   learner.
>
> Many words here were first written by a computer and carry an **"AI
> draft"** label. If you speak the dialect, your corrections and recordings
> make the dictionary real.
>
> Be kind; we're all learning. Our community guidelines are here: [link].
> Questions? tiagongsingapore@gmail.com

### 中文

> **欢迎来到 tiagongSG！** 🏮
>
> 这里是学习和保留方言的地方：福建话、潮州话、广东话、客家话和海南话。
>
> **从这里开始：**
> - **选你的方言**，做今天的挑战：十道小题。
> - **查一个**祖父母常说的词，听一听。
> - **知道词典里没有的词？** 加进来。你加的每一个词，都会帮助下一个学习的人。
>
> 这里很多词最初是电脑写的，标着 **"AI draft"（AI 草稿）**。如果你会说这个方言，
> 你的更正和录音会让词典更真实。
>
> 大家都在学习，请互相友善。社区守则：[link]。有问题请写信到 tiagongsingapore@gmail.com。

---

## 2. How to add your first word

**Where it goes (CTO):** a "How it works" link on the Contribute page and
on "Add a missing word"; also a WhatsApp-ready text the owner can send.
Takes about 2 minutes.

### English

**Add a word your family uses**

1. **Sign in**, then tap **Contribute** (bottom bar on phones) and choose
   **Add a missing word**. Or, if a dictionary search finds nothing, tap
   **Add a new word →** under "Know this word?".
2. **Find it.** Choose your dialect. Type the word the way you'd spell it,
   or in Chinese characters.
   - If it's **already there**, tap it to open it, or record how you say it.
   - If not, tap **Add this word** (or **None of these. Add it**).
3. **Describe it.** Fill in:
   - **How it's spelled**: your best spelling is fine.
   - **Chinese characters**, if you know them (skip if not).
   - **What it means in English**.
   - **More details (optional)**: when or where you hear it, e.g. "my Ah Ma
     says this at dinner".
   Tap **Next: say it**.
4. **Say it.** Tap the microphone and say the word once, clearly (up to
   about 10 seconds). Tap **Send with my recording**. No mic? Tap **Skip and
   send**.

**What happens next:** "Thank you. Your word is in." A native-speaker
custodian for that dialect checks it before it appears in the dictionary.
You get some points now and more when it's approved; with a recording, a bit
more. Your name appears on your recording.

**Tips**
- Not sure of the spelling? Write it how it sounds. Custodians will help.
- Only record your own voice, or someone who has said yes to being recorded.
  Recordings are public.
- One word at a time is perfect.

### 中文

**加一个你家里常说的词**

1. **登录**（Sign in），按 **Contribute**（贡献，手机在下面的选项栏），选 **Add a missing word**（添加缺少的词）。
   或者在词典里找不到时，按 "Know this word?" 下面的 **Add a new word →**。
2. **找一找**（Find it）：选你的方言，用你习惯的拼法或中文字打出这个词。
   - 如果 **已经有了**，按一下打开它，或者录下你的说法。
   - 如果没有，按 **Add this word**（或 **None of these. Add it**）。
3. **说明一下**（Describe it）：
   - **怎么拼**（How it's spelled）：照你会的拼就好。
   - **中文字**（Chinese characters）：知道就写，不知道可以跳过。
   - **英文意思**（What it means in English）。
   - **补充（可选）**：什么时候、在哪里听到，例如"阿嬷吃饭时常说"。
   按 **Next: say it**。
4. **说出来**（Say it）：按麦克风，清楚地说一次（最多大约十秒）。
   按 **Send with my recording**（连录音一起送出）。没有麦克风？按 **Skip and send**。

**接下来：** 会看到 "Thank you. Your word is in."（谢谢，你的词收到了）。
这个方言的母语守护人会先核对，然后才会出现在词典里。你现在就得到一些分数，核对通过后会再得到更多；
有录音的话再多一点。你的名字会显示在你的录音上。

**小提示**
- 不确定怎么拼？照读音写就好，守护人会帮忙。
- 只录你自己的声音，或者已经同意被录音的人。录音是公开的。
- 一次一个词就很好。

---

## Notes for the CTO and CMO

- The welcome assumes the **guidelines page** exists ([link]); until then,
  drop that sentence.
- Button names above are from `src/components/contribute/AddWordFlow.js`,
  `src/app/contribute/page.js` and `src/app/dictionary/page.js`. If they
  change, change this guide.
- Once the terms step from `moderation-gaps.md` (PR #51) exists, the first
  word will show the guidelines "I agree" screen first; add a line to step 1.
- CMO: the four steps make a good 30-second screen-recording post ("Add your
  Ah Ma's word in 2 minutes").
