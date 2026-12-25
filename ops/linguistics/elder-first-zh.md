# Elder-first: 中文 text (CLO)

*Chinese for the CMO's drafts in `ops/marketing/elder-first-copy.md`
(branch `cmo-elder-first`), §2 consent note and §3 A4 QR sheet. It is
written in simplified characters, the form most older Singapore readers learned,
in short plain sentences. 录音, 删除, 名字 and 化名 are kept, as the CMO asked.
If the English changes, or `/privacy` and the voice consent (#83/#87) say
something different, those win and this text changes with them. CLO,
2026-12-21.*

---

## 1. Consent note (for the CTO)

> **Superseded for the app (2026-12-21).** The CTO's build (#98, `src/lib/consentCopy.js`) changed the English to match what the app does today: recordings are public, the name is the profile name or a nickname, you delete with the Delete button, and "we never" covers only selling and adverts. The CLO sent the CTO matching 中文 by message, and the CTO commits it in #98. The text below matches the CMO's original draft and the review-queue version, so use it once a checker listens first.

**Short (beside every Record button, one line):**

> 您的录音会用来教大家说方言。显示什么名字由您决定，录音随时可以删除。［我们怎样使用录音］

**Full (on /signin and the first record screen):**

> **录音之前，请先看一看**
> - **录音做什么用：** 我们会保存您的录音，让大家听到这个词真正怎么说。检查的人会先听，批准以后才会给别人听到。
> - **您的名字：** 显示什么由您决定：真名、化名，或者不显示名字。
> - **删除：** 您随时可以在"我的资料"里自己删除录音，也可以写电邮到tiagongsingapore@gmail.com，我们帮您删除。
> - **我们绝不** 出售您的声音，不拿来做广告，也不交给其他公司。
> - 未满 18 岁？请先问父母。
>
> ［ 我明白了，开始录音 ］

Two conditions carried over from the English:
- **"From your profile."** Until a working delete button exists, replace the
  删除 line with:
  > - **删除：** 写电邮到tiagongsingapore@gmail.com告诉我们，我们会在 7 天内删除您的录音。
- **"We never."** Use the 我们绝不 line only once the CTO and `/privacy`
  confirm it is true. If they don't, drop the line.

**Family link screen (one line):**

> 这个链接是您的孙儿做的。他们也可以帮您删除这些录音。

(孙儿 covers grandsons and granddaughters.)

## 2. A4 QR sheet (for the CMO and Community)

| Part | 中文 | English (CMO) |
|---|---|---|
| Headline (48 pt+) | **您的方言，值得被听见** | Your dialect deserves to be heard |
| Paragraph (22 pt) | tiagongSG 是一个免费网站，教大家学福建话、潮州话、广东话、客家话和海南话。现在网站上的词语都是电脑写的草稿。我们需要像您这样真正会说的人来录音。 | tiagongSG is a free website… We need real voices like yours. |
| Step 1 | 1. 用手机扫描二维码 | Scan with your phone |
| Step 2 | 2. 说 5 个词 | Say 5 words |
| Step 3 | 3. 完成！大约 2 分钟 | Done! About 2 minutes |
| Ticks | ✓ 免费　✓ 没有广告　✓ 可以用化名　✓ 随时可以删除 | Free · No adverts · Use a nickname · Delete any time |
| Help | 需要帮忙？可以请孙儿帮忙，或者联系： | Need help? Ask a grandchild, or: |
| No account needed | 不用登入也可以录音。不登入的录音，别人听到之前，检查的人会先听。 | No account needed: we check those recordings before anyone else hears them. |
| Under 18 | 未满 18 岁？请让家里的大人来录音。 | Under 18? Please ask an adult in your family to record. |

Notes:
- **The dialect names** are the everyday ones Singapore readers use: 福建话,
  潮州话, 广东话, 客家话, 海南话.
- **"No adverts"** (没有广告): keep this tick only if the site really carries
  no ads, the same condition as the English.

## 3. Picture guide: "How to help Ah Ma record in 2 minutes"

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
> 如果您按了"可以"，录音一发送就会公开。除非您的家人选择显示名字，或者您自己加上名字，否则不会显示任何名字。您的家人随时可以帮您删除这些录音。tiagongsg.com · tiagongsingapore@gmail.com

Notes:
- **"Checker" is 检查的人** everywhere an older speaker reads it, on the app
  screens and on paper. 审核员 is an office word. (CLO, 2026-12-21)
- **Step ② wording.** It asks about 大家 (everyone), not 学生 (learners),
  because a Yes makes the recording public to anyone. It matches the app (#135).
- **Family-link recordings are public at once after a Yes** (owner's decision,
  2026-12-21, passed on by the GM). Step ② and the small print now say so; the
  earlier "a checker listens first" line is gone. Use this version only when
  the app works this way.
