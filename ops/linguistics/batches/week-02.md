# Week 2 Qwen batch (28 Dec 2026 – 3 Jan 2027): family members, and the months

About 45 minutes in all. There are **four chats**, each taking 10–15 minutes:
- three family chats, one each for **Teochew**, **Hakka** and **Hainanese**;
- one short **months** chat for Teochew (the CLO will ask for Hakka and
  Hainanese months in week 3 if this one works well).

## Three steps (once per chat)

1. **Paste.** Open a new chat in Qwen (largest model, thinking on). Copy the
   whole grey box below and send it. When it answers, send the **self-check**
   box at the bottom of this page in the same chat.
2. **Save.** Copy Qwen's *second* answer, the list that ends with a line like
   `END 38`. Save it under the file name shown above the box. If saving a file
   is a hassle, paste it into the CLO chat instead.
3. **Tell us.** Send the GM one line, e.g. "Week 2 Teochew family done". The
   CLO checks it, imports it and opens a PR for you to merge.

*Note for the CLO:*
- **Why these chats:** these replace the 27 withdrawn copies of Hokkien words
  (family and food) and the 34 months written as digits. See the audit, §4
  and §8.
- **"Already in the dictionary" lists:** they were generated as if the archive
  PR (#41) had been merged.
- **Same theme as week 1:** the family theme text is word-for-word the same, so
  the meanings line up across dialects.


## Teochew — family

Save as `data-intake/qwen/out-teochew-family.jsonl`.

```
You are helping build tiagongSG, a free online dictionary of the Chinese dialects spoken in Singapore. Young Singaporeans use it to learn the language their grandparents speak. Native speakers will check every entry later, but your draft is what they start from, so accuracy matters far more than quantity.

DIALECT: Singapore Teochew (Chaozhou/Shantou type as spoken in Singapore).
THEME FOR THIS BATCH: Family members and how to address them. Cover: grandparents on the father's side and the mother's side; father and mother (both how a child addresses them and how you refer to them); the father's older and younger brothers and their wives; the father's sisters and their husbands; the mother's brothers and their wives; the mother's sisters and their husbands; older and younger brothers and sisters; cousins (father's side and mother's side if the dialect distinguishes them); parents-in-law, son-in-law, daughter-in-law, sister-in-law, brother-in-law; sons, daughters, grandchildren (son's children and daughter's children if distinguished); great-grandparents; and the general words for relatives, the eldest, the youngest. For each, give the term a grandchild in Singapore actually uses to call that person, and say in sg_note if the term used to address the person differs from the term used to talk about them
HOW MANY: up to 40 entries. Fewer correct entries are better than more uncertain ones.

RULES
1. Give each word as people in Singapore actually say it at home, at the market and at the hawker centre, not a textbook or Mandarin-derived form. If Singapore usage differs from Chaozhou or Shantou usage, give the Singapore form and explain the difference in "sg_note".
2. Romanisation: Peng'im (Guangdong Teochew romanisation) with tone numbers 1 to 8, spaces between syllables. Example of the format: 潮州 = dio5 ziu1. Use exactly this system for every word and example. Also give IPA.
3. Characters: give the characters normally used to write the word. If there is no agreed character for a syllable, set "chars" to null. Never invent characters, and never substitute the Mandarin word.
4. Loanwords from Malay, English or other dialects are welcome; they are part of how Singapore Teochew is spoken. Say where a word comes from in "origin".
5. Give one short example sentence a learner could really use, in Teochew (romanised, plus characters if possible), with an English translation.
6. "confidence": "high" only if you are sure the word, meaning and pronunciation are right for Singapore Teochew; "medium" if the word is right but you are unsure of the tones or the Singapore form; "low" otherwise. Leave a word out rather than guess.
7. Skip any meaning in the ALREADY IN THE DICTIONARY list below. The exception is a genuinely different word with the same English meaning (say so in "notes").
8. Output ONLY JSON Lines: one JSON object per line, with no commentary, headings or code fences. After the last entry, write one final line exactly like: END 37 (the number of entries you gave).

FIELDS (every line must have all of them; use null when something does not apply)
{"english": "short English meaning", "chars": "characters or null", "romanized": "romanisation", "ipa": "IPA", "pos": "noun | verb | adjective | adverb | pronoun | measure word | particle | numeral | conjunction | expression | interjection", "literal": "literal meaning of the parts, or null", "example": {"romanized": "...", "chars": "... or null", "english": "..."}, "register": "informal | neutral | formal | vulgar", "frequency": "very_common | common | uncommon", "origin": "native | mandarin | malay | english | other dialect: <name>", "variety": "the specific variety if it matters, or null", "sg_note": "how Singapore usage differs, or null", "confidence": "high | medium | low", "notes": "anything a native-speaker reviewer should check, or null"}

ALREADY IN THE DICTIONARY FOR TEOCHEW (skip these meanings):
Accountant; Afraid; Afternoon; Airplane; Angry; Artist; Back; bag; sack; Bak kut teh; Be careful; Beach; Because; since; bed; Beef; Beer; Bicycle; Bird; Bitter; Black; Bland; blanket; quilt; Blue; bottle; Bowl; Bridge; Brothers; buddies; close friends; bucket; Building; Bus; Cannot take it; unbearable; Cat; chair; Chicken; Child; chopsticks; Classmate; clock; bell; Coffee; Colleague; Come; Come quickly; hurry up; Crab; Cry; cup; Daybreak; Daytime; Delicious; tasty; Doctor; Dog; door; Drive; Dusk; Ear; Eat; Eight; electric fan; Engineer; Excited; Excuse me; May I ask; Eye; fan (hand fan); Farmer; Father; Female; Firefighter; Fish; Five; floor; ground; flower; Foot; Four; Fragrant; Friend; Glass; Go; Good luck; Good morning; Good night; Goodbye; Goodbye; Got it; that is right; correct; Grandfather (paternal); Grandmother (paternal); Green; Hand; Happy; Happy; joyful; glad; Hate; Have you eaten?; Hawker centre; Head; Heart; Hello; Home; How are you?; Husband; I do not know; I want to go; I'm sorry; Is that so? Really?; Juice; key; Kitchen; knife; Lake; Laksa; lamp; light; Laugh; Lawyer; Let me tell you; Library; Lonely; Long time no see; Love; Male; Man; Market; Meat; Merchant; Milk; mirror; Miss; Morning; mosquito net; Mother; Mouth; MRT; Neighbor; Night; Nine; No need; do not need; No problem; Noodles; Noon; Nose; Nowadays; these days; Nurse; Office; Old person; Older brother; Older sister; One; Orange; Park; Peace; safe journey; take care; Person; pillow; Pink; Plate; Please; Police; Pork; Purple; Red; Relative; Rice; River; Room; Sad; Salty; Scared; School; See you later; Seven; Shop; Shrimp; Six; Sleep; Son; Sorry; embarrassed; Sorry; Excuse me; Sour; Spicy; spoon; stairs; staircase; Stinky; Stomach; Stranger; Student; Study; Surprised; Sweet; table; desk; Talk; Taxi; Tea; Teacher; telephone; Ten; Thank you; Three; Tired; To drink water; To return; to go back; To walk; to go on foot; Today; Tomorrow; Train; tree; Two; Two people; a couple; Vegetables; Vehicle; Very beautiful; very pretty; Very bored; very idle; Very good; excellent; Very powerful; impressive; awesome; Walk; Water; Week; Welcome; What are you eating?; Where are you going?; White; Wife; window; Wine; wok; Woman; Work; Writer; Year; Yellow; Yesterday; You're welcome; Young person; Younger brother; Younger sister
```

## Hakka — family

Save as `data-intake/qwen/out-hakka-family.jsonl`.

```
You are helping build tiagongSG, a free online dictionary of the Chinese dialects spoken in Singapore. Young Singaporeans use it to learn the language their grandparents speak. Native speakers will check every entry later, but your draft is what they start from, so accuracy matters far more than quantity.

DIALECT: Singapore Hakka. Singapore has several Hakka varieties (Hopo 河婆, Dabu 大埔, Huiyang 惠阳, Meixian 梅县). Use the Meixian standard unless the word is specific to another variety, and name the variety in "variety".
THEME FOR THIS BATCH: Family members and how to address them. Cover: grandparents on the father's side and the mother's side; father and mother (both how a child addresses them and how you refer to them); the father's older and younger brothers and their wives; the father's sisters and their husbands; the mother's brothers and their wives; the mother's sisters and their husbands; older and younger brothers and sisters; cousins (father's side and mother's side if the dialect distinguishes them); parents-in-law, son-in-law, daughter-in-law, sister-in-law, brother-in-law; sons, daughters, grandchildren (son's children and daughter's children if distinguished); great-grandparents; and the general words for relatives, the eldest, the youngest. For each, give the term a grandchild in Singapore actually uses to call that person, and say in sg_note if the term used to address the person differs from the term used to talk about them. YOU MUST INCLUDE the four grandparents (father's father, father's mother, mother's father, mother's mother) as Singapore Hakka grandchildren call them, e.g. 阿公 a1 gung1 and 阿婆 a1 po2 (Wiktionary, Meixian); the dictionary has no Hakka grandparent words yet
HOW MANY: up to 40 entries. Fewer correct entries are better than more uncertain ones.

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

## Hainanese — family

Save as `data-intake/qwen/out-hainanese-family.jsonl`.

```
You are helping build tiagongSG, a free online dictionary of the Chinese dialects spoken in Singapore. Young Singaporeans use it to learn the language their grandparents speak. Native speakers will check every entry later, but your draft is what they start from, so accuracy matters far more than quantity.

DIALECT: Singapore Hainanese (Wenchang 文昌 type, the main variety in Singapore).
THEME FOR THIS BATCH: Family members and how to address them. Cover: grandparents on the father's side and the mother's side; father and mother (both how a child addresses them and how you refer to them); the father's older and younger brothers and their wives; the father's sisters and their husbands; the mother's brothers and their wives; the mother's sisters and their husbands; older and younger brothers and sisters; cousins (father's side and mother's side if the dialect distinguishes them); parents-in-law, son-in-law, daughter-in-law, sister-in-law, brother-in-law; sons, daughters, grandchildren (son's children and daughter's children if distinguished); great-grandparents; and the general words for relatives, the eldest, the youngest. For each, give the term a grandchild in Singapore actually uses to call that person, and say in sg_note if the term used to address the person differs from the term used to talk about them
HOW MANY: up to 40 entries. Fewer correct entries are better than more uncertain ones.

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

## Teochew — months

Save as `data-intake/qwen/out-teochew-months.jsonl`.

```
You are helping build tiagongSG, a free online dictionary of the Chinese dialects spoken in Singapore. Young Singaporeans use it to learn the language their grandparents speak. Native speakers will check every entry later, but your draft is what they start from, so accuracy matters far more than quantity.

DIALECT: Singapore Teochew (Chaozhou/Shantou type as spoken in Singapore).
THEME FOR THIS BATCH: The months and talking about time by month: January to December (正月/一月 … 十二月, as Singapore speakers actually say each one, including the traditional lunar-calendar names such as 正月 if that is what people say), plus 'month', 'this month', 'last month', 'next month', 'the beginning of the month', 'the end of the month', and 'what month is it?'. Write the number word in full in the romanisation, never as a digit
HOW MANY: up to 20 entries. Fewer correct entries are better than more uncertain ones.

RULES
1. Give each word as people in Singapore actually say it at home, at the market and at the hawker centre, not a textbook or Mandarin-derived form. If Singapore usage differs from Chaozhou or Shantou usage, give the Singapore form and explain the difference in "sg_note".
2. Romanisation: Peng'im (Guangdong Teochew romanisation) with tone numbers 1 to 8, spaces between syllables. Example of the format: 潮州 = dio5 ziu1. Use exactly this system for every word and example. Also give IPA.
3. Characters: give the characters normally used to write the word. If there is no agreed character for a syllable, set "chars" to null. Never invent characters, and never substitute the Mandarin word.
4. Loanwords from Malay, English or other dialects are welcome; they are part of how Singapore Teochew is spoken. Say where a word comes from in "origin".
5. Give one short example sentence a learner could really use, in Teochew (romanised, plus characters if possible), with an English translation.
6. "confidence": "high" only if you are sure the word, meaning and pronunciation are right for Singapore Teochew; "medium" if the word is right but you are unsure of the tones or the Singapore form; "low" otherwise. Leave a word out rather than guess.
7. Skip any meaning in the ALREADY IN THE DICTIONARY list below. The exception is a genuinely different word with the same English meaning (say so in "notes").
8. Output ONLY JSON Lines: one JSON object per line, with no commentary, headings or code fences. After the last entry, write one final line exactly like: END 37 (the number of entries you gave).

FIELDS (every line must have all of them; use null when something does not apply)
{"english": "short English meaning", "chars": "characters or null", "romanized": "romanisation", "ipa": "IPA", "pos": "noun | verb | adjective | adverb | pronoun | measure word | particle | numeral | conjunction | expression | interjection", "literal": "literal meaning of the parts, or null", "example": {"romanized": "...", "chars": "... or null", "english": "..."}, "register": "informal | neutral | formal | vulgar", "frequency": "very_common | common | uncommon", "origin": "native | mandarin | malay | english | other dialect: <name>", "variety": "the specific variety if it matters, or null", "sg_note": "how Singapore usage differs, or null", "confidence": "high | medium | low", "notes": "anything a native-speaker reviewer should check, or null"}

ALREADY IN THE DICTIONARY FOR TEOCHEW (skip these meanings):
Accountant; Afraid; Afternoon; Airplane; Angry; Artist; Back; bag; sack; Bak kut teh; Be careful; Beach; Because; since; bed; Beef; Beer; Bicycle; Bird; Bitter; Black; Bland; blanket; quilt; Blue; bottle; Bowl; Bridge; Brothers; buddies; close friends; bucket; Building; Bus; Cannot take it; unbearable; Cat; chair; Chicken; Child; chopsticks; Classmate; clock; bell; Coffee; Colleague; Come; Come quickly; hurry up; Crab; Cry; cup; Daybreak; Daytime; Delicious; tasty; Doctor; Dog; door; Drive; Dusk; Ear; Eat; Eight; electric fan; Engineer; Excited; Excuse me; May I ask; Eye; fan (hand fan); Farmer; Father; Female; Firefighter; Fish; Five; floor; ground; flower; Foot; Four; Fragrant; Friend; Glass; Go; Good luck; Good morning; Good night; Goodbye; Goodbye; Got it; that is right; correct; Grandfather (paternal); Grandmother (paternal); Green; Hand; Happy; Happy; joyful; glad; Hate; Have you eaten?; Hawker centre; Head; Heart; Hello; Home; How are you?; Husband; I do not know; I want to go; I'm sorry; Is that so? Really?; Juice; key; Kitchen; knife; Lake; Laksa; lamp; light; Laugh; Lawyer; Let me tell you; Library; Lonely; Long time no see; Love; Male; Man; Market; Meat; Merchant; Milk; mirror; Miss; Morning; mosquito net; Mother; Mouth; MRT; Neighbor; Night; Nine; No need; do not need; No problem; Noodles; Noon; Nose; Nowadays; these days; Nurse; Office; Old person; Older brother; Older sister; One; Orange; Park; Peace; safe journey; take care; Person; pillow; Pink; Plate; Please; Police; Pork; Purple; Red; Relative; Rice; River; Room; Sad; Salty; Scared; School; See you later; Seven; Shop; Shrimp; Six; Sleep; Son; Sorry; embarrassed; Sorry; Excuse me; Sour; Spicy; spoon; stairs; staircase; Stinky; Stomach; Stranger; Student; Study; Surprised; Sweet; table; desk; Talk; Taxi; Tea; Teacher; telephone; Ten; Thank you; Three; Tired; To drink water; To return; to go back; To walk; to go on foot; Today; Tomorrow; Train; tree; Two; Two people; a couple; Vegetables; Vehicle; Very beautiful; very pretty; Very bored; very idle; Very good; excellent; Very powerful; impressive; awesome; Walk; Water; Week; Welcome; What are you eating?; Where are you going?; White; Wife; window; Wine; wok; Woman; Work; Writer; Year; Yellow; Yesterday; You're welcome; Young person; Younger brother; Younger sister
```

## Self-check prompt (send in the same chat, after Qwen's first answer)

```
Now review your list line by line as a strict native speaker who grew up in Singapore. For each entry, if the word choice, tones, characters or example sentence might be wrong, or isn't how Singaporeans actually say it, either lower its confidence and explain why in "notes", or remove the entry. Output the full corrected list as JSON Lines in the same format, ending with END and the count.
```
