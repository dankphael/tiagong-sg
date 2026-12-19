# CLO sign-off: CMO January calendar (`ops/marketing/calendar-2027-01.md`)

CLO, 2026-12-19. Checked against `origin/cmo-work`, calendar commit `1bef5bc`.
Every item is still an AI draft that no native speaker has checked, which the
posts already say. "Approved" means the item is correct as far as the CLO can
check without a custodian.

| Where | As written | Verdict | Use instead |
|---|---|---|---|
| Wk 1, Hokkien 食飽未 (`7f4e0a23`), card, video, challenge, cheat sheet | `chiah-pá-buē` | **Correct it.** The stored spelling mixes POJ and Tâi-lô and has lost the tone mark on 食 (tone 8). Meaning and usage are right: it's the everyday greeting. | **`tsia̍h-pá-buē`** (Tâi-lô, the CLO's recommendation). If the owner chooses POJ, use `chia̍h-pá-buē`. Optional street-spelling line for the card: "jiak pa buay". The example becomes *Lí tsia̍h-pá-buē?* The dictionary entry will be fixed to match before Mon 11 Jan. |
| Wk 1 video, Teochew 食飽未 (`264754e0`) | `ziah8 ba2 boi6` | **Hold** until a Teochew speaker confirms it. `ziah8 ba2` is right. The last word looks wrong for Peng'im: 未 starts with a voiced b, which Peng'im writes `bh`, and its tone is likely 7. That gives roughly `bhuê7`, or `bhoi7` in some families. | Ask a Teochew-speaking family member (the founder's household would do). Otherwise drop this slide, as with Hakka. |
| Wk 1 video, Cantonese 食咗飯未 (`08836b1d`) | `sik6 zo2 faan6 mei6` | **Approved.** | n/a |
| Wk 1 video, Hainanese 食飽未 (`10f7c27c`) | `tsiok8 pau8 boi8` | **Drop it.** It fails the audit: the spelling isn't Hainanese pinyin, and tone 8 on 飽 is unlikely. | Treat it like Hakka: "Hainanese speakers, help us?" |
| Wk 1 video, Hakka note | (not shown) | **Agree** with leaving it out. | n/a |
| Wk 1 WhatsApp line | 这个周末问阿嬤/阿公一句：食飽未？ | **Small fix.** It mixes simplified and traditional characters. | 这个周末问阿嬷、阿公一句：食饱未？ |
| Wk 2, Teochew 阿嬤 (`de7945f4`) | `a1 ma2`, "Grandmother (paternal)" | **Approved.** For the gloss, "Grandmother" is safer: many families use 阿嬤 for both sides. | n/a |
| Wk 2, Teochew 阿公 (`b9ca9d52`) | `a1 kong1` | **Correct it.** In Peng'im `k` is the breathy sound; 公 is written `gong1`. | **`a1 gong1`**. The dictionary entry will be fixed to match. |
| Wk 2 video, Hokkien 阿嬤 (`33d06689`) | `a-má` | **Approved.** The same in Tâi-lô and POJ. | n/a |
| Wk 2 video, Cantonese 阿嫲 (`7d4e1811`) | `aa3 maa4` | **Approved.** This is the father's mother. Cantonese often uses other words for the mother's side (婆婆 / 外婆), so the caption's "Mum's side or Dad's side?" fits well. | n/a |
| Wk 2 note, Hainanese 阿媽 (`a34dd7af`) | "Grandmother / mother" | **Agree** with not using it. It needs a custodian. | n/a |
| Wk 3, Cantonese 紅包 (`b98a317a`) | `hung4 baau1`, red packet | **Approved.** | n/a |
| Wk 3 note, 紅包 vs 利是 | "Singapore and Malaysia Cantonese say 紅包; Hong Kong says 利是 lei6 si6" | **Approved with softening:** "mostly say". Some Singapore Cantonese families say 利是 too. `lai6 si6` is also heard. | "In Singapore most Cantonese speakers say 紅包…" |
| Wk 3 video, example | `san1 nin4 sau1 dou2 hou2 do1 hung4 baau1` | **Approved.** The entry does store characters. | 新年收到好多紅包。 |
| Wk 3 Sat, Chinese line | 一字一音：录下阿嬤/阿公的声音。 | **Small fix:** use simplified throughout. | 一字一音：录下阿嬷、阿公的声音。 |
| Wk 4, Cantonese 恭喜 (`2f0332fd`) | `gung1 hei3` | **Correct it.** 喜 is tone 2. | **`gung1 hei2`**, everywhere in week 4 (the card, the caption and the cheat sheet). The full greeting, if wanted: 恭喜發財 `gung1 hei2 faat3 coi4`. The dictionary entry will be fixed to match. |
| Sat 6 Feb card and caption, Mandarin | 新年快乐 | **Approved.** It is correct Mandarin, in simplified characters like the other Mandarin lines. | n/a |
| Sat 6 Feb, dialect greeting beside it (added 2026-12-20) | (none) | **Yes, add one or two.** It's a dialect site, and the day matters most to the families we want to reach. Keep them short. | "新年快乐！ Cantonese 恭喜發財 `gung1 hei2 faat3 coi4` · Hokkien 新年快樂 `sin-nî khuài-lo̍k`. How does your family say it?" The Cantonese greeting ties back to the week-4 恭喜 card. Both greetings are supplied by the CLO, not yet in the dictionary, and not yet checked by a speaker (same status as week 4's 恭喜發財). Teochew, Hakka and Hainanese are left as the question, which invites answers. |

**The dictionary fixes** for 食飽未 (Hokkien), 阿公 (Teochew), 恭喜 (Cantonese)
and Hokkien 快樂 (stored as the garbled `khuai-gio̍ok`, now `khuài-lo̍k`) are in
`data-intake/fixes/2026-12-cmo-words.csv`, applied with
`scripts/apply_fixes.py`. They need to be merged before the posts go out. If
they can't land in time, the posts should still use the corrected spellings. A
post and the site disagreeing is better than posting an error.

The New Year greetings themselves (恭喜發財, 新年快樂 in each dialect) come in
through week 6 of the batch plan (25–31 Jan), before 6 Feb.
