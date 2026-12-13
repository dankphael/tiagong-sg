# Expanding the dictionary with Qwen

## 1. Run a batch
1. Open `prompt-<dialect>.txt` and replace `<<WRITE THE THEME HERE…>>` with one theme.
2. Paste the whole file into Qwen. Use its largest model with thinking turned on.
3. Paste the self-check prompt below into the **same chat**.
4. Save the checked output as `out-<dialect>-<theme>.jsonl` in this folder, for example `out-hokkien-weather.jsonl`, or paste it to Claude.

Keep to one dialect and one theme per chat. Running the same theme across all five dialects keeps meanings lined up between them.

## 2. Self-check prompt (send right after the first answer)
```
Now review your list line by line as a strict native speaker who grew up in Singapore. For each entry, if the word choice, tones, characters or example sentence might be wrong, or isn't how Singaporeans actually say it, either lower its confidence and explain why in "notes", or remove the entry. Output the full corrected list as JSON Lines in the same format, ending with END and the count.
```

## 3. Themes the dictionary is thin on
- **Verbs:** common actions such as go, come, buy, wash, cook, sleep, wait, help, scold. There are only about 23 verbs per dialect now.
- **Weather and nature:** nothing yet.
- **At home:** household objects, furniture, chores.
- **Clothing:** what you wear and the verbs that go with it.
- **Health:** at the doctor, aches, medicine. Useful for helping grandparents.
- **Money and shopping:** prices, bargaining, at the market.
- **Festivals and religion:** Chinese New Year, Qingming, temple, prayers, offerings.
- **School and work.**
- **Feelings and personality:** beyond the basics.
- **Grammar words:** particles, question words, "already", "not yet", "still", "also".
- **Singapore life:** HDB, kopitiam, MRT, hawker orders, and Malay or English loanwords.
- **Sayings for elders:** blessings, polite phrases, terms of address.

## 4. Importing (for Claude or anyone with the repo)
```
python3 scripts/import_qwen_batch.py data-intake/qwen/out-hokkien-verbs.jsonl --dialect hokkien --tag verbs          # dry run
python3 scripts/import_qwen_batch.py data-intake/qwen/out-hokkien-verbs.jsonl --dialect hokkien --tag verbs --write  # save
python3 scripts/qwen_prompts.py   # refresh the prompts so they skip what was just added
```

## 5. What happens next
Claude validates each file, drops duplicates and lines that don't parse, and converts the rest into the dictionary format. They're stored with `source: "ai_generated"` and show an "AI draft" label on the site until a custodian verifies them. Low-confidence lines are reported to you rather than published. Then Claude opens a pull request for you to review.
