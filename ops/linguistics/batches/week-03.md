# Week 3 Qwen batch (4–10 Jan 2027): kopitiam words, and the months

About 40 minutes in all. There are **three chats**, each taking 10–15 minutes:
- **Hokkien kopitiam**: kopi-o, kopi-c, siu dai, kosong, peng, takeaway, and
  紅包 ang pow. The CMO's culture pieces need these, and the dictionary has none
  of them.
- **Hakka months** and **Hainanese months**, moved here from week 2.

## Three steps (once per chat)

1. **Paste.** Open a new chat in Qwen (largest model, thinking on). Copy the
   whole grey box below and send it. When it answers, send the **self-check**
   box at the bottom of this page in the same chat.
2. **Save.** Copy Qwen's *second* answer, the list that ends with a line like
   `END 25`. Save it under the file name shown above the box. If saving a file
   is a hassle, paste it into the CLO chat instead.
3. **Tell us.** Send the GM one line, e.g. "Week 3 kopitiam done". The CLO
   checks it, imports it and opens a PR for you to merge.

*Note for the CLO:*
- **Singapore spellings:** the kopitiam chat asks for an extra `sg_spelling`
  list, and `import_qwen_batch.py` now keeps it as `headword.sg_spelling` (see
  `spelling-search.md`).
- **Mixed-language words:** words that mix Hokkien and Malay (kosong, peng)
  keep `origin: malay` and still use Tâi-lô in `romanized` where the syllable
  is Hokkien.


## Hokkien — kopitiam

Save as `data-intake/qwen/out-hokkien-kopitiam.jsonl`.

```
You are helping build tiagongSG, a free online dictionary of the Chinese dialects spoken in Singapore. Young Singaporeans use it to learn the language their grandparents speak. Native speakers will check every entry later, but your draft is what they start from, so accuracy matters far more than quantity.

DIALECT: Singapore Hokkien (the Amoy-type mix of Quanzhou and Zhangzhou speech used in Singapore).
THEME FOR THIS BATCH: Ordering at a Singapore kopitiam and hawker centre, plus red packets. Cover: kopi, kopi-o, kopi-c, kopi-o kosong, kopi siu dai (less sugar), kopi ka dai (more sugar), kopi gao / kopi po (strong / weak), kopi peng (iced), teh, teh-o, teh-c, teh peng, Milo (tak kiu), Milo dinosaur, yuan yang, 'one more', 'takeaway' (tapau / da bao, and 'in a bag'), 'eat here', 'no ice', 'how much?', 'uncle' and 'auntie' as ways to call the stall holder, and 紅包 ang pow (red packet) with 'give red packets' and 'receive red packets'. Many of these mix Hokkien with Malay (kosong, peng, gao) or English; give the word exactly as Singapore speakers say it, set "origin" accordingly, and use the dialect romanisation in "romanized" (e.g. Tâi-lô for 紅包 âng-pau). ALSO add a field "sg_spelling": a list of the everyday Singapore spellings people type, e.g. ["kopi-o", "kopi o"] or ["siu dai", "siew dai"] or ["ang pow", "ang pao"]
HOW MANY: up to 30 entries. Fewer correct entries are better than more uncertain ones.

RULES
1. Give each word as people in Singapore actually say it at home, at the market and at the hawker centre, not a textbook or Mandarin-derived form. If Singapore usage differs from Taiwan or Fujian usage, give the Singapore form and explain the difference in "sg_note".
2. Romanisation: Tâi-lô with tone diacritics (ts/tsh, not ch/chh), hyphens between syllables. Example of the format: 食飽未 = tsia̍h-pá-buē. Use exactly this system for every word and example. Also give IPA.
3. Characters: give the characters normally used to write the word. If there is no agreed character for a syllable, set "chars" to null. Never invent characters, and never substitute the Mandarin word.
4. Loanwords from Malay, English or other dialects are welcome; they are part of how Singapore Hokkien is spoken. Say where a word comes from in "origin".
5. Give one short example sentence a learner could really use, in Hokkien (romanised, plus characters if possible), with an English translation.
6. "confidence": "high" only if you are sure the word, meaning and pronunciation are right for Singapore Hokkien; "medium" if the word is right but you are unsure of the tones or the Singapore form; "low" otherwise. Leave a word out rather than guess.
7. Skip any meaning in the ALREADY IN THE DICTIONARY list below. The exception is a genuinely different word with the same English meaning (say so in "notes").
8. Output ONLY JSON Lines: one JSON object per line, with no commentary, headings or code fences. After the last entry, write one final line exactly like: END 37 (the number of entries you gave).

FIELDS (every line must have all of them; use null when something does not apply)
{"english": "short English meaning", "chars": "characters or null", "romanized": "romanisation", "ipa": "IPA", "pos": "noun | verb | adjective | adverb | pronoun | measure word | particle | numeral | conjunction | expression | interjection", "literal": "literal meaning of the parts, or null", "example": {"romanized": "...", "chars": "... or null", "english": "..."}, "register": "informal | neutral | formal | vulgar", "frequency": "very_common | common | uncommon", "origin": "native | mandarin | malay | english | other dialect: <name>", "variety": "the specific variety if it matters, or null", "sg_note": "how Singapore usage differs, or null", "confidence": "high | medium | low", "notes": "anything a native-speaker reviewer should check, or null", "sg_spelling": ["everyday Singapore spelling", "..."]}

ALREADY IN THE DICTIONARY FOR HOKKIEN (skip these meanings):
Above; Afraid; Afraid of dying; overly cautious; cowardly; Again; Airport; Alcohol/Wine; Angry; Ask; Aunt (father's sister); Autumn; Back; Bak kut teh; Bathe; Beer; Below; Bicycle; Big shot; important person; boss; Bird; Bitter; Black; Bland; Blue; Bored; tired; fed up; sick of something; Borrow; Bothered; Bread; Breakfast; Bus; Buy ticket; Call; Cannot buy; too expensive; Car; Car; vehicle (childish/cute term); Cat; Char kway teow; Cherish; Chicken; Child; Chili sauce; Clear soup; Clear; obvious; transparent; Close to; Coffee; Cold drink; Cook; Cow/Beef; Crab; Curry; Daughter; Delicious; Dinner; Dislike; Ear; Egg; Eight; Eight o'clock; Embarrassed; shy; sorry; feeling bad; Excited; Excuse me; Excuse me; May I ask; Expensive; Express thanks; Eye; Family affection; Father; Fear of losing out; overly competitive; February; Find; Fish; Fish ball; Five; Foot/Leg; Footstep; pace; walking speed; Four; Fragrant; Friday; Fried rice; Friend; Frightened; Garlic; Get off; Get on; Ginger; Give; going to; about to (future/volition marker); Good afternoon; Good morning; Good night; Goodbye; Goodbye; Gossip; rumors; idle talk; Grandchild; Grandfather (maternal); Grandfather (paternal); Grandmother (maternal); Grandmother (paternal); Hainanese chicken rice; Hair; Half; Hand/Arm; Happy; Have you eaten yet?; Head; Heart; Hello; Honest; Hot drink; Hour; How are you all?; How are you?; How much; Husband; I'm sorry; Impolite; January; Juice; Laksa; Left; Let's go; Lonely; Long; Long time no see; Lunch; Man; Manners; Marinated egg; Meat; Messy; chaotic; disorganized; Middle; Milk; Minute; Miss; Mixed vegetables; Monday; More; Mother; Mountain; hill (used in place names); Mouth; My name is; Near sea; Neck; New; Nine; Nine o'clock; No traffic; Noodles; Nose; Nosy; busybody; interfering in others affairs; Oil; Old; Old person; Older brother; Older sister; One; Opposite; Orange; Oyster omelette; Parking lot; Pig/Pork; Pink; Please; Pork blood cake; Purple; Read; Reassured; Red; Red braised pork; Respect; Return; Rice; Rice vermicelli; Right; Sad; Salt; Salty; Satisfied; Saturday; Sauce; Seat; Second; See you later; Seven; Seven o'clock; Short; Shrimp; Sir/Mister; Six; Sleep in bed; Son/Child; Sorry; Excuse me; Sorry; excuse me; pardon; Soup; broth (general term); Sour; Soy sauce; Spicy; Spring; Stinky; Stomach/Belly; Stranger; Street; Sugar; Summer; Sunday; Surprise; Surprised; Sweep; Sweet; Sweet and sour; Taxi; Tea; Ten; Ten o'clock; Ten thousand; Terrifying; extremely scary; Thank you; Thick soup; Thousand; Three; Thursday; Time; Tired; to arrive; to reach; to buy; to change; to exchange; to close; to shut; to come; to drink; to drive; to earn money; to eat; To eat wind; to travel for leisure; to go; to have no clue; to not understand at all; to help; to lend a hand; to hit; to beat; to hurt; to ache; to invite; to ask someone to come along; to know (a fact); to laugh; to smile; to learn; to listen; to hear; to live; to reside; to open; to pick up; to play (children); to put; to keep (somewhere); to run; to sell; to sit; to speak; to say; to tell; to stand; to stir-fry; to take; to bring (in the hand); to teach; to think; to reckon; to walk; to want; to wash (things); to wear; to put on (clothes); to wipe; to wrap up; to take away (food); Tofu; Tomato sauce; Tongue; Tooth; Traffic jam; Traffic light; Train; Train station; Tuesday; Two; Uncle (father's younger brother); Unsatisfied; Vegetables; Wait; Wake up; Wash dishes; Watch; Water; Wednesday; Welcome; What's your name?; White; Wife; Wine; Winter; Woman; Worker; laborer; construction worker; Write; Yellow; You're welcome (don't be polite); Young person; Younger brother; Younger sister; Zero
```

## Hakka — months

Save as `data-intake/qwen/out-hakka-months.jsonl`.

```
You are helping build tiagongSG, a free online dictionary of the Chinese dialects spoken in Singapore. Young Singaporeans use it to learn the language their grandparents speak. Native speakers will check every entry later, but your draft is what they start from, so accuracy matters far more than quantity.

DIALECT: Singapore Hakka. Singapore has several Hakka varieties (Hopo 河婆, Dabu 大埔, Huiyang 惠阳, Meixian 梅县). Use the Meixian standard unless the word is specific to another variety, and name the variety in "variety".
THEME FOR THIS BATCH: The months and talking about time by month: January to December (正月/一月 … 十二月, as Singapore speakers actually say each one, including the traditional lunar-calendar names such as 正月 if that is what people say), plus 'month', 'this month', 'last month', 'next month', 'the beginning of the month', 'the end of the month', and 'what month is it?'. Write the number word in full in the romanisation, never as a digit
HOW MANY: up to 20 entries. Fewer correct entries are better than more uncertain ones.

RULES
1. Give each word as people in Singapore actually say it at home, at the market and at the hawker centre, not a textbook or Mandarin-derived form. If Singapore usage differs from Meixian or other parts of Guangdong usage, give the Singapore form and explain the difference in "sg_note".
2. Romanisation: Guangdong Hakka Pinyin (Meixian scheme) with tone numbers, spaces between syllables. Example of the format: 客家 = hag5 ga1. Use exactly this system for every word and example. Also give IPA.
3. Characters: give the characters normally used to write the word. If there is no agreed character for a syllable, set "chars" to null. Never invent characters, and never substitute the Mandarin word.
4. Loanwords from Malay, English or other dialects are welcome; they are part of how Singapore Hakka is spoken. Say where a word comes from in "origin".
5. Give one short example sentence a learner could really use, in Hakka (romanised, plus characters if possible), with an English translation.
6. "confidence": "high" only if you are sure the word, meaning and pronunciation are right for Singapore Hakka; "medium" if the word is right but you are unsure of the tones or the Singapore form; "low" otherwise. Leave a word out rather than guess.
7. Skip any meaning in the ALREADY IN THE DICTIONARY list below. The exception is a genuinely different word with the same English meaning (say so in "notes").
8. Output ONLY JSON Lines: one JSON object per line, with no commentary, headings or code fences. After the last entry, write one final line exactly like: END 37 (the number of entries you gave).

FIELDS (every line must have all of them; use null when something does not apply)
{"english": "short English meaning", "chars": "characters or null", "romanized": "romanisation", "ipa": "IPA", "pos": "noun | verb | adjective | adverb | pronoun | measure word | particle | numeral | conjunction | expression | interjection", "literal": "literal meaning of the parts, or null", "example": {"romanized": "...", "chars": "... or null", "english": "..."}, "register": "informal | neutral | formal | vulgar", "frequency": "very_common | common | uncommon", "origin": "native | mandarin | malay | english | other dialect: <name>", "variety": "the specific variety if it matters, or null", "sg_note": "how Singapore usage differs, or null", "confidence": "high | medium | low", "notes": "anything a native-speaker reviewer should check, or null"}

ALREADY IN THE DICTIONARY FOR HAKKA (skip these meanings):
Adult; elder; grown-up; Afraid; Afternoon; Airplane; Angry; Beach; Beef; Beer; Bicycle; Bird; Bitter; Black; Bland; Blue; Bowl; Bridge; Brothers; buddies; close friends; Brothers; siblings; Building; Bus; Car; Cat; Chicken; Child; Child; young person; kid; Classmate; Coffee; Colleague; Come; Cow; Daybreak; Daytime; Do not worry; relax; take it easy; Doctor; Dog; Eat; Eight; Evening; Excited; Excuse me; May I ask; Eye; Father; Female; Firefighter; Fish; Five; Foot; Four; Fragrant; Friend; Glass; Go; Good luck; Good morning; Good night; Good night; Goodbye; Goodbye; Got it; that is right; correct; Green; Hand; Happy; Have you eaten?; Head; Hello; Hello; how are you?; Home; Horse; How are you?; Husband (colloquial); I do not know; Is that so? Really?; Juice; Kitchen; Lake; Let me tell you; Library; Lonely; Male; Man; Market; Meat; Milk; Morning; Mother; Mountain; Mouth; Neighbor; Night; Nine; No money; broke; No time; busy; Noodles; Noon; Nose; Nowadays; these days; Office; Old person; Older brother; One; Orange; Park; Peace; safe journey; take care; Pig; Pink; Plate; Please; Police; Pork; Purple; Red; Relative; Rice; River; Room; Sad; Salty; School; See you later; Seven; Sheep; Ship; Shop; Shrimp; Sisters; siblings; Sleep; Sorry; embarrassed; Sorry; Excuse me; Sour; Spicy; Stinky; Stranger; Student; Surprised; Sweet; Taxi; Tea; Teacher; Ten; Thank you; Three; Tired; Today; Tomorrow; Train; Two; Vegetables; Vehicle; Very beautiful; very pretty; Very good; excellent; Very powerful; impressive; awesome; Wait a moment; hold on; Walk; Water; Week; Welcome; White; Wife (colloquial); Wine; Woman; Year; Yellow; Yesterday; You are welcome; do not be polite; You do not know; You're welcome; Young person; Younger sister
```

## Hainanese — months

Save as `data-intake/qwen/out-hainanese-months.jsonl`.

```
You are helping build tiagongSG, a free online dictionary of the Chinese dialects spoken in Singapore. Young Singaporeans use it to learn the language their grandparents speak. Native speakers will check every entry later, but your draft is what they start from, so accuracy matters far more than quantity.

DIALECT: Singapore Hainanese (Wenchang 文昌 type, the main variety in Singapore).
THEME FOR THIS BATCH: The months and talking about time by month: January to December (正月/一月 … 十二月, as Singapore speakers actually say each one, including the traditional lunar-calendar names such as 正月 if that is what people say), plus 'month', 'this month', 'last month', 'next month', 'the beginning of the month', 'the end of the month', and 'what month is it?'. Write the number word in full in the romanisation, never as a digit
HOW MANY: up to 20 entries. Fewer correct entries are better than more uncertain ones.

RULES
1. Give each word as people in Singapore actually say it at home, at the market and at the hawker centre, not a textbook or Mandarin-derived form. If Singapore usage differs from Wenchang or Haikou usage, give the Singapore form and explain the difference in "sg_note".
2. Romanisation: Hainanese pinyin with tone numbers, spaces between syllables. IPA is required for every entry, since Hainanese romanisations vary; show implosives (ɓ, ɗ) in the IPA. Use exactly this system for every word and example. Also give IPA.
3. Characters: give the characters normally used to write the word. If there is no agreed character for a syllable, set "chars" to null. Never invent characters, and never substitute the Mandarin word.
4. Loanwords from Malay, English or other dialects are welcome; they are part of how Singapore Hainanese is spoken. Say where a word comes from in "origin".
5. Give one short example sentence a learner could really use, in Hainanese (romanised, plus characters if possible), with an English translation.
6. "confidence": "high" only if you are sure the word, meaning and pronunciation are right for Singapore Hainanese; "medium" if the word is right but you are unsure of the tones or the Singapore form; "low" otherwise. Leave a word out rather than guess.
7. Skip any meaning in the ALREADY IN THE DICTIONARY list below. The exception is a genuinely different word with the same English meaning (say so in "notes").
8. Output ONLY JSON Lines: one JSON object per line, with no commentary, headings or code fences. After the last entry, write one final line exactly like: END 37 (the number of entries you gave).

FIELDS (every line must have all of them; use null when something does not apply)
{"english": "short English meaning", "chars": "characters or null", "romanized": "romanisation", "ipa": "IPA", "pos": "noun | verb | adjective | adverb | pronoun | measure word | particle | numeral | conjunction | expression | interjection", "literal": "literal meaning of the parts, or null", "example": {"romanized": "...", "chars": "... or null", "english": "..."}, "register": "informal | neutral | formal | vulgar", "frequency": "very_common | common | uncommon", "origin": "native | mandarin | malay | english | other dialect: <name>", "variety": "the specific variety if it matters, or null", "sg_note": "how Singapore usage differs, or null", "confidence": "high | medium | low", "notes": "anything a native-speaker reviewer should check, or null"}

ALREADY IN THE DICTIONARY FOR HAINANESE (skip these meanings):
Afraid; Afternoon; Airplane; Angry; Be careful; Beach; Beef; Beer; Bicycle; Bird; Bitter; Black; Bland; Blue; Bowl; Bridge; Brothers; buddies; close friends; Building; Bus; Cannot take it; unbearable; Car; Cat; Chicken; Child; Classmate; Coffee; Colleague; Come; Come quickly; hurry up; Cow; Day; Delicious; tasty; Doctor; Dog; Eat; Eight; Evening; Excited; Excuse me; May I ask; Eye; Father; Female; Firefighter; Fish; Five; Four; Fragrant; Friend; Glass; Go; Good morning; Good night; Good night; Goodbye; Goodbye; Got it; that is right; correct; Grandfather; Grandmother / mother; Green; Hand; Happy; Have you eaten?; Head; Hello; Home; Horse; How are you?; Husband (colloquial); I do not know; I want to go; Is that so? Really?; Juice; Kitchen; Lake; Let me tell you; Library; Lonely; Male; Man; Market; Meat; Milk; Morning; Mother; Mountain; Mouth; Neighbor; Nine; No problem; Noodles; Noon; Nose; Nowadays; these days; Office; Old person; Older brother; One; Orange; Park; Person; Pink; Please; Police; Pork; Purple; Red; Relative; Rice; River; Room; Sad; Salty; School; See you later; Seven; Sheep; Ship; Shop; Sleep; Sorry; embarrassed; Sorry; Excuse me; Sour; Stinky; Stranger; Student; Surprised; Taxi; Tea; Teacher; Ten; Thank you; Three; Tired; To drink water; To return; to go back; To walk; to go on foot; Train; Two; Two people; a couple; Vegetables; Vehicle; Very beautiful; very pretty; Very bored; very idle; Very powerful; impressive; awesome; Walk; Water; Week; Welcome; What are you eating?; Where are you going?; White; Wife (colloquial); Wine; Woman; Year; Yellow; You are welcome; Young person; Younger sister
```

## Self-check prompt (send in the same chat, after Qwen's first answer)

```
Now review your list line by line as a strict native speaker who grew up in Singapore. For each entry, if the word choice, tones, characters or example sentence might be wrong, or isn't how Singaporeans actually say it, either lower its confidence and explain why in "notes", or remove the entry. Output the full corrected list as JSON Lines in the same format, ending with END and the count.
```
